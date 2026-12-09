import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  LESSONS,
  getAdjacentLessons,
  getLessonBySlug,
  getTrackById,
} from '@/data/curriculum';
import { LessonView } from '@/components/LessonView';

interface LessonPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) {
    return { title: 'Lesson Not Found' };
  }
  return {
    title: `${lesson.sectionCode}: ${lesson.title.replace(/`/g, '')}`,
    description: `${lesson.subtitle} Deep Rust 2024 walkthrough with visual models, Fix-the-Bug challenge, and ${lesson.quiz.length}-question quiz.`,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);

  if (!lesson) {
    notFound();
  }

  const track = getTrackById(lesson.trackId);
  const { prev, next } = getAdjacentLessons(lesson.slug);

  return (
    <LessonView
      lesson={lesson}
      track={track}
      prevLesson={prev}
      nextLesson={next}
    />
  );
}
