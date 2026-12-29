import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';

export interface SortableStopCardProps {
  shipment: Shipment;
  index: number;
  totalCount: number;
  onMove: (fromIndex: number, toIndex: number) => void;
  onDeliver: (shipmentId: string) => void;
  onOpenFailureDialog: (shipment: Shipment) => void;
}

function getPriorityColor(
  priority: ShipmentPriority,
): 'error' | 'warning' | 'default' {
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

function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function SortableStopCard({
  shipment,
  index,
  totalCount,
  onMove,
  onDeliver,
  onOpenFailureDialog,
}: SortableStopCardProps) {
  const [expanded, setExpanded] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: shipment.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const fullAddressTooltip = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode} • ${shipment.phone}`;
  const isDelivered = shipment.status === 'Delivered';

  return (
    <Card
      ref={setNodeRef}
      style={style}
      data-testid={`stop-card-${shipment.trackingId}`}
      sx={{
        p: { xs: 1.75, sm: 2.25 },
        bgcolor: isDelivered ? 'rgba(22, 163, 74, 0.03)' : '#FFFFFF',
        opacity: isDragging ? 0.65 : 1,
        boxShadow: isDragging
          ? '0 8px 24px rgba(15, 23, 42, 0.14)'
          : '0 1px 2px rgba(15, 23, 42, 0.04)',
        borderColor: isDragging
          ? 'primary.main'
          : isDelivered
            ? 'rgba(22, 163, 74, 0.28)'
            : 'rgba(15, 23, 42, 0.08)',
        transition: 'border-color 150ms ease, box-shadow 150ms ease',
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', md: 'center' }}
      >
        {/* Left: drag handle, reorder buttons, sequence badge, and shipment details */}
        <Stack
          direction="row"
          spacing={1.25}
          alignItems="flex-start"
          sx={{ flexGrow: 1, minWidth: 0 }}
        >
          <Stack direction="row" spacing={0.25} alignItems="center" sx={{ flexShrink: 0, pt: 0.25 }}>
            <Tooltip title={`Drag stop ${shipment.trackingId}`}>
              <IconButton
                size="small"
                aria-label={`Drag stop ${shipment.trackingId}`}
                {...attributes}
                {...listeners}
                sx={{
                  cursor: 'grab',
                  color: 'text.secondary',
                  '&:active': { cursor: 'grabbing' },
                }}
              >
                <DragIndicatorIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Stack spacing={0.25}>
              <IconButton
                size="small"
                aria-label={`Move ${shipment.trackingId} up`}
                disabled={index === 0}
                onClick={() => onMove(index, index - 1)}
                sx={{ p: 0.25 }}
              >
                <ArrowUpwardIcon sx={{ fontSize: 15 }} />
              </IconButton>
              <IconButton
                size="small"
                aria-label={`Move ${shipment.trackingId} down`}
                disabled={index === totalCount - 1}
                onClick={() => onMove(index, index + 1)}
                sx={{ p: 0.25 }}
              >
                <ArrowDownwardIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Stack>
          </Stack>

          <Avatar
            sx={{
              width: 32,
              height: 32,
              fontSize: '0.85rem',
              fontWeight: 700,
              bgcolor: isDelivered ? 'success.main' : 'primary.main',
              color: '#FFFFFF',
              flexShrink: 0,
              mt: 0.25,
            }}
            aria-label={`Stop ${index + 1}`}
          >
            {index + 1}
          </Avatar>

          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ mb: 0.5 }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  color: 'primary.main',
                }}
              >
                {shipment.trackingId}
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {shipment.recipientName}
              </Typography>
              <Chip
                label={shipment.priority}
                size="small"
                color={getPriorityColor(shipment.priority)}
                variant="outlined"
                sx={{ height: 22, fontSize: '0.72rem' }}
              />
              <Chip
                label={shipment.status}
                size="small"
                color={getStatusColor(shipment.status)}
                variant="filled"
                sx={{ height: 22, fontSize: '0.72rem' }}
              />
              <Chip
                label={`COD: ${formatCurrency(shipment.codTotal)}`}
                size="small"
                variant="outlined"
                sx={{
                  height: 22,
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  borderColor: 'rgba(15, 118, 110, 0.35)',
                  color: '#0F766E',
                }}
              />
            </Stack>

            <Tooltip title={fullAddressTooltip} arrow placement="top-start">
              <Stack
                direction="row"
                spacing={0.5}
                alignItems="center"
                sx={{ color: 'text.secondary', minWidth: 0 }}
              >
                <LocationOnOutlinedIcon sx={{ fontSize: 16, flexShrink: 0 }} />
                <Typography variant="body2" color="text.secondary" noWrap>
                  {shipment.streetAddress}
                </Typography>
              </Stack>
            </Tooltip>
          </Box>
        </Stack>

        {/* Right: Manifest toggle + delivery execution actions */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent={{ xs: 'flex-start', md: 'flex-end' }}
          flexWrap="wrap"
          useFlexGap
          sx={{ flexShrink: 0 }}
        >
          <Button
            size="small"
            variant="text"
            color="primary"
            startIcon={<Inventory2OutlinedIcon fontSize="small" />}
            endIcon={
              expanded ? (
                <ExpandLessIcon fontSize="small" />
              ) : (
                <ExpandMoreIcon fontSize="small" />
              )
            }
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            Manifest ({shipment.items.length})
          </Button>

          <Button
            size="small"
            variant="contained"
            color="success"
            disabled={isDelivered}
            startIcon={isDelivered ? <CheckCircleIcon fontSize="small" /> : undefined}
            onClick={() => onDeliver(shipment.id)}
          >
            {isDelivered ? 'Delivered ✓' : 'Deliver'}
          </Button>

          <Button
            size="small"
            variant="outlined"
            color="error"
            startIcon={<ReportProblemOutlinedIcon fontSize="small" />}
            onClick={() => onOpenFailureDialog(shipment)}
          >
            Fail
          </Button>
        </Stack>
      </Stack>

      {shipment.status === 'Failed' && shipment.driverNote.trim().length > 0 && (
        <Alert
          severity="error"
          variant="outlined"
          sx={{ mt: 1.5, py: 0.25, alignItems: 'center' }}
        >
          Failure note: {shipment.driverNote}
        </Alert>
      )}

      <Collapse in={expanded} unmountOnExit>
        <Divider sx={{ my: 1.75 }} />
        <TableContainer
          sx={{
            border: '1px solid rgba(15, 23, 42, 0.08)',
            borderRadius: 1.5,
          }}
        >
          <Table
            size="small"
            aria-label={`Manifest for ${shipment.trackingId}`}
          >
            <TableHead>
              <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                <TableCell sx={{ fontWeight: 600 }}>Product Title</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Qty
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Unit Price
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Subtotal
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shipment.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.title}</TableCell>
                  <TableCell align="right">{item.quantity}</TableCell>
                  <TableCell align="right">{formatCurrency(item.price)}</TableCell>
                  <TableCell align="right">{formatCurrency(item.subtotal)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Collapse>
    </Card>
  );
}
