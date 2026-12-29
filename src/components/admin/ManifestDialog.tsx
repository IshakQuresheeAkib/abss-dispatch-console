import CloseIcon from '@mui/icons-material/Close';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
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
import type { Shipment, ShipmentPriority, ShipmentStatus } from '../../types/shipment';

export interface ManifestDialogProps {
  shipment: Shipment | null;
  open: boolean;
  onClose: () => void;
}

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

function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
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
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1.5 }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <LocalShippingOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="h6" component="span">
            Manifest — {shipment.trackingId}
          </Typography>
        </Stack>
        <IconButton aria-label="Close manifest dialog" onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              label={shipment.status}
              size="small"
              color={getStatusColor(shipment.status)}
              variant="filled"
            />
            <Chip
              label={shipment.priority}
              size="small"
              color={getPriorityColor(shipment.priority)}
              variant="outlined"
            />
            {shipment.assignedDriverId && (
              <Chip
                label={`Driver: ${shipment.assignedDriverId}`}
                size="small"
                variant="outlined"
              />
            )}
          </Stack>

          <Box
            sx={{
              p: 1.75,
              borderRadius: 1.5,
              bgcolor: '#F8FAFC',
              border: '1px solid rgba(15, 23, 42, 0.08)',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {shipment.recipientName}
              {shipment.companyName ? ` — ${shipment.companyName}` : ''}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {shipment.phone}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {fullAddress}
            </Typography>
          </Box>

          {shipment.driverNote.trim().length > 0 && (
            <Alert severity="error" variant="outlined">
              <strong>Driver Note:</strong> {shipment.driverNote}
            </Alert>
          )}

          <TableContainer
            sx={{
              border: '1px solid rgba(15, 23, 42, 0.08)',
              borderRadius: 1.5,
            }}
          >
            <Table size="small" aria-label="Parcel manifest items">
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

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{
              px: 1.75,
              py: 1.25,
              borderRadius: 1.5,
              bgcolor: 'rgba(15, 61, 110, 0.05)',
            }}
          >
            <Typography variant="subtitle2" color="text.secondary">
              COD Total
            </Typography>
            <Typography variant="h6" color="primary.main" sx={{ fontWeight: 700 }}>
              {formatCurrency(shipment.codTotal)}
            </Typography>
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
