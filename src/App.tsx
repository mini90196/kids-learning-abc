import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AppRoute, AppSettings, SubjectType, UserProgress } from './data/types';
import {
  loadProgress,
  loadSettings,
  resetProgressStorage,
  saveProgress,
  saveSettings,
} from './services/storage';
import { audioManager } from './services/audioManager';
import { sfx } from './services/sfx';
import { AppShell } from './components/AppShell';
import { ParentGateModal } from './components/ParentGateModal';
import { HomePage } from './pages/HomePage';
import { ModeHubPage } from './pages/ModeHubPage';
import { ExplorePage } from './pages/ExplorePage';
import { ListenFindGame } from './pages/ListenFindGame';
import { BubblePopGame } from './pages/BubblePopGame';
import { MatchConnectGame } from './pages/MatchConnectGame';
import { RewardAlbum } from './pages/RewardAlbum';

export function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [prevRoute, setPrevRoute] = useState<AppRoute>('home');
  const [subject, setSubject] = useState<SubjectType>('abc');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [parentModalOpen, setParentModalOpen] = useState(false);

  // 同步設定至 AudioManager 與 localStorage
  useEffect(() => {
    audioManager.setSettings({
      soundEnabled: settings.soundEnabled,
      speechRate: settings.speechRate,
    });
    saveSettings(settings);
  }, [settings]);

  // 同步學習進度至 localStorage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const navigate = (next: AppRoute) => {
    audioManager.stopAll();
    setPrevRoute(route);
    setRoute(next);
  };

  const handleSelectSubject = (nextSubject: SubjectType) => {
    setSubject(nextSubject);
    setPrevRoute('home');
    setRoute('mode-hub');
  };

  const handleEarnStars = (count: number) => {
    setProgress((prev) => ({
      ...prev,
      stars: prev.stars + count,
    }));
  };

  const handleCompleteGame = (bonusStars: number) => {
    setProgress((prev) => ({
      ...prev,
      stars: prev.stars + bonusStars,
      gamesCompleted: prev.gamesCompleted + 1,
    }));
  };

  const handleMarkExplored = (itemId: string) => {
    setProgress((prev) => {
      if (prev.exploredIds.includes(itemId)) return prev;
      sfx.playStar();
      return {
        ...prev,
        stars: prev.stars + 1,
        exploredIds: [...prev.exploredIds, itemId],
      };
    });
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleSound = () => {
    const nextEnabled = !settings.soundEnabled;
    handleUpdateSettings({ soundEnabled: nextEnabled });
    if (nextEnabled) {
      audioManager.unlock();
      sfx.setEnabled(true);
      sfx.playTap();
    }
  };

  const handleResetProgress = () => {
    setProgress(resetProgressStorage());
  };

  const handleGoBack = () => {
    if (route === 'rewards') {
      navigate(prevRoute === 'rewards' ? 'home' : prevRoute);
      return;
    }
    if (
      route === 'explore' ||
      route === 'listen-find' ||
      route === 'bubble-pop' ||
      route === 'match-connect'
    ) {
      navigate('mode-hub');
      return;
    }
    navigate('home');
  };

  return (
    <>
      <AppShell
        route={route}
        subject={subject}
        stars={progress.stars}
        soundEnabled={settings.soundEnabled}
        onGoHome={() => navigate('home')}
        onGoBack={handleGoBack}
        onSwitchSubject={(next) => {
          audioManager.stopAll();
          setSubject(next);
        }}
        onOpenRewards={() => navigate(route === 'rewards' ? (prevRoute === 'rewards' ? 'home' : prevRoute) : 'rewards')}
        onToggleSound={handleToggleSound}
        onOpenParentSettings={() => setParentModalOpen(true)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${route}-${subject}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col w-full"
          >
            {route === 'home' && (
              <HomePage
                progress={progress}
                onSelectSubject={handleSelectSubject}
                onOpenRewards={() => navigate('rewards')}
              />
            )}

            {route === 'mode-hub' && (
              <ModeHubPage
                subject={subject}
                progress={progress}
                onSelectMode={(mode) => navigate(mode)}
              />
            )}

            {route === 'explore' && (
              <ExplorePage
                subject={subject}
                exploredIds={progress.exploredIds}
                onMarkExplored={handleMarkExplored}
              />
            )}

            {route === 'listen-find' && (
              <ListenFindGame
                subject={subject}
                onEarnStars={handleEarnStars}
                onCompleteGame={handleCompleteGame}
                onBackToHub={() => navigate('mode-hub')}
              />
            )}

            {route === 'bubble-pop' && (
              <BubblePopGame
                subject={subject}
                showHint={settings.showBubbleHint}
                onEarnStars={handleEarnStars}
                onCompleteGame={handleCompleteGame}
                onBackToHub={() => navigate('mode-hub')}
              />
            )}

            {route === 'match-connect' && (
              <MatchConnectGame
                subject={subject}
                onEarnStars={handleEarnStars}
                onCompleteGame={handleCompleteGame}
                onBackToHub={() => navigate('mode-hub')}
              />
            )}

            {route === 'rewards' && <RewardAlbum progress={progress} />}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      <ParentGateModal
        open={parentModalOpen}
        onClose={() => setParentModalOpen(false)}
        settings={settings}
        progress={progress}
        onUpdateSettings={handleUpdateSettings}
        onResetProgress={handleResetProgress}
      />
    </>
  );
}

export default App;
