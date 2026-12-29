import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DEFAULT_DRIVER_ID } from '../config/firebase';
import { createAppStore } from './index';
import {
  assignShipmentToDriver,
  mergeUsersAndCarts,
  reorderDriverRoute,
  resetShipments,
  seedShipmentsIfEmpty,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
  type DummyCart,
  type DummyUser,
} from './shipmentsSlice';
import {
  selectAdminSummary,
  selectAllShipments,
  selectDriverKpis,
  selectDriverShipments,
  selectUnassignedShipments,
  selectUniqueCities,
} from './selectors';
import {
  STORAGE_KEY,
  clearPersistedShipments,
  loadPersistedShipments,
  savePersistedShipments,
} from './storage';

function makeDummyUsers(count: number): DummyUser[] {
  return Array.from({ length: count }, (_, i) => {
    const id = i + 1;
    return {
      id,
      firstName: `First${id}`,
      lastName: `Last${id}`,
      phone: `+1 555-01${String(id).padStart(2, '0')}`,
      address: {
        address: `${100 + id} Main St`,
        city: id % 2 === 0 ? 'Austin' : 'Seattle',
        state: id % 2 === 0 ? 'TX' : 'WA',
        postalCode: `787${String(id).padStart(2, '0')}`,
      },
      company: {
        name: `Company ${id}`,
      },
    };
  });
}

function makeDummyCarts(count: number): DummyCart[] {
  return Array.from({ length: count }, (_, i) => {
    const id = i + 1;
    const price = Number((10 + id * 1.15).toFixed(2));
    const quantity = (id % 3) + 1;
    const total = Number((price * quantity).toFixed(2));
    const discountedTotal = Number((total * 0.9).toFixed(2));
    return {
      id,
      userId: id,
      products: [
        {
          id: 500 + id,
          title: `Parcel Item ${id}`,
          price,
          quantity,
          total,
          discountedTotal,
        },
      ],
      total,
      discountedTotal,
    };
  });
}

function createSeededStore() {
  const shipments = mergeUsersAndCarts(makeDummyUsers(25), makeDummyCarts(20));
  const ids = shipments.map((s) => s.id);
  const entities = Object.fromEntries(shipments.map((s) => [s.id, s]));

  return createAppStore({
    shipments: {
      ids,
      entities,
      loading: false,
      error: null,
      seeded: true,
    },
  });
}

describe('mergeUsersAndCarts', () => {
  it('joins 25 users and 20 carts 1-to-1, skips users 21..25, and seeds first 3 to DEFAULT_DRIVER_ID', () => {
    const users = makeDummyUsers(25);
    const carts = makeDummyCarts(20);

    const shipments = mergeUsersAndCarts(users, carts);

    expect(shipments).toHaveLength(20);
    expect(shipments[0].trackingId).toBe('TRK-1001');
    expect(shipments[19].trackingId).toBe('TRK-1020');

    // Users 21..25 have no carts and should be skipped
    const recipientNames = shipments.map((s) => s.recipientName);
    expect(recipientNames).not.toContain('First21 Last21');
    expect(recipientNames).not.toContain('First25 Last25');

    // First 3 assigned to DEFAULT_DRIVER_ID with Out for Delivery and routeOrder 0..2
    for (let i = 0; i < 3; i += 1) {
      expect(shipments[i].assignedDriverId).toBe(DEFAULT_DRIVER_ID);
      expect(shipments[i].status).toBe('Out for Delivery');
      expect(shipments[i].routeOrder).toBe(i);
      expect(shipments[i].driverNote).toBe('');
    }

    // Remaining 17 unassigned
    for (let i = 3; i < 20; i += 1) {
      expect(shipments[i].assignedDriverId).toBeNull();
      expect(shipments[i].status).toBe('Unassigned');
      expect(shipments[i].routeOrder).toBe(-1);
      expect(shipments[i].driverNote).toBe('');
    }

    // Deterministic priority cycling across Express, Fragile, Standard
    expect(shipments[0].priority).toBe('Express');
    expect(shipments[1].priority).toBe('Fragile');
    expect(shipments[2].priority).toBe('Standard');
    expect(shipments[3].priority).toBe('Express');
  });

  it('pairs carts with out-of-range userIds 1-to-1 against remaining unused users', () => {
    const users = makeDummyUsers(5);
    const carts = makeDummyCarts(3).map((cart, idx) => ({
      ...cart,
      userId: idx === 1 ? 2 : 100 + idx,
    }));

    const shipments = mergeUsersAndCarts(users, carts);
    expect(shipments).toHaveLength(3);
    // Exact match for cart[1] (userId 2) is preserved
    expect(shipments[1].recipientName).toBe('First2 Last2');
    // Unmatched carts receive unique remaining users
    expect(new Set(shipments.map((s) => s.recipientName)).size).toBe(3);
  });
});

