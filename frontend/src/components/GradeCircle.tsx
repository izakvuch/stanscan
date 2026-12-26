import { Box } from '@mui/material';
import { gradeColor } from '../colors';
import type { Grade } from '../utils/grade';

const GradeCircle = ({ grade }: { grade: Grade | null }) => (
  <Box
    sx={{
      width: { xs: 72, md: 96 },
      height: { xs: 72, md: 96 },
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      borderRadius: '50%',
      bgcolor: grade ? gradeColor(grade.letter) : 'text.secondary',
      color: '#fff',
      fontSize: grade ? { xs: '1.75rem', md: '2.25rem' } : '1.25rem',
      fontWeight: 600,
    }}
  >
    {grade ? grade.letter : 'N/A'}
  </Box>
);

export default GradeCircle;
