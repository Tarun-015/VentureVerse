// The seven criteria every case is scored on. Change anchors here; bump RUBRIC_VERSION when you do,
// so old evaluations stay linked to the rubric they were graded against.
export const RUBRIC_VERSION = 'v1';

export const CRITERIA = [
  { key: 'problem', label: 'Problem understanding', weight: 1, a1: 'Restates the case or solves a different problem', a3: 'Identifies the main problem but misses a constraint', a5: 'Frames the real decision, its constraints and what success looks like' },
  { key: 'analysis', label: 'Analytical thinking', weight: 1.2, a1: 'Opinions without structure', a3: 'Some structure; gaps or one-sided', a5: 'Clear structure, weighs options and trade-offs' },
  { key: 'data', label: 'Data interpretation', weight: 1.2, a1: 'Ignores or misreads the data', a3: 'Uses some figures correctly', a5: 'Uses the right figures, computes what matters, notes data limits' },
  { key: 'creativity', label: 'Creativity', weight: 0.8, a1: 'Only generic ideas', a3: 'One idea beyond the obvious', a5: 'Original option that fits the context' },
  { key: 'feasibility', label: 'Feasibility', weight: 1, a1: 'Ignores budget, time or people limits', a3: 'Mostly realistic', a5: 'Fits every stated constraint, with steps and owners' },
  { key: 'impact', label: 'Business impact', weight: 1, a1: 'No link to results', a3: 'Impact stated loosely', a5: 'Impact quantified and tied to the goal' },
  { key: 'reasoning', label: 'Quality of reasoning', weight: 1, a1: 'Conclusion does not follow', a3: 'Mostly follows; some leaps', a5: 'Each step follows; risks and counter-arguments addressed' },
] as const;

export type CriterionKey = (typeof CRITERIA)[number]['key'];

export const ANSWER_FIELDS = [
  { key: 'problem', label: 'Problem statement', hint: 'What is the real decision here, and what limits it?' },
  { key: 'analysis', label: 'Analysis', hint: 'Work through the data. Show the numbers that matter.' },
  { key: 'recommendation', label: 'Recommendation', hint: 'What should they do, in what order, and why?' },
  { key: 'risks', label: 'Risks and next steps', hint: 'What could go wrong, and how will you know it worked?' },
] as const;
export type AnswerKey = (typeof ANSWER_FIELDS)[number]['key'];
export type Answer = Record<AnswerKey, string>;

export const MIN_WORDS_PER_FIELD = 15;
export const MIN_WORDS_TOTAL = 120;
export const MAX_WORDS_TOTAL = 2500;
export const MAX_ATTEMPTS = 3;
export const DIFFICULTY_WEIGHT = { Easy: 1, Medium: 1.25, Hard: 1.5 } as const;
