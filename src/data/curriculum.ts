import type { Lesson, Track, TrackId } from './types';
import { foundationsLessons } from './tracks/foundations';
import { realWorldLessons } from './tracks/realWorld';
import { systemsAsyncLessons } from './tracks/systemsAsync';
import { masteryLessons } from './tracks/mastery';

export const TRACKS: Track[] = [
  {
    id: 'foundations',
    order: 1,
    title: 'Track 1 · Foundations',
    shortTitle: 'Foundations',
    chaptersLabel: 'Chapters 1–6',
    description:
      'Core syntax, Cargo workflows, Rust’s ownership & borrowing rules, structs, enums, and exhaustive pattern matching.',
  },
  {
    id: 'real-world',
    order: 2,
    title: 'Track 2 · Real-World Rust',
    shortTitle: 'Real-World',
    chaptersLabel: 'Chapters 7–13',
    description:
      'Modules, heap collections, Result error propagation, generics, traits, lifetimes, automated tests, CLIs, and iterators.',
  },
  {
    id: 'systems-async',
    order: 3,
    title: 'Track 3 · Systems & Async',
    shortTitle: 'Systems & Async',
    chaptersLabel: 'Chapters 14–18',
    description:
      'Cargo workspaces, smart pointers, fearless multi-threaded concurrency, Rust 2024 async/await & Futures, and trait objects.',
  },
  {
    id: 'mastery',
    order: 4,
    title: 'Track 4 · Mastery & Capstone',
    shortTitle: 'Mastery',
    chaptersLabel: 'Chapters 19–21',
    description:
      'Refutable patterns, unsafe superpowers, declarative macros, and building a multithreaded web server thread pool.',
  },
];

export const LESSONS: Lesson[] = [
  ...foundationsLessons,
  ...realWorldLessons,
  ...systemsAsyncLessons,
  ...masteryLessons,
];

export const TOTAL_LESSONS = LESSONS.length;
export const TOTAL_QUIZ_QUESTIONS = LESSONS.reduce((sum, l) => sum + l.quiz.length, 0);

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

export function getLessonBySlug(slug: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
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
