import { memo, useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  closestCenter,
  defaultDropAnimationSideEffects,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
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
  selectDriverShipments,
  selectShipmentById,
  selectUnassignedShipments,
} from '../../store/selectors';
import {
  assignShipmentToDriver,
  reorderDriverRoute,
  unassignShipment,
} from '../../store/shipmentsSlice';
import { MONO_FONT, MOTION } from '../../theme';
import type { Shipment } from '../../types/shipment';
import { formatCurrency } from '../../utils/shipmentStyles';
import { PriorityChip, StatusChip } from '../ShipmentChips';

const UNASSIGNED_CONTAINER_ID = 'unassigned-pool';
const DRIVER_CONTAINER_ID = 'driver-queue';

type ContainerId = typeof UNASSIGNED_CONTAINER_ID | typeof DRIVER_CONTAINER_ID;

const boardCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    const itemHit = pointerCollisions.find(
      (hit) =>
        hit.id !== UNASSIGNED_CONTAINER_ID && hit.id !== DRIVER_CONTAINER_ID,
    );
    if (itemHit) {
      return [itemHit];
    }
    return pointerCollisions;
  }

  const rectCollisions = rectIntersection(args);
  if (rectCollisions.length > 0) {
    return rectCollisions;
  }

  return closestCenter(args);
};

const DROP_ANIMATION: DropAnimation = {
  duration: 200,
  easing: MOTION.easeOut,
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.45',
      },
    },
  }),
};

interface DispatchCardContentProps {
  shipment: Shipment;
  variant: 'unassigned' | 'driver';
  sequenceIndex?: number;
  isDragging?: boolean;
  isOverlay?: boolean;
  onQuickAction?: (shipmentId: string) => void;
  dragHandleProps?: Record<string, unknown>;
}

const DispatchCardContent = memo(function DispatchCardContent({
  shipment,
  variant,
  sequenceIndex,
  isDragging = false,
  isOverlay = false,
  onQuickAction,
  dragHandleProps,
}: DispatchCardContentProps) {
  const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;

  return (
    <Card
      sx={{
        p: 1.5,
        borderRadius: '8px',
        bgcolor: 'background.paper',
        opacity: isDragging ? 0.4 : 1,
        borderColor: isOverlay ? 'primary.main' : 'divider',
        boxShadow: isOverlay
          ? '0 14px 32px rgba(24, 23, 21, 0.16)'
          : 'none',
        transform: isOverlay ? 'scale(1.015)' : undefined,
        transition: isOverlay
          ? `box-shadow 180ms ${MOTION.easeOut}, transform 180ms ${MOTION.easeOut}`
          : `border-color 150ms ease, background-color 150ms ease, opacity 160ms ${MOTION.easeOut}, transform 180ms ${MOTION.easeOut}`,
        ...(!isOverlay && !isDragging
          ? {
              '@starting-style': {
                opacity: 0,
                transform: 'translateY(4px)',
              },
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'border-color 150ms ease, background-color 150ms ease, opacity 140ms ease',
                '@starting-style': {
                  opacity: 0,
                  transform: 'none',
                },
              },
            }
          : {}),
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover': {
            borderColor: isOverlay ? 'primary.main' : 'border.strong',
            bgcolor: 'surface.hover',
          },
        },
      }}
    >
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        sx={{ flexWrap: { xs: 'wrap', sm: 'nowrap' }, rowGap: 1 }}
      >
        <Box
          aria-label={`Drag ${shipment.trackingId}`}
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
          <DragIndicatorIcon sx={{ fontSize: 18 }} />
        </Box>

        {variant === 'driver' && sequenceIndex !== undefined && (
          <Typography
            variant="caption"
            sx={{
              fontFamily: MONO_FONT,
              fontVariantNumeric: 'tabular-nums',
              color: 'text.secondary',
              minWidth: 20,
              flexShrink: 0,
            }}
          >
            {String(sequenceIndex + 1).padStart(2, '0')}
          </Typography>
        )}

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 500,
                fontFamily: MONO_FONT,
                color: 'primary.main',
                flexShrink: 0,
              }}
            >
              {shipment.trackingId}
            </Typography>
            <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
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
          <Typography
            variant="caption"
            sx={{
              fontFamily: MONO_FONT,
              fontVariantNumeric: 'tabular-nums',
              color: 'text.secondary',
              display: { xs: 'none', sm: 'block' },
            }}
          >
            {formatCurrency(shipment.codTotal)}
          </Typography>

          <PriorityChip priority={shipment.priority} />

          {variant === 'driver' && <StatusChip status={shipment.status} />}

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
                onClick={() => onQuickAction(shipment.id)}
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '6px',
                  color: variant === 'unassigned' ? 'text.primary' : 'text.secondary',
                  border: 1,
                  borderColor: 'divider',
                  '@media (hover: hover) and (pointer: fine)': {
                    '&:hover': {
                      bgcolor: 'surface.raised',
                      borderColor: 'border.strong',
                    },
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
});

