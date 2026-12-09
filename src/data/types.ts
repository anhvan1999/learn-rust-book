export type TrackId = 'foundations' | 'real-world' | 'systems-async' | 'mastery';

export interface Track {
  id: TrackId;
  order: number;
  title: string;
  shortTitle: string;
  chaptersLabel: string;
  description: string;
}

export interface ConceptSection {
  heading: string;
  body: string;
  bullets?: string[];
  code?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PlaygroundConfig {
  title: string;
  code: string;
  tryItPrompt: string;
}

export interface Lesson {
  slug: string;
  chapterNumber: number;
  trackId: TrackId;
  title: string;
  subtitle: string;
  readMinutes: number;
  bookUrl: string;
  bigIdea: string;
  sections: ConceptSection[];
  watchOut: {
    title: string;
    body: string;
  };
  playground: PlaygroundConfig;
  quiz: QuizQuestion[];
}
