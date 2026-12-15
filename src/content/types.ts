export const DOMAINS = ['Product', 'Marketing', 'Finance', 'Strategy', 'Operations', 'HR', 'Entrepreneurship'] as const;
export type Domain = (typeof DOMAINS)[number];
export type Level = 'Easy' | 'Medium' | 'Hard';

export interface QuizQuestion { q: string; options: string[]; answer: number; why: string }
export interface Resource {
  id: string; domain: Domain; title: string; provider: string; url: string;
  hours: number; cost: 'free' | 'audit'; format: string; quiz: QuizQuestion[];
}
export interface Case {
  id: string; domain: Domain; level: Level; minutes: number; title: string;
  brief: string; constraints: string[]; table: { head: string[]; rows: string[][] }; extra: string;
  question: string;
  /** For the AI evaluator only. Never sent to the browser. */
  referenceNotes: string;
  prepare?: string[];
}
