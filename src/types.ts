import { Question } from "./data/questions";

export interface GradingResult {
  score: number;
  matchPoints: Array<{
    clause: string;
    matched: boolean;
    explanation: string;
  }>;
  matchedKeywords: string[];
  missedKeywords: string[];
  diagnosis: string;
  upgradeAdvice: string;
  exemplarAnswer: string;
  capabilitiesRating?: {
    informationExtraction: number;      // 0-100
    textbookConnection: number;         // 0-100
    historicalExplanation: number;      // 0-100
    spatiotemporalConcept: number;      // 0-100
    historicalMaterialism: number;      // 0-100
  };
}

export interface GradedSubQuestion {
  studentAnswer: string;
  result: GradingResult | null;
  loading: boolean;
  error: string | null;
}

export interface GradedQuestionState {
  questionId: string;
  subQuestions: Record<number, GradedSubQuestion>; // subId map
}

export interface PracticeHistory {
  questionId: string;
  timestamp: string;
  unit: string;
  totalScore: number;
  maxPossibleScore: number;
  subRatings: Record<number, { score: number; maxScore: number; capabilities: Record<string, number> }>;
}

export interface MistakeItem {
  id: string; // questionId
  question: Question;
  subAnswers: Record<number, string>;
  lastGrades: Record<number, GradingResult>;
  addedAt: string;
}
