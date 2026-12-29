import { Alert, Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { AppShell } from '../components/AppShell';
import { DispatchBoard } from '../components/admin/DispatchBoard';
import { MasterShipmentTable } from '../components/admin/MasterShipmentTable';
import { DEFAULT_DRIVER_ID } from '../config/firebase';
import { useAppDispatch, useAppSelector } from '../store';
import { seedShipmentsIfEmpty } from '../store/shipmentsSlice';

export function AdminPage() {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.shipments.loading);
  const error = useAppSelector((state) => state.shipments.error);
  const shipmentCount = useAppSelector((state) => state.shipments.ids.length);

  return (
    <AppShell title="DispatchFlow Console">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
            Dispatch Assignment &amp; Master Shipment Registry
          </Typography>
          <Alert severity="info" variant="outlined">
            Drag shipments between the Unassigned Pool and Active Driver Queue (
            {DEFAULT_DRIVER_ID}) or update statuses inline below — changes sync
            immediately to the Driver Workspace.
          </Alert>
        </Box>

        {loading && shipmentCount === 0 && (
          <Box>
            <LinearProgress aria-label="Loading shipments" />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Loading live shipment records...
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
          <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 700 }}>
            Master Shipment Table
          </Typography>
          <MasterShipmentTable />
        </Box>
      </Stack>
    </AppShell>
  );
}
