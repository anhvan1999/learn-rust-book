'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LESSONS,
  TOTAL_LESSONS,
  TOTAL_QUIZ_QUESTIONS,
  TRACKS,
  getLessonBySlug,
} from '@/data/curriculum';
import type { TrackId } from '@/data/types';
import { useProgress } from '@/context/ProgressContext';
import { AppShell } from './AppShell';
import styles from '@/app/page.module.css';

export function SyllabusView() {
  const { progress, hydrated, isCompleted } = useProgress();
  const [selectedTrack, setSelectedTrack] = useState<'all' | TrackId>('all');

  const completedCount = hydrated ? progress.completedSlugs.length : 0;
  const totalQuizEarned = hydrated
    ? Object.values(progress.quizScores).reduce((sum, score) => sum + score, 0)
    : 0;

  const resumeLesson = useMemo(() => {
    if (!hydrated) return LESSONS[0];
    if (progress.lastVisitedSlug) {
      const found = getLessonBySlug(progress.lastVisitedSlug);
      if (found) return found;
    }
    const firstIncomplete = LESSONS.find((l) => !progress.completedSlugs.includes(l.slug));
    return firstIncomplete ?? LESSONS[0];
  }, [hydrated, progress.completedSlugs, progress.lastVisitedSlug]);

  const hasStarted = hydrated && (completedCount > 0 || progress.lastVisitedSlug !== null);

  const visibleTracks = useMemo(() => {
    if (selectedTrack === 'all') return TRACKS;
    return TRACKS.filter((t) => t.id === selectedTrack);
  }, [selectedTrack]);

  return (
    <AppShell>
      <div className={styles.page}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <p className={styles.editionLine}>
            Based on The Rust Programming Language · 2024 Edition
          </p>
          <h1 id="hero-title" className={styles.heroTitle}>
            Learn Rust in focused, bite-sized chapters.
          </h1>
          <p className={styles.heroLead}>
            All 21 chapters of the official Rust Book distilled into 3–5 minute lessons with
            plain-English mental models, runnable Rust 2024 code sandboxes, and a quick mini-quiz
            at the end of every chapter.
          </p>

          <div className={styles.heroActions}>
            <Link
              href={`/lesson/${resumeLesson.slug}`}
              id="primary-cta-btn"
              className={styles.primaryCta}
            >
              {hasStarted
                ? `Continue Ch ${resumeLesson.chapterNumber}: ${resumeLesson.title} →`
                : 'Start Chapter 1: Getting Started →'}
            </Link>
            <a
              href="https://doc.rust-lang.org/stable/book/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryCta}
            >
              Read Official Rust Book ↗
            </a>
          </div>

          <div className={styles.statsStrip}>
            <div className={styles.statItem}>
              <span className={styles.statValue}>
                {completedCount} / {TOTAL_LESSONS}
              </span>
              <span className={styles.statLabel}>Chapters completed</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              <span className={styles.statValue}>
                {totalQuizEarned} / {TOTAL_QUIZ_QUESTIONS}
              </span>
              <span className={styles.statLabel}>Quiz answers mastered</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              <span className={styles.statValue}>~90 min</span>
              <span className={styles.statLabel}>Full-book guided pace</span>
            </div>
          </div>
        </section>

        <section className={styles.syllabus} aria-label="Learning tracks">
          <div className={styles.filterBar} role="tablist" aria-label="Filter by learning track">
            <button
              type="button"
              role="tab"
              aria-selected={selectedTrack === 'all'}
              className={`${styles.filterTab} ${selectedTrack === 'all' ? styles.filterActive : ''}`}
              onClick={() => setSelectedTrack('all')}
            >
              All 21 Chapters
            </button>
            {TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={selectedTrack === track.id}
                className={`${styles.filterTab} ${selectedTrack === track.id ? styles.filterActive : ''}`}
                onClick={() => setSelectedTrack(track.id)}
              >
                {track.shortTitle}
              </button>
            ))}
          </div>

          <div className={styles.trackList}>
            {visibleTracks.map((track) => {
              const trackLessons = LESSONS.filter((l) => l.trackId === track.id);
              const trackDone = hydrated
                ? trackLessons.filter((l) => isCompleted(l.slug)).length
                : 0;

              return (
                <div key={track.id} className={styles.trackSection}>
                  <div className={styles.trackHeader}>
                    <div>
                      <span className={styles.trackMeta}>{track.chaptersLabel}</span>
                      <h2 className={styles.trackTitle}>{track.title}</h2>
                      <p className={styles.trackDesc}>{track.description}</p>
                    </div>
                    <span className={styles.trackProgress}>
                      {trackDone}/{trackLessons.length} done
                    </span>
                  </div>

                  <div className={styles.cardGrid}>
                    {trackLessons.map((lesson) => {
                      const done = hydrated && isCompleted(lesson.slug);
                      const best = hydrated ? progress.quizScores[lesson.slug] : undefined;

                      return (
                        <Link
                          key={lesson.slug}
                          href={`/lesson/${lesson.slug}`}
                          className={`${styles.card} ${done ? styles.cardDone : ''}`}
                        >
                          <div className={styles.cardTop}>
                            <span className={styles.chapterNum}>
                              Chapter {lesson.chapterNumber}
                            </span>
                            <span className={styles.cardMeta}>
                              {done ? (
                                <span className={styles.donePill}>✓ Completed</span>
                              ) : (
                                `${lesson.readMinutes} min`
                              )}
                            </span>
                          </div>
                          <h3 className={styles.cardTitle}>{lesson.title}</h3>
                          <p className={styles.cardSubtitle}>{lesson.subtitle}</p>
                          <div className={styles.cardFooter}>
                            <span className={styles.cardTag}>
                              Code + {lesson.quiz.length}-Q Quiz
                            </span>
                            {best !== undefined ? (
                              <span className={styles.cardScore}>
                                Quiz: {best}/{lesson.quiz.length}
                              </span>
                            ) : (
                              <span className={styles.cardArrow}>Read lesson →</span>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
