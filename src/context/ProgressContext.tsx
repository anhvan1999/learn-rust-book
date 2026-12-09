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
  readSlugs: string[];
  sandboxRunSlugs: string[];
  challengeSolvedSlugs: string[];
  quizScores: Record<string, number>;
  missedQuestionIds: string[];
  studyDates: string[];
  lastVisitedSlug: string | null;
}

const STORAGE_KEY = 'rust-in-bites:v2';
const THEME_KEY = 'rust-in-bites:theme';

const DEFAULT_PROGRESS: StoredProgress = {
  completedSlugs: [],
  readSlugs: [],
  sandboxRunSlugs: [],
  challengeSolvedSlugs: [],
  quizScores: {},
  missedQuestionIds: [],
  studyDates: [],
  lastVisitedSlug: null,
};

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeStreakDays(dates: string[]): number {
  if (dates.length === 0) return 0;
  const unique = new Set(dates);
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  // Allow streak to continue if user studied today OR yesterday
  if (!unique.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!unique.has(fmt(cursor))) return 0;
  }

  let streak = 0;
  while (unique.has(fmt(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function withTodayLogged(dates: string[]): string[] {
  const today = todayIsoDate();
  return dates.includes(today) ? dates : [...dates, today];
}

function addUnique(list: string[], item: string): string[] {
  return list.includes(item) ? list : [...list, item];
}

function sanitizeStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string') : [];
}

function normalizeProgress(rawObj: unknown): StoredProgress {
  if (!rawObj || typeof rawObj !== 'object') return DEFAULT_PROGRESS;
  const p = rawObj as Record<string, unknown>;
  const quizScores: Record<string, number> = {};
  if (p.quizScores && typeof p.quizScores === 'object') {
    for (const [k, v] of Object.entries(p.quizScores as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        quizScores[k] = v;
      }
    }
  }
  return {
    completedSlugs: sanitizeStringArray(p.completedSlugs),
    readSlugs: sanitizeStringArray(p.readSlugs),
    sandboxRunSlugs: sanitizeStringArray(p.sandboxRunSlugs),
    challengeSolvedSlugs: sanitizeStringArray(p.challengeSolvedSlugs),
    quizScores,
    missedQuestionIds: sanitizeStringArray(p.missedQuestionIds),
    studyDates: sanitizeStringArray(p.studyDates),
    lastVisitedSlug: typeof p.lastVisitedSlug === 'string' ? p.lastVisitedSlug : null,
  };
}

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
    cachedProgressValue = normalizeProgress(JSON.parse(raw));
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
  streakDays: number;
  toggleTheme: () => void;
  isCompleted: (slug: string) => boolean;
  isChallengeSolved: (slug: string) => boolean;
  isSandboxRun: (slug: string) => boolean;
  toggleCompleted: (slug: string) => void;
  markCompleted: (slug: string) => void;
  markSandboxRun: (slug: string) => void;
  markChallengeSolved: (slug: string) => void;
  recordQuestionOutcome: (questionId: string, correct: boolean) => void;
  recordQuizScore: (slug: string, score: number, total: number) => void;
  setLastVisited: (slug: string) => void;
  exportProgressJson: () => string;
  importProgressJson: (jsonText: string) => { ok: boolean; error?: string };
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

  const streakDays = useMemo(
    () => (hydrated ? computeStreakDays(progress.studyDates) : 0),
    [hydrated, progress.studyDates],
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

  const isChallengeSolved = useCallback(
    (slug: string) => progress.challengeSolvedSlugs.includes(slug),
    [progress.challengeSolvedSlugs],
  );

  const isSandboxRun = useCallback(
    (slug: string) => progress.sandboxRunSlugs.includes(slug),
    [progress.sandboxRunSlugs],
  );

  const markCompleted = useCallback((slug: string) => {
    const prev = getProgressSnapshot();
    writeProgress({
      ...prev,
      completedSlugs: addUnique(prev.completedSlugs, slug),
      readSlugs: addUnique(prev.readSlugs, slug),
      studyDates: withTodayLogged(prev.studyDates),
    });
  }, []);

  const toggleCompleted = useCallback((slug: string) => {
    const prev = getProgressSnapshot();
    const exists = prev.completedSlugs.includes(slug);
    const completedSlugs = exists
      ? prev.completedSlugs.filter((s) => s !== slug)
      : [...prev.completedSlugs, slug];
    writeProgress({
      ...prev,
      completedSlugs,
      studyDates: exists ? prev.studyDates : withTodayLogged(prev.studyDates),
    });
  }, []);

  const markSandboxRun = useCallback((slug: string) => {
    const prev = getProgressSnapshot();
    writeProgress({
      ...prev,
      sandboxRunSlugs: addUnique(prev.sandboxRunSlugs, slug),
      studyDates: withTodayLogged(prev.studyDates),
    });
  }, []);

  const markChallengeSolved = useCallback((slug: string) => {
    const prev = getProgressSnapshot();
    writeProgress({
      ...prev,
      challengeSolvedSlugs: addUnique(prev.challengeSolvedSlugs, slug),
      studyDates: withTodayLogged(prev.studyDates),
    });
  }, []);

  const recordQuestionOutcome = useCallback((questionId: string, correct: boolean) => {
    const prev = getProgressSnapshot();
    const missedQuestionIds = correct
      ? prev.missedQuestionIds.filter((id) => id !== questionId)
      : addUnique(prev.missedQuestionIds, questionId);
    writeProgress({
      ...prev,
      missedQuestionIds,
      studyDates: withTodayLogged(prev.studyDates),
    });
  }, []);

  const recordQuizScore = useCallback((slug: string, score: number, total: number) => {
    const prev = getProgressSnapshot();
    const existing = prev.quizScores[slug] ?? -1;
    const bestScore = Math.max(existing, score);
    const passed = total > 0 && score >= Math.ceil((total * 3) / 4);
    writeProgress({
      ...prev,
      completedSlugs: passed ? addUnique(prev.completedSlugs, slug) : prev.completedSlugs,
      readSlugs: addUnique(prev.readSlugs, slug),
      studyDates: withTodayLogged(prev.studyDates),
      quizScores: {
        ...prev.quizScores,
        [slug]: bestScore,
      },
    });
  }, []);

  const setLastVisited = useCallback((slug: string) => {
    const prev = getProgressSnapshot();
    if (prev.lastVisitedSlug === slug && prev.readSlugs.includes(slug)) return;
    writeProgress({
      ...prev,
      lastVisitedSlug: slug,
      readSlugs: addUnique(prev.readSlugs, slug),
      studyDates: withTodayLogged(prev.studyDates),
    });
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(getProgressSnapshot(), null, 2);
  }, []);

  const importProgressJson = useCallback((jsonText: string) => {
    try {
      const parsed: unknown = JSON.parse(jsonText);
      const normalized = normalizeProgress(parsed);
      writeProgress(normalized);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid JSON format. Please paste an exported progress backup.' };
    }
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
      streakDays,
      toggleTheme,
      isCompleted,
      isChallengeSolved,
      isSandboxRun,
      toggleCompleted,
      markCompleted,
      markSandboxRun,
      markChallengeSolved,
      recordQuestionOutcome,
      recordQuizScore,
      setLastVisited,
      exportProgressJson,
      importProgressJson,
      resetProgress,
    }),
    [
      progress,
      hydrated,
      theme,
      streakDays,
      toggleTheme,
      isCompleted,
      isChallengeSolved,
      isSandboxRun,
      toggleCompleted,
      markCompleted,
      markSandboxRun,
      markChallengeSolved,
      recordQuestionOutcome,
      recordQuizScore,
      setLastVisited,
      exportProgressJson,
      importProgressJson,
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
