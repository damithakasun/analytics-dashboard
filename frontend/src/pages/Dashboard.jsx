import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Alert,
  AlertTitle,
  Chip,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SpeedIcon from '@mui/icons-material/Speed';
import StorageIcon from '@mui/icons-material/Storage';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';

import RevenueChart from '../components/RevenueChart';
import TopProducts  from '../components/TopProducts';
import { fetchAnalytics } from '../services/api';

// ── SectionCard ───────────────────────────────────────────────────────────────
function SectionCard({ icon: Icon, title, subtitle, children, action }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        background:  'rgba(15,23,42,0.6)',
        border:      '1px solid rgba(255,255,255,0.07)',
        borderRadius: 3,
        backdropFilter: 'blur(12px)',
        transition: 'border-color 0.2s',
        '&:hover': { borderColor: 'rgba(99,179,237,0.25)' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width:       40,
              height:      40,
              borderRadius: 2,
              background:  'rgba(99,179,237,0.12)',
              display:     'flex',
              alignItems:  'center',
              justifyContent: 'center',
            }}
          >
            <Icon sx={{ fontSize: 20, color: '#63b3ed' }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#e2e8f0', lineHeight: 1.2 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
        {action}
      </Box>
      <Divider sx={{ mb: 2.5, borderColor: 'rgba(255,255,255,0.06)' }} />
      {children}
    </Paper>
  );
}

// ── StatBadge ─────────────────────────────────────────────────────────────────
function StatBadge({ label, value, color = '#63b3ed' }) {
  return (
    <Box
      sx={{
        px: 2,
        py: 1.5,
        borderRadius: 2,
        background: `${color}12`,
        border: `1px solid ${color}30`,
        textAlign: 'center',
        minWidth: 100,
      }}
    >
      <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="subtitle2" sx={{ color, fontWeight: 700 }}>
        {value}
      </Typography>
    </Box>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [state, setState] = useState({
    data:        null,
    loading:     true,
    error:       null,
    lastFetched: null,
    queryTimeMs: null,
  });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const t0 = Date.now();
    try {
      const data = await fetchAnalytics();
      setState({
        data,
        loading:     false,
        error:       null,
        lastFetched: new Date(),
        queryTimeMs: Date.now() - t0,
      });
    } catch (err) {
      setState((s) => ({
        ...s,
        loading: false,
        error:   err.message || 'Failed to fetch analytics data.',
      }));
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const { data, loading, error, lastFetched, queryTimeMs } = state;

  const totalRevenue = data?.dailyRevenue?.reduce((s, r) => s + r.revenue, 0) ?? 0;
  const daysCount    = data?.dailyRevenue?.length ?? 0;

  return (
    <Box
      sx={{
        minHeight:  '100vh',
        background: 'linear-gradient(135deg, #060d1a 0%, #0d1f3c 50%, #091424 100%)',
        py:         4,
        px:         { xs: 2, md: 3 },
      }}
    >
      <Container maxWidth="xl">

        {/* ── Header ── */}
        <Box
          sx={{
            display:        'flex',
            alignItems:     'flex-start',
            justifyContent: 'space-between',
            flexWrap:       'wrap',
            gap:            2,
            mb:             4,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
              <Box
                sx={{
                  width:        10,
                  height:       10,
                  borderRadius: '50%',
                  background:   '#63b3ed',
                  boxShadow:    '0 0 10px #63b3ed',
                  animation:    'pulse 2s infinite',
                  '@keyframes pulse': {
                    '0%,100%': { opacity: 1 },
                    '50%':     { opacity: 0.4 },
                  },
                }}
              />
              <Typography
                variant="overline"
                sx={{ color: '#63b3ed', letterSpacing: 3, fontSize: '0.7rem' }}
              >
                LIVE DATA
              </Typography>
            </Box>

            <Typography
              variant="h3"
              sx={{
                fontWeight:     800,
                color:          '#f1f5f9',
                letterSpacing:  '-0.02em',
                lineHeight:     1,
                mb:             0.5,
                fontFamily:     '"DM Serif Display", Georgia, serif',
              }}
            >
              Analytics Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Transaction analytics · Last 30 days performance
            </Typography>
          </Box>

          {/* Controls + meta */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            {lastFetched && (
              <Typography variant="caption" color="text.secondary">
                Updated {lastFetched.toLocaleTimeString()}
              </Typography>
            )}
            {queryTimeMs != null && (
              <Chip
                icon={<SpeedIcon />}
                label={`${queryTimeMs}ms`}
                size="small"
                sx={{
                  background: queryTimeMs < 500 ? 'rgba(72,199,142,0.15)' : 'rgba(252,129,74,0.15)',
                  color:      queryTimeMs < 500 ? '#48c78e' : '#fc814a',
                  border:     `1px solid ${queryTimeMs < 500 ? '#48c78e44' : '#fc814a44'}`,
                }}
              />
            )}
            <Tooltip title="Refresh data">
              <IconButton
                onClick={load}
                disabled={loading}
                size="small"
                sx={{
                  color:        '#63b3ed',
                  border:       '1px solid rgba(99,179,237,0.25)',
                  borderRadius: 2,
                  '&:hover':    { background: 'rgba(99,179,237,0.1)' },
                }}
              >
                <RefreshIcon
                  fontSize="small"
                  sx={{
                    animation: loading ? 'spin 1s linear infinite' : 'none',
                    '@keyframes spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
                  }}
                />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* ── Error ── */}
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 3, background: 'rgba(252,129,74,0.1)', border: '1px solid rgba(252,129,74,0.3)', borderRadius: 2 }}
            onClose={() => setState((s) => ({ ...s, error: null }))}
          >
            <AlertTitle>Failed to load analytics</AlertTitle>
            {error}. Make sure the backend is running on port 3000.
          </Alert>
        )}

        {/* ── Summary stat chips ── */}
        {(data || loading) && (
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <StatBadge
              label="Total Revenue (30d)"
              value={loading ? '…' : `$${(totalRevenue / 1000).toFixed(1)}K`}
              color="#63b3ed"
            />
            <StatBadge
              label="Days Tracked"
              value={loading ? '…' : daysCount}
              color="#a78bfa"
            />
            <StatBadge
              label="Top Products"
              value={loading ? '…' : data?.topProducts?.length ?? 0}
              color="#68d391"
            />
            {data?.meta?.queryTimeMs && (
              <StatBadge
                label="DB Query"
                value={`${data.meta.queryTimeMs}ms`}
                color={data.meta.queryTimeMs < 500 ? '#68d391' : '#fc8181'}
              />
            )}
          </Box>
        )}

        {/* ── Main grid ── */}
        <Grid container spacing={3}>

          {/* Revenue Chart */}
          <Grid item xs={12} lg={8}>
            <SectionCard
              icon={CalendarMonthIcon}
              title="Daily Revenue"
              subtitle="Last 30 days · area chart"
            >
              <RevenueChart data={data?.dailyRevenue} loading={loading} />
            </SectionCard>
          </Grid>

          {/* Top Products */}
          <Grid item xs={12} lg={4}>
            <SectionCard
              icon={LeaderboardIcon}
              title="Top 5 Products"
              subtitle="All-time · by total revenue"
            >
              <TopProducts data={data?.topProducts} loading={loading} />
            </SectionCard>
          </Grid>

        </Grid>

        {/* ── Footer ── */}
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="caption" color="text.disabled">
            <StorageIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: 'middle' }} />
            Powered by MySQL · Express · React · Recharts
          </Typography>
        </Box>

      </Container>
    </Box>
  );
}
