import fs from 'fs';
import path from 'path';
import type { Order, OrderStatus, Phone } from '../src/types/phone.ts';

interface StoreData {
  nextPhoneId: number;
  phones: Phone[];
  orders: Order[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const SEED_PHONES: Phone[] = [
  {
    id: 101,
    sku: 'MRD-IPH-16PM',
    brand: 'Apple',
    name: 'iPhone 16 Pro Max',
    category: 'iPhone',
    condition: 'New',
    basePrice: 1199,
    stock: 21,
    displaySpec: '6.9" Super Retina XDR · 120Hz',
    processorSpec: 'Apple A18 Pro 3nm',
    cameraSpec: '48MP Fusion · 5x Telephoto',
    batterySpec: '33h Video · 25W MagSafe',
    durabilitySpec: 'IP68 · Grade 5 Titanium',
    networkSpec: 'Unlocked 5G · Dual eSIM',
    weightSpec: '227 g',
    summary: 'Aerospace-grade titanium design with Camera Control, 4K 120fps Dolby Vision, and seamless iOS Quick Start eSIM transfer.',
    finishes: [
      { name: 'Desert Titanium', hex: '#C5A992' },
      { name: 'Natural Titanium', hex: '#9A968E' },
      { name: 'Black Titanium', hex: '#1F1F23' },
      { name: 'White Titanium', hex: '#EDEBE6' },
    ],
    storageOptions: [
      { label: '256 GB', delta: 0 },
      { label: '512 GB', delta: 200 },
      { label: '1 TB', delta: 400 },
    ],
    svgPreset: 'iphone-pro',
    isFeatured: true,
    rating: 4.9,
    reviewCount: 418,
  },
  {
    id: 102,
    sku: 'MRD-IPH-16',
    brand: 'Apple',
    name: 'iPhone 16',
    category: 'iPhone',
    condition: 'New',
    basePrice: 799,
    stock: 28,
    displaySpec: '6.1" Super Retina XDR OLED',
    processorSpec: 'Apple A18 3nm',
    cameraSpec: '48MP Fusion · 2x Telephoto',
    batterySpec: '22h Video · MagSafe + USB-C',
    durabilitySpec: 'IP68 · Ceramic Shield',
    networkSpec: 'Unlocked 5G · Dual eSIM',
    weightSpec: '170 g',
    summary: 'Color-infused glass back, customizable Action button, Spatial Photos, and built-in Apple Intelligence.',
    finishes: [
      { name: 'Ultramarine', hex: '#3B5BDB' },
      { name: 'Teal', hex: '#2B8A88' },
      { name: 'White', hex: '#F3F3F1' },
      { name: 'Black', hex: '#1C1C1E' },
    ],
    storageOptions: [
      { label: '128 GB', delta: 0 },
      { label: '256 GB', delta: 100 },
      { label: '512 GB', delta: 300 },
    ],
    svgPreset: 'iphone-standard',
    isFeatured: true,
    rating: 4.8,
    reviewCount: 305,
  },
  {
    id: 103,
    sku: 'MRD-IPH-16E',
    brand: 'Apple',
    name: 'iPhone 16e',
    category: 'iPhone',
    condition: 'New',
    basePrice: 599,
    stock: 25,
    displaySpec: '6.1" Super Retina XDR OLED',
    processorSpec: 'Apple A18 + C1 5G Modem',
    cameraSpec: '48MP 2-in-1 Fusion',
    batterySpec: '26h Video · USB-C',
    durabilitySpec: 'IP68 · Aerospace Aluminum',
    networkSpec: 'Unlocked 5G · Dual eSIM',
    weightSpec: '167 g',
    summary: 'Accessible entry into the A18 iOS generation with Face ID, Action button, and standout all-day battery endurance.',
    finishes: [
      { name: 'Matte White', hex: '#F4F3EF' },
      { name: 'Matte Black', hex: '#1F1F21' },
    ],
    storageOptions: [
      { label: '128 GB', delta: 0 },
      { label: '256 GB', delta: 100 },
    ],
    svgPreset: 'iphone-standard',
    isFeatured: false,
    rating: 4.8,
    reviewCount: 142,
  },
  {
    id: 104,
    sku: 'MRD-IPH-15PR',
    brand: 'Apple',
    name: 'iPhone 15 Pro Certified',
    category: 'iPhone',
    condition: 'Certified Refurbished',
    basePrice: 829,
    stock: 14,
    displaySpec: '6.1" LTPO Super Retina · 120Hz',
    processorSpec: 'Apple A17 Pro 3nm',
    cameraSpec: '48MP ProRAW · 3x Optical',
    batterySpec: '100% New Cell · USB-C 10Gbps',
    durabilitySpec: 'IP68 · Brushed Titanium',
    networkSpec: 'Unlocked 5G · Dual eSIM',
    weightSpec: '187 g',
    summary: 'Meridian 72-point lab inspected iPhone 15 Pro with fresh OEM battery cell, Titanium chassis, and 24-month warranty.',
    finishes: [
      { name: 'Blue Titanium', hex: '#374151' },
      { name: 'Natural Titanium', hex: '#9A968E' },
    ],
    storageOptions: [
      { label: '128 GB', delta: 0 },
      { label: '256 GB', delta: 100 },
      { label: '512 GB', delta: 240 },
    ],
    svgPreset: 'iphone-pro',
    isFeatured: false,
    rating: 4.9,
    reviewCount: 276,
  },
  {
    id: 1,
    sku: 'MRD-FLG-16T',
    brand: 'Apex',
    name: 'Apex 16 Titanium Pro',
    category: 'Flagship',
    condition: 'New',
    basePrice: 1199,
    stock: 18,
    displaySpec: '6.7" LTPO OLED · 120Hz',
    processorSpec: 'A18 Neural 3nm',
    cameraSpec: '48MP Triple · 5x Periscope',
    batterySpec: '4,685 mAh · 45W USB-C',
    durabilitySpec: 'IP68 · Grade 5 Titanium',
    networkSpec: 'Unlocked 5G · Dual eSIM',
    weightSpec: '221 g',
    summary: 'Machined Grade 5 titanium frame with tetraprism 5x optical telephoto and ProRAW studio capture.',
    finishes: [
      { name: 'Natural Titanium', hex: '#9A968E' },
      { name: 'Obsidian Black', hex: '#1C1C1E' },
      { name: 'Desert Stone', hex: '#C9B9A6' },
    ],
    storageOptions: [
      { label: '256 GB', delta: 0 },
      { label: '512 GB', delta: 200 },
      { label: '1 TB', delta: 400 },
    ],
    imageUrl: '/src/assets/images/phone_flagship_titanium_1796037837909.jpg',
    isFeatured: true,
    rating: 4.9,
    reviewCount: 214,
  },
  {
    id: 2,
    sku: 'MRD-FLD-7Z',
    brand: 'Veloce',
    name: 'Veloce Fold Studio',
    category: 'Foldable',
    condition: 'New',
    basePrice: 1699,
    stock: 9,
    displaySpec: '7.8" Dual LTPO AMOLED',
    processorSpec: 'Snapdragon 8 Elite',
    cameraSpec: '50MP Triple · OIS',
    batterySpec: '5,000 mAh · 67W Fast',
    durabilitySpec: 'IPX8 · Carbon Hinge',
    networkSpec: 'Unlocked 5G · Wi-Fi 7',
    weightSpec: '239 g',
    summary: 'Ultra-thin 9.2mm book-style foldable engineered for multi-window productivity and precision stylus input.',
    finishes: [
      { name: 'Graphite Matte', hex: '#2F3136' },
      { name: 'Silver Alloy', hex: '#C7CCD1' },
    ],
    storageOptions: [
      { label: '512 GB', delta: 0 },
      { label: '1 TB', delta: 240 },
    ],
    imageUrl: '/src/assets/images/phone_foldable_dual_1796037838004.jpg',
    isFeatured: true,
    rating: 4.8,
    reviewCount: 96,
  },
  {
    id: 3,
    sku: 'MRD-RGD-X9',
    brand: 'TerraCore',
    name: 'TerraCore Ridge X9',
    category: 'Rugged',
    condition: 'New',
    basePrice: 749,
    stock: 24,
    displaySpec: '6.5" Gorilla Victus 2',
    processorSpec: 'Dimensity 8350 5G',
    cameraSpec: '64MP Night Vision + Thermal',
    batterySpec: '10,800 mAh · 66W',
    durabilitySpec: 'IP69K · MIL-STD-810H',
    networkSpec: 'Unlocked 5G · Dual SIM',
    weightSpec: '340 g',
    summary: 'Submersible field device with integrated thermal imaging sensor, glove-touch glass, and 4-day battery reserve.',
    finishes: [
      { name: 'Slate Armor', hex: '#353B42' },
      { name: 'Expedition Olive', hex: '#4C5642' },
    ],
    storageOptions: [
      { label: '256 GB', delta: 0 },
      { label: '512 GB', delta: 120 },
    ],
    imageUrl: '/src/assets/images/phone_rugged_armor_1796037838065.jpg',
    isFeatured: true,
    rating: 4.9,
    reviewCount: 158,
  },
  {
    id: 4,
    sku: 'MRD-GAM-R8',
    brand: 'Kuro',
    name: 'Kuro Blade 9 Pro',
    category: 'Gaming',
    condition: 'New',
    basePrice: 899,
    stock: 14,
    displaySpec: '6.8" AMOLED · 165Hz',
    processorSpec: 'Snapdragon 8 Elite OC',
    cameraSpec: '50MP OIS Main + 16MP',
    batterySpec: '6,500 mAh · 120W',
    durabilitySpec: 'IP54 · Vapor Chamber',
    networkSpec: 'Unlocked 5G · 960Hz Touch',
    weightSpec: '228 g',
    summary: 'Active copper cooling duct, 520Hz ultrasonic shoulder triggers, and zero-notch 165Hz esports display.',
    finishes: [
      { name: 'Graphite Copper', hex: '#2A2A2D' },
      { name: 'Arctic Alloy', hex: '#D4D7DD' },
    ],
    storageOptions: [
      { label: '256 GB', delta: 0 },
      { label: '512 GB', delta: 150 },
      { label: '1 TB', delta: 300 },
    ],
    imageUrl: '/src/assets/images/phone_gaming_pro_1796037839046.jpg',
    isFeatured: true,
    rating: 4.7,
    reviewCount: 132,
  },
  {
    id: 5,
    sku: 'MRD-CMP-S4',
    brand: 'Nordic',
    name: 'Nordic Palm S4',
    category: 'Compact',
    condition: 'New',
    basePrice: 699,
    stock: 22,
    displaySpec: '5.9" OLED · 120Hz',
    processorSpec: 'Snapdragon 8 Gen 3',
    cameraSpec: '50MP Gimbal OIS Dual',
    batterySpec: '4,300 mAh · 30W',
    durabilitySpec: 'IP68 · Ceramic Back',
    networkSpec: 'Unlocked 5G · eSIM',
    weightSpec: '164 g',
    summary: 'Effortless one-handed 146mm ceramic footprint paired with flagship silicon and 6-axis gimbal stabilization.',
    finishes: [
      { name: 'Chalk Ceramic', hex: '#F2F0EB' },
      { name: 'Cobalt Ink', hex: '#1E3A8A' },
    ],
    storageOptions: [
      { label: '128 GB', delta: 0 },
      { label: '256 GB', delta: 80 },
    ],
    imageUrl: '/src/assets/images/phone_compact_minimal_1796037838815.jpg',
    isFeatured: true,
    rating: 4.8,
    reviewCount: 189,
  },
  {
    id: 6,
    sku: 'MRD-FLG-LM1',
    brand: 'Lumix',
    name: 'Lumix Optics One',
    category: 'Flagship',
    condition: 'New',
    basePrice: 1299,
    stock: 11,
    displaySpec: '6.73" 2K LTPO · 120Hz',
    processorSpec: 'Snapdragon 8 Elite',
    cameraSpec: '1-Inch 50MP Variable Aperture',
    batterySpec: '5,300 mAh · 90W',
    durabilitySpec: 'IP68 · Vegan Leather',
    networkSpec: 'Unlocked 5G · Wi-Fi 7',
    weightSpec: '224 g',
    summary: 'Full 1-inch type optical sensor with physical variable f/1.4–f/4.0 aperture blades and RAW DNG workflow.',
    finishes: [
      { name: 'Studio Black', hex: '#18181B' },
      { name: 'Silver Chrome', hex: '#D4D4D8' },
    ],
    storageOptions: [
      { label: '256 GB', delta: 0 },
      { label: '512 GB', delta: 180 },
    ],
    svgPreset: 'camera-pro',
    isFeatured: false,
    rating: 4.9,
    reviewCount: 74,
  },
  {
    id: 7,
    sku: 'MRD-FLD-FP2',
    brand: 'Veloce',
    name: 'Veloce Flip Pocket',
    category: 'Foldable',
    condition: 'New',
    basePrice: 999,
    stock: 16,
    displaySpec: '6.9" Inner + 3.6" Cover',
    processorSpec: 'Snapdragon 8s Gen 3',
    cameraSpec: '50MP FlexCam Dual',
    batterySpec: '4,200 mAh · 45W',
    durabilitySpec: 'IP48 · Armor Aluminum',
    networkSpec: 'Unlocked 5G · eSIM',
    weightSpec: '187 g',
    summary: 'Clamshell pocket foldable with full-app outer cover screen and hands-free 90-degree tabletop tripod mode.',
    finishes: [
      { name: 'Anodized Slate', hex: '#3F3F46' },
      { name: 'Warm Quartz', hex: '#E4DFD7' },
    ],
    storageOptions: [
      { label: '256 GB', delta: 0 },
      { label: '512 GB', delta: 140 },
    ],
    svgPreset: 'flip-clamshell',
    isFeatured: false,
    rating: 4.6,
    reviewCount: 112,
  },
  {
    id: 8,
    sku: 'MRD-RGD-SL5',
    brand: 'TerraCore',
    name: 'TerraCore SatLink 5G',
    category: 'Rugged',
    condition: 'New',
    basePrice: 1099,
    stock: 7,
    displaySpec: '6.3" Sunlight IPS 1200nits',
    processorSpec: 'Qualcomm QCM6490',
    cameraSpec: '48MP + Macro Inspection',
    batterySpec: '8,000 mAh Swappable',
    durabilitySpec: 'IP69K · -30°C Rated',
    networkSpec: '5G + Two-Way Satellite',
    weightSpec: '310 g',
    summary: 'Two-way NTN satellite messaging phone with hot-swappable battery pack for remote maritime and alpine teams.',
    finishes: [
      { name: 'Rescue Amber', hex: '#B45309' },
      { name: 'Carbon Matte', hex: '#27272A' },
    ],
    storageOptions: [
      { label: '256 GB', delta: 0 },
    ],
    svgPreset: 'satellite-rugged',
    isFeatured: false,
    rating: 4.8,
    reviewCount: 43,
  },
  {
    id: 9,
    sku: 'MRD-GAM-P14',
    brand: 'Kuro',
    name: 'Kuro Pulse 144',
    category: 'Gaming',
    condition: 'Certified Refurbished',
    basePrice: 549,
    stock: 13,
    displaySpec: '6.78" AMOLED · 144Hz',
    processorSpec: 'Snapdragon 8 Gen 2',
    cameraSpec: '50MP Sony IMX890',
    batterySpec: '5,500 mAh · 80W',
    durabilitySpec: 'IP54 · Dual USB-C',
    networkSpec: 'Unlocked 5G · Wi-Fi 6E',
    weightSpec: '215 g',
    summary: 'Factory-reconditioned competitive gaming phone with side-mounted charge port and bypass power delivery.',
    finishes: [
      { name: 'Titanium Grey', hex: '#52525B' },
    ],
    storageOptions: [
      { label: '256 GB', delta: 0 },
      { label: '512 GB', delta: 100 },
    ],
    svgPreset: 'gaming-trigger',
    isFeatured: false,
    rating: 4.7,
    reviewCount: 81,
  },
  {
    id: 10,
    sku: 'MRD-CMP-EP1',
    brand: 'Nordic',
    name: 'Nordic Paper E1',
    category: 'Compact',
    condition: 'New',
    basePrice: 379,
    stock: 19,
    displaySpec: '6.1" Carta 1300 E-Ink',
    processorSpec: 'Octa-Core Low Power',
    cameraSpec: '16MP Document Scan',
    batterySpec: '3,950 mAh · 7-Day Life',
    durabilitySpec: 'IP67 · Anti-Glare Etched',
    networkSpec: 'Unlocked 5G · microSD',
    weightSpec: '148 g',
    summary: 'Paper-like daylight-readable E-Ink smartphone engineered for deep focus, reading, and multi-day endurance.',
    finishes: [
      { name: 'Paper Chalk', hex: '#EFECE6' },
      { name: 'Ink Slate', hex: '#27272A' },
    ],
    storageOptions: [
      { label: '128 GB', delta: 0 },
    ],
    svgPreset: 'eink-minimal',
    isFeatured: false,
    rating: 4.7,
    reviewCount: 64,
  },
  {
    id: 11,
    sku: 'MRD-CLS-4G',
    brand: 'Hearth',
    name: 'Hearth Signal 4G Classic',
    category: 'Classic',
    condition: 'New',
    basePrice: 149,
    stock: 45,
    displaySpec: '2.8" IPS + Tactile Keys',
    processorSpec: 'Unisoc T117 4G LTE',
    cameraSpec: '5MP Utility Lens',
    batterySpec: '2,200 mAh Removable',
    durabilitySpec: 'Polycarbonate · 2m Drop',
    networkSpec: '4G VoLTE · Dual Nano-SIM',
    weightSpec: '112 g',
    summary: 'Distraction-free tactile keypad phone with crisp VoLTE voice, 3.5mm jack, FM radio, and 14-day standby.',
    finishes: [
      { name: 'Matte Charcoal', hex: '#27272A' },
      { name: 'Warm Sand', hex: '#D6CFC2' },
    ],
    storageOptions: [
      { label: '32 GB', delta: 0 },
    ],
    svgPreset: 'keypad-classic',
    isFeatured: false,
    rating: 4.5,
    reviewCount: 207,
  },
  {
    id: 12,
    sku: 'MRD-FLG-15R',
    brand: 'Apex',
    name: 'Apex 15 Pro Certified',
    category: 'Flagship',
    condition: 'Certified Refurbished',
    basePrice: 789,
    stock: 15,
    displaySpec: '6.1" OLED · 120Hz',
    processorSpec: 'A17 Pro 3nm',
    cameraSpec: '48MP Triple · 3x Optical',
    batterySpec: '100% New Cell · 27W',
    durabilitySpec: 'IP68 · Brushed Titanium',
    networkSpec: 'Unlocked 5G · Dual eSIM',
    weightSpec: '187 g',
    summary: '72-point Meridian lab inspected flagship with brand-new OEM battery cell and full 24-month hardware warranty.',
    finishes: [
      { name: 'Blue Titanium', hex: '#334155' },
      { name: 'Natural Titanium', hex: '#9A968E' },
    ],
    storageOptions: [
      { label: '128 GB', delta: 0 },
      { label: '256 GB', delta: 90 },
      { label: '512 GB', delta: 210 },
    ],
    svgPreset: 'refurbished-pro',
    isFeatured: false,
    rating: 4.8,
    reviewCount: 319,
  },
];

const SEED_ORDERS: Order[] = [
  {
    orderNumber: 'MRD-1042',
    customerName: 'Elena Vance',
    customerEmail: 'elena.vance@example.com',
    customerPhone: '+1 (415) 555-0194',
    shippingAddress: '742 Evergreen Terrace, San Francisco, CA',
    postalCode: '94107',
    paymentMethod: 'Card',
    subtotal: 1399,
    shippingFee: 0,
    taxAmount: 111.92,
    totalAmount: 1510.92,
    status: 'Shipped',
    createdAt: '2026-11-28T14:22:00Z',
    items: [
      {
        phoneId: 1,
        phoneName: 'Apex 16 Titanium Pro',
        selectedFinish: 'Natural Titanium',
        selectedStorage: '512 GB',
        unitPrice: 1399,
        quantity: 1,
      },
    ],
  },
];

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      nextPhoneId: 105,
      phones: SEED_PHONES,
      orders: SEED_ORDERS,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const data = JSON.parse(raw) as StoreData;

  // Non-destructive sync: ensure any newly added seed iPhone models appear in existing store.json
  const existingSkus = new Set(data.phones.map((p) => p.sku));
  const missingSeeds = SEED_PHONES.filter((s) => !existingSkus.has(s.sku));
  if (missingSeeds.length > 0) {
    data.phones = [...missingSeeds, ...data.phones];
    const maxId = data.phones.reduce((m, p) => Math.max(m, p.id), 0);
    data.nextPhoneId = Math.max(data.nextPhoneId || 1, maxId + 1);
    saveStore(data);
  }
  return data;
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export function listPhones(filters: {
  category?: string;
  brand?: string;
  condition?: string;
  q?: string;
  sort?: string;
}): Phone[] {
  const store = ensureStore();
  let items = [...store.phones];

  if (filters.category && filters.category !== 'All') {
    items = items.filter((p) => p.category === filters.category);
  }
  if (filters.brand && filters.brand !== 'All') {
    items = items.filter((p) => p.brand === filters.brand);
  }
  if (filters.condition && filters.condition !== 'All') {
    items = items.filter((p) => p.condition === filters.condition);
  }
  if (filters.q && filters.q.trim() !== '') {
    const needle = filters.q.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.brand.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle) ||
        p.processorSpec.toLowerCase().includes(needle) ||
        p.summary.toLowerCase().includes(needle)
    );
  }

