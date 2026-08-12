"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { track as analyticsTrack } from "@vercel/analytics";
import { loadYouTubeAPI, YT_STATE, type YTState } from "@/lib/youtube";
import { type Track, isValidVideoId } from "@/lib/tracks";
import type { Playlist } from "@/lib/playlists";
import DesktopPlayer from "./DesktopPlayer";
import MobilePlayer from "./MobilePlayer";

// ============================================================
// RadioPlayer — YouTube engine + UI orchestrator
// Handles: YT API init, state, events, keyboard shortcuts
// ============================================================

export type PlaybackState =
  | "UNSTARTED"
  | "LOADING"
  | "BUFFERING"
  | "PLAYING"
  | "PAUSED"
  | "ENDED"
  | "ERROR";

interface RadioPlayerProps {
  playlist: Playlist;
  vinylSrc?: string;
  currentTrackIndex: number;
  onTrackChange: (index: number) => void;
}

const YT_CONTAINER_ID = "yt-player-container";
const TRACK_START_TIMEOUT_MS = 10000;

export default function RadioPlayer({
  playlist,
  vinylSrc,
  onTrackChange,
}: RadioPlayerProps) {
  const playerRef = useRef<YT.Player | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentPlaylistRef = useRef<Playlist>(playlist);
  const currentIndexRef = useRef<number>(0);
  const loadTokenRef = useRef<number>(0);
  const consecutiveErrorsRef = useRef<number>(0);
  
  const startTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const failedTrackIdsRef = useRef<Set<string>>(new Set());
  const hasUserInteractedRef = useRef<boolean>(false);
  const tryNextPlayableTrackRef = useRef<((autoplay: boolean) => void) | null>(null);

  // Keep latest callbacks in refs to avoid stale closures in YouTube API
  const skipToNextRef = useRef<(() => void) | null>(null);
  const onStateChangeRef = useRef<((e: YT.OnStateChangeEvent) => void) | null>(null);
  const onPlayerErrorRef = useRef<((e: YT.OnErrorEvent) => void) | null>(null);

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [allTracksInvalid, setAllTracksInvalid] = useState(false);
  const [playerState, setPlayerState] = useState<PlaybackState>("UNSTARTED");

  const currentTrack: Track | null =
    playlist.tracks[currentTrackIndex] ?? null;

  // ── Sync playlist reference ──────────────────────────────
  useEffect(() => {
    currentPlaylistRef.current = playlist;
  }, [playlist]);

  // ── Notify parent of track index changes ─────────────────
  useEffect(() => {
    onTrackChange(currentTrackIndex);
  }, [currentTrackIndex, onTrackChange]);

  // ── Progress polling ─────────────────────────────────────
  const startProgressPoll = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      try {
        const ct = p.getCurrentTime?.() ?? 0;
        const dur = p.getDuration?.() ?? 0;
        setCurrentTime(ct);
        if (dur > 0) setDuration(dur);
      } catch {
        // Player might not be ready yet
      }
    }, 500);
  }, []);

  const stopProgressPoll = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // ── Global interaction tracker ───────────────────────────
  useEffect(() => {
    const onInteract = () => {
      hasUserInteractedRef.current = true;
    };
    window.addEventListener("click", onInteract, { once: true });
    window.addEventListener("keydown", onInteract, { once: true });
    return () => {
      window.removeEventListener("click", onInteract);
      window.removeEventListener("keydown", onInteract);
    };
  }, []);

  // ── Load a specific track ────────────────────────────────
  const loadTrack = useCallback((index: number, autoplay = false) => {
    if (startTimeoutRef.current) {
      clearTimeout(startTimeoutRef.current);
      startTimeoutRef.current = null;
    }

    loadTokenRef.current += 1;
    const currentToken = loadTokenRef.current;

    const pl = currentPlaylistRef.current;
    const track = pl.tracks[index];
    if (!track || !playerRef.current) return;

    currentIndexRef.current = index;
    setCurrentTrackIndex(index);
    setCurrentTime(0);
    setDuration(0);
    setPlayerState("LOADING");

    if (!isValidVideoId(track.videoId)) {
      consecutiveErrorsRef.current += 1;
      if (consecutiveErrorsRef.current >= pl.tracks.length) {
        setAllTracksInvalid(true);
        setIsPlaying(false);
        setPlayerState("ERROR");
        return;
      }
      const nextIndex = (index + 1) % pl.tracks.length;
      setTimeout(() => {
        if (loadTokenRef.current === currentToken) {
          loadTrack(nextIndex, autoplay);
        }
      }, 0);
      return;
    }

    // Start strict loading timeout if user has interacted (meaning autoplay won't be blocked by browser)
    if (autoplay && hasUserInteractedRef.current) {
      startTimeoutRef.current = setTimeout(() => {
        if (loadTokenRef.current === currentToken) {
          // Timeout reached, track never played
          tryNextPlayableTrackRef.current?.(true);
        }
      }, TRACK_START_TIMEOUT_MS);
    }

    try {
      if (autoplay) {
        playerRef.current.loadVideoById(track.videoId!);
      } else {
        playerRef.current.cueVideoById(track.videoId!);
      }
    } catch (e) {
      console.warn("[GaonKiShaam] Failed to load track:", e);
    }
  }, []);

  // ── Smart Auto-Skip Recovery ─────────────────────────────
  const tryNextPlayableTrack = useCallback((autoplay = true) => {
    const pl = currentPlaylistRef.current;
    if (!pl || pl.tracks.length === 0) return;
    
    // Mark current track as failed
    const track = pl.tracks[currentIndexRef.current];
    if (track && track.videoId) {
      failedTrackIdsRef.current.add(track.videoId);
    }

    if (failedTrackIdsRef.current.size >= pl.tracks.length) {
      // All tracks have failed
      setAllTracksInvalid(true);
      setIsPlaying(false);
      setPlayerState("ERROR");
      return;
    }

    // Find the next track that hasn't failed yet
    let nextIndex = (currentIndexRef.current + 1) % pl.tracks.length;
    let attempts = 0;
    while (
      pl.tracks[nextIndex] &&
      failedTrackIdsRef.current.has(pl.tracks[nextIndex].videoId ?? "") &&
      attempts < pl.tracks.length
    ) {
      nextIndex = (nextIndex + 1) % pl.tracks.length;
      attempts++;
    }

    loadTrack(nextIndex, autoplay);
  }, [loadTrack]);

  useEffect(() => {
    tryNextPlayableTrackRef.current = tryNextPlayableTrack;
  }, [tryNextPlayableTrack]);

  // ── Skip to next track (End of song) ─────────────────────
  const skipToNext = useCallback(() => {
    const pl = currentPlaylistRef.current;
    const nextIndex = (currentIndexRef.current + 1) % pl.tracks.length;
    loadTrack(nextIndex, isPlaying || false);
  }, [loadTrack, isPlaying]);

  useEffect(() => {
    skipToNextRef.current = skipToNext;
  }, [skipToNext]);

  // ── YouTube event handlers ───────────────────────────────
  const onPlayerReady = useCallback(() => {
    setIsReady(true);
    loadTrack(0, false);
  }, [loadTrack]);

  const onStateChange = useCallback(
    (event: YT.OnStateChangeEvent) => {
      const state = event.data as YTState;
      
      // Verify this event belongs to the currently active track
      const activeVideoId = currentPlaylistRef.current.tracks[currentIndexRef.current]?.videoId;
      try {
        const playingVideoId = event.target.getVideoData().video_id;
        if (playingVideoId && activeVideoId && playingVideoId !== activeVideoId) {
          return; // Ignore stale events from previous track
        }
      } catch (e) {
        // Ignore if player is not ready
      }

      switch (state) {
        case YT_STATE.PLAYING:
          if (startTimeoutRef.current) {
            clearTimeout(startTimeoutRef.current);
            startTimeoutRef.current = null;
          }
          if (activeVideoId) {
            failedTrackIdsRef.current.delete(activeVideoId);
          }
          
          setPlayerState("PLAYING");
          setIsPlaying(true);
          startProgressPoll();
          consecutiveErrorsRef.current = 0;
          setAllTracksInvalid(false);
          break;

        case YT_STATE.PAUSED:
          setPlayerState("PAUSED");
          setIsPlaying(false);
          stopProgressPoll();
          break;

        case YT_STATE.BUFFERING:
          setPlayerState("BUFFERING");
          break;

        case YT_STATE.ENDED:
          setPlayerState("ENDED");
          setIsPlaying(false);
          stopProgressPoll();
          analyticsTrack("track_ended", {
            videoId: currentPlaylistRef.current.tracks[currentIndexRef.current]?.videoId ?? "",
            trackTitle: currentPlaylistRef.current.tracks[currentIndexRef.current]?.title ?? "",
          });
          if (skipToNextRef.current) skipToNextRef.current();
          break;

        case YT_STATE.CUED:
        case YT_STATE.UNSTARTED:
          setPlayerState("UNSTARTED");
          break;
      }
    },
    [startProgressPoll, stopProgressPoll]
  );

  const onPlayerError = useCallback(
    (event: YT.OnErrorEvent) => {
      const errCode = event.data;
      const activeVideoId = currentPlaylistRef.current.tracks[currentIndexRef.current]?.videoId ?? "";
      
      try {
        const errorVideoId = event.target.getVideoData().video_id;
        if (errorVideoId && activeVideoId && errorVideoId !== activeVideoId) {
          return; // Ignore stale error from previous track
        }
      } catch (e) {
        // Ignore
      }
      
      console.warn(`[GaonKiShaam] YouTube error ${errCode} for videoId: ${activeVideoId}`);
      analyticsTrack("youtube_error", {
        errorCode: String(errCode),
        videoId: activeVideoId,
        playlistId: currentPlaylistRef.current.id,
      });

      if (startTimeoutRef.current) {
        clearTimeout(startTimeoutRef.current);
        startTimeoutRef.current = null;
      }
      stopProgressPoll();
      
      // Auto-skip gracefully using smart recovery
      tryNextPlayableTrackRef.current?.(true);
    },
    [stopProgressPoll]
  );

  useEffect(() => {
    onStateChangeRef.current = onStateChange;
    onPlayerErrorRef.current = onPlayerError;
  }, [onStateChange, onPlayerError]);

  // ── Initialize YouTube API and player ────────────────────
  useEffect(() => {
    let cancelled = false;

    loadYouTubeAPI().then(() => {
      if (cancelled || !containerRef.current) return;

      playerRef.current = new window.YT.Player(YT_CONTAINER_ID, {
        width: "1",
        height: "1",
        playerVars: {
          autoplay: 0,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          fs: 0,
          playsinline: 1,
        },
        events: {
          onReady: onPlayerReady,
          onStateChange: (e) => onStateChangeRef.current?.(e),
          onError: (e) => onPlayerErrorRef.current?.(e),
        },
      });
    });

    return () => {
      cancelled = true;
      if (startTimeoutRef.current) {
        clearTimeout(startTimeoutRef.current);
        startTimeoutRef.current = null;
      }
      stopProgressPoll();
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Handle playlist changes ──────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    loadTokenRef.current += 1; // invalidate any pending loads to prevent race conditions
    if (startTimeoutRef.current) {
      clearTimeout(startTimeoutRef.current);
      startTimeoutRef.current = null;
    }
    
    failedTrackIdsRef.current.clear();
    currentIndexRef.current = 0;
    consecutiveErrorsRef.current = 0;
    setCurrentTrackIndex(0);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setAllTracksInvalid(false);
    stopProgressPoll();
    loadTrack(0, false);
  }, [playlist.id, isReady, loadTrack, stopProgressPoll]);

  // ── Transport handlers ───────────────────────────────────

  const handlePlayPause = useCallback(() => {
    hasUserInteractedRef.current = true;
    const p = playerRef.current;
    if (!p) return;
    if (allTracksInvalid) return;

    if (playerState === "ERROR") {
      // Retry intentionally
      failedTrackIdsRef.current.clear();
      loadTrack(currentIndexRef.current, true);
      return;
    }

    if (isPlaying) {
      p.pauseVideo();
      analyticsTrack("pause", {
        trackTitle: currentTrack?.title ?? "",
        videoId: currentTrack?.videoId ?? "",
      });
    } else {
      p.playVideo();
      analyticsTrack("play", {
        trackTitle: currentTrack?.title ?? "",
        videoId: currentTrack?.videoId ?? "",
      });
    }
  }, [isPlaying, currentTrack, allTracksInvalid, playerState, loadTrack]);

  const handleNext = useCallback(() => {
    hasUserInteractedRef.current = true;
    const pl = currentPlaylistRef.current;
    const nextIndex = (currentIndexRef.current + 1) % pl.tracks.length;
    loadTrack(nextIndex, isPlaying);
    analyticsTrack("next", {
      fromTrack: pl.tracks[currentIndexRef.current]?.title ?? "",
      toTrack: pl.tracks[nextIndex]?.title ?? "",
    });
  }, [isPlaying, loadTrack]);

  const handlePrev = useCallback(() => {
    hasUserInteractedRef.current = true;
    const pl = currentPlaylistRef.current;

    if (currentTime > 3) {
      playerRef.current?.seekTo(0, true);
      setCurrentTime(0);
      return;
    }

    const prevIndex =
      currentIndexRef.current === 0
        ? pl.tracks.length - 1
        : currentIndexRef.current - 1;
    loadTrack(prevIndex, isPlaying);
    analyticsTrack("previous", {
      fromTrack: pl.tracks[currentIndexRef.current]?.title ?? "",
      toTrack: pl.tracks[prevIndex]?.title ?? "",
    });
  }, [currentTime, isPlaying, loadTrack]);

  const handleSeek = useCallback((time: number) => {
    if (!playerRef.current) return;
    playerRef.current.seekTo(time, true);
    setCurrentTime(time);
  }, []);

  // ── Keyboard shortcuts ───────────────────────────────────
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      switch (e.code) {
        case "Space":
          e.preventDefault();
          handlePlayPause();
          break;
        case "ArrowRight":
          e.preventDefault();
          handleSeek(Math.min(currentTime + 10, duration));
          break;
        case "ArrowLeft":
          e.preventDefault();
          handleSeek(Math.max(currentTime - 10, 0));
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePlayPause, handleSeek, currentTime, duration]);

  // ── Common player props ──────────────────────────────────
  const playerProps = {
    track: allTracksInvalid ? null : currentTrack,
    isPlaying,
    currentTime,
    duration,
    onPlayPause: handlePlayPause,
    onPrev: handlePrev,
    onNext: handleNext,
    onSeek: handleSeek,
    vinylSrc,
    playerState,
  };

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          width: 1,
          height: 1,
          overflow: "hidden",
          zIndex: 1,
          pointerEvents: "none",
        }}
      >
        <div
          ref={containerRef}
          id={YT_CONTAINER_ID}
          style={{ width: 1, height: 1 }}
        />
      </div>

      <DesktopPlayer {...playerProps} />
      <MobilePlayer {...playerProps} />
    </>
  );
}
