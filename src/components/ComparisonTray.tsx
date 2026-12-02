import React from 'react';
import { Scale, X, ArrowLeftRight, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';

interface ComparisonTrayProps {
  selectedProducts: Product[];
  onRemoveProduct: (productId: string) => void;
  onClear: () => void;
  onCompareNow: () => void;
  currency?: CurrencyCode;
}

export const ComparisonTray: React.FC<ComparisonTrayProps> = ({
  selectedProducts,
  onRemoveProduct,
  onClear,
  onCompareNow,
  currency = 'USD',
}) => {
  if (selectedProducts.length === 0) return null;

  const productA = selectedProducts[0];
  const productB = selectedProducts[1];
  const isReady = selectedProducts.length === 2;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.95 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl"
      >
        <div className="relative rounded-2xl bg-[#071324]/95 backdrop-blur-xl border border-amber-500/40 shadow-2xl shadow-black/80 p-3 sm:p-4 text-white">
          {/* Subtle Accent Glow */}
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Left: Queue Status & Selected Product Slots */}
            <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
              <div className="hidden xs:flex flex-col items-center justify-center px-2 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 shrink-0">
                <Scale className="w-4 h-4 text-amber-400" />
                <span className="text-[10px] font-mono font-bold mt-0.5">
                  {selectedProducts.length}/2
                </span>
              </div>

              {/* Slot 1: Product A */}
              <div className="flex-1 sm:flex-initial flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-amber-500/30 max-w-[210px] sm:max-w-[200px]">
                <img
                  src={productA.imageUrl}
                  alt={productA.title}
                  className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-white truncate leading-tight">
                    {productA.title}
                  </p>
                  <p className="text-[10px] font-mono text-amber-400">
                    {formatCurrencyPrice(productA.price, currency)}
                  </p>
                </div>
                <button
                  onClick={() => onRemoveProduct(productA.id)}
                  className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Remove from comparison queue"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* VS Divider */}
              <div className="text-slate-500 font-bold text-[10px] uppercase font-mono shrink-0">
                VS
              </div>

              {/* Slot 2: Product B or Empty Placeholder */}
              {productB ? (
                <div className="flex-1 sm:flex-initial flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-teal-500/30 max-w-[210px] sm:max-w-[200px]">
                  <img
                    src={productB.imageUrl}
                    alt={productB.title}
                    className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-white truncate leading-tight">
                      {productB.title}
                    </p>
                    <p className="text-[10px] font-mono text-teal-300">
                      {formatCurrencyPrice(productB.price, currency)}
                    </p>
                  </div>
                  <button
                    onClick={() => onRemoveProduct(productB.id)}
                    className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Remove from comparison queue"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex-1 sm:flex-initial flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.02] border border-dashed border-white/20 text-slate-400 text-xs">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span className="text-[11px] truncate">
                    Select 2nd product from feed...
                  </span>
                </div>
              )}
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
              <button
                onClick={onClear}
                className="px-2.5 py-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                title="Clear comparison queue"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Clear</span>
              </button>

              <button
                onClick={onCompareNow}
                disabled={!isReady}
                className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-lg cursor-pointer ${
                  isReady
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/25 animate-pulse'
                    : 'bg-white/10 text-slate-500 border border-white/10 cursor-not-allowed'
                }`}
                title={isReady ? 'Open Side-by-Side Comparison Modal' : 'Select 1 more deal to unlock comparison'}
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>
                  {isReady ? 'Compare Now (2/2)' : 'Select 2nd Product'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
