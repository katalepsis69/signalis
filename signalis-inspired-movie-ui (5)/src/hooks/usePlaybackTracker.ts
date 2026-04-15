import { useEffect, useRef, useCallback } from 'react';
import { isPlayerEvent } from '../lib/tmdb/embed';
import type { PlayerEvent } from '../lib/tmdb/embed';
import { useUserStore } from '../store/useUserStore';
import type { MediaType } from '../lib/tmdb/types';

interface UsePlaybackTrackerOptions {
  mediaId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  season?: number;
  episode?: number;
  enabled?: boolean;
}

/**
 * Listens to vidking player postMessage events and saves
 * watch progress to the user store (localStorage).
 */
export function usePlaybackTracker({
  mediaId,
  mediaType,
  title,
  posterPath,
  season,
  episode,
  enabled = true,
}: UsePlaybackTrackerOptions) {
  const updateWatchProgress = useUserStore((s) => s.updateWatchProgress);
  const lastSaveRef = useRef(0);
  const playerStateRef = useRef<{
    playing: boolean;
    currentTime: number;
    duration: number;
    progress: number;
  }>({ playing: false, currentTime: 0, duration: 0, progress: 0 });

  const handleMessage = useCallback(
    (event: MessageEvent) => {
      if (!enabled) return;

      let parsed: unknown;
      try {
        if (typeof event.data === 'string') {
          parsed = JSON.parse(event.data);
        } else {
          parsed = event.data;
        }
      } catch {
        return;
      }

      if (!isPlayerEvent(parsed)) return;

      const playerEvent: PlayerEvent = parsed;
      const { data } = playerEvent;

      // Verify this event is for our media
      if (String(data.id) !== String(mediaId)) return;

      playerStateRef.current = {
        playing: data.event === 'play',
        currentTime: data.currentTime,
        duration: data.duration,
        progress: data.progress,
      };

      // Throttle saves — every 5 seconds
      const now = Date.now();
      if (data.event === 'timeupdate' && now - lastSaveRef.current < 5000) return;

      // Always save on pause, seeked, ended
      if (
        data.event === 'timeupdate' ||
        data.event === 'pause' ||
        data.event === 'seeked' ||
        data.event === 'ended'
      ) {
        lastSaveRef.current = now;
        updateWatchProgress({
          id: mediaId,
          mediaType,
          title,
          posterPath,
          currentTime: data.currentTime,
          duration: data.duration,
          progress: data.progress,
          season,
          episode,
          completed: data.event === 'ended',
        });
      }
    },
    [enabled, mediaId, mediaType, title, posterPath, season, episode, updateWatchProgress]
  );

  useEffect(() => {
    if (!enabled) return;
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [handleMessage, enabled]);

  return playerStateRef;
}

/**
 * Format seconds to HH:MM:SS or MM:SS
 */
export function formatTime(seconds: number): string {
  if (!seconds || seconds <= 0) return '0:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}
