import { Box, Typography } from '@mui/material';

const MethodNote = () => (
  <Box
    component="details"
    sx={{ mt: 2, '& summary': { cursor: 'pointer', fontWeight: 600, width: 'fit-content', color: 'primary.main' } }}
  >
    <summary>How this is scored</summary>
    <Box sx={{ mt: 1.5, maxWidth: '70ch', display: 'grid', gap: 1 }}>
      <Typography variant="body2">
        The grade measures the tone of a few news headlines. It is not a poll, and it says nothing about what someone is
        like. A language model (DistilBERT, trained on movie reviews) scored up to three search results per person per
        year as positive or negative. The year is the one searched for, not the publish date, and some results are about
        another year or another person.
      </Typography>
      <Typography variant="body2">
        The strongest headline counts whether it is good or bad, and it gives all 50 people almost the same 8.5 points. The
        extra 10 points are part of the original formula. Points are rounded here, so they can miss the total by 0.1.
      </Typography>
      <Typography variant="body2">
        The letter and the comparison with the other people use the exact score, so 59.8 shows as 60 but is still an F.
      </Typography>
    </Box>
  </Box>
);

export default MethodNote;
