import type { ChapterGroup, Lesson, QuizQuestion, Track, TrackId } from './types';
import { foundationsALessons } from './tracks/foundationsA';
import { foundationsBLessons } from './tracks/foundationsB';
import { realWorldALessons } from './tracks/realWorldA';
import { realWorldBLessons } from './tracks/realWorldB';
import { systemsAsyncLessons } from './tracks/systemsAsync';
import { masteryLessons } from './tracks/mastery';

export const TRACKS: Track[] = [
  {
    id: 'foundations',
    order: 1,
    title: 'Track 1 · Foundations & Ownership',
    shortTitle: 'Foundations',
    chaptersLabel: 'Chapters 1–6',
    description:
      'Compilation, Cargo, type safety, Rust’s Stack/Heap Ownership model, Non-Lexical Lifetimes, Fat Pointer slices, Structs, and Enums/Option/let...else.',
  },
  {
    id: 'real-world',
    order: 2,
    title: 'Track 2 · Real-World Rust',
    shortTitle: 'Real-World',
    chaptersLabel: 'Chapters 7–13',
    description:
      'Module privacy & re-exports, Vec reallocation, UTF-8 Strings, HashMap Entry API, Result & `?`, zero-cost Generics, Traits, Lifetimes, Testing, CLIs, and Iterators.',
  },
  {
    id: 'systems-async',
    order: 3,
    title: 'Track 3 · Systems, Concurrency & Async',
    shortTitle: 'Systems & Async',
    chaptersLabel: 'Chapters 14–18',
    description:
      'Cargo workspaces & doc tests, Smart Pointers (Box, Rc, RefCell, Weak), Threads & mpsc channels, Arc<Mutex>, Rust 2024 Async/Futures/Pin, Trait Objects, and Type-State.',
  },
  {
    id: 'mastery',
    order: 4,
    title: 'Track 4 · Mastery & Capstone Server',
    shortTitle: 'Mastery',
    chaptersLabel: 'Chapters 19–21',
    description:
      'Refutable patterns & guards, Unsafe Rust safe abstractions, Associated Types & Newtypes, declarative Macros, HTTP parsing, and a bounded multithreaded ThreadPool.',
  },
];

export const LESSONS: Lesson[] = [
  ...foundationsALessons,
  ...foundationsBLessons,
  ...realWorldALessons,
  ...realWorldBLessons,
  ...systemsAsyncLessons,
  ...masteryLessons,
];

export const CHAPTERS: ChapterGroup[] = Array.from(
  LESSONS.reduce<Map<number, ChapterGroup>>((map, lesson) => {
    const existing = map.get(lesson.chapterNumber);
    if (existing) {
      existing.lessons.push(lesson);
    } else {
      map.set(lesson.chapterNumber, {
        chapterNumber: lesson.chapterNumber,
        chapterTitle: lesson.chapterTitle,
        trackId: lesson.trackId,
        lessons: [lesson],
      });
    }
    return map;
  }, new Map()).values(),
);

export const TOTAL_LESSONS = LESSONS.length;
export const TOTAL_CHAPTERS = CHAPTERS.length;
export const TOTAL_QUIZ_QUESTIONS = LESSONS.reduce((sum, l) => sum + l.quiz.length, 0);
export const TOTAL_READ_MINUTES = LESSONS.reduce((sum, l) => sum + l.readMinutes, 0);

export interface IndexedQuestion {
  question: QuizQuestion;
  lesson: Lesson;
}

export const ALL_QUESTIONS: IndexedQuestion[] = LESSONS.flatMap((lesson) =>
  lesson.quiz.map((question) => ({ question, lesson })),
);

export function getTrackById(id: TrackId): Track {
  const track = TRACKS.find((t) => t.id === id);
  if (!track) {
    throw new Error(`Unknown track id: ${id}`);
  }
  return track;
}

export function getLessonsByTrack(trackId: TrackId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.trackId === trackId);
}

export function getChaptersByTrack(trackId: TrackId): ChapterGroup[] {
  return CHAPTERS.filter((chapter) => chapter.trackId === trackId);
}

export function getLessonBySlug(slug: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}

export function getQuestionById(id: string): IndexedQuestion | undefined {
  return ALL_QUESTIONS.find((item) => item.question.id === id);
}

export function getAdjacentLessons(slug: string): {
  prev: Lesson | null;
  next: Lesson | null;
} {
  const index = LESSONS.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? LESSONS[index - 1] : null,
    next: index < LESSONS.length - 1 ? LESSONS[index + 1] : null,
  };
}
