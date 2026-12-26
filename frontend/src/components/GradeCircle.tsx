import { Box } from '@mui/material';
import type { Grade } from '../utils/grade';

const GRADE_COLORS: Record<string, string> = { A: '#2e7d32', B: '#1565c0', C: '#b85300', D: '#c62828', F: '#8e1b1b' };

const GradeCircle = ({ grade }: { grade: Grade | null }) => (
  <Box
    sx={{
      width: { xs: 72, md: 96 },
      height: { xs: 72, md: 96 },
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      borderRadius: '50%',
      bgcolor: grade ? GRADE_COLORS[grade.letter[0]] : 'text.secondary',
      color: '#fff',
      fontSize: grade ? { xs: '1.75rem', md: '2.25rem' } : '1.25rem',
      fontWeight: 600,
    }}
  >
    {grade ? grade.letter : 'N/A'}
  </Box>
);

export default GradeCircle;
