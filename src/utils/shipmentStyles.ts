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
        dot: '#C2410C',
        text: '#9A3412',
        bg: 'rgba(194, 65, 12, 0.08)',
        border: 'rgba(194, 65, 12, 0.24)',
      };
    case 'Fragile':
      return {
        dot: '#B45309',
        text: '#92400E',
        bg: 'rgba(180, 83, 9, 0.09)',
        border: 'rgba(180, 83, 9, 0.24)',
      };
    default:
      return {
        dot: '#78716C',
        text: '#57534E',
        bg: '#F1EFEA',
        border: 'rgba(24, 23, 21, 0.12)',
      };
  }
}

export function getStatusTone(status: ShipmentStatus): ToneStyle {
  switch (status) {
    case 'Out for Delivery':
      return {
        dot: '#1D4ED8',
        text: '#1E40AF',
        bg: 'rgba(29, 78, 216, 0.08)',
        border: 'rgba(29, 78, 216, 0.22)',
      };
    case 'Delivered':
      return {
        dot: '#15803D',
        text: '#166534',
        bg: 'rgba(21, 128, 61, 0.08)',
        border: 'rgba(21, 128, 61, 0.24)',
      };
    case 'Failed':
      return {
        dot: '#B91C1C',
        text: '#991B1B',
        bg: 'rgba(185, 28, 28, 0.08)',
        border: 'rgba(185, 28, 28, 0.24)',
      };
    default:
      return {
        dot: '#78716C',
        text: '#57534E',
        bg: '#F1EFEA',
        border: 'rgba(24, 23, 21, 0.12)',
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
