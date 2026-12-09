'use client';

import React, { useMemo, useState } from 'react';
import styles from './RustCodeBlock.module.css';

const RUST_KEYWORDS = new Set([
  'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'dyn', 'else',
  'enum', 'extern', 'false', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop',
  'match', 'mod', 'move', 'mut', 'pub', 'ref', 'return', 'self', 'Self',
  'static', 'struct', 'super', 'trait', 'true', 'type', 'unsafe', 'use',
  'where', 'while',
]);

const RUST_TYPES = new Set([
  'bool', 'char', 'str', 'i8', 'i16', 'i32', 'i64', 'i128', 'isize',
  'u8', 'u16', 'u32', 'u64', 'u128', 'usize', 'f32', 'f64',
  'String', 'Vec', 'Option', 'Result', 'Some', 'None', 'Ok', 'Err',
  'Box', 'Rc', 'Arc', 'RefCell', 'Mutex', 'HashMap', 'Ordering',
  'Future', 'Poll', 'Pin', 'Context', 'Waker', 'Drop', 'Deref', 'Send', 'Sync',
]);

interface Token {
  type: 'plain' | 'kw' | 'ty' | 'mac' | 'str' | 'num' | 'lt' | 'com';
  text: string;
}

export function tokenizeRust(code: string): Token[] {
  const tokens: Token[] = [];
  const pattern =
    /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:[a-zA-Z_][a-zA-Z0-9_]*|[^'\\]|\\.)'?|\b[a-zA-Z_][a-zA-Z0-9_]*!|\b\d+(?:_\d+)*(?:\.\d+)?\b|\b[a-zA-Z_][a-zA-Z0-9_]*\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', text: code.slice(lastIndex, match.index) });
    }

    const value = match[0];
    if (value.startsWith('//')) {
      tokens.push({ type: 'com', text: value });
    } else if (value.startsWith('"')) {
      tokens.push({ type: 'str', text: value });
    } else if (value.startsWith("'")) {
      if (value.endsWith("'") && value.length >= 3) {
        tokens.push({ type: 'str', text: value });
      } else {
        tokens.push({ type: 'lt', text: value });
      }
    } else if (value.endsWith('!')) {
      tokens.push({ type: 'mac', text: value });
    } else if (/^\d/.test(value)) {
      tokens.push({ type: 'num', text: value });
    } else if (RUST_KEYWORDS.has(value)) {
      tokens.push({ type: 'kw', text: value });
    } else if (RUST_TYPES.has(value)) {
      tokens.push({ type: 'ty', text: value });
    } else {
      tokens.push({ type: 'plain', text: value });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: 'plain', text: code.slice(lastIndex) });
  }

  return tokens;
}

interface RustCodeBlockProps {
  code: string;
  compact?: boolean;
  showCopy?: boolean;
}

export function RustCodeBlock({ code, compact = false, showCopy = true }: RustCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const tokens = useMemo(() => tokenizeRust(code), [code]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className={`${styles.wrapper} ${compact ? styles.compact : ''}`}>
      {showCopy && (
        <button
          type="button"
          className={styles.copyBtn}
          onClick={handleCopy}
          aria-label="Copy Rust code"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      )}
      <pre className={styles.pre}>
        <code>
          {tokens.map((tok, i) =>
            tok.type === 'plain' ? (
              <React.Fragment key={i}>{tok.text}</React.Fragment>
            ) : (
              <span key={i} className={`tok-${tok.type}`}>
                {tok.text}
              </span>
            ),
          )}
        </code>
      </pre>
    </div>
  );
}
