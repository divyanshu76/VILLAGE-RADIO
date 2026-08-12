"use client";

// ============================================================
// MobilePlayer — Compact glass pill matching desktop language
// ONLY shown below sm: breakpoint (hidden on desktop)
//
// Layout:
//   ROW A: [Vinyl] [Title + Artist]  [Play]
//   ROW B: ────────seek bar──────────
//   ROW C: [0:00]    [Prev]  [Next]
// ============================================================

import Vinyl from "./Vinyl";
import SeekBar, { TimeDisplay } from "./SeekBar";
import type { Track } from "@/lib/tracks";

// ── Icons ─────────────────────────────────────────────────
function IconPrev() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
    </svg>
  );
}

function IconNext() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
    </svg>
  );
}

function IconPlay() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function IconPause() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}

// ── Transport button — module scope ───────────────────────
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
        className="flex items-center justify-center rounded-full transition-all duration-150 active:scale-95 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        style={{
          width: 48,
          height: 48,
          background: "var(--accent)",
          boxShadow: "0 4px 18px -4px var(--accent-glow), 0 0 0 1px rgba(255,255,255,0.2)",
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
      className="flex items-center justify-center rounded-full text-white/65 hover:text-white/95 active:scale-90 transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
      style={{ width: 44, height: 44 }}
    >
      {children}
    </button>
  );
}

// ── Track info — module scope ──────────────────────────────
function TrackInfo({ track, playerState }: { track: Track | null; playerState?: string }) {
  if (!track) {
    return (
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-white/40 truncate font-ui">
          अपनी पहली धुन जोड़ें
        </p>
        <p className="text-[11px] text-white/25 font-ui mt-0.5">
          Add your tracks in lib/tracks.ts
        </p>
      </div>
    );
  }

  if (playerState === "ERROR") {
    return (
      <div className="min-w-0 flex-1 track-info-fade">
        <p className="text-[13px] font-semibold text-white/95 truncate font-ui leading-tight text-red-400">
          Song couldn't be loaded
        </p>
        <p className="text-[11px] text-white/55 truncate font-ui mt-0.5">
          This YouTube video can't be played here.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 flex-1 track-info-fade">
      <p
        className="text-[13px] font-semibold text-white/95 truncate font-ui leading-tight"
        title={track.title}
      >
        {track.title}
      </p>
      <p
        className="text-[11px] text-white/55 truncate font-ui mt-0.5"
        title={track.artist}
      >
        {track.artist}
        {track.year && (
          <span className="text-white/25 ml-1.5">· {track.year}</span>
        )}
      </p>
    </div>
  );
}

// ============================================================
// MobilePlayer — Main export
// ============================================================

interface MobilePlayerProps {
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

export default function MobilePlayer({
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
}: MobilePlayerProps) {
  return (
    <div
      className="flex sm:hidden flex-col glass-pill"
      style={{
        width: "calc(100vw - 24px)",
        maxWidth: 500,
        borderRadius: 32,
        padding: "10px 14px 10px 10px",
      }}
    >
      {/* ROW A: Vinyl + Track info + Play button */}
      <div className="flex items-center gap-3">
        {/* Vinyl */}
        <Vinyl size={60} isPlaying={isPlaying} imageSrc={vinylSrc} />

        {/* Track info */}
        <TrackInfo track={track} playerState={playerState} />

        {/* Play/Pause — primary amber button */}
        <TransportBtn
          onClick={onPlayPause}
          label={isPlaying ? "Pause" : "Play"}
          primary
          isPlaying={isPlaying}
        >
          {isPlaying ? <IconPause /> : <IconPlay />}
        </TransportBtn>
      </div>

      {/* ROW B: Seek bar */}
      <div className="px-1 mt-2">
        <SeekBar currentTime={currentTime} duration={duration} onSeek={onSeek} />
      </div>

      {/* ROW C: Time + Prev/Next */}
      <div className="flex items-center justify-between mt-0.5 px-1">
        <TimeDisplay currentTime={currentTime} duration={duration} />

        {/* Prev + Next (no play — it's in row A) */}
        <div className="flex items-center gap-0.5">
          <TransportBtn onClick={onPrev} label="Previous track">
            <IconPrev />
          </TransportBtn>
          <TransportBtn onClick={onNext} label="Next track">
            <IconNext />
          </TransportBtn>
        </div>
      </div>
    </div>
  );
}
