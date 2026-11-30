export type PhoneCategory =
  | 'iPhone'
  | 'Flagship'
  | 'Foldable'
  | 'Rugged'
  | 'Gaming'
  | 'Compact'
  | 'Classic';

export type PhoneCondition = 'New' | 'Certified Refurbished';

export type PaymentMethod = 'Apple Pay' | 'Card' | 'Cash on Delivery' | 'Bank Transfer';

export type OrderStatus =
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface PhoneFinish {
  name: string;
  hex: string;
}

export interface StorageOption {
  label: string;
  delta: number;
}

export type SvgHardwarePreset =
  | 'iphone-pro'
  | 'iphone-standard'
  | 'camera-pro'
  | 'flip-clamshell'
  | 'satellite-rugged'
  | 'gaming-trigger'
  | 'eink-minimal'
  | 'keypad-classic'
  | 'refurbished-pro';

export interface Phone {
  id: number;
  sku: string;
  brand: string;
  name: string;
  category: PhoneCategory;
  condition: PhoneCondition;
  basePrice: number;
  stock: number;
  displaySpec: string;
  processorSpec: string;
  cameraSpec: string;
  batterySpec: string;
  durabilitySpec: string;
  networkSpec: string;
  weightSpec: string;
  summary: string;
  finishes: PhoneFinish[];
  storageOptions: StorageOption[];
  imageUrl?: string;
  svgPreset?: SvgHardwarePreset;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
}

export interface BagItem {
  phoneId: number;
  sku: string;
  brand: string;
  name: string;
  selectedFinish: string;
  selectedStorage: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
  svgPreset?: SvgHardwarePreset;
}

export interface OrderItem {
  phoneId: number;
  phoneName: string;
  selectedFinish: string;
  selectedStorage: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface PhpSourceFile {
  path: string;
  language: string;
  content: string;
}
