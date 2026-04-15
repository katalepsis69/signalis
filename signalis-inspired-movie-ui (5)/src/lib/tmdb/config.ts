/**
 * TMDB API Configuration
 * 
 * In production (Next.js), these would be server-only env vars.
 * In this Vite sandbox, they're exposed client-side — flagged for migration.
 */

export const TMDB_API_KEY = '3a16a4172e03d111270c5bf5c638f1a5';
export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

/** Image sizes for posters/backdrops */
export const POSTER_SIZES = {
  w92: `${TMDB_IMAGE_BASE}/w92`,
  w154: `${TMDB_IMAGE_BASE}/w154`,
  w185: `${TMDB_IMAGE_BASE}/w185`,
  w342: `${TMDB_IMAGE_BASE}/w342`,
  w500: `${TMDB_IMAGE_BASE}/w500`,
  w780: `${TMDB_IMAGE_BASE}/w780`,
  original: `${TMDB_IMAGE_BASE}/original`,
} as const;

export const BACKDROP_SIZES = {
  w300: `${TMDB_IMAGE_BASE}/w300`,
  w780: `${TMDB_IMAGE_BASE}/w780`,
  w1280: `${TMDB_IMAGE_BASE}/w1280`,
  original: `${TMDB_IMAGE_BASE}/original`,
} as const;

export const PROFILE_SIZES = {
  w45: `${TMDB_IMAGE_BASE}/w45`,
  w185: `${TMDB_IMAGE_BASE}/w185`,
  h632: `${TMDB_IMAGE_BASE}/h632`,
  original: `${TMDB_IMAGE_BASE}/original`,
} as const;

/** Helper to get full image URL */
export function getImageUrl(path: string | null, size: string = 'w500'): string {
  if (!path) return '';
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

/** TMDB genre ID → label mapping — MOVIES */
export const GENRE_MAP: Record<number, string> = {
  28: 'ACTION',
  12: 'ADVENTURE',
  16: 'ANIMATION',
  35: 'COMEDY',
  80: 'CRIME',
  99: 'DOCUMENTARY',
  18: 'DRAMA',
  10751: 'FAMILY',
  14: 'FANTASY',
  36: 'HISTORY',
  27: 'HORROR',
  10402: 'MUSIC',
  9648: 'MYSTERY',
  10749: 'ROMANCE',
  878: 'SCI-FI',
  10770: 'TV MOVIE',
  53: 'THRILLER',
  10752: 'WAR',
  37: 'WESTERN',
};

/** Reverse map: label → TMDB genre ID — MOVIES */
export const GENRE_ID_MAP: Record<string, number> = Object.fromEntries(
  Object.entries(GENRE_MAP).map(([id, label]) => [label, Number(id)])
);

/** TMDB genre ID → label mapping — TV SHOWS */
export const TV_GENRE_MAP: Record<number, string> = {
  10759: 'ACTION & ADVENTURE',
  16: 'ANIMATION',
  35: 'COMEDY',
  80: 'CRIME',
  99: 'DOCUMENTARY',
  18: 'DRAMA',
  10751: 'FAMILY',
  10762: 'KIDS',
  9648: 'MYSTERY',
  10763: 'NEWS',
  10764: 'REALITY',
  10765: 'SCI-FI & FANTASY',
  10766: 'SOAP',
  10767: 'TALK',
  10768: 'WAR & POLITICS',
  27: 'HORROR',
  10749: 'ROMANCE',
  37: 'WESTERN',
};

/** Reverse map: label → TMDB genre ID — TV SHOWS */
export const TV_GENRE_ID_MAP: Record<string, number> = Object.fromEntries(
  Object.entries(TV_GENRE_MAP).map(([id, label]) => [label, Number(id)])
);
