import { create } from 'zustand';
import { Product, Invoice, InvoiceItem, CartItem, Staff, Company, InventoryLog, DashboardStats } from '@/types';
import { format } from 'date-fns';

interface StoreState {
  // Products
  products: Product[];
  searchQuery: string;
  selectedCategory: string;
  
  // Cart
  cart: CartItem[];
  
  // Invoices
  invoices: Invoice[];
  
  // Staff
  staff: Staff[];
  
  // Company
  company: Company;
  
  // Inventory Logs
  logs: InventoryLog[];
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  
  // Product actions
  addProduct: (product: Product) => void;
  updateProductQuantity: (productId: string, quantity: number, userId: string, userName: string) => void;
  getProductByBarcode: (barcode: string) => Product | undefined;
  
  // Cart actions
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  
  // Invoice actions
  createInvoice: (assignedTo: string, assignedToName: string, createdBy: string, createdByName: string, notes?: string) => Invoice;
  updateInvoiceStatus: (invoiceId: string, status: Invoice['status']) => void;
  getInvoiceById: (id: string) => Invoice | undefined;
  
  // Stats
  getDashboardStats: () => DashboardStats;
  getLowStockProducts: () => Product[];
  getRecentLogs: () => InventoryLog[];
}

const mockProducts: Product[] = [
  {
    id: 'prod-1',
    sku: 'WH-001',
    name: 'Industrial Pallet Jack',
    category: 'Equipment',
    price: 299.99,
    quantity: 45,
    minQuantity: 10,
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400',
    barcode: '1234567890123',
    lastUpdated: new Date(),
    warehouseId: 'wh-001',
  },
  {
    id: 'prod-2',
    sku: 'WH-002',
    name: 'Heavy Duty Shelf Unit',
    category: 'Storage',
    price: 189.50,
    quantity: 8,
    minQuantity: 15,
    image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400',
    barcode: '1234567890124',
    lastUpdated: new Date(),
    warehouseId: 'wh-001',
  },
  {
    id: 'prod-3',
    sku: 'WH-003',
    name: 'Forklift Battery Pack',
    category: 'Parts',
    price: 549.00,
    quantity: 23,
    minQuantity: 5,
    image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400',
    barcode: '1234567890125',
    lastUpdated: new Date(),
    warehouseId: 'wh-001',
  },
  {
    id: 'prod-4',
    sku: 'WH-004',
    name: 'Safety Helmet - Yellow',
    category: 'Safety',
    price: 29.99,
    quantity: 156,
    minQuantity: 50,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400',
    barcode: '1234567890126',
    lastUpdated: new Date(),
    warehouseId: 'wh-001',
  },
  {
    id: 'prod-5',
    sku: 'WH-005',
    name: 'Hydraulic Lift Table',
    category: 'Equipment',
    price: 899.00,
    quantity: 12,
    minQuantity: 5,
    image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400',
    barcode: '1234567890127',
    lastUpdated: new Date(),
    warehouseId: 'wh-001',
  },
  {
    id: 'prod-6',
    sku: 'WH-006',
    name: 'Stretch Wrap Film - 18"',
    category: 'Packaging',
    price: 45.99,
    quantity: 3,
    minQuantity: 20,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    barcode: '1234567890128',
    lastUpdated: new Date(),
    warehouseId: 'wh-001',
  },
  {
    id: 'prod-7',
    sku: 'WH-007',
    name: 'Hand Truck - 600lb',
    category: 'Equipment',
    price: 159.00,
    quantity: 34,
    minQuantity: 10,
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400',
    barcode: '1234567890129',
    lastUpdated: new Date(),
    warehouseId: 'wh-001',
  },
  {
    id: 'prod-8',
    sku: 'WH-008',
    name: 'Barcode Scanner Gun',
    category: 'Technology',
    price: 249.99,
    quantity: 18,
    minQuantity: 5,
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400',
    barcode: '1234567890130',
    lastUpdated: new Date(),
    warehouseId: 'wh-001',
  },
];

