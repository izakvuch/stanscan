import { useMemo, useState } from 'react';
import { Autocomplete, TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDataset } from '../data/DatasetContext';
import { createSearch } from '../utils/search';

const CelebritySearch = () => {
  const navigate = useNavigate();
  const dataset = useDataset();
  const [input, setInput] = useState('');

  const people = useMemo(
    () => (dataset.status === 'ready' ? [...dataset.celebrities].sort((a, b) => a.name.localeCompare(b.name)) : []),
    [dataset]
  );
  const search = useMemo(() => createSearch(people), [people]);

  return (
    <Autocomplete
      fullWidth
      autoHighlight
      blurOnSelect
      disabled={dataset.status !== 'ready'}
      options={people}
      filterOptions={(_options, { inputValue }) => search(inputValue)}
      getOptionLabel={person => person.name}
      getOptionKey={person => person.id}
      // Nothing stays selected: choosing someone navigates and clears the box.
      value={null}
      onChange={(_event, person) => person && navigate(`/analysis/${person.id}`)}
      inputValue={input}
      onInputChange={(_event, value, reason) => setInput(reason === 'input' ? value : '')}
      noOptionsText={`No match for “${input.trim()}”. StanScan covers ${people.length} public figures.`}
      renderInput={params => (
        <TextField {...params} label={dataset.status === 'loading' ? 'Loading people…' : 'Search a public figure'} />
      )}
    />
  );
};

export default CelebritySearch;
