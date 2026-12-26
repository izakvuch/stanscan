import { format } from 'd3';

const signed = format('+.1f');

/** The interface shows sentiment from -10 to 10. */
export const toDisplayScale = (average: number) => average * 10;

/** 0.342 -> "+3.4 (positive)" */
export const formatSentiment = (average: number): string => {
  const tone =
    average >= 0.7 ? 'very positive'
    : average >= 0.3 ? 'positive'
    : average >= -0.3 ? 'neutral'
    : average >= -0.7 ? 'negative'
    : 'very negative';
  return `${signed(toDisplayScale(average))} (${tone})`;
};

/** "July 03, 1962" -> "July 3, 1962" */
export const formatBirthday = (birthday: string) => birthday.replace(/ 0(\d),/, ' $1,');

/** "film_producer" -> "Film producer" */
export const formatOccupation = (occupation: string) => {
  const text = occupation.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};
