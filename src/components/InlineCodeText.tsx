import React from 'react';

interface InlineCodeTextProps {
  text: string;
}

/**
 * Renders inline backtick-wrapped segments (e.g. `Result<T, E>`) as styled <code> spans.
 */
export function InlineCodeText({ text }: InlineCodeTextProps) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return <code key={index}>{part.slice(1, -1)}</code>;
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </>
  );
}
