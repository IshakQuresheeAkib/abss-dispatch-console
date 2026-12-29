import { useEffect, useState, type FormEvent } from 'react';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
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
        <DialogTitle id="failure-note-dialog-title">
          <Stack direction="row" spacing={1} alignItems="center">
            <ReportProblemOutlinedIcon color="error" fontSize="small" />
            <Typography variant="h6" component="span">
              Report Failed Delivery ({shipment.trackingId})
            </Typography>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Recipient: <strong>{shipment.recipientName}</strong> — {shipment.streetAddress}
          </Typography>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={3}
            label="Reason for delivery failure"
            placeholder="e.g., Customer unavailable, gate locked..."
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
              'This note will be saved to the shipment and visible to dispatch.'
            }
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} color="inherit">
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
