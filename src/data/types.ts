export type TrackId = 'foundations' | 'real-world' | 'systems-async' | 'mastery';

export type DiagramId =
  | 'stack-heap-move'
  | 'borrow-nll'
  | 'slice-fat-pointer'
  | 'enum-option-layout'
  | 'vec-reallocation'
  | 'utf8-string'
  | 'result-railway'
  | 'monomorphization'
  | 'lifetime-overlap'
  | 'smart-pointers-matrix'
  | 'channel-vs-mutex'
  | 'async-poll-loop'
  | 'vtable-dyn'
  | 'threadpool-arch';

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

export interface CodeComparisonItem {
  title: string;
  errorCode: string;
  brokenCode: string;
  compilerMessage: string;
  fixedCode: string;
  whyItWorks: string;
}

export interface PlaygroundConfig {
  title: string;
  code: string;
  tryItPrompt: string;
}

export interface BugChallengeConfig {
  title: string;
  goal: string;
  brokenCode: string;
  hint: string;
  solutionCode: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  slug: string;
  chapterNumber: number;
  chapterTitle: string;
  sectionCode: string; // e.g. "4.1"
  trackId: TrackId;
  title: string;
  subtitle: string;
  readMinutes: number;
  bookUrl: string;
  bigIdea: string;
  underTheHood: string;
  diagram?: DiagramId;
  sections: ConceptSection[];
  comparison: CodeComparisonItem;
  watchOut: {
    title: string;
    body: string;
  };
  playground: PlaygroundConfig;
  challenge: BugChallengeConfig;
  quiz: QuizQuestion[]; // 4 questions per sub-lesson
}

export interface ChapterGroup {
  chapterNumber: number;
  chapterTitle: string;
  trackId: TrackId;
  lessons: Lesson[];
}
