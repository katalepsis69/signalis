/**
 * Vidking embed URL builder.
 * 
 * Movie embed:   https://www.vidking.net/embed/movie/{tmdbId}?color=e4002b&...
 * TV embed:      https://www.vidking.net/embed/tv/{tmdbId}/{season}/{episode}?color=e4002b&...
 * 
 * Progress Tracking:
 * Player sends postMessage events: timeupdate, play, pause, ended, seeked
 * Listen with: window.addEventListener("message", handler)
 */

const VIDKING_BASE = 'https://www.vidking.net/embed';

export interface EmbedOptions {
  /** Accent color (hex without #). Default: e4002b (SIGNALIS red) */
  color?: string;
  /** Auto-play the video. Default: true */
  autoPlay?: boolean;
  /** Show next episode button (TV only). Default: true */
  nextEpisode?: boolean;
  /** Show episode selection menu (TV only). Default: true */
  episodeSelector?: boolean;
  /** Start time in seconds (resume position). Default: 0 */
  progress?: number;
}

const defaultOptions: EmbedOptions = {
  color: 'e4002b',
  autoPlay: true,
  nextEpisode: true,
  episodeSelector: true,
  progress: 0,
};

/** Build query string from embed options */
function buildQuery(opts: EmbedOptions): string {
  const merged = { ...defaultOptions, ...opts };
  const params = new URLSearchParams();
  params.set('color', merged.color!);
  params.set('autoPlay', String(merged.autoPlay ?? true));
  params.set('nextEpisode', String(merged.nextEpisode ?? true));
  params.set('episodeSelector', String(merged.episodeSelector ?? true));
  if (merged.progress && merged.progress > 0) {
    params.set('progress', String(Math.floor(merged.progress)));
  }
  return params.toString();
}

/**
 * Get vidking embed URL for a movie
 */
export function getMovieEmbedUrl(tmdbId: number, options?: EmbedOptions): string {
  const query = buildQuery({ ...defaultOptions, ...options });
  return `${VIDKING_BASE}/movie/${tmdbId}?${query}`;
}

/**
 * Get vidking embed URL for a TV show episode
 */
export function getTvEmbedUrl(
  tmdbId: number,
  season: number = 1,
  episode: number = 1,
  options?: EmbedOptions,
): string {
  const query = buildQuery({ ...defaultOptions, ...options });
  return `${VIDKING_BASE}/tv/${tmdbId}/${season}/${episode}?${query}`;
}

/**
 * Generate iframe embed HTML for a movie
 */
export function getMovieEmbedHtml(tmdbId: number, options?: EmbedOptions): string {
  const src = getMovieEmbedUrl(tmdbId, options);
  return `<iframe src="${src}" width="100%" height="600" frameborder="0" allowfullscreen></iframe>`;
}

/**
 * Generate iframe embed HTML for a TV show episode
 */
export function getTvEmbedHtml(
  tmdbId: number,
  season: number = 1,
  episode: number = 1,
  options?: EmbedOptions,
): string {
  const src = getTvEmbedUrl(tmdbId, season, episode, options);
  return `<iframe src="${src}" width="100%" height="600" frameborder="0" allowfullscreen></iframe>`;
}

// ─── Playback Event Types ────────────────────────────────────

export interface PlayerEvent {
  type: 'PLAYER_EVENT';
  data: {
    event: 'timeupdate' | 'play' | 'pause' | 'ended' | 'seeked';
    currentTime: number;      // seconds
    duration: number;          // seconds total
    progress: number;          // percentage 0-100
    id: string;                // TMDB ID
    mediaType: 'movie' | 'tv';
    season?: number;
    episode?: number;
    timestamp: number;         // unix ms
  };
}

/**
 * Type guard for vidking player events
 */
export function isPlayerEvent(data: unknown): data is PlayerEvent {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as Record<string, unknown>;
  return (
    obj.type === 'PLAYER_EVENT' &&
    typeof obj.data === 'object' &&
    obj.data !== null &&
    typeof (obj.data as Record<string, unknown>).event === 'string'
  );
}
