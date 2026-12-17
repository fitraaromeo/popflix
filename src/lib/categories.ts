export const CATEGORIES = [
  "K-Drama",
  "Korean Movie",
  "Indonesian Series",
  "Indonesian Movie",
  "ASEAN Movie",
  "Western Movie",
  "Western Series",
  "Japanese Series",
  "Anime",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type WatchStatus = "watchlist" | "watched";

export type WatchlistItem = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  status: WatchStatus;
  release_year: number | null;
  notes: string;
  created_at: string;
  updated_at: string;
};
