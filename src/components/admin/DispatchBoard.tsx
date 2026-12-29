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
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import {
  Box,
  Card,
  Chip,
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
import type { Shipment, ShipmentPriority, ShipmentStatus } from '../../types/shipment';

const UNASSIGNED_CONTAINER_ID = 'unassigned-pool';
const DRIVER_CONTAINER_ID = 'driver-queue';

function getPriorityColor(priority: ShipmentPriority): 'error' | 'warning' | 'default' {
  switch (priority) {
    case 'Express':
      return 'error';
    case 'Fragile':
      return 'warning';
    default:
      return 'default';
  }
}

function getStatusColor(
  status: ShipmentStatus,
): 'default' | 'info' | 'success' | 'error' {
  switch (status) {
    case 'Out for Delivery':
      return 'info';
    case 'Delivered':
      return 'success';
    case 'Failed':
      return 'error';
    default:
      return 'default';
  }
}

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

  return (
    <Card
      sx={{
        p: 1.25,
        bgcolor: '#FFFFFF',
        opacity: isDragging ? 0.45 : 1,
        boxShadow: isDragging ? 'none' : '0 1px 2px rgba(15, 23, 42, 0.04)',
        transition: 'border-color 150ms ease, box-shadow 150ms ease',
        '&:hover': {
          borderColor: 'rgba(15, 61, 110, 0.35)',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
        },
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center">
        <Box
          {...dragHandleProps}
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: 'text.disabled',
            cursor: 'grab',
            flexShrink: 0,
            '&:active': { cursor: 'grabbing' },
          }}
        >
          <DragIndicatorIcon fontSize="small" />
        </Box>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                fontFamily: 'monospace',
                color: 'primary.main',
                flexShrink: 0,
              }}
            >
              {shipment.trackingId}
            </Typography>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
              {shipment.recipientName}
            </Typography>
          </Stack>

          <Tooltip title={fullAddress} arrow placement="top-start">
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {shipment.streetAddress}
            </Typography>
          </Tooltip>
        </Box>

        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0 }}>
          <Chip
            label={shipment.priority}
            size="small"
            color={getPriorityColor(shipment.priority)}
            variant="outlined"
            sx={{ height: 22, fontSize: '0.7rem' }}
          />
          {variant === 'driver' && (
            <Chip
              label={shipment.status}
              size="small"
              color={getStatusColor(shipment.status)}
              variant="filled"
              sx={{ height: 22, fontSize: '0.7rem' }}
            />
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
                color={variant === 'unassigned' ? 'primary' : 'default'}
                aria-label={
                  variant === 'unassigned'
                    ? `Assign ${shipment.trackingId} to driver`
                    : `Unassign ${shipment.trackingId}`
                }
                onClick={onQuickAction}
              >
                {variant === 'unassigned' ? (
                  <ArrowForwardIcon fontSize="small" />
                ) : (
                  <ArrowBackIcon fontSize="small" />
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
  accentColor: string;
  hoverBg: string;
  icon: React.ReactNode;
  emptyText: string;
  children: React.ReactNode;
}

function DroppableColumn({
  id,
  testId,
  title,
  count,
  accentColor,
  hoverBg,
  icon,
  emptyText,
  children,
}: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <Paper
      ref={setNodeRef}
      data-testid={testId}
      sx={{
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: isOver ? hoverBg : '#FFFFFF',
        border: isOver
          ? `2px dashed ${accentColor}`
          : '1px solid rgba(15, 23, 42, 0.08)',
        transition: 'background-color 150ms ease, border-color 150ms ease',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ mb: 1.5 }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
          {icon}
          <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
        </Stack>
        <Chip
          label={count}
          size="small"
          sx={{
            fontWeight: 700,
            bgcolor: 'rgba(15, 61, 110, 0.08)',
            color: accentColor,
          }}
        />
      </Stack>

      <Box
        sx={{
          maxHeight: 340,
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
              borderRadius: 1.5,
              border: '1px dashed rgba(15, 23, 42, 0.16)',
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
          accentColor="#0F3D6E"
          hoverBg="rgba(15, 61, 110, 0.05)"
          icon={<InboxOutlinedIcon color="primary" fontSize="small" />}
          emptyText="All shipments are currently assigned to a driver."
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
          accentColor="#0F766E"
          hoverBg="rgba(15, 118, 110, 0.06)"
          icon={<LocalShippingOutlinedIcon color="secondary" fontSize="small" />}
          emptyText="Drag shipments here or click assign to build the driver's route."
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
