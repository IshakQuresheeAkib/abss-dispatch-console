export type UserRole = 'admin' | 'user';

export interface AuthUser {
  uid: string;
  email: string;
  role: UserRole;
}

export type ShipmentStatus =
  | 'Unassigned'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Failed';

export type ShipmentPriority = 'Standard' | 'Express' | 'Fragile';

export interface ParcelItem {
  id: number;
  title: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Shipment {
  id: string;
  trackingId: string;
  recipientName: string;
  phone: string;
  companyName: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  items: ParcelItem[];
  codTotal: number;
  assignedDriverId: string | null;
  routeOrder: number;
  status: ShipmentStatus;
  priority: ShipmentPriority;
  driverNote: string;
}

export interface DriverKpis {
  assignedCount: number;
  completedCount: number;
  remainingCod: number;
}
