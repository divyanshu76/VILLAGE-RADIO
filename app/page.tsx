"use client";

import { useState, useCallback } from "react";
import TopBar from "./components/TopBar";
import RadioPlayer from "./components/RadioPlayer";
import Shayari from "./components/Shayari";
import { PLAYLISTS } from "@/lib/playlists";
import type { Playlist } from "@/lib/playlists";
import { track as analyticsTrack } from "@vercel/analytics";
import ParallaxBackground from "./components/ParallaxBackground";

// ============================================================
// ARTWORK CONFIGURATION
// Desktop: scene-wide-*.png  (landscape)
// Mobile:  scene-tall-*.png  (portrait)
// NEVER swap desktop/mobile — wrong composition.
//
// artworkIndex = currentTrackIndex % 2
//   0 → scene-*-1  |  1 → scene-*-2
// ============================================================
const DESKTOP_ARTWORKS = ["/bg/scene-wide-1.png", "/bg/scene-wide-2.png"] as const;
const MOBILE_ARTWORKS  = ["/bg/scene-tall-1.png",  "/bg/scene-tall-2.png"]  as const;

const VINYL_ARTWORK = DESKTOP_ARTWORKS[0];

// ============================================================
// Grain — SVG feTurbulence noise texture
// ============================================================
const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23g)' opacity='1'/%3E%3C/svg%3E")`;

// BgLayer has been moved to ParallaxBackground.tsx

// ============================================================
// PlaylistSelector — Hindi named, subtle environment-blending
// ============================================================
interface PlaylistSelectorProps {
  playlists: Playlist[];
  activeId: string;
  onSelect: (playlist: Playlist) => void;
}

