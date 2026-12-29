import { Alert, Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { AppShell } from '../components/AppShell';
import { DispatchBoard } from '../components/admin/DispatchBoard';
import { MasterShipmentTable } from '../components/admin/MasterShipmentTable';
import { DEFAULT_DRIVER_ID } from '../config/firebase';
import { useAppDispatch, useAppSelector } from '../store';
import { selectAdminSummary } from '../store/selectors';
import { seedShipmentsIfEmpty } from '../store/shipmentsSlice';
import { MONO_FONT } from '../theme';
import { formatCurrency } from '../utils/shipmentStyles';

export function AdminPage() {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.shipments.loading);
  const error = useAppSelector((state) => state.shipments.error);
  const summary = useAppSelector((state) =>
    selectAdminSummary(state, DEFAULT_DRIVER_ID),
  );

  return (
    <AppShell title="DispatchFlow Console">
      <Stack spacing={4}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'flex-end' }}
          spacing={2}
          sx={{
            pb: 2.5,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Box>
            <Typography variant="h5" component="h1">
              Dispatch board
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Assign incoming parcels to {DEFAULT_DRIVER_ID}, sequence the active queue, and manage priorities
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={3}
            divider={
              <Box
                sx={{
                  width: '1px',
                  height: 24,
                  bgcolor: 'divider',
                  alignSelf: 'center',
                }}
              />
            }
          >
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Unassigned
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{ fontFamily: MONO_FONT, fontVariantNumeric: 'tabular-nums' }}
              >
                {summary.unassignedCount}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                In driver queue
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{ fontFamily: MONO_FONT, fontVariantNumeric: 'tabular-nums' }}
              >
                {summary.activeQueueCount}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Manifest COD
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{
                  fontFamily: MONO_FONT,
                  fontVariantNumeric: 'tabular-nums',
                  color: 'primary.main',
                }}
              >
                {formatCurrency(summary.totalCod)}
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {loading && summary.totalCount === 0 && (
          <Box>
            <LinearProgress aria-label="Loading shipments" />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Loading shipment records
            </Typography>
          </Box>
        )}

        {error && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void dispatch(seedShipmentsIfEmpty())}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        <Box component="section" aria-label="Split dispatch board">
          <DispatchBoard />
        </Box>

        <Box component="section" aria-label="Master shipment table section">
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            sx={{ mb: 2 }}
          >
            <Typography variant="h6" component="h2">
              Master shipment table
            </Typography>
            <Typography
              variant="caption"
              sx={{ fontFamily: MONO_FONT, color: 'text.disabled' }}
            >
              {summary.totalCount} records
            </Typography>
          </Stack>
          <MasterShipmentTable />
        </Box>
      </Stack>
    </AppShell>
  );
}
