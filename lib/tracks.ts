// ============================================================
// GAON KI SHAAM — Track Data
// ============================================================

export type Track = {
  id: string;
  title: string;
  artist: string;
  film?: string;
  year?: number;
  duration?: number;
  videoId?: string;
};

export function isValidVideoId(videoId?: string): boolean {
  if (!videoId) return false;
  if (videoId.trim() === "") return false;
  if (videoId === "REPLACE_WITH_YOUR_VIDEO_ID") return false;
  if (videoId.includes("REPLACE")) return false;
  if (videoId.length !== 11) return false;
  return true;
}

export function getYouTubeUrl(videoId?: string): string {
  if (!videoId || !isValidVideoId(videoId)) return "";
  return `https://www.youtube.com/watch?v=${videoId}`;
}

// ============================================================
// PLAYLIST 1: गाँव की शाम (Gaon Ki Shaam)
// Theme: Kishore Kumar, nostalgic village evening, sunset, travel
// ============================================================
export const TRACKS_GAON_KI_SHAAM: Track[] = [
  {
    id: "gks-01",
    title: "Yeh Shaam Mastani",
    artist: "Kishore Kumar",
    film: "Kati Patang",
    videoId: "xP2OcqFcKSY",
  },
  {
    id: "gks-02",
    title: "Musafir Hoon Yaaron",
    artist: "Kishore Kumar",
    film: "Parichay",
    videoId: "1DwROkoAAcI",
  },
  {
    id: "gks-03",
    title: "Aanewala Pal Janewala Hai",
    artist: "Kishore Kumar",
    film: "Gol Maal",
    videoId: "tIJBsWXJdhs",
  },
  {
    id: "gks-04",
    title: "Zindagi Ek Safar Hai Suhana",
    artist: "Kishore Kumar",
    film: "Andaz",
    videoId: "GjPGVVebVUc",
  },
  {
    id: "gks-05",
    title: "Chala Jata Hoon",
    artist: "Kishore Kumar",
    film: "Mere Jeevan Saathi",
    videoId: "ImOpY8gyn18",
  },
  {
    id: "gks-06",
    title: "Pal Pal Dil Ke Paas",
    artist: "Kishore Kumar",
    film: "Blackmail",
    videoId: "Vabo2KVaEwA",
  },
  {
    id: "gks-07",
    title: "O Mere Dil Ke Chain",
    artist: "Kishore Kumar",
    film: "Mere Jeevan Saathi",
    videoId: "_w14bUcxl1c",
  },
  {
    id: "gks-08",
    title: "Chhu Kar Mere Manko",
    artist: "Kishore Kumar",
    film: "Yaarana",
    videoId: "BOLYNw3x1lE",
  },
  {
    id: "gks-09",
    title: "Yeh Jeevan Hai",
    artist: "Kishore Kumar",
    film: "Piya Ka Ghar",
    videoId: "IEcYHmAbznE",
  },
  {
    id: "gks-10",
    title: "O Saathi Re",
    artist: "Kishore Kumar",
    film: "Muqaddar Ka Sikandar",
    videoId: "EkDtRsNRTjA",
  },
  {
    id: "gks-11",
    title: "Rimjhim Gire Saawan",
    artist: "Kishore Kumar",
    film: "Manzil",
    videoId: "6C7R_CUJgHQ",
  },
];

// ============================================================
// PLAYLIST 2: मिट्टी की धुन (Mitti Ki Dhun)
// Theme: Earthy Indian nostalgia, simple life, philosophy
// ============================================================
export const TRACKS_MITTI_KI_DHUN: Track[] = [
  {
    id: "mkd-01",
    title: "Aa Chal Ke Tujhe",
    artist: "Kishore Kumar",
    videoId: "Y_8VmzWOsgs",
  },
  {
    id: "mkd-02",
    title: "Zindagi Kaisi Hai Paheli",
    artist: "Manna Dey",
    videoId: "ciU2Kb0bxew",
  },
  {
    id: "mkd-03",
    title: "Jeena Yahan Marna Yahan",
    artist: "Mukesh",
    videoId: "KytXORmQ8VM",
  },
  {
    id: "mkd-04",
    title: "Kahin Door Jab Din Dhal Jaye",
    artist: "Mukesh",
    videoId: "w0AkZQUokog",
  },
  {
    id: "mkd-05",
    title: "Main Zindagi Ka Saath Nibhata Chala Gaya",
    artist: "Mohammed Rafi",
    videoId: "toM9LO08dj0",
  },
  {
    id: "mkd-06",
    title: "Nadiya Chale Chale Re Dhara",
    artist: "Manna Dey",
    videoId: "XAym9dVyljM",
  },
  {
    id: "mkd-07",
    title: "Dukh To Apna Saathi Hai",
    artist: "Mohammed Rafi",
    videoId: "7WSTvUGF4vs",
  },
  {
    id: "mkd-08",
    title: "Kiska Rasta Dekhe",
    artist: "Kishore Kumar",
    videoId: "yfpZ_X1ItIo",
  },
  {
    id: "mkd-09",
    title: "Chal Akela Chal Akela",
    artist: "Mukesh",
    videoId: "X9Fc5Q8oHzA",
  },
];

// ============================================================
// PLAYLIST 3: रात की बैठक (Raat Ki Baithak)
// Theme: Late evening, night, soft romance, deep calm
// ============================================================
export const TRACKS_RAAT_KI_BAITHAK: Track[] = [
  {
    id: "rkb-01",
    title: "Tere Bina Zindagi Se Koi",
    artist: "Lata Mangeshkar / Kishore Kumar",
    videoId: "8-HnmVg0-O8",
  },
  {
    id: "rkb-02",
    title: "Faza Bhi Hai Jawan Jawan",
    artist: "Salma Agha",
    videoId: "zr7TrDf7AxM", // using PL3 specific videoId
  },
  {
    id: "rkb-03",
    title: "Teri Yaad Aa Rahi Hai",
    artist: "Amit Kumar", // from Love Story
    videoId: "-uk8wuWE3sw",
  },
  {
    id: "rkb-04",
    title: "Aap Ki Aankhon Mein Kuch",
    artist: "Kishore Kumar / Lata Mangeshkar",
    videoId: "oF1A2FGPzB4", // using PL3 specific videoId
  },
  {
    id: "rkb-05",
    title: "Itna Na Mujhse Tu Pyar Badha",
    artist: "Lata Mangeshkar / Talat Mahmood",
    videoId: "Q__-cYB1u18", // using PL3 specific videoId
  },
  {
    id: "rkb-06",
    title: "Hum Tere Pyar Mein",
    artist: "Lata Mangeshkar",
    videoId: "7fsme4Nn6yw", // using PL3 specific videoId
  },
  {
    id: "rkb-07",
    title: "Dil Cheez Kya Hai",
    artist: "Asha Bhosle",
    videoId: "PoZs6-tZae4",
  },
  {
    id: "rkb-08",
    title: "Chura Liya Hai Tumne Jo Dil Ko",
    artist: "Asha Bhosle / Mohammed Rafi",
    videoId: "_R7Po4Wpbj8", // using PL3 specific videoId
  },
];
