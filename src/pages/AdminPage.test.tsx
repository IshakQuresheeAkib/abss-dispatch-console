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
import { AdminPage } from './AdminPage';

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
    status: 'Failed',
    priority: 'Fragile',
    driverNote: 'Loading dock closed until 3 PM',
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
  {
    id: '4',
    trackingId: 'TRK-1004',
    recipientName: 'James Davis',
    phone: '+1 312-555-0199',
    companyName: 'Midwest Freight Co',
    streetAddress: '900 West Fulton Market',
    city: 'Phoenix',
    state: 'AZ',
    postalCode: '85004',
    items: [
      { id: 401, title: 'Barcode Scanner Pro', quantity: 2, price: 120.0, subtotal: 240.0 },
      { id: 402, title: 'Thermal Paper Roll Pack', quantity: 4, price: 15.0, subtotal: 60.0 },
    ],
    codTotal: 300.0,
    assignedDriverId: null,
    routeOrder: -1,
    status: 'Unassigned',
    priority: 'Express',
    driverNote: '',
  },
];

function makeAdminAuth(): AuthContextValue {
  return {
    user: {
      uid: 'admin-1',
      email: DEMO_ACCOUNTS.admin.email,
      role: 'admin',
    },
    loading: false,
    error: null,
    signIn: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
    clearError: vi.fn(),
  };
}

function renderAdminPage(shipments: Shipment[] = MOCK_SHIPMENTS) {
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
        <AuthContext.Provider value={makeAdminAuth()}>
          <MemoryRouter initialEntries={['/admin']}>
            <AdminPage />
          </MemoryRouter>
        </AuthContext.Provider>
      </ThemeProvider>
    </Provider>,
  );

  return { store, ...view };
}