interface UnassignedCardProps {
  shipment: Shipment;
  onAssign: (shipmentId: string) => void;
}

const DraggableUnassignedCard = memo(function DraggableUnassignedCard({
  shipment,
  onAssign,
}: UnassignedCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: shipment.id,
    data: { container: UNASSIGNED_CONTAINER_ID as ContainerId },
  });

  return (
    <Box ref={setNodeRef}>
      <DispatchCardContent
        shipment={shipment}
        variant="unassigned"
        isDragging={isDragging}
        onQuickAction={onAssign}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </Box>
  );
});

interface DriverCardProps {
  shipment: Shipment;
  index: number;
  onUnassign: (shipmentId: string) => void;
}

const SortableDriverCard = memo(function SortableDriverCard({
  shipment,
  index,
  onUnassign,
}: DriverCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: shipment.id,
    data: { container: DRIVER_CONTAINER_ID as ContainerId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Box ref={setNodeRef} style={style}>
      <DispatchCardContent
        shipment={shipment}
        variant="driver"
        sequenceIndex={index}
        isDragging={isDragging}
        onQuickAction={onUnassign}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </Box>
  );
});

interface DroppableColumnProps {
  id: ContainerId;
  testId: string;
  title: string;
  subtitle?: string;
  count: number;
  dotColor: string;
  emptyText: string;
  children: ReactNode;
}

