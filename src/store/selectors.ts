import { createSelector } from '@reduxjs/toolkit';
import type { DriverKpis, Shipment } from '../types/shipment';
import type { RootState } from './index';

export interface AdminSummary {
  totalCount: number;
  unassignedCount: number;
  activeQueueCount: number;
  totalCod: number;
}

const selectShipmentIds = (state: RootState): string[] => state.shipments.ids;
const selectShipmentEntities = (state: RootState): Record<string, Shipment> =>
  state.shipments.entities;
const selectDriverIdArg = (_state: RootState, driverId: string): string =>
  driverId;

export const selectShipmentById = (
  state: RootState,
  shipmentId: string | null,
): Shipment | null => {
  if (!shipmentId) {
    return null;
  }
  return state.shipments.entities[shipmentId] ?? null;
};

export const selectAllShipments = createSelector(
  [selectShipmentIds, selectShipmentEntities],
  (ids, entities): Shipment[] => {
    const result: Shipment[] = [];
    for (const id of ids) {
      const shipment = entities[id];
      if (shipment) {
        result.push(shipment);
      }
    }
    return result;
  },
);

export const selectUnassignedShipments = createSelector(
  [selectAllShipments],
  (shipments): Shipment[] =>
    shipments.filter((shipment) => shipment.assignedDriverId === null),
);

export const selectDriverShipments = createSelector(
  [selectAllShipments, selectDriverIdArg],
  (shipments, driverId): Shipment[] =>
    shipments
      .filter((shipment) => shipment.assignedDriverId === driverId)
      .sort((a, b) => a.routeOrder - b.routeOrder),
);

export const selectDriverKpis = createSelector(
  [selectDriverShipments],
  (driverShipments): DriverKpis => {
    let completedCount = 0;
    let remainingCodRaw = 0;

    for (const shipment of driverShipments) {
      if (shipment.status === 'Delivered') {
        completedCount += 1;
      } else {
        remainingCodRaw += shipment.codTotal;
      }
    }

    return {
      assignedCount: driverShipments.length,
      completedCount,
      remainingCod: Number(remainingCodRaw.toFixed(2)),
    };
  },
);

export const selectAdminSummary = createSelector(
  [selectAllShipments, selectDriverIdArg],
  (shipments, driverId): AdminSummary => {
    let unassignedCount = 0;
    let activeQueueCount = 0;
    let totalCodRaw = 0;

    for (const shipment of shipments) {
      totalCodRaw += shipment.codTotal;
      if (shipment.assignedDriverId === null) {
        unassignedCount += 1;
      } else if (shipment.assignedDriverId === driverId) {
        activeQueueCount += 1;
      }
    }

    return {
      totalCount: shipments.length,
      unassignedCount,
      activeQueueCount,
      totalCod: Number(totalCodRaw.toFixed(2)),
    };
  },
);

export const selectUniqueCities = createSelector(
  [selectAllShipments],
  (shipments): string[] => {
    const cities = new Set<string>();
    for (const shipment of shipments) {
      if (shipment.city) {
        cities.add(shipment.city);
      }
    }
    return Array.from(cities).sort((a, b) => a.localeCompare(b));
  },
);
