import { and, asc, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { chatMessages, orderItems, orders, phones } from './schema.ts';
import type {
  Order,
  OrderStatus,
  PaymentMethod,
  Phone,
  PhoneCategory,
  PhoneCondition,
  SvgHardwarePreset,
} from '../types/phone.ts';

type SeedPhoneRow = Omit<Phone, 'id'>;

const SEED_PHONES: SeedPhoneRow[] = [
  {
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
    summary:
      'Aerospace-grade titanium design with Camera Control, 4K 120fps Dolby Vision, and seamless iOS Quick Start eSIM transfer.',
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
    summary:
      'Color-infused glass back, customizable Action button, Spatial Photos, and built-in Apple Intelligence.',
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
    summary:
      'Accessible entry into the A18 iOS generation with Face ID, Action button, and standout all-day battery endurance.',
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
    summary:
      'Meridian 72-point lab inspected iPhone 15 Pro with fresh OEM battery cell, Titanium chassis, and 24-month warranty.',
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
    summary:
      'Machined Grade 5 titanium frame with tetraprism 5x optical telephoto and ProRAW studio capture.',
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
    summary:
      'Ultra-thin 9.2mm book-style foldable engineered for multi-window productivity and precision stylus input.',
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
    summary:
      'Submersible field device with integrated thermal imaging sensor, glove-touch glass, and 4-day battery reserve.',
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
    summary:
      'Active copper cooling duct, 520Hz ultrasonic shoulder triggers, and zero-notch 165Hz esports display.',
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
    summary:
      'Effortless one-handed 146mm ceramic footprint paired with flagship silicon and 6-axis gimbal stabilization.',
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
    summary:
      'Full 1-inch type optical sensor with physical variable f/1.4–f/4.0 aperture blades and RAW DNG workflow.',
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
    summary:
      'Clamshell pocket foldable with full-app outer cover screen and hands-free 90-degree tabletop tripod mode.',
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
    summary:
      'Two-way NTN satellite messaging phone with hot-swappable battery pack for remote maritime and alpine teams.',
    finishes: [
      { name: 'Rescue Amber', hex: '#B45309' },
      { name: 'Carbon Matte', hex: '#27272A' },
    ],
    storageOptions: [{ label: '256 GB', delta: 0 }],
    svgPreset: 'satellite-rugged',
    isFeatured: false,
    rating: 4.8,
    reviewCount: 43,
  },
  {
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
    summary:
      'Factory-reconditioned competitive gaming phone with side-mounted charge port and bypass power delivery.',
    finishes: [{ name: 'Titanium Grey', hex: '#52525B' }],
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
    summary:
      'Paper-like daylight-readable E-Ink smartphone engineered for deep focus, reading, and multi-day endurance.',
    finishes: [
      { name: 'Paper Chalk', hex: '#EFECE6' },
      { name: 'Ink Slate', hex: '#27272A' },
    ],
    storageOptions: [{ label: '128 GB', delta: 0 }],
    svgPreset: 'eink-minimal',
    isFeatured: false,
    rating: 4.7,
    reviewCount: 64,
  },
  {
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
    summary:
      'Distraction-free tactile keypad phone with crisp VoLTE voice, 3.5mm jack, FM radio, and 14-day standby.',
    finishes: [
      { name: 'Matte Charcoal', hex: '#27272A' },
      { name: 'Warm Sand', hex: '#D6CFC2' },
    ],
    storageOptions: [{ label: '32 GB', delta: 0 }],
    svgPreset: 'keypad-classic',
    isFeatured: false,
    rating: 4.5,
    reviewCount: 207,
  },
  {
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
    summary:
      '72-point Meridian lab inspected flagship with brand-new OEM battery cell and full 24-month hardware warranty.',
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

let seedPromise: Promise<void> | null = null;

async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const existing = await db.select({ id: phones.id }).from(phones).limit(1);
      if (existing.length === 0) {
        await db.insert(phones).values(SEED_PHONES).onConflictDoNothing({ target: phones.sku });
      }
      const existingOrder = await db
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.orderNumber, 'MRD-1042'))
        .limit(1);

      if (existingOrder.length === 0) {
        const iphone = await db
          .select()
          .from(phones)
          .where(eq(phones.sku, 'MRD-IPH-16PM'))
          .limit(1);
        const firstPhone = iphone[0];
        if (firstPhone) {
          const [insertedOrder] = await db
            .insert(orders)
            .values({
              orderNumber: 'MRD-1042',
              customerName: 'Elena Vance',
              customerEmail: 'elena.vance@example.com',
              customerPhone: '+1 (415) 555-0194',
              shippingAddress: '742 Evergreen Terrace, San Francisco, CA',
              postalCode: '94107',
              paymentMethod: 'Apple Pay',
              subtotal: 1399,
              shippingFee: 0,
              taxAmount: 111.92,
              totalAmount: 1510.92,
              status: 'Shipped',
            })
            .onConflictDoNothing({ target: orders.orderNumber })
            .returning();

          if (insertedOrder) {
            await db.insert(orderItems).values({
              orderId: insertedOrder.id,
              phoneId: firstPhone.id,
              phoneName: firstPhone.name,
              selectedFinish: 'Desert Titanium',
              selectedStorage: '512 GB',
              unitPrice: 1399,
              quantity: 1,
            });
          }
        }
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

function mapPhoneRow(row: typeof phones.$inferSelect): Phone {
  return {
    id: row.id,
    sku: row.sku,
    brand: row.brand,
    name: row.name,
    category: row.category as PhoneCategory,
    condition: row.condition as PhoneCondition,
    basePrice: row.basePrice,
    stock: row.stock,
    displaySpec: row.displaySpec,
    processorSpec: row.processorSpec,
    cameraSpec: row.cameraSpec,
    batterySpec: row.batterySpec,
    durabilitySpec: row.durabilitySpec,
    networkSpec: row.networkSpec,
    weightSpec: row.weightSpec,
    summary: row.summary,
    finishes: row.finishes,
    storageOptions: row.storageOptions,
    imageUrl: row.imageUrl ?? undefined,
    svgPreset: (row.svgPreset as SvgHardwarePreset | null) ?? undefined,
    isFeatured: row.isFeatured,
    rating: row.rating,
    reviewCount: row.reviewCount,
  };
}

export async function listPhonesDb(filters: {
  category?: string;
  brand?: string;
  condition?: string;
  q?: string;
  sort?: string;
}): Promise<Phone[]> {
  try {
    await ensureSeeded();
    const conditions = [];

    if (filters.category && filters.category !== 'All') {
      conditions.push(eq(phones.category, filters.category));
    }
    if (filters.brand && filters.brand !== 'All') {
      conditions.push(eq(phones.brand, filters.brand));
    }
    if (filters.condition && filters.condition !== 'All') {
      conditions.push(eq(phones.condition, filters.condition));
    }
    if (filters.q && filters.q.trim() !== '') {
      const pattern = `%${filters.q.trim()}%`;
      conditions.push(
        or(
          ilike(phones.name, pattern),
          ilike(phones.brand, pattern),
          ilike(phones.category, pattern),
          ilike(phones.processorSpec, pattern),
          ilike(phones.summary, pattern)
        )
      );
    }

    const orderBy =
      filters.sort === 'price_asc'
        ? [asc(phones.basePrice)]
        : filters.sort === 'price_desc'
          ? [desc(phones.basePrice)]
          : filters.sort === 'rating'
            ? [desc(phones.rating)]
            : [desc(phones.isFeatured), asc(phones.id)];

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(phones)
            .where(and(...conditions))
            .orderBy(...orderBy)
        : await db
            .select()
            .from(phones)
            .orderBy(...orderBy);

    return rows.map(mapPhoneRow);
  } catch (error) {
    console.error('Database listPhonesDb failed:', error);
    throw new Error('Unable to load phone catalog right now.', { cause: error });
  }
}

export async function addPhoneDb(input: Omit<Phone, 'id' | 'rating' | 'reviewCount'>): Promise<Phone> {
  try {
    const [inserted] = await db
      .insert(phones)
      .values({
        sku: input.sku,
        brand: input.brand,
        name: input.name,
        category: input.category,
        condition: input.condition,
        basePrice: input.basePrice,
        stock: input.stock,
        displaySpec: input.displaySpec,
        processorSpec: input.processorSpec,
        cameraSpec: input.cameraSpec,
        batterySpec: input.batterySpec,
        durabilitySpec: input.durabilitySpec,
        networkSpec: input.networkSpec,
        weightSpec: input.weightSpec,
        summary: input.summary,
        finishes: input.finishes,
        storageOptions: input.storageOptions,
        imageUrl: input.imageUrl ?? null,
        svgPreset: input.svgPreset ?? null,
        isFeatured: input.isFeatured,
        rating: 5.0,
        reviewCount: 1,
      })
      .returning();

    return mapPhoneRow(inserted);
  } catch (error) {
    console.error('Database addPhoneDb failed:', error);
    throw new Error('Unable to save phone model. Verify SKU is unique.', { cause: error });
  }
}

export async function updatePhoneDb(
  id: number,
  patch: Partial<Pick<Phone, 'basePrice' | 'stock'>>
): Promise<Phone | null> {
  try {
    const updateSet: { basePrice?: number; stock?: number } = {};
    if (typeof patch.basePrice === 'number' && Number.isFinite(patch.basePrice)) {
      updateSet.basePrice = Math.max(0, patch.basePrice);
    }
    if (typeof patch.stock === 'number' && Number.isFinite(patch.stock)) {
      updateSet.stock = Math.max(0, Math.floor(patch.stock));
    }
    const [updated] = await db
      .update(phones)
      .set(updateSet)
      .where(eq(phones.id, id))
      .returning();

    return updated ? mapPhoneRow(updated) : null;
  } catch (error) {
    console.error('Database updatePhoneDb failed:', error);
    throw new Error('Unable to update inventory record.', { cause: error });
  }
}

export async function deletePhoneDb(id: number): Promise<boolean> {
  try {
    const deleted = await db.delete(phones).where(eq(phones.id, id)).returning({ id: phones.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database deletePhoneDb failed:', error);
    throw new Error('Cannot remove phone referenced by existing orders.', { cause: error });
  }
}

export async function listOrdersDb(filterUserUid?: string): Promise<Order[]> {
  try {
    await ensureSeeded();
    const orderRows = filterUserUid
      ? await db
          .select()
          .from(orders)
          .where(eq(orders.userUid, filterUserUid))
          .orderBy(desc(orders.createdAt))
      : await db.select().from(orders).orderBy(desc(orders.createdAt));

    const results: Order[] = [];
    for (const row of orderRows) {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, row.id));
      results.push({
        orderNumber: row.orderNumber,
        customerName: row.customerName,
        customerEmail: row.customerEmail,
        customerPhone: row.customerPhone,
        shippingAddress: row.shippingAddress,
        postalCode: row.postalCode,
        paymentMethod: row.paymentMethod as PaymentMethod,
        subtotal: row.subtotal,
        shippingFee: row.shippingFee,
        taxAmount: row.taxAmount,
        totalAmount: row.totalAmount,
        status: row.status as OrderStatus,
        createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString(),
        items: items.map((i) => ({
          phoneId: i.phoneId,
          phoneName: i.phoneName,
          selectedFinish: i.selectedFinish,
          selectedStorage: i.selectedStorage,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
        })),
      });
    }
    return results;
  } catch (error) {
    console.error('Database listOrdersDb failed:', error);
    throw new Error('Unable to fetch orders.', { cause: error });
  }
}

export async function getOrderByNumberDb(orderNumber: string): Promise<(Order & { userUid?: string | null }) | null> {
  try {
    await ensureSeeded();
    const normalized = orderNumber.trim().toUpperCase();
    const [row] = await db
      .select()
      .from(orders)
      .where(ilike(orders.orderNumber, normalized))
      .limit(1);

    if (!row) return null;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, row.id));
    return {
      userUid: row.userUid,
      orderNumber: row.orderNumber,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      customerPhone: row.customerPhone,
      shippingAddress: row.shippingAddress,
      postalCode: row.postalCode,
      paymentMethod: row.paymentMethod as PaymentMethod,
      subtotal: row.subtotal,
      shippingFee: row.shippingFee,
      taxAmount: row.taxAmount,
      totalAmount: row.totalAmount,
      status: row.status as OrderStatus,
      createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString(),
      items: items.map((i) => ({
        phoneId: i.phoneId,
        phoneName: i.phoneName,
        selectedFinish: i.selectedFinish,
        selectedStorage: i.selectedStorage,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
      })),
    };
  } catch (error) {
    console.error('Database getOrderByNumberDb failed:', error);
    throw new Error('Unable to look up order.', { cause: error });
  }
}

