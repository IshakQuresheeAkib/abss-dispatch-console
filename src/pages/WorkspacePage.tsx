import { useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { AppShell } from '../components/AppShell';
import { FailureNoteDialog } from '../components/driver/FailureNoteDialog';
import { RouteKpiCards } from '../components/driver/RouteKpiCards';
import { SortableStopCard } from '../components/driver/SortableStopCard';
import { DEFAULT_DRIVER_ID } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useAppDispatch, useAppSelector } from '../store';
import { selectDriverKpis, selectDriverShipments } from '../store/selectors';
import {
  reorderDriverRoute,
  seedShipmentsIfEmpty,
  updateShipmentStatus,
} from '../store/shipmentsSlice';
import type { Shipment } from '../types/shipment';

export function WorkspacePage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const driverId = user?.email?.toLowerCase() || DEFAULT_DRIVER_ID;

  const shipments = useAppSelector((state) =>
    selectDriverShipments(state, driverId),
  );
  const kpis = useAppSelector((state) => selectDriverKpis(state, driverId));
  const loading = useAppSelector((state) => state.shipments.loading);
  const error = useAppSelector((state) => state.shipments.error);
  const totalShipmentCount = useAppSelector((state) => state.shipments.ids.length);

  const [failureShipment, setFailureShipment] = useState<Shipment | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    const ids = shipments.map((s) => s.id);
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const orderedIds = arrayMove(ids, oldIndex, newIndex);
    dispatch(reorderDriverRoute({ driverId, orderedIds }));
  };

  const handleMove = (fromIndex: number, toIndex: number) => {
    if (
      toIndex < 0 ||
      toIndex >= shipments.length ||
      fromIndex === toIndex
    ) {
      return;
    }

    const orderedIds = arrayMove(
      shipments.map((s) => s.id),
      fromIndex,
      toIndex,
    );
    dispatch(reorderDriverRoute({ driverId, orderedIds }));
  };

  const handleDeliver = (shipmentId: string) => {
    dispatch(updateShipmentStatus({ shipmentId, status: 'Delivered' }));
  };

  const handleFailureSubmit = (shipmentId: string, note: string) => {
    dispatch(
      updateShipmentStatus({
        shipmentId,
        status: 'Failed',
        driverNote: note,
      }),
    );
    setFailureShipment(null);
  };

  return (
    <AppShell title="Driver Route Workspace">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
            Active Delivery Route
          </Typography>
          <Alert severity="info" variant="outlined">
            Drag stops or use the up/down arrows to optimize your delivery
            sequence, inspect parcel manifests, and record delivery outcomes in
            real time.
          </Alert>
        </Box>

        {loading && totalShipmentCount === 0 && (
          <Box>
            <LinearProgress aria-label="Loading assigned stops" />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Loading assigned route stops...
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

        <RouteKpiCards kpis={kpis} />

        <Box component="section" aria-label="Assigned delivery stops">
          <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 700 }}>
            Delivery Stops ({shipments.length})
          </Typography>

          {shipments.length === 0 ? (
            <Paper
              sx={{
                p: 4,
                textAlign: 'center',
                color: 'text.secondary',
              }}
            >
              <RouteOutlinedIcon
                sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }}
              />
              <Typography variant="body1" sx={{ fontWeight: 600 }} gutterBottom>
                No Assigned Stops
              </Typography>
              <Typography variant="body2" color="text.secondary">
                No stops assigned yet. Ask a Dispatch Manager to assign
                shipments from /admin.
              </Typography>
            </Paper>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={shipments.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <Stack spacing={1.5}>
                  {shipments.map((shipment, index) => (
                    <SortableStopCard
                      key={shipment.id}
                      shipment={shipment}
                      index={index}
                      totalCount={shipments.length}
                      onMove={handleMove}
                      onDeliver={handleDeliver}
                      onOpenFailureDialog={(target) => setFailureShipment(target)}
                    />
                  ))}
                </Stack>
              </SortableContext>
            </DndContext>
          )}
        </Box>
      </Stack>

      <FailureNoteDialog
        shipment={failureShipment}
        open={Boolean(failureShipment)}
        onClose={() => setFailureShipment(null)}
        onSubmit={handleFailureSubmit}
      />
    </AppShell>
  );
}
