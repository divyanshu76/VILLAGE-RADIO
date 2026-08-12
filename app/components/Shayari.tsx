"use client";

// ============================================================
// Shayari — Rotating Hindi poetry display
// Shows one shayari at a time, cycles every 5–8 seconds.
// Uses recursive setTimeout (not setInterval) to avoid drift.
// Fades in with subtle upward motion, defined at module scope.
// ============================================================

import { useState, useEffect, useRef } from "react";
import { SHAYARIS } from "@/lib/shayari";

// Random delay between 5000ms and 8000ms
function randomDelay(): number {
  return 5000 + Math.floor(Math.random() * 3000);
}

// ============================================================
// ShayariCard — renders one shayari with fade + rise animation
// Defined at module scope to avoid re-mounting issues.
// ============================================================
interface ShayariCardProps {
  lines: string;
  visible: boolean;
}

function ShayariCard({ lines, visible }: ShayariCardProps) {
  const paragraphs = lines.split("\n");
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(-4px)",
        transition: "opacity 0.75s ease, transform 0.75s ease",
        textAlign: "center",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      {paragraphs.map((line, i) => (
        <p
          key={i}
          style={{
            fontFamily: "'Yatra One', serif",
            fontSize: "clamp(0.95rem, 2.6vw, 1.35rem)",
            lineHeight: 1.75,
            color: "hsl(42 60% 92%)",
            textShadow:
              "0 1px 12px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.6)",
            margin: 0,
            letterSpacing: "0.01em",
          }}
        >
          {line}
        </p>
      ))}
    </div>
  );
}

// ============================================================
// Shayari — Main export
// ============================================================
export default function Shayari() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function scheduleNext() {
      timerRef.current = setTimeout(() => {
        // Fade out
        setVisible(false);

        // After fade-out duration (700ms), change shayari and fade back in
        setTimeout(() => {
          setIndex((prev) => (prev + 1) % SHAYARIS.length);
          setVisible(true);
          // Schedule the next change
          scheduleNext();
        }, 750);
      }, randomDelay());
    }

    scheduleNext();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []); // Only runs once on mount

  return (
    <div
      className="w-full flex justify-center px-4 mx-auto max-w-[320px] sm:max-w-[520px]"
    >
      <ShayariCard lines={SHAYARIS[index].lines} visible={visible} />
    </div>
  );
}
