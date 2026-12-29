import { Box, Chip } from '@mui/material';
import type { ShipmentPriority, ShipmentStatus } from '../types/shipment';
import { getPriorityTone, getStatusTone } from '../utils/shipmentStyles';

function StatusDot({ color }: { color: string }) {
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        width: 6,
        height: 6,
        borderRadius: '50%',
        bgcolor: color,
        ml: 0.75,
        flexShrink: 0,
      }}
    />
  );
}

export function PriorityChip({ priority }: { priority: ShipmentPriority }) {
  const tone = getPriorityTone(priority);

  return (
    <Chip
      size="small"
      variant="outlined"
      icon={<StatusDot color={tone.dot} />}
      label={priority}
      sx={{
        height: 22,
        bgcolor: tone.bg,
        borderColor: tone.border,
        color: tone.text,
        fontSize: '0.72rem',
        '& .MuiChip-label': {
          px: 0.875,
        },
        '& .MuiChip-icon': {
          mr: -0.25,
        },
      }}
    />
  );
}

export function StatusChip({ status }: { status: ShipmentStatus }) {
  const tone = getStatusTone(status);

  return (
    <Chip
      size="small"
      variant="outlined"
      icon={<StatusDot color={tone.dot} />}
      label={status}
      sx={{
        height: 22,
        bgcolor: tone.bg,
        borderColor: tone.border,
        color: tone.text,
        fontSize: '0.72rem',
        '& .MuiChip-label': {
          px: 0.875,
        },
        '& .MuiChip-icon': {
          mr: -0.25,
        },
      }}
    />
  );
}
