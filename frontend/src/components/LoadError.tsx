import { Alert, Button } from '@mui/material';

const LoadError = ({ onRetry }: { onRetry: () => void }) => (
  <Alert
    severity="error"
    action={
      <Button color="inherit" onClick={onRetry}>
        Try again
      </Button>
    }
    sx={{ width: '100%', alignItems: 'center', textAlign: 'left', '& .MuiAlert-action': { py: 0, alignItems: 'center', whiteSpace: 'nowrap' } }}
  >
    Couldn’t load the celebrity data.
  </Alert>
);

export default LoadError;
