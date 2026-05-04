import React from 'react';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';
import Dashboard from './pages/Dashboard';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary:   { main: '#63b3ed' },
    secondary: { main: '#a78bfa' },
    background: {
      default: '#060d1a',
      paper:   'rgba(15,23,42,0.6)',
    },
    text: {
      primary:   '#e2e8f0',
      secondary: '#94a3b8',
      disabled:  '#475569',
    },
    divider: 'rgba(255,255,255,0.07)',
  },
  typography: {
    fontFamily: '"DM Sans", "Inter", system-ui, sans-serif',
    h3: { fontFamily: '"DM Serif Display", Georgia, serif' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiPaper:    { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiChip:     { styleOverrides: { root: { fontWeight: 600 } } },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: 'rgba(255,255,255,0.06)' } } },
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Dashboard />
    </ThemeProvider>
  );
}