  switch (filters.sort) {
    case 'price_asc':
      items.sort((a, b) => a.basePrice - b.basePrice);
      break;
    case 'price_desc':
      items.sort((a, b) => b.basePrice - a.basePrice);
      break;
    case 'rating':
      items.sort((a, b) => b.rating - a.rating);
      break;
    default:
      items.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.id - b.id);
  }

  return items;
}

export function addPhone(input: Omit<Phone, 'id' | 'rating' | 'reviewCount'>): Phone {
  const store = ensureStore();
  const phone: Phone = {
    ...input,
    id: store.nextPhoneId++,
    rating: 5.0,
    reviewCount: 1,
  };
  store.phones.unshift(phone);
  saveStore(store);
  return phone;
}

export function updatePhone(id: number, patch: Partial<Pick<Phone, 'basePrice' | 'stock'>>): Phone | null {
  const store = ensureStore();
  const phone = store.phones.find((p) => p.id === id);
  if (!phone) return null;
  if (typeof patch.basePrice === 'number' && Number.isFinite(patch.basePrice)) {
    phone.basePrice = Math.max(0, patch.basePrice);
  }
  if (typeof patch.stock === 'number' && Number.isFinite(patch.stock)) {
    phone.stock = Math.max(0, Math.floor(patch.stock));
  }
  saveStore(store);
  return phone;
}

