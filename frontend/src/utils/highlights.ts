import type { SentimentPoint } from '../types/Celebrity';

export type HighlightLabel = 'Highest year' | 'Lowest year' | 'Most recent';

export interface Highlight {
  labels: HighlightLabel[];
  point: SentimentPoint;
}

/** Picks the years with the highest and lowest average, plus the latest. A year that is two of these appears once. */
export const selectHighlights = (points: SentimentPoint[]): Highlight[] => {
  if (points.length === 0) return [];
  const highest = points.reduce((best, point) => (point.average > best.average ? point : best));
  const lowest = points.reduce((best, point) => (point.average < best.average ? point : best));
  const latest = points.reduce((best, point) => (point.year > best.year ? point : best));

  const picks: [HighlightLabel, SentimentPoint][] = [
    ['Highest year', highest],
    ['Lowest year', lowest],
    ['Most recent', latest],
  ];
  const highlights: Highlight[] = [];
  for (const [label, point] of picks) {
    const existing = highlights.find(highlight => highlight.point === point);
    if (existing) existing.labels.push(label);
    else highlights.push({ labels: [label], point });
  }
  return highlights;
};
