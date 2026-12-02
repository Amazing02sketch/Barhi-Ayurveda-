import React from 'react';
import {
  X,
  Heart,
  ShoppingBag,
  ExternalLink,
  Trash2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Tag,
  Ban,
} from 'lucide-react';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';
import { playPopSound } from '../utils/audio';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistProducts: Product[];
  onRemoveFromWishlist: (productId: string) => void;
  onClearWishlist: () => void;
  onBuyClick: (product: Product) => void;
  onOpenProductDetail: (product: Product) => void;
  currency?: CurrencyCode;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  onClose,
  wishlistProducts,
  onRemoveFromWishlist,
  onClearWishlist,
  onBuyClick,
  onOpenProductDetail,
  currency = 'USD',
}) => {
  if (!isOpen) return null;

  // Calculate totals
  const totalValue = wishlistProducts.reduce((sum, p) => sum + p.price, 0);
  const totalOriginal = wishlistProducts.reduce((sum, p) => sum + p.originalPrice, 0);
  const totalSaved = Math.max(0, totalOriginal - totalValue);

  return (
    <div
      id="wishlist-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="wishlist-modal-card"
        className="relative w-full max-w-2xl my-6 bg-[#071324] text-white rounded-[32px] shadow-2xl border border-rose-500/35 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1f0b14] via-[#160d1d] to-[#0a1220] border-b border-rose-500/25 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shadow-md shadow-rose-500/20">
              <Heart className="w-5 h-5 fill-rose-500/60" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base sm:text-lg text-white">
                  My Saved Wishlist
                </h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/35 font-sans font-mono">
                  {wishlistProducts.length} {wishlistProducts.length === 1 ? 'Item' : 'Items'}
                </span>
              </div>
              <p className="text-xs text-rose-200/70 font-sans">
                Saved in your browser for instant tracking and one-click purchase
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {wishlistProducts.length === 0 ? (
            /* Empty State */
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-gray-400">
                <Heart className="w-8 h-8 text-gray-500" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-base text-white font-serif">
                  Your Wishlist is Empty
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto font-sans leading-relaxed">
                  Browse our curated worldwide selections and click the <strong className="text-rose-400">heart icon</strong> on any card to save your favorite deals here.
                </p>
              </div>
              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md"
              >
                Browse Curated Deals
              </button>
            </div>
          ) : (
            <>
              {/* Summary Stats Strip */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-teal-500/10 border border-rose-500/20 flex flex-wrap items-center justify-between gap-3 text-xs font-sans">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    Total Estimated Value
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="font-mono text-xl font-black text-white tabular-nums">
                      {formatCurrencyPrice(totalValue, currency)}
                    </span>
                    {totalSaved > 0 && (
                      <span className="text-emerald-400 font-bold text-xs">
                        (Saving {formatCurrencyPrice(totalSaved, currency)})
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to clear your entire wishlist?')) {
                      onClearWishlist();
                    }
                  }}
                  className="text-xs text-gray-400 hover:text-rose-400 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              </div>

              {/* Saved Product Items List */}
              <div className="space-y-3">
                {wishlistProducts.map((product) => (
                  <div
                    key={product.id}
                    className="p-3.5 rounded-2xl bg-[#040c17] border border-white/10 hover:border-rose-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                    {/* Left: Thumbnail & Details */}
                    <div
                      className="flex items-center gap-3.5 cursor-pointer flex-1 min-w-0"
                      onClick={() => {
                        onClose();
                        onOpenProductDetail(product);
                      }}
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="w-16 h-16 rounded-xl object-cover bg-black/40 border border-white/10 shrink-0 group-hover:scale-105 transition-transform"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-300 font-sans">
                            {product.originFlag} {product.merchantName}
                          </span>
                          {product.couponCode && (
                            <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-0.5">
                              <Tag className="w-2.5 h-2.5" />
                              {product.couponCode}
                            </span>
                          )}
                        </div>
                        <h4 className="font-product-title text-sm text-slate-50 line-clamp-1 group-hover:text-rose-300 transition-colors">
                          {product.title}
                        </h4>
                        <div className="flex items-baseline gap-2 font-mono text-xs">
                          <span className="font-black text-white text-sm">
                            {formatCurrencyPrice(product.price, currency)}
                          </span>
                          {product.originalPrice > product.price && (
                            <span className="text-gray-500 line-through text-[11px]">
                              {formatCurrencyPrice(product.originalPrice, currency)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {product.inStock === false || product.skuSyncStatus === 'out_of_stock' ? (
                        <button
                          disabled
                          aria-disabled="true"
                          className="px-3.5 py-2 rounded-xl bg-slate-900 border border-rose-500/30 text-rose-300 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 opacity-60 cursor-not-allowed select-none"
                          title="Amazon PA-API Alert: Item is out of stock. Button disabled."
                        >
                          <Ban className="w-3.5 h-3.5 text-rose-400" />
                          <span>Out of Stock</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            onClose();
                            onBuyClick(product);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer transition-all"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Get Deal</span>
                          <ExternalLink className="w-3 h-3 opacity-80" />
                        </button>
                      )}

                      <button
                        onClick={() => {
                          playPopSound();
                          onRemoveFromWishlist(product.id);
                        }}
                        className="p-2 rounded-xl text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 border border-white/10 hover:border-rose-500/30 transition-colors cursor-pointer"
                        title="Remove from Wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/60 border-t border-white/10 px-6 flex items-center justify-between text-xs font-sans">
          <div className="flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Wishlist syncs automatically to your local browser storage</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
