import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { BagItem, Order, PaymentMethod } from '../types/phone';
import { PhoneMedia } from './PhoneMedia';

interface BagDrawerProps {
  isOpen: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onOrderSuccess: (order: Order) => void;
}

export function BagDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOrderSuccess,
}: BagDrawerProps) {
  const { user, getFreshToken } = useAuth();
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      if (!customerName && user.displayName) setCustomerName(user.displayName);
      if (!customerEmail && user.email) setCustomerEmail(user.email);
    }
  }, [isOpen, user, customerName, customerEmail]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= 500 ? 0 : 19;
  const taxAmount = Number((subtotal * 0.08).toFixed(2));
  const totalAmount = Number((subtotal + shippingFee + taxAmount).toFixed(2));

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setError(null);
    try {
      const token = await getFreshToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          postalCode,
          paymentMethod,
          items: items.map((i) => ({
            phoneId: i.phoneId,
            selectedFinish: i.selectedFinish,
            selectedStorage: i.selectedStorage,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not complete order.');
        return;
      }
      setConfirmedOrder(data.order);
      onOrderSuccess(data.order);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setShippingAddress('');
      setPostalCode('');
    } catch {
      setError('Network error while placing your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div
        className="w-full max-w-md bg-white h-full border-l border-[#E5E5E0] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
      >
        <div className="px-6 py-4 border-b border-[#E5E5E0] flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-950">
            {confirmedOrder ? 'Order Confirmation' : 'Shopping Bag'}
          </h2>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Close bag"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrder ? (
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-[#F7F7F5] border border-[#E5E5E0] space-y-2">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-950">
                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />
                  Order {confirmedOrder.orderNumber} Confirmed — Preparing Shipment
                </div>
                <p className="text-xs text-zinc-600">
                  Confirmation dispatched to {confirmedOrder.customerEmail}. Payment method:{' '}
                  {confirmedOrder.paymentMethod}.
                </p>
              </div>

              <div className="divide-y divide-[#E5E5E0] border-y border-[#E5E5E0]">
                {confirmedOrder.items.map((item, idx) => (
                  <div key={idx} className="py-3 flex justify-between gap-4 text-sm">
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

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">${confirmedOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Insured Delivery</span>
                  <span className="tabular-nums">
                    {confirmedOrder.shippingFee === 0
                      ? 'Free'
                      : `$${confirmedOrder.shippingFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Estimated Tax</span>
                  <span className="tabular-nums">${confirmedOrder.taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-zinc-950 pt-2 border-t border-[#E5E5E0]">
                  <span>Total</span>
                  <span className="tabular-nums">${confirmedOrder.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
              >
                Continue Browsing Phones
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-zinc-900">Your bag is empty</p>
              <p className="text-xs text-zinc-500">
                Select any flagship, foldable, rugged, gaming, compact, or classic phone to begin checkout.
              </p>
            </div>
          ) : (
            <>
              <div className="text-xs text-zinc-600 pb-3 border-b border-[#E5E5E0]">
                {subtotal >= 500
                  ? 'Your order qualifies for complimentary insured courier delivery.'
                  : `Add $${(500 - subtotal).toLocaleString()} more for complimentary insured delivery.`}
              </div>

              <div className="divide-y divide-[#E5E5E0]">
                {items.map((item, idx) => (
                  <div key={`${item.phoneId}-${item.selectedFinish}-${item.selectedStorage}`} className="py-4 flex gap-3.5">
                    <PhoneMedia
                      name={item.name}
                      brand={item.brand}
                      imageUrl={item.imageUrl}
                      svgPreset={item.svgPreset}
                      className="w-20 h-16 rounded-lg border border-[#E5E5E0] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <h3 className="text-sm font-medium text-zinc-950 truncate">{item.name}</h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(idx)}
                          aria-label={`Remove ${item.name}`}
                          className="text-zinc-400 hover:text-zinc-700 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {item.selectedFinish} · {item.selectedStorage}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E5E5E0] rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 inline-flex items-center justify-center text-zinc-600 hover:text-zinc-950"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 inline-flex items-center justify-center text-zinc-600 hover:text-zinc-950"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                          ${(item.unitPrice * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E5E5E0] space-y-1.5 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Insured Shipping</span>
                  <span className="tabular-nums">
                    {shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Estimated Tax (8%)</span>
                  <span className="tabular-nums">${taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-zinc-950 pt-2 border-t border-[#E5E5E0]">
                  <span>Total Due</span>
                  <span className="tabular-nums">${totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <form onSubmit={handleCheckout} className="space-y-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#E5E5E0]">
                <h3 className="text-sm font-semibold text-zinc-950">Delivery &amp; Payment Details</h3>

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                    {error}
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border border-[#E5E5E0] bg-white focus:outline-none focus:border-[#1D4ED8]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border border-[#E5E5E0] bg-white focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border border-[#E5E5E0] bg-white focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Street Address, City & State"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border border-[#E5E5E0] bg-white focus:outline-none focus:border-[#1D4ED8]"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Postal Code"
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border border-[#E5E5E0] bg-white focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2.5 text-base sm:text-sm rounded-lg border border-[#E5E5E0] bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="Apple Pay">Apple Pay</option>
                    <option value="Card">Credit / Debit Card</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[44px] py-3 px-4 rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 disabled:bg-zinc-400 transition-colors"
                >
                  {submitting ? 'Confirming Order...' : `Place Order — $${totalAmount.toFixed(2)}`}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
