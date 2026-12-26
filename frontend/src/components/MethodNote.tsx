import { Box, Typography } from '@mui/material';
import { ADJUSTMENT, RECENT_POINTS, WEIGHTS } from '../utils/grade';

const percent = (weight: number) => `${Math.round(weight * 100)}%`;

const PARTS = [
  [percent(WEIGHTS.recent), `average of the last ${RECENT_POINTS} years with headlines`],
  [percent(WEIGHTS.overall), 'average of all years'],
  [percent(WEIGHTS.trend), 'change between the first and last year'],
  [percent(WEIGHTS.volatility), 'steadiness from year to year'],
  [percent(WEIGHTS.extremeness), 'strength of the single strongest headline, good or bad'],
];

const MethodNote = () => (
  <Box
    component="details"
    sx={{
      mt: 3,
      pt: 2,
      borderTop: 1,
      borderColor: 'divider',
      '& summary': { cursor: 'pointer', fontWeight: 600, width: 'fit-content', color: 'primary.main' },
    }}
  >
    <summary>How this is scored</summary>
    <Box sx={{ mt: 1.5, maxWidth: '70ch' }}>
      <Typography variant="body2">
        The grade measures the tone of a few news headlines. It is not a poll, and it says nothing about what someone is
        like. A language model (DistilBERT, trained on movie reviews) scored up to three search results per person per
        year as positive or negative. The year is the one searched for, not the publish date, and some results are about
        another year or another person. The yearly averages combine like this:
      </Typography>
      <Box component="ul" sx={{ my: 1, pl: 2.5, typography: 'body2' }}>
        {PARTS.map(([weight, meaning]) => (
          <li key={meaning}>
            <strong>{weight}</strong> {meaning}
          </li>
        ))}
      </Box>
      <Typography variant="body2">
        Everyone then gets {ADJUSTMENT} extra points. The letter uses the exact score, so 59.8 shows as 60 but is still an F.
      </Typography>
    </Box>
  </Box>
);

export default MethodNote;