export async function createOrderDb(payload: {
  userUid?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    phoneId: number;
    selectedFinish: string;
    selectedStorage: string;
    quantity: number;
  }>;
}): Promise<{ order?: Order; error?: string; status?: number }> {
  try {
    if (!payload.items || payload.items.length === 0) {
      return { error: 'Shopping bag cannot be empty.', status: 422 };
    }

    const result = await db.transaction(async (tx) => {
      let subtotal = 0;
      const verifiedItems: Order['items'] = [];

      for (const reqItem of payload.items) {
        const [phone] = await tx
          .select()
          .from(phones)
          .where(eq(phones.id, reqItem.phoneId))
          .limit(1);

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

        const updatedStock = await tx
          .update(phones)
          .set({ stock: sql`${phones.stock} - ${qty}` })
          .where(and(eq(phones.id, phone.id), sql`${phones.stock} >= ${qty}`))
          .returning({ id: phones.id });

        if (updatedStock.length === 0) {
          return { error: `Insufficient stock for ${phone.name}.`, status: 409 };
        }

        verifiedItems.push({
          phoneId: phone.id,
          phoneName: phone.name,
          selectedFinish: reqItem.selectedFinish || phone.finishes[0]?.name || 'Standard',
          selectedStorage: reqItem.selectedStorage || phone.storageOptions[0]?.label || 'Standard',
          unitPrice,
          quantity: qty,
        });
      }

      const shippingFee = subtotal >= 500 ? 0 : 19;
      const taxAmount = Number((subtotal * 0.08).toFixed(2));
      const totalAmount = Number((subtotal + shippingFee + taxAmount).toFixed(2));
      const orderNumber = `MRD-${Math.floor(2000 + Math.random() * 7999)}`;

      const [insertedOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userUid: payload.userUid ?? null,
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
        })
        .returning();

      for (const vi of verifiedItems) {
        await tx.insert(orderItems).values({
          orderId: insertedOrder.id,
          phoneId: vi.phoneId,
          phoneName: vi.phoneName,
          selectedFinish: vi.selectedFinish,
          selectedStorage: vi.selectedStorage,
          unitPrice: vi.unitPrice,
          quantity: vi.quantity,
        });
      }

      return {
        order: {
          orderNumber: insertedOrder.orderNumber,
          customerName: insertedOrder.customerName,
          customerEmail: insertedOrder.customerEmail,
          customerPhone: insertedOrder.customerPhone,
          shippingAddress: insertedOrder.shippingAddress,
          postalCode: insertedOrder.postalCode,
          paymentMethod: insertedOrder.paymentMethod as PaymentMethod,
          subtotal: insertedOrder.subtotal,
          shippingFee: insertedOrder.shippingFee,
          taxAmount: insertedOrder.taxAmount,
          totalAmount: insertedOrder.totalAmount,
          status: insertedOrder.status as OrderStatus,
          createdAt: insertedOrder.createdAt
            ? insertedOrder.createdAt.toISOString()
            : new Date().toISOString(),
          items: verifiedItems,
        } satisfies Order,
      };
    });

    return result;
  } catch (error) {
    console.error('Database createOrderDb failed:', error);
    throw new Error('Order could not be completed. Please try again.', { cause: error });
  }
}

