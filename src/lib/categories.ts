export const CATEGORIES = [
  "Drakor",
  "Film Korea",
  "Series Indo",
  "Film Indo",
  "Film Asean",
  "Film Barat",
  "Series Barat",
  "Series Jepang",
  "Anime",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type WatchlistItem = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  notes: string;
  created_at: string;
  updated_at: string;
};