function PlaylistSelector({ playlists, activeId, onSelect }: PlaylistSelectorProps) {
  return (
    <div className="flex gap-1.5" role="tablist" aria-label="Playlists">
      {playlists.map((pl) => {
        const isActive = pl.id === activeId;
        const label = pl.nameHindi ?? pl.name;
        return (
          <button
            key={pl.id}
            role="tab"
            aria-selected={isActive}
            aria-label={`${label} playlist`}
            onClick={() => onSelect(pl)}
            style={{
              fontFamily: "'Yatra One', serif",
              fontSize: "clamp(0.68rem, 1.9vw, 0.82rem)",
              padding: "4px 12px",
              borderRadius: 20,
              border: isActive
                ? "1px solid rgba(212,145,50,0.5)"
                : "1px solid rgba(255,255,255,0.09)",
              background: isActive
                ? "rgba(212,145,50,0.16)"
                : "rgba(255,255,255,0.05)",
              color: isActive ? "hsl(38 85% 72%)" : "rgba(255,255,255,0.42)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              cursor: "pointer",
              transition: "all 0.2s ease",
              letterSpacing: "0.01em",
              lineHeight: 1.5,
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
// Page — Main immersive experience
// ============================================================
export default function Page() {
  const [activePlaylist, setActivePlaylist] = useState<Playlist>(PLAYLISTS[0]);
  // currentTrackIndex is the single source of truth for artwork.
  // Lifted here from RadioPlayer via onTrackChange callback.
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  // artworkIndex is always derived — never drifts out of sync
  const artworkIndex = currentTrackIndex % 2;

  const handlePlaylistChange = useCallback((playlist: Playlist) => {
    setActivePlaylist(playlist);
    setCurrentTrackIndex(0); // reset → artwork 0
    analyticsTrack("playlist_change", {
      playlistId: playlist.id,
      playlistName: playlist.name,
    });
  }, []);

  const handleTrackChange = useCallback((index: number) => {
    setCurrentTrackIndex(index);
  }, []);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-between overflow-hidden">

      {/* ── PARALLAX BACKGROUND (crossfading + motion) ───────── */}
      <ParallaxBackground
        artworkIndex={artworkIndex}
        desktopArtworks={DESKTOP_ARTWORKS}
        mobileArtworks={MOBILE_ARTWORKS}
      />

      {/* ── CINEMATIC OVERLAY ──────────────────────────────────
          Top dark (38%) → transparent middle → bottom dark (86%)
      */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 10,
          pointerEvents: "none",
          background: `linear-gradient(
            to bottom,
            rgba(10,7,3,0.38) 0%,
            rgba(10,7,3,0.10) 18%,
            transparent 38%,
            transparent 50%,
            rgba(10,7,3,0.56) 72%,
            rgba(10,7,3,0.88) 100%
          )`,
        }}
      />

      {/* ── GRAIN ──────────────────────────────────────────────
          mix-blend-mode: overlay, opacity 0.22
      */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 11,
          pointerEvents: "none",
          backgroundImage: GRAIN_SVG,
          backgroundRepeat: "repeat",
          backgroundSize: "300px 300px",
          mixBlendMode: "overlay",
          opacity: 0.22,
        }}
      />

      {/* ── TOP BAR ────────────────────────────────────────── */}
      <TopBar />

      {/* ── HINDI BRANDING ─────────────────────────────────────
          गाँव की शाम  (Yatra One font)
          गाँव की शाम, कहानियों के नाम।
          No emoji. No English in branding.
      */}
      <div
        className="relative flex flex-col items-center text-center select-none pointer-events-none"
        style={{
          zIndex: 20,
          paddingTop: "max(5rem, calc(env(safe-area-inset-top) + 4rem))",
        }}
      >
        <h1
          style={{
            fontFamily: "'Yatra One', serif",
            fontSize: "clamp(1.6rem, 5vw, 2.8rem)",
            fontWeight: 400,
            color: "hsl(42 60% 93%)",
            letterSpacing: "0.015em",
            lineHeight: 1.2,
            textShadow: "0 2px 18px rgba(0,0,0,0.8), 0 1px 4px rgba(0,0,0,0.9)",
          }}
        >
          गाँव की शाम
        </h1>
        <p
          style={{
            fontFamily: "'Yatra One', serif",
            fontSize: "clamp(0.7rem, 1.9vw, 0.88rem)",
            color: "rgba(245,239,232,0.46)",
            marginTop: "0.55rem",
            letterSpacing: "0.015em",
            textShadow: "0 1px 8px rgba(0,0,0,0.85)",
          }}
        >
          गाँव की शाम, कहानियों के नाम।
        </p>
      </div>

      {/* ── ARTWORK SPACER (village scene visible) ─────────── */}
      <div className="flex-1" aria-hidden="true" />

      {/* ── SHAYARI ────────────────────────────────────────────
          Floats above the player, below center.
          No card/box background — text floats over artwork.
          Shayari timing is independent of song/playlist.
      */}
      <div
        className="relative w-full flex justify-center"
        style={{
          zIndex: 20,
          paddingBottom: "1.25rem",
          paddingLeft: "max(1.5rem, env(safe-area-inset-left))",
          paddingRight: "max(1.5rem, env(safe-area-inset-right))",
        }}
      >
        <Shayari />
      </div>

      {/* ── BOTTOM PLAYER SECTION ──────────────────────────── */}
      <div
        className="relative w-full flex flex-col items-center gap-2.5"
        style={{
          zIndex: 20,
          paddingLeft: "max(0.75rem, env(safe-area-inset-left))",
          paddingRight: "max(0.75rem, env(safe-area-inset-right))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
      >
        {/* Playlist switcher — Hindi, subtle */}
        <PlaylistSelector
          playlists={PLAYLISTS}
          activeId={activePlaylist.id}
          onSelect={handlePlaylistChange}
        />

        {/* RadioPlayer: YouTube engine + custom controls */}
        <div className="w-full max-w-xl flex flex-col items-center gap-3">
          <RadioPlayer
            playlist={activePlaylist}
            vinylSrc={VINYL_ARTWORK}
            currentTrackIndex={currentTrackIndex}
            onTrackChange={handleTrackChange}
          />
        </div>
      </div>
    </main>
  );
}
