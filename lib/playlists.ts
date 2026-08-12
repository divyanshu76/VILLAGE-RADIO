// ============================================================
// GAON KI SHAAM — Playlists
// ============================================================
// Three themed playlist slots.
// Changing a playlist only requires modifying the tracks array.
// When switching playlists, the player resets to track index 0.
// ============================================================

import {
  type Track,
  TRACKS_GAON_KI_SHAAM,
  TRACKS_MITTI_KI_DHUN,
  TRACKS_RAAT_KI_BAITHAK,
} from "./tracks";

export type Playlist = {
  id: string;
  name: string;
  nameHindi?: string;
  description: string;
  tracks: Track[];
};

// ============================================================
// PLAYLISTS
// ============================================================

export const PLAYLISTS: Playlist[] = [
  {
    id: "gaon-ki-shaam",
    name: "Gaon Ki Shaam",
    nameHindi: "गाँव की शाम",
    description: "Evening folk songs from the village.",
    tracks: TRACKS_GAON_KI_SHAAM,
  },
  {
    id: "mitti-ki-dhun",
    name: "Mitti Ki Dhun",
    nameHindi: "मिट्टी की धुन",
    description: "Songs of soil and season.",
    tracks: TRACKS_MITTI_KI_DHUN,
  },
  {
    id: "raat-ki-baithak",
    name: "Raat Ki Baithak",
    nameHindi: "रात की बैठक",
    description: "Late night stories and melodies.",
    tracks: TRACKS_RAAT_KI_BAITHAK,
  },
];

export const DEFAULT_PLAYLIST = PLAYLISTS[0];
