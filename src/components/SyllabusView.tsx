'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CHAPTERS,
  LESSONS,
  TOTAL_CHAPTERS,
  TOTAL_LESSONS,
  TOTAL_QUIZ_QUESTIONS,
  TRACKS,
  getLessonBySlug,
} from '@/data/curriculum';
import type { TrackId } from '@/data/types';
import { useProgress } from '@/context/ProgressContext';
import { AppShell } from './AppShell';
import { InlineCodeText } from './InlineCodeText';
import styles from '@/app/page.module.css';

export function SyllabusView() {
  const { progress, hydrated, streakDays, isCompleted, isChallengeSolved } = useProgress();
  const [selectedTrack, setSelectedTrack] = useState<'all' | TrackId>('all');

  const completedCount = hydrated ? progress.completedSlugs.length : 0;
  const challengesSolved = hydrated ? progress.challengeSolvedSlugs.length : 0;
  const totalQuizEarned = hydrated
    ? Object.values(progress.quizScores).reduce((sum, score) => sum + score, 0)
    : 0;
  const completedChapters = hydrated
    ? CHAPTERS.filter((ch) => ch.lessons.every((l) => isCompleted(l.slug))).length
    : 0;
  const overallPercent = Math.round((completedCount / TOTAL_LESSONS) * 100);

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
            Deep Companion to The Rust Programming Language · 2024 Edition
          </p>
          <h1 id="hero-title" className={styles.heroTitle}>
            Master Rust deeply—without drowning in dense prose.
          </h1>
          <p className={styles.heroLead}>
            All {TOTAL_CHAPTERS} chapters broken into {TOTAL_LESSONS} focused sub-lessons with{' '}
            <strong>Under-the-Hood</strong> memory explanations, 14 visual models, side-by-side{' '}
            <code>rustc</code> error walkthroughs, interactive <strong>Fix-the-Bug</strong>{' '}
            challenges, and {TOTAL_QUIZ_QUESTIONS} quiz questions with personal progress tracking.
          </p>

          <div className={styles.heroActions}>
            <Link
              href={`/lesson/${resumeLesson.slug}`}
              id="primary-cta-btn"
              className={styles.primaryCta}
            >
              {hasStarted
                ? `Continue ${resumeLesson.sectionCode}: ${resumeLesson.title.replace(/`/g, '')} →`
                : 'Start Section 1.1: rustc, main() & Macros →'}
            </Link>
            <Link href="/progress" className={styles.secondaryCta}>
              Progress &amp; Weak Spots ({overallPercent}%)
            </Link>
          </div>

          <div className={styles.statsStrip}>
            <div className={styles.statItem}>
              <span className={styles.statValue}>
                {completedCount} / {TOTAL_LESSONS}
              </span>
              <span className={styles.statLabel}>Sub-lessons done</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              <span className={styles.statValue}>
                {completedChapters} / {TOTAL_CHAPTERS}
              </span>
              <span className={styles.statLabel}>Chapters mastered</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              <span className={styles.statValue}>
                {challengesSolved} / {TOTAL_LESSONS}
              </span>
              <span className={styles.statLabel}>Bug challenges solved</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              <span className={styles.statValue}>
                {totalQuizEarned} / {TOTAL_QUIZ_QUESTIONS}
              </span>
              <span className={styles.statLabel}>Quiz answers</span>
            </div>
            {hydrated && streakDays > 0 && (
              <>
                <div className={styles.statDivider} aria-hidden="true" />
                <div className={styles.statItem}>
                  <span className={styles.statValue}>
                    {streakDays} day{streakDays === 1 ? '' : 's'}
                  </span>
                  <span className={styles.statLabel}>Study streak</span>
                </div>
              </>
            )}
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
              All 21 Chapters ({TOTAL_LESSONS} lessons)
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
              const trackChapters = CHAPTERS.filter((ch) => ch.trackId === track.id);
              const trackLessons = trackChapters.flatMap((ch) => ch.lessons);
              const trackDone = hydrated
                ? trackLessons.filter((l) => isCompleted(l.slug)).length
                : 0;
              const trackPct = Math.round((trackDone / trackLessons.length) * 100);

              return (
                <div key={track.id} className={styles.trackSection}>
                  <div className={styles.trackHeader}>
                    <div>
                      <span className={styles.trackMeta}>{track.chaptersLabel}</span>
                      <h2 className={styles.trackTitle}>{track.title}</h2>
                      <p className={styles.trackDesc}>
                        <InlineCodeText text={track.description} />
                      </p>
                    </div>
                    <div className={styles.trackProgressBox}>
                      <span className={styles.trackProgress}>
                        {trackDone}/{trackLessons.length} lessons ({trackPct}%)
                      </span>
                      <span className={styles.trackBar}>
                        <span className={styles.trackBarFill} style={{ width: `${trackPct}%` }} />
                      </span>
                    </div>
                  </div>

                  <div className={styles.chapterGrid}>
                    {trackChapters.map((chapter) => {
                      const chDone = hydrated
                        ? chapter.lessons.filter((l) => isCompleted(l.slug)).length
                        : 0;
                      const chComplete = chDone === chapter.lessons.length;

                      return (
                        <div
                          key={chapter.chapterNumber}
                          className={`${styles.chapterCard} ${chComplete ? styles.chapterCardDone : ''}`}
                        >
                          <div className={styles.chapterCardHead}>
                            <div>
                              <span className={styles.chapterNum}>
                                Chapter {chapter.chapterNumber}
                              </span>
                              <h3 className={styles.chapterCardTitle}>{chapter.chapterTitle}</h3>
                            </div>
                            <span
                              className={`${styles.chapterStatus} ${chComplete ? styles.donePill : ''}`}
                            >
                              {chComplete
                                ? '✓ Mastered'
                                : `${chDone}/${chapter.lessons.length} done`}
                            </span>
                          </div>

                          <ul className={styles.subLessonList}>
                            {chapter.lessons.map((lesson) => {
                              const done = hydrated && isCompleted(lesson.slug);
                              const solved = hydrated && isChallengeSolved(lesson.slug);
                              const best = hydrated ? progress.quizScores[lesson.slug] : undefined;

                              return (
                                <li key={lesson.slug}>
                                  <Link
                                    href={`/lesson/${lesson.slug}`}
                                    className={styles.subLessonRow}
                                  >
                                    <span
                                      className={`${styles.subBadge} ${done ? styles.subBadgeDone : ''}`}
                                    >
                                      {done ? '✓' : lesson.sectionCode}
                                    </span>
                                    <div className={styles.subInfo}>
                                      <span className={styles.subTitle}>
                                        <InlineCodeText text={lesson.title} />
                                      </span>
                                      <span className={styles.subMeta}>
                                        {lesson.readMinutes}m
                                        {lesson.diagram ? ' · Visual Model' : ''}
                                        {solved ? ' · ✓ Bug Fixed' : ' · Bug Challenge'}
                                        {best !== undefined
                                          ? ` · Quiz ${best}/${lesson.quiz.length}`
                                          : ` · ${lesson.quiz.length}-Q Quiz`}
                                      </span>
                                    </div>
                                    <span className={styles.subArrow}>→</span>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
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
