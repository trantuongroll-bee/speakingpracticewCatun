export type TrackId = 1 | 2 | 3 | 4;

export type StageKey =
  | 'review'
  | 'warmup'
  | 'presentation'
  | 'practice'
  | 'production'
  | 'exit';

export interface StageMeta {
  key: StageKey;
  label: string;
  shortLabel: string;
  minutes: number;
  vnLabel: string;
}

export interface Track {
  id: TrackId;
  title: string;
  subtitle: string;
  emoji: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  accentSoft: string;
}

export interface VocabItem {
  id: string;
  word: string;
  phonetic: string;
  vietnamese: string;
  emoji: string;
  example: string;
  category?: string;
}

export interface FrameSlot {
  id: string;
  label: string;
  colorScheme: 'indigo' | 'coral' | 'emerald' | 'amber' | 'sky';
  options: {
    text: string;
    emoji: string;
    vietnamese: string;
  }[];
}

export type FrameSegment =
  | { type: 'text'; text: string }
  | { type: 'slot'; slotId: string };

export interface SentenceFrame {
  id: string;
  title: string;
  vietnamesePattern: string;
  segments: FrameSegment[];
  slots: FrameSlot[];
}

export interface ReviewQuizItem {
  id: string;
  kind: 'vocab' | 'frame';
  prompt: string;
  vietnamesePrompt: string;
  emoji: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface ReviewMemoryPair {
  id: string;
  english: string;
  visual: string;
  vietnamese: string;
}

export interface ReviewGameData {
  sourceUnitId: number;
  sourceUnitTitle: string;
  memoryPairs: ReviewMemoryPair[];
  quizItems: ReviewQuizItem[];
}

export interface WarmupData {
  scavengerHunt: {
    prompt: string;
    vietnamesePrompt: string;
    durationSeconds: number;
    emoji: string;
    followUpQuestion: string;
    vietnameseFollowUp: string;
  };
  guidingQuestion: {
    question: string;
    vietnameseQuestion: string;
    imageUrl: string;
    imageAlt: string;
    emoji: string;
    starterHint: string;
  };
  videoPrompt: {
    title: string;
    vietnameseTitle: string;
    watchPrompt: string;
    vietnameseWatchPrompt: string;
    suggestedClips: {
      label: string;
      caption: string;
      emoji: string;
      spokenCue: string;
    }[];
    defaultEmbedUrl?: string;
  };
}

export interface DialogueBlank {
  id: string;
  answer: string;
}

export interface DialogueLine {
  id: string;
  speaker: string;
  avatarEmoji: string;
  isStudent: boolean;
  vietnameseCue: string;
  parts: (string | { blankId: string })[];
}

export interface LookAndSayCard {
  id: string;
  title: string;
  prompt: string;
  vietnamesePrompt: string;
  imageUrl?: string;
  imageAlt?: string;
  emoji: string;
  keywords: string[];
  sampleAnswer: string;
}

export interface PracticeData {
  dialogue: {
    title: string;
    scenario: string;
    vietnameseScenario: string;
    wordBank: string[];
    blanks: DialogueBlank[];
    lines: DialogueLine[];
  };
  lookAndSay: LookAndSayCard[];
}

export interface ProductionData {
  title: string;
  scenario: string;
  vietnameseScenario: string;
  imageUrl: string;
  imageAlt: string;
  emoji: string;
  checklist: {
    id: string;
    step: string;
    vietnamese: string;
  }[];
  hintFrames: {
    pattern: string;
    vietnamese: string;
    example: string;
  }[];
}

export interface ExitTicketData {
  missionTitle: string;
  missionPrompt: string;
  vietnamesePrompt: string;
  exampleSpeech: string;
  suggestedWords: string[];
  quickNotes: string[];
}

export interface UnitLessonContent {
  reviewGame?: ReviewGameData;
  warmup: WarmupData;
  vocabulary: VocabItem[];
  sentenceFrames: SentenceFrame[];
  practice: PracticeData;
  production: ProductionData;
  exitTicket: ExitTicketData;
}

export interface UnitData {
  id: number;
  trackId: TrackId;
  title: string;
  vietnameseTitle: string;
  emoji: string;
  cefrLevel: 'A1' | 'A1+' | 'A2-';
  summary: string;
  coverImage?: string;
  isPopulated: boolean;
  lesson?: UnitLessonContent;
}

export interface CertificateState {
  studentName: string;
  date: string;
  confidence: number;
  pronunciation: number;
  vocabulary: number;
  teacherNote: string;
}
