import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  addPhone,
  buildPhpZipArchive,
  createOrder,
  deletePhone,
  getOrderByNumber,
  getPhpSourceFiles,
  listOrders,
  listPhones,
  updateOrderStatus,
  updatePhone,
} from './server/store.ts';
import type { OrderStatus } from './src/types/phone.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Phone Catalog API
  app.get('/api/phones', (req, res) => {
    const phones = listPhones({
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      brand: typeof req.query.brand === 'string' ? req.query.brand : undefined,
      condition: typeof req.query.condition === 'string' ? req.query.condition : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      sort: typeof req.query.sort === 'string' ? req.query.sort : undefined,
    });
    res.json({ phones });
  });

  app.post('/api/phones', (req, res) => {
    const body = req.body ?? {};
    const required = [
      'sku',
      'brand',
      'name',
      'category',
      'basePrice',
      'stock',
      'displaySpec',
      'processorSpec',
      'cameraSpec',
      'batterySpec',
      'durabilitySpec',
      'summary',
    ];
    for (const key of required) {
      if (body[key] === undefined || String(body[key]).trim() === '') {
        res.status(422).json({ error: `Missing required field: ${key}` });
        return;
      }
    }

    const created = addPhone({
      sku: String(body.sku).trim(),
      brand: String(body.brand).trim(),
      name: String(body.name).trim(),
      category: body.category,
      condition: body.condition === 'Certified Refurbished' ? 'Certified Refurbished' : 'New',
      basePrice: Math.max(0, Number(body.basePrice)),
      stock: Math.max(0, Math.floor(Number(body.stock))),
      displaySpec: String(body.displaySpec).trim(),
      processorSpec: String(body.processorSpec).trim(),
      cameraSpec: String(body.cameraSpec).trim(),
      batterySpec: String(body.batterySpec).trim(),
      durabilitySpec: String(body.durabilitySpec).trim(),
      networkSpec: String(body.networkSpec || 'Unlocked 5G · Dual SIM').trim(),
      weightSpec: String(body.weightSpec || '195 g').trim(),
      summary: String(body.summary).trim(),
      finishes: Array.isArray(body.finishes) && body.finishes.length > 0
        ? body.finishes
        : [{ name: 'Obsidian Matte', hex: '#1C1C1E' }, { name: 'Natural Alloy', hex: '#A1A1AA' }],
      storageOptions: Array.isArray(body.storageOptions) && body.storageOptions.length > 0
        ? body.storageOptions
        : [{ label: '256 GB', delta: 0 }, { label: '512 GB', delta: 150 }],
      svgPreset: body.svgPreset || 'refurbished-pro',
      isFeatured: Boolean(body.isFeatured),
    });

    res.status(201).json({ phone: created });
  });

  app.patch('/api/phones/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(422).json({ error: 'Invalid phone ID' });
      return;
    }
    const updated = updatePhone(id, {
      basePrice: req.body?.basePrice !== undefined ? Number(req.body.basePrice) : undefined,
      stock: req.body?.stock !== undefined ? Number(req.body.stock) : undefined,
    });
    if (!updated) {
      res.status(404).json({ error: 'Phone not found' });
      return;
    }
    res.json({ phone: updated });
  });

  app.delete('/api/phones/:id', (req, res) => {
    const id = Number(req.params.id);
    const removed = deletePhone(id);
    if (!removed) {
      res.status(404).json({ error: 'Phone not found' });
      return;
    }
    res.json({ removed: true });
  });

  // Orders & Tracking API
  app.get('/api/orders', (_req, res) => {
    res.json({ orders: listOrders() });
  });

  app.get('/api/orders/:orderNumber', (req, res) => {
    const order = getOrderByNumber(req.params.orderNumber);
    if (!order) {
      res.status(404).json({ error: `No order found matching "${req.params.orderNumber}".` });
      return;
    }
    res.json({ order });
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body ?? {};
    const required = ['customerName', 'customerEmail', 'customerPhone', 'shippingAddress', 'postalCode'];
    for (const field of required) {
      if (!body[field] || String(body[field]).trim() === '') {
        res.status(422).json({ error: `Please complete ${field}.` });
        return;
      }
    }

    const result = createOrder({
      customerName: String(body.customerName),
      customerEmail: String(body.customerEmail),
      customerPhone: String(body.customerPhone),
      shippingAddress: String(body.shippingAddress),
      postalCode: String(body.postalCode),
      paymentMethod: body.paymentMethod,
      items: Array.isArray(body.items) ? body.items : [],
    });

    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.status(201).json({ order: result.order });
  });

  app.patch('/api/orders/:orderNumber', (req, res) => {
    const allowed: OrderStatus[] = ['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    const status = req.body?.status as OrderStatus;
    if (!allowed.includes(status)) {
      res.status(422).json({ error: 'Invalid order status' });
      return;
    }
    const order = updateOrderStatus(req.params.orderNumber, status);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json({ order });
  });

  // PHP / MySQL / JS / HTML / CSS Source Inspection & Download API
  app.get('/api/php-files', (_req, res) => {
    res.json({ files: getPhpSourceFiles() });
  });

  app.get('/api/export-php', (_req, res) => {
    const zipBuffer = buildPhpZipArchive();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="meridian-mobile-php.zip"');
    res.send(zipBuffer);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Mobile running at http://localhost:${PORT}`);
  });
}

startServer();
