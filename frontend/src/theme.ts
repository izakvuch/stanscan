import { createTheme } from '@mui/material';
import { PAGE } from './colors';

export const theme = createTheme({
  palette: {
    primary: { main: '#8a4b14', contrastText: PAGE.paper },
    background: { default: PAGE.background, paper: PAGE.paper },
    text: { primary: PAGE.text, secondary: PAGE.muted },
    divider: PAGE.divider,
  },
  typography: {
    fontFamily: 'Poppins, Arial, sans-serif',
    h1: { fontSize: 'clamp(2.25rem, 9vw, 3.75rem)', fontWeight: 600, lineHeight: 1.1 },
    h2: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.35 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
});

export const AVATAR = { bgcolor: '#d89c62', color: 'text.primary', fontWeight: 600 };
