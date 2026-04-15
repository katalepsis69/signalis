import { create } from 'zustand';
import type { MediaItem, MediaDetail } from '../lib/tmdb/types';
import type { TmdbCredits } from '../lib/tmdb/types';

// Session log entry
export interface SessionLogEntry {
  id: string;
  type: 'view' | 'rate' | 'watchlist' | 'search' | 'error' | 'slow' | 'system' | 'play' | 'navigate';
  message: string;
  detail?: string;
  timestamp: number;
}

interface AppState {
  // Selected media
  selectedMedia: MediaItem | null;
  setSelectedMedia: (media: MediaItem | null) => void;

  // Detail modal
  mediaDetail: MediaDetail | null;
  setMediaDetail: (detail: MediaDetail | null) => void;
  credits: TmdbCredits | null;
  setCredits: (credits: TmdbCredits | null) => void;
  isDetailLoading: boolean;
  setIsDetailLoading: (loading: boolean) => void;
  isPlayerActive: boolean;
  setIsPlayerActive: (active: boolean) => void;

  // Navigation
  isNavOpen: boolean;
  setIsNavOpen: (open: boolean) => void;
  currentSection: string;
  setCurrentSection: (section: string) => void;

  // Settings
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;

  // Watchlist panel
  watchlistPanelOpen: boolean;
  setWatchlistPanelOpen: (open: boolean) => void;

  // Signal Lost (Random Picker)
  signalLostOpen: boolean;
  setSignalLostOpen: (open: boolean) => void;

  // Session log
  sessionLog: SessionLogEntry[];
  addSessionLog: (entry: Omit<SessionLogEntry, 'id' | 'timestamp'>) => void;
  clearSessionLog: () => void;

  // Boot
  bootComplete: boolean;
  setBootComplete: (complete: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  selectedMedia: null,
  setSelectedMedia: (media) => set({ selectedMedia: media, isPlayerActive: false }),

  mediaDetail: null,
  setMediaDetail: (detail) => set({ mediaDetail: detail }),
  credits: null,
  setCredits: (credits) => set({ credits }),
  isDetailLoading: false,
  setIsDetailLoading: (loading) => set({ isDetailLoading: loading }),
  isPlayerActive: false,
  setIsPlayerActive: (active) => set({ isPlayerActive: active }),

  isNavOpen: false,
  setIsNavOpen: (open) => set({ isNavOpen: open }),
  currentSection: 'archive',
  setCurrentSection: (section) => set({ currentSection: section }),

  settingsOpen: false,
  setSettingsOpen: (open) => set({ settingsOpen: open }),

  watchlistPanelOpen: false,
  setWatchlistPanelOpen: (open) => set({ watchlistPanelOpen: open }),

  signalLostOpen: false,
  setSignalLostOpen: (open) => set({ signalLostOpen: open }),

  sessionLog: [],
  addSessionLog: (entry) => set((s) => ({
    sessionLog: [
      { ...entry, id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: Date.now() },
      ...s.sessionLog,
    ].slice(0, 100), // keep last 100
  })),
  clearSessionLog: () => set({ sessionLog: [] }),

  bootComplete: false,
  setBootComplete: (complete) => set({ bootComplete: complete }),
}));
