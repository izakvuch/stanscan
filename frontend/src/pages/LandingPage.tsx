import { Box, Container, Link, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import CelebritySearch from '../components/CelebritySearch';
import LoadError from '../components/LoadError';
import { useDataset } from '../data/DatasetContext';
import { homePage } from '../pages';
import { usePageHead } from '../utils/usePageHead';

const LandingPage = () => {
  const dataset = useDataset();
  const navigate = useNavigate();
  usePageHead(homePage);

  return (
    <Container
      component="main"
      maxWidth="sm"
      sx={{
        minHeight: '100dvh',
        py: 4,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        gap: 3,
      }}
    >
      <Box
        component="img"
        src={`${import.meta.env.BASE_URL}images/dino.png`}
        alt=""
        width={440}
        height={440}
        sx={{ width: { xs: 160, md: 220 }, height: 'auto' }}
      />
      <Typography variant="h1">STANSCAN.AI</Typography>
      <Typography sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '1.125rem', textWrap: 'balance' }}>
        To stan or not to stan? Find out if your favorite celebrity is really worth all the love you give them.
      </Typography>
      {dataset.status === 'error' && <LoadError onRetry={dataset.retry} />}
      <CelebritySearch label="Search a public figure" onSelect={person => navigate(`/analysis/${person.id}`)} />
      <Link component={RouterLink} to="/compare" sx={{ fontWeight: 600 }}>
        Compare two people
      </Link>
      <Typography variant="body2" sx={{ color: 'text.secondary', textWrap: 'balance' }}>
        Headline sentiment and Google Trends interest for 50 public figures, 2004 to April 2025.
      </Typography>
    </Container>
  );
};

export default LandingPage;
