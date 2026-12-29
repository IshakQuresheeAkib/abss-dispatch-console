import { memo } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { MONO_FONT, MOTION } from '../../theme';
import type { DriverKpis } from '../../types/shipment';
import { formatCurrency } from '../../utils/shipmentStyles';

export interface RouteKpiCardsProps {
  kpis: DriverKpis;
}

const kpiCardEntranceSx = (delayMs: number) => ({
  p: 2.5,
  borderRadius: '12px',
  display: 'flex',
  flexDirection: 'column' as const,
  justifyContent: 'space-between',
  gap: 1.5,
  animation: `df-enter-subtle 240ms ${MOTION.easeOut} ${delayMs}ms both`,
  '@media (prefers-reduced-motion: reduce)': {
    animation: `df-fade-only 160ms ease both`,
  },
});

export const RouteKpiCards = memo(function RouteKpiCards({
  kpis,
}: RouteKpiCardsProps) {
  const completionPct =
    kpis.assignedCount > 0
      ? Math.round((kpis.completedCount / kpis.assignedCount) * 100)
      : 0;

  return (
    <Box
      component="section"
      aria-label="Route key performance indicators"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
        gap: 2,
      }}
    >
      <Paper data-testid="kpi-assigned-stops" sx={kpiCardEntranceSx(0)}>
        <Typography variant="body2" color="text.secondary">
          Assigned Stops
        </Typography>
        <Stack spacing={0.5}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: MONO_FONT,
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {kpis.assignedCount}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Stops scheduled on this route
          </Typography>
        </Stack>
      </Paper>

      <Paper data-testid="kpi-completed-deliveries" sx={kpiCardEntranceSx(40)}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline">
          <Typography variant="body2" color="text.secondary">
            Completed Deliveries
          </Typography>
          <Typography
            variant="caption"
            sx={{
              fontFamily: MONO_FONT,
              fontVariantNumeric: 'tabular-nums',
              color: 'text.disabled',
            }}
          >
            {completionPct}%
          </Typography>
        </Stack>
        <Stack spacing={1}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: MONO_FONT,
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {kpis.completedCount} / {kpis.assignedCount}
          </Typography>
          <Box
            aria-hidden="true"
            sx={{
              height: 4,
              width: '100%',
              borderRadius: '2px',
              bgcolor: 'surface.raised',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                height: '100%',
                width: '100%',
                bgcolor: 'success.main',
                borderRadius: '2px',
                transformOrigin: 'left center',
                transform: `scaleX(${completionPct / 100})`,
                transition: `transform 280ms ${MOTION.easeOut}`,
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'none',
                },
              }}
            />
          </Box>
        </Stack>
      </Paper>

      <Paper data-testid="kpi-remaining-cod" sx={kpiCardEntranceSx(80)}>
        <Typography variant="body2" color="text.secondary">
          Remaining COD Cash
        </Typography>
        <Stack spacing={0.5}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: MONO_FONT,
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
              color: kpis.remainingCod > 0 ? 'primary.main' : 'success.main',
              transition: 'color 200ms ease',
            }}
          >
            {formatCurrency(kpis.remainingCod)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Cash on delivery left to collect
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
});