function DroppableColumn({
  id,
  testId,
  title,
  subtitle,
  count,
  dotColor,
  emptyText,
  children,
}: DroppableColumnProps) {
  const { setNodeRef, isOver, active } = useDroppable({
    id,
    data: { container: id },
  });
  const isCrossContainerOver =
    isOver && active?.data.current?.container !== id;

  return (
    <Paper
      ref={setNodeRef}
      data-testid={testId}
      sx={{
        p: 2,
        borderRadius: '12px',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: isCrossContainerOver
          ? 'rgba(194, 65, 12, 0.06)'
          : 'background.paper',
        border: isCrossContainerOver ? '1.5px dashed' : '1px solid',
        borderColor: isCrossContainerOver ? 'primary.main' : 'divider',
        transition: `background-color 160ms ${MOTION.easeOut}, border-color 160ms ${MOTION.easeOut}`,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ mb: 1.5, pb: 1.25, borderBottom: 1, borderColor: 'divider' }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center">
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
            <Typography variant="subtitle1" noWrap>
              {title}
            </Typography>
          </Stack>
          {subtitle && (
            <Typography variant="caption" color="text.secondary" sx={{ pl: 2 }}>
              {subtitle}
            </Typography>
          )}
        </Box>

        <Typography
          variant="caption"
          sx={{
            fontFamily: MONO_FONT,
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 500,
            color: 'text.secondary',
            px: 1,
            py: 0.25,
            borderRadius: '4px',
            bgcolor: 'surface.raised',
            flexShrink: 0,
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
              border: '1px dashed',
              borderColor: 'border.strong',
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
  const unassignedShipments = useAppSelector(selectUnassignedShipments);
  const driverShipments = useAppSelector((state) =>
    selectDriverShipments(state, DEFAULT_DRIVER_ID),
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeShipment = useAppSelector((state) =>
    selectShipmentById(state, activeId),
  );

  const driverIds = useMemo(
    () => driverShipments.map((shipment) => shipment.id),
    [driverShipments],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleAssign = useCallback(
    (shipmentId: string) => {
      dispatch(
        assignShipmentToDriver({ shipmentId, driverId: DEFAULT_DRIVER_ID }),
      );
    },
    [dispatch],
  );

  const handleUnassign = useCallback(
    (shipmentId: string) => {
      dispatch(unassignShipment(shipmentId));
    },
    [dispatch],
  );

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
    const overId = String(over.id);
    const sourceContainer = active.data.current?.container as
      | ContainerId
      | undefined;
    const targetContainer: ContainerId | undefined =
      overId === UNASSIGNED_CONTAINER_ID || overId === DRIVER_CONTAINER_ID
        ? overId
        : (over.data.current?.container as ContainerId | undefined);

    if (!sourceContainer || !targetContainer) {
      return;
    }

    if (
      sourceContainer === UNASSIGNED_CONTAINER_ID &&
      targetContainer === DRIVER_CONTAINER_ID
    ) {
      const targetIndex =
        overId === DRIVER_CONTAINER_ID ? undefined : driverIds.indexOf(overId);
      dispatch(
        assignShipmentToDriver({
          shipmentId,
          driverId: DEFAULT_DRIVER_ID,
          insertIndex:
            targetIndex !== undefined && targetIndex >= 0
              ? targetIndex
              : undefined,
        }),
      );
      return;
    }

    if (
      sourceContainer === DRIVER_CONTAINER_ID &&
      targetContainer === UNASSIGNED_CONTAINER_ID
    ) {
      dispatch(unassignShipment(shipmentId));
      return;
    }

    if (
      sourceContainer === DRIVER_CONTAINER_ID &&
      targetContainer === DRIVER_CONTAINER_ID &&
      shipmentId !== overId &&
      overId !== DRIVER_CONTAINER_ID
    ) {
      const oldIndex = driverIds.indexOf(shipmentId);
      const newIndex = driverIds.indexOf(overId);
      if (oldIndex !== -1 && newIndex !== -1) {
        dispatch(
          reorderDriverRoute({
            driverId: DEFAULT_DRIVER_ID,
            orderedIds: arrayMove(driverIds, oldIndex, newIndex),
          }),
        );
      }
    }
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={boardCollisionDetection}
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
          subtitle="Drag into the driver queue to assign"
          count={unassignedShipments.length}
          dotColor="text.disabled"
          emptyText="All shipments are currently assigned"
        >
          {unassignedShipments.map((shipment) => (
            <DraggableUnassignedCard
              key={shipment.id}
              shipment={shipment}
              onAssign={handleAssign}
            />
          ))}
        </DroppableColumn>

        <DroppableColumn
          id={DRIVER_CONTAINER_ID}
          testId="driver-queue-column"
          title={`Active Driver Queue (${DEFAULT_DRIVER_ID})`}
          subtitle="Drag vertically to reorder route or drop left to unassign"
          count={driverShipments.length}
          dotColor="primary.main"
          emptyText="Drag shipments here or click assign to build the driver route"
        >
          <SortableContext
            items={driverIds}
            strategy={verticalListSortingStrategy}
          >
            {driverShipments.map((shipment, index) => (
              <SortableDriverCard
                key={shipment.id}
                shipment={shipment}
                index={index}
                onUnassign={handleUnassign}
              />
            ))}
          </SortableContext>
        </DroppableColumn>
      </Box>

      <DragOverlay dropAnimation={DROP_ANIMATION}>
        {activeShipment ? (
          <DispatchCardContent
            shipment={activeShipment}
            variant={activeShipment.assignedDriverId ? 'driver' : 'unassigned'}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
