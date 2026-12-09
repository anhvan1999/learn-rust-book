'use client';

import React, { useMemo, useState } from 'react';
import type { BugChallengeConfig, PlaygroundConfig } from '@/data/types';
import type { RunRustResponse } from '@/app/api/run-rust/route';
import { useProgress } from '@/context/ProgressContext';
import { InlineCodeText } from './InlineCodeText';
import styles from './CodePlayground.module.css';

interface CodePlaygroundProps {
  lessonSlug: string;
  config: PlaygroundConfig;
  challenge: BugChallengeConfig;
}

type LabTab = 'guided' | 'challenge';

export function CodePlayground({ lessonSlug, config, challenge }: CodePlaygroundProps) {
  const { hydrated, isChallengeSolved, markSandboxRun, markChallengeSolved } = useProgress();
  const [activeTab, setActiveTab] = useState<LabTab>('guided');
  const [guidedCode, setGuidedCode] = useState(config.code);
  const [challengeCode, setChallengeCode] = useState(challenge.brokenCode);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [resultByTab, setResultByTab] = useState<Record<LabTab, RunRustResponse | null>>({
    guided: null,
    challenge: null,
  });

  const code = activeTab === 'guided' ? guidedCode : challengeCode;
  const setCode = activeTab === 'guided' ? setGuidedCode : setChallengeCode;
  const starterCode = activeTab === 'guided' ? config.code : challenge.brokenCode;
  const result = resultByTab[activeTab];
  const solved = hydrated && isChallengeSolved(lessonSlug);

  const lineCount = useMemo(() => Math.max(code.split('\n').length, 6), [code]);
  const isDirty = code !== starterCode;

  const officialPlaygroundUrl = useMemo(() => {
    const params = new URLSearchParams({
      version: 'stable',
      mode: 'debug',
      edition: '2024',
      code,
    });
    return `https://play.rust-lang.org/?${params.toString()}`;
  }, [code]);

  async function handleRun() {
    setRunning(true);
    const tabAtRun = activeTab;
    try {
      const response = await fetch('/api/run-rust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, edition: '2024' }),
      });
      const data = (await response.json()) as RunRustResponse;
      setResultByTab((prev) => ({ ...prev, [tabAtRun]: data }));

      if (data.success) {
        if (tabAtRun === 'guided') {
          markSandboxRun(lessonSlug);
        } else {
          markChallengeSolved(lessonSlug);
        }
      }
    } catch {
      setResultByTab((prev) => ({
        ...prev,
        [tabAtRun]: {
          success: false,
          stdout: '',
          stderr: '',
          error: 'Network error while reaching the runner. Try again or open in Rust Playground.',
        },
      }));
    } finally {
      setRunning(false);
    }
  }

  function handleReset() {
    setCode(starterCode);
    setResultByTab((prev) => ({ ...prev, [activeTab]: null }));
  }

  function handleRevealSolution() {
    setChallengeCode(challenge.solutionCode);
    setResultByTab((prev) => ({ ...prev, challenge: null }));
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${code.slice(0, start)}    ${code.slice(end)}`;
      setCode(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!running) {
        void handleRun();
      }
    }
  }

  return (
    <section
      className={styles.container}
      aria-labelledby={`playground-heading-${lessonSlug}`}
      id="interactive-playground"
    >
      <div className={styles.tabBar} role="tablist" aria-label="Interactive Rust Lab mode">
        <button
          type="button"
          role="tab"
          id="tab-guided-sandbox"
          aria-selected={activeTab === 'guided'}
          className={`${styles.tabBtn} ${activeTab === 'guided' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('guided')}
        >
          1. Guided Sandbox
        </button>
        <button
          type="button"
          role="tab"
          id="tab-bug-challenge"
          aria-selected={activeTab === 'challenge'}
          className={`${styles.tabBtn} ${activeTab === 'challenge' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('challenge')}
        >
          2. Fix the Bug Challenge
          {solved && <span className={styles.solvedPill}>✓ Solved</span>}
        </button>
      </div>

      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={styles.tag}>
            {activeTab === 'guided' ? 'Interactive Rust 2024' : 'Hands-On Compiler Exercise'}
          </span>
          <h2 id={`playground-heading-${lessonSlug}`} className={styles.title}>
            <InlineCodeText text={activeTab === 'guided' ? config.title : challenge.title} />
          </h2>
        </div>

        <div className={styles.actions}>
          {isDirty && (
            <button
              type="button"
              id="playground-reset-btn"
              className={styles.ghostBtn}
              onClick={handleReset}
            >
              Reset
            </button>
          )}
          <button
            type="button"
            id="playground-copy-btn"
            className={styles.ghostBtn}
            onClick={handleCopy}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
          <a
            href={officialPlaygroundUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.ghostBtn}
          >
            Playground ↗
          </a>
          <button
            type="button"
            id="playground-run-btn"
            className={styles.runBtn}
            onClick={handleRun}
            disabled={running}
          >
            {running ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                Compiling…
              </>
            ) : (
              <>
                <span aria-hidden="true">▶</span>
                {activeTab === 'guided' ? 'Run Code' : 'Test Fix'}
              </>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'challenge' && (
        <div className={styles.challengeGoalBar}>
          <div>
            <span className={styles.goalLabel}>Mission:</span>{' '}
            <span className={styles.goalText}>
              <InlineCodeText text={challenge.goal} />
            </span>
          </div>
          <div className={styles.challengeHelpers}>
            <button
              type="button"
              id="challenge-hint-btn"
              className={styles.helperBtn}
              onClick={() => setShowHint((h) => !h)}
            >
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
            <button
              type="button"
              id="challenge-solution-btn"
              className={styles.helperBtn}
              onClick={handleRevealSolution}
            >
              Load Solution
            </button>
          </div>
        </div>
      )}

      {activeTab === 'challenge' && showHint && (
        <div className={styles.hintDrawer} id="challenge-hint-box">
          <strong>Hint:</strong> <InlineCodeText text={challenge.hint} />
        </div>
      )}

      <div className={styles.editorBody}>
        <div className={styles.gutter} aria-hidden="true">
          {Array.from({ length: lineCount }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <textarea
          id="rust-code-editor"
          className={styles.textarea}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={lineCount}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Editable Rust source code"
        />
      </div>

      <div className={styles.footerBar}>
        <span className={styles.shortcutHint}>
          Tip: Press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> (or <kbd>⌘</kbd>+<kbd>Enter</kbd>) to run
        </span>
        <span className={styles.editionNote}>rustc stable · edition 2024</span>
      </div>

      {result && (
        <div
          id="playground-output"
          className={`${styles.outputPanel} ${result.success ? styles.outputOk : styles.outputErr}`}
          role="region"
          aria-live="polite"
          aria-label="Compiler and program output"
        >
          <div className={styles.outputHeader}>
            <span className={styles.statusBadge}>
              {result.success
                ? activeTab === 'challenge'
                  ? '✓ Challenge Solved! Compiled & Passed'
                  : '✓ Compiled & Ran Successfully'
                : '✕ Compiler / Assertion Error'}
            </span>
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => setResultByTab((prev) => ({ ...prev, [activeTab]: null }))}
            >
              Clear
            </button>
          </div>

          {result.error && <pre className={styles.errorText}>{result.error}</pre>}

          {result.stdout && (
            <div className={styles.streamBlock}>
              <div className={styles.streamLabel}>stdout</div>
              <pre className={styles.stdout}>{result.stdout}</pre>
            </div>
          )}

          {result.stderr && (
            <div className={styles.streamBlock}>
              <div className={styles.streamLabel}>
                {result.success ? 'compiler notes (stderr)' : 'compiler diagnostics (stderr)'}
              </div>
              <pre className={styles.stderr}>{result.stderr}</pre>
            </div>
          )}

          {!result.error && !result.stdout && !result.stderr && (
            <pre className={styles.mutedText}>(Program exited cleanly with no output.)</pre>
          )}
        </div>
      )}

      {activeTab === 'guided' && (
        <div className={styles.tryItBox}>
          <span className={styles.tryItLabel}>Try It Yourself</span>
          <p className={styles.tryItPrompt}>
            <InlineCodeText text={config.tryItPrompt} />
          </p>
        </div>
      )}
    </section>
  );
}
