import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Lock, LogOut, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { Order, OrderStatus, Phone, PhoneCategory, PhoneCondition } from '../types/phone';

interface SellerDeskModalProps {
  isOpen: boolean;
  phones: Phone[];
  onClose: () => void;
  onInventoryChanged: () => void;
}

const CATEGORIES: PhoneCategory[] = ['iPhone', 'Flagship', 'Foldable', 'Rugged', 'Gaming', 'Compact', 'Classic'];
const ORDER_STATUSES: OrderStatus[] = ['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export function SellerDeskModal({
  isOpen,
  phones,
  onClose,
  onInventoryChanged,
}: SellerDeskModalProps) {
  const { user, isAdmin, authError, getFreshToken, signInWithGoogle, signOutUser } = useAuth();
  const [tab, setTab] = useState<'inventory' | 'orders' | 'add'>('inventory');
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Add phone form state
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PhoneCategory>('Flagship');
  const [condition, setCondition] = useState<PhoneCondition>('New');
  const [basePrice, setBasePrice] = useState('799');
  const [stock, setStock] = useState('12');
  const [displaySpec, setDisplaySpec] = useState('');
  const [processorSpec, setProcessorSpec] = useState('');
  const [cameraSpec, setCameraSpec] = useState('');
  const [batterySpec, setBatterySpec] = useState('');
  const [durabilitySpec, setDurabilitySpec] = useState('');
  const [summary, setSummary] = useState('');

  const fetchOrders = useCallback(async () => {
    const token = await getFreshToken();
    if (!token) return;
    const res = await fetch('/api/orders', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
    }
  }, [getFreshToken]);

  useEffect(() => {
    if (isOpen) {
      setStatusMsg(null);
      if (user && isAdmin) {
        fetchOrders();
      }
    }
  }, [isOpen, user, isAdmin, fetchOrders]);

  if (!isOpen) return null;

  async function handleQuickPatch(id: number, patch: { basePrice?: number; stock?: number }) {
    const token = await getFreshToken();
    if (!token) return;
    const res = await fetch(`/api/phones/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      setStatusMsg('Inventory record updated.');
      onInventoryChanged();
    } else {
      setStatusMsg(data.error || 'Update failed.');
    }
  }

  async function handleDelete(id: number) {
    const token = await getFreshToken();
    if (!token) return;
    const res = await fetch(`/api/phones/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      setStatusMsg('Device removed from catalog.');
      onInventoryChanged();
    } else {
      setStatusMsg(data.error || 'Could not remove device.');
    }
  }

  async function handleAddPhone(e: FormEvent) {
    e.preventDefault();
    const token = await getFreshToken();
    if (!token) return;
    const res = await fetch('/api/phones', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        sku,
        brand,
        name,
        category,
        condition,
        basePrice: Number(basePrice),
        stock: Number(stock),
        displaySpec,
        processorSpec,
        cameraSpec,
        batterySpec,
        durabilitySpec,
        summary,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setSku('');
      setBrand('');
      setName('');
      setDisplaySpec('');
      setProcessorSpec('');
      setCameraSpec('');
      setBatterySpec('');
      setDurabilitySpec('');
      setSummary('');
      setStatusMsg('New phone added to live storefront.');
      setTab('inventory');
      onInventoryChanged();
    } else {
      setStatusMsg(data.error || 'Failed to add phone.');
    }
  }

  async function handleOrderStatusChange(orderNumber: string, newStatus: OrderStatus) {
    const token = await getFreshToken();
    if (!token) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      setStatusMsg(`Order ${orderNumber} updated to ${newStatus}.`);
      fetchOrders();
    }
  }

  if (!user || !isAdmin) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="seller-desk-auth-title"
      >
        <div className="w-full max-w-md bg-white rounded-xl border border-[#E5E5E0] shadow-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="inline-flex items-center gap-2 text-zinc-950 font-semibold">
              <Lock className="w-4 h-4 text-[#1D4ED8]" />
              <h2 id="seller-desk-auth-title">Seller Desk Authentication</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close seller desk"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] text-zinc-600 hover:text-zinc-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!user ? (
            <div className="space-y-4">
              <p className="text-sm text-zinc-600 leading-relaxed">
                Sign in with your authorized store administrator Google account to manage phone inventory, pricing, and customer shipments.
              </p>
              {authError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {authError}
                </div>
              )}
              <button
                type="button"
                onClick={signInWithGoogle}
                className="w-full py-2.5 px-4 rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
              >
                Sign in with Google
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-zinc-600 leading-relaxed">
                Signed in as <span className="font-medium text-zinc-950">{user.email}</span>. Seller Desk controls are restricted to the store administrator account.
              </p>
              <button
                type="button"
                onClick={signOutUser}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5E5E0] text-xs font-medium text-zinc-700 hover:border-zinc-400"
              >
                <LogOut className="w-3.5 h-3.5" />
                Switch Google Account
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seller-desk-title"
    >
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-white rounded-xl border border-[#E5E5E0] shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E5E0] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="seller-desk-title" className="text-lg font-semibold text-zinc-950">
              Seller Desk — Inventory & Order Fulfillment
            </h2>
            <p className="text-xs text-zinc-500">
              Manage all phone varieties, update unit stock/pricing, or process customer shipments.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F1F1EE] rounded-lg">
              <button
                type="button"
                onClick={() => setTab('inventory')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  tab === 'inventory'
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Inventory ({phones.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('orders')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  tab === 'orders'
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Orders ({orders.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('add')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  tab === 'add'
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Phone
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close seller desk"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] text-zinc-600 hover:text-zinc-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="px-6 py-2.5 bg-[#F7F7F5] border-b border-[#E5E5E0] text-xs font-medium text-[#1D4ED8]">
            {statusMsg}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'inventory' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E5E5E0] text-xs text-zinc-500">
                    <th className="py-2.5 pr-4 font-medium">Model & SKU</th>
                    <th className="py-2.5 px-4 font-medium">Variety</th>
                    <th className="py-2.5 px-4 font-medium">Base Price ($)</th>
                    <th className="py-2.5 px-4 font-medium">Stock</th>
                    <th className="py-2.5 pl-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E0]">
                  {phones.map((phone) => (
                    <tr key={phone.id} className="hover:bg-[#F7F7F5]/60">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-zinc-950">
                          {phone.brand} {phone.name}
                        </div>
                        <div className="text-xs text-zinc-500 font-mono">{phone.sku}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-zinc-600">
                        {phone.category} · {phone.condition}
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          defaultValue={phone.basePrice}
                          min={0}
                          onBlur={(e) => {
                            const next = Number(e.target.value);
                            if (next !== phone.basePrice) {
                              handleQuickPatch(phone.id, { basePrice: next });
                            }
                          }}
                          className="w-24 px-2.5 py-1.5 text-xs rounded-md border border-[#E5E5E0] bg-white tabular-nums"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          defaultValue={phone.stock}
                          min={0}
                          onBlur={(e) => {
                            const next = Number(e.target.value);
                            if (next !== phone.stock) {
                              handleQuickPatch(phone.id, { stock: next });
                            }
                          }}
                          className="w-20 px-2.5 py-1.5 text-xs rounded-md border border-[#E5E5E0] bg-white tabular-nums"
                        />
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(phone.id)}
                          aria-label={`Remove ${phone.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E5E5E0] text-xs text-zinc-600 hover:text-red-700 hover:border-red-200 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="text-sm text-zinc-500 py-8 text-center">No customer orders yet.</p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.orderNumber}
                    className="p-4 rounded-lg border border-[#E5E5E0] flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-zinc-950">
                        <span className="font-mono">{order.orderNumber}</span> · {order.customerName}
                      </div>
                      <div className="text-xs text-zinc-500">
                        {order.items.map((i) => `${i.quantity}× ${i.phoneName} (${i.selectedStorage})`).join(', ')}
                      </div>
                      <div className="text-xs text-zinc-500">
                        {order.shippingAddress}, {order.postalCode} · {order.paymentMethod}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-sm font-semibold text-zinc-950 tabular-nums">
                        ${order.totalAmount.toFixed(2)}
                      </div>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatusChange(order.orderNumber, e.target.value as OrderStatus)
                        }
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E5E5E0] bg-white"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'add' && (
            <form onSubmit={handleAddPhone} className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">SKU</label>
                <input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. MRD-FLG-22X"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Brand</label>
                <input
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Apex"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Model Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Apex 17 Studio"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PhoneCategory)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E5E0] bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Condition</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as PhoneCondition)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E5E0] bg-white"
                  >
                    <option value="New">New</option>
                    <option value="Certified Refurbished">Certified Refurbished</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Base Price (USD)</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Opening Stock</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Display</label>
                <input
                  required
                  value={displaySpec}
                  onChange={(e) => setDisplaySpec(e.target.value)}
                  placeholder='e.g. 6.7" LTPO OLED · 120Hz'
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Processor</label>
                <input
                  required
                  value={processorSpec}
                  onChange={(e) => setProcessorSpec(e.target.value)}
                  placeholder="e.g. Snapdragon 8 Elite"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Camera</label>
                <input
                  required
                  value={cameraSpec}
                  onChange={(e) => setCameraSpec(e.target.value)}
                  placeholder="e.g. 50MP Triple OIS"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Battery & Charging</label>
                <input
                  required
                  value={batterySpec}
                  onChange={(e) => setBatterySpec(e.target.value)}
                  placeholder="e.g. 5,200 mAh · 65W"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1">Durability / Chassis</label>
                <input
                  required
                  value={durabilitySpec}
                  onChange={(e) => setDurabilitySpec(e.target.value)}
                  placeholder="e.g. IP68 · Grade 5 Titanium"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1">Overview Summary</label>
                <textarea
                  required
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Concise description of key hardware strengths..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5E5E0]"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  Publish Phone to Storefront
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
