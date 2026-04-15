/**
 * TMDB API barrel export.
 * Import from '@/lib/tmdb' or '../lib/tmdb' for convenience.
 */

// Config
export {
  TMDB_API_KEY,
  TMDB_BASE_URL,
  TMDB_IMAGE_BASE,
  POSTER_SIZES,
  BACKDROP_SIZES,
  PROFILE_SIZES,
  getImageUrl,
  GENRE_MAP,
  GENRE_ID_MAP,
  TV_GENRE_MAP,
  TV_GENRE_ID_MAP,
} from './config';

// API functions
export {
  TmdbApiError,
  getTrendingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getNowPlayingMovies,
  getUpcomingMovies,
  getMovieDetails,
  getMovieCredits,
  getMovieVideos,
  getSimilarMovies,
  getRecommendedMovies,
  discoverMovies,
  discoverTv,
  getTrendingTv,
  getPopularTv,
  getTopRatedTv,
  getTvShowDetails,
  getTvShowCredits,
  getTvShowVideos,
  getSimilarTvShows,
  getRecommendedTvShows,
  getSeasonDetails,
  searchMovies,
  searchTv,
  searchMulti,
  getMovieGenres,
  getTvGenres,
  movieToMediaItem,
  tvToMediaItem,
  movieDetailToMediaDetail,
  tvDetailToMediaDetail,
} from './api';

// Embed
export {
  getMovieEmbedUrl,
  getTvEmbedUrl,
  getMovieEmbedHtml,
  getTvEmbedHtml,
  isPlayerEvent,
} from './embed';

export type {
  EmbedOptions,
  PlayerEvent,
} from './embed';

// Re-export types
export type {
  TmdbGenre,
  TmdbMovie,
  TmdbMovieDetail,
  TmdbTvShow,
  TmdbTvShowDetail,
  TmdbCredits,
  TmdbCast,
  TmdbCrew,
  TmdbVideo,
  TmdbSearchResult,
  TmdbMovieList,
  TmdbTvList,
  TmdbGenreList,
  TmdbSearchMultiList,
  MediaType,
  MediaItem,
  MediaDetail,
  TmdbSeasonDetail,
  TmdbEpisode,
} from './types';

// Re-export schemas for custom usage
export {
  TmdbMovieSchema,
  TmdbMovieDetailSchema,
  TmdbTvShowSchema,
  TmdbTvShowDetailSchema,
  TmdbCreditsSchema,
  TmdbCastSchema,
  TmdbCrewSchema,
  TmdbVideoSchema,
  TmdbGenreSchema,
} from './schemas';
