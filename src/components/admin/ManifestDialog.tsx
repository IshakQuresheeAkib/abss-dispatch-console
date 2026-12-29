import CloseIcon from '@mui/icons-material/Close';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { MONO_FONT } from '../../theme';
import type { Shipment } from '../../types/shipment';
import { formatCurrency } from '../../utils/shipmentStyles';
import { PriorityChip, StatusChip } from '../ShipmentChips';

export interface ManifestDialogProps {
  shipment: Shipment | null;
  open: boolean;
  onClose: () => void;
}

export function ManifestDialog({ shipment, open, onClose }: ManifestDialogProps) {
  if (!shipment) {
    return null;
  }

  const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="manifest-dialog-title"
    >
      <DialogTitle
        id="manifest-dialog-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 2,
          px: 3,
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="baseline">
          <Typography variant="h6" component="span">
            Parcel manifest
          </Typography>
          <Typography
            variant="caption"
            sx={{ fontFamily: MONO_FONT, color: 'primary.main', fontWeight: 500 }}
          >
            {shipment.trackingId}
          </Typography>
        </Stack>
        <IconButton aria-label="Close manifest dialog" onClick={onClose} size="small">
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
            <StatusChip status={shipment.status} />
            <PriorityChip priority={shipment.priority} />
            {shipment.assignedDriverId && (
              <Chip
                size="small"
                variant="outlined"
                label={shipment.assignedDriverId}
                sx={{
                  height: 22,
                  fontFamily: MONO_FONT,
                  fontSize: '0.75rem',
                  bgcolor: 'surface.raised',
                  borderColor: 'divider',
                  color: 'text.secondary',
                }}
              />
            )}
          </Stack>

          <Box
            sx={{
              p: 2,
              borderRadius: '8px',
              bgcolor: 'background.default',
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Typography variant="subtitle2">
              {shipment.recipientName}
              {shipment.companyName ? ` — ${shipment.companyName}` : ''}
            </Typography>
            <Typography
              variant="caption"
              sx={{ fontFamily: MONO_FONT, color: 'text.secondary', display: 'block', mt: 0.5 }}
            >
              {shipment.phone}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {fullAddress}
            </Typography>
          </Box>

          {shipment.driverNote.trim().length > 0 && (
            <Alert severity="error" variant="outlined">
              <strong>Driver note:</strong> {shipment.driverNote}
            </Alert>
          )}

          <TableContainer
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: '8px',
            }}
          >
            <Table size="small" aria-label="Parcel manifest items">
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

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{
              px: 2,
              py: 1.5,
              borderRadius: '8px',
              bgcolor: 'surface.raised',
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" color="text.secondary">
              COD Total
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontFamily: MONO_FONT,
                fontVariantNumeric: 'tabular-nums',
                color: 'primary.main',
                fontWeight: 500,
              }}
            >
              {formatCurrency(shipment.codTotal)}
            </Typography>
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} variant="contained" color="secondary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
