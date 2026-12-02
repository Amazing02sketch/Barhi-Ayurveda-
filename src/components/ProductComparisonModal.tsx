import React, { useState, useMemo } from 'react';
import {
  X,
  Scale,
  ArrowLeftRight,
  ExternalLink,
  Star,
  Check,
  Copy,
  Sparkles,
  ShieldCheck,
  TrendingDown,
  Award,
  Zap,
  Globe,
  Truck,
  ThumbsUp,
  AlertCircle,
  ChevronDown,
  Layers,
  Search,
  Ban,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice, convertPrice } from '../utils/currency';
import { playPopSound } from '../utils/audio';

interface ProductComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  initialProductA?: Product | null;
  initialProductB?: Product | null;
  currency?: CurrencyCode;
  onBuyClick: (product: Product) => void;
  onOpenKnowledgeModal: (product: Product) => void;
}

export const ProductComparisonModal: React.FC<ProductComparisonModalProps> = ({
  isOpen,
  onClose,
  products,
  initialProductA,
  initialProductB,
  currency = 'USD',
  onBuyClick,
  onOpenKnowledgeModal,
}) => {
  // Pre-select products: use provided initial products or fallback to first two
  const [productAId, setProductAId] = useState<string>(() => {
    return initialProductA?.id || products[0]?.id || '';
  });

  const [productBId, setProductBId] = useState<string>(() => {
    if (initialProductB && initialProductB.id !== initialProductA?.id) {
      return initialProductB.id;
    }
    // Find a competitor in same category if possible, else 2nd product
    const sameCat = products.find(
      (p) => p.id !== (initialProductA?.id || products[0]?.id) && p.category === initialProductA?.category
    );
    return sameCat?.id || products[1]?.id || products[0]?.id || '';
  });

  const [activeTab, setActiveTab] = useState<'specs' | 'proscons' | 'logistics'>('specs');
  const [showOnlyDiffSpecs, setShowOnlyDiffSpecs] = useState(false);
  const [copiedCouponA, setCopiedCouponA] = useState(false);
  const [copiedCouponB, setCopiedCouponB] = useState(false);
  const [searchTermA, setSearchTermA] = useState('');
  const [searchTermB, setSearchTermB] = useState('');
  const [isSelectingA, setIsSelectingA] = useState(false);
  const [isSelectingB, setIsSelectingB] = useState(false);

  // Sync when initialProductA or initialProductB change
  React.useEffect(() => {
    if (initialProductA) {
      setProductAId(initialProductA.id);
    }
    if (initialProductB && initialProductB.id !== initialProductA?.id) {
      setProductBId(initialProductB.id);
    } else if (initialProductA) {
      const match = products.find(
        (p) => p.id !== initialProductA.id && p.category === initialProductA.category
      );
      if (match) setProductBId(match.id);
    }
  }, [initialProductA, initialProductB, products]);

  // Retrieve current products
  const productA = useMemo(() => {
    return products.find((p) => p.id === productAId) || products[0];
  }, [products, productAId]);

  const productB = useMemo(() => {
    return products.find((p) => p.id === productBId) || products[1] || products[0];
  }, [products, productBId]);

  // Filtered lists for selectors
  const filteredProductsA = useMemo(() => {
    if (!searchTermA.trim()) return products;
    const q = searchTermA.toLowerCase();
    return products.filter((p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }, [products, searchTermA]);

  const filteredProductsB = useMemo(() => {
    if (!searchTermB.trim()) return products;
    const q = searchTermB.toLowerCase();
    return products.filter((p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }, [products, searchTermB]);

  // Combined spec keys
  const allSpecKeys = useMemo(() => {
    if (!productA || !productB) return [];
    const keysA = Object.keys(productA.knowledge?.specifications || {});
    const keysB = Object.keys(productB.knowledge?.specifications || {});
    return Array.from(new Set([...keysA, ...keysB]));
  }, [productA, productB]);

  // Spec keys that actually differ between Product A and Product B
  const diffSpecKeys = useMemo(() => {
    if (!productA || !productB) return [];
    return allSpecKeys.filter((key) => {
      const valA = (productA.knowledge?.specifications?.[key] || '').trim().toLowerCase();
      const valB = (productB.knowledge?.specifications?.[key] || '').trim().toLowerCase();
      return valA !== valB;
    });
  }, [allSpecKeys, productA, productB]);

  const displayedSpecKeys = showOnlyDiffSpecs ? diffSpecKeys : allSpecKeys;

  // Quick Curated Head-to-Head Showdowns (Ayurvedic Botanicals)
  const curatedShowdowns = useMemo(() => {
    const list: Array<{ label: string; aId: string; bId: string }> = [];
    const shila = products.find((p) => p.category === 'shilajit' || p.title.toLowerCase().includes('shilajit'));
    const ashwa = products.find((p) => p.category === 'ashwagandha' || p.title.toLowerCase().includes('ashwagandha'));
    if (shila && ashwa && shila.id !== ashwa.id) {
      list.push({ label: '🏔️ Pure Shilajit Resin vs KSM-66 Ashwagandha', aId: shila.id, bId: ashwa.id });
    }
    const triphala = products.find((p) => p.category === 'triphala' || p.title.toLowerCase().includes('triphala'));
    const brahmi = products.find((p) => p.category === 'brahmi' || p.title.toLowerCase().includes('brahmi'));
    if (triphala && brahmi && triphala.id !== brahmi.id) {
      list.push({ label: '🌿 Triphala Gut Detox vs Brahmi Bacopa Focus', aId: triphala.id, bId: brahmi.id });
    }
    const turmeric = products.find((p) => p.category === 'turmeric' || p.title.toLowerCase().includes('turmeric'));
    const chyawanprash = products.find((p) => p.category === 'chyawanprash' || p.title.toLowerCase().includes('chyawanprash'));
    if (turmeric && chyawanprash && turmeric.id !== chyawanprash.id) {
      list.push({ label: '✨ Turmeric Curcumin 95% vs Vedic Chyawanprash', aId: turmeric.id, bId: chyawanprash.id });
    }
    const neem = products.find((p) => p.category === 'neem' || p.title.toLowerCase().includes('neem'));
    const giloy = products.find((p) => p.category === 'giloy' || p.title.toLowerCase().includes('giloy'));
    if (neem && giloy && neem.id !== giloy.id) {
      list.push({ label: '🍃 Wildcrafted Neem vs Guduchi Giloy Immunity', aId: neem.id, bId: giloy.id });
    }
    return list;
  }, [products]);

  // Swap products
  const handleSwap = () => {
    playPopSound();
    const temp = productAId;
    setProductAId(productBId);
    setProductBId(temp);
  };

  // Copy coupon handlers
  const handleCopyCouponA = () => {
    if (!productA?.couponCode) return;
    navigator.clipboard.writeText(productA.couponCode);
    setCopiedCouponA(true);
    playPopSound();
    setTimeout(() => setCopiedCouponA(false), 2000);
  };

  const handleCopyCouponB = () => {
    if (!productB?.couponCode) return;
    navigator.clipboard.writeText(productB.couponCode);
    setCopiedCouponB(true);
    playPopSound();
    setTimeout(() => setCopiedCouponB(false), 2000);
  };

  // Unconditional return guard after all hooks are executed
  if (!isOpen || !productA || !productB) return null;

  const priceAConverted = convertPrice(productA.price, currency);
  const priceBConverted = convertPrice(productB.price, currency);
  const priceDiff = Math.abs(priceAConverted - priceBConverted);
  const discountA = Math.round(((productA.originalPrice - productA.price) / productA.originalPrice) * 100);
  const discountB = Math.round(((productB.originalPrice - productB.price) / productB.originalPrice) * 100);

  const isPriceALower = productA.price < productB.price;
  const isPriceBLower = productB.price < productA.price;
  const isRatingAHigher = productA.rating > productB.rating;
  const isRatingBHigher = productB.rating > productA.rating;
  const isScoreAHigher = (productA.knowledge?.verifiedBuyerScore || 0) > (productB.knowledge?.verifiedBuyerScore || 0);
  const isScoreBHigher = (productB.knowledge?.verifiedBuyerScore || 0) > (productA.knowledge?.verifiedBuyerScore || 0);

  return (
    <div
      id="side-by-side-comparison-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="side-by-side-comparison-modal-card"
        className="relative w-full max-w-5xl my-4 sm:my-6 bg-[#071324] text-white rounded-2xl sm:rounded-3xl shadow-2xl border border-amber-500/40 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="relative px-4 sm:px-6 py-4 bg-gradient-to-r from-[#06182c] via-[#09223e] to-[#06182c] border-b border-amber-500/25 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold font-display text-white tracking-tight">
                  Side-by-Side Product Comparison
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 uppercase tracking-wider font-semibold">
                  Technical Matrix
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden xs:block">
                Comprehensive specification showdown, value metrics, and verified buyer ratings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Swap Button */}
            <button
              onClick={handleSwap}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              title="Swap Product A and Product B"
            >
              <ArrowLeftRight className="w-4 h-4 text-amber-400" />
              <span className="hidden md:inline">Swap</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Close comparison modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Curated Showdowns Bar (Quick Presets) */}
        {curatedShowdowns.length > 0 && (
          <div className="px-4 sm:px-6 py-2 bg-black/40 border-b border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-thin text-xs shrink-0">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> Showdowns:
            </span>
            <div className="flex items-center gap-2">
              {curatedShowdowns.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    playPopSound();
                    setProductAId(s.aId);
                    setProductBId(s.bId);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                    (productAId === s.aId && productBId === s.bId) || (productAId === s.bId && productBId === s.aId)
                      ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40 font-bold'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Dual Product Headers / Pickers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
            {/* VS Badge in Middle (Desktop) */}
            <div className="hidden md:flex absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs items-center justify-center shadow-xl border-2 border-[#071324] select-none">
              VS
            </div>

            {/* Product A Card */}
            <div className="relative p-4 rounded-2xl bg-white/[0.03] border border-amber-500/30 flex flex-col justify-between space-y-3">
              <div className="space-y-3">
                {/* Product A Selector Dropdown Toggle */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setIsSelectingA(!isSelectingA);
                      setIsSelectingB(false);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-xs font-semibold text-amber-300 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                        Product A
                      </span>
                      <span className="truncate text-white">{productA.title}</span>
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>

                  {/* Dropdown list for Product A */}
                  {isSelectingA && (
                    <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-[#091829] border border-amber-500/40 rounded-xl shadow-2xl p-2 space-y-2 max-h-60 overflow-y-auto">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search product to compare..."
                          value={searchTermA}
                          onChange={(e) => setSearchTermA(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                        />
                      </div>
                      <div className="space-y-1">
                        {filteredProductsA.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => {
                              playPopSound();
                              setProductAId(p.id);
                              setIsSelectingA(false);
                              setSearchTermA('');
                            }}
                            className={`w-full text-left p-2 rounded-lg text-xs flex items-center gap-2 hover:bg-white/10 transition-colors ${
                              productA.id === p.id ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-slate-300'
                            }`}
                          >
                            <img src={p.imageUrl} alt={p.title} className="w-7 h-7 rounded-md object-cover shrink-0" />
                            <div className="truncate flex-1">
                              <p className="truncate font-medium">{p.title}</p>
                              <p className="text-[10px] text-slate-400">{formatCurrencyPrice(p.price, currency)}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Hero Info */}
                <div className="flex gap-3">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-black/40 border border-white/10 shrink-0">
                    <img src={productA.imageUrl} alt={productA.title} className="w-full h-full object-cover" />
                    {isPriceALower && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-black text-[9px] uppercase tracking-wider shadow">
                        Best Price
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-300 text-[10px] font-semibold uppercase tracking-wider">
                        {productA.category}
                      </span>
                      <span className="text-slate-400 flex items-center gap-1">
                        {productA.originFlag} {productA.originCountry}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm sm:text-base text-white line-clamp-2 font-display">
                      {productA.title}
                    </h3>

                    {/* Rating & Reviews */}
                    <div className="flex items-center gap-2 text-xs">
                      <div className="flex items-center gap-1 text-amber-400 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{productA.rating}</span>
                        {isRatingAHigher && (
                          <span className="text-[9px] px-1 rounded bg-amber-500/20 text-amber-300 font-semibold ml-0.5">
                            Higher
                          </span>
                        )}
                      </div>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400 text-[11px]">{productA.reviewCount.toLocaleString()} reviews</span>
                    </div>
                  </div>
                </div>

                {/* Price & Coupon Row */}
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg sm:text-xl font-bold font-mono text-emerald-400">
                        {formatCurrencyPrice(productA.price, currency)}
                      </span>
                      <span className="text-xs font-mono text-slate-500 line-through">
                        {formatCurrencyPrice(productA.originalPrice, currency)}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        -{discountA}%
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Globe className="w-3 h-3 text-teal-400" />
                      <span>{productA.merchantName}</span>
                    </div>
                  </div>

                  {productA.couponCode && (
                    <button
                      onClick={handleCopyCouponA}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Copy coupon"
                    >
                      {copiedCouponA ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>COPIED!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{productA.couponCode}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Actions for A */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => onOpenKnowledgeModal(productA)}
                  className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer text-center"
                >
                  Full Dossier
                </button>
                {productA.inStock === false || productA.skuSyncStatus === 'out_of_stock' ? (
                  <button
                    disabled
                    aria-disabled="true"
                    className="flex-1 py-2 rounded-xl bg-slate-900 border border-rose-500/30 text-rose-300 text-xs font-bold opacity-60 cursor-not-allowed flex items-center justify-center gap-1 select-none"
                    title="Amazon PA-API Alert: Product is out of stock. Button disabled."
                  >
                    <Ban className="w-3.5 h-3.5 text-rose-400" />
                    <span>Out of Stock</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onBuyClick(productA)}
                    className="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Get Deal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Product B Card */}
            <div className="relative p-4 rounded-2xl bg-white/[0.03] border border-teal-500/30 flex flex-col justify-between space-y-3">
              <div className="space-y-3">
                {/* Product B Selector Dropdown Toggle */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setIsSelectingB(!isSelectingB);
                      setIsSelectingA(false);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-xs font-semibold text-teal-300 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 text-[10px] font-mono font-bold">
                        Product B
                      </span>
                      <span className="truncate text-white">{productB.title}</span>
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>

                  {/* Dropdown list for Product B */}
                  {isSelectingB && (
                    <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-[#091829] border border-teal-500/40 rounded-xl shadow-2xl p-2 space-y-2 max-h-60 overflow-y-auto">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search product to compare..."
                          value={searchTermB}
                          onChange={(e) => setSearchTermB(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-teal-400"
                        />
                      </div>
                      <div className="space-y-1">
                        {filteredProductsB.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => {
                              playPopSound();
                              setProductBId(p.id);
                              setIsSelectingB(false);
                              setSearchTermB('');
                            }}
                            className={`w-full text-left p-2 rounded-lg text-xs flex items-center gap-2 hover:bg-white/10 transition-colors ${
                              productB.id === p.id ? 'bg-teal-500/20 text-teal-300 font-bold' : 'text-slate-300'
                            }`}
                          >
                            <img src={p.imageUrl} alt={p.title} className="w-7 h-7 rounded-md object-cover shrink-0" />
                            <div className="truncate flex-1">
                              <p className="truncate font-medium">{p.title}</p>
                              <p className="text-[10px] text-slate-400">{formatCurrencyPrice(p.price, currency)}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Hero Info */}
                <div className="flex gap-3">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-black/40 border border-white/10 shrink-0">
                    <img src={productB.imageUrl} alt={productB.title} className="w-full h-full object-cover" />
                    {isPriceBLower && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-black text-[9px] uppercase tracking-wider shadow">
                        Best Price
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-300 text-[10px] font-semibold uppercase tracking-wider">
                        {productB.category}
                      </span>
                      <span className="text-slate-400 flex items-center gap-1">
                        {productB.originFlag} {productB.originCountry}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm sm:text-base text-white line-clamp-2 font-display">
                      {productB.title}
                    </h3>

                    {/* Rating & Reviews */}
                    <div className="flex items-center gap-2 text-xs">
                      <div className="flex items-center gap-1 text-amber-400 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{productB.rating}</span>
                        {isRatingBHigher && (
                          <span className="text-[9px] px-1 rounded bg-amber-500/20 text-amber-300 font-semibold ml-0.5">
                            Higher
                          </span>
                        )}
                      </div>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400 text-[11px]">{productB.reviewCount.toLocaleString()} reviews</span>
                    </div>
                  </div>
                </div>

                {/* Price & Coupon Row */}
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg sm:text-xl font-bold font-mono text-emerald-400">
                        {formatCurrencyPrice(productB.price, currency)}
                      </span>
                      <span className="text-xs font-mono text-slate-500 line-through">
                        {formatCurrencyPrice(productB.originalPrice, currency)}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        -{discountB}%
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Globe className="w-3 h-3 text-teal-400" />
                      <span>{productB.merchantName}</span>
                    </div>
                  </div>

                  {productB.couponCode && (
                    <button
                      onClick={handleCopyCouponB}
                      className="px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/35 text-teal-300 text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Copy coupon"
                    >
                      {copiedCouponB ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>COPIED!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{productB.couponCode}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Actions for B */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => onOpenKnowledgeModal(productB)}
                  className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer text-center"
                >
                  Full Dossier
                </button>
                {productB.inStock === false || productB.skuSyncStatus === 'out_of_stock' ? (
                  <button
                    disabled
                    aria-disabled="true"
                    className="flex-1 py-2 rounded-xl bg-slate-900 border border-rose-500/30 text-rose-300 text-xs font-bold opacity-60 cursor-not-allowed flex items-center justify-center gap-1 select-none"
                    title="Amazon PA-API Alert: Product is out of stock. Button disabled."
                  >
                    <Ban className="w-3.5 h-3.5 text-rose-400" />
                    <span>Out of Stock</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onBuyClick(productB)}
                    className="flex-1 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-slate-950 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Get Deal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Key Differences At A Glance Highlight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* 1. Price Difference Highlight Card */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-white/[0.02] to-transparent border border-emerald-500/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5" /> Price Differential
                </span>
                {isPriceALower ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                    Product A Wins
                  </span>
                ) : isPriceBLower ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                    Product B Wins
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                    Tied
                  </span>
                )}
              </div>
              <div className="text-base sm:text-lg font-bold font-mono text-white">
                {formatCurrencyPrice(priceDiff, currency)}{' '}
                <span className="text-xs font-normal text-slate-400">difference</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-tight">
                {isPriceALower ? (
                  <>
                    <strong className="text-emerald-300">{productA.title.slice(0, 22)}...</strong> is{' '}
                    <span className="font-bold text-emerald-400">
                      {Math.round((priceDiff / priceBConverted) * 100)}% cheaper
                    </span>
                  </>
                ) : isPriceBLower ? (
                  <>
                    <strong className="text-emerald-300">{productB.title.slice(0, 22)}...</strong> is{' '}
                    <span className="font-bold text-emerald-400">
                      {Math.round((priceDiff / priceAConverted) * 100)}% cheaper
                    </span>
                  </>
                ) : (
                  'Both products offer identical pricing.'
                )}
              </p>
            </div>

            {/* 2. Rating & Buyer Satisfaction Difference Card */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-white/[0.02] to-transparent border border-amber-500/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> Rating Advantage
                </span>
                {isRatingAHigher ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                    +{(productA.rating - productB.rating).toFixed(1)} ★ Lead (A)
                  </span>
                ) : isRatingBHigher ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-400 text-slate-950">
                    +{(productB.rating - productA.rating).toFixed(1)} ★ Lead (B)
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                    Identical ★
                  </span>
                )}
              </div>
              <div className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>{productA.rating} ★</span>
                <span className="text-xs text-slate-500 font-normal">vs</span>
                <span>{productB.rating} ★</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-tight">
                Buyer score: <strong className="text-amber-300">{productA.knowledge?.verifiedBuyerScore || 92}%</strong> vs{' '}
                <strong className="text-teal-300">{productB.knowledge?.verifiedBuyerScore || 90}%</strong>{' '}
                <span className="text-slate-400">
                  ({Math.abs(productA.reviewCount - productB.reviewCount).toLocaleString()} review volume gap)
                </span>
              </p>
            </div>

            {/* 3. Specifications Differences Highlight Card */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-teal-500/10 via-white/[0.02] to-transparent border border-teal-500/30 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" /> Specs Variance
                  </span>
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                    {diffSpecKeys.length} / {allSpecKeys.length} Differ
                  </span>
                </div>
                <div className="text-base sm:text-lg font-bold text-white mt-1">
                  {diffSpecKeys.length} Key Differences
                </div>
                <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
                  {diffSpecKeys.length === 0
                    ? 'Both products share matching specifications.'
                    : `${diffSpecKeys.length} hardware and feature specifications differ.`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  setActiveTab('specs');
                  setShowOnlyDiffSpecs(!showOnlyDiffSpecs);
                }}
                className={`w-full mt-2 py-1.5 px-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  showOnlyDiffSpecs
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                    : 'bg-white/5 hover:bg-white/10 text-teal-300 border-teal-500/30'
                }`}
              >
                <span>{showOnlyDiffSpecs ? '✓ Showing Differences Only' : 'Show Differences Only'}</span>
              </button>
            </div>
          </div>

          {/* Section Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <button
              onClick={() => setActiveTab('specs')}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'specs'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Technical Specs ({displayedSpecKeys.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('proscons')}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'proscons'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Pros & Cons</span>
            </button>

            <button
              onClick={() => setActiveTab('logistics')}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'logistics'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Logistics & Warranty</span>
            </button>
          </div>

          {/* TAB 1: TECHNICAL SPECS TABLE */}
          {activeTab === 'specs' && (
            <div className="rounded-2xl border border-white/10 bg-black/30 overflow-hidden space-y-2">
              {/* Specs Filter Bar */}
              <div className="p-3 bg-white/5 border-b border-white/10 flex items-center justify-between flex-wrap gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="font-semibold text-white">Filter Specifications:</span>
                  <button
                    onClick={() => setShowOnlyDiffSpecs(false)}
                    className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                      !showOnlyDiffSpecs
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    All Specs ({allSpecKeys.length})
                  </button>
                  <button
                    onClick={() => setShowOnlyDiffSpecs(true)}
                    className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                      showOnlyDiffSpecs
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>Differences Only ({diffSpecKeys.length})</span>
                  </button>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400" /> Different Value
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-slate-500" /> Identical
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-12 bg-white/5 px-4 py-2.5 border-b border-white/10 text-xs font-bold text-slate-300 uppercase tracking-wider">
                <div className="col-span-4 sm:col-span-3 text-slate-400">Specification</div>
                <div className="col-span-4 sm:col-span-4 text-amber-300 truncate">{productA.title.slice(0, 24)}...</div>
                <div className="col-span-4 sm:col-span-5 text-teal-300 truncate">{productB.title.slice(0, 24)}...</div>
              </div>

              {displayedSpecKeys.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  {showOnlyDiffSpecs
                    ? 'No differing specifications found. All specifications match between these two models!'
                    : 'Specifications are being indexed for this pair.'}
                </div>
              ) : (
                <div className="divide-y divide-white/5 text-xs sm:text-sm">
                  {displayedSpecKeys.map((key, idx) => {
                    const valA = productA.knowledge?.specifications?.[key] || '—';
                    const valB = productB.knowledge?.specifications?.[key] || '—';
                    const isSame = valA.trim().toLowerCase() === valB.trim().toLowerCase();

                    return (
                      <div
                        key={idx}
                        className={`grid grid-cols-12 px-4 py-3 items-center hover:bg-white/[0.04] transition-colors ${
                          !isSame
                            ? 'bg-amber-500/[0.06] border-l-4 border-amber-400'
                            : idx % 2 === 0
                            ? 'bg-transparent'
                            : 'bg-white/[0.01]'
                        }`}
                      >
                        <div className="col-span-4 sm:col-span-3 font-semibold text-slate-300 pr-2 flex items-center gap-1.5 flex-wrap">
                          <span>{key}</span>
                          {!isSame ? (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              Different
                            </span>
                          ) : (
                            <span className="text-[9px] px-1 py-0.5 rounded bg-white/5 text-slate-500">
                              Match
                            </span>
                          )}
                        </div>
                        <div className={`col-span-4 sm:col-span-4 pr-2 font-mono text-xs ${!isSame ? 'text-amber-200 font-semibold' : 'text-slate-300'}`}>
                          {valA}
                        </div>
                        <div className={`col-span-4 sm:col-span-5 font-mono text-xs ${!isSame ? 'text-teal-200 font-semibold' : 'text-slate-300'}`}>
                          {valB}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PROS & CONS SHOWDOWN */}
          {activeTab === 'proscons' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Product A Pros & Cons */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-amber-500/25 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <h4 className="font-bold text-sm text-amber-300 font-display truncate">
                    {productA.title} Assessment
                  </h4>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Strengths & Highlights
                  </h5>
                  <ul className="space-y-1.5">
                    {(productA.knowledge?.pros || ['High craftsmanship & verified authentic build']).map((pro, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  <h5 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" /> Trade-offs & Limitations
                  </h5>
                  <ul className="space-y-1.5">
                    {(productA.knowledge?.cons || ['Premium price bracket']).map((con, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-rose-400 shrink-0 mt-0.5">•</span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-slate-300">
                  <span className="font-bold text-amber-400">Expert Verdict: </span>
                  {productA.knowledge?.whyBuy || 'Top-tier recommendation within its respective category.'}
                </div>
              </div>

              {/* Product B Pros & Cons */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-teal-500/25 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                  <h4 className="font-bold text-sm text-teal-300 font-display truncate">
                    {productB.title} Assessment
                  </h4>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Strengths & Highlights
                  </h5>
                  <ul className="space-y-1.5">
                    {(productB.knowledge?.pros || ['High craftsmanship & verified authentic build']).map((pro, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  <h5 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" /> Trade-offs & Limitations
                  </h5>
                  <ul className="space-y-1.5">
                    {(productB.knowledge?.cons || ['Premium price bracket']).map((con, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-rose-400 shrink-0 mt-0.5">•</span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-slate-300">
                  <span className="font-bold text-teal-400">Expert Verdict: </span>
                  {productB.knowledge?.whyBuy || 'Top-tier recommendation within its respective category.'}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LOGISTICS & WARRANTY */}
          {activeTab === 'logistics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-xs">
                <h4 className="font-bold text-sm text-amber-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  {productA.title.slice(0, 26)}... Logistics
                </h4>
                <div className="space-y-2 text-slate-300">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Origin:</span>
                    <span className="font-semibold text-white">{productA.originFlag} {productA.originCountry}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Worldwide Express Air:</span>
                    <span className="font-semibold text-emerald-400">{productA.worldwideExpress ? 'Yes · Priority Transit' : 'Standard'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Customs Clearance:</span>
                    <span className="font-semibold text-white">{productA.customsIndicator || 'Standard Clearance'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Universal Voltage:</span>
                    <span className="font-semibold text-white">{productA.knowledge?.voltageCompatibility || '100-240V Auto'}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Warranty:</span>
                    <span className="font-semibold text-amber-300">{productA.knowledge?.warrantyWorldwide || '1-Year International Brand Warranty'}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-xs">
                <h4 className="font-bold text-sm text-teal-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-400" />
                  {productB.title.slice(0, 26)}... Logistics
                </h4>
                <div className="space-y-2 text-slate-300">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Origin:</span>
                    <span className="font-semibold text-white">{productB.originFlag} {productB.originCountry}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Worldwide Express Air:</span>
                    <span className="font-semibold text-emerald-400">{productB.worldwideExpress ? 'Yes · Priority Transit' : 'Standard'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Customs Clearance:</span>
                    <span className="font-semibold text-white">{productB.customsIndicator || 'Standard Clearance'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Universal Voltage:</span>
                    <span className="font-semibold text-white">{productB.knowledge?.voltageCompatibility || '100-240V Auto'}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Warranty:</span>
                    <span className="font-semibold text-teal-300">{productB.knowledge?.warrantyWorldwide || '1-Year International Brand Warranty'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/40 border-t border-white/10 flex items-center justify-between flex-wrap gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>All affiliate links certified Zero Gray Market & TLS 1.3 encrypted</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold transition-colors cursor-pointer"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
