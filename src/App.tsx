import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Code2,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Truck,
  X,
} from 'lucide-react';
import { BagDrawer } from './components/BagDrawer';
import { ChatAssistantDrawer } from './components/ChatAssistantDrawer';
import { CompareSection } from './components/CompareBar';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { PhoneMedia } from './components/PhoneMedia';
import { PhpExportModal } from './components/PhpExportModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SellerDeskModal } from './components/SellerDeskModal';
import type { BagItem, Order, Phone, PhoneCategory, PhoneCondition } from './types/phone';

const CATEGORIES: Array<'All' | PhoneCategory> = [
  'All',
  'iPhone',
  'Flagship',
  'Foldable',
  'Rugged',
  'Gaming',
  'Compact',
  'Classic',
];

const HERO_IMAGE = '/src/assets/images/hero_flagship_lineup_1796037836822.jpg';

export default function App() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<'All' | PhoneCategory>('All');
  const [selectedCondition, setSelectedCondition] = useState<'All' | PhoneCondition>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating'>('featured');

  const [bag, setBag] = useState<BagItem[]>(() => {
    try {
      const saved = localStorage.getItem('meridian_bag_v1');
      return saved ? (JSON.parse(saved) as BagItem[]) : [];
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('meridian_wishlist_v1');
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [activePhone, setActivePhone] = useState<Phone | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([101, 1, 2]);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [lastOrderNumber, setLastOrderNumber] = useState<string>('MRD-1042');
  const [isSellerOpen, setIsSellerOpen] = useState(false);
  const [isPhpModalOpen, setIsPhpModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<number | null>(null);

  const loadPhones = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/phones');
      if (!res.ok) throw new Error('Failed to load phone inventory');
      const data = await res.json();
      setPhones(data.phones || []);
    } catch {
      setLoadError('Unable to load device catalog. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPhones();
  }, [loadPhones]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_bag_v1', JSON.stringify(bag));
    } catch {
      // ignore storage errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_wishlist_v1', JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const availableBrands = useMemo(() => {
    const unique = Array.from(new Set(phones.map((p) => p.brand))).sort();
    return ['All', ...unique];
  }, [phones]);

  const filteredPhones = useMemo(() => {
    let list = [...phones];
    if (showWishlistOnly) {
      list = list.filter((p) => wishlistIds.includes(p.id));
    }
    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (selectedCondition !== 'All') {
      list = list.filter((p) => p.condition === selectedCondition);
    }
    if (selectedBrand !== 'All') {
      list = list.filter((p) => p.brand === selectedBrand);
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.processorSpec.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q)
      );
    }
    switch (sortBy) {
      case 'price_asc':
        list.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case 'price_desc':
        list.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.id - b.id);
    }
    return list;
  }, [
    phones,
    showWishlistOnly,
    wishlistIds,
    selectedCategory,
    selectedCondition,
    selectedBrand,
    searchQuery,
    sortBy,
  ]);

  const comparedPhones = useMemo(
    () => phones.filter((p) => compareIds.includes(p.id)).slice(0, 3),
    [phones, compareIds]
  );

  const bagCount = useMemo(() => bag.reduce((sum, item) => sum + item.quantity, 0), [bag]);

  function handleAddToBag(
    phone: Phone,
    finish?: string,
    storage?: string,
    customPrice?: number,
    openDrawer = false
  ) {
    if (phone.stock <= 0) return;
    const selectedFinish = finish || phone.finishes[0]?.name || 'Standard';
    const selectedStorage = storage || phone.storageOptions[0]?.label || '128 GB';
    const baseDelta =
      phone.storageOptions.find((s) => s.label === selectedStorage)?.delta ?? 0;
    const unitPrice = customPrice ?? phone.basePrice + baseDelta;

    setBag((prev) => {
      const existingIdx = prev.findIndex(
        (i) =>
          i.phoneId === phone.id &&
          i.selectedFinish === selectedFinish &&
          i.selectedStorage === selectedStorage
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: Math.min(phone.stock, next[existingIdx].quantity + 1),
        };
        return next;
      }
      return [
        ...prev,
        {
          phoneId: phone.id,
          sku: phone.sku,
          brand: phone.brand,
          name: phone.name,
          selectedFinish,
          selectedStorage,
          unitPrice,
          quantity: 1,
          imageUrl: phone.imageUrl,
          svgPreset: phone.svgPreset,
        },
      ];
    });

    setJustAddedId(phone.id);
    window.setTimeout(() => setJustAddedId((curr) => (curr === phone.id ? null : curr)), 1400);
    if (openDrawer) {
      setIsBagOpen(true);
    }
  }

  function handleUpdateQty(index: number, delta: number) {
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[index].quantity + delta;
      if (updatedQty <= 0) {
        next.splice(index, 1);
      } else {
        next[index] = { ...next[index], quantity: updatedQty };
      }
      return next;
    });
  }

  function handleRemoveItem(index: number) {
    setBag((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleOrderSuccess(order: Order) {
    setBag([]);
    setLastOrderNumber(order.orderNumber);
    loadPhones();
  }

  function handleToggleCompare(id: number) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function handleToggleWishlist(id: number) {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#18181B]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5E5E0]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
          >
            Meridian Mobile
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
            <a
              href="#catalog"
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              All Phones
            </a>
            <a
              href="#compare"
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Compare
            </a>
            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Phone Advisor
            </button>
            <button
              type="button"
              onClick={() => setIsTrackerOpen(true)}
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => setIsSellerOpen(true)}
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Seller Desk
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                justAddedId !== null
                  ? 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
                  : 'bg-[#18181B] hover:bg-zinc-800'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({bagCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5E5E0] text-zinc-700"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden px-6 py-3 border-t border-[#E5E5E0] bg-white flex flex-wrap gap-4 text-sm font-medium text-zinc-700">
            <a href="#catalog" onClick={() => setMobileMenuOpen(false)}>
              All Phones
            </a>
            <a href="#compare" onClick={() => setMobileMenuOpen(false)}>
              Compare
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsChatOpen(true);
              }}
            >
              Phone Advisor
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsTrackerOpen(true);
              }}
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsSellerOpen(true);
              }}
            >
              Seller Desk
            </button>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Storefront Hero Section */}
        <section className="bg-white border-b border-[#E5E5E0]">
          <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
                <p className="text-xs font-medium text-zinc-500 tracking-wide">
                  Direct Hardware Store · Unlocked Global 5G &amp; VoLTE
                </p>
                <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-zinc-950 text-balance">
                  Every Form Factor. Unlocked &amp; Warranted.
                </h1>
                <p className="text-base text-zinc-600 leading-relaxed max-w-lg">
                  Explore new and certified iPhones, titanium flagships, precision foldables, IP69K rugged field phones, 165Hz gaming rigs, palm-sized compacts, and 4G classics.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore All Varieties
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsChatOpen(true)}
                    className="inline-flex items-center px-5 py-3 rounded-lg border border-[#E5E5E0] bg-white text-zinc-800 text-sm font-medium hover:border-zinc-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    Ask Phone Advisor
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative w-full h-full min-h-[280px] aspect-[16/9] lg:aspect-auto rounded-xl overflow-hidden border border-[#E5E5E0] bg-[#F1F1EE]">
                  <img
                    src={HERO_IMAGE}
                    alt="Lineup of brushed titanium, obsidian matte, and anodized silver smartphones on limestone"
                    referrerPolicy="no-referrer"
                    className="w-full h-full lg:h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Storefront Guarantees Strip */}
            <div className="mt-10 pt-8 border-t border-[#E5E5E0] grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="text-sm font-semibold text-zinc-950">iPhone &amp; Android Lineup</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  iPhone 16 Series, Flagship, Foldable, Rugged, Gaming &amp; Classic
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-950">24-Month Warranty</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  72-point lab verification on all new &amp; certified units
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-950">Apple Pay &amp; COD</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Apple Pay, Card, Bank Transfer, or Cash on Delivery
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-950">Quick Start eSIM</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Carrier-unlocked Dual eSIM &amp; MagSafe ready worldwide
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Catalog & Filter Workspace */}
        <section id="catalog" className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
                Phone Catalog
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600">
                Browse {filteredPhones.length} available models across all hardware categories.
              </p>
            </div>
            <div className="text-xs text-zinc-500 tabular-nums">
              Showing {filteredPhones.length} of {phones.length} varieties
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white p-4 rounded-xl border border-[#E5E5E0] mb-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Interactive Category Segmented Control */}
              <div
                className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F1EE] rounded-lg"
                role="tablist"
                aria-label="Phone categories"
              >
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-zinc-950 shadow-sm'
                          : 'text-zinc-600 hover:text-zinc-950'
                      }`}
                    >
                      {cat === 'All' ? 'All Varieties' : cat}
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search iPhone, chip, or brand..."
                  aria-label="Search phones"
                  className="w-full pl-10 pr-4 py-2 text-base sm:text-sm rounded-lg border border-[#E5E5E0] bg-[#F7F7F5] focus:bg-white focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E5E0] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filter by
                </span>
                <select
                  aria-label="Filter by brand"
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E5E5E0] bg-white text-zinc-800"
                >
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b === 'All' ? 'All Brands' : b}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by condition"
                  value={selectedCondition}
                  onChange={(e) =>
                    setSelectedCondition(e.target.value as 'All' | PhoneCondition)
                  }
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E5E5E0] bg-white text-zinc-800"
                >
                  <option value="All">All Conditions</option>
                  <option value="New">Brand New</option>
                  <option value="Certified Refurbished">Certified Refurbished</option>
                </select>
                <button
                  type="button"
                  aria-pressed={showWishlistOnly}
                  onClick={() => setShowWishlistOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    showWishlistOnly
                      ? 'border-rose-300 bg-rose-50 text-rose-700'
                      : 'border-[#E5E5E0] bg-white text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      showWishlistOnly ? 'fill-rose-600 text-rose-600' : 'text-zinc-500'
                    }`}
                  />
                  <span className="tabular-nums">Wishlist ({wishlistIds.length})</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs text-zinc-500">
                  Sort
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as 'featured' | 'price_asc' | 'price_desc' | 'rating'
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E5E5E0] bg-white text-zinc-800"
                >
                  <option value="featured">Featured Varieties</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-[420px] rounded-xl bg-white border border-[#E5E5E0] animate-pulse"
                />
              ))}
            </div>
          ) : loadError ? (
            <div className="p-8 rounded-xl bg-white border border-[#E5E5E0] text-center space-y-3">
              <p className="text-sm text-zinc-700">{loadError}</p>
              <button
                type="button"
                onClick={loadPhones}
                className="px-4 py-2 rounded-lg bg-[#18181B] text-white text-xs font-medium"
              >
                Retry Loading Catalog
              </button>
            </div>
          ) : filteredPhones.length === 0 ? (
            <div className="p-12 rounded-xl bg-white border border-[#E5E5E0] text-center space-y-3">
              <p className="text-base font-medium text-zinc-900">No devices match those filters</p>
              <p className="text-sm text-zinc-500">
                Try clearing your search term or switching back to All Varieties.
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowWishlistOnly(false);
                  setSelectedCategory('All');
                  setSelectedBrand('All');
                  setSelectedCondition('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg border border-[#E5E5E0] text-xs font-medium text-zinc-800 hover:border-zinc-400"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredPhones.map((phone) => {
                const isCompared = compareIds.includes(phone.id);
                const isWishlisted = wishlistIds.includes(phone.id);
                const wasAdded = justAddedId === phone.id;

                return (
                  <article
                    key={phone.id}
                    className="group bg-white rounded-xl border border-[#E5E5E0] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setActivePhone(phone)}
                        className="text-left block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                        aria-label={`Inspect ${phone.brand} ${phone.name}`}
                      >
                        <PhoneMedia
                          name={phone.name}
                          brand={phone.brand}
                          imageUrl={phone.imageUrl}
                          svgPreset={phone.svgPreset}
                          className="aspect-[4/3] w-full border-b border-[#E5E5E0]"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleWishlist(phone.id)}
                        aria-pressed={isWishlisted}
                        aria-label={
                          isWishlisted
                            ? `Remove ${phone.name} from wishlist`
                            : `Save ${phone.name} to wishlist`
                        }
                        title={isWishlisted ? 'Saved to Wishlist' : 'Save to Wishlist'}
                        className={`absolute top-3 right-3 w-10 h-10 inline-flex items-center justify-center rounded-lg border transition-colors ${
                          isWishlisted
                            ? 'bg-white border-rose-200 text-rose-600 shadow-sm'
                            : 'bg-white/90 border-[#E5E5E0] text-zinc-600 hover:text-zinc-950 hover:border-zinc-400'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600' : ''}`}
                        />
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      {/* Unboxed metadata with typographic separators */}
                      <div className="text-xs text-zinc-500 mb-1.5">
                        <span>{phone.brand}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{phone.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{phone.condition}</span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setActivePhone(phone)}
                          className="text-left text-base font-semibold text-zinc-950 hover:text-[#1D4ED8] transition-colors"
                        >
                          {phone.name}
                        </button>
                        <span className="text-sm font-semibold text-zinc-950 tabular-nums shrink-0">
                          ${phone.basePrice.toLocaleString()}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                        {phone.displaySpec} · {phone.processorSpec} · {phone.batterySpec}
                      </p>

                      {/* Finish swatches & stock */}
                      <div className="mt-4 pt-3 border-t border-[#E5E5E0] flex items-center justify-between text-xs text-zinc-500">
                        <div className="flex items-center gap-1.5">
                          {phone.finishes.map((f) => (
                            <span
                              key={f.name}
                              title={f.name}
                              className="w-3 h-3 rounded-full border border-black/15"
                              style={{ backgroundColor: f.hex }}
                            />
                          ))}
                          <span className="ml-1 text-[11px]">
                            {phone.storageOptions[0]?.label}
                          </span>
                        </div>
                        <span className="tabular-nums">
                          {phone.stock > 0 ? `${phone.stock} in stock` : 'Sold out'}
                        </span>
                      </div>

                      {/* Card Action Row */}
                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={phone.stock <= 0}
                          onClick={() => handleAddToBag(phone)}
                          title={`Quick Add ${phone.finishes[0]?.name || 'Standard'} · ${phone.storageOptions[0]?.label || '128 GB'}`}
                          aria-label={`Quick Add ${phone.name} (${phone.finishes[0]?.name || 'Standard'}, ${phone.storageOptions[0]?.label || '128 GB'}) to bag`}
                          className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-medium disabled:bg-zinc-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap ${
                            wasAdded
                              ? 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
                              : 'bg-[#18181B] hover:bg-zinc-800'
                          }`}
                        >
                          {wasAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Added
                            </>
                          ) : phone.stock > 0 ? (
                            'Quick Add'
                          ) : (
                            'Out of Stock'
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivePhone(phone)}
                          className="px-3.5 py-2.5 rounded-lg border border-[#E5E5E0] text-xs font-medium text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                        >
                          Specs
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleCompare(phone.id)}
                          aria-pressed={isCompared}
                          className={`px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            isCompared
                              ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]'
                              : 'border-[#E5E5E0] text-zinc-600 hover:border-zinc-400'
                          }`}
                        >
                          {isCompared ? 'Compared' : 'Compare'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Side-by-Side Spec Comparison */}
          <CompareSection
            phones={comparedPhones}
            onRemoveCompare={(id) =>
              setCompareIds((prev) => prev.filter((item) => item !== id))
            }
            onInspectPhone={(phone) => setActivePhone(phone)}
          />
        </section>

        {/* Craftsmanship & Fulfillment Standards */}
        <section className="bg-white border-t border-[#E5E5E0]">
          <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-2.5">
              <ShieldCheck className="w-5 h-5 text-zinc-800 stroke-[1.5]" />
              <h3 className="text-base font-semibold text-zinc-950">
                72-Point Bench Inspection
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Every new and certified pre-owned phone undergoes RF band calibration, battery cell health verification, and display uniformity testing prior to dispatch.
              </p>
            </div>

            <div className="space-y-2.5">
              <Truck className="w-5 h-5 text-zinc-800 stroke-[1.5]" />
              <h3 className="text-base font-semibold text-zinc-950">
                Insured Delivery &amp; COD
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Complimentary signature-required courier delivery on orders over $500, with full support for Card, Bank Transfer, and Cash on Delivery verification.
              </p>
            </div>

            <div className="space-y-2.5">
              <Code2 className="w-5 h-5 text-zinc-800 stroke-[1.5]" />
              <h3 className="text-base font-semibold text-zinc-950">
                Self-Hostable PHP &amp; MySQL Bundle
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Need to deploy this exact phone selling platform on an Apache, Nginx, or XAMPP server? Inspect or download the complete PHP 8 + PDO + JS + HTML/CSS package anytime.
              </p>
              <button
                type="button"
                onClick={() => setIsPhpModalOpen(true)}
                className="text-xs font-medium text-[#1D4ED8] hover:underline underline-offset-4"
              >
                Inspect &amp; Download PHP Source →
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E5E5E0] bg-[#F7F7F5]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-6 text-xs text-zinc-500">
          <div>Meridian Mobile · Direct Hardware Retail &amp; Inventory System</div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#catalog" className="hover:text-zinc-900 transition-colors">
              Catalog
            </a>
            <button
              type="button"
              onClick={() => setIsTrackerOpen(true)}
              className="hover:text-zinc-900 transition-colors"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => setIsSellerOpen(true)}
              className="hover:text-zinc-900 transition-colors"
            >
              Seller Desk
            </button>
            <button
              type="button"
              onClick={() => setIsPhpModalOpen(true)}
              className="hover:text-zinc-900 transition-colors"
            >
              Download PHP / JS / HTML / CSS
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        phone={activePhone}
        onClose={() => setActivePhone(null)}
        onAddToBag={(phone, finish, storage, price) =>
          handleAddToBag(phone, finish, storage, price, true)
        }
      />

      <BagDrawer
        isOpen={isBagOpen}
        items={bag}
        onClose={() => setIsBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderSuccess={handleOrderSuccess}
      />

      <OrderTrackerModal
        isOpen={isTrackerOpen}
        initialOrderNumber={lastOrderNumber}
        onClose={() => setIsTrackerOpen(false)}
      />

      <SellerDeskModal
        isOpen={isSellerOpen}
        phones={phones}
        onClose={() => setIsSellerOpen(false)}
        onInventoryChanged={loadPhones}
      />

      <PhpExportModal
        isOpen={isPhpModalOpen}
        onClose={() => setIsPhpModalOpen(false)}
      />

      <ChatAssistantDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
    </div>
  );
}
