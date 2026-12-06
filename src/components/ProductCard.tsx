import React, { useMemo } from 'react';
import {
  ShoppingBag,
  ExternalLink,
  Check,
  Sparkles,
  Bell,
  Share2,
  Layers,
  Globe,
  ShieldCheck,
  Heart,
  Scale,
  Box,
  Ban,
  FlaskConical,
  Leaf,
  XCircle,
} from 'lucide-react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Product, CurrencyCode } from '../types';
import { buildSystematicAffiliateUrl } from '../utils/affiliateLink';
import { ProductProsConsBox } from './ProductProsConsBox';
import { getAmazonLink } from '../../lib/affiliate.js';
import {
  getProductDoshaBadge,
  getProductTraditionalUse,
  getProductIherbUrl,
} from '../utils/ayurveda';
import { triggerHapticFeedback } from '../utils/haptics';
import { playWhooshSound, playChimeSound } from '../utils/audio';

interface ProductCardProps {
  product: Product;
  index?: number;
  currency?: CurrencyCode;
  onOpenKnowledge: (product: Product) => void;
  onBuyClick: (product: Product) => void;
  onPriceAlertClick?: (product: Product) => void;
  onShareClick?: (product: Product) => void;
  onCompareClick?: (product: Product) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  isCompared?: boolean;
  onToggleCompare?: (product: Product) => void;
  onDismiss?: (productId: string) => void;
  enableMobileSwipe?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index = 0,
  currency = 'USD',
  onOpenKnowledge,
  onBuyClick,
  onPriceAlertClick,
  onShareClick,
  onCompareClick,
  isWishlisted = false,
  onToggleWishlist,
  isCompared = false,
  onToggleCompare,
  onDismiss,
  enableMobileSwipe = true,
}) => {
  // Swipe physics for mobile touch
  const dragX = useMotionValue(0);
  const cardRotate = useTransform(dragX, [-220, 220], [-10, 10]);
  const saveStampOpacity = useTransform(dragX, [20, 80], [0, 1]);
  const dismissStampOpacity = useTransform(dragX, [-80, -20], [1, 0]);

  const systematicUrl = useMemo(
    () => buildSystematicAffiliateUrl(product.affiliateUrl, { subId: 'card_catalog' }),
    [product.affiliateUrl]
  );

  // Compute canonical Amazon deal URL (tag embedded strictly in outbound href only)
  const amazonUrl = useMemo(() => {
    if (product.asin) {
      return getAmazonLink(product.asin, currency);
    }
    if (
      product.affiliateUrl &&
      (product.affiliateUrl.includes('amazon') || product.affiliateUrl.startsWith('B0'))
    ) {
      return getAmazonLink(product.affiliateUrl, currency);
    }
    return systematicUrl;
  }, [product.asin, product.affiliateUrl, systematicUrl, currency]);

  const iherbUrl = useMemo(() => getProductIherbUrl(product), [product]);
  const doshaBadge = useMemo(() => getProductDoshaBadge(product), [product]);
  const traditionalUse = useMemo(() => getProductTraditionalUse(product), [product]);

  const handleKnowledgeClick = () => {
    onOpenKnowledge(product);
  };

  const handleDragEnd = (_: any, info: { offset: { x: number }; velocity: { x: number } }) => {
    if (!enableMobileSwipe) return;
    if (info.offset.x > 85 || info.velocity.x > 380) {
      triggerHapticFeedback('success');
      playChimeSound();
      if (onToggleWishlist && !isWishlisted) {
        onToggleWishlist(product.id);
      }
    } else if (info.offset.x < -85 || info.velocity.x < -380) {
      triggerHapticFeedback('dismiss');
      playWhooshSound();
      if (onDismiss) {
        onDismiss(product.id);
      }
    }
  };

  const isOutOfStock = product.inStock === false || product.skuSyncStatus === 'out_of_stock';

  return (
    <motion.div
      id={`product-card-${product.id}`}
      layout
      style={enableMobileSwipe ? { x: dragX, rotate: cardRotate } : undefined}
      drag={enableMobileSwipe ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.5}
      onDragEnd={handleDragEnd}
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      exit={{ opacity: 0, y: 20, scale: 0.96 }}
      transition={{
        duration: 0.52,
        delay: Math.min((index % 3) * 0.08, 0.24),
        ease: [0.21, 0.47, 0.32, 0.98],
      }}
      className="group relative h-full"
    >
      <div
        className={`card-3d-tilt relative h-full bg-[#071324]/90 backdrop-blur-xl rounded-3xl border shadow-lg flex flex-col overflow-hidden text-white ${
          isCompared
            ? 'border-amber-400 ring-2 ring-amber-400/80 shadow-amber-500/25 bg-amber-500/[0.04]'
            : 'border-white/10 hover:border-amber-400/55'
        }`}
      >
        {/* Mobile Swipe Indicators (invisible unless dragging) */}
        {enableMobileSwipe && (
          <>
            <motion.div
              style={{ opacity: saveStampOpacity }}
              className="absolute top-4 left-4 z-30 px-3 py-1.5 rounded-xl border-2 border-emerald-400 bg-emerald-950/90 text-emerald-300 font-sans font-black tracking-widest text-xs uppercase flex items-center gap-1.5 shadow-xl backdrop-blur-md pointer-events-none -rotate-6"
            >
              <Heart className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
              <span>SAVE</span>
            </motion.div>

            <motion.div
              style={{ opacity: dismissStampOpacity }}
              className="absolute top-4 right-4 z-30 px-3 py-1.5 rounded-xl border-2 border-rose-400 bg-rose-950/90 text-rose-300 font-sans font-black tracking-widest text-xs uppercase flex items-center gap-1.5 shadow-xl backdrop-blur-md pointer-events-none rotate-6"
            >
              <XCircle className="w-3.5 h-3.5 text-rose-400" />
              <span>DISMISS</span>
            </motion.div>
          </>
        )}

        {/* Product Image: Clean, unobstructed, at most ONE top-left Dosha suitability badge */}
        <div
          className="relative w-full aspect-[4/3] bg-black/50 overflow-hidden cursor-pointer"
          onClick={handleKnowledgeClick}
        >
          <img
            src={product.imageUrl}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-100"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#071324]/70 via-transparent to-black/25 pointer-events-none" />

          {/* Single Clean Top-Left Badge (Dosha Suitability) */}
          <div className="absolute top-3 left-3 z-10 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-sans font-semibold px-2.5 py-1 rounded-full bg-[#050d1a]/88 text-teal-200 border border-teal-400/40 backdrop-blur-md shadow-md">
              <Leaf className="w-3 h-3 text-teal-400 shrink-0" />
              <span>{doshaBadge}</span>
            </span>
          </div>
        </div>

        {/* Non-Overlapping Action & Metadata Toolbar Directly Below Image */}
        <div className="px-4 sm:px-5 py-2.5 bg-white/[0.03] border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <button
              type="button"
              onClick={handleKnowledgeClick}
              className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-1 rounded-lg border border-amber-500/35 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
              title="Open 3D inspection and herb details"
            >
              <Box className="w-3 h-3 text-amber-400" />
              <span>3D &amp; Guide</span>
            </button>

            {isOutOfStock && (
              <span className="text-[10px] font-bold font-mono uppercase tracking-wider px-2 py-0.5 rounded-lg bg-rose-600/90 text-white border border-rose-400">
                Out of Stock
              </span>
            )}

            {isCompared && (
              <span className="text-[10px] font-bold font-sans uppercase tracking-wider px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950">
                Comparing
              </span>
            )}
          </div>

          {/* Heart, Alert, Share, Compare Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleWishlist && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist(product.id);
                }}
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                  isWishlisted
                    ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/35'
                    : 'bg-white/5 hover:bg-rose-600/80 border-white/15 text-slate-300 hover:text-white'
                }`}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                title={isWishlisted ? 'Saved in Wishlist (Click to remove)' : 'Save to Wishlist'}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white text-white' : ''}`} />
              </button>
            )}

            {onPriceAlertClick && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPriceAlertClick(product);
                }}
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-amber-600/85 border border-white/15 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
                aria-label="Track store price drop"
                title="Track Store Price Alert"
              >
                <Bell className="w-4 h-4" />
              </button>
            )}

            {onShareClick && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onShareClick(product);
                }}
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-teal-600/85 border border-white/15 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
                aria-label="Share herb curation"
                title="Share Curation"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}

            {(onToggleCompare || onCompareClick) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onToggleCompare) {
                    onToggleCompare(product);
                  } else if (onCompareClick) {
                    onCompareClick(product);
                  }
                }}
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                  isCompared
                    ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/35 font-bold'
                    : 'bg-white/5 hover:bg-amber-600/85 border-white/15 text-slate-300 hover:text-white'
                }`}
                aria-label={isCompared ? 'Remove from comparison' : 'Compare side-by-side'}
                title={isCompared ? 'Selected for comparison' : 'Compare side-by-side'}
              >
                <Scale className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Product Body — Zero CSS text truncation so complete sentences are readable on mobile */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
          <div>
            {/* Sourcing & Origin Row (No raw affiliate tag badges exposed) */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-slate-400 mb-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-amber-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                  {product.originFlag && <span>{product.originFlag}</span>}
                  <span>Origin: {product.originCountry}</span>
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-300 text-[10.5px] font-medium">
                  {product.merchantName}
                </span>
              </div>

              {product.worldwideExpress && (
                <span className="text-[10px] font-sans font-medium text-teal-300 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-teal-400 shrink-0" />
                  <span>Global Stores</span>
                </span>
              )}
            </div>

            {/* Full Editorial Product Title (no line-clamp) */}
            <h3
              onClick={handleKnowledgeClick}
              className="font-product-title text-slate-50 text-base sm:text-lg hover:text-amber-300 transition-colors cursor-pointer leading-[1.3] tracking-[-0.018em]"
            >
              {product.title}
            </h3>

            {/* Full Concise Summary (no line-clamp) */}
            <p className="font-sans text-xs text-slate-300 mt-2 leading-relaxed font-normal">
              {product.tagline}
            </p>

            {/* Full Traditional Use Note (no truncate) */}
            <div className="mt-3 px-3 py-2 rounded-xl bg-teal-950/40 border border-teal-500/25 text-[11.5px] font-sans text-slate-200 flex items-start gap-2 leading-relaxed">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-teal-300 font-semibold">Traditional Use: </strong>
                {traditionalUse}
              </span>
            </div>

            {/* Honest Buyer Quality Guidance Bar (replaces unverified absolutes) */}
            <div className="mt-3 p-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#061527] to-amber-950/35 border border-emerald-500/25 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shrink-0">
                  <FlaskConical className="w-3 h-3 text-emerald-400" />
                </span>
                <span className="text-[10.5px] font-medium text-emerald-200 font-sans">
                  Check 3rd-Party COA
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3 h-3 text-amber-400" />
                </span>
                <span className="text-[10.5px] font-medium text-amber-200 font-sans">
                  Verify Organic &amp; GMP on Store
                </span>
              </div>
            </div>

            {/* Key Buyer Notes (complete sentences, zero line-clamp) */}
            <div className="mt-3.5 pt-3 border-t border-white/10 space-y-2">
              {product.knowledge.keyTakeaways.slice(0, 2).map((takeaway, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 text-[11.5px] font-sans text-slate-300 leading-relaxed"
                >
                  <span className="text-teal-400 mt-0.5 shrink-0">•</span>
                  <span>{takeaway}</span>
                </div>
              ))}
            </div>

            {/* Honest Pros & Cons Box (complete text, zero truncation) */}
            <div className="mt-3 pt-2.5 border-t border-white/10">
              <ProductProsConsBox
                pros={product.knowledge?.pros || []}
                cons={product.knowledge?.cons || []}
                productTitle={product.title}
                variant="card"
              />
            </div>
          </div>

          {/* Footer: Live Store Availability, CTAs & Clear Affiliate Disclosure */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-sans font-semibold text-emerald-400">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Live Pricing on Store</span>
                </div>
                <div className="flex items-center gap-1 text-[10.5px] font-sans text-slate-400 mt-0.5">
                  <span>Verify certifications &amp; reviews on merchant page</span>
                  {product.merchantAlternatives && product.merchantAlternatives.length > 1 && (
                    <span className="text-[10px] text-slate-400 inline-flex items-center gap-0.5">
                      · <Layers className="w-2.5 h-2.5" /> Amazon &amp; iHerb
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  id={`read-knowledge-btn-${product.id}`}
                  onClick={handleKnowledgeClick}
                  className="text-xs font-bold font-sans uppercase tracking-wider text-teal-400 hover:text-teal-300 underline decoration-teal-500/40 underline-offset-4 cursor-pointer transition-colors"
                >
                  Guide
                </button>

                {onCompareClick && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCompareClick(product);
                    }}
                    className="text-xs font-bold font-sans uppercase tracking-wider text-amber-400 hover:text-amber-300 underline decoration-amber-500/40 underline-offset-4 cursor-pointer transition-colors flex items-center gap-1"
                    title="Compare side-by-side with another herb"
                  >
                    <Scale className="w-3 h-3" />
                    <span>Compare</span>
                  </button>
                )}
              </div>
            </div>

            {/* Affiliate Disclosure directly above CTA buttons */}
            <p className="text-[10.5px] text-slate-300/90 font-sans leading-relaxed bg-white/[0.03] border border-white/10 rounded-xl px-2.5 py-2">
              Affiliate Disclosure: As an Amazon Associate, I earn from qualifying purchases. We may also earn a commission from iHerb links at no extra cost to you.
            </p>

            {/* Primary Action CTAs: Amazon + iHerb */}
            {isOutOfStock ? (
              <div
                id={`buy-deal-btn-disabled-${product.id}`}
                role="button"
                aria-disabled="true"
                className="w-full font-sans font-bold text-xs py-2.5 px-3 rounded-xl bg-slate-900/90 border border-rose-500/30 text-rose-300/80 opacity-70 cursor-not-allowed select-none flex items-center justify-center gap-2 text-center"
              >
                <Ban className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Out of Stock · Temporarily Unavailable</span>
              </div>
            ) : (
              <div className="space-y-2">
                <a
                  id={`buy-deal-btn-amazon-${product.id}`}
                  href={amazonUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    onBuyClick({
                      ...product,
                      affiliateUrl: amazonUrl,
                      merchantName: currency === 'INR' ? 'Amazon.in' : 'Amazon',
                    });
                  }}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="w-full font-sans font-black text-xs py-2.5 px-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group/btn tracking-wide cursor-pointer border text-center bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-[0.98] text-slate-950 shadow-md shadow-amber-500/20 border-amber-300/40"
                  title="Check live store pricing on Amazon"
                >
                  <ShoppingBag className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform shrink-0" />
                  <span>Check Price on Amazon →</span>
                </a>

                <a
                  id={`buy-deal-btn-iherb-${product.id}`}
                  href={iherbUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="w-full font-sans font-bold text-xs py-2.5 px-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group/btn tracking-wide cursor-pointer border text-center bg-teal-500/15 hover:bg-teal-500/25 active:scale-[0.98] text-teal-200 border-teal-500/35 hover:border-teal-400/50 shadow-sm"
                  title="View product availability and pricing on iHerb"
                >
                  <Globe className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>View on iHerb →</span>
                  <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
                </a>
              </div>
            )}

            <p className="text-[10px] text-center text-slate-400 font-sans leading-normal pt-0.5 px-1">
              Traditional Ayurvedic use only, not medical advice.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
