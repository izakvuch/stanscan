import type { ReactNode } from 'react';
import { Box, Container, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

/** The header, with `search` beside the logo, and the main column. */
const PageLayout = ({ search, children }: { search?: ReactNode; children: ReactNode }) => (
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
        <Box component="span" sx={{ display: { xs: search ? 'none' : 'inline', sm: 'inline' } }}>
          StanScan.ai
        </Box>
      </Link>
      {search && <Box sx={{ width: '100%', maxWidth: 420 }}>{search}</Box>}
    </Box>
    <Box component="main" sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
      {children}
    </Box>
  </Container>
);

export default PageLayout;
