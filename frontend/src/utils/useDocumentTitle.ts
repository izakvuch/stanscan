import { useEffect } from 'react';

export const useDocumentTitle = (page?: string) => {
  useEffect(() => {
    document.title = page ? `${page} | StanScan.ai` : 'StanScan.ai';
  }, [page]);
};
