import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CheckIcon from '@mui/icons-material/Check';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Alert,
  Box,
  Button,
  Card,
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
import { EASING_CURVE, MONO_FONT, PALETTE } from '../../theme';
import type { Shipment } from '../../types/shipment';
import {
  formatCurrency,
  getPriorityTone,
  getStatusTone,
} from '../../utils/shipmentStyles';

export interface SortableStopCardProps {
  shipment: Shipment;
  index: number;
  totalCount: number;
  isNextStop?: boolean;
  onMove: (fromIndex: number, toIndex: number) => void;
  onDeliver: (shipmentId: string) => void;
  onOpenFailureDialog: (shipment: Shipment) => void;
}

export function SortableStopCard({
  shipment,
  index,
  totalCount,
  isNextStop = false,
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

  const fullAddressTooltip = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode} · ${shipment.phone}`;
  const isDelivered = shipment.status === 'Delivered';
  const priorityTone = getPriorityTone(shipment.priority);
  const statusTone = getStatusTone(shipment.status);
  const stopNumber = String(index + 1).padStart(2, '0');

  const nodeBg = isDelivered
    ? PALETTE.delivered
    : isNextStop
      ? PALETTE.accent
      : PALETTE.surface;
  const nodeColor = isDelivered || isNextStop ? '#FFFFFF' : PALETTE.inkPrimary;
  const nodeBorder = isDelivered
    ? PALETTE.delivered
    : isNextStop
      ? PALETTE.accent
      : PALETTE.hairlineStrong;

  return (
    <Box
      ref={setNodeRef}
      style={style}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '36px 1fr' },
        gap: { xs: 0, sm: 2 },
        pb: index < totalCount - 1 ? 1.5 : 0,
      }}
    >
      {/* Signature vertical route-line spine (sm+) */}
      <Box
        aria-hidden="true"
        sx={{
          display: { xs: 'none', sm: 'flex' },
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          pt: 2.25,
        }}
      >
        {index > 0 && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              height: 18,
              width: 0,
              borderLeft: `1.5px dashed ${PALETTE.hairlineStrong}`,
            }}
          />
        )}
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            bgcolor: nodeBg,
            color: nodeColor,
            border: `1.5px solid ${nodeBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: MONO_FONT,
            fontSize: '0.75rem',
            fontWeight: 500,
            zIndex: 1,
            flexShrink: 0,
          }}
        >
          {isDelivered ? <CheckIcon sx={{ fontSize: 15 }} /> : stopNumber}
        </Box>
        {index < totalCount - 1 && (
          <Box
            sx={{
              flexGrow: 1,
              width: 0,
              mt: 0.5,
              borderLeft: `1.5px dashed ${PALETTE.hairlineStrong}`,
            }}
          />
        )}
      </Box>

      {/* Stop card */}
      <Card
        data-testid={`stop-card-${shipment.trackingId}`}
        sx={{
          p: { xs: 2, sm: 2.25 },
          borderRadius: '12px',
          bgcolor: isDelivered ? '#FAFBF9' : PALETTE.surface,
          opacity: isDragging ? 0.65 : 1,
          border: `1px solid ${
            isDragging
              ? PALETTE.accent
              : isDelivered
                ? 'rgba(21, 128, 61, 0.24)'
                : PALETTE.hairline
          }`,
          boxShadow: isDragging
            ? '0 8px 24px rgba(24, 23, 21, 0.12)'
            : '0 1px 2px rgba(24, 23, 21, 0.03)',
          transition: `border-color 150ms ${EASING_CURVE}, box-shadow 150ms ${EASING_CURVE}, background-color 150ms ${EASING_CURVE}`,
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
        >
          {/* Left: drag handle, keyboard reorder, stop details */}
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
                    color: PALETTE.inkMuted,
                    '&:active': { cursor: 'grabbing' },
                  }}
                >
                  <DragIndicatorIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>

              <Stack spacing={0.25}>
                <IconButton
                  size="small"
                  aria-label={`Move ${shipment.trackingId} up`}
                  disabled={index === 0}
                  onClick={() => onMove(index, index - 1)}
                  sx={{ p: 0.25, color: PALETTE.inkSecondary }}
                >
                  <ArrowUpwardIcon sx={{ fontSize: 14 }} />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label={`Move ${shipment.trackingId} down`}
                  disabled={index === totalCount - 1}
                  onClick={() => onMove(index, index + 1)}
                  sx={{ p: 0.25, color: PALETTE.inkSecondary }}
                >
                  <ArrowDownwardIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Stack>
            </Stack>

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
                  variant="caption"
                  aria-label={`Stop ${index + 1}`}
                  sx={{
                    display: { xs: 'inline-block', sm: 'none' },
                    fontFamily: MONO_FONT,
                    color: PALETTE.inkMuted,
                  }}
                >
                  #{stopNumber}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: MONO_FONT,
                    fontWeight: 500,
                    color: PALETTE.accent,
                  }}
                >
                  {shipment.trackingId}
                </Typography>

                <Typography variant="subtitle1" sx={{ color: PALETTE.inkPrimary }}>
                  {shipment.recipientName}
                </Typography>

                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 0.875,
                    py: 0.2,
                    borderRadius: '4px',
                    bgcolor: priorityTone.bg,
                    border: `1px solid ${priorityTone.border}`,
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: priorityTone.dot }}
                  />
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', color: priorityTone.text, fontWeight: 500 }}>
                    {shipment.priority}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 0.875,
                    py: 0.2,
                    borderRadius: '4px',
                    bgcolor: statusTone.bg,
                    border: `1px solid ${statusTone.border}`,
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: statusTone.dot }}
                  />
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', color: statusTone.text, fontWeight: 500 }}>
                    {shipment.status}
                  </Typography>
                </Box>

                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: MONO_FONT,
                    fontVariantNumeric: 'tabular-nums',
                    color: PALETTE.inkSecondary,
                  }}
                >
                  COD {formatCurrency(shipment.codTotal)}
                </Typography>
              </Stack>

              <Tooltip title={fullAddressTooltip} arrow placement="top-start">
                <Typography variant="body2" color="text.secondary" noWrap>
                  {shipment.streetAddress} · {shipment.city}, {shipment.state} {shipment.postalCode}
                </Typography>
              </Tooltip>
            </Box>
          </Stack>

          {/* Right: Manifest toggle + Deliver / Fail */}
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
              color="secondary"
              endIcon={
                expanded ? (
                  <ExpandLessIcon sx={{ fontSize: 16 }} />
                ) : (
                  <ExpandMoreIcon sx={{ fontSize: 16 }} />
                )
              }
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              sx={{
                height: 32,
                color: PALETTE.inkSecondary,
                '&:hover': { bgcolor: PALETTE.raised, color: PALETTE.inkPrimary },
              }}
            >
              Manifest ({shipment.items.length})
            </Button>

            <Button
              size="small"
              variant="contained"
              color="success"
              disabled={isDelivered}
              onClick={() => onDeliver(shipment.id)}
              sx={{ height: 32, px: 1.75 }}
            >
              {isDelivered ? 'Delivered ✓' : 'Deliver'}
            </Button>

            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={() => onOpenFailureDialog(shipment)}
              sx={{ height: 32, px: 1.5 }}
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
          <Divider sx={{ my: 2 }} />
          <TableContainer
            sx={{
              border: `1px solid ${PALETTE.hairline}`,
              borderRadius: '8px',
            }}
          >
            <Table
              size="small"
              aria-label={`Manifest for ${shipment.trackingId}`}
            >
              <TableHead>
                <TableRow sx={{ bgcolor: PALETTE.raised }}>
                  <TableCell sx={{ fontWeight: 500, color: PALETTE.inkSecondary }}>
                    Product Title
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 500, color: PALETTE.inkSecondary }}>
                    Qty
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 500, color: PALETTE.inkSecondary }}>
                    Unit Price
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 500, color: PALETTE.inkSecondary }}>
                    Subtotal
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {shipment.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.title}</TableCell>
                    <TableCell align="right" sx={{ fontFamily: MONO_FONT, fontVariantNumeric: 'tabular-nums' }}>
                      {item.quantity}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: MONO_FONT, fontVariantNumeric: 'tabular-nums' }}>
                      {formatCurrency(item.price)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: MONO_FONT, fontVariantNumeric: 'tabular-nums' }}>
                      {formatCurrency(item.subtotal)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Collapse>
      </Card>
    </Box>
  );
}
