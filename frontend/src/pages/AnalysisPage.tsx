import { useEffect, type ReactNode } from 'react';
import { Box } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import Affiliations from '../components/Affiliations';
import Card from '../components/Card';
import CelebritySearch from '../components/CelebritySearch';
import LoadError from '../components/LoadError';
import Loading from '../components/Loading';
import NotFound from '../components/NotFound';
import PageLayout from '../components/PageLayout';
import ProfileInfo from '../components/ProfileInfo';
import SentimentHighlights from '../components/SentimentHighlights';
import TrendGraph from '../components/TrendGraph';
import { useDataset } from '../data/DatasetContext';
import { notFoundPage, profilePage } from '../pages';
import { usePageHead } from '../utils/usePageHead';

const AnalysisPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dataset = useDataset();
  const celebrity =
    dataset.status === 'ready' ? dataset.celebrities.find(person => String(person.id) === id) : undefined;

  const page = celebrity && dataset.status === 'ready' ? profilePage(celebrity, dataset.celebrities) : undefined;

  usePageHead(page ?? (dataset.status === 'ready' ? notFoundPage : undefined));
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  let content: ReactNode;
  if (dataset.status === 'loading') {
    content = <Loading text="Loading profile…" />;
  } else if (dataset.status === 'error') {
    content = <LoadError onRetry={dataset.retry} />;
  } else if (!celebrity || !page) {
    content = (
      <NotFound
        title="No profile here"
        text="This link doesn’t match anyone in StanScan. Search for someone above."
        to="/"
        action="Back to home"
      />
    );
  } else {
    content = (
      <>
        <Card>
          <ProfileInfo celebrity={celebrity} celebrities={dataset.celebrities} page={page} />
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
    <PageLayout search={<CelebritySearch label="Search a public figure" onSelect={person => navigate(`/analysis/${person.id}`)} />}>
      {content}
    </PageLayout>
  );
};

export default AnalysisPage;
