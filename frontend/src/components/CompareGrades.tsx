import { Box, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { Celebrity } from '../types/Celebrity';
import { computeGrade } from '../utils/grade';
import { describeStanding } from '../utils/percentile';
import GradeCircle from './GradeCircle';
import PersonKey, { PERSON_STYLES } from './PersonKey';

/** The two grades side by side, at every width. */
const CompareGrades = ({ pair, celebrities }: { pair: [Celebrity, Celebrity]; celebrities: Celebrity[] }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: { xs: 2, sm: 4 } }}>
    {pair.map((person, index) => {
      const grade = computeGrade(person.sentiment);
      const standing = describeStanding(person, celebrities);
      return (
        <Box
          key={person.id}
          component="section"
          aria-label={person.name}
          sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { xs: 'flex-start', md: 'center' }, gap: { xs: 1.5, md: 3 } }}
        >
          <GradeCircle grade={grade} />
          <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
            <PersonKey style={PERSON_STYLES[index]} />
            <Typography variant="h2" sx={{ fontSize: { xs: 'clamp(0.875rem, 4.1vw, 1rem)', sm: '1.25rem' }, overflowWrap: 'break-word' }}>
              <Link component={RouterLink} to={`/analysis/${person.id}`} color="inherit" sx={{ textDecorationThickness: 1, textUnderlineOffset: 4 }}>
                {person.name}
              </Link>
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {grade ? `${grade.score} out of 100` : 'No headlines to grade'}
            </Typography>
            {standing && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {standing}
              </Typography>
            )}
          </Box>
        </Box>
      );
    })}
  </Box>
);

export default CompareGrades;
