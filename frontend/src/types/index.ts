export type Role =
  | "STUDENT"
  | "YOUNG_LEARNER"
  | "PARENT"
  | "TEACHER"
  | "ADMIN";

export type StudyMode =
  | "NOTES"
  | "EXAM_QUESTIONS"
  | "MCQ_QUIZ"
  | "SUMMARY"
  | "CODE_EXPLANATION"
  | "PRACTICE_PROBLEMS"
  | "SOLVE_ASSIGNMENT"
  | "LECTURE_SLIDES"
  | "FLASHCARDS"
  | "CONCEPT_MAP";

export type MaterialType = "TEXT" | "CODE" | "PDF";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type Length = "SHORT" | "MEDIUM" | "LONG";
export type LearnerLevel = "TEEN" | "UNIVERSITY";
export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "MATCH" | "SPELLING";
export type AgeBand = "AGE_5_7" | "AGE_8_10" | "AGE_11_12";

export interface SessionUser {
  userId: string;
  role: Role;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

export type MarkdownContent = string;

export interface McqQuizQuestion {
  question: string;
  options: [string, string, string, string];
  answerIndex: number;
  explanation: string;
}

export interface McqQuizContent {
  questions: McqQuizQuestion[];
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface FlashcardsContent {
  cards: FlashcardItem[];
}

export interface SlideItem {
  title: string;
  bullets: string[];
  speakerNotes: string;
}

export interface SlidesContent {
  slides: SlideItem[];
}

export interface ConceptMapNode {
  id: string;
  label: string;
}

export interface ConceptMapEdge {
  from: string;
  to: string;
  label: string;
}

export interface ConceptMapContent {
  nodes: ConceptMapNode[];
  edges: ConceptMapEdge[];
}
