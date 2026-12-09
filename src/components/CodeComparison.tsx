'use client';

import React from 'react';
import type { CodeComparisonItem } from '@/data/types';
import { RustCodeBlock } from './RustCodeBlock';
import { InlineCodeText } from './InlineCodeText';
import styles from './CodeComparison.module.css';

interface CodeComparisonProps {
  item: CodeComparisonItem;
}

export function CodeComparison({ item }: CodeComparisonProps) {
  return (
    <section className={styles.wrapper} aria-label="Compiler error versus idiomatic fix">
      <div className={styles.header}>
        <span className={styles.kicker}>Compiler Walkthrough · {item.errorCode}</span>
        <h3 className={styles.title}>
          <InlineCodeText text={item.title} />
        </h3>
      </div>

      <div className={styles.grid}>
        <div className={`${styles.pane} ${styles.paneBroken}`}>
          <div className={styles.paneLabelBad}>✕ Won&apos;t Compile (or Buggy)</div>
          <RustCodeBlock code={item.brokenCode} compact showCopy={false} />
          <div className={styles.compilerBox}>
            <span className={styles.compilerTag}>rustc says:</span>
            <pre className={styles.compilerMsg}>{item.compilerMessage}</pre>
          </div>
        </div>

        <div className={`${styles.pane} ${styles.paneFixed}`}>
          <div className={styles.paneLabelGood}>✓ Idiomatic Rust Fix</div>
          <RustCodeBlock code={item.fixedCode} compact showCopy={false} />
          <div className={styles.whyBox}>
            <strong>Why this works:</strong> <InlineCodeText text={item.whyItWorks} />
          </div>
        </div>
      </div>
    </section>
  );
}
