"use client";

// ============================================================
// Vinyl — Rotating album art circle
// CRITICAL: Defined at MODULE scope (not inside another component)
// to prevent remounting and CSS animation restart.
// ============================================================

interface VinylProps {
  size?: number;
  isPlaying: boolean;
  imageSrc?: string;
}

// Vinyl spindle detail — inner circle overlay
function VinylSpindle() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      aria-hidden="true"
    >
      {/* Outer ring */}
      <div
        className="rounded-full"
        style={{
          width: 12,
          height: 12,
          background: "rgba(0,0,0,0.72)",
          boxShadow: "0 0 0 1.5px rgba(255,255,255,0.38)",
        }}
      />
    </div>
  );
}

// Vinyl groove rings overlay
function VinylGrooves() {
  return (
    <div
      className="absolute inset-0 rounded-full pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle radial gradient to give vinyl depth */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `
            radial-gradient(circle at center,
              transparent 0%,
              transparent 18%,
              rgba(0,0,0,0.08) 20%,
              transparent 22%,
              rgba(0,0,0,0.05) 35%,
              transparent 38%,
              rgba(0,0,0,0.07) 55%,
              transparent 58%,
              rgba(0,0,0,0.06) 72%,
              transparent 75%,
              rgba(0,0,0,0.08) 88%,
              transparent 92%
            )
          `,
        }}
      />
      {/* Vinyl sheen */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)",
        }}
      />
    </div>
  );
}

export default function Vinyl({ size = 80, isPlaying, imageSrc }: VinylProps) {
  return (
    <div
      className={`relative shrink-0 rounded-full overflow-hidden select-none ${
        isPlaying ? "vinyl-spinning" : "vinyl-paused"
      }`}
      style={{
        width: size,
        height: size,
        boxShadow:
          "0 4px 24px rgba(0,0,0,0.6), 0 0 0 1.5px rgba(255,255,255,0.08)",
      }}
      aria-hidden="true"
    >
      {/* Background fallback */}
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: "hsl(38 30% 18%)" }}
      />

      {/* Artwork image */}
      {imageSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt=""
          className="absolute inset-0 w-full h-full object-cover rounded-full"
          draggable={false}
        />
      )}

      <VinylGrooves />
      <VinylSpindle />
    </div>
  );
}