export function deletePhone(id: number): boolean {
  const store = ensureStore();
  const before = store.phones.length;
  store.phones = store.phones.filter((p) => p.id !== id);
  if (store.phones.length === before) return false;
  saveStore(store);
  return true;
}

export function listOrders(): Order[] {
  const store = ensureStore();
  return [...store.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const store = ensureStore();
  const normalized = orderNumber.trim().toUpperCase();
  return store.orders.find((o) => o.orderNumber.toUpperCase() === normalized) || null;
}

export function createOrder(payload: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  postalCode: string;
  paymentMethod: Order['paymentMethod'];
  items: Array<{
    phoneId: number;
    selectedFinish: string;
    selectedStorage: string;
    quantity: number;
  }>;
}): { order?: Order; error?: string; status?: number } {
  const store = ensureStore();
  if (!payload.items || payload.items.length === 0) {
    return { error: 'Shopping bag cannot be empty.', status: 422 };
  }

  let subtotal = 0;
  const verifiedItems: Order['items'] = [];

  for (const reqItem of payload.items) {
    const phone = store.phones.find((p) => p.id === reqItem.phoneId);
    if (!phone) {
      return { error: `Phone #${reqItem.phoneId} is no longer available.`, status: 404 };
    }
    const qty = Math.max(1, Math.floor(reqItem.quantity));
    if (phone.stock < qty) {
      return { error: `Only ${phone.stock} units left for ${phone.name}.`, status: 409 };
    }
    const storageMatch = phone.storageOptions.find((s) => s.label === reqItem.selectedStorage);
    const delta = storageMatch ? storageMatch.delta : 0;
    const unitPrice = phone.basePrice + delta;
    subtotal += unitPrice * qty;

    verifiedItems.push({
      phoneId: phone.id,
      phoneName: phone.name,
      selectedFinish: reqItem.selectedFinish || phone.finishes[0]?.name || 'Standard',
      selectedStorage: reqItem.selectedStorage || phone.storageOptions[0]?.label || 'Standard',
      unitPrice,
      quantity: qty,
    });
  }

  // Deduct stock after verifying all line items
  for (const vi of verifiedItems) {
    const phone = store.phones.find((p) => p.id === vi.phoneId);
    if (phone) {
      phone.stock -= vi.quantity;
    }
  }

  const shippingFee = subtotal >= 500 ? 0 : 19;
  const taxAmount = Number((subtotal * 0.08).toFixed(2));
  const totalAmount = Number((subtotal + shippingFee + taxAmount).toFixed(2));
  const orderNumber = `MRD-${Math.floor(2000 + Math.random() * 7999)}`;

  const order: Order = {
    orderNumber,
    customerName: payload.customerName.trim(),
    customerEmail: payload.customerEmail.trim(),
    customerPhone: payload.customerPhone.trim(),
    shippingAddress: payload.shippingAddress.trim(),
    postalCode: payload.postalCode.trim(),
    paymentMethod: payload.paymentMethod || 'Card',
    subtotal,
    shippingFee,
    taxAmount,
    totalAmount,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
    items: verifiedItems,
  };

  store.orders.unshift(order);
  saveStore(store);
  return { order };
}

