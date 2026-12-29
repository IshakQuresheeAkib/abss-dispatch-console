import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { Box, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import type { DriverKpis } from '../../types/shipment';

export interface RouteKpiCardsProps {
  kpis: DriverKpis;
}

interface KpiCardItem {
  testId: string;
  label: string;
  value: string;
  caption: string;
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
}

export function RouteKpiCards({ kpis }: RouteKpiCardsProps) {
  const items: KpiCardItem[] = [
    {
      testId: 'kpi-assigned-stops',
      label: 'Assigned Stops',
      value: String(kpis.assignedCount),
      caption: 'Active stops on today’s route',
      icon: <LocalShippingIcon fontSize="small" />,
      iconBg: 'rgba(15, 61, 110, 0.1)',
      iconColor: '#0F3D6E',
    },
    {
      testId: 'kpi-completed-deliveries',
      label: 'Completed Deliveries',
      value: `${kpis.completedCount} / ${kpis.assignedCount}`,
      caption: 'Delivered stops out of total assigned',
      icon: <CheckCircleOutlineIcon fontSize="small" />,
      iconBg: 'rgba(22, 163, 74, 0.12)',
      iconColor: '#15803D',
    },
    {
      testId: 'kpi-remaining-cod',
      label: 'Remaining COD Cash',
      value: `$${kpis.remainingCod.toFixed(2)}`,
      caption: 'Cash on delivery left to collect',
      icon: <PaymentsOutlinedIcon fontSize="small" />,
      iconBg: 'rgba(15, 118, 110, 0.12)',
      iconColor: '#0F766E',
    },
  ];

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
      {items.map((item) => (
        <Paper
          key={item.testId}
          data-testid={item.testId}
          sx={{
            p: 2.25,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ fontWeight: 700, letterSpacing: '0.04em', lineHeight: 1.3 }}
            >
              {item.label}
            </Typography>
            <Typography
              variant="h4"
              sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.2 }}
            >
              {item.value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {item.caption}
            </Typography>
          </Stack>

          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: item.iconBg,
              color: item.iconColor,
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            {item.icon}
          </Box>
        </Paper>
      ))}
    </Box>
  );
}
