import { useEffect, useState } from 'react';
import { Check, ShieldCheck, X } from 'lucide-react';
import type { Phone } from '../types/phone';
import { PhoneMedia } from './PhoneMedia';

interface ProductDetailModalProps {
  phone: Phone | null;
  onClose: () => void;
  onAddToBag: (phone: Phone, finish: string, storage: string, unitPrice: number) => void;
}

export function ProductDetailModal({ phone, onClose, onAddToBag }: ProductDetailModalProps) {
  const [selectedFinish, setSelectedFinish] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('');

  useEffect(() => {
    if (phone) {
      setSelectedFinish(phone.finishes[0]?.name || 'Standard');
      setSelectedStorage(phone.storageOptions[0]?.label || '128 GB');
    }
  }, [phone]);

  if (!phone) return null;

  const storageObj =
    phone.storageOptions.find((s) => s.label === selectedStorage) || phone.storageOptions[0];
  const finalPrice = phone.basePrice + (storageObj?.delta || 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white rounded-xl border border-[#E5E5E0] shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5E5E0] bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Visual & Spec Matrix */}
          <div className="lg:col-span-6 p-6 sm:p-8 bg-[#F7F7F5] border-b lg:border-b-0 lg:border-r border-[#E5E5E0] flex flex-col gap-6">
            <PhoneMedia
              name={phone.name}
              brand={phone.brand}
              imageUrl={phone.imageUrl}
              svgPreset={phone.svgPreset}
              className="aspect-[4/3] w-full rounded-lg border border-[#E5E5E0]"
            />

            <div>
              <h3 className="text-sm font-semibold text-zinc-900 mb-3">Hardware Specifications</h3>
              <dl className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0] text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-zinc-500">Display</dt>
                  <dd className="text-zinc-900 font-medium text-right">{phone.displaySpec}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-zinc-500">Processor</dt>
                  <dd className="text-zinc-900 font-medium text-right">{phone.processorSpec}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-zinc-500">Camera System</dt>
                  <dd className="text-zinc-900 font-medium text-right">{phone.cameraSpec}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-zinc-500">Battery & Charge</dt>
                  <dd className="text-zinc-900 font-medium text-right">{phone.batterySpec}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-zinc-500">Chassis & Rating</dt>
                  <dd className="text-zinc-900 font-medium text-right">{phone.durabilitySpec}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-zinc-500">Connectivity</dt>
                  <dd className="text-zinc-900 font-medium text-right">{phone.networkSpec}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-zinc-500">Weight</dt>
                  <dd className="text-zinc-900 font-medium text-right tabular-nums">{phone.weightSpec}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="pr-10">
                <p className="text-xs text-zinc-500 mb-1.5">
                  {phone.brand} · {phone.category} · {phone.condition} · SKU {phone.sku}
                </p>
                <h2 id="pdp-title" className="text-2xl font-semibold tracking-tight text-zinc-950">
                  {phone.name}
                </h2>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{phone.summary}</p>
              </div>

              <div className="flex items-baseline justify-between border-y border-[#E5E5E0] py-4">
                <div>
                  <span className="text-2xl font-semibold text-zinc-950 tabular-nums">
                    ${finalPrice.toLocaleString()}
                  </span>
                  <span className="ml-2 text-xs text-zinc-500">Unlocked · Tax calculated at checkout</span>
                </div>
                <span className="text-xs font-medium text-zinc-700 tabular-nums">
                  {phone.stock > 0 ? `${phone.stock} units available` : 'Out of stock'}
                </span>
              </div>

              {/* Finish Selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-zinc-700">Finish</span>
                  <span className="text-xs text-zinc-500">{selectedFinish}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {phone.finishes.map((finish) => {
                    const active = selectedFinish === finish.name;
                    return (
                      <button
                        key={finish.name}
                        type="button"
                        onClick={() => setSelectedFinish(finish.name)}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-zinc-950'
                            : 'border-[#E5E5E0] bg-white text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: finish.hex }}
                        />
                        {finish.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Storage Selector */}
              <div>
                <span className="block text-xs font-medium text-zinc-700 mb-2">Storage Capacity</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {phone.storageOptions.map((opt) => {
                    const active = selectedStorage === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setSelectedStorage(opt.label)}
                        className={`px-3 py-2.5 rounded-lg border text-left transition-colors ${
                          active
                            ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-zinc-950'
                            : 'border-[#E5E5E0] bg-white text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-zinc-500 tabular-nums">
                          {opt.delta === 0 ? 'Base' : `+$${opt.delta}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E5E5E0]">
              <button
                type="button"
                disabled={phone.stock <= 0}
                onClick={() => {
                  onAddToBag(phone, selectedFinish, selectedStorage, finalPrice);
                  onClose();
                }}
                className="hidden md:block w-full py-3 px-5 rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed transition-colors"
              >
                {phone.stock > 0 ? `Add to Bag — $${finalPrice.toLocaleString()}` : 'Currently Out of Stock'}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-zinc-700" />
                  {phone.category === 'iPhone'
                    ? 'iOS Quick Start eSIM & MagSafe Ready'
                    : '24-Month Hardware Warranty'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-zinc-700" />
                  30-Day Return Window
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Mobile Bottom Buy Bar (iOS safe-area aware) */}
        <div className="md:hidden sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-[#E5E5E0] px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-4">
          <div>
            <div className="text-base font-semibold text-zinc-950 tabular-nums">
              ${finalPrice.toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-500">
              {selectedFinish} · {selectedStorage}
            </div>
          </div>
          <button
            type="button"
            disabled={phone.stock <= 0}
            onClick={() => {
              onAddToBag(phone, selectedFinish, selectedStorage, finalPrice);
              onClose();
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 disabled:bg-zinc-300 transition-colors whitespace-nowrap shrink-0"
          >
            {phone.stock > 0 ? 'Add to Bag' : 'Sold Out'}
          </button>
        </div>
      </div>
    </div>
  );
}
