import { useCallback, useMemo, useState } from 'react';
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
import {
  selectDriverKpis,
  selectDriverShipments,
  selectShipmentById,
} from '../store/selectors';
import {
  reorderDriverRoute,
  seedShipmentsIfEmpty,
  updateShipmentStatus,
} from '../store/shipmentsSlice';
import { MONO_FONT } from '../theme';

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

  const [failureShipmentId, setFailureShipmentId] = useState<string | null>(null);
  const failureShipment = useAppSelector((state) =>
    selectShipmentById(state, failureShipmentId),
  );

  const shipmentIds = useMemo(
    () => shipments.map((shipment) => shipment.id),
    [shipments],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const firstPendingIndex = useMemo(
    () =>
      shipments.findIndex(
        (shipment) =>
          shipment.status !== 'Delivered' && shipment.status !== 'Failed',
      ),
    [shipments],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) {
        return;
      }

      const oldIndex = shipmentIds.indexOf(String(active.id));
      const newIndex = shipmentIds.indexOf(String(over.id));

      if (oldIndex === -1 || newIndex === -1) {
        return;
      }

      dispatch(
        reorderDriverRoute({
          driverId,
          orderedIds: arrayMove(shipmentIds, oldIndex, newIndex),
        }),
      );
    },
    [dispatch, driverId, shipmentIds],
  );

  const handleMove = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (
        toIndex < 0 ||
        toIndex >= shipmentIds.length ||
        fromIndex === toIndex
      ) {
        return;
      }

      dispatch(
        reorderDriverRoute({
          driverId,
          orderedIds: arrayMove(shipmentIds, fromIndex, toIndex),
        }),
      );
    },
    [dispatch, driverId, shipmentIds],
  );

  const handleDeliver = useCallback(
    (shipmentId: string) => {
      dispatch(updateShipmentStatus({ shipmentId, status: 'Delivered' }));
    },
    [dispatch],
  );

  const handleOpenFailureDialog = useCallback((shipmentId: string) => {
    setFailureShipmentId(shipmentId);
  }, []);

  const handleFailureSubmit = useCallback(
    (shipmentId: string, note: string) => {
      dispatch(
        updateShipmentStatus({
          shipmentId,
          status: 'Failed',
          driverNote: note,
        }),
      );
      setFailureShipmentId(null);
    },
    [dispatch],
  );

  return (
    <AppShell title="Driver Route Workspace">
      <Stack spacing={4}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
          spacing={1.5}
          sx={{ pb: 2.5, borderBottom: 1, borderColor: 'divider' }}
        >
          <Box>
            <Typography variant="h5" component="h1">
              Active delivery route
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Reorder stops by drag or arrows, inspect parcel contents, and log outcomes
            </Typography>
          </Box>
          <Typography
            variant="caption"
            sx={{ fontFamily: MONO_FONT, color: 'text.secondary' }}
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
            <Typography variant="h6" component="h2">
              Route sequence
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontFamily: MONO_FONT,
                fontVariantNumeric: 'tabular-nums',
                color: 'text.disabled',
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
                sx={{ fontSize: 32, color: 'text.disabled', mb: 1 }}
              />
              <Typography variant="subtitle1" sx={{ color: 'text.primary' }} gutterBottom>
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
                items={shipmentIds}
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
                      onOpenFailureDialog={handleOpenFailureDialog}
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
        open={failureShipment !== null}
        onClose={() => setFailureShipmentId(null)}
        onSubmit={handleFailureSubmit}
      />
    </AppShell>
  );
}
