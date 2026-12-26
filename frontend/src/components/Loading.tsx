import { Box, CircularProgress, Typography } from '@mui/material';

const Loading = ({ text }: { text: string }) => (
  <Box role="status" sx={{ py: 12, textAlign: 'center' }}>
    <CircularProgress aria-hidden />
    <Typography sx={{ mt: 2 }}>{text}</Typography>
  </Box>
);

export default Loading;