export function updateOrderStatus(orderNumber: string, status: OrderStatus): Order | null {
  const store = ensureStore();
  const order = store.orders.find((o) => o.orderNumber.toUpperCase() === orderNumber.trim().toUpperCase());
  if (!order) return null;
  order.status = status;
  saveStore(store);
  return order;
}

export function getPhpSourceFiles(): Array<{ path: string; language: string; content: string }> {
  const phpRoot = path.resolve(process.cwd(), 'php-system');
  const results: Array<{ path: string; language: string; content: string }> = [];

  function walk(dir: string) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const rel = path.relative(phpRoot, full).replace(/\\/g, '/');
        const ext = path.extname(entry.name).slice(1).toLowerCase();
        const language = ext === 'js' ? 'javascript' : ext === 'md' ? 'markdown' : ext;
        results.push({
          path: rel,
          language,
          content: fs.readFileSync(full, 'utf8'),
        });
      }
    }
  }

  walk(phpRoot);
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

// Pure-Node uncompressed ZIP archive builder (CRC32 + Store method)
function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function buildPhpZipArchive(): Buffer {
  const files = getPhpSourceFiles();
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(`meridian-mobile-php/${file.path}`, 'utf8');
    const dataBuf = Buffer.from(file.content, 'utf8');
    const crc = crc32(dataBuf);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(dataBuf.length, 18);
    localHeader.writeUInt32LE(dataBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, dataBuf);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(dataBuf.length, 20);
    centralHeader.writeUInt32LE(dataBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + dataBuf.length;
  }

  const centralSize = centralParts.reduce((acc, b) => acc + b.length, 0);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(files.length, 8);
  endRecord.writeUInt16LE(files.length, 10);
  endRecord.writeUInt32LE(centralSize, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, endRecord]);
}
