import React, { useRef, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Search,
  Sparkles,
  Tag,
  ArrowRight,
  Flame,
  Globe,
  Layers,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';

interface TrendingSearchDropdownProps {
  searchQuery: string;
  isOpen: boolean;
  currency: CurrencyCode;
  products: Product[];
  onSelectQuery: (query: string) => void;
  onSelectCategory: (catId: string) => void;
  onSelectProduct: (product: Product) => void;
  onClose: () => void;
}

const TRENDING_KEYWORDS = [
  { text: 'Pure Himalayan Shilajit Resin', tag: 'Gold Grade', category: 'shilajit', icon: '🏔️' },
  { text: 'Organic Ashwagandha KSM-66', tag: 'Root Extract', category: 'ashwagandha', icon: '🌱' },
  { text: 'Organic Triphala Churna Detox', tag: 'Vedic Blend', category: 'triphala', icon: '🌿' },
  { text: 'Brahmi Bacopa Monnieri 50%', tag: 'Cognitive', category: 'brahmi', icon: '🧠' },
  { text: 'Wildcrafted Organic Neem Leaf', tag: 'Blood Detox', category: 'neem', icon: '🍃' },
  { text: 'Turmeric Curcumin 95% BioPerine', tag: 'Anti-Inflammatory', category: 'turmeric', icon: '✨' },
  { text: 'Vedic Chyawanprash Organic Amla', tag: 'Rasayana Jam', category: 'chyawanprash', icon: '🍯' },
  { text: 'Pure Shatavari Root Extract', tag: 'Hormonal Balance', category: 'shatavari', icon: '🌸' },
  { text: 'Organic Moringa Oleifera Powder', tag: 'Superfood', category: 'moringa', icon: '🌿' },
  { text: 'Organic Krishna Rama Tulsi Blend', tag: 'Holy Basil', category: 'tulsi', icon: '🍵' },
  { text: 'Guduchi Giloy Stem Extract', tag: 'Platelet & Immunity', category: 'giloy', icon: '🛡️' },
];

const POPULAR_CATEGORIES = [
  { id: 'shilajit', name: 'Shilajit Resin', icon: '🏔️', count: 1 },
  { id: 'ashwagandha', name: 'Ashwagandha', icon: '🌱', count: 1 },
  { id: 'triphala', name: 'Triphala', icon: '🌿', count: 1 },
  { id: 'brahmi', name: 'Brahmi', icon: '🧠', count: 1 },
  { id: 'turmeric', name: 'Turmeric / Curcumin', icon: '✨', count: 1 },
  { id: 'chyawanprash', name: 'Chyawanprash', icon: '🍯', count: 1 },
  { id: 'neem', name: 'Neem', icon: '🍃', count: 1 },
  { id: 'shatavari', name: 'Shatavari', icon: '🌸', count: 1 },
  { id: 'moringa', name: 'Moringa', icon: '🌿', count: 1 },
  { id: 'tulsi', name: 'Tulsi', icon: '🍵', count: 1 },
  { id: 'giloy', name: 'Giloy', icon: '🛡️', count: 1 },
];

export const TrendingSearchDropdown: React.FC<TrendingSearchDropdownProps> = ({
  searchQuery,
  isOpen,
  currency,
  products,
  onSelectQuery,
  onSelectCategory,
  onSelectProduct,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const q = searchQuery.toLowerCase().trim();

  // Close when clicking outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Filtered Trending Keywords
  const filteredKeywords = useMemo(() => {
    if (!q) return TRENDING_KEYWORDS;
    return TRENDING_KEYWORDS.filter((k) =>
      k.text.toLowerCase().includes(q) || k.category.toLowerCase().includes(q)
    );
  }, [q]);

  // Matching Categories
  const matchingCategories = useMemo(() => {
    if (!q) return POPULAR_CATEGORIES.slice(0, 4);
    return POPULAR_CATEGORIES.filter((c) =>
      c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
    );
  }, [q]);

  // Real-time Matching Products
  const matchingProducts = useMemo(() => {
    if (!q) return products.filter((p) => p.featured).slice(0, 3);
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.merchantName.toLowerCase().includes(q) ||
          p.originCountry.toLowerCase().includes(q) ||
          (p.couponCode && p.couponCode.toLowerCase().includes(q))
      )
      .slice(0, 3);
  }, [products, q]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="absolute left-0 right-0 top-full mt-2 bg-[#071324]/98 backdrop-blur-2xl border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden z-50 text-white font-sans divide-y divide-white/10"
      >
        {/* Section 1: Trending Keywords & Suggestions */}
        <div className="p-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider px-1">
            <span className="flex items-center gap-1.5 text-amber-300">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              <span>{q ? 'Suggested Searches' : 'Trending Searches Today'}</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Live Market Volume</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
            {filteredKeywords.length > 0 ? (
              filteredKeywords.slice(0, 6).map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onSelectQuery(item.text);
                    onClose();
                  }}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-white/10 text-left transition-colors cursor-pointer group text-xs text-slate-200 hover:text-white"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-sm shrink-0">{item.icon}</span>
                    <span className="truncate group-hover:text-amber-300 transition-colors font-medium">
                      {item.text}
                    </span>
                  </div>
                  {item.tag && (
                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25 shrink-0 ml-1">
                      {item.tag}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <div className="text-[11px] text-slate-400 p-2 col-span-2">
                Press enter to search for <strong className="text-white">"{searchQuery}"</strong>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Popular Categories */}
        {matchingCategories.length > 0 && (
          <div className="p-3 bg-white/[0.02] space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 flex items-center gap-1">
              <Layers className="w-3 h-3 text-teal-400" />
              <span>Matching Categories</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {matchingCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.id);
                    onClose();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-teal-500/20 text-slate-300 hover:text-teal-200 border border-white/10 hover:border-teal-500/30 text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Instant Live Products Matched */}
        {matchingProducts.length > 0 && (
          <div className="p-3 space-y-2 bg-[#050c18]">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
              <span className="flex items-center gap-1 text-teal-300">
                <Sparkles className="w-3 h-3 text-teal-400" />
                <span>{q ? 'Instant Product Matches' : 'Featured Deals Spotlight'}</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {matchingProducts.length} Results
              </span>
            </div>

            <div className="space-y-1.5">
              {matchingProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => {
                    onSelectProduct(product);
                    onClose();
                  }}
                  className="p-2 rounded-xl hover:bg-white/10 border border-white/5 hover:border-amber-500/30 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="w-9 h-9 rounded-lg object-cover bg-black/40 border border-white/10 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-product-title text-slate-50 group-hover:text-amber-300 truncate leading-snug">
                        {product.title}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 font-sans">
                        <span>{product.originFlag}</span>
                        <span>{product.merchantName}</span>
                        {product.couponCode && (
                          <span className="text-amber-300 font-mono font-bold">
                            · Code: {product.couponCode}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-xs text-white">
                      {formatCurrencyPrice(product.price, currency)}
                    </div>
                    {product.originalPrice > product.price && (
                      <div className="text-[9px] font-mono text-emerald-400">
                        Save {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Shortcut Bar */}
        <div className="p-2.5 bg-black/40 px-3 flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>Click any suggestion to instantly filter deals</span>
          <button
            type="button"
            onClick={onClose}
            className="hover:text-white uppercase tracking-wider cursor-pointer"
          >
            Esc to close
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
