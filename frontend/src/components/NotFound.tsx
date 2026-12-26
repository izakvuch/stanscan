import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

interface NotFoundProps {
  title: string;
  text: string;
  /** Where the button goes, and what it says. */
  to: string;
  action: string;
}

const NotFound = ({ title, text, to, action }: NotFoundProps) => (
  <Box sx={{ py: { xs: 6, md: 10 }, textAlign: 'center' }}>
    <Typography variant="h1" sx={{ fontSize: '2rem', mb: 1 }}>
      {title}
    </Typography>
    <Typography sx={{ color: 'text.secondary', mb: 3 }}>{text}</Typography>
    <Button component={RouterLink} to={to} variant="contained">
      {action}
    </Button>
  </Box>
);

export default NotFound;
