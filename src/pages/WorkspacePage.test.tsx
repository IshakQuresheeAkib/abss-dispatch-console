import { ThemeProvider } from '@mui/material/styles';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_DRIVER_ID, DEMO_ACCOUNTS } from '../config/firebase';
import { AuthContext, type AuthContextValue } from '../context/AuthContext';
import { createAppStore } from '../store';
import { initialShipmentsState } from '../store/shipmentsSlice';
import { theme } from '../theme';
import type { Shipment } from '../types/shipment';
import { WorkspacePage } from './WorkspacePage';

const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: '1',
    trackingId: 'TRK-1001',
    recipientName: 'Emily Johnson',
    phone: '+1 815-204-5511',
    companyName: 'Apex Logistics LLC',
    streetAddress: '626 Main Street Suite 400 Building B North Wing',
    city: 'Phoenix',
    state: 'AZ',
    postalCode: '85001',
    items: [
      { id: 101, title: 'Wireless Mechanical Keyboard', quantity: 2, price: 89.5, subtotal: 179.0 },
      { id: 102, title: 'USB-C Docking Hub', quantity: 1, price: 45.0, subtotal: 45.0 },
    ],
    codTotal: 224.0,
    assignedDriverId: DEFAULT_DRIVER_ID,
    routeOrder: 0,
    status: 'Out for Delivery',
    priority: 'Express',
    driverNote: '',
  },
  {
    id: '2',
    trackingId: 'TRK-1002',
    recipientName: 'Michael Williams',
    phone: '+1 512-308-9920',
    companyName: 'Blue Ridge Supply',
    streetAddress: '385 Fifth Avenue Floor 12',
    city: 'Austin',
    state: 'TX',
    postalCode: '73301',
    items: [
      { id: 201, title: 'Glass Calibration Flask', quantity: 3, price: 32.0, subtotal: 96.0 },
    ],
    codTotal: 96.0,
    assignedDriverId: DEFAULT_DRIVER_ID,
    routeOrder: 1,
    status: 'Out for Delivery',
    priority: 'Fragile',
    driverNote: '',
  },
  {
    id: '3',
    trackingId: 'TRK-1003',
    recipientName: 'Sophia Brown',
    phone: '+1 206-555-0148',
    companyName: 'Cascade Retail Group',
    streetAddress: '1420 Pine Street',
    city: 'Seattle',
    state: 'WA',
    postalCode: '98101',
    items: [
      { id: 301, title: 'Thermal Label Printer', quantity: 1, price: 149.99, subtotal: 149.99 },
    ],
    codTotal: 149.99,
    assignedDriverId: null,
    routeOrder: -1,
    status: 'Unassigned',
    priority: 'Standard',
    driverNote: '',
  },
];

function makeDriverAuth(): AuthContextValue {
  return {
    user: {
      uid: 'driver-1',
      email: DEMO_ACCOUNTS.driver.email,
      role: 'user',
    },
    loading: false,
    error: null,
    signIn: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
    clearError: vi.fn(),
  };
}

function renderWorkspacePage(shipments: Shipment[] = MOCK_SHIPMENTS) {
  const entities: Record<string, Shipment> = {};
  const ids: string[] = [];
  for (const s of shipments) {
    ids.push(s.id);
    entities[s.id] = s;
  }

  const store = createAppStore({
    shipments: {
      ...initialShipmentsState,
      ids,
      entities,
      seeded: true,
    },
  });

  const view = render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <AuthContext.Provider value={makeDriverAuth()}>
          <MemoryRouter initialEntries={['/workspace']}>
            <WorkspacePage />
          </MemoryRouter>
        </AuthContext.Provider>
      </ThemeProvider>
    </Provider>,
  );

  return { store, ...view };
}

