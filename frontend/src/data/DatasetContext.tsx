import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Celebrity } from '../types/Celebrity';
import { loadDataset } from './dataset';

type DatasetState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; celebrities: Celebrity[] };

const DatasetContext = createContext<DatasetState>({ status: 'loading' });

export const useDataset = () => useContext(DatasetContext);

export const DatasetProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<DatasetState>({ status: 'loading' });

  const load = useCallback(() => {
    setState({ status: 'loading' });
    loadDataset().then(
      celebrities => setState({ status: 'ready', celebrities }),
      () => setState({ status: 'error', retry: load })
    );
  }, []);

  useEffect(load, [load]);

  return <DatasetContext.Provider value={state}>{children}</DatasetContext.Provider>;
};
