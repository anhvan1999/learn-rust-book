'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import type { Lesson, Track } from '@/data/types';
import { useProgress } from '@/context/ProgressContext';
import { AppShell } from './AppShell';
import { RustCodeBlock } from './RustCodeBlock';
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
  const { hydrated, isCompleted, toggleCompleted, setLastVisited } = useProgress();
  const done = hydrated && isCompleted(lesson.slug);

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
          <span className={styles.crumbCurrent}>Chapter {lesson.chapterNumber}</span>
        </nav>

        <header className={styles.header}>
          <div className={styles.metaRow}>
            <span className={styles.chapterPill}>
              Chapter {lesson.chapterNumber} · {lesson.readMinutes} min read
            </span>

            <div className={styles.metaActions}>
              <a
                href={lesson.bookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.bookRefLink}
              >
                Official Ch {lesson.chapterNumber} ↗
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

          <h1 className={styles.title}>{lesson.title}</h1>
          <p className={styles.subtitle}>{lesson.subtitle}</p>
        </header>

        <section className={styles.bigIdea} aria-label="The Big Idea">
          <span className={styles.bigIdeaLabel}>The Big Idea</span>
          <p className={styles.bigIdeaText}>
            <InlineCodeText text={lesson.bigIdea} />
          </p>
        </section>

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

        <aside className={styles.watchOut} aria-label="Common compiler trap">
          <span className={styles.watchOutLabel}>
            Watch Out · <InlineCodeText text={lesson.watchOut.title} />
          </span>
          <p className={styles.watchOutBody}>
            <InlineCodeText text={lesson.watchOut.body} />
          </p>
        </aside>

        <CodePlayground key={lesson.slug} lessonSlug={lesson.slug} config={lesson.playground} />

        <MiniQuiz
          key={lesson.slug}
          lessonSlug={lesson.slug}
          questions={lesson.quiz}
          nextLesson={nextLesson}
        />

        <nav className={styles.pager} aria-label="Chapter navigation">
          {prevLesson ? (
            <Link href={`/lesson/${prevLesson.slug}`} className={styles.pagerCard}>
              <span className={styles.pagerDir}>← Previous</span>
              <span className={styles.pagerTitle}>
                Ch {prevLesson.chapterNumber}: {prevLesson.title}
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
              <span className={styles.pagerDir}>Next Chapter →</span>
              <span className={styles.pagerTitle}>
                Ch {nextLesson.chapterNumber}: {nextLesson.title}
              </span>
            </Link>
          ) : (
            <Link href="/" className={`${styles.pagerCard} ${styles.pagerRight}`}>
              <span className={styles.pagerDir}>Finished! →</span>
              <span className={styles.pagerTitle}>Review Full Syllabus</span>
            </Link>
          )}
        </nav>
      </article>
    </AppShell>
  );
}
