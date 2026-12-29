import CloseIcon from '@mui/icons-material/Close';
import {
  Alert,
  Box,
  Button,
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
import { MONO_FONT, PALETTE } from '../../theme';
import type { Shipment } from '../../types/shipment';
import {
  formatCurrency,
  getPriorityTone,
  getStatusTone,
} from '../../utils/shipmentStyles';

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
  const priorityTone = getPriorityTone(shipment.priority);
  const statusTone = getStatusTone(shipment.status);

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
          <Typography variant="h6" component="span" sx={{ color: PALETTE.inkPrimary }}>
            Parcel manifest
          </Typography>
          <Typography
            variant="caption"
            sx={{ fontFamily: MONO_FONT, color: PALETTE.accent, fontWeight: 500 }}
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
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.25,
                py: 0.4,
                borderRadius: '6px',
                bgcolor: statusTone.bg,
                border: `1px solid ${statusTone.border}`,
              }}
            >
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: statusTone.dot,
                }}
              />
              <Typography variant="caption" sx={{ color: statusTone.text, fontWeight: 500 }}>
                {shipment.status}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.25,
                py: 0.4,
                borderRadius: '6px',
                bgcolor: priorityTone.bg,
                border: `1px solid ${priorityTone.border}`,
              }}
            >
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: priorityTone.dot,
                }}
              />
              <Typography variant="caption" sx={{ color: priorityTone.text, fontWeight: 500 }}>
                {shipment.priority}
              </Typography>
            </Box>

            {shipment.assignedDriverId && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  px: 1.25,
                  py: 0.4,
                  borderRadius: '6px',
                  bgcolor: PALETTE.raised,
                  border: `1px solid ${PALETTE.hairline}`,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ fontFamily: MONO_FONT, color: PALETTE.inkSecondary }}
                >
                  {shipment.assignedDriverId}
                </Typography>
              </Box>
            )}
          </Stack>

          <Box
            sx={{
              p: 2,
              borderRadius: '8px',
              bgcolor: PALETTE.canvas,
              border: `1px solid ${PALETTE.hairline}`,
            }}
          >
            <Typography variant="subtitle2" sx={{ color: PALETTE.inkPrimary }}>
              {shipment.recipientName}
              {shipment.companyName ? ` — ${shipment.companyName}` : ''}
            </Typography>
            <Typography
              variant="caption"
              sx={{ fontFamily: MONO_FONT, color: PALETTE.inkSecondary, display: 'block', mt: 0.5 }}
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
              border: `1px solid ${PALETTE.hairline}`,
              borderRadius: '8px',
            }}
          >
            <Table size="small" aria-label="Parcel manifest items">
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

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{
              px: 2,
              py: 1.5,
              borderRadius: '8px',
              bgcolor: PALETTE.raised,
              border: `1px solid ${PALETTE.hairline}`,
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
                color: PALETTE.accent,
                fontWeight: 600,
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
