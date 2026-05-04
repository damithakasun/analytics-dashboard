import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Skeleton,
  LinearProgress,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

// ── Medal colours ─────────────────────────────────────────────────────────────
const MEDALS = ['#FFD700', '#C0C0C0', '#CD7F32', '#a78bfa', '#67e8f9'];
const RANK_LABELS = ['1st', '2nd', '3rd', '4th', '5th'];

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatRevenue(value) {
  return new Intl.NumberFormat('en-US', {
    style:    'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

// ── Product Row ───────────────────────────────────────────────────────────────
function ProductRow({ rank, name, total_revenue, maxRevenue, animDelay }) {
  const pct = maxRevenue > 0 ? (total_revenue / maxRevenue) * 100 : 0;
  const color = MEDALS[rank] || '#94a3b8';

  return (
    <Box
      sx={{
        display:       'flex',
        flexDirection: 'column',
        gap:           0.75,
        p:             2,
        borderRadius:  2,
        background:    rank === 0
          ? 'linear-gradient(135deg, rgba(255,215,0,0.06) 0%, rgba(255,215,0,0.02) 100%)'
          : 'rgba(255,255,255,0.02)',
        border: `1px solid ${rank === 0 ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.05)'}`,
        transition:    'transform 0.2s, box-shadow 0.2s',
        animation:     `fadeSlideIn 0.4s ease both`,
        animationDelay: `${animDelay}ms`,
        '@keyframes fadeSlideIn': {
          from: { opacity: 0, transform: 'translateY(12px)' },
          to:   { opacity: 1, transform: 'translateY(0)' },
        },
        '&:hover': {
          transform:  'translateY(-2px)',
          boxShadow: `0 4px 20px rgba(0,0,0,0.3)`,
        },
      }}
    >
      {/* Row top: rank badge + name + revenue */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {/* Rank badge */}
        <Box
          sx={{
            width:  36,
            height: 36,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 35%, ${color}33, ${color}11)`,
            border: `2px solid ${color}55`,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            flexShrink:     0,
          }}
        >
          {rank < 3 ? (
            <EmojiEventsIcon sx={{ fontSize: 16, color }} />
          ) : (
            <Typography sx={{ fontSize: 11, fontWeight: 700, color, lineHeight: 1 }}>
              {RANK_LABELS[rank]}
            </Typography>
          )}
        </Box>

        {/* Product name */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight:   600,
              color:        '#e2e8f0',
              overflow:     'hidden',
              textOverflow: 'ellipsis',
              whiteSpace:   'nowrap',
            }}
          >
            {name}
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            Rank #{rank + 1}
          </Typography>
        </Box>

        {/* Revenue */}
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight:  700,
            color,
            fontSize:    '0.95rem',
            flexShrink:  0,
          }}
        >
          {formatRevenue(total_revenue)}
        </Typography>
      </Box>

      {/* Progress bar */}
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{
          height:       4,
          borderRadius: 4,
          backgroundColor: 'rgba(255,255,255,0.05)',
          '& .MuiLinearProgress-bar': {
            borderRadius:  4,
            background: `linear-gradient(90deg, ${color}99, ${color})`,
          },
        }}
      />
    </Box>
  );
}

// ── TopProducts ───────────────────────────────────────────────────────────────
export default function TopProducts({ data = [], loading = false }) {
  const maxRevenue = useMemo(() => {
    return data.reduce((m, r) => Math.max(m, r.total_revenue), 0);
  }, [data]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} variant="rectangular" width="100%" height={72} sx={{ borderRadius: 2 }} />
        ))}
      </Box>
    );
  }

  if (!data.length) {
    return (
      <Box
        sx={{
          py: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.secondary',
        }}
      >
        <Typography>No product data available.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {data.map((product, i) => (
        <ProductRow
          key={product.name}
          rank={i}
          name={product.name}
          total_revenue={product.total_revenue}
          maxRevenue={maxRevenue}
          animDelay={i * 80}
        />
      ))}
    </Box>
  );
}
