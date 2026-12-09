import { describe, expect, it } from 'vitest';
import {
  ALL_QUESTIONS,
  CHAPTERS,
  LESSONS,
  TOTAL_CHAPTERS,
  TOTAL_LESSONS,
  TOTAL_QUIZ_QUESTIONS,
  TRACKS,
  getAdjacentLessons,
  getLessonBySlug,
  getQuestionById,
} from '@/data/curriculum';
import { computeStreakDays } from '@/context/ProgressContext';

describe('Deep Rust Book Curriculum Integrity', () => {
  it('covers all 21 chapters across 4 tracks and 43 focused sub-lessons', () => {
    expect(TRACKS).toHaveLength(4);
    expect(TOTAL_CHAPTERS).toBe(21);
    expect(TOTAL_LESSONS).toBe(43);
    expect(CHAPTERS.map((c) => c.chapterNumber)).toEqual(
      Array.from({ length: 21 }, (_, idx) => idx + 1),
    );
  });

  it('has unique slugs, deep explanations, comparisons, playground & bug challenges per lesson', () => {
    const slugs = new Set<string>();
    const codes = new Set<string>();

    for (const lesson of LESSONS) {
      expect(slugs.has(lesson.slug)).toBe(false);
      slugs.add(lesson.slug);
      expect(codes.has(lesson.sectionCode)).toBe(false);
      codes.add(lesson.sectionCode);

      expect(lesson.bookUrl).toMatch(/^https:\/\/doc\.rust-lang\.org\/stable\/book\/ch\d{2}-/);
      expect(lesson.bigIdea.length).toBeGreaterThan(40);
      expect(lesson.underTheHood.length).toBeGreaterThan(80);
      expect(lesson.sections.length).toBeGreaterThanOrEqual(1);
      expect(lesson.comparison.brokenCode.length).toBeGreaterThan(15);
      expect(lesson.comparison.fixedCode.length).toBeGreaterThan(15);
      expect(lesson.playground.code).toContain('fn main()');
      expect(lesson.challenge.brokenCode).toContain('fn main()');
      expect(lesson.challenge.solutionCode).toContain('fn main()');
      expect(lesson.challenge.brokenCode).not.toBe(lesson.challenge.solutionCode);
    }
  });

  it('has exactly 4 well-formed quiz questions per sub-lesson (172 total)', () => {
    expect(TOTAL_QUIZ_QUESTIONS).toBe(172);
    expect(ALL_QUESTIONS).toHaveLength(172);

    const questionIds = new Set<string>();
    for (const lesson of LESSONS) {
      expect(lesson.quiz).toHaveLength(4);
      for (const q of lesson.quiz) {
        expect(questionIds.has(q.id)).toBe(false);
        questionIds.add(q.id);
        expect(q.options.length).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.explanation.length).toBeGreaterThan(20);
        expect(getQuestionById(q.id)?.lesson.slug).toBe(lesson.slug);
      }
    }
  });

  it('provides accurate lookups, adjacent navigation, and streak computation', () => {
    expect(getLessonBySlug('ch04-1-what-is-ownership')?.sectionCode).toBe('4.1');
    const first = getAdjacentLessons('ch01-1-hello-macros');
    expect(first.prev).toBeNull();
    expect(first.next?.sectionCode).toBe('1.2');

    const last = getAdjacentLessons('ch21-2-threadpool-graceful-drop');
    expect(last.prev?.sectionCode).toBe('21.1');
    expect(last.next).toBeNull();

    expect(computeStreakDays([])).toBe(0);
  });
});
