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
import { MONO_FONT, PALETTE } from '../theme';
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

  const firstPendingIndex = shipments.findIndex(
    (s) => s.status !== 'Delivered' && s.status !== 'Failed',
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
      <Stack spacing={4}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
          spacing={1.5}
          sx={{ pb: 2.5, borderBottom: `1px solid ${PALETTE.hairline}` }}
        >
          <Box>
            <Typography variant="h5" component="h1" sx={{ color: PALETTE.inkPrimary }}>
              Active delivery route
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Reorder stops by drag or arrows, inspect parcel contents, and log outcomes
            </Typography>
          </Box>
          <Typography
            variant="caption"
            sx={{ fontFamily: MONO_FONT, color: PALETTE.inkSecondary }}
          >
            {driverId}
          </Typography>
        </Stack>

        {loading && totalShipmentCount === 0 && (
          <Box>
            <LinearProgress aria-label="Loading assigned stops" />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Loading assigned route stops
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
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            sx={{ mb: 2 }}
          >
            <Typography variant="h6" component="h2" sx={{ color: PALETTE.inkPrimary }}>
              Route sequence
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontFamily: MONO_FONT,
                fontVariantNumeric: 'tabular-nums',
                color: PALETTE.inkMuted,
              }}
            >
              {shipments.length} {shipments.length === 1 ? 'stop' : 'stops'}
            </Typography>
          </Stack>

          {!loading && shipments.length === 0 ? (
            <Paper
              sx={{
                p: 5,
                textAlign: 'center',
                color: 'text.secondary',
                borderRadius: '12px',
              }}
            >
              <RouteOutlinedIcon
                sx={{ fontSize: 32, color: PALETTE.inkMuted, mb: 1 }}
              />
              <Typography variant="subtitle1" sx={{ color: PALETTE.inkPrimary }} gutterBottom>
                No stops assigned yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Shipments assigned from the dispatch console appear here immediately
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
                <Stack spacing={0}>
                  {shipments.map((shipment, index) => (
                    <SortableStopCard
                      key={shipment.id}
                      shipment={shipment}
                      index={index}
                      totalCount={shipments.length}
                      isNextStop={index === firstPendingIndex}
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
