'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';

export type ThemeMode = 'light' | 'dark';

export interface StoredProgress {
  completedSlugs: string[];
  quizScores: Record<string, number>;
  lastVisitedSlug: string | null;
}

const STORAGE_KEY = 'rust-in-bites:v1';
const THEME_KEY = 'rust-in-bites:theme';

const DEFAULT_PROGRESS: StoredProgress = {
  completedSlugs: [],
  quizScores: {},
  lastVisitedSlug: null,
};

const listeners = new Set<() => void>();
let cachedProgressRaw: string | null | undefined;
let cachedProgressValue: StoredProgress = DEFAULT_PROGRESS;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === THEME_KEY || e.key === null) {
      cachedProgressRaw = undefined;
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function getProgressSnapshot(): StoredProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedProgressRaw) {
      return cachedProgressValue;
    }
    cachedProgressRaw = raw;
    if (!raw) {
      cachedProgressValue = DEFAULT_PROGRESS;
      return cachedProgressValue;
    }
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    cachedProgressValue = {
      completedSlugs: Array.isArray(parsed.completedSlugs) ? parsed.completedSlugs : [],
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
      lastVisitedSlug: typeof parsed.lastVisitedSlug === 'string' ? parsed.lastVisitedSlug : null,
    };
    return cachedProgressValue;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function getServerProgressSnapshot(): StoredProgress {
  return DEFAULT_PROGRESS;
}

function getThemeSnapshot(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (document.documentElement.dataset.theme === 'dark') {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

function getServerThemeSnapshot(): ThemeMode {
  return 'light';
}

function getHydratedSnapshot(): boolean {
  return true;
}

function getServerHydratedSnapshot(): boolean {
  return false;
}

function writeProgress(next: StoredProgress) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedProgressRaw = serialized;
    cachedProgressValue = next;
  } catch {
    cachedProgressValue = next;
  }
  emitChange();
}

interface ProgressContextValue {
  progress: StoredProgress;
  hydrated: boolean;
  theme: ThemeMode;
  toggleTheme: () => void;
  isCompleted: (slug: string) => boolean;
  toggleCompleted: (slug: string) => void;
  markCompleted: (slug: string) => void;
  recordQuizScore: (slug: string, score: number, total: number) => void;
  setLastVisited: (slug: string) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const progress = useSyncExternalStore(
    subscribe,
    getProgressSnapshot,
    getServerProgressSnapshot,
  );
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getServerThemeSnapshot);
  const hydrated = useSyncExternalStore(
    subscribe,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );

  const toggleTheme = useCallback(() => {
    const current = getThemeSnapshot();
    const next: ThemeMode = current === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore
    }
    emitChange();
  }, []);

  const isCompleted = useCallback(
    (slug: string) => progress.completedSlugs.includes(slug),
    [progress.completedSlugs],
  );

  const markCompleted = useCallback((slug: string) => {
    const prev = getProgressSnapshot();
    if (prev.completedSlugs.includes(slug)) return;
    writeProgress({
      ...prev,
      completedSlugs: [...prev.completedSlugs, slug],
    });
  }, []);

  const toggleCompleted = useCallback((slug: string) => {
    const prev = getProgressSnapshot();
    const exists = prev.completedSlugs.includes(slug);
    const completedSlugs = exists
      ? prev.completedSlugs.filter((s) => s !== slug)
      : [...prev.completedSlugs, slug];
    writeProgress({ ...prev, completedSlugs });
  }, []);

  const recordQuizScore = useCallback((slug: string, score: number, total: number) => {
    const prev = getProgressSnapshot();
    const existing = prev.quizScores[slug] ?? -1;
    const bestScore = Math.max(existing, score);
    const passed = total > 0 && score >= Math.ceil((total * 2) / 3);
    const completedSlugs =
      passed && !prev.completedSlugs.includes(slug)
        ? [...prev.completedSlugs, slug]
        : prev.completedSlugs;
    writeProgress({
      ...prev,
      completedSlugs,
      quizScores: {
        ...prev.quizScores,
        [slug]: bestScore,
      },
    });
  }, []);

  const setLastVisited = useCallback((slug: string) => {
    const prev = getProgressSnapshot();
    if (prev.lastVisitedSlug === slug) return;
    writeProgress({ ...prev, lastVisitedSlug: slug });
  }, []);

  const resetProgress = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    cachedProgressRaw = null;
    cachedProgressValue = DEFAULT_PROGRESS;
    emitChange();
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      hydrated,
      theme,
      toggleTheme,
      isCompleted,
      toggleCompleted,
      markCompleted,
      recordQuizScore,
      setLastVisited,
      resetProgress,
    }),
    [
      progress,
      hydrated,
      theme,
      toggleTheme,
      isCompleted,
      toggleCompleted,
      markCompleted,
      recordQuizScore,
      setLastVisited,
      resetProgress,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
