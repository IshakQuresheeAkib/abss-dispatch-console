import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { DEFAULT_DRIVER_ID } from '../config/firebase';
import type {
  ParcelItem,
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../types/shipment';

export interface DummyUserAddress {
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface DummyUserCompany {
  name: string;
}

export interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  address: DummyUserAddress;
  company?: DummyUserCompany;
}

export interface DummyCartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total?: number;
  discountedTotal?: number;
}

export interface DummyCart {
  id: number;
  userId: number;
  products: DummyCartProduct[];
  total: number;
  discountedTotal: number;
}

interface DummyUsersResponse {
  users: DummyUser[];
}

interface DummyCartsResponse {
  carts: DummyCart[];
}

export interface ShipmentsState {
  ids: string[];
  entities: Record<string, Shipment>;
  loading: boolean;
  error: string | null;
  seeded: boolean;
}

const PRIORITY_CYCLE: readonly ShipmentPriority[] = [
  'Express',
  'Fragile',
  'Standard',
];

const INITIAL_DRIVER_ASSIGNMENT_COUNT = 3;

function getNextRouteOrder(
  state: ShipmentsState,
  driverId: string,
  excludeId?: string,
): number {
  let maxOrder = -1;
  for (const id of state.ids) {
    const candidate = state.entities[id];
    if (
      candidate &&
      candidate.id !== excludeId &&
      candidate.assignedDriverId === driverId &&
      candidate.routeOrder > maxOrder
    ) {
      maxOrder = candidate.routeOrder;
    }
  }
  return maxOrder + 1;
}

function compactDriverRouteOrder(state: ShipmentsState, driverId: string): void {
  const assigned: Shipment[] = [];
  for (const id of state.ids) {
    const shipment = state.entities[id];
    if (shipment && shipment.assignedDriverId === driverId) {
      assigned.push(shipment);
    }
  }
  assigned.sort((a, b) => a.routeOrder - b.routeOrder);
  assigned.forEach((shipment, index) => {
    shipment.routeOrder = index;
  });
}

export function mergeUsersAndCarts(
  users: DummyUser[],
  carts: DummyCart[],
): Shipment[] {
  const usersById = new Map<number, DummyUser>();
  for (const user of users) {
    usersById.set(user.id, user);
  }

  const usedUserIds = new Set<number>();
  const matchedPairs: Array<{ cart: DummyCart; user: DummyUser | null }> =
    carts.map((cart) => {
      const exactUser = usersById.get(cart.userId);
      if (exactUser && !usedUserIds.has(exactUser.id)) {
        usedUserIds.add(exactUser.id);
        return { cart, user: exactUser };
      }
      return { cart, user: null };
    });

  const remainingUsers = users.filter((user) => !usedUserIds.has(user.id));
  let fallbackIndex = 0;

  const shipments: Shipment[] = [];

  for (const pair of matchedPairs) {
    let user = pair.user;
    if (!user && fallbackIndex < remainingUsers.length) {
      user = remainingUsers[fallbackIndex];
      fallbackIndex += 1;
    }
    if (!user) {
      continue;
    }

    const { cart } = pair;
    const index = shipments.length;
    const isSeededToDriver = index < INITIAL_DRIVER_ASSIGNMENT_COUNT;

    const items: ParcelItem[] = cart.products.map((product) => {
      const subtotalRaw = product.total ?? product.price * product.quantity;
      return {
        id: product.id,
        title: product.title,
        quantity: product.quantity,
        price: Number(product.price.toFixed(2)),
        subtotal: Number(subtotalRaw.toFixed(2)),
      };
    });

    shipments.push({
      id: String(cart.id),
      trackingId: `TRK-${1000 + index + 1}`,
      recipientName: `${user.firstName} ${user.lastName}`.trim(),
      phone: user.phone,
      companyName: user.company?.name ?? '',
      streetAddress: user.address.address,
      city: user.address.city,
      state: user.address.state,
      postalCode: user.address.postalCode,
      items,
      codTotal: Number(cart.discountedTotal.toFixed(2)),
      assignedDriverId: isSeededToDriver ? DEFAULT_DRIVER_ID : null,
      routeOrder: isSeededToDriver ? index : -1,
      status: isSeededToDriver ? 'Out for Delivery' : 'Unassigned',
      priority: PRIORITY_CYCLE[index % PRIORITY_CYCLE.length],
      driverNote: '',
    });
  }

  return shipments;
}

export const seedShipmentsIfEmpty = createAsyncThunk<
  Shipment[],
  void,
  { state: { shipments: ShipmentsState }; rejectValue: string }
>(
  'shipments/seedIfEmpty',
  async (_, { rejectWithValue }) => {
    try {
      const [usersResponse, cartsResponse] = await Promise.all([
        fetch('https://dummyjson.com/users?limit=25'),
        fetch('https://dummyjson.com/carts?limit=20'),
      ]);

      if (!usersResponse.ok || !cartsResponse.ok) {
        return rejectWithValue(
          `Failed to seed shipments (users: ${usersResponse.status}, carts: ${cartsResponse.status})`,
        );
      }

      const [usersData, cartsData] = (await Promise.all([
        usersResponse.json(),
        cartsResponse.json(),
      ])) as [DummyUsersResponse, DummyCartsResponse];

      return mergeUsersAndCarts(usersData.users, cartsData.carts);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to fetch shipment data';
      return rejectWithValue(message);
    }
  },
  {
    condition: (_, { getState }) => {
      const { ids, loading, seeded } = getState().shipments;
      return !loading && !seeded && ids.length === 0;
    },
  },
);

