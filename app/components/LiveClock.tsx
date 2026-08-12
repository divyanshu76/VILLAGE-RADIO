"use client";

import { useEffect, useRef, useState } from "react";

// ============================================================
// LiveClock — IST timezone, blinking colon, isolated state
// ============================================================

function formatIST(): { time: string; period: string } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(now);

  let hour = "";
  let minute = "";
  let period = "";

  for (const part of parts) {
    if (part.type === "hour") hour = part.value.padStart(2, "0");
    if (part.type === "minute") minute = part.value;
    if (part.type === "dayPeriod") period = part.value.toUpperCase();
  }

  return { time: `${hour}:${minute}`, period };
}

export default function LiveClock() {
  const [timeData, setTimeData] = useState(formatIST);
  const [colonVisible, setColonVisible] = useState(true);
  const rafRef = useRef<number>(0);
  const lastSecRef = useRef<number>(-1);

  useEffect(() => {
    function tick() {
      const now = new Date();
      const sec = now.getSeconds();
      // Update colon every second
      setColonVisible(sec % 2 === 0);
      // Update time only when minute changes
      if (sec !== lastSecRef.current) {
        lastSecRef.current = sec;
        if (sec === 0) {
          setTimeData(formatIST());
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    // Initial set
    setTimeData(formatIST());
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const [hhmm, ...rest] = timeData.time.split(":");
  const mm = rest.join(":");

  return (
    <div
      className="tabular-nums select-none font-ui flex items-baseline gap-0.5"
      aria-label={`Current time: ${timeData.time} ${timeData.period}`}
    >
      <span className="text-[13px] font-medium tracking-wide text-white/90 leading-none">
        {hhmm}
      </span>
      <span
        className="text-[13px] font-medium text-white/90 leading-none transition-opacity duration-100"
        style={{ opacity: colonVisible ? 1 : 0 }}
        aria-hidden="true"
      >
        :
      </span>
      <span className="text-[13px] font-medium tracking-wide text-white/90 leading-none">
        {mm}
      </span>
      <span className="text-[10px] font-medium text-white/55 ml-0.5 leading-none tracking-wider">
        {timeData.period}
      </span>
    </div>
  );
}
