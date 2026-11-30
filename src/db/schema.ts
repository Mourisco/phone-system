import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { PhoneFinish, StorageOption } from '../types/phone.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const phones = pgTable('phones', {
  id: serial('id').primaryKey(),
  sku: text('sku').notNull().unique(),
  brand: text('brand').notNull(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  condition: text('condition').notNull().default('New'),
  basePrice: doublePrecision('base_price').notNull(),
  stock: integer('stock').notNull().default(0),
  displaySpec: text('display_spec').notNull(),
  processorSpec: text('processor_spec').notNull(),
  cameraSpec: text('camera_spec').notNull(),
  batterySpec: text('battery_spec').notNull(),
  durabilitySpec: text('durability_spec').notNull(),
  networkSpec: text('network_spec').notNull(),
  weightSpec: text('weight_spec').notNull(),
  summary: text('summary').notNull(),
  finishes: jsonb('finishes').$type<PhoneFinish[]>().notNull(),
  storageOptions: jsonb('storage_options').$type<StorageOption[]>().notNull(),
  imageUrl: text('image_url'),
  svgPreset: text('svg_preset'),
  isFeatured: boolean('is_featured').notNull().default(false),
  rating: doublePrecision('rating').notNull().default(5.0),
  reviewCount: integer('review_count').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userUid: text('user_uid').references(() => users.uid, { onDelete: 'set null' }),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull(),
  shippingAddress: text('shipping_address').notNull(),
  postalCode: text('postal_code').notNull(),
  paymentMethod: text('payment_method').notNull().default('Card'),
  subtotal: doublePrecision('subtotal').notNull(),
  shippingFee: doublePrecision('shipping_fee').notNull().default(0),
  taxAmount: doublePrecision('tax_amount').notNull().default(0),
  totalAmount: doublePrecision('total_amount').notNull(),
  status: text('status').notNull().default('Confirmed'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  phoneId: integer('phone_id')
    .references(() => phones.id, { onDelete: 'restrict' })
    .notNull(),
  phoneName: text('phone_name').notNull(),
  selectedFinish: text('selected_finish').notNull(),
  selectedStorage: text('selected_storage').notNull(),
  unitPrice: doublePrecision('unit_price').notNull(),
  quantity: integer('quantity').notNull(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid')
    .references(() => users.uid, { onDelete: 'cascade' })
    .notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  modelUsed: text('model_used').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  chatMessages: many(chatMessages),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userUid],
    references: [users.uid],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  phone: one(phones, {
    fields: [orderItems.phoneId],
    references: [phones.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userUid],
    references: [users.uid],
  }),
}));
