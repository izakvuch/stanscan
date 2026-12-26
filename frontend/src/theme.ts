import { createTheme } from '@mui/material';

export const theme = createTheme({
  palette: {
    primary: { main: '#8a4b14', contrastText: '#fff9e8' },
    background: { default: '#fff4d9', paper: '#fff9e8' },
    text: { primary: '#3d2a1d', secondary: '#6b4730' },
    divider: '#e6cda6',
  },
  typography: {
    fontFamily: 'Poppins, Arial, sans-serif',
    h1: { fontSize: 'clamp(2.25rem, 9vw, 3.75rem)', fontWeight: 600, lineHeight: 1.1 },
    h2: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.35 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
});

/** Chart colours, checked for contrast and colour-blind separation on the paper background. */
export const SERIES = { sentiment: '#1f66b0', interest: '#c56a1a' };
/** The two people in a comparison. Checked the same way, and always shown with a different line and marker too. */
export const PEOPLE = { first: '#6d3fb5', second: '#00866f' };
export const AVATAR = { bgcolor: '#d89c62', color: 'text.primary', fontWeight: 600 };
