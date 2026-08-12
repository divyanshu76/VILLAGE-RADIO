"use client";

// ============================================================
// DesktopPlayer — Floating glass pill, bottom-center
// ONLY shown on sm: and above (hidden on mobile)
// ============================================================

import Vinyl from "./Vinyl";
import SeekBar, { TimeDisplay } from "./SeekBar";
import type { Track } from "@/lib/tracks";

// Transport control icons
function IconPrev() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
    </svg>
  );
}

function IconNext() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
    </svg>
  );
}

function IconPlay() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function IconPause() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}

// ============================================================
// Transport button subcomponent — defined at module scope
// ============================================================
interface TransportBtnProps {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  primary?: boolean;
  isPlaying?: boolean;
}

function TransportBtn({ onClick, label, children, primary, isPlaying }: TransportBtnProps) {
  if (primary) {
    return (
      <button
        onClick={onClick}
        aria-label={label}
        className="
          flex items-center justify-center
          rounded-full
          transition-all duration-150
          active:scale-95
          shrink-0
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40
        "
        style={{
          width: 42,
          height: 42,
          background: "var(--accent)",
          boxShadow: `0 4px 16px -4px var(--accent-glow), 0 0 0 1px rgba(255,255,255,0.2)`,
          color: "#1a140a",
          animation: isPlaying ? "pulse-glow 2s infinite ease-in-out" : "none",
        }}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="
        flex items-center justify-center
        rounded-full
        text-white/65
        hover:text-white/95
        hover:bg-white/8
        transition-all duration-150
        active:scale-90
        focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30
      "
      style={{ width: 34, height: 34 }}
    >
      {children}
    </button>
  );
}

// ============================================================
// TrackInfo — title + artist display
// ============================================================
function TrackInfo({ track, playerState }: { track: Track | null; playerState?: string }) {
  if (!track) {
    return (
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-white/50 truncate font-ui tracking-wide">
          अपनी पहली धुन जोड़ें
        </p>
        <p className="text-[11px] text-white/30 font-ui mt-0.5">
          Add your tracks in lib/tracks.ts
        </p>
      </div>
    );
  }

  if (playerState === "ERROR") {
    return (
      <div className="min-w-0 flex-1 track-info-fade">
        <p className="text-[15px] font-semibold text-white/95 truncate font-ui leading-tight text-red-400">
          Song couldn't be loaded
        </p>
        <p className="text-[12.5px] text-white/65 truncate font-ui mt-0.5">
          This YouTube video can't be played here.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 flex-1 track-info-fade">
      <p
        className="text-[15px] font-semibold text-white/95 truncate font-ui leading-tight"
        title={track.title}
      >
        {track.title}
      </p>
      <p
        className="text-[12.5px] text-white/65 truncate font-ui mt-0.5"
        title={track.artist}
      >
        {track.artist}
        {track.year && (
          <span className="text-white/30 ml-1.5">· {track.year}</span>
        )}
      </p>
    </div>
  );
}

// ============================================================
// DesktopPlayer — Main export
// ============================================================

interface DesktopPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  vinylSrc?: string;
  playerState?: string;
}

export default function DesktopPlayer({
  track,
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onPrev,
  onNext,
  onSeek,
  vinylSrc,
  playerState,
}: DesktopPlayerProps) {
  return (
    <div
      className="
        hidden sm:flex
        flex-col
        w-full max-w-xl
        glass-pill
        rounded-full
        overflow-hidden
      "
      style={{
        padding: "10px 20px 10px 10px",
      }}
    >
      {/* Main row: Vinyl | Info+Seek | Controls */}
      <div className="flex items-center gap-3">
        {/* Vinyl */}
        <Vinyl size={80} isPlaying={isPlaying} imageSrc={vinylSrc} />

        {/* Track info + seek + time */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <TrackInfo track={track} playerState={playerState} />
          <SeekBar
            currentTime={currentTime}
            duration={duration}
            onSeek={onSeek}
          />
          <TimeDisplay currentTime={currentTime} duration={duration} />
        </div>

        {/* Transport controls */}
        <div className="flex items-center gap-1 shrink-0">
          <TransportBtn onClick={onPrev} label="Previous track">
            <IconPrev />
          </TransportBtn>
          <TransportBtn onClick={onPlayPause} label={isPlaying ? "Pause" : "Play"} primary isPlaying={isPlaying}>
            {isPlaying ? <IconPause /> : <IconPlay />}
          </TransportBtn>
          <TransportBtn onClick={onNext} label="Next track">
            <IconNext />
          </TransportBtn>
        </div>
      </div>
    </div>
  );
}
