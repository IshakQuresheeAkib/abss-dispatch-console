import { useEffect, useState, type FormEvent } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  TextField,
  Typography,
} from '@mui/material';
import { PALETTE } from '../../theme';
import type { Shipment } from '../../types/shipment';

export interface FailureNoteDialogProps {
  shipment: Shipment | null;
  open: boolean;
  onClose: () => void;
  onSubmit: (shipmentId: string, note: string) => void;
}

export function FailureNoteDialog({
  shipment,
  open,
  onClose,
  onSubmit,
}: FailureNoteDialogProps) {
  const [note, setNote] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open && shipment) {
      setNote(shipment.driverNote ?? '');
      setValidationError(null);
    }
  }, [open, shipment]);

  if (!shipment) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) {
      setValidationError('Please enter a brief failure reason.');
      return;
    }
    onSubmit(shipment.id, trimmed);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="failure-note-dialog-title"
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle
          id="failure-note-dialog-title"
          sx={{ py: 2, px: 3, color: PALETTE.inkPrimary }}
        >
          Report Failed Delivery ({shipment.trackingId})
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ px: 3, py: 2.5 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {shipment.recipientName} — {shipment.streetAddress}
          </Typography>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={3}
            label="Reason for delivery failure"
            placeholder="Customer unavailable, gate locked, incorrect address"
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              if (validationError) {
                setValidationError(null);
              }
            }}
            error={Boolean(validationError)}
            helperText={
              validationError ??
              'Saved to the shipment record and visible to dispatch'
            }
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="secondary">
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="error">
            Save Failure Note
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
