import { useState } from 'react';
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import {
  Box,
  Card,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { DEFAULT_DRIVER_ID } from '../../config/firebase';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  selectAllShipments,
  selectDriverShipments,
  selectUnassignedShipments,
} from '../../store/selectors';
import {
  assignShipmentToDriver,
  unassignShipment,
} from '../../store/shipmentsSlice';
import { EASING_CURVE, MONO_FONT, PALETTE } from '../../theme';
import type { Shipment } from '../../types/shipment';
import {
  formatCurrency,
  getPriorityTone,
  getStatusTone,
} from '../../utils/shipmentStyles';

const UNASSIGNED_CONTAINER_ID = 'unassigned-pool';
const DRIVER_CONTAINER_ID = 'driver-queue';

interface DispatchCardContentProps {
  shipment: Shipment;
  variant: 'unassigned' | 'driver';
  isDragging?: boolean;
  onQuickAction?: () => void;
  dragHandleProps?: Record<string, unknown>;
}

function DispatchCardContent({
  shipment,
  variant,
  isDragging = false,
  onQuickAction,
  dragHandleProps,
}: DispatchCardContentProps) {
  const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;
  const priorityTone = getPriorityTone(shipment.priority);
  const statusTone = getStatusTone(shipment.status);

  return (
    <Card
      sx={{
        p: 1.5,
        borderRadius: '8px',
        bgcolor: PALETTE.surface,
        opacity: isDragging ? 0.4 : 1,
        borderColor: PALETTE.hairline,
        transition: `border-color 150ms ${EASING_CURVE}, background-color 150ms ${EASING_CURVE}`,
        '&:hover': {
          borderColor: PALETTE.hairlineStrong,
          bgcolor: '#FCFBF9',
        },
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center">
        <Box
          aria-label={`Drag ${shipment.trackingId}`}
          {...dragHandleProps}
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: PALETTE.inkMuted,
            cursor: 'grab',
            flexShrink: 0,
            '&:active': { cursor: 'grabbing' },
          }}
        >
          <DragIndicatorIcon sx={{ fontSize: 18 }} />
        </Box>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 500,
                fontFamily: MONO_FONT,
                color: PALETTE.accent,
                flexShrink: 0,
              }}
            >
              {shipment.trackingId}
            </Typography>
            <Typography variant="body2" noWrap sx={{ fontWeight: 500, color: PALETTE.inkPrimary }}>
              {shipment.recipientName}
            </Typography>
          </Stack>

          <Tooltip title={fullAddress} arrow placement="top-start">
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {shipment.streetAddress}
            </Typography>
          </Tooltip>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
          <Typography
            variant="caption"
            sx={{
              fontFamily: MONO_FONT,
              fontVariantNumeric: 'tabular-nums',
              color: PALETTE.inkSecondary,
              display: { xs: 'none', sm: 'block' },
            }}
          >
            {formatCurrency(shipment.codTotal)}
          </Typography>

          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              px: 0.875,
              py: 0.25,
              borderRadius: '4px',
              bgcolor: priorityTone.bg,
              border: `1px solid ${priorityTone.border}`,
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                bgcolor: priorityTone.dot,
              }}
            />
            <Typography
              variant="caption"
              sx={{ fontSize: '0.7rem', color: priorityTone.text, fontWeight: 500 }}
            >
              {shipment.priority}
            </Typography>
          </Box>

          {variant === 'driver' && (
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                px: 0.875,
                py: 0.25,
                borderRadius: '4px',
                bgcolor: statusTone.bg,
                border: `1px solid ${statusTone.border}`,
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  bgcolor: statusTone.dot,
                }}
              />
              <Typography
                variant="caption"
                sx={{ fontSize: '0.7rem', color: statusTone.text, fontWeight: 500 }}
              >
                {shipment.status}
              </Typography>
            </Box>
          )}

          {onQuickAction && (
            <Tooltip
              title={
                variant === 'unassigned'
                  ? `Assign ${shipment.trackingId} to driver`
                  : `Unassign ${shipment.trackingId}`
              }
            >
              <IconButton
                size="small"
                aria-label={
                  variant === 'unassigned'
                    ? `Assign ${shipment.trackingId} to driver`
                    : `Unassign ${shipment.trackingId}`
                }
                onClick={onQuickAction}
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '6px',
                  color: variant === 'unassigned' ? PALETTE.inkPrimary : PALETTE.inkSecondary,
                  border: `1px solid ${PALETTE.hairline}`,
                  '&:hover': {
                    bgcolor: PALETTE.raised,
                    borderColor: PALETTE.hairlineStrong,
                  },
                }}
              >
                {variant === 'unassigned' ? (
                  <ArrowForwardIcon sx={{ fontSize: 16 }} />
                ) : (
                  <ArrowBackIcon sx={{ fontSize: 16 }} />
                )}
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </Stack>
    </Card>
  );
}

interface DraggableDispatchCardProps {
  shipment: Shipment;
  variant: 'unassigned' | 'driver';
  onQuickAction: () => void;
}

