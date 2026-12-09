import type { Metadata } from 'next';
import { ProgressView } from '@/components/ProgressView';

export const metadata: Metadata = {
  title: 'Progress & Weak Spots',
  description:
    'Track your chapter-by-chapter Rust Book progress, Fix-the-Bug challenges solved, study streak, and review missed quiz questions.',
};

export default function ProgressPage() {
  return <ProgressView />;
}
