import { Box, Paper, Stack, Typography } from '@mui/material';
import { MONO_FONT, PALETTE } from '../../theme';
import type { DriverKpis } from '../../types/shipment';
import { formatCurrency } from '../../utils/shipmentStyles';

export interface RouteKpiCardsProps {
  kpis: DriverKpis;
}

export function RouteKpiCards({ kpis }: RouteKpiCardsProps) {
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
      <Paper
        data-testid="kpi-assigned-stops"
        sx={{
          p: 2.5,
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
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
              color: PALETTE.inkPrimary,
            }}
          >
            {kpis.assignedCount}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Stops scheduled on this route
          </Typography>
        </Stack>
      </Paper>

      <Paper
        data-testid="kpi-completed-deliveries"
        sx={{
          p: 2.5,
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="baseline">
          <Typography variant="body2" color="text.secondary">
            Completed Deliveries
          </Typography>
          <Typography
            variant="caption"
            sx={{
              fontFamily: MONO_FONT,
              fontVariantNumeric: 'tabular-nums',
              color: PALETTE.inkMuted,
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
              color: PALETTE.inkPrimary,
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
              bgcolor: PALETTE.raised,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                height: '100%',
                width: `${completionPct}%`,
                bgcolor: PALETTE.delivered,
                borderRadius: '2px',
                transition: 'width 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </Box>
        </Stack>
      </Paper>

      <Paper
        data-testid="kpi-remaining-cod"
        sx={{
          p: 2.5,
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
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
              color: kpis.remainingCod > 0 ? PALETTE.accent : PALETTE.delivered,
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
}
