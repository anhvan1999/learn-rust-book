'use client';

import React, { useMemo, useState } from 'react';
import type { PlaygroundConfig } from '@/data/types';
import type { RunRustResponse } from '@/app/api/run-rust/route';
import { InlineCodeText } from './InlineCodeText';
import styles from './CodePlayground.module.css';

interface CodePlaygroundProps {
  lessonSlug: string;
  config: PlaygroundConfig;
}

export function CodePlayground({ lessonSlug, config }: CodePlaygroundProps) {
  const [code, setCode] = useState(config.code);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<RunRustResponse | null>(null);

  const lineCount = useMemo(() => Math.max(code.split('\n').length, 6), [code]);
  const isDirty = code !== config.code;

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
    try {
      const response = await fetch('/api/run-rust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, edition: '2024' }),
      });
      const data = (await response.json()) as RunRustResponse;
      setResult(data);
    } catch {
      setResult({
        success: false,
        stdout: '',
        stderr: '',
        error: 'Network error while reaching the runner. Try again or open in Rust Playground.',
      });
    } finally {
      setRunning(false);
    }
  }

  function handleReset() {
    setCode(config.code);
    setResult(null);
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
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={styles.tag}>Interactive Rust 2024</span>
          <h2 id={`playground-heading-${lessonSlug}`} className={styles.title}>
            {config.title}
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
                Run Code
              </>
            )}
          </button>
        </div>
      </div>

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
              {result.success ? '✓ Compiled & Ran Successfully' : '✕ Compiler / Execution Error'}
            </span>
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => setResult(null)}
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

      <div className={styles.tryItBox}>
        <span className={styles.tryItLabel}>Try It Yourself</span>
        <p className={styles.tryItPrompt}>
          <InlineCodeText text={config.tryItPrompt} />
        </p>
      </div>
    </section>
  );
}
