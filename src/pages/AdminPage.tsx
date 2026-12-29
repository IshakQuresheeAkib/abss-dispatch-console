import { Alert, Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { AppShell } from '../components/AppShell';
import { DispatchBoard } from '../components/admin/DispatchBoard';
import { MasterShipmentTable } from '../components/admin/MasterShipmentTable';
import { DEFAULT_DRIVER_ID } from '../config/firebase';
import { useAppDispatch, useAppSelector } from '../store';
import {
  selectAllShipments,
  selectDriverShipments,
  selectUnassignedShipments,
} from '../store/selectors';
import { seedShipmentsIfEmpty } from '../store/shipmentsSlice';
import { MONO_FONT, PALETTE } from '../theme';
import { formatCurrency } from '../utils/shipmentStyles';

export function AdminPage() {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.shipments.loading);
  const error = useAppSelector((state) => state.shipments.error);
  const allShipments = useAppSelector(selectAllShipments);
  const unassignedCount = useAppSelector(selectUnassignedShipments).length;
  const activeQueueCount = useAppSelector((state) =>
    selectDriverShipments(state, DEFAULT_DRIVER_ID),
  ).length;
  const totalCod = allShipments.reduce((sum, item) => sum + item.codTotal, 0);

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
            borderBottom: `1px solid ${PALETTE.hairline}`,
          }}
        >
          <Box>
            <Typography variant="h5" component="h1" sx={{ color: PALETTE.inkPrimary }}>
              Dispatch board
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Assign incoming parcels to {DEFAULT_DRIVER_ID} and manage shipment priorities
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
                  bgcolor: PALETTE.hairline,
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
                {unassignedCount}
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
                {activeQueueCount}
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
                  color: PALETTE.accent,
                }}
              >
                {formatCurrency(totalCod)}
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {loading && allShipments.length === 0 && (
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
            <Typography variant="h6" component="h2" sx={{ color: PALETTE.inkPrimary }}>
              Master shipment table
            </Typography>
            <Typography
              variant="caption"
              sx={{ fontFamily: MONO_FONT, color: PALETTE.inkMuted }}
            >
              {allShipments.length} records
            </Typography>
          </Stack>
          <MasterShipmentTable />
        </Box>
      </Stack>
    </AppShell>
  );
}