describe('WorkspacePage', () => {
  it('renders live KPI cards matching Redux state', () => {
    renderWorkspacePage();

    const assignedCard = screen.getByTestId('kpi-assigned-stops');
    const completedCard = screen.getByTestId('kpi-completed-deliveries');
    const codCard = screen.getByTestId('kpi-remaining-cod');

    expect(within(assignedCard).getByText('Assigned Stops')).toBeInTheDocument();
    expect(within(assignedCard).getByText('2')).toBeInTheDocument();

    expect(within(completedCard).getByText('Completed Deliveries')).toBeInTheDocument();
    expect(within(completedCard).getByText('0 / 2')).toBeInTheDocument();

    expect(within(codCard).getByText('Remaining COD Cash')).toBeInTheDocument();
    expect(within(codCard).getByText('$320.00')).toBeInTheDocument();

    // Unassigned shipment should not appear in driver's route
    expect(screen.queryByText('TRK-1003')).not.toBeInTheDocument();
  });

  it('expands manifest Collapse and displays nested product titles, quantities, unit prices, and subtotals', async () => {
    const user = userEvent.setup();
    renderWorkspacePage();

    const firstStopCard = screen.getByTestId('stop-card-TRK-1001');
    expect(within(firstStopCard).queryByText('Wireless Mechanical Keyboard')).not.toBeInTheDocument();

    const manifestBtn = within(firstStopCard).getByRole('button', { name: /Manifest \(2\)/i });
    await user.click(manifestBtn);

    const table = within(firstStopCard).getByRole('table', { name: /manifest/i });
    expect(within(table).getByText('Product Title')).toBeInTheDocument();
    expect(within(table).getByText('Qty')).toBeInTheDocument();
    expect(within(table).getByText('Unit Price')).toBeInTheDocument();
    expect(within(table).getByText('Subtotal')).toBeInTheDocument();

    expect(within(table).getByText('Wireless Mechanical Keyboard')).toBeInTheDocument();
    expect(within(table).getByText('2')).toBeInTheDocument();
    expect(within(table).getByText('$89.50')).toBeInTheDocument();
    expect(within(table).getByText('$179.00')).toBeInTheDocument();

    expect(within(table).getByText('USB-C Docking Hub')).toBeInTheDocument();
    expect(within(table).getByText('1')).toBeInTheDocument();
    expect(within(table).getAllByText('$45.00')).toHaveLength(2);
  });

  it('marks stop Delivered, updates Completed Deliveries, and subtracts codTotal from Remaining COD Cash', async () => {
    const user = userEvent.setup();
    const { store } = renderWorkspacePage();

    const firstStopCard = screen.getByTestId('stop-card-TRK-1001');
    const deliverBtn = within(firstStopCard).getByRole('button', { name: /^Deliver$/i });
    await user.click(deliverBtn);

    expect(store.getState().shipments.entities['1'].status).toBe('Delivered');

    const completedCard = screen.getByTestId('kpi-completed-deliveries');
    const codCard = screen.getByTestId('kpi-remaining-cod');
    expect(within(completedCard).getByText('1 / 2')).toBeInTheDocument();
    expect(within(codCard).getByText('$96.00')).toBeInTheDocument();
  });

  it('opens FailureNoteDialog, validates blank note, and saves failure note with Failed status', async () => {
    const user = userEvent.setup();
    const { store } = renderWorkspacePage();

    const firstStopCard = screen.getByTestId('stop-card-TRK-1001');
    const failBtn = within(firstStopCard).getByRole('button', { name: /^Fail$/i });
    await user.click(failBtn);

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByText('Report Failed Delivery (TRK-1001)'),
    ).toBeInTheDocument();

    // Submit blank reason -> inline validation error
    const saveBtn = within(dialog).getByRole('button', { name: /Save Failure Note/i });
    await user.click(saveBtn);
    expect(
      within(dialog).getByText('Please enter a brief failure reason.'),
    ).toBeInTheDocument();
    expect(store.getState().shipments.entities['1'].status).toBe('Out for Delivery');

    // Enter reason and save
    const noteField = within(dialog).getByLabelText(/Reason for delivery failure/i);
    await user.type(noteField, 'Customer unavailable');
    await user.click(saveBtn);

    expect(store.getState().shipments.entities['1'].status).toBe('Failed');
    expect(store.getState().shipments.entities['1'].driverNote).toBe('Customer unavailable');

    expect(
      within(firstStopCard).getByText(/Failure note:\s*Customer unavailable/i),
    ).toBeInTheDocument();
  });

  it('reorders stops via move-down button and updates routeOrder indices in Redux store', async () => {
    const user = userEvent.setup();
    const { store } = renderWorkspacePage();

    const moveDownBtn = screen.getByRole('button', { name: 'Move TRK-1001 down' });
    await user.click(moveDownBtn);

    // TRK-1002 ('2') is now index 0, TRK-1001 ('1') is now index 1
    expect(store.getState().shipments.entities['2'].routeOrder).toBe(0);
    expect(store.getState().shipments.entities['1'].routeOrder).toBe(1);

    const cards = screen.getAllByTestId(/^stop-card-/);
    expect(cards[0]).toHaveAttribute('data-testid', 'stop-card-TRK-1002');
    expect(cards[1]).toHaveAttribute('data-testid', 'stop-card-TRK-1001');
  });
});
