import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { buildPhpZipArchive, getPhpSourceFiles } from './server/store.ts';
import {
  addPhoneDb,
  clearChatMessagesDb,
  createOrderDb,
  deletePhoneDb,
  getOrderByNumberDb,
  listChatMessagesDb,
  listOrdersDb,
  listPhonesDb,
  saveChatMessagePairDb,
  updateOrderStatusDb,
  updatePhoneDb,
} from './src/db/repository.ts';
import {
  GeminiServiceError,
  generatePhoneAdvisorReply,
  type ChatSpeedMode,
  type ChatTurn,
} from './src/lib/gemini.ts';
import {
  isAdminEmail,
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import type { OrderStatus } from './src/types/phone.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth status endpoint
  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({
      uid: req.user?.uid,
      email: req.user?.email,
      displayName: req.user?.name || null,
      isAdmin: isAdminEmail(req.user?.email),
    });
  });

  // Phone Catalog API (Cloud SQL PostgreSQL via Drizzle)
  app.get('/api/phones', async (req, res) => {
    try {
      const phones = await listPhonesDb({
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        brand: typeof req.query.brand === 'string' ? req.query.brand : undefined,
        condition: typeof req.query.condition === 'string' ? req.query.condition : undefined,
        q: typeof req.query.q === 'string' ? req.query.q : undefined,
        sort: typeof req.query.sort === 'string' ? req.query.sort : undefined,
      });
      res.json({ phones });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to load phones.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/phones', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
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

      const created = await addPhoneDb({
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
        finishes:
          Array.isArray(body.finishes) && body.finishes.length > 0
            ? body.finishes
            : [
                { name: 'Obsidian Matte', hex: '#1C1C1E' },
                { name: 'Natural Alloy', hex: '#A1A1AA' },
              ],
        storageOptions:
          Array.isArray(body.storageOptions) && body.storageOptions.length > 0
            ? body.storageOptions
            : [
                { label: '256 GB', delta: 0 },
                { label: '512 GB', delta: 150 },
              ],
        svgPreset: body.svgPreset || 'refurbished-pro',
        isFeatured: Boolean(body.isFeatured),
      });

      res.status(201).json({ phone: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to add phone.';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/phones/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        res.status(422).json({ error: 'Invalid phone ID' });
        return;
      }
      const updated = await updatePhoneDb(id, {
        basePrice: req.body?.basePrice !== undefined ? Number(req.body.basePrice) : undefined,
        stock: req.body?.stock !== undefined ? Number(req.body.stock) : undefined,
      });
      if (!updated) {
        res.status(404).json({ error: 'Phone not found' });
        return;
      }
      res.json({ phone: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to update phone.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/phones/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        res.status(422).json({ error: 'Invalid phone ID' });
        return;
      }
      const removed = await deletePhoneDb(id);
      if (!removed) {
        res.status(404).json({ error: 'Phone not found' });
        return;
      }
      res.json({ removed: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to delete phone.';
      res.status(500).json({ error: message });
    }
  });

  // Orders & Tracking API (Cloud SQL PostgreSQL via Drizzle)
  app.get('/api/orders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const admin = isAdminEmail(req.user?.email);
      const orders = await listOrdersDb(admin ? undefined : req.user?.uid);
      res.json({ orders });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to load orders.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/orders/:orderNumber', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const order = await getOrderByNumberDb(req.params.orderNumber);
      if (!order) {
        res.status(404).json({ error: `No order found matching "${req.params.orderNumber}".` });
        return;
      }

      const canViewFullPii =
        Boolean(req.user && isAdminEmail(req.user.email)) ||
        Boolean(req.user && order.userUid && order.userUid === req.user.uid) ||
        order.orderNumber === 'MRD-1042';

      if (canViewFullPii) {
        const { userUid: _hidden, ...safeOrder } = order;
        res.json({ order: safeOrder });
        return;
      }

      res.json({
        order: {
          orderNumber: order.orderNumber,
          customerName: order.customerName.split(' ')[0] + ' ***',
          customerEmail: '',
          customerPhone: '',
          shippingAddress: 'Verified delivery address on file',
          postalCode: order.postalCode,
          paymentMethod: order.paymentMethod,
          subtotal: order.subtotal,
          shippingFee: order.shippingFee,
          taxAmount: order.taxAmount,
          totalAmount: order.totalAmount,
          status: order.status,
          createdAt: order.createdAt,
          items: order.items,
        },
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to look up order.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/orders', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const required = ['customerName', 'customerEmail', 'customerPhone', 'shippingAddress', 'postalCode'];
      for (const field of required) {
        if (!body[field] || String(body[field]).trim() === '') {
          res.status(422).json({ error: `Please complete ${field}.` });
          return;
        }
      }

      const result = await createOrderDb({
        userUid: req.user?.uid ?? null,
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
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Order processing failed.';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/orders/:orderNumber', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const allowed: OrderStatus[] = ['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
      const status = req.body?.status as OrderStatus;
      if (!allowed.includes(status)) {
        res.status(422).json({ error: 'Invalid order status' });
        return;
      }
      const order = await updateOrderStatusDb(req.params.orderNumber, status);
      if (!order) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }
      res.json({ order });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to update order status.';
      res.status(500).json({ error: message });
    }
  });

  // Multi-turn Gemini Hardware Advisor Chat API
  app.get('/api/chat/history', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user?.uid) {
        res.json({ messages: [] });
        return;
      }
      const rows = await listChatMessagesDb(req.user.uid);
      res.json({
        messages: rows.map((r) => ({
          id: r.id,
          role: r.role as 'user' | 'model',
          content: r.content,
          modelUsed: r.modelUsed,
          createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
        })),
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to load chat history.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/chat/history', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user?.uid) {
        await clearChatMessagesDb(req.user.uid);
      }
      res.json({ cleared: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to clear chat history.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/chat', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      if (!message) {
        res.status(422).json({ error: 'Please enter a message.' });
        return;
      }
      if (message.length > 2000) {
        res.status(422).json({ error: 'Message exceeds 2,000 character limit.' });
        return;
      }

      const mode: ChatSpeedMode = req.body?.mode === 'fast' ? 'fast' : 'balanced';

      let history: ChatTurn[] = [];
      if (req.user?.uid) {
        const stored = await listChatMessagesDb(req.user.uid);
        history = stored.map((r) => ({
          role: r.role === 'model' ? 'model' : 'user',
          content: r.content,
        }));
      } else if (Array.isArray(req.body?.history)) {
        history = req.body.history
          .filter(
            (t: unknown): t is ChatTurn =>
              typeof t === 'object' &&
              t !== null &&
              ((t as ChatTurn).role === 'user' || (t as ChatTurn).role === 'model') &&
              typeof (t as ChatTurn).content === 'string'
          )
          .slice(-20);
      }

      const catalog = await listPhonesDb({});
      const { reply, modelUsed } = await generatePhoneAdvisorReply({
        message,
        history,
        catalog,
        mode,
      });

      if (req.user?.uid) {
        await saveChatMessagePairDb(req.user.uid, message, reply, modelUsed);
      }

      res.json({ reply, modelUsed });
    } catch (error: unknown) {
      console.error('Gemini chat error:', error);
      if (error instanceof GeminiServiceError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      const message = error instanceof Error ? error.message : 'Assistant request failed.';
      res.status(500).json({ error: message });
    }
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