function DraggableDispatchCard({
  shipment,
  variant,
  onQuickAction,
}: DraggableDispatchCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: shipment.id,
    data: {
      source: variant === 'unassigned' ? UNASSIGNED_CONTAINER_ID : DRIVER_CONTAINER_ID,
    },
  });

  return (
    <Box ref={setNodeRef}>
      <DispatchCardContent
        shipment={shipment}
        variant={variant}
        isDragging={isDragging}
        onQuickAction={onQuickAction}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </Box>
  );
}

interface DroppableColumnProps {
  id: string;
  testId: string;
  title: string;
  count: number;
  dotColor: string;
  emptyText: string;
  children: React.ReactNode;
}

function DroppableColumn({
  id,
  testId,
  title,
  count,
  dotColor,
  emptyText,
  children,
}: DroppableColumnProps) {
  const { setNodeRef, isOver, active } = useDroppable({ id });
  const isValidDropTarget = isOver && active?.data.current?.source !== id;

  return (
    <Paper
      ref={setNodeRef}
      data-testid={testId}
      sx={{
        p: 2,
        borderRadius: '12px',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: isValidDropTarget ? PALETTE.accentSoft : PALETTE.surface,
        border: isValidDropTarget
          ? `1.5px dashed ${PALETTE.accent}`
          : `1px solid ${PALETTE.hairline}`,
        transition: `background-color 150ms ${EASING_CURVE}, border-color 150ms ${EASING_CURVE}`,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ mb: 1.5, pb: 1.25, borderBottom: `1px solid ${PALETTE.hairline}` }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            aria-hidden="true"
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: dotColor,
              flexShrink: 0,
            }}
          />
          <Typography variant="subtitle1" noWrap sx={{ color: PALETTE.inkPrimary }}>
            {title}
          </Typography>
        </Stack>

        <Typography
          variant="caption"
          sx={{
            fontFamily: MONO_FONT,
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 500,
            color: PALETTE.inkSecondary,
            px: 1,
            py: 0.25,
            borderRadius: '4px',
            bgcolor: PALETTE.raised,
          }}
        >
          {count}
        </Typography>
      </Stack>

      <Box
        sx={{
          maxHeight: 344,
          overflowY: 'auto',
          pr: 0.5,
          minHeight: 120,
        }}
      >
        {count === 0 ? (
          <Box
            sx={{
              height: 112,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              border: `1px dashed ${PALETTE.hairlineStrong}`,
              color: 'text.secondary',
              px: 2,
              textAlign: 'center',
            }}
          >
            <Typography variant="body2">{emptyText}</Typography>
          </Box>
        ) : (
          <Stack spacing={1}>{children}</Stack>
        )}
      </Box>
    </Paper>
  );
}

export function DispatchBoard() {
  const dispatch = useAppDispatch();
  const allShipments = useAppSelector(selectAllShipments);
  const unassignedShipments = useAppSelector(selectUnassignedShipments);
  const driverShipments = useAppSelector((state) =>
    selectDriverShipments(state, DEFAULT_DRIVER_ID),
  );
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor),
  );

  const activeShipment =
    activeId !== null
      ? allShipments.find((item) => item.id === activeId) ?? null
      : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) {
      return;
    }

    const shipmentId = String(active.id);
    const sourceContainer = active.data.current?.source as string | undefined;
    const targetContainer = String(over.id);

    if (
      sourceContainer === UNASSIGNED_CONTAINER_ID &&
      targetContainer === DRIVER_CONTAINER_ID
    ) {
      dispatch(
        assignShipmentToDriver({ shipmentId, driverId: DEFAULT_DRIVER_ID }),
      );
    } else if (
      sourceContainer === DRIVER_CONTAINER_ID &&
      targetContainer === UNASSIGNED_CONTAINER_ID
    ) {
      dispatch(unassignShipment(shipmentId));
    }
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2.5,
        }}
      >
        <DroppableColumn
          id={UNASSIGNED_CONTAINER_ID}
          testId="unassigned-pool-column"
          title="Unassigned Shipments Pool"
          count={unassignedShipments.length}
          dotColor={PALETTE.inkMuted}
          emptyText="All shipments are currently assigned"
        >
          {unassignedShipments.map((shipment) => (
            <DraggableDispatchCard
              key={shipment.id}
              shipment={shipment}
              variant="unassigned"
              onQuickAction={() =>
                dispatch(
                  assignShipmentToDriver({
                    shipmentId: shipment.id,
                    driverId: DEFAULT_DRIVER_ID,
                  }),
                )
              }
            />
          ))}
        </DroppableColumn>

        <DroppableColumn
          id={DRIVER_CONTAINER_ID}
          testId="driver-queue-column"
          title={`Active Driver Queue (${DEFAULT_DRIVER_ID})`}
          count={driverShipments.length}
          dotColor={PALETTE.accent}
          emptyText="Drag shipments here or click assign to build the driver route"
        >
          {driverShipments.map((shipment) => (
            <DraggableDispatchCard
              key={shipment.id}
              shipment={shipment}
              variant="driver"
              onQuickAction={() => dispatch(unassignShipment(shipment.id))}
            />
          ))}
        </DroppableColumn>
      </Box>

      <DragOverlay>
        {activeShipment ? (
          <DispatchCardContent
            shipment={activeShipment}
            variant={activeShipment.assignedDriverId ? 'driver' : 'unassigned'}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