export const initialShipmentsState: ShipmentsState = {
  ids: [],
  entities: {},
  loading: false,
  error: null,
  seeded: false,
};

export const shipmentsSlice = createSlice({
  name: 'shipments',
  initialState: initialShipmentsState,
  reducers: {
    assignShipmentToDriver(
      state,
      action: PayloadAction<{
        shipmentId: string;
        driverId: string;
        insertIndex?: number;
      }>,
    ) {
      const { shipmentId, driverId, insertIndex } = action.payload;
      const shipment = state.entities[shipmentId];
      if (!shipment) {
        return;
      }

      shipment.assignedDriverId = driverId;
      shipment.status = 'Out for Delivery';

      if (insertIndex === undefined) {
        shipment.routeOrder = getNextRouteOrder(state, driverId, shipmentId);
        return;
      }

      const driverShipments: Shipment[] = [];
      for (const id of state.ids) {
        const candidate = state.entities[id];
        if (
          candidate &&
          candidate.id !== shipmentId &&
          candidate.assignedDriverId === driverId
        ) {
          driverShipments.push(candidate);
        }
      }
      driverShipments.sort((a, b) => a.routeOrder - b.routeOrder);

      const clampedIndex = Math.max(0, Math.min(insertIndex, driverShipments.length));
      driverShipments.splice(clampedIndex, 0, shipment);
      driverShipments.forEach((item, index) => {
        item.routeOrder = index;
      });
    },

    unassignShipment(state, action: PayloadAction<string>) {
      const shipment = state.entities[action.payload];
      if (!shipment) {
        return;
      }
      const previousDriverId = shipment.assignedDriverId;
      shipment.assignedDriverId = null;
      shipment.status = 'Unassigned';
      shipment.routeOrder = -1;
      shipment.driverNote = '';

      if (previousDriverId) {
        compactDriverRouteOrder(state, previousDriverId);
      }
    },

    reorderDriverRoute(
      state,
      action: PayloadAction<{ driverId: string; orderedIds: string[] }>,
    ) {
      const { driverId, orderedIds } = action.payload;
      orderedIds.forEach((id, index) => {
        const shipment = state.entities[id];
        if (shipment && shipment.assignedDriverId === driverId) {
          shipment.routeOrder = index;
        }
      });
    },

    updateShipmentStatus(
      state,
      action: PayloadAction<{
        shipmentId: string;
        status: ShipmentStatus;
        driverNote?: string;
        driverId?: string;
      }>,
    ) {
      const { shipmentId, status, driverNote, driverId } = action.payload;
      const shipment = state.entities[shipmentId];
      if (!shipment) {
        return;
      }

      const previousDriverId = shipment.assignedDriverId;
      shipment.status = status;

      if (status === 'Unassigned') {
        shipment.assignedDriverId = null;
        shipment.routeOrder = -1;
        shipment.driverNote = '';
        if (previousDriverId) {
          compactDriverRouteOrder(state, previousDriverId);
        }
        return;
      }

      if (shipment.assignedDriverId === null) {
        const targetDriverId = driverId ?? DEFAULT_DRIVER_ID;
        shipment.assignedDriverId = targetDriverId;
        shipment.routeOrder = getNextRouteOrder(state, targetDriverId, shipmentId);
      }

      if (driverNote !== undefined) {
        shipment.driverNote = driverNote;
      }

      if (status === 'Delivered') {
        shipment.driverNote = '';
      }
    },

    updateShipmentPriority(
      state,
      action: PayloadAction<{ shipmentId: string; priority: ShipmentPriority }>,
    ) {
      const { shipmentId, priority } = action.payload;
      const shipment = state.entities[shipmentId];
      if (!shipment) {
        return;
      }
      shipment.priority = priority;
    },

    resetShipments(state) {
      state.ids = [];
      state.entities = {};
      state.loading = false;
      state.error = null;
      state.seeded = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(seedShipmentsIfEmpty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(seedShipmentsIfEmpty.fulfilled, (state, action) => {
        const ids: string[] = [];
        const entities: Record<string, Shipment> = {};
        for (const shipment of action.payload) {
          ids.push(shipment.id);
          entities[shipment.id] = shipment;
        }
        state.ids = ids;
        state.entities = entities;
        state.loading = false;
        state.error = null;
        state.seeded = true;
      })
      .addCase(seedShipmentsIfEmpty.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ?? action.error.message ?? 'Failed to load shipments';
      });
  },
});

export const {
  assignShipmentToDriver,
  unassignShipment,
  reorderDriverRoute,
  updateShipmentStatus,
  updateShipmentPriority,
  resetShipments,
} = shipmentsSlice.actions;

export default shipmentsSlice.reducer;
