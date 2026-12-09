'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LESSONS, TOTAL_LESSONS, TRACKS } from '@/data/curriculum';
import { useProgress } from '@/context/ProgressContext';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { progress, hydrated, theme, toggleTheme, isCompleted, resetProgress } = useProgress();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const completedCount = hydrated ? progress.completedSlugs.length : 0;
  const percentComplete = Math.round((completedCount / TOTAL_LESSONS) * 100);

  const filteredByTrack = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRACKS.map((track) => {
      const items = LESSONS.filter((lesson) => {
        if (lesson.trackId !== track.id) return false;
        if (!q) return true;
        return (
          lesson.title.toLowerCase().includes(q) ||
          lesson.subtitle.toLowerCase().includes(q) ||
          `ch ${lesson.chapterNumber}`.includes(q) ||
          `chapter ${lesson.chapterNumber}`.includes(q)
        );
      });
      return { track, items };
    }).filter((group) => group.items.length > 0);
  }, [query]);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            id="mobile-menu-btn"
            className={styles.menuBtn}
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label="Toggle chapter menu"
            aria-expanded={sidebarOpen}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
          </button>

          <Link href="/" className={styles.brand} onClick={() => setSidebarOpen(false)}>
            <span className={styles.brandMark} aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" />
                <path d="M8 16V8h4.2a2.6 2.6 0 0 1 0 5.2H8m4 0 3.2 2.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className={styles.brandText}>
              <strong>Rust in Bites</strong>
              <span className={styles.brandSub}>2024 Book Companion</span>
            </span>
          </Link>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.progressPill} title={`${completedCount} of ${TOTAL_LESSONS} chapters completed`}>
            <span className={styles.progressText}>
              {completedCount}/{TOTAL_LESSONS}
            </span>
            <span className={styles.progressTrack} aria-hidden="true">
              <span className={styles.progressFill} style={{ width: `${percentComplete}%` }} />
            </span>
          </div>

          <a
            href="https://doc.rust-lang.org/stable/book/index.html"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.bookLink}
          >
            Official Book ↗
          </a>

          <button
            type="button"
            id="theme-toggle-btn"
            className={styles.themeBtn}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to warm paper light mode' : 'Switch to coal dark mode'}
          >
            {theme === 'dark' ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <div className={styles.body}>
        {sidebarOpen && (
          <div
            className={styles.backdrop}
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}
          aria-label="Course chapters"
        >
          <div className={styles.searchWrap}>
            <input
              id="chapter-search-input"
              type="search"
              className={styles.searchInput}
              placeholder="Filter 21 chapters..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter chapters"
            />
          </div>

          <nav className={styles.nav}>
            <Link
              href="/"
              className={`${styles.homeLink} ${pathname === '/' ? styles.navActive : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span>Course Syllabus</span>
              <span className={styles.homeCount}>{percentComplete}%</span>
            </Link>

            {filteredByTrack.length === 0 ? (
              <p className={styles.emptySearch}>No chapters match “{query}”.</p>
            ) : (
              filteredByTrack.map(({ track, items }) => (
                <div key={track.id} className={styles.trackGroup}>
                  <div className={styles.trackHeading}>
                    <span>{track.shortTitle}</span>
                    <span className={styles.trackRange}>{track.chaptersLabel}</span>
                  </div>
                  <ul className={styles.lessonList}>
                    {items.map((lesson) => {
                      const href = `/lesson/${lesson.slug}`;
                      const active = pathname === href;
                      const done = hydrated && isCompleted(lesson.slug);
                      const score = hydrated ? progress.quizScores[lesson.slug] : undefined;

                      return (
                        <li key={lesson.slug}>
                          <Link
                            href={href}
                            className={`${styles.lessonLink} ${active ? styles.navActive : ''}`}
                            onClick={() => setSidebarOpen(false)}
                          >
                            <span
                              className={`${styles.statusDot} ${done ? styles.statusDone : ''}`}
                              aria-label={done ? 'Completed' : 'Not completed'}
                            >
                              {done ? '✓' : lesson.chapterNumber}
                            </span>
                            <span className={styles.lessonTitle}>{lesson.title}</span>
                            {score !== undefined && (
                              <span className={styles.scoreMini}>
                                {score}/{lesson.quiz.length}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </nav>

          {hydrated && (completedCount > 0 || Object.keys(progress.quizScores).length > 0) && (
            <div className={styles.sidebarFooter}>
              {confirmReset ? (
                <div className={styles.confirmRow}>
                  <button
                    type="button"
                    className={styles.confirmYes}
                    onClick={() => {
                      resetProgress();
                      setConfirmReset(false);
                    }}
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    className={styles.confirmNo}
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  id="reset-progress-btn"
                  className={styles.resetBtn}
                  onClick={() => setConfirmReset(true)}
                >
                  Reset local progress
                </button>
              )}
            </div>
          )}
        </aside>

        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
