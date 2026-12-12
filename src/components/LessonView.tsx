'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import type { Lesson, Track } from '@/data/types';
import { useProgress } from '@/context/ProgressContext';
import { AppShell } from './AppShell';
import { RustCodeBlock } from './RustCodeBlock';
import { ConceptDiagram } from './ConceptDiagram';
import { CodeComparison } from './CodeComparison';
import { CodePlayground } from './CodePlayground';
import { MiniQuiz } from './MiniQuiz';
import { InlineCodeText } from './InlineCodeText';
import styles from '@/app/lesson/[slug]/page.module.css';

interface LessonViewProps {
  lesson: Lesson;
  track: Track;
  prevLesson: Lesson | null;
  nextLesson: Lesson | null;
}

export function LessonView({ lesson, track, prevLesson, nextLesson }: LessonViewProps) {
  const {
    progress,
    hydrated,
    isCompleted,
    isChallengeSolved,
    isSandboxRun,
    toggleCompleted,
    setLastVisited,
  } = useProgress();

  const done = hydrated && isCompleted(lesson.slug);
  const challengeDone = hydrated && isChallengeSolved(lesson.slug);
  const sandboxDone = hydrated && isSandboxRun(lesson.slug);
  const quizBest = hydrated ? progress.quizScores[lesson.slug] : undefined;
  const quizPassed =
    quizBest !== undefined && quizBest >= Math.ceil((lesson.quiz.length * 3) / 4);

  useEffect(() => {
    setLastVisited(lesson.slug);
  }, [lesson.slug, setLastVisited]);

  return (
    <AppShell>
      <article className={styles.article}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Syllabus</Link>
          <span aria-hidden="true">/</span>
          <span>{track.shortTitle}</span>
          <span aria-hidden="true">/</span>
          <span>Ch {lesson.chapterNumber}: {lesson.chapterTitle}</span>
          <span aria-hidden="true">/</span>
          <span className={styles.crumbCurrent}>Section {lesson.sectionCode}</span>
        </nav>

        <header className={styles.header}>
          <div className={styles.metaRow}>
            <span className={styles.chapterPill}>
              Section {lesson.sectionCode} · {lesson.readMinutes} min deep dive
            </span>

            <div className={styles.metaActions}>
              <a
                href={lesson.bookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.bookRefLink}
              >
                Rust Book {lesson.sectionCode} ↗
              </a>
              <button
                type="button"
                id="toggle-complete-btn"
                className={`${styles.completeBtn} ${done ? styles.completeBtnDone : ''}`}
                onClick={() => toggleCompleted(lesson.slug)}
              >
                {done ? '✓ Completed' : 'Mark complete'}
              </button>
            </div>
          </div>

          <h1 className={styles.title}>
            <InlineCodeText text={lesson.title} />
          </h1>
          <p className={styles.subtitle}>
            <InlineCodeText text={lesson.subtitle} />
          </p>

          <div className={styles.masteryStrip} aria-label="Section mastery checklist">
            <span className={`${styles.stepPill} ${styles.stepDone}`}>
              ✓ Reading ({lesson.readMinutes}m)
            </span>
            <a
              href="#interactive-playground"
              className={`${styles.stepPill} ${sandboxDone ? styles.stepDone : ''}`}
            >
              {sandboxDone ? '✓' : '○'} Sandbox Run
            </a>
            <a
              href="#interactive-playground"
              className={`${styles.stepPill} ${challengeDone ? styles.stepDone : ''}`}
            >
              {challengeDone ? '✓' : '○'} Fix-the-Bug Challenge
            </a>
            <a
              href="#mini-quiz"
              className={`${styles.stepPill} ${quizPassed ? styles.stepDone : ''}`}
            >
              {quizPassed ? '✓' : '○'} Quiz{' '}
              {quizBest !== undefined ? `(${quizBest}/${lesson.quiz.length})` : `(0/${lesson.quiz.length})`}
            </a>
          </div>
        </header>

        <section className={styles.bigIdea} aria-label="The Big Idea">
          <span className={styles.bigIdeaLabel}>The Big Idea</span>
          <p className={styles.bigIdeaText}>
            <InlineCodeText text={lesson.bigIdea} />
          </p>
        </section>

        <section className={styles.underTheHood} aria-label="Under the Hood">
          <span className={styles.hoodLabel}>Under the Hood · Why Rust Works This Way</span>
          <p className={styles.hoodText}>
            <InlineCodeText text={lesson.underTheHood} />
          </p>
        </section>

        {lesson.diagram && <ConceptDiagram id={lesson.diagram} />}

        <div className={styles.sections}>
          {lesson.sections.map((section, idx) => (
            <section key={idx} className={styles.conceptSection}>
              <h2 className={styles.sectionHeading}>
                <InlineCodeText text={section.heading} />
              </h2>
              <p className={styles.sectionBody}>
                <InlineCodeText text={section.body} />
              </p>
              {section.bullets && section.bullets.length > 0 && (
                <ul className={styles.bulletList}>
                  {section.bullets.map((item, bIdx) => (
                    <li key={bIdx}>
                      <InlineCodeText text={item} />
                    </li>
                  ))}
                </ul>
              )}
              {section.code && <RustCodeBlock code={section.code} />}
            </section>
          ))}
        </div>

        <CodeComparison item={lesson.comparison} />

        <aside className={styles.watchOut} aria-label="Common compiler trap">
          <span className={styles.watchOutLabel}>
            Watch Out · <InlineCodeText text={lesson.watchOut.title} />
          </span>
          <p className={styles.watchOutBody}>
            <InlineCodeText text={lesson.watchOut.body} />
          </p>
        </aside>

        <CodePlayground
          key={`playground-${lesson.slug}`}
          lessonSlug={lesson.slug}
          config={lesson.playground}
          challenge={lesson.challenge}
        />

        <MiniQuiz
          key={`quiz-${lesson.slug}`}
          lessonSlug={lesson.slug}
          questions={lesson.quiz}
          nextLesson={nextLesson}
        />

        <nav className={styles.pager} aria-label="Section navigation">
          {prevLesson ? (
            <Link href={`/lesson/${prevLesson.slug}`} className={styles.pagerCard}>
              <span className={styles.pagerDir}>← Previous ({prevLesson.sectionCode})</span>
              <span className={styles.pagerTitle}>
                <InlineCodeText text={prevLesson.title} />
              </span>
            </Link>
          ) : (
            <Link href="/" className={styles.pagerCard}>
              <span className={styles.pagerDir}>← Back</span>
              <span className={styles.pagerTitle}>Course Syllabus</span>
            </Link>
          )}

          {nextLesson ? (
            <Link
              href={`/lesson/${nextLesson.slug}`}
              className={`${styles.pagerCard} ${styles.pagerRight}`}
            >
              <span className={styles.pagerDir}>Next ({nextLesson.sectionCode}) →</span>
              <span className={styles.pagerTitle}>
                <InlineCodeText text={nextLesson.title} />
              </span>
            </Link>
          ) : (
            <Link href="/progress" className={`${styles.pagerCard} ${styles.pagerRight}`}>
              <span className={styles.pagerDir}>Book Complete! →</span>
              <span className={styles.pagerTitle}>View Full Progress &amp; Mastery</span>
            </Link>
          )}
        </nav>
      </article>
    </AppShell>
  );
}
