import { useEffect, type ReactNode } from 'react';
import { Box, Button, CircularProgress, Container, Link, Paper, Typography } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Affiliations from '../components/Affiliations';
import CelebritySearch from '../components/CelebritySearch';
import LoadError from '../components/LoadError';
import ProfileInfo from '../components/ProfileInfo';
import SentimentHighlights from '../components/SentimentHighlights';
import TrendGraph from '../components/TrendGraph';
import { useDataset } from '../data/DatasetContext';
import { useDocumentTitle } from '../utils/useDocumentTitle';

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

const AnalysisPage = () => {
  const { id } = useParams();
  const dataset = useDataset();
  const celebrity =
    dataset.status === 'ready' ? dataset.celebrities.find(person => String(person.id) === id) : undefined;

  useDocumentTitle(celebrity?.name ?? (dataset.status === 'ready' ? 'Not found' : undefined));
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  let content: ReactNode;
  if (dataset.status === 'loading') {
    content = (
      <Box role="status" sx={{ py: 12, textAlign: 'center' }}>
        <CircularProgress aria-hidden />
        <Typography sx={{ mt: 2 }}>Loading profile…</Typography>
      </Box>
    );
  } else if (dataset.status === 'error') {
    content = <LoadError onRetry={dataset.retry} />;
  } else if (!celebrity) {
    content = (
      <Box sx={{ py: { xs: 6, md: 10 }, textAlign: 'center' }}>
        <Typography variant="h1" sx={{ fontSize: '2rem', mb: 1 }}>
          No profile here
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 3 }}>
          This link doesn’t match anyone in StanScan. Search for someone above.
        </Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Back to home
        </Button>
      </Box>
    );
  } else {
    content = (
      <>
        <Card>
          <ProfileInfo celebrity={celebrity} celebrities={dataset.celebrities} />
        </Card>
        <Card title="Headline sentiment and search interest">
          <TrendGraph key={celebrity.id} celebrity={celebrity} />
        </Card>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 3 }}>
          <Card title="Sentiment highlights">
            <SentimentHighlights points={celebrity.sentiment} />
          </Card>
          <Card title="Related public figures">
            <Affiliations names={celebrity.related} celebrities={dataset.celebrities} />
          </Card>
        </Box>
      </>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <Box component="header" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 3 }}>
        <Link
          component={RouterLink}
          to="/"
          aria-label="StanScan.ai home"
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0, color: 'text.primary', fontWeight: 600 }}
        >
          <Box component="img" src={`${import.meta.env.BASE_URL}images/dino.png`} alt="" sx={{ width: 48, height: 48 }} />
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
            StanScan.ai
          </Box>
        </Link>
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          <CelebritySearch />
        </Box>
      </Box>
      <Box component="main" sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
        {content}
      </Box>
    </Container>
  );
};

export default AnalysisPage;
