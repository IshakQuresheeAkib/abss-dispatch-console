import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../types/shipment';

export const STORAGE_KEY = 'abss_dispatch_shipments_v1';

export interface PersistedShipmentsState {
  ids: string[];
  entities: Record<string, Shipment>;
  seeded: boolean;
}

const VALID_STATUSES: ReadonlySet<string> = new Set<ShipmentStatus>([
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
]);

const VALID_PRIORITIES: ReadonlySet<string> = new Set<ShipmentPriority>([
  'Standard',
  'Express',
  'Fragile',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidShipment(value: unknown): value is Shipment {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.trackingId === 'string' &&
    typeof value.recipientName === 'string' &&
    typeof value.phone === 'string' &&
    typeof value.companyName === 'string' &&
    typeof value.streetAddress === 'string' &&
    typeof value.city === 'string' &&
    typeof value.state === 'string' &&
    typeof value.postalCode === 'string' &&
    Array.isArray(value.items) &&
    typeof value.codTotal === 'number' &&
    (value.assignedDriverId === null ||
      typeof value.assignedDriverId === 'string') &&
    typeof value.routeOrder === 'number' &&
    typeof value.status === 'string' &&
    VALID_STATUSES.has(value.status) &&
    typeof value.priority === 'string' &&
    VALID_PRIORITIES.has(value.priority) &&
    typeof value.driverNote === 'string'
  );
}

export function loadPersistedShipments(): PersistedShipmentsState | null {
  try {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return null;
    }

    const { ids, entities, seeded } = parsed;
    if (
      !Array.isArray(ids) ||
      !ids.every((id): id is string => typeof id === 'string') ||
      !isRecord(entities) ||
      typeof seeded !== 'boolean'
    ) {
      return null;
    }

    const validatedEntities: Record<string, Shipment> = {};
    for (const id of ids) {
      const entity = entities[id];
      if (!isValidShipment(entity) || entity.id !== id) {
        return null;
      }
      validatedEntities[id] = entity;
    }

    return {
      ids: [...ids],
      entities: validatedEntities,
      seeded,
    };
  } catch {
    return null;
  }
}

export function savePersistedShipments(state: PersistedShipmentsState): void {
  try {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearPersistedShipments(): void {
  try {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
