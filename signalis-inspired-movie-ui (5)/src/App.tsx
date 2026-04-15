import { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MovieGrid from './components/MovieGrid';
import MovieModal from './components/MovieModal';
import Footer from './components/Footer';
import Scanlines from './components/Scanlines';
import ErrorBoundary from './components/ErrorBoundary';
import OfflineDetector from './components/OfflineDetector';
import BootSequence from './components/BootSequence';
import Settings from './components/Settings';
import WatchlistPanel from './components/WatchlistPanel';
import ContentRow from './components/ContentRow';
import RandomPicker from './components/RandomPicker';
import SystemMonitor from './components/SystemMonitor';
import { useStore } from './store/useStore';
import {
  shouldShowBoot,
  applyFontSettings,
  isDataSaverActive,
} from './hooks/useDeviceCapability';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

function SectionDivider() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
      <div className="hline-dim" />
    </div>
  );
}

export default function App() {
  const currentSection = useStore((s) => s.currentSection);
  const bootComplete = useStore((s) => s.bootComplete);
  const setBootComplete = useStore((s) => s.setBootComplete);
  const signalLostOpen = useStore((s) => s.signalLostOpen);
  const [showBoot, setShowBoot] = useState(() => !bootComplete && shouldShowBoot());
  const [dataSaverOn, setDataSaverOn] = useState(() => isDataSaverActive());
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  useEffect(() => { applyFontSettings(); }, []);
  useEffect(() => {
    const handler = () => setDataSaverOn(isDataSaverActive());
    window.addEventListener('signalis_datasaver_changed', handler);
    return () => window.removeEventListener('signalis_datasaver_changed', handler);
  }, []);

  useKeyboardShortcuts();

  const setCurrentSection = useStore((s) => s.setCurrentSection);

  const handleBootComplete = () => {
    setCurrentSection('archive');
    setShowBoot(false);
    setBootComplete(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <ErrorBoundary>
      {showBoot && <BootSequence onComplete={handleBootComplete} />}

      {!showBoot && (
        <div className="relative min-h-screen bg-[#0A0A0A]">
          <Scanlines />
          {dataSaverOn && <div className="data-saver-badge">📶 DATA SAVER</div>}
          <motion.div className="fixed top-0 left-0 right-0 h-[2px] bg-[#E4002B] z-[60] origin-left" style={{ scaleX }} />
          <OfflineDetector />
          <Navbar />

          <main className="relative z-10">
            {currentSection === 'archive' && (
              <>
                <Hero />
                <SectionDivider />
                <div className="space-y-10 py-8">
                  <ContentRow title="NOW IN THEATERS" dataSource="now_playing" icon="▶" />
                  <ContentRow title="UPCOMING RELEASES" dataSource="upcoming" icon="◎" />
                  <ContentRow title="TOP RATED FILMS" dataSource="top_rated_movies" icon="★" />
                  <ContentRow title="TRENDING TV SERIES" dataSource="trending_tv" icon="◈" />
                  <ContentRow title="TOP RATED TV" dataSource="top_rated_tv" icon="◆" />
                </div>
                <SectionDivider />
                <SystemMonitor />
              </>
            )}

            {currentSection === 'catalog' && (
              <div className="pt-24" id="catalog-section">
                <MovieGrid />
              </div>
            )}

            {currentSection === 'monitor' && (
              <div className="pt-24" id="monitor-section">
                <SystemMonitor />
              </div>
            )}

            <Footer />
          </main>

          <MovieModal />
          <Settings />
          <WatchlistPanel />

          {/* Signal Lost — Random Picker Modal */}
          {signalLostOpen && <RandomPicker />}
        </div>
      )}
    </ErrorBoundary>
  );
}
