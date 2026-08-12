import { useState, useRef, useEffect } from "react";
import { PLAYLISTS } from "@/lib/playlists";
import { getYouTubeUrl } from "@/lib/tracks";

// ============================================================
// SocialLinks — Minimal icon-style social links
// ============================================================

const InstagramIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const YouTubeIcon = () => (
  <svg width="16" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.261 5.632 5.903-5.632Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function SocialLinks() {
  const [isYouTubeOpen, setIsYouTubeOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsYouTubeOpen(false);
      }
    }
    if (isYouTubeOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isYouTubeOpen]);

  return (
    <div className="relative flex items-center gap-3">
      <a
        href="https://www.instagram.com/truly_divyanshu/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className="text-white/50 hover:text-white/90 transition-colors duration-200 p-1"
      >
        <InstagramIcon />
      </a>

      <button
        ref={buttonRef}
        onClick={() => setIsYouTubeOpen(!isYouTubeOpen)}
        aria-label="View on YouTube"
        className={`text-white/50 hover:text-white/90 transition-colors duration-200 p-1 ${isYouTubeOpen ? "text-white/90" : ""}`}
      >
        <YouTubeIcon />
      </button>

      {/* YouTube Song List Panel */}
      {isYouTubeOpen && (
        <div
          ref={panelRef}
          className="absolute top-8 right-0 w-[280px] sm:w-[320px] max-h-[60vh] overflow-y-auto glass-pill rounded-2xl p-4 z-50 flex flex-col gap-4 scrollbar-none"
          style={{
            boxShadow: "0 12px 32px -8px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.2)",
            background: "rgba(20,15,10,0.85)"
          }}
        >
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <h2 className="font-yatra text-cream text-lg">YouTube Songs</h2>
            <button
              onClick={() => setIsYouTubeOpen(false)}
              className="text-white/40 hover:text-white focus:outline-none p-1"
              aria-label="Close panel"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          
          <div className="flex flex-col gap-4">
            {PLAYLISTS.map((pl) => (
              <div key={pl.id} className="flex flex-col gap-2">
                <h3 className="font-yatra text-accent-soft text-sm">{pl.nameHindi || pl.name}</h3>
                <div className="flex flex-col gap-1.5">
                  {pl.tracks.map((track) => (
                    <a
                      key={track.id}
                      href={getYouTubeUrl(track.videoId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors duration-150"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <p className="text-[13px] font-semibold text-white/90 truncate font-ui leading-tight">{track.title}</p>
                        <p className="text-[11px] text-white/50 truncate font-ui mt-0.5">{track.artist}</p>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-accent/70 group-hover:text-accent transition-colors shrink-0">Watch</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
