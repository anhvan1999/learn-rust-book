import { describe, expect, it } from 'vitest';
import {
  LESSONS,
  TOTAL_LESSONS,
  TOTAL_QUIZ_QUESTIONS,
  TRACKS,
  getAdjacentLessons,
  getLessonBySlug,
  getLessonsByTrack,
} from '@/data/curriculum';

describe('Rust Book Curriculum Integrity', () => {
  it('covers all 21 chapters sequentially across 4 tracks', () => {
    expect(TRACKS).toHaveLength(4);
    expect(TOTAL_LESSONS).toBe(21);
    expect(LESSONS.map((l) => l.chapterNumber)).toEqual(
      Array.from({ length: 21 }, (_, idx) => idx + 1),
    );
  });

  it('has unique slugs, valid book URLs, and non-empty playground code for every chapter', () => {
    const slugs = new Set<string>();
    for (const lesson of LESSONS) {
      expect(slugs.has(lesson.slug)).toBe(false);
      slugs.add(lesson.slug);
      expect(lesson.bookUrl).toMatch(/^https:\/\/doc\.rust-lang\.org\/stable\/book\/ch\d{2}-/);
      expect(lesson.bigIdea.length).toBeGreaterThan(25);
      expect(lesson.sections.length).toBeGreaterThanOrEqual(2);
      expect(lesson.playground.code).toContain('fn main()');
      expect(lesson.playground.tryItPrompt.length).toBeGreaterThan(10);
    }
  });

  it('has exactly 3 well-formed quiz questions per chapter (63 total)', () => {
    expect(TOTAL_QUIZ_QUESTIONS).toBe(63);
    const questionIds = new Set<string>();
    for (const lesson of LESSONS) {
      expect(lesson.quiz).toHaveLength(3);
      for (const q of lesson.quiz) {
        expect(questionIds.has(q.id)).toBe(false);
        questionIds.add(q.id);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.length).toBeGreaterThan(15);
      }
    }
  });

  it('returns correct lookup and adjacent chapter links', () => {
    expect(getLessonBySlug('ch04-ownership')?.chapterNumber).toBe(4);
    expect(getLessonsByTrack('foundations')).toHaveLength(6);
    expect(getLessonsByTrack('real-world')).toHaveLength(7);
    expect(getLessonsByTrack('systems-async')).toHaveLength(5);
    expect(getLessonsByTrack('mastery')).toHaveLength(3);

    const firstAdj = getAdjacentLessons('ch01-getting-started');
    expect(firstAdj.prev).toBeNull();
    expect(firstAdj.next?.chapterNumber).toBe(2);

    const lastAdj = getAdjacentLessons('ch21-final-project-web-server');
    expect(lastAdj.prev?.chapterNumber).toBe(20);
    expect(lastAdj.next).toBeNull();
  });
});
