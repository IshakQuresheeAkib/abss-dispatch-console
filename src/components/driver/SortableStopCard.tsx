import { memo, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CheckIcon from '@mui/icons-material/Check';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Alert,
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
import { MONO_FONT, MOTION } from '../../theme';
import type { Shipment } from '../../types/shipment';
import { formatCurrency } from '../../utils/shipmentStyles';
import { PriorityChip, StatusChip } from '../ShipmentChips';

export interface SortableStopCardProps {
  shipment: Shipment;
  index: number;
  totalCount: number;
  isNextStop?: boolean;
  onMove: (fromIndex: number, toIndex: number) => void;
  onDeliver: (shipmentId: string) => void;
  onOpenFailureDialog: (shipmentId: string) => void;
}

export const SortableStopCard = memo(function SortableStopCard({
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
  const stopNumber = String(index + 1).padStart(2, '0');

  const nodeBg = isDelivered
    ? 'success.main'
    : isNextStop
      ? 'primary.main'
      : 'background.paper';
  const nodeColor = isDelivered || isNextStop ? '#FFFFFF' : 'text.primary';
  const nodeBorder = isDelivered
    ? 'success.main'
    : isNextStop
      ? 'primary.main'
      : 'border.strong';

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
              borderLeft: '1.5px dashed',
              borderColor: 'border.strong',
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
            border: '1.5px solid',
            borderColor: nodeBorder,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: MONO_FONT,
            fontSize: '0.75rem',
            fontWeight: 500,
            zIndex: 1,
            flexShrink: 0,
            transition: `background-color 200ms ${MOTION.easeOut}, border-color 200ms ${MOTION.easeOut}, color 200ms ${MOTION.easeOut}`,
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
              borderLeft: '1.5px dashed',
              borderColor: 'border.strong',
            }}
          />
        )}
      </Box>

      <Card
        data-testid={`stop-card-${shipment.trackingId}`}
        sx={{
          p: { xs: 2, sm: 2.25 },
          borderRadius: '12px',
          bgcolor: isDelivered ? 'surface.deliveredTint' : 'background.paper',
          opacity: isDragging ? 0.65 : 1,
          border: '1px solid',
          borderColor: isDragging
            ? 'primary.main'
            : isDelivered
              ? 'rgba(21, 128, 61, 0.24)'
              : 'divider',
          boxShadow: isDragging
            ? '0 12px 28px rgba(24, 23, 21, 0.14)'
            : '0 1px 2px rgba(24, 23, 21, 0.03)',
          transition: `border-color 160ms ease, box-shadow 180ms ${MOTION.easeOut}, background-color 180ms ease, opacity 160ms ease`,
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
        >
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="flex-start"
            sx={{ flexGrow: 1, minWidth: 0 }}
          >
            <Stack
              direction="row"
              spacing={0.25}
              alignItems="center"
              sx={{ flexShrink: 0, pt: 0.25 }}
            >
              <Tooltip title={`Drag stop ${shipment.trackingId}`}>
                <IconButton
                  size="small"
                  aria-label={`Drag stop ${shipment.trackingId}`}
                  {...attributes}
                  {...listeners}
                  sx={{
                    cursor: 'grab',
                    color: 'text.disabled',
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
                  sx={{ p: 0.25, color: 'text.secondary' }}
                >
                  <ArrowUpwardIcon sx={{ fontSize: 14 }} />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label={`Move ${shipment.trackingId} down`}
                  disabled={index === totalCount - 1}
                  onClick={() => onMove(index, index + 1)}
                  sx={{ p: 0.25, color: 'text.secondary' }}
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
                    color: 'text.disabled',
                  }}
                >
                  #{stopNumber}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: MONO_FONT,
                    fontWeight: 500,
                    color: 'primary.main',
                  }}
                >
                  {shipment.trackingId}
                </Typography>

                <Typography variant="subtitle1">{shipment.recipientName}</Typography>

                <PriorityChip priority={shipment.priority} />
                <StatusChip status={shipment.status} />

                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: MONO_FONT,
                    fontVariantNumeric: 'tabular-nums',
                    color: isDelivered ? 'success.main' : 'text.secondary',
                  }}
                >
                  {isDelivered
                    ? `COD Collected (${formatCurrency(shipment.codTotal)})`
                    : `COD ${formatCurrency(shipment.codTotal)}`}
                </Typography>
              </Stack>

              <Tooltip title={fullAddressTooltip} arrow placement="top-start">
                <Typography variant="body2" color="text.secondary" noWrap>
                  {shipment.streetAddress} · {shipment.city}, {shipment.state} {shipment.postalCode}
                </Typography>
              </Tooltip>
            </Box>
          </Stack>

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
                <ExpandMoreIcon
                  sx={{
                    fontSize: 16,
                    transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: `transform 180ms ${MOTION.easeOut}`,
                    '@media (prefers-reduced-motion: reduce)': {
                      transition: 'none',
                    },
                  }}
                />
              }
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              sx={{
                height: 32,
                color: 'text.secondary',
                '@media (hover: hover) and (pointer: fine)': {
                  '&:hover': { bgcolor: 'surface.raised', color: 'text.primary' },
                },
              }}
            >
              Manifest ({shipment.items.length})
            </Button>

            <Chip
              clickable
              disabled={isDelivered}
              color="success"
              variant={isDelivered ? 'outlined' : 'filled'}
              icon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
              label={isDelivered ? 'Delivered' : 'Deliver'}
              onClick={() => onDeliver(shipment.id)}
              sx={{
                height: 32,
                px: 0.5,
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 500,
              }}
            />

            <Chip
              clickable
              color="error"
              variant={shipment.status === 'Failed' ? 'filled' : 'outlined'}
              icon={<ErrorOutlineIcon sx={{ fontSize: 16 }} />}
              label="Fail"
              onClick={() => onOpenFailureDialog(shipment.id)}
              sx={{
                height: 32,
                px: 0.5,
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 500,
              }}
            />
          </Stack>
        </Stack>

        {shipment.status === 'Failed' && shipment.driverNote.trim().length > 0 && (
          <Alert
            severity="error"
            variant="outlined"
            sx={{
              mt: 1.5,
              py: 0.25,
              alignItems: 'center',
              transition: `opacity 180ms ${MOTION.easeOut}, transform 180ms ${MOTION.easeOut}`,
              '@starting-style': {
                opacity: 0,
                transform: 'translateY(-4px)',
              },
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'opacity 140ms ease',
                '@starting-style': {
                  opacity: 0,
                  transform: 'none',
                },
              },
            }}
          >
            Failure note: {shipment.driverNote}
          </Alert>
        )}

        <Collapse in={expanded} unmountOnExit>
          <Divider sx={{ my: 2 }} />
          <TableContainer
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: '8px',
            }}
          >
            <Table
              size="small"
              aria-label={`Manifest for ${shipment.trackingId}`}
            >
              <TableHead>
                <TableRow sx={{ bgcolor: 'surface.raised' }}>
                  <TableCell sx={{ fontWeight: 500, color: 'text.secondary' }}>
                    Product Title
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                    Qty
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                    Unit Price
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 500, color: 'text.secondary' }}>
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
});
