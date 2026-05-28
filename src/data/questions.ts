import { unit1Questions } from "./questions_unit1";
import { unit2Questions } from "./questions_unit2";
import { unit3Questions } from "./questions_unit3";

export interface SubQuestion {
  subId: number;
  text: string;
  maxScore: number;
  answer: string;
  rubric: string[];
  keywords: string[];
}

export interface Question {
  id: string;
  unit: string;
  sub_unit: string;
  lesson: string;
  page: string;
  material: string;
  materialSource: string;
  tips: string;
  questions: SubQuestion[];
}

export const questionsDatabase: Question[] = [
  ...unit1Questions,
  ...unit2Questions,
  ...unit3Questions
];
