import type { ReactNode } from 'react';
import { Paper, Typography } from '@mui/material';

const Card = ({ title, children }: { title?: string; children: ReactNode }) => (
  <Paper component="section" elevation={1} sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2, minWidth: 0 }}>
    {title && (
      <Typography variant="h2" sx={{ mb: 2 }}>
        {title}
      </Typography>
    )}
    {children}
  </Paper>
);

export default Card;
