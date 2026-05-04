import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Box, Typography, Skeleton, useTheme } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDay(dateStr) {
  const d = new Date(dateStr + 'T00:00:00Z');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function formatRevenue(value) {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000)     return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

// ── Custom Tooltip ─────────────────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const value = payload[0]?.value ?? 0;
  return (
    <Box
      sx={{
        background: 'rgba(15,23,42,0.92)',
        border: '1px solid rgba(99,179,237,0.3)',
        borderRadius: 2,
        px: 2,
        py: 1.5,
        backdropFilter: 'blur(8px)',
      }}
    >
      <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Typography variant="subtitle2" sx={{ color: '#63b3ed', fontWeight: 700, fontSize: '1rem' }}>
        ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </Typography>
    </Box>
  );
}

// ── RevenueChart ──────────────────────────────────────────────────────────────

export default function RevenueChart({ data = [], loading = false }) {
  const theme = useTheme();

  const { chartData, avgRevenue, trend } = useMemo(() => {
    if (!data.length) return { chartData: [], avgRevenue: 0, trend: 0 };

    const mapped = data.map((d) => ({
      ...d,
      label:   formatDay(d.day),
      revenue: Number(d.revenue),
    }));

    const avg    = mapped.reduce((s, r) => s + r.revenue, 0) / mapped.length;
    const first  = mapped.slice(0, Math.ceil(mapped.length / 2)).reduce((s, r) => s + r.revenue, 0);
    const second = mapped.slice(Math.ceil(mapped.length / 2)).reduce((s, r) => s + r.revenue, 0);
    const trendPct = first > 0 ? ((second - first) / first) * 100 : 0;

    return { chartData: mapped, avgRevenue: avg, trend: trendPct };
  }, [data]);

  const TrendIcon = trend >= 0 ? TrendingUpIcon : TrendingDownIcon;
  const trendColor = trend >= 0 ? '#68d391' : '#fc8181';

  if (loading) {
    return (
      <Box>
        <Skeleton variant="rectangular" width="100%" height={280} sx={{ borderRadius: 2 }} />
      </Box>
    );
  }

  if (!data.length) {
    return (
      <Box
        sx={{
          height: 280,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.secondary',
        }}
      >
        <Typography>No revenue data available for the last 30 days.</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Stats row */}
      <Box sx={{ display: 'flex', gap: 3, mb: 3, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Avg. Daily Revenue
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#63b3ed' }}>
            {formatRevenue(avgRevenue)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Trend (second half vs first)
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <TrendIcon sx={{ fontSize: 18, color: trendColor }} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: trendColor }}>
              {trend >= 0 ? '+' : ''}{trend.toFixed(1)}%
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#63b3ed" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#63b3ed" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.06)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            interval={Math.floor(chartData.length / 6)}
          />
          <YAxis
            tickFormatter={formatRevenue}
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            width={55}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(99,179,237,0.3)', strokeWidth: 1 }} />
          <ReferenceLine
            y={avgRevenue}
            stroke="rgba(99,179,237,0.35)"
            strokeDasharray="4 4"
            label={{ value: 'avg', position: 'insideTopRight', fontSize: 10, fill: '#64748b' }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#63b3ed"
            strokeWidth={2}
            fill="url(#revenueGradient)"
            dot={false}
            activeDot={{ r: 5, fill: '#63b3ed', stroke: '#0f172a', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
}
