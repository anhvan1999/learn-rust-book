'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { Lesson, QuizQuestion } from '@/data/types';
import { useProgress } from '@/context/ProgressContext';
import { RustCodeBlock } from './RustCodeBlock';
import { InlineCodeText } from './InlineCodeText';
import styles from './MiniQuiz.module.css';

interface MiniQuizProps {
  lessonSlug: string;
  questions: QuizQuestion[];
  nextLesson: Lesson | null;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function MiniQuiz({ lessonSlug, questions, nextLesson }: MiniQuizProps) {
  const { progress, recordQuizScore, recordQuestionOutcome } = useProgress();
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === questions.length && questions.length > 0;
  const currentScore = questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0,
  );

  function handleSelect(questionId: string, optionIndex: number) {
    if (answers[questionId] !== undefined) return;
    const question = questions.find((q) => q.id === questionId);
    if (question) {
      recordQuestionOutcome(questionId, optionIndex === question.correctIndex);
    }

    const nextAnswers = { ...answers, [questionId]: optionIndex };
    setAnswers(nextAnswers);

    if (Object.keys(nextAnswers).length === questions.length && questions.length > 0) {
      const finalScore = questions.reduce(
        (sum, q) => (nextAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
        0,
      );
      recordQuizScore(lessonSlug, finalScore, questions.length);
    }
  }

  function handleRetake() {
    setAnswers({});
  }

  const bestScore = progress.quizScores[lessonSlug];
  const passNeeded = Math.ceil((questions.length * 3) / 4);
  const passed = currentScore >= passNeeded;

  return (
    <section className={styles.section} aria-labelledby="mini-quiz-heading" id="mini-quiz">
      <div className={styles.header}>
        <div>
          <span className={styles.kicker}>Deep Understanding Check</span>
          <h2 id="mini-quiz-heading" className={styles.heading}>
            Mini-Quiz ({questions.length} Questions)
          </h2>
        </div>
        {bestScore !== undefined && (
          <span className={styles.bestBadge}>
            Best score: {bestScore}/{questions.length}
          </span>
        )}
      </div>

      <p className={styles.intro}>
        Click an option to check immediately. Scoring at least {passNeeded}/{questions.length} marks
        this section complete; any missed questions are saved automatically to your{' '}
        <Link href="/progress" style={{ color: 'var(--accent)', fontWeight: 600 }}>
          Progress &amp; Weak Spots
        </Link>{' '}
        review deck.
      </p>

      <div className={styles.questionList}>
        {questions.map((question, qIndex) => {
          const selected = answers[question.id];
          const isAnswered = selected !== undefined;
          const isCorrect = selected === question.correctIndex;

          return (
            <article key={question.id} className={styles.questionCard} id={`quiz-card-${question.id}`}>
              <div className={styles.questionHeader}>
                <span className={styles.qNumber}>Question {qIndex + 1}</span>
                {isAnswered && (
                  <span className={isCorrect ? styles.tagCorrect : styles.tagWrong}>
                    {isCorrect ? '✓ Correct' : '✕ Not quite'}
                  </span>
                )}
              </div>

              <p className={styles.prompt}>
                <InlineCodeText text={question.prompt} />
              </p>

              {question.code && <RustCodeBlock code={question.code} compact showCopy={false} />}

              <div className={styles.options} role="group" aria-label={`Question ${qIndex + 1} options`}>
                {question.options.map((option, optIdx) => {
                  const isChosen = selected === optIdx;
                  const isRightOption = optIdx === question.correctIndex;
                  let stateClass = '';
                  if (isAnswered) {
                    if (isRightOption) {
                      stateClass = styles.optionCorrect;
                    } else if (isChosen && !isRightOption) {
                      stateClass = styles.optionWrong;
                    } else {
                      stateClass = styles.optionDimmed;
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      id={`quiz-${question.id}-opt-${optIdx}`}
                      className={`${styles.optionBtn} ${stateClass}`}
                      onClick={() => handleSelect(question.id, optIdx)}
                      disabled={isAnswered}
                      aria-pressed={isChosen}
                    >
                      <span className={styles.optionLetter}>{OPTION_LETTERS[optIdx]}</span>
                      <span className={styles.optionText}>
                        <InlineCodeText text={option} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`${styles.explanation} ${isCorrect ? styles.explanationOk : styles.explanationErr}`}
                >
                  <strong>{isCorrect ? 'Nice!' : 'Why:'}</strong>{' '}
                  <InlineCodeText text={question.explanation} />
                </div>
              )}
            </article>
          );
        })}
      </div>

      {allAnswered && (
        <div
          id="quiz-summary"
          className={`${styles.summary} ${passed ? styles.summaryPass : styles.summaryRetry}`}
          role="status"
          aria-live="polite"
        >
          <div>
            <p className={styles.summaryTitle}>
              You scored {currentScore} / {questions.length}{' '}
              {passed ? '— Lesson Completed!' : '— Give it one more look!'}
            </p>
            <p className={styles.summarySub}>
              {passed
                ? 'Your progress has been saved locally in this browser.'
                : 'Review the explanations above and retake the quiz to lock in the concept.'}
            </p>
          </div>

          <div className={styles.summaryActions}>
            <button
              type="button"
              id="quiz-retake-btn"
              className={styles.retakeBtn}
              onClick={handleRetake}
            >
              Retake Quiz
            </button>
            {nextLesson && (
              <Link href={`/lesson/${nextLesson.slug}`} className={styles.nextBtn}>
                Next: {nextLesson.sectionCode} →
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