const mockStaff: Staff[] = [
  {
    id: 'staff-1',
    name: 'Ahmed Benali',
    email: 'ahmed@warehouseflow.com',
    role: 'admin',
    permissions: ['all'],
    warehouseId: 'wh-001',
    isActive: true,
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  },
  {
    id: 'staff-2',
    name: 'Sara Mansouri',
    email: 'sara@warehouseflow.com',
    role: 'manager',
    permissions: ['view', 'edit', 'scan', 'invoice'],
    warehouseId: 'wh-001',
    isActive: true,
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
  },
  {
    id: 'staff-3',
    name: 'Karim Hadid',
    email: 'karim@warehouseflow.com',
    role: 'staff',
    permissions: ['view', 'scan'],
    warehouseId: 'wh-001',
    isActive: true,
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
  },
  {
    id: 'staff-4',
    name: 'Leila Amrani',
    email: 'leila@warehouseflow.com',
    role: 'staff',
    permissions: ['view', 'scan'],
    warehouseId: 'wh-001',
    isActive: true,
    avatar: 'https://randomuser.me/api/portraits/women/28.jpg',
  },
];

const mockInvoices: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2024-001',
    date: new Date('2024-12-15'),
    items: [
      { id: 'item-1', productId: 'prod-1', productName: 'Industrial Pallet Jack', sku: 'WH-001', quantity: 2, unitPrice: 299.99, subtotal: 599.98, scannedAt: new Date() },
      { id: 'item-2', productId: 'prod-4', productName: 'Safety Helmet - Yellow', sku: 'WH-004', quantity: 10, unitPrice: 29.99, subtotal: 299.90, scannedAt: new Date() },
    ],
    assignedTo: 'staff-2',
    assignedToName: 'Sara Mansouri',
    total: 899.88,
    status: 'completed',
    createdBy: 'staff-1',
    createdByName: 'Ahmed Benali',
    warehouseId: 'wh-001',
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2024-002',
    date: new Date('2024-12-16'),
    items: [
      { id: 'item-3', productId: 'prod-3', productName: 'Forklift Battery Pack', sku: 'WH-003', quantity: 1, unitPrice: 549.00, subtotal: 549.00, scannedAt: new Date() },
    ],
    assignedTo: 'staff-3',
    assignedToName: 'Karim Hadid',
    total: 549.00,
    status: 'in_progress',
    createdBy: 'staff-1',
    createdByName: 'Ahmed Benali',
    warehouseId: 'wh-001',
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2024-003',
    date: new Date('2024-12-17'),
    items: [
      { id: 'item-4', productId: 'prod-5', productName: 'Hydraulic Lift Table', sku: 'WH-005', quantity: 1, unitPrice: 899.00, subtotal: 899.00, scannedAt: new Date() },
      { id: 'item-5', productId: 'prod-7', productName: 'Hand Truck - 600lb', sku: 'WH-007', quantity: 3, unitPrice: 159.00, subtotal: 477.00, scannedAt: new Date() },
    ],
    assignedTo: 'staff-4',
    assignedToName: 'Leila Amrani',
    total: 1376.00,
    status: 'pending',
    createdBy: 'staff-2',
    createdByName: 'Sara Mansouri',
    warehouseId: 'wh-001',
  },
];

const mockCompany: Company = {
  id: 'comp-1',
  name: 'WarehouseFlow Inc.',
  address: '123 Industrial Park, Building A, Suite 100, Casablanca 20000, Morocco',
  taxId: 'MA-123456789',
  logo: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=200',
  currency: 'MAD',
  email: 'contact@warehouseflow.com',
  phone: '+212 522 123 456',
  warehouseId: 'wh-001',
};

const mockLogs: InventoryLog[] = [
  {
    id: 'log-1',
    productId: 'prod-1',
    productName: 'Industrial Pallet Jack',
    action: 'scan',
    quantity: 2,
    previousQty: 47,
    newQty: 45,
    scannedBy: 'staff-2',
    scannedByName: 'Sara Mansouri',
    timestamp: new Date('2024-12-17T10:30:00'),
    warehouseId: 'wh-001',
  },
  {
    id: 'log-2',
    productId: 'prod-6',
    productName: 'Stretch Wrap Film - 18"',
    action: 'add',
    quantity: 50,
    previousQty: 3,
    newQty: 53,
    scannedBy: 'staff-1',
    scannedByName: 'Ahmed Benali',
    timestamp: new Date('2024-12-17T09:15:00'),
    warehouseId: 'wh-001',
  },
  {
    id: 'log-3',
    productId: 'prod-4',
    productName: 'Safety Helmet - Yellow',
    action: 'scan',
    quantity: 10,
    previousQty: 166,
    newQty: 156,
    scannedBy: 'staff-3',
    scannedByName: 'Karim Hadid',
    timestamp: new Date('2024-12-17T08:45:00'),
    warehouseId: 'wh-001',
  },
];

