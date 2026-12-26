import type { SentimentPoint } from '../types/Celebrity';

export interface Grade {
  letter: string;
  /** 0-100, rounded. The letter comes from the unrounded score. */
  score: number;
}

/** The team's original DataHacks 2025 weights. */
export const WEIGHTS = { recent: 0.4, overall: 0.25, trend: 0.15, volatility: 0.1, extremeness: 0.1 };
export const RECENT_POINTS = 3;
/** Added to everyone's score. */
export const ADJUSTMENT = 10;

const CUTOFFS: [number, string][] = [
  [97, 'A+'], [93, 'A'], [90, 'A-'],
  [87, 'B+'], [83, 'B'], [80, 'B-'],
  [77, 'C+'], [73, 'C'], [70, 'C-'],
  [67, 'D+'], [63, 'D'], [60, 'D-'],
];

export const letterFor = (score: number): string => CUTOFFS.find(([minimum]) => score >= minimum)?.[1] ?? 'F';

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Maps sentiment from -1..1 to 0..100. */
const toPercent = (sentiment: number) => (sentiment + 1) * 50;

/** The five inputs to the grade, before weighting. `points` must be sorted by year and not empty. */
export const gradeComponents = (points: SentimentPoint[]) => {
  const averages = points.map(point => point.average);
  const overall = mean(averages);
  const first = points[0];
  const last = points[points.length - 1];
  // Change per year between the first and last year only; years in between do not affect it.
  const slope = points.length >= 3 ? (last.average - first.average) / (last.year - first.year) : 0;
  const deviation = Math.sqrt(mean(averages.map(value => (value - overall) ** 2)));

  return {
    recent: toPercent(mean(averages.slice(-RECENT_POINTS))),
    overall: toPercent(overall),
    trend: 50 + slope * 150,
    volatility: 100 - deviation * 75,
    extremeness: Math.max(...points.map(point => Math.abs(point.extreme))) * 85,
  };
};

export type GradePart = keyof typeof WEIGHTS;

export interface GradeBreakdown {
  /** What each part adds to the grade, in points, and the most its weight allows. */
  parts: { part: GradePart; points: number; max: number }[];
  /** Exact score, 0-100: the parts plus the adjustment. */
  total: number;
  letter: string;
}

const PARTS: GradePart[] = ['recent', 'overall', 'trend', 'volatility', 'extremeness'];

/** Returns null when there is nothing to grade. */
export const gradeBreakdown = (points: SentimentPoint[]): GradeBreakdown | null => {
  if (points.length === 0) return null;
  const components = gradeComponents(points);
  const parts = PARTS.map(part => ({ part, points: components[part] * WEIGHTS[part], max: WEIGHTS[part] * 100 }));
  const weighted = parts.reduce((sum, part) => sum + part.points, 0);
  const total = Math.max(0, Math.min(100, weighted + ADJUSTMENT));
  return { parts, total, letter: letterFor(total) };
};

/** Returns null when there is nothing to grade. */
export const computeGrade = (points: SentimentPoint[]): Grade | null => {
  const breakdown = gradeBreakdown(points);
  return breakdown && { letter: breakdown.letter, score: Math.round(breakdown.total) };
};
