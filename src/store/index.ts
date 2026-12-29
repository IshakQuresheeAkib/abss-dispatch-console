import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from 'react-redux';
import shipmentsReducer, {
  initialShipmentsState,
  type ShipmentsState,
} from './shipmentsSlice';
import {
  loadPersistedShipments,
  savePersistedShipments,
} from './storage';

const rootReducer = combineReducers({
  shipments: shipmentsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}

function getInitialPreloadedState(): Partial<RootState> | undefined {
  const persisted = loadPersistedShipments();
  if (!persisted) {
    return undefined;
  }

  const shipments: ShipmentsState = {
    ...initialShipmentsState,
    ids: persisted.ids,
    entities: persisted.entities,
    seeded: persisted.seeded,
  };

  return { shipments };
}

export const store = createAppStore(getInitialPreloadedState());

let previousIds = store.getState().shipments.ids;
let previousEntities = store.getState().shipments.entities;
let previousSeeded = store.getState().shipments.seeded;

store.subscribe(() => {
  const { ids, entities, seeded } = store.getState().shipments;
  if (
    ids !== previousIds ||
    entities !== previousEntities ||
    seeded !== previousSeeded
  ) {
    previousIds = ids;
    previousEntities = entities;
    previousSeeded = seeded;
    savePersistedShipments({ ids, entities, seeded });
  }
});

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];

export const useAppDispatch = (): AppDispatch => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