describe('shipmentsSlice reducers & selectors', () => {
  it('assigns a shipment to a driver with incrementing routeOrder and unassigns cleanly', () => {
    const store = createSeededStore();

    // Shipment '4' is initially unassigned; DEFAULT_DRIVER_ID already has routeOrder 0, 1, 2
    store.dispatch(
      assignShipmentToDriver({ shipmentId: '4', driverId: DEFAULT_DRIVER_ID }),
    );

    const assigned = store.getState().shipments.entities['4'];
    expect(assigned.assignedDriverId).toBe(DEFAULT_DRIVER_ID);
    expect(assigned.status).toBe('Out for Delivery');
    expect(assigned.routeOrder).toBe(3);

    // Add a driver note before unassigning to ensure unassign clears it
    store.dispatch(
      updateShipmentStatus({
        shipmentId: '4',
        status: 'Failed',
        driverNote: 'Gate locked',
      }),
    );
    expect(store.getState().shipments.entities['4'].driverNote).toBe('Gate locked');

    store.dispatch(unassignShipment('4'));

    const unassigned = store.getState().shipments.entities['4'];
    expect(unassigned.assignedDriverId).toBeNull();
    expect(unassigned.status).toBe('Unassigned');
    expect(unassigned.routeOrder).toBe(-1);
    expect(unassigned.driverNote).toBe('');
  });

  it('reorders driver route indices accurately', () => {
    const store = createSeededStore();

    store.dispatch(
      reorderDriverRoute({
        driverId: DEFAULT_DRIVER_ID,
        orderedIds: ['3', '1', '2'],
      }),
    );

    const route = selectDriverShipments(store.getState(), DEFAULT_DRIVER_ID);
    expect(route.map((s) => s.id)).toEqual(['3', '1', '2']);
    expect(route.map((s) => s.routeOrder)).toEqual([0, 1, 2]);
  });

  it('updates shipment status (Delivered clears note, Failed stores note, Unassigned clears driver) and priority', () => {
    const store = createSeededStore();

    store.dispatch(
      updateShipmentStatus({
        shipmentId: '1',
        status: 'Failed',
        driverNote: 'Customer unavailable',
      }),
    );
    expect(store.getState().shipments.entities['1'].status).toBe('Failed');
    expect(store.getState().shipments.entities['1'].driverNote).toBe(
      'Customer unavailable',
    );

    store.dispatch(
      updateShipmentStatus({
        shipmentId: '1',
        status: 'Delivered',
      }),
    );
    expect(store.getState().shipments.entities['1'].status).toBe('Delivered');
    expect(store.getState().shipments.entities['1'].driverNote).toBe('');

    store.dispatch(
      updateShipmentPriority({
        shipmentId: '2',
        priority: 'Express',
      }),
    );
    expect(store.getState().shipments.entities['2'].priority).toBe('Express');

    store.dispatch(
      updateShipmentStatus({
        shipmentId: '2',
        status: 'Unassigned',
      }),
    );
    expect(store.getState().shipments.entities['2'].assignedDriverId).toBeNull();
    expect(store.getState().shipments.entities['2'].routeOrder).toBe(-1);
  });

  it('computes selectDriverKpis accurately and excludes Delivered shipments from remainingCod', () => {
    const store = createSeededStore();
    const initialRoute = selectDriverShipments(store.getState(), DEFAULT_DRIVER_ID);
    expect(initialRoute).toHaveLength(3);

    const expectedInitialCod = Number(
      initialRoute.reduce((sum, s) => sum + s.codTotal, 0).toFixed(2),
    );
    expect(selectDriverKpis(store.getState(), DEFAULT_DRIVER_ID)).toEqual({
      assignedCount: 3,
      completedCount: 0,
      remainingCod: expectedInitialCod,
    });

    // Mark stop 1 Delivered and stop 2 Failed
    store.dispatch(
      updateShipmentStatus({ shipmentId: '1', status: 'Delivered' }),
    );
    store.dispatch(
      updateShipmentStatus({
        shipmentId: '2',
        status: 'Failed',
        driverNote: 'Wrong address',
      }),
    );

    const expectedRemaining = Number(
      (initialRoute[1].codTotal + initialRoute[2].codTotal).toFixed(2),
    );
    expect(selectDriverKpis(store.getState(), DEFAULT_DRIVER_ID)).toEqual({
      assignedCount: 3,
      completedCount: 1,
      remainingCod: expectedRemaining,
    });
  });

  it('selects all, unassigned, admin summary, and sorted unique cities and resets cleanly', () => {
    const store = createSeededStore();
    expect(selectAllShipments(store.getState())).toHaveLength(20);
    expect(selectUnassignedShipments(store.getState())).toHaveLength(17);
    expect(selectUniqueCities(store.getState())).toEqual(['Austin', 'Seattle']);

    const summary = selectAdminSummary(store.getState(), DEFAULT_DRIVER_ID);
    expect(summary.totalCount).toBe(20);
    expect(summary.unassignedCount).toBe(17);
    expect(summary.activeQueueCount).toBe(3);
    expect(summary.totalCod).toBeGreaterThan(0);

    store.dispatch(resetShipments());
    expect(selectAllShipments(store.getState())).toHaveLength(0);
    expect(store.getState().shipments.seeded).toBe(false);
  });

  it('inserts assigned shipment at insertIndex, compacts routeOrder on unassign, and auto-assigns on non-unassigned status', () => {
    const store = createSeededStore();

    store.dispatch(
      assignShipmentToDriver({
        shipmentId: '4',
        driverId: DEFAULT_DRIVER_ID,
        insertIndex: 1,
      }),
    );

    expect(
      selectDriverShipments(store.getState(), DEFAULT_DRIVER_ID).map((s) => s.id),
    ).toEqual(['1', '4', '2', '3']);

    store.dispatch(unassignShipment('4'));
    const afterUnassign = selectDriverShipments(store.getState(), DEFAULT_DRIVER_ID);
    expect(afterUnassign.map((s) => s.routeOrder)).toEqual([0, 1, 2]);

    store.dispatch(
      updateShipmentStatus({
        shipmentId: '5',
        status: 'Failed',
        driverNote: 'Recipient moved',
      }),
    );
    expect(store.getState().shipments.entities['5'].assignedDriverId).toBe(
      DEFAULT_DRIVER_ID,
    );
    expect(store.getState().shipments.entities['5'].routeOrder).toBe(3);
  });

  it('seedShipmentsIfEmpty fetches when empty and skips concurrent or repeat fetches', async () => {
    const users = makeDummyUsers(5);
    const carts = makeDummyCarts(4);

    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes('/users')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ users }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ carts }),
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    try {
      const store = createAppStore();
      await Promise.all([
        store.dispatch(seedShipmentsIfEmpty()),
        store.dispatch(seedShipmentsIfEmpty()),
      ]);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(selectAllShipments(store.getState())).toHaveLength(4);
      expect(store.getState().shipments.seeded).toBe(true);

      await store.dispatch(seedShipmentsIfEmpty());
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('storage persistence helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null safely on corrupt JSON or invalid structure in localStorage', () => {
    localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    expect(loadPersistedShipments()).toBeNull();

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ids: 'bad', entities: {}, seeded: true }));
    expect(loadPersistedShipments()).toBeNull();

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ids: ['1'], entities: {}, seeded: true }));
    expect(loadPersistedShipments()).toBeNull();
  });

  it('saves, loads, and clears valid persisted shipments state', () => {
    const shipments = mergeUsersAndCarts(makeDummyUsers(2), makeDummyCarts(2));
    const persisted = {
      ids: shipments.map((s) => s.id),
      entities: Object.fromEntries(shipments.map((s) => [s.id, s])),
      seeded: true,
    };

    savePersistedShipments(persisted);
    expect(loadPersistedShipments()).toEqual(persisted);

    clearPersistedShipments();
    expect(loadPersistedShipments()).toBeNull();
  });
});
