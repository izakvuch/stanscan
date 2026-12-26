export interface TrendPoint {
  year: number;
  /** Google Trends interest, 0-100, averaged over the year. */
  interest: number;
}

export interface SentimentPoint {
  year: number;
  /** Mean headline sentiment for the year, -1 to 1. */
  average: number;
  /** Score of the most strongly scored headline that year, -1 to 1. */
  extreme: number;
  /** That headline's title and link. */
  title: string;
  link: string;
}

export interface Celebrity {
  id: number;
  name: string;
  birthday: string;
  occupation: string;
  bio: string;
  related: string[];
  trends: TrendPoint[];
  sentiment: SentimentPoint[];
}
