import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import {
  Heart,
  X,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  Info,
  ExternalLink,
  Tag,
  Star,
  Globe,
  Check,
  LayoutGrid,
  ChevronRight,
  Flame,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';
import { playPopSound, playWhooshSound, playChimeSound } from '../utils/audio';
import { triggerHapticFeedback } from '../utils/haptics';
import { getAmazonLink } from '../../lib/affiliate.js';

interface MobileSwipeDeckProps {
  products: Product[];
  currency: CurrencyCode;
  wishlistIds: string[];
  onSaveDeal: (product: Product) => void;
  onDismissDeal: (product: Product) => void;
  onUndoSwipe?: (product: Product) => void;
  onOpenKnowledge: (product: Product) => void;
  onBuyClick: (product: Product) => void;
  onResetDismissed?: () => void;
  onSwitchToGridView?: () => void;
  onOpenWishlist?: () => void;
}

interface SwipedRecord {
  product: Product;
  action: 'save' | 'dismiss';
}

/**
 * Individual Swipeable Card in the Deck with Framer Motion Physics
 */
const SwipeCard: React.FC<{
  product: Product;
  currency: CurrencyCode;
  isTop: boolean;
  isWishlisted: boolean;
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
  onOpenKnowledge: () => void;
  onBuyClick: () => void;
  dragConstraintsRef?: React.RefObject<HTMLDivElement | null>;
}> = ({
  product,
  currency,
  isTop,
  isWishlisted,
  onSwipeRight,
  onSwipeLeft,
  onOpenKnowledge,
  onBuyClick,
  dragConstraintsRef,
}) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-260, 260], [-16, 16]);
  const hasThresholdHapticFired = useRef(false);

  // Dynamic stamp opacities and scales based on drag position
  const saveOpacity = useTransform(x, [20, 110], [0, 1]);
  const saveScale = useTransform(x, [20, 110], [0.85, 1.05]);
  const dismissOpacity = useTransform(x, [-110, -20], [1, 0]);
  const dismissScale = useTransform(x, [-110, -20], [1.05, 0.85]);

  // Subtle background color aura during drag
  const borderColor = useTransform(
    x,
    [-150, -30, 0, 30, 150],
    [
      'rgba(244, 63, 94, 0.8)',
      'rgba(244, 63, 94, 0.3)',
      'rgba(255, 255, 255, 0.1)',
      'rgba(16, 185, 129, 0.3)',
      'rgba(16, 185, 129, 0.8)',
    ]
  );

  const discountPercent = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  // Track crossing the threshold to deliver a micro-haptic tick
  useEffect(() => {
    if (!isTop) return;
    const unsubscribe = x.on('change', (latestX) => {
      const absX = Math.abs(latestX);
      if (absX >= 80 && !hasThresholdHapticFired.current) {
        hasThresholdHapticFired.current = true;
        triggerHapticFeedback('light');
      } else if (absX < 60) {
        hasThresholdHapticFired.current = false;
      }
    });
    return () => unsubscribe();
  }, [x, isTop]);

  const handleDragEnd = (_: any, info: { offset: { x: number }; velocity: { x: number } }) => {
    const swipeThreshold = 85;
    const velocityThreshold = 380;

    if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      // Swiped Right -> Save deal
      triggerHapticFeedback('success');
      playChimeSound();
      onSwipeRight();
    } else if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
      // Swiped Left -> Dismiss deal
      triggerHapticFeedback('dismiss');
      playWhooshSound();
      onSwipeLeft();
    }
  };

  return (
    <motion.div
      style={isTop ? { x, rotate, borderColor } : undefined}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={handleDragEnd}
      whileDrag={{ cursor: 'grabbing', scale: 1.02 }}
      className={`absolute inset-0 w-full h-full rounded-3xl bg-[#071324] border shadow-2xl flex flex-col overflow-hidden text-white select-none ${
        isTop ? 'cursor-grab touch-pan-y z-30' : 'pointer-events-none'
      }`}
    >
      {/* Dynamic Tinder Stamps */}
      {isTop && (
        <>
          {/* SAVE STAMP (Emerald - Appears on Right Drag) */}
          <motion.div
            style={{ opacity: saveOpacity, scale: saveScale }}
            className="absolute top-6 left-6 z-40 px-4 py-2 rounded-2xl border-3 border-emerald-400 bg-emerald-950/90 text-emerald-300 font-sans font-black tracking-widest text-lg uppercase flex items-center gap-2 shadow-2xl shadow-emerald-500/40 -rotate-12 backdrop-blur-md pointer-events-none"
          >
            <Heart className="w-5 h-5 fill-emerald-400 text-emerald-400" />
            <span>SAVE</span>
          </motion.div>

          {/* DISMISS STAMP (Rose - Appears on Left Drag) */}
          <motion.div
            style={{ opacity: dismissOpacity, scale: dismissScale }}
            className="absolute top-6 right-6 z-40 px-4 py-2 rounded-2xl border-3 border-rose-400 bg-rose-950/90 text-rose-300 font-sans font-black tracking-widest text-lg uppercase flex items-center gap-2 shadow-2xl shadow-rose-500/40 rotate-12 backdrop-blur-md pointer-events-none"
          >
            <X className="w-5 h-5 text-rose-400 stroke-[3]" />
            <span>DISMISS</span>
          </motion.div>
        </>
      )}

      {/* Image Container */}
      <div className="relative w-full h-[52%] bg-black/40 overflow-hidden shrink-0">
        <img
          src={product.imageUrl}
          alt={product.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover pointer-events-none"
        />

        {/* Gradient Overlay for Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#071324] via-[#071324]/30 to-black/40" />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none z-10">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold font-sans uppercase tracking-wider bg-black/80 text-amber-300 border border-amber-500/30 backdrop-blur-md flex items-center gap-1 shadow-md">
              <ShoppingBag className="w-3 h-3 text-amber-400" />
              <span>{product.merchantName}</span>
            </span>

            {product.originFlag && (
              <span className="px-2 py-1 rounded-lg text-[11px] bg-black/70 border border-white/10 backdrop-blur-md shadow-md">
                {product.originFlag}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {discountPercent > 0 && (
              <span className="px-2.5 py-1 rounded-lg text-xs font-black font-sans uppercase bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md shadow-amber-500/20">
                {discountPercent}% OFF
              </span>
            )}

            {isWishlisted && (
              <span className="p-1.5 rounded-lg bg-rose-500/90 text-white shadow-md">
                <Heart className="w-3.5 h-3.5 fill-white" />
              </span>
            )}
          </div>
        </div>

        {/* 3D View Badge */}
        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-indigo-600/90 border border-indigo-400/50 text-white text-[10px] font-mono font-bold tracking-wider uppercase flex items-center gap-1 shadow-lg backdrop-blur-md">
          <Sparkles className="w-3 h-3 text-indigo-200" />
          <span>Interactive 3D</span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="flex-1 p-4.5 flex flex-col justify-between overflow-y-auto no-scrollbar space-y-3">
        <div className="space-y-2">
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="text-[11px] font-medium text-amber-400/90 font-mono tracking-wide uppercase">
              {product.category}
            </span>

            <div className="flex items-center gap-1 text-[11px] text-amber-300 font-mono">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold">{product.rating.toFixed(1)}</span>
              <span className="text-slate-500">({product.reviewCount.toLocaleString()})</span>
            </div>
          </div>

          {/* Product Title */}
          <h3 className="font-serif font-bold text-base text-white line-clamp-2 leading-snug">
            {product.title}
          </h3>

          {/* Pricing Row */}
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-black text-amber-300 tracking-tight">
              {formatCurrencyPrice(product.price, currency)}
            </span>
            {product.originalPrice > product.price && (
              <span className="font-mono text-xs text-slate-400 line-through">
                {formatCurrencyPrice(product.originalPrice, currency)}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="text-[11px] font-bold text-emerald-400 font-sans">
                Save {formatCurrencyPrice(product.originalPrice - product.price, currency)}
              </span>
            )}
          </div>

          {/* Key Deal Highlights */}
          <div className="space-y-1.5 pt-1">
            {product.couponCode && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-mono">
                <Tag className="w-3 h-3 text-amber-400" />
                <span>Coupon: <strong>{product.couponCode}</strong></span>
              </div>
            )}

            {product.worldwideExpress && (
              <div className="flex items-center gap-1.5 text-[11px] text-teal-300">
                <Globe className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span>Worldwide Express Delivery Available</span>
              </div>
            )}

            {product.knowledge?.pros && product.knowledge.pros.length > 0 && (
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                <span className="text-emerald-400 font-bold">✓ </span>
                {product.knowledge.pros[0]}
              </p>
            )}
          </div>
        </div>

        {/* Quick Card Action Hints */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenKnowledge();
            }}
            className="flex items-center gap-1 text-sky-400 hover:text-sky-300 transition-colors font-medium py-1"
          >
            <Info className="w-3.5 h-3.5 text-sky-400" />
            <span>Full Specs & Reviews →</span>
          </button>

          <span className="text-[10px] text-slate-500 italic hidden xs:inline">
            Drag card or use buttons below
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export const MobileSwipeDeck: React.FC<MobileSwipeDeckProps> = ({
  products,
  currency,
  wishlistIds,
  onSaveDeal,
  onDismissDeal,
  onUndoSwipe,
  onOpenKnowledge,
  onBuyClick,
  onResetDismissed,
  onSwitchToGridView,
  onOpenWishlist,
}) => {
  const [deckProducts, setDeckProducts] = useState<Product[]>(products);
  const [swipedHistory, setSwipedHistory] = useState<SwipedRecord[]>([]);
  const [lastActionToast, setLastActionToast] = useState<{
    text: string;
    type: 'save' | 'dismiss';
  } | null>(null);

  // Sync internal deck if products list changes from outside filter
  useEffect(() => {
    setDeckProducts(products);
  }, [products]);

  // Current top product
  const activeProduct = deckProducts[0] || null;
  const nextProduct = deckProducts[1] || null;
  const thirdProduct = deckProducts[2] || null;

  // Handle Swipe Right (Save)
  const handleSave = (product: Product) => {
    onSaveDeal(product);
    setSwipedHistory((prev) => [...prev, { product, action: 'save' }]);
    setDeckProducts((prev) => prev.slice(1));
    setLastActionToast({ text: `Saved "${product.title.slice(0, 28)}..." to Wishlist!`, type: 'save' });
    setTimeout(() => setLastActionToast(null), 2500);
  };

  // Handle Swipe Left (Dismiss)
  const handleDismiss = (product: Product) => {
    onDismissDeal(product);
    setSwipedHistory((prev) => [...prev, { product, action: 'dismiss' }]);
    setDeckProducts((prev) => prev.slice(1));
    setLastActionToast({ text: `Dismissed deal`, type: 'dismiss' });
    setTimeout(() => setLastActionToast(null), 2500);
  };

  // Handle Undo Last Swipe
  const handleUndo = () => {
    if (swipedHistory.length === 0) return;
    const lastRecord = swipedHistory[swipedHistory.length - 1];
    setSwipedHistory((prev) => prev.slice(0, -1));
    setDeckProducts((prev) => [lastRecord.product, ...prev]);

    if (onUndoSwipe) {
      onUndoSwipe(lastRecord.product);
    }

    triggerHapticFeedback('medium');
    playPopSound();
    setLastActionToast({ text: `Restored previous deal`, type: 'save' });
    setTimeout(() => setLastActionToast(null), 2000);
  };

  // Programmatic Button Swipes
  const handleButtonDismiss = () => {
    if (!activeProduct) return;
    triggerHapticFeedback('dismiss');
    playWhooshSound();
    handleDismiss(activeProduct);
  };

  const handleButtonSave = () => {
    if (!activeProduct) return;
    triggerHapticFeedback('success');
    playChimeSound();
    handleSave(activeProduct);
  };

  // Saved count in this session
  const sessionSavedCount = useMemo(() => {
    return swipedHistory.filter((r) => r.action === 'save').length;
  }, [swipedHistory]);

  const sessionDismissedCount = useMemo(() => {
    return swipedHistory.filter((r) => r.action === 'dismiss').length;
  }, [swipedHistory]);

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center select-none py-2 px-3">
      {/* Deck Header & Controls Bar */}
      <div className="w-full flex items-center justify-between gap-2 mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-serif font-bold text-white flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400/40" />
            <span>Tinder Deal Feed</span>
          </span>
          <span className="text-[11px] font-mono text-slate-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg">
            {deckProducts.length} left
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenWishlist && (
            <button
              type="button"
              onClick={onOpenWishlist}
              className="text-xs font-sans text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 px-2.5 py-1 rounded-xl flex items-center gap-1 transition-all cursor-pointer"
              title="Open Saved Wishlist"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
              <span className="font-bold">{wishlistIds.length}</span>
            </button>
          )}

          {onSwitchToGridView && (
            <button
              type="button"
              onClick={onSwitchToGridView}
              className="text-xs font-sans text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 px-2.5 py-1 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              title="Switch to Standard Catalog Grid"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-amber-400" />
              <span>Grid View</span>
            </button>
          )}
        </div>
      </div>

      {/* Action Toast Feedback Overlay */}
      <div className="h-6 mb-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {lastActionToast && (
            <motion.div
              key={lastActionToast.text}
              initial={{ opacity: 0, y: -6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`px-3 py-1 rounded-full text-[11px] font-bold font-sans flex items-center gap-1.5 shadow-lg border backdrop-blur-md ${
                lastActionToast.type === 'save'
                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40 shadow-emerald-500/20'
                  : 'bg-rose-950/90 text-rose-300 border-rose-500/40 shadow-rose-500/20'
              }`}
            >
              {lastActionToast.type === 'save' ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <X className="w-3 h-3 text-rose-400" />
              )}
              <span>{lastActionToast.text}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Tinder Stack Arena */}
      <div className="relative w-full aspect-[3/4.2] max-h-[540px] mb-4">
        {deckProducts.length === 0 ? (
          /* Empty State - When all cards in deck have been swiped */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 rounded-3xl bg-[#071324]/90 border border-white/10 flex flex-col items-center justify-center text-center p-6 space-y-4 shadow-2xl"
          >
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-3xl">
              🎉
            </div>

            <div className="space-y-1">
              <h3 className="font-serif text-xl font-bold text-white">
                All Curations Swiped!
              </h3>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                You've reviewed every deal matching your active filters.
              </p>
            </div>

            {/* Session Stats */}
            <div className="w-full max-w-xs grid grid-cols-2 gap-2 text-center text-xs py-2 border-y border-white/10">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="block text-emerald-400 font-mono font-black text-lg">
                  {sessionSavedCount}
                </span>
                <span className="text-[11px] text-slate-400">Saved to Wishlist</span>
              </div>
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <span className="block text-rose-400 font-mono font-black text-lg">
                  {sessionDismissedCount}
                </span>
                <span className="text-[11px] text-slate-400">Dismissed</span>
              </div>
            </div>

            <div className="w-full max-w-xs space-y-2 pt-2">
              {onResetDismissed && (
                <button
                  type="button"
                  onClick={onResetDismissed}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-slate-950" />
                  <span>Reset Dismissed Deals</span>
                </button>
              )}

              {onSwitchToGridView && (
                <button
                  type="button"
                  onClick={onSwitchToGridView}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LayoutGrid className="w-4 h-4 text-amber-400" />
                  <span>Switch to Grid Catalog</span>
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          /* Active Stack of Up to 3 Cards */
          <div className="relative w-full h-full">
            {/* Third Card Underneath (Visual Depth) */}
            {thirdProduct && (
              <div
                className="absolute inset-0 w-full h-full rounded-3xl bg-[#050e1a] border border-white/5 shadow-md flex flex-col overflow-hidden pointer-events-none transform translate-y-6 scale-[0.90] opacity-40 z-10"
              >
                <div className="relative w-full h-[52%] bg-black/40 overflow-hidden">
                  <img
                    src={thirdProduct.imageUrl}
                    alt={thirdProduct.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            {/* Second Card Underneath (Peek Effect) */}
            {nextProduct && (
              <div
                className="absolute inset-0 w-full h-full rounded-3xl bg-[#061120] border border-white/10 shadow-lg flex flex-col overflow-hidden pointer-events-none transform translate-y-3 scale-[0.95] opacity-75 z-20"
              >
                <div className="relative w-full h-[52%] bg-black/40 overflow-hidden">
                  <img
                    src={nextProduct.imageUrl}
                    alt={nextProduct.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#071324]/40" />
                </div>
              </div>
            )}

            {/* Top Interactive Card */}
            {activeProduct && (
              <SwipeCard
                key={activeProduct.id}
                product={activeProduct}
                currency={currency}
                isTop={true}
                isWishlisted={wishlistIds.includes(activeProduct.id)}
                onSwipeRight={() => handleSave(activeProduct)}
                onSwipeLeft={() => handleDismiss(activeProduct)}
                onOpenKnowledge={() => onOpenKnowledge(activeProduct)}
                onBuyClick={() => onBuyClick(activeProduct)}
              />
            )}
          </div>
        )}
      </div>

      {/* Tinder Action Buttons Toolbar */}
      <div className="w-full flex items-center justify-center gap-4 py-1">
        {/* Undo Button */}
        <button
          type="button"
          onClick={handleUndo}
          disabled={swipedHistory.length === 0}
          className={`w-11 h-11 rounded-full flex items-center justify-center border transition-all cursor-pointer shadow-md ${
            swipedHistory.length > 0
              ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/40 active:scale-95 hover:scale-105'
              : 'bg-white/5 text-slate-600 border-white/5 cursor-not-allowed opacity-40'
          }`}
          title="Undo Last Swipe"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Dismiss Button (Left Swipe) */}
        <button
          type="button"
          onClick={handleButtonDismiss}
          disabled={!activeProduct}
          className="w-14 h-14 rounded-full bg-rose-500/15 hover:bg-rose-500/25 active:scale-90 hover:scale-105 border-2 border-rose-500 text-rose-400 flex items-center justify-center transition-all cursor-pointer shadow-lg shadow-rose-500/20 group"
          title="Dismiss Deal (Swipe Left)"
        >
          <X className="w-7 h-7 stroke-[2.5] group-hover:rotate-90 transition-transform duration-200" />
        </button>

        {/* Detail Modal / 3D Specs Button */}
        <button
          type="button"
          onClick={() => activeProduct && onOpenKnowledge(activeProduct)}
          disabled={!activeProduct}
          className="w-11 h-11 rounded-full bg-sky-500/15 hover:bg-sky-500/25 active:scale-95 hover:scale-105 border border-sky-400/50 text-sky-400 flex items-center justify-center transition-all cursor-pointer shadow-md shadow-sky-500/15"
          title="View Deal Intelligence & 3D Model"
        >
          <Info className="w-5 h-5" />
        </button>

        {/* Save Button (Right Swipe) */}
        <button
          type="button"
          onClick={handleButtonSave}
          disabled={!activeProduct}
          className="w-14 h-14 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 active:scale-90 hover:scale-105 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center transition-all cursor-pointer shadow-lg shadow-emerald-500/20 group"
          title="Save to Wishlist (Swipe Right)"
        >
          <Heart className="w-7 h-7 fill-emerald-400 group-hover:scale-110 transition-transform duration-200" />
        </button>

        {/* Buy / External Store Button */}
        <button
          type="button"
          onClick={() => activeProduct && onBuyClick(activeProduct)}
          disabled={!activeProduct}
          className="w-11 h-11 rounded-full bg-amber-500/15 hover:bg-amber-500/25 active:scale-95 hover:scale-105 border border-amber-400/50 text-amber-400 flex items-center justify-center transition-all cursor-pointer shadow-md shadow-amber-500/15"
          title="Direct Verified Merchant Store"
        >
          <ShoppingBag className="w-5 h-5" />
        </button>
      </div>

      {/* Swipe Instruction Hint */}
      <div className="text-center pt-2 text-[11px] text-slate-500 flex items-center justify-center gap-3">
        <span className="flex items-center gap-1 text-rose-400/80">
          <span>← Swipe Left to Dismiss</span>
        </span>
        <span className="text-slate-700">·</span>
        <span className="flex items-center gap-1 text-emerald-400/80">
          <span>Swipe Right to Save →</span>
        </span>
      </div>
    </div>
  );
};
