/** Page colours, shared by the app's theme and the share cards. */
export const PAGE = { background: '#fff4d9', paper: '#fff9e8', text: '#3d2a1d', muted: '#6b4730', divider: '#e6cda6' };

/** Chart colours, checked for contrast and colour-blind separation on the paper background. */
export const SERIES = { sentiment: '#1f66b0', interest: '#c56a1a' };
/** The two people in a comparison. Checked the same way, and always shown with a different line and marker too. */
export const PEOPLE = { first: '#6d3fb5', second: '#00866f' };
export const CHART = { grid: '#efdfc0', zero: '#8a6b52' };

const GRADES: Record<string, string> = { A: '#2e7d32', B: '#1565c0', C: '#b85300', D: '#c62828', F: '#8e1b1b' };
/** The circle behind a letter grade, by its first letter. */
export const gradeColor = (letter: string) => GRADES[letter[0]];
