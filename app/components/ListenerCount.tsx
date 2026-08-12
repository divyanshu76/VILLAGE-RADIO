"use client";

// ============================================================
// ListenerCount — Configurable demo listener display
// ============================================================
// DEMO VALUE — This is NOT a real analytics number.
// Change DEMO_LISTENER_COUNT to set the displayed value.
// In production, replace with a real listener API call.
// ============================================================

const DEMO_LISTENER_COUNT = 1284;

function formatCount(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return n.toLocaleString("en-IN");
}

export default function ListenerCount() {
  return (
    <div
      className="flex items-center gap-1.5 select-none"
      aria-label={`${DEMO_LISTENER_COUNT} listeners (demo)`}
      title="Demo listener count — not a real analytics figure"
    >
      {/* Live dot */}
      <span
        className="live-dot inline-block w-2 h-2 rounded-full"
        style={{ background: "var(--accent)" }}
        aria-hidden="true"
      />
      <span className="text-[12px] font-medium text-white/80 tracking-wide font-ui">
        {formatCount(DEMO_LISTENER_COUNT)} listening
      </span>
    </div>
  );
}