describe('AdminPage', () => {
  it('renders Unassigned Shipments Pool and Active Driver Queue with accurate counts from Redux store', () => {
    renderAdminPage();

    const unassignedCol = screen.getByTestId('unassigned-pool-column');
    const driverCol = screen.getByTestId('driver-queue-column');

    expect(within(unassignedCol).getByText(/Unassigned Shipments Pool/i)).toBeInTheDocument();
    expect(within(unassignedCol).getByText('2')).toBeInTheDocument();
    expect(within(unassignedCol).getByText('TRK-1003')).toBeInTheDocument();
    expect(within(unassignedCol).getByText('TRK-1004')).toBeInTheDocument();

    expect(
      within(driverCol).getByText(/Active Driver Queue \(driver@dispatch\.demo\)/i),
    ).toBeInTheDocument();
    expect(within(driverCol).getByText('2')).toBeInTheDocument();
    expect(within(driverCol).getByText('TRK-1001')).toBeInTheDocument();
    expect(within(driverCol).getByText('TRK-1002')).toBeInTheDocument();
  });

  it('moves an unassigned shipment to Active Driver Queue and sets status Out for Delivery when clicking quick-assign', async () => {
    const user = userEvent.setup();
    const { store } = renderAdminPage();

    const assignBtn = screen.getByRole('button', { name: 'Assign TRK-1004 to driver' });
    await user.click(assignBtn);

    const updated = store.getState().shipments.entities['4'];
    expect(updated.assignedDriverId).toBe(DEFAULT_DRIVER_ID);
    expect(updated.status).toBe('Out for Delivery');

    const unassignedCol = screen.getByTestId('unassigned-pool-column');
    const driverCol = screen.getByTestId('driver-queue-column');
    expect(within(unassignedCol).queryByText('TRK-1004')).not.toBeInTheDocument();
    expect(within(driverCol).getByText('TRK-1004')).toBeInTheDocument();

    // Also verify quick-unassign moves it back
    const unassignBtn = screen.getByRole('button', { name: 'Unassign TRK-1001' });
    await user.click(unassignBtn);
    expect(store.getState().shipments.entities['1'].assignedDriverId).toBeNull();
    expect(store.getState().shipments.entities['1'].status).toBe('Unassigned');
  });

  it('renders Master Shipment Table with all required column headers', () => {
    renderAdminPage();

    const table = screen.getByRole('table', { name: /master shipment table/i });
    const headers = within(table).getAllByRole('columnheader').map((el) => el.textContent?.trim());

    expect(headers).toEqual(
      expect.arrayContaining([
        'Tracking ID',
        'Recipient & Company',
        'Phone',
        'Full Street Address',
        'City / Postal Code',
        'Manifest Items Summary',
        'COD Total',
        'Priority',
        'Status',
        'Actions',
      ]),
    );
    expect(headers.length).toBeGreaterThanOrEqual(10);
  });

  it('filters table rows by Tracking ID and by Recipient via search', async () => {
    const user = userEvent.setup();
    renderAdminPage();

    const searchInput = screen.getByPlaceholderText(/Search by Tracking ID or Recipient/i);
    const table = screen.getByRole('table', { name: /master shipment table/i });

    await user.type(searchInput, 'TRK-1003');
    expect(within(table).getByText('TRK-1003')).toBeInTheDocument();
    expect(within(table).queryByText('TRK-1001')).not.toBeInTheDocument();
    expect(screen.getByText(/Showing 1 of 4 shipments/i)).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'Emily Johnson');
    expect(within(table).getByText('TRK-1001')).toBeInTheDocument();
    expect(within(table).queryByText('TRK-1003')).not.toBeInTheDocument();
    expect(screen.getByText(/Showing 1 of 4 shipments/i)).toBeInTheDocument();
  });

  it('narrows rows accurately when filtering by Status, Priority, and City', async () => {
    const user = userEvent.setup();
    renderAdminPage();

    const table = screen.getByRole('table', { name: /master shipment table/i });

    // Filter by Status = Unassigned (TRK-1003, TRK-1004)
    await user.click(screen.getByLabelText(/^Status$/i));
    await user.click(screen.getByRole('option', { name: 'Unassigned' }));
    expect(within(table).getByText('TRK-1003')).toBeInTheDocument();
    expect(within(table).getByText('TRK-1004')).toBeInTheDocument();
    expect(within(table).queryByText('TRK-1001')).not.toBeInTheDocument();

    // Also filter by Priority = Express (only TRK-1004)
    await user.click(screen.getByLabelText(/^Priority$/i));
    await user.click(screen.getByRole('option', { name: 'Express' }));
    expect(within(table).getByText('TRK-1004')).toBeInTheDocument();
    expect(within(table).queryByText('TRK-1003')).not.toBeInTheDocument();

    // Reset filters
    await user.click(screen.getByRole('button', { name: /Reset Filters/i }));
    expect(screen.getByText(/Showing 4 of 4 shipments/i)).toBeInTheDocument();

    // Filter by City = Seattle (only TRK-1003)
    await user.click(screen.getByLabelText(/^City$/i));
    await user.click(screen.getByRole('option', { name: 'Seattle' }));
    expect(within(table).getByText('TRK-1003')).toBeInTheDocument();
    expect(within(table).queryByText('TRK-1001')).not.toBeInTheDocument();
    expect(screen.getByText(/Showing 1 of 4 shipments/i)).toBeInTheDocument();
  });

  it('updates Redux store when inline editing Priority and Status inside the table', async () => {
    const user = userEvent.setup();
    const { store } = renderAdminPage();

    // Change TRK-1003 Priority from Standard -> Fragile
    const prioritySelect = screen.getByLabelText('Priority for TRK-1003');
    await user.click(prioritySelect);
    await user.click(screen.getByRole('option', { name: 'Fragile' }));
    expect(store.getState().shipments.entities['3'].priority).toBe('Fragile');

    // Change TRK-1003 Status from Unassigned -> Out for Delivery (must assign to DEFAULT_DRIVER_ID)
    const statusSelect = screen.getByLabelText('Status for TRK-1003');
    await user.click(statusSelect);
    await user.click(screen.getByRole('option', { name: 'Out for Delivery' }));
    expect(store.getState().shipments.entities['3'].status).toBe('Out for Delivery');
    expect(store.getState().shipments.entities['3'].assignedDriverId).toBe(DEFAULT_DRIVER_ID);
  });

  it('opens ManifestDialog showing item titles, quantities, and COD total when clicking View Cart', async () => {
    const user = userEvent.setup();
    renderAdminPage();

    const table = screen.getByRole('table', { name: /master shipment table/i });
    const row = within(table).getByText('TRK-1001').closest('tr');
    expect(row).not.toBeNull();

    const viewCartBtn = within(row!).getByRole('button', { name: /View Cart/i });
    await user.click(viewCartBtn);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/TRK-1001/)).toBeInTheDocument();
    expect(within(dialog).getByText('Wireless Mechanical Keyboard')).toBeInTheDocument();
    expect(within(dialog).getByText('USB-C Docking Hub')).toBeInTheDocument();
    expect(within(dialog).getByText('$224.00')).toBeInTheDocument();
  });

  it('expands a nested manifest row inside the Master Shipment Table', async () => {
    const user = userEvent.setup();
    renderAdminPage();

    expect(
      screen.queryByRole('table', { name: /Nested manifest for TRK-1001/i }),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Expand manifest for TRK-1001' }),
    );

    const nestedTable = screen.getByRole('table', {
      name: /Nested manifest for TRK-1001/i,
    });
    expect(within(nestedTable).getByText('Wireless Mechanical Keyboard')).toBeInTheDocument();
    expect(within(nestedTable).getByText('$179.00')).toBeInTheDocument();
  });

  it('opens FailureNoteDialog when Admin switches status to Failed inline and saves note', async () => {
    const user = userEvent.setup();
    const { store } = renderAdminPage();

    const statusSelect = screen.getByLabelText('Status for TRK-1003');
    await user.click(statusSelect);
    await user.click(screen.getByRole('option', { name: 'Failed' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Report Failed Delivery (TRK-1003)')).toBeInTheDocument();

    await user.type(
      within(dialog).getByLabelText(/Reason for delivery failure/i),
      'Gate locked',
    );
    await user.click(within(dialog).getByRole('button', { name: /Save Failure Note/i }));

    const updated = store.getState().shipments.entities['3'];
    expect(updated.status).toBe('Failed');
    expect(updated.driverNote).toBe('Gate locked');
    expect(updated.assignedDriverId).toBe(DEFAULT_DRIVER_ID);
  });
});
