"use client";

import { useRef, useCallback } from "react";

// ============================================================
// SeekBar — Custom seek bar with pointer events
// CRITICAL: Uses onPointerDown (not onClick) for seeking.
//           Uses touch-none to prevent page scroll on mobile.
// ============================================================

interface SeekBarProps {
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  accent?: string;
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ============================================================
// TimeDisplay — elapsed / duration
// ============================================================

export function TimeDisplay({
  currentTime,
  duration,
}: {
  currentTime: number;
  duration: number;
}) {
  return (
    <div
      className="tabular-nums flex items-center gap-1 select-none"
      aria-label={`${formatTime(currentTime)} of ${formatTime(duration)}`}
    >
      <span className="text-[11px] font-medium text-white/70">
        {formatTime(currentTime)}
      </span>
      <span className="text-[11px] text-white/30">/</span>
      <span className="text-[11px] font-medium text-white/40">
        {formatTime(duration || 0)}
      </span>
    </div>
  );
}

// ============================================================
// SeekBar — main component
// ============================================================

export default function SeekBar({
  currentTime,
  duration,
  onSeek,
}: SeekBarProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const getSeekTime = useCallback(
    (clientX: number): number => {
      if (!railRef.current || !duration) return 0;
      const rect = railRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return ratio * duration;
    },
    [duration]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!duration) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      isDragging.current = true;
      onSeek(getSeekTime(e.clientX));
    },
    [duration, getSeekTime, onSeek]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging.current) return;
      onSeek(getSeekTime(e.clientX));
    },
    [getSeekTime, onSeek]
  );

  const handlePointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={railRef}
      role="slider"
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(currentTime)}
      tabIndex={0}
      className="group relative flex items-center cursor-pointer touch-none-seek select-none"
      style={{ height: 24 }} /* Large invisible hit area */
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Rail background */}
      <div
        className="absolute inset-x-0 rounded-full overflow-hidden"
        style={{
          height: 3,
          top: "50%",
          transform: "translateY(-50%)",
          background: "rgba(255,255,255,0.14)",
        }}
      >
        {/* Progress fill */}
        <div
          className="h-full rounded-full"
          style={{
            width: `${progress}%`,
            background: "var(--accent)",
            boxShadow: `0 0 8px 1px var(--accent-glow)`,
            transition: isDragging.current ? "none" : "width 0.25s linear",
          }}
        />
      </div>

      {/* Knob — visible on hover/active */}
      <div
        className="absolute opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none"
        style={{
          width: 12,
          height: 12,
          borderRadius: "50%",
          background: "var(--accent)",
          boxShadow: `0 0 0 2px rgba(255,255,255,0.3), 0 2px 8px rgba(0,0,0,0.5)`,
          left: `${progress}%`,
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
      />
    </div>
  );
}
