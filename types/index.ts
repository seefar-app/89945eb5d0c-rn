export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'staff';
  warehouseId: string;
  avatar?: string;
  createdAt: Date;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  minQuantity: number;
  image?: string;
  barcode: string;
  lastUpdated: Date;
  warehouseId: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: Date;
  items: InvoiceItem[];
  assignedTo: string;
  assignedToName: string;
  total: number;
  status: InvoiceStatus;
  createdBy: string;
  createdByName: string;
  warehouseId: string;
  notes?: string;
}

export interface InvoiceItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  scannedAt: Date;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  action: 'add' | 'remove' | 'adjust' | 'scan';
  quantity: number;
  previousQty: number;
  newQty: number;
  scannedBy: string;
  scannedByName: string;
  timestamp: Date;
  warehouseId: string;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff';
  permissions: string[];
  warehouseId: string;
  isActive: boolean;
  avatar?: string;
}

export interface Company {
  id: string;
  name: string;
  address: string;
  taxId: string;
  logo?: string;
  currency: string;
  email: string;
  phone: string;
  warehouseId: string;
}

export type InvoiceStatus = 'pending' | 'in_progress' | 'completed' | 'invoiced' | 'archived';

export interface CartItem {
  product: Product;
  quantity: number;
  scannedAt: Date;
}

export interface DashboardStats {
  totalProducts: number;
  lowStockItems: number;
  todayScans: number;
  pendingInvoices: number;
  totalValue: number;
}