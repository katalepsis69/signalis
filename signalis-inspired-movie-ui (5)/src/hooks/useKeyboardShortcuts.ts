/**
 * useKeyboardShortcuts — Global keyboard shortcuts
 * Activated only when not typing in an input/textarea
 */

import { useEffect } from 'react';
import { useStore } from '../store/useStore';
// Catalog params available via direct DOM interaction
import { playSound } from './useSound';

export function useKeyboardShortcuts() {
  const { setCurrentSection, setSelectedMedia, setSettingsOpen, setWatchlistPanelOpen } = useStore();

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      // Don't trigger when typing in inputs
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.target as HTMLElement)?.isContentEditable) return;

      // Also don't trigger when modal is open (Escape handled by modal)
      const modalOpen = useStore.getState().selectedMedia !== null;

      const key = e.key.toLowerCase();

      switch (key) {
        // ─── Navigation ───────────────────────
        case '1':
          e.preventDefault();
          setCurrentSection('archive');
          playSound('navigate');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          break;
        case '2':
          e.preventDefault();
          setCurrentSection('catalog');
          playSound('navigate');
          const catalogEl = document.getElementById('catalog-section');
          catalogEl?.scrollIntoView({ behavior: 'smooth' });
          break;
        case '3':
          e.preventDefault();
          setCurrentSection('transmissions');
          playSound('navigate');
          const txEl = document.getElementById('transmissions-section');
          txEl?.scrollIntoView({ behavior: 'smooth' });
          break;
        case '4':
          e.preventDefault();
          setCurrentSection('terminal');
          playSound('navigate');
          const termEl = document.getElementById('terminal-section');
          termEl?.scrollIntoView({ behavior: 'smooth' });
          break;

        // ─── Quick Actions ────────────────────
        case '/':
          e.preventDefault();
          playSound('click');
          // Focus search input in catalog
          setCurrentSection('catalog');
          setTimeout(() => {
            const searchEl = document.getElementById('catalog-search-input');
            searchEl?.focus();
            const catalogEl2 = document.getElementById('catalog-section');
            catalogEl2?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
          break;

        case 'w':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            playSound('open');
            setWatchlistPanelOpen(true);
          }
          break;

        case ',':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            playSound('open');
            setSettingsOpen(true);
          }
          break;

        case 'escape':
          if (!modalOpen) {
            // Close any open panel
            setSettingsOpen(false);
            setWatchlistPanelOpen(false);
          }
          break;

        // ─── Scroll shortcuts ─────────────────
        case 'g':
          if (!e.shiftKey) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            playSound('navigate');
          } else {
            e.preventDefault();
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            playSound('navigate');
          }
          break;
      }
    }

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setCurrentSection, setSelectedMedia, setSettingsOpen, setWatchlistPanelOpen]);
}
