import { useMemo, useState } from 'react';
import { Autocomplete, TextField } from '@mui/material';
import { useDataset } from '../data/DatasetContext';
import type { Celebrity } from '../types/Celebrity';
import { createSearch } from '../utils/search';

interface CelebritySearchProps {
  label: string;
  onSelect: (person: Celebrity) => void;
  /** The person to keep showing in the box. Without one, the box clears after each choice. */
  value?: Celebrity;
  /** Someone who can't be chosen here. They are listed but greyed out. */
  unavailable?: Celebrity;
  autoFocus?: boolean;
}

const CelebritySearch = ({ label, onSelect, value, unavailable, autoFocus }: CelebritySearchProps) => {
  const dataset = useDataset();
  const [input, setInput] = useState(value?.name ?? '');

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
      disableClearable={!!value}
      options={people}
      filterOptions={(_options, { inputValue }) => search(inputValue)}
      getOptionLabel={person => person.name}
      getOptionKey={person => person.id}
      getOptionDisabled={person => person.id === unavailable?.id}
      value={value ?? null}
      onChange={(_event, person) => person && onSelect(person)}
      inputValue={input}
      onInputChange={(_event, text, reason) => setInput(reason === 'input' ? text : (value?.name ?? ''))}
      noOptionsText={`No match for “${input.trim()}”. StanScan covers ${people.length} public figures.`}
      renderInput={params => (
        <TextField {...params} autoFocus={autoFocus} label={dataset.status === 'loading' ? 'Loading people…' : label} />
      )}
    />
  );
};

export default CelebritySearch;
