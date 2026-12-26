import { styled } from '@mui/material';

export const ChartSvg = styled('svg')(({ theme }) => ({
  display: 'block',
  cursor: 'pointer',
  fontSize: 12,
  borderRadius: 4,
  '& text': { fill: theme.palette.text.secondary },
  '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -2 },
}));
