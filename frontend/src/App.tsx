import { CssBaseline, ThemeProvider } from '@mui/material';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DatasetProvider } from './data/DatasetContext';
import AnalysisPage from './pages/AnalysisPage';
import ComparePage from './pages/ComparePage';
import LandingPage from './pages/LandingPage';
import { theme } from './theme';

const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <DatasetProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/analysis" element={<Navigate to="/" replace />} />
          <Route path="/analysis/:id" element={<AnalysisPage />} />
          <Route path="/compare/:first?/:second?" element={<ComparePage />} />
          <Route path="*" element={<AnalysisPage />} />
        </Routes>
      </BrowserRouter>
    </DatasetProvider>
  </ThemeProvider>
);

export default App;
