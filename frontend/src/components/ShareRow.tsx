import { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { SITE_URL, type Page } from '../pages';

/** Copies the page's public address, whatever address it was opened at, and links to its preview image. */
const ShareRow = ({ page }: { page: Page }) => {
  const url = SITE_URL + page.path;
  // Keeps the link with the outcome, so the message goes away when the page changes.
  const [attempt, setAttempt] = useState<{ url: string; copied: boolean }>();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setAttempt({ url, copied: true });
    } catch {
      setAttempt({ url, copied: false });
    }
  };

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
      <Button variant="outlined" size="small" onClick={copy}>
        Copy link
      </Button>
      <Button variant="outlined" size="small" href={page.card} target="_blank" rel="noopener">
        Open share card
      </Button>
      <Typography component="span" aria-live="polite" variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
        {attempt?.url === url && (attempt.copied ? 'Link copied' : `Copy this link: ${url}`)}
      </Typography>
    </Box>
  );
};

export default ShareRow;