export async function updateOrderStatusDb(
  orderNumber: string,
  status: OrderStatus
): Promise<Order | null> {
  try {
    const [updated] = await db
      .update(orders)
      .set({ status })
      .where(ilike(orders.orderNumber, orderNumber.trim()))
      .returning();
    if (!updated) return null;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, updated.id));
    return {
      orderNumber: updated.orderNumber,
      customerName: updated.customerName,
      customerEmail: updated.customerEmail,
      customerPhone: updated.customerPhone,
      shippingAddress: updated.shippingAddress,
      postalCode: updated.postalCode,
      paymentMethod: updated.paymentMethod as PaymentMethod,
      subtotal: updated.subtotal,
      shippingFee: updated.shippingFee,
      taxAmount: updated.taxAmount,
      totalAmount: updated.totalAmount,
      status: updated.status as OrderStatus,
      createdAt: updated.createdAt ? updated.createdAt.toISOString() : new Date().toISOString(),
      items: items.map((i) => ({
        phoneId: i.phoneId,
        phoneName: i.phoneName,
        selectedFinish: i.selectedFinish,
        selectedStorage: i.selectedStorage,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
      })),
    };
  } catch (error) {
    console.error('Database updateOrderStatusDb failed:', error);
    throw new Error('Unable to update order status.', { cause: error });
  }
}

export async function listChatMessagesDb(userUid: string) {
  try {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userUid, userUid))
      .orderBy(asc(chatMessages.id))
      .limit(60);
  } catch (error) {
    console.error('Database listChatMessagesDb failed:', error);
    throw new Error('Unable to load chat history.', { cause: error });
  }
}

export async function saveChatMessagePairDb(
  userUid: string,
  userText: string,
  modelText: string,
  modelUsed: string
) {
  try {
    await db.insert(chatMessages).values([
      { userUid, role: 'user', content: userText, modelUsed },
      { userUid, role: 'model', content: modelText, modelUsed },
    ]);
  } catch (error) {
    console.error('Database saveChatMessagePairDb failed:', error);
    throw new Error('Unable to save chat history.', { cause: error });
  }
}

export async function clearChatMessagesDb(userUid: string) {
  try {
    await db.delete(chatMessages).where(eq(chatMessages.userUid, userUid));
  } catch (error) {
    console.error('Database clearChatMessagesDb failed:', error);
    throw new Error('Unable to clear chat history.', { cause: error });
  }
}
