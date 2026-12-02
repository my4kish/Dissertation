import '@fontsource-variable/manrope';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './styles.scss';

const theme = createTheme({
  palette: {
    primary: { main: '#185c4e', dark: '#12483d' },
    background: { default: '#f6f7f3', paper: '#fff' },
    text: { primary: '#1e2f29', secondary: '#54655e' },
  },
  typography: {
    fontFamily: '"Manrope Variable", "Segoe UI", sans-serif',
    button: { textTransform: 'none', fontWeight: 750 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true, disableRipple: true } },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
