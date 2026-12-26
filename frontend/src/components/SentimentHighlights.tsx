import { Box, Link, Typography } from '@mui/material';
import type { SentimentPoint } from '../types/Celebrity';
import { formatSentiment } from '../utils/format';
import { selectHighlights } from '../utils/highlights';

const SentimentHighlights = ({ points }: { points: SentimentPoint[] }) => {
  const highlights = selectHighlights(points);
  if (highlights.length === 0) {
    return <Typography sx={{ color: 'text.secondary' }}>No headlines were found for this person.</Typography>;
  }

  return (
    <>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
        Each score is the average for that year. The headline is the one the model scored most strongly, so its own tone
        can differ from the average.
      </Typography>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 2 }}>
        {highlights.map(({ labels, point }) => (
          <li key={point.year}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {labels.join(', ')}
            </Typography>
            <Typography sx={{ fontWeight: 600 }}>
              {point.year}: {formatSentiment(point.average)}
            </Typography>
            <Link href={point.link} target="_blank" rel="noopener noreferrer" variant="body2">
              {point.title}
            </Link>
          </li>
        ))}
      </Box>
    </>
  );
};

export default SentimentHighlights;
