"use client";

import { useEffect, useRef } from "react";

interface BgLayerProps {
  desktopSrc: string;
  mobileSrc: string;
  visible: boolean;
  layerKey: string;
}

function BgLayer({ desktopSrc, mobileSrc, visible, layerKey }: BgLayerProps) {
  return (
    <>
      <style>{`
        @media (max-width: 639px) {
          .${layerKey} {
            background-image: url('${mobileSrc}') !important;
            background-position: center top !important;
          }
        }
      `}</style>
      <div
        className={layerKey}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: -40, // Extend bounds to allow panning without showing edges
          zIndex: 0,
          backgroundImage: `url('${desktopSrc}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: visible ? 1 : 0,
          transition: "opacity 1.5s ease",
          willChange: "opacity",
        }}
      />
    </>
  );
}

interface ParallaxBackgroundProps {
  artworkIndex: number;
  desktopArtworks: readonly string[];
  mobileArtworks: readonly string[];
}

export default function ParallaxBackground({
  artworkIndex,
  desktopArtworks,
  mobileArtworks,
}: ParallaxBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    // ── Check for reduced motion ──
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isReducedMotion = mediaQuery.matches;

    const onChange = (e: MediaQueryListEvent) => {
      isReducedMotion = e.matches;
      if (isReducedMotion && containerRef.current) {
        containerRef.current.style.transform = `translate3d(0px, 0px, 0px) scale(1)`;
      }
    };
    mediaQuery.addEventListener("change", onChange);

    // ── Mouse / Touch Parallax ──
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    const lerpAmount = 0.05;

    const handleMouseMove = (e: MouseEvent) => {
      if (isReducedMotion) return;
      const { innerWidth, innerHeight } = window;
      const nx = (e.clientX / innerWidth - 0.5) * 2; // -1 to 1
      const ny = (e.clientY / innerHeight - 0.5) * 2; // -1 to 1
      targetX = nx * 15; // max 15px shift
      targetY = ny * 15; // max 15px shift
    };

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (isReducedMotion) return;
      if (e.gamma !== null && e.beta !== null) {
        let x = e.gamma; // In degree in the range [-90,90]
        let y = e.beta; // In degree in the range [-180,180]

        // clamp
        if (x > 90) x = 90;
        if (x < -90) x = -90;
        if (y > 90) y = 90;
        if (y < -90) y = -90;

        targetX = (x / 90) * 15;
        targetY = (y / 90) * 15;
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("deviceorientation", handleDeviceOrientation, { passive: true });

    // ── Render Loop ──
    const render = () => {
      if (isReducedMotion) {
        animationRef.current = requestAnimationFrame(render);
        return;
      }

      timeRef.current += 0.0005; // extremely slow continuous drift

      currentX += (targetX - currentX) * lerpAmount;
      currentY += (targetY - currentY) * lerpAmount;

      const driftX = Math.sin(timeRef.current) * 8;
      const driftY = Math.cos(timeRef.current * 0.8) * 8;

      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${currentX + driftX}px, ${
          currentY + driftY
        }px, 0) scale(1.05)`;
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      mediaQuery.removeEventListener("change", onChange);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("deviceorientation", handleDeviceOrientation);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <div ref={containerRef} style={{ position: "absolute", inset: 0, willChange: "transform" }}>
        <BgLayer
          desktopSrc={desktopArtworks[0]}
          mobileSrc={mobileArtworks[0]}
          visible={artworkIndex === 0}
          layerKey="bg-lyr-0"
        />
        <BgLayer
          desktopSrc={desktopArtworks[1]}
          mobileSrc={mobileArtworks[1]}
          visible={artworkIndex === 1}
          layerKey="bg-lyr-1"
        />
      </div>
    </div>
  );
}
