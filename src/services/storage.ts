import type { AppSettings, UserProgress } from '../data/types';

const PROGRESS_KEY = 'kids_abc_bpm_progress_v1';
const SETTINGS_KEY = 'kids_abc_bpm_settings_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  stars: 0,
  exploredIds: [],
  gamesCompleted: 0,
  bestStreak: 0,
};

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  speechRate: 0.85,
  showBubbleHint: true,
  showUppercaseOnly: false,
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      exploredIds: Array.isArray(parsed.exploredIds) ? parsed.exploredIds : [],
      gamesCompleted: typeof parsed.gamesCompleted === 'number' ? parsed.gamesCompleted : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota / private mode errors
  }
}

export function resetProgressStorage(): UserProgress {
  const fresh: UserProgress = { ...DEFAULT_PROGRESS, exploredIds: [] };
  saveProgress(fresh);
  return fresh;
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
      speechRate: typeof parsed.speechRate === 'number' ? parsed.speechRate : DEFAULT_SETTINGS.speechRate,
      showBubbleHint:
        typeof parsed.showBubbleHint === 'boolean' ? parsed.showBubbleHint : DEFAULT_SETTINGS.showBubbleHint,
      showUppercaseOnly:
        typeof parsed.showUppercaseOnly === 'boolean'
          ? parsed.showUppercaseOnly
          : DEFAULT_SETTINGS.showUppercaseOnly,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}
