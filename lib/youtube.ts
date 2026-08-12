// ============================================================
// GAON KI SHAAM — YouTube IFrame Player API Loader
// ============================================================
// Loads the YouTube IFrame Player API script once.
// Provides a typed promise-based interface for the YT global.
// ============================================================

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady: () => void;
  }
}

let apiReadyPromise: Promise<void> | null = null;

/**
 * Loads the YouTube IFrame Player API.
 * Resolves when window.YT is available.
 * Safe to call multiple times — only loads once.
 */
export function loadYouTubeAPI(): Promise<void> {
  if (apiReadyPromise) return apiReadyPromise;

  apiReadyPromise = new Promise<void>((resolve) => {
    // Already loaded?
    if (typeof window !== "undefined" && window.YT && window.YT.Player) {
      resolve();
      return;
    }

    // Set up the callback BEFORE injecting the script
    const existingCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (existingCallback) existingCallback();
      resolve();
    };

    // Inject the script tag
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    const firstScript = document.getElementsByTagName("script")[0];
    firstScript?.parentNode?.insertBefore(tag, firstScript);
  });

  return apiReadyPromise;
}

/**
 * YouTube Player event states.
 * These match the YT.PlayerState enum values.
 */
export const YT_STATE = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
} as const;

export type YTState = (typeof YT_STATE)[keyof typeof YT_STATE];