let invoiceCounter = 4;

export const useStore = create<StoreState>((set, get) => ({
  products: mockProducts,
  searchQuery: '',
  selectedCategory: 'All',
  cart: [],
  invoices: mockInvoices,
  staff: mockStaff,
  company: mockCompany,
  logs: mockLogs,
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  
  addProduct: (product) => set((state) => ({
    products: [...state.products, product],
  })),
  
  updateProductQuantity: (productId, quantity, userId, userName) => {
    const product = get().products.find(p => p.id === productId);
    if (!product) return;
    
    const newLog: InventoryLog = {
      id: `log-${Date.now()}`,
      productId,
      productName: product.name,
      action: 'adjust',
      quantity: Math.abs(quantity - product.quantity),
      previousQty: product.quantity,
      newQty: quantity,
      scannedBy: userId,
      scannedByName: userName,
      timestamp: new Date(),
      warehouseId: 'wh-001',
    };
    
    set((state) => ({
      products: state.products.map(p => 
        p.id === productId 
          ? { ...p, quantity, lastUpdated: new Date() }
          : p
      ),
      logs: [newLog, ...state.logs],
    }));
  },
  
  getProductByBarcode: (barcode) => {
    return get().products.find(p => p.barcode === barcode);
  },
  
  addToCart: (product, quantity) => {
    set((state) => {
      const existingItem = state.cart.find(item => item.product.id === product.id);
      if (existingItem) {
        return {
          cart: state.cart.map(item =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
        };
      }
      return {
        cart: [...state.cart, { product, quantity, scannedAt: new Date() }],
      };
    });
  },
  
  removeFromCart: (productId) => {
    set((state) => ({
      cart: state.cart.filter(item => item.product.id !== productId),
    }));
  },
  
  updateCartQuantity: (productId, quantity) => {
    set((state) => ({
      cart: state.cart.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      ),
    }));
  },
  
  clearCart: () => set({ cart: [] }),
  
  getCartTotal: () => {
    return get().cart.reduce((total, item) => 
      total + (item.product.price * item.quantity), 0
    );
  },
  
  createInvoice: (assignedTo, assignedToName, createdBy, createdByName, notes) => {
    const cart = get().cart;
    const items: InvoiceItem[] = cart.map((item, index) => ({
      id: `item-${Date.now()}-${index}`,
      productId: item.product.id,
      productName: item.product.name,
      sku: item.product.sku,
      quantity: item.quantity,
      unitPrice: item.product.price,
      subtotal: item.product.price * item.quantity,
      scannedAt: item.scannedAt,
    }));
    
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2024-${String(invoiceCounter++).padStart(3, '0')}`,
      date: new Date(),
      items,
      assignedTo,
      assignedToName,
      total,
      status: 'pending',
      createdBy,
      createdByName,
      warehouseId: 'wh-001',
      notes,
    };
    
    // Update product quantities
    cart.forEach(cartItem => {
      const product = get().products.find(p => p.id === cartItem.product.id);
      if (product) {
        get().updateProductQuantity(
          product.id, 
          product.quantity - cartItem.quantity,
          createdBy,
          createdByName
        );
      }
    });
    
    set((state) => ({
      invoices: [newInvoice, ...state.invoices],
      cart: [],
    }));
    
    return newInvoice;
  },
  
  updateInvoiceStatus: (invoiceId, status) => {
    set((state) => ({
      invoices: state.invoices.map(inv =>
        inv.id === invoiceId ? { ...inv, status } : inv
      ),
    }));
  },
  
  getInvoiceById: (id) => {
    return get().invoices.find(inv => inv.id === id);
  },
  
  getDashboardStats: () => {
    const products = get().products;
    const invoices = get().invoices;
    const logs = get().logs;
    const today = new Date();
    
    const lowStockItems = products.filter(p => p.quantity <= p.minQuantity).length;
    const todayScans = logs.filter(log => 
      log.timestamp.toDateString() === today.toDateString()
    ).length;
    const pendingInvoices = invoices.filter(inv => 
      inv.status === 'pending' || inv.status === 'in_progress'
    ).length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
    
    return {
      totalProducts: products.length,
      lowStockItems,
      todayScans,
      pendingInvoices,
      totalValue,
    };
  },
  
  getLowStockProducts: () => {
    return get().products.filter(p => p.quantity <= p.minQuantity);
  },
  
  getRecentLogs: () => {
    return get().logs.slice(0, 10);
  },
}));