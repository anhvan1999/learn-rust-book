'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CHAPTERS,
  TOTAL_CHAPTERS,
  TOTAL_LESSONS,
  TOTAL_QUIZ_QUESTIONS,
  TRACKS,
  getQuestionById,
} from '@/data/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { AppShell } from './AppShell';
import { RustCodeBlock } from './RustCodeBlock';
import { InlineCodeText } from './InlineCodeText';
import styles from '@/app/progress/page.module.css';

const LETTERS = ['A', 'B', 'C', 'D'];

export function ProgressView() {
  const {
    progress,
    hydrated,
    streakDays,
    isCompleted,
    isChallengeSolved,
    recordQuestionOutcome,
    exportProgressJson,
    importProgressJson,
  } = useProgress();

  const [reviewSelection, setReviewSelection] = useState<Record<string, number>>({});
  const [backupText, setBackupText] = useState('');
  const [backupStatus, setBackupStatus] = useState<string | null>(null);

  const completedLessons = hydrated ? progress.completedSlugs.length : 0;
  const completedChapters = hydrated
    ? CHAPTERS.filter((ch) => ch.lessons.every((l) => isCompleted(l.slug))).length
    : 0;
  const solvedChallenges = hydrated ? progress.challengeSolvedSlugs.length : 0;
  const quizMastered = hydrated
    ? Object.values(progress.quizScores).reduce((sum, s) => sum + s, 0)
    : 0;
  const overallPct = Math.round((completedLessons / TOTAL_LESSONS) * 100);

  const weakSpotItems = useMemo(() => {
    if (!hydrated) return [];
    return progress.missedQuestionIds
      .map((id) => getQuestionById(id))
      .filter((item): item is NonNullable<typeof item> => item !== undefined);
  }, [hydrated, progress.missedQuestionIds]);

  function handleWeakAnswer(questionId: string, correctIndex: number, chosenIndex: number) {
    setReviewSelection((prev) => ({ ...prev, [questionId]: chosenIndex }));
    if (chosenIndex === correctIndex) {
      recordQuestionOutcome(questionId, true);
    }
  }

  function handleExport() {
    const json = exportProgressJson();
    setBackupText(json);
    navigator.clipboard?.writeText(json).catch(() => {});
    setBackupStatus('Exported progress JSON below (and copied to clipboard if supported).');
  }

  function handleImport() {
    if (!backupText.trim()) {
      setBackupStatus('Paste your saved JSON backup into the box first.');
      return;
    }
    const res = importProgressJson(backupText);
    setBackupStatus(res.ok ? 'Progress restored successfully!' : (res.error ?? 'Import failed.'));
  }

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <span className={styles.kicker}>Self-Study Mastery Tracker</span>
          <h1 className={styles.title}>Your Rust Progress &amp; Weak Spots</h1>
          <p className={styles.lead}>
            Track every section across reading, hands-on Fix-the-Bug challenges, and 172 deep quiz
            questions—stored locally in your browser with one-click JSON backup.
          </p>
        </header>

        <section className={styles.summaryGrid} aria-label="Overall progress stats">
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Overall Mastery</span>
            <span className={styles.metricVal}>{overallPct}%</span>
            <span className={styles.metricSub}>
              {completedLessons} of {TOTAL_LESSONS} sub-lessons completed
            </span>
            <div className={styles.barTrack}>
              <div className={styles.barFill} style={{ width: `${overallPct}%` }} />
            </div>
          </div>

          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Chapters Mastered</span>
            <span className={styles.metricVal}>
              {completedChapters} / {TOTAL_CHAPTERS}
            </span>
            <span className={styles.metricSub}>All sections passed in chapter</span>
          </div>

          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Bug Challenges Solved</span>
            <span className={styles.metricVal}>
              {solvedChallenges} / {TOTAL_LESSONS}
            </span>
            <span className={styles.metricSub}>Compiled &amp; passed via rustc 2024</span>
          </div>

          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Quiz Score &amp; Streak</span>
            <span className={styles.metricVal}>
              {quizMastered} / {TOTAL_QUIZ_QUESTIONS}
            </span>
            <span className={styles.metricSub}>
              {streakDays > 0
                ? `${streakDays}-day active study streak`
                : 'Complete any lesson to start a streak'}
            </span>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="weak-spots-heading" id="weak-spots">
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.kicker}>Spaced Review</span>
              <h2 id="weak-spots-heading" className={styles.sectionTitle}>
                Weak Spots ({weakSpotItems.length} Missed Question
                {weakSpotItems.length === 1 ? '' : 's'})
              </h2>
            </div>
          </div>

          {weakSpotItems.length === 0 ? (
            <div className={styles.emptyCard}>
              <strong>Zero unresolved mistakes!</strong> Whenever you miss a quiz question in any
              lesson, it lands right here so you can drill it until it clicks.
            </div>
          ) : (
            <div className={styles.weakList}>
              {weakSpotItems.map(({ question, lesson }) => {
                const chosen = reviewSelection[question.id];
                const answered = chosen !== undefined;
                const isRight = chosen === question.correctIndex;

                return (
                  <article key={question.id} className={styles.weakCard}>
                    <div className={styles.weakMeta}>
                      <Link href={`/lesson/${lesson.slug}`} className={styles.weakLessonLink}>
                        Section {lesson.sectionCode}: {lesson.title.replace(/`/g, '')} ↗
                      </Link>
                      {answered && (
                        <span className={isRight ? styles.okTag : styles.errTag}>
                          {isRight ? '✓ Mastered & cleared!' : 'Try another option'}
                        </span>
                      )}
                    </div>
                    <p className={styles.weakPrompt}>
                      <InlineCodeText text={question.prompt} />
                    </p>
                    {question.code && <RustCodeBlock code={question.code} compact showCopy={false} />}
                    <div className={styles.optList}>
                      {question.options.map((opt, idx) => {
                        const pickedWrong = chosen === idx && idx !== question.correctIndex;
                        return (
                          <button
                            key={idx}
                            type="button"
                            className={`${styles.optBtn} ${pickedWrong ? styles.optWrong : ''}`}
                            onClick={() => handleWeakAnswer(question.id, question.correctIndex, idx)}
                          >
                            <span className={styles.optLetter}>{LETTERS[idx]}</span>
                            <span>
                              <InlineCodeText text={opt} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {answered && !isRight && (
                      <p className={styles.weakHint}>
                        <strong>Hint:</strong> <InlineCodeText text={question.explanation} />
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.section} aria-labelledby="track-breakdown-heading">
          <h2 id="track-breakdown-heading" className={styles.sectionTitle}>
            Track &amp; Chapter Breakdown
          </h2>

          <div className={styles.trackGrid}>
            {TRACKS.map((track) => {
              const trackChapters = CHAPTERS.filter((ch) => ch.trackId === track.id);
              const trackLessons = trackChapters.flatMap((ch) => ch.lessons);
              const done = hydrated
                ? trackLessons.filter((l) => isCompleted(l.slug)).length
                : 0;
              const solved = hydrated
                ? trackLessons.filter((l) => isChallengeSolved(l.slug)).length
                : 0;
              const pct = Math.round((done / trackLessons.length) * 100);

              return (
                <div key={track.id} className={styles.trackCard}>
                  <div className={styles.trackCardHead}>
                    <div>
                      <span className={styles.trackRange}>{track.chaptersLabel}</span>
                      <h3 className={styles.trackName}>{track.title}</h3>
                    </div>
                    <span className={styles.trackPct}>{pct}%</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{ width: `${pct}%` }} />
                  </div>
                  <p className={styles.trackStats}>
                    {done}/{trackLessons.length} completed · {solved}/{trackLessons.length} bug
                    challenges solved
                  </p>
                  <ul className={styles.chapterMiniList}>
                    {trackChapters.map((ch) => {
                      const cDone = hydrated
                        ? ch.lessons.filter((l) => isCompleted(l.slug)).length
                        : 0;
                      const firstUnfinished =
                        ch.lessons.find((l) => !isCompleted(l.slug)) ?? ch.lessons[0];
                      return (
                        <li key={ch.chapterNumber} className={styles.chapterMiniRow}>
                          <Link href={`/lesson/${firstUnfinished.slug}`}>
                            Ch {ch.chapterNumber}: {ch.chapterTitle}
                          </Link>
                          <span
                            className={
                              cDone === ch.lessons.length ? styles.okTag : styles.mutedMono
                            }
                          >
                            {cDone}/{ch.lessons.length}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="backup-heading">
          <h2 id="backup-heading" className={styles.sectionTitle}>
            Backup &amp; Restore Progress (JSON)
          </h2>
          <p className={styles.backupIntro}>
            Export your progress to transfer between laptops or browsers—no account required.
          </p>
          <div className={styles.backupActions}>
            <button type="button" id="export-progress-btn" className={styles.actionBtn} onClick={handleExport}>
              Export JSON
            </button>
            <button type="button" id="import-progress-btn" className={styles.actionBtnSecondary} onClick={handleImport}>
              Import JSON
            </button>
          </div>
          {backupStatus && <p className={styles.backupStatus}>{backupStatus}</p>}
          <textarea
            className={styles.backupBox}
            rows={5}
            value={backupText}
            onChange={(e) => setBackupText(e.target.value)}
            placeholder='Click "Export JSON" or paste a previously exported backup here...'
            aria-label="Progress JSON backup"
          />
        </section>
      </div>
    </AppShell>
  );
}
