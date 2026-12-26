import { useEffect, type ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Card from '../components/Card';
import CelebritySearch from '../components/CelebritySearch';
import CompareBreakdown from '../components/CompareBreakdown';
import CompareChart from '../components/CompareChart';
import CompareGrades from '../components/CompareGrades';
import LoadError from '../components/LoadError';
import Loading from '../components/Loading';
import MethodNote from '../components/MethodNote';
import NotFound from '../components/NotFound';
import PageLayout from '../components/PageLayout';
import ShareRow from '../components/ShareRow';
import { useDataset } from '../data/DatasetContext';
import { comparisonPage, notFoundPage, pickerPage, type Page } from '../pages';
import type { Celebrity } from '../types/Celebrity';
import { comparePath, resolveComparison, type Comparison } from '../utils/comparison';
import { usePageHead } from '../utils/usePageHead';

/** Two search boxes that keep showing who is picked. Changing either opens the new comparison. */
const PeoplePicker = ({ first, second, page }: { first?: Celebrity; second?: Celebrity; page?: Page }) => {
  const navigate = useNavigate();
  const pick = (person: Celebrity, other?: Celebrity) => navigate(other ? comparePath(person.id, other.id) : `/compare/${person.id}`);

  return (
    <Card>
      <Typography variant="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.875rem' }, mb: 0.5 }}>
        Compare two people
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 2.5 }}>
        {second
          ? 'Change either person, or share this comparison.'
          : first
            ? `Pick someone to compare with ${first.name}.`
            : 'Pick two of the 50 people to see their headline grades and charts together.'}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
        <CelebritySearch label="First person" value={first} unavailable={second} onSelect={person => pick(person, second)} />
        <CelebritySearch
          // Remounts when the first person is picked, so the cursor moves on to the second.
          key={first?.id}
          label="Second person"
          value={second}
          unavailable={first}
          autoFocus={!!first && !second}
          onSelect={person => pick(person, first)}
        />
      </Box>
      {page && (
        <Box sx={{ mt: 2 }}>
          <ShareRow page={page} />
        </Box>
      )}
    </Card>
  );
};

const pageFor = (comparison: Comparison): Page =>
  comparison.status === 'unknown' ? notFoundPage : comparison.status === 'ready' ? comparisonPage(comparison.pair) : pickerPage;

const ComparePage = () => {
  const { first, second } = useParams();
  const dataset = useDataset();
  const comparison = dataset.status === 'ready' ? resolveComparison(dataset.celebrities, first, second) : undefined;

  const page = comparison && pageFor(comparison);

  usePageHead(page);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  let content: ReactNode;
  if (dataset.status === 'error') {
    content = <LoadError onRetry={dataset.retry} />;
  } else if (dataset.status === 'loading' || !comparison) {
    content = <Loading text="Loading comparison…" />;
  } else if (comparison.status === 'unknown') {
    content = (
      <NotFound
        title="No comparison here"
        text="This link doesn’t match two people in StanScan."
        to="/compare"
        action="Pick two people"
      />
    );
  } else if (comparison.path !== ['/compare', first, second].filter(Boolean).join('/')) {
    // The people are in the other order, or the same person is there twice.
    return <Navigate to={comparison.path} replace />;
  } else if (comparison.status === 'picking') {
    content = <PeoplePicker first={comparison.first} />;
  } else {
    const { pair, path } = comparison;
    content = (
      <>
        <PeoplePicker first={pair[0]} second={pair[1]} page={page} />
        <Card>
          <CompareGrades pair={pair} celebrities={dataset.celebrities} />
        </Card>
        <Card title="Headline sentiment and search interest">
          <CompareChart key={path} pair={pair} />
        </Card>
        <Card title="Where the grades come from">
          <CompareBreakdown pair={pair} />
          <MethodNote />
        </Card>
      </>
    );
  }

  return <PageLayout>{content}</PageLayout>;
};

export default ComparePage;
