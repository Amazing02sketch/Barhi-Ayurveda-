import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  X,
  Search,
  Clipboard,
  ExternalLink,
  Check,
  AlertCircle,
  Loader2,
  Sparkles,
  Tag,
  Star,
  Globe,
  ShoppingBag,
  ShieldCheck,
  RotateCcw,
  Plus,
  ArrowRight,
  Info,
} from 'lucide-react';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';
import { playPopSound, playChimeSound } from '../utils/audio';
import { triggerHapticFeedback } from '../utils/haptics';

interface QuickAddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  currency: CurrencyCode;
}

const SAMPLE_ASINS = [
  { asin: 'B0CX23V2ZH', label: 'Pure Shilajit 50g' },
  { asin: 'B0013OUJ0S', label: 'Organic Ashwagandha' },
  { asin: 'B003GWG2N2', label: 'Organic Triphala' },
  { asin: 'B0019LX8R4', label: 'Brahmi Bacopa' },
];

export const QuickAddProductModal: React.FC<QuickAddProductModalProps> = ({
  isOpen,
  onClose,
  onAddProduct,
  currency,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fetchedProduct, setFetchedProduct] = useState<Product | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setSuccessNotice(null);
      setFetchedProduct(null);
      setInputVal('');
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setInputVal(text.trim());
          triggerHapticFeedback('light');
          playPopSound();
        }
      }
    } catch {
      // Clipboard read permission might not be granted
    }
  };

  const handleFetchMetadata = async (overrideInput?: string) => {
    const target = (overrideInput || inputVal).trim();
    if (!target) {
      setErrorMsg('Please paste an Amazon ASIN (e.g. B0D1XD1ZW3) or product link.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessNotice(null);
    triggerHapticFeedback('medium');

    try {
      const response = await fetch('/api/amazon/fetch-metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: target, currency }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch metadata from Amazon API');
      }

      const prod = data.product as Product;
      setFetchedProduct({
        ...prod,
        featured: isFeatured,
      });
      playPopSound();
      triggerHapticFeedback('light');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error communicating with Amazon API. Please check your link.');
      triggerHapticFeedback('warning');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = () => {
    if (!fetchedProduct) return;

    const finalProduct: Product = {
      ...fetchedProduct,
      featured: isFeatured,
    };

    onAddProduct(finalProduct);
    playChimeSound();
    triggerHapticFeedback('success');
    setSuccessNotice(`Successfully added "${finalProduct.title.slice(0, 32)}..." to the live catalog!`);

    // Reset for next quick-add after short celebration
    setTimeout(() => {
      setFetchedProduct(null);
      setInputVal('');
      setSuccessNotice(null);
      onClose();
    }, 1800);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-xl bg-[#071324] border border-amber-500/30 rounded-3xl shadow-2xl text-white overflow-hidden my-auto"
        >
          {/* Header Bar */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-transparent to-transparent">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                <Zap className="w-5 h-5 text-amber-400 fill-amber-400/30" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-serif font-bold text-white tracking-tight">
                    Quick Add Amazon Deal
                  </h3>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Owner Fast Path
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-sans">
                  Paste an ASIN or URL to automatically fetch metadata and publish.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto no-scrollbar">
            {/* Input & Fetch Bar */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Amazon ASIN or Product Link</span>
                <span className="text-[11px] text-amber-400 font-normal">Supports .in, .com, .ae, .co.uk</span>
              </label>

              <div className="relative flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleFetchMetadata();
                    }
                  }}
                  placeholder="e.g. B0D1XD1ZW3 or https://amazon.com/dp/..."
                  className="w-full pl-3.5 pr-24 py-3 rounded-2xl bg-white/5 border border-white/15 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40 text-sm text-white placeholder-slate-500 outline-none transition-all font-mono"
                />

                <div className="absolute right-2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePaste}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-white/10 transition-colors cursor-pointer"
                    title="Paste from clipboard"
                  >
                    <Clipboard className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFetchMetadata()}
                    disabled={isLoading || !inputVal.trim()}
                    className="py-1.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer transition-all"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Zap className="w-3.5 h-3.5 fill-slate-950" />
                    )}
                    <span>Fetch</span>
                  </button>
                </div>
              </div>

              {/* Quick Sample ASIN Chips */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[11px] text-slate-400 font-sans">Sample ASINs:</span>
                {SAMPLE_ASINS.map((item) => (
                  <button
                    key={item.asin}
                    type="button"
                    onClick={() => {
                      setInputVal(item.asin);
                      handleFetchMetadata(item.asin);
                    }}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-amber-300 border border-white/10 transition-colors cursor-pointer"
                  >
                    {item.label} ({item.asin})
                  </button>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="flex-1">{errorMsg}</span>
              </motion.div>
            )}

            {/* Success Celebration Notice */}
            {successNotice && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm flex items-center gap-3 font-sans shadow-lg"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/30 flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <p className="font-bold text-white">Deal Published Live!</p>
                  <p className="text-xs text-emerald-200">{successNotice}</p>
                </div>
              </motion.div>
            )}

            {/* Fetched Product Card Preview */}
            {fetchedProduct && !successNotice && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl bg-white/5 border border-amber-500/30 space-y-3.5"
              >
                <div className="flex items-center justify-between text-xs pb-2 border-b border-white/10">
                  <span className="font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Fetched Metadata Preview</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    ASIN: {fetchedProduct.asin} · {fetchedProduct.merchantDomain}
                  </span>
                </div>

                {/* Product Layout Preview */}
                <div className="flex gap-3.5 items-start">
                  <div className="w-20 h-20 rounded-xl bg-black/40 overflow-hidden shrink-0 border border-white/10">
                    <img
                      src={fetchedProduct.imageUrl}
                      alt={fetchedProduct.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-1">
                    <h4 className="font-serif font-bold text-sm text-white line-clamp-2 leading-snug">
                      {fetchedProduct.title}
                    </h4>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-amber-300 text-base">
                        {formatCurrencyPrice(fetchedProduct.price, currency)}
                      </span>
                      {fetchedProduct.originalPrice > fetchedProduct.price && (
                        <span className="font-mono text-xs text-slate-400 line-through">
                          {formatCurrencyPrice(fetchedProduct.originalPrice, currency)}
                        </span>
                      )}
                      <span className="text-[10px] font-sans px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {fetchedProduct.inStock ? 'In Stock' : 'Check Stock'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      {fetchedProduct.tagline}
                    </p>
                  </div>
                </div>

                {/* Quick Edit Controls */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Category</label>
                    <select
                      value={fetchedProduct.category}
                      onChange={(e) =>
                        setFetchedProduct({ ...fetchedProduct, category: e.target.value as any })
                      }
                      className="w-full bg-[#0a1b33] border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      <option value="tech">Tech & Gear</option>
                      <option value="audio">Audiophile</option>
                      <option value="home">Home & Living</option>
                      <option value="fitness">Fitness & Wellness</option>
                      <option value="lifestyle">Lifestyle</option>
                      <option value="ayurveda">Ayurveda</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Catalog Badge</label>
                    <input
                      type="text"
                      value={fetchedProduct.badge || 'Verified Deal'}
                      onChange={(e) =>
                        setFetchedProduct({ ...fetchedProduct, badge: e.target.value })
                      }
                      placeholder="e.g. Staff Pick, 20% Off"
                      className="w-full bg-[#0a1b33] border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 font-sans"
                    />
                  </div>
                </div>

                {/* Verified Affiliate Tag Indicator */}
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-300 truncate">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate font-mono text-[10px]">{fetchedProduct.affiliateUrl}</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 shrink-0 ml-2">
                    ✓ Tag Attached
                  </span>
                </div>

                {/* Featured Toggle */}
                <div className="flex items-center justify-between pt-1 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="rounded border-white/20 bg-white/5 text-amber-500 focus:ring-amber-400"
                    />
                    <span className="text-slate-300 text-xs">Mark as Featured Spotlight Deal</span>
                  </label>

                  <span className="text-[11px] text-slate-500">
                    Ready to publish directly to feed
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFetchedProduct(null)}
                    className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Clear & Re-enter
                  </button>

                  <button
                    type="button"
                    onClick={handlePublish}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:brightness-110 active:scale-98 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 border border-amber-300/40 cursor-pointer transition-all"
                  >
                    <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
                    <span>Publish Directly to Live Feed</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
