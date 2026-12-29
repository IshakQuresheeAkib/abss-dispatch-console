import { PALETTE } from '../theme';
import type { ShipmentPriority, ShipmentStatus } from '../types/shipment';

export interface ToneStyle {
  dot: string;
  text: string;
  bg: string;
  border: string;
}

export function getPriorityTone(priority: ShipmentPriority): ToneStyle {
  switch (priority) {
    case 'Express':
      return {
        dot: PALETTE.accent,
        text: PALETTE.accentHover,
        bg: PALETTE.accentSoft,
        border: 'rgba(194, 65, 12, 0.24)',
      };
    case 'Fragile':
      return {
        dot: PALETTE.fragile,
        text: '#92400E',
        bg: PALETTE.fragileSoft,
        border: 'rgba(180, 83, 9, 0.24)',
      };
    default:
      return {
        dot: PALETTE.inkMuted,
        text: PALETTE.inkSecondary,
        bg: PALETTE.raised,
        border: PALETTE.hairline,
      };
  }
}

export function getStatusTone(status: ShipmentStatus): ToneStyle {
  switch (status) {
    case 'Out for Delivery':
      return {
        dot: PALETTE.transit,
        text: '#1E40AF',
        bg: PALETTE.transitSoft,
        border: 'rgba(29, 78, 216, 0.22)',
      };
    case 'Delivered':
      return {
        dot: PALETTE.delivered,
        text: '#166534',
        bg: PALETTE.deliveredSoft,
        border: 'rgba(21, 128, 61, 0.24)',
      };
    case 'Failed':
      return {
        dot: PALETTE.failed,
        text: '#991B1B',
        bg: PALETTE.failedSoft,
        border: 'rgba(185, 28, 28, 0.24)',
      };
    default:
      return {
        dot: PALETTE.inkMuted,
        text: PALETTE.inkSecondary,
        bg: PALETTE.raised,
        border: PALETTE.hairline,
      };
  }
}

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return USD_FORMATTER.format(amount);
}
