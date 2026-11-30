import { useEffect, useState, type FormEvent } from 'react';
import { PackageCheck, Search, X } from 'lucide-react';
import type { Order, OrderStatus } from '../types/phone';

interface OrderTrackerModalProps {
  isOpen: boolean;
  initialOrderNumber?: string;
  onClose: () => void;
}

const STEPS: OrderStatus[] = ['Confirmed', 'Packed', 'Shipped', 'Delivered'];

export function OrderTrackerModal({
  isOpen,
  initialOrderNumber = 'MRD-1042',
  onClose,
}: OrderTrackerModalProps) {
  const [query, setQuery] = useState(initialOrderNumber);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function lookupOrder(orderNum: string) {
    if (!orderNum.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNum.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || 'Order not found.');
        return;
      }
      setOrder(data.order);
    } catch {
      setError('Unable to reach order lookup service.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isOpen) {
      const target = initialOrderNumber || 'MRD-1042';
      setQuery(target);
      lookupOrder(target);
    }
  }, [isOpen, initialOrderNumber]);

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    lookupOrder(query);
  }

  const activeStepIndex = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracker-title"
    >
      <div className="w-full max-w-2xl bg-white rounded-xl border border-[#E5E5E0] shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E5E0] flex items-center justify-between">
          <div>
            <h2 id="tracker-title" className="text-lg font-semibold text-zinc-950">
              Track Order & Shipment
            </h2>
            <p className="text-xs text-zinc-500">
              Enter your Meridian order reference (try MRD-1042 or your latest order).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order tracker"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] text-zinc-600 hover:text-zinc-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <form onSubmit={handleSubmit} className="flex gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Order number (e.g. MRD-1042)"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#E5E5E0] bg-white focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? 'Searching...' : 'Lookup'}
            </button>
          </form>

          {error && (
            <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E5E0] text-sm text-zinc-700">
              {error}
            </div>
          )}

          {order && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E5E0]">
                <div>
                  <div className="text-xs text-zinc-500">
                    Order Reference · {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-lg font-semibold text-zinc-950 font-mono tabular-nums">
                    {order.orderNumber}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-zinc-500">Current Status</div>
                  <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8]">
                    <PackageCheck className="w-4 h-4" />
                    {order.status}
                  </div>
                </div>
              </div>

              {order.status !== 'Cancelled' && (
                <div className="grid grid-cols-4 gap-2">
                  {STEPS.map((step, i) => {
                    const reached = activeStepIndex >= i;
                    return (
                      <div key={step} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            reached ? 'bg-[#1D4ED8]' : 'bg-[#E5E5E0]'
                          }`}
                        />
                        <div
                          className={`text-xs font-medium ${
                            reached ? 'text-zinc-950' : 'text-zinc-400'
                          }`}
                        >
                          {step}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="divide-y divide-[#E5E5E0] border-y border-[#E5E5E0] text-sm">
                {order.items.map((item, idx) => (
                  <div key={idx} className="py-3 flex justify-between gap-4">
                    <div>
                      <div className="font-medium text-zinc-900">{item.phoneName}</div>
                      <div className="text-xs text-zinc-500">
                        {item.selectedFinish} · {item.selectedStorage} · Qty {item.quantity}
                      </div>
                    </div>
                    <div className="font-medium text-zinc-900 tabular-nums">
                      ${(item.unitPrice * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-600">
                <div>
                  Ship to: <span className="text-zinc-900 font-medium">{order.customerName}</span> —{' '}
                  {order.shippingAddress}, {order.postalCode}
                </div>
                <div className="text-sm font-semibold text-zinc-950 tabular-nums">
                  Total Paid ({order.paymentMethod}): ${order.totalAmount.toFixed(2)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
