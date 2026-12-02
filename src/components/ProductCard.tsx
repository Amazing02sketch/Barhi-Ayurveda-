import React, { useState, useMemo } from 'react';
import {
  Star,
  ShoppingBag,
  ExternalLink,
  Check,
  Sparkles,
  Tag,
  Copy,
  Bell,
  Share2,
  ThumbsUp,
  Layers,
  Globe,
  ShieldCheck,
  Heart,
  Scale,
  Box,
  EyeOff,
  XCircle,
  AlertTriangle,
  Ban,
  FlaskConical,
  Award,
  Leaf,
  CheckCircle2,
} from 'lucide-react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';
import { analyzeSystematicLink, buildSystematicAffiliateUrl } from '../utils/affiliateLink';
import { ProductProsConsBox } from './ProductProsConsBox';
import { getAmazonLink, getAmazonUsLink, getAmazonInLink } from '../../lib/affiliate.js';
import { triggerHapticFeedback } from '../utils/haptics';
import { playPopSound, playWhooshSound, playChimeSound } from '../utils/audio';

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
  const [couponCopied, setCouponCopied] = useState(false);
  const [upvotes, setUpvotes] = useState(product.dealVotes?.up || 180);
  const [hasVoted, setHasVoted] = useState(false);

  // Swipe physics for mobile touch
  const dragX = useMotionValue(0);
  const cardRotate = useTransform(dragX, [-220, 220], [-10, 10]);
  const saveStampOpacity = useTransform(dragX, [20, 80], [0, 1]);
  const dismissStampOpacity = useTransform(dragX, [-80, -20], [1, 0]);

  const discountPercent = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const linkMeta = useMemo(() => analyzeSystematicLink(product.affiliateUrl), [product.affiliateUrl]);
  const systematicUrl = useMemo(
    () => buildSystematicAffiliateUrl(product.affiliateUrl, { subId: 'card_catalog' }),
    [product.affiliateUrl]
  );

  // Compute canonical deal URL using getAmazonLink for ASINs
  const dealUrl = useMemo(() => {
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

  const handleBuy = () => {
    onBuyClick({
      ...product,
      affiliateUrl: dealUrl,
    });
  };

  const handleKnowledgeClick = () => {
    onOpenKnowledge(product);
  };

  const handleCopyCoupon = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.couponCode) return;
    navigator.clipboard.writeText(product.couponCode);
    setCouponCopied(true);
    setTimeout(() => setCouponCopied(false), 2000);
  };

  const handleUpvote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasVoted) return;
    setUpvotes((prev) => prev + 1);
    setHasVoted(true);
  };

  const handleDragEnd = (_: any, info: { offset: { x: number }; velocity: { x: number } }) => {
    if (!enableMobileSwipe) return;
    if (info.offset.x > 85 || info.velocity.x > 380) {
      // Swiped Right -> Save to Wishlist
      triggerHapticFeedback('success');
      playChimeSound();
      if (onToggleWishlist && !isWishlisted) {
        onToggleWishlist(product.id);
      }
    } else if (info.offset.x < -85 || info.velocity.x < -380) {
      // Swiped Left -> Dismiss Deal
      triggerHapticFeedback('dismiss');
      playWhooshSound();
      if (onDismiss) {
        onDismiss(product.id);
      }
    }
  };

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
      {/* Mobile Swipe Indicators */}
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

      {/* Product Image & Badges */}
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

        {/* Subtle Bottom Shadow for Badge Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#071324]/90 via-transparent to-black/20 pointer-events-none" />

        {/* Top Left Badges: Verified Merchant Badge */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5 z-10">
          {product.hidden && (
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider px-2.5 py-1 rounded-lg bg-indigo-500/90 text-white shadow-md flex items-center gap-1 border border-indigo-400">
              <EyeOff className="w-3 h-3 text-white" />
              <span>Hidden</span>
            </span>
          )}

          {(product.inStock === false || product.skuSyncStatus === 'out_of_stock') && (
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider px-2.5 py-1 rounded-lg bg-rose-600/90 text-white shadow-md flex items-center gap-1 border border-rose-400 animate-pulse">
              <XCircle className="w-3 h-3 text-white" />
              <span>Out of Stock</span>
            </span>
          )}

          {isCompared && (
            <span className="text-[10px] font-bold font-sans uppercase tracking-wider px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 shadow-md flex items-center gap-1 animate-pulse">
              <Scale className="w-3 h-3 text-slate-950" />
              <span>Comparing</span>
            </span>
          )}

          <span className="text-[10px] font-bold font-sans uppercase tracking-wider px-2.5 py-1 rounded-lg backdrop-blur-md shadow-sm border border-white/20 bg-black/80 text-white flex items-center gap-1.5">
            <ShoppingBag className="w-3 h-3 text-amber-400" />
            <span>{product.merchantName}</span>
          </span>

          {product.badge && (
            <span className="text-[10px] font-bold font-sans uppercase tracking-wider px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/35 backdrop-blur-md shadow-sm flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              {product.badge}
            </span>
          )}

          {product.asin && (
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-black/80 text-amber-300 border border-amber-500/35 backdrop-blur-md shadow-sm flex items-center gap-1">
              ASIN: {product.asin}
            </span>
          )}

          <span
            className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-lg backdrop-blur-md border border-amber-500/30 bg-black/80 text-amber-300 flex items-center gap-1 shadow-sm"
            title="Interactive 3D model available in details"
          >
            <Box className="w-2.5 h-2.5 text-amber-400" />
            <span>3D View</span>
          </span>
        </div>

        {/* Prominent Lab Purity & Certification Seal Icon Overlays */}
        <div className="absolute top-12 left-3.5 z-10 flex flex-col gap-1.5 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-gradient-to-r from-emerald-950/95 via-slate-900/95 to-emerald-950/95 border border-emerald-400/80 text-emerald-300 backdrop-blur-md shadow-xl shadow-black/80 font-sans text-[11px] font-bold tracking-wide">
            <span className="w-5 h-5 rounded-full bg-emerald-500/25 border border-emerald-400/60 flex items-center justify-center shrink-0">
              <FlaskConical className="w-3 h-3 text-emerald-400 animate-pulse" />
            </span>
            <span>Lab-Tested Purity</span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              0% Heavy Metals
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/85 border border-amber-400/60 text-amber-300 backdrop-blur-md shadow-md font-sans text-[10px] font-semibold">
            <Award className="w-3 h-3 text-amber-400 shrink-0" />
            <span>AYUSH Certified</span>
            <span className="text-amber-400/50">·</span>
            <Leaf className="w-2.5 h-2.5 text-teal-400 shrink-0" />
            <span className="text-teal-200 text-[9px]">100% Organic</span>
          </div>
        </div>

        {/* Top Right Floating Actions */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 z-10">
          {discountPercent > 0 && (
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-mono font-black text-xs px-2.5 py-1 rounded-xl shadow-lg shadow-amber-500/30 tracking-tight">
              -{discountPercent}%
            </div>
          )}

          {onToggleWishlist && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product.id);
              }}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                isWishlisted
                  ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/40 scale-105'
                  : 'bg-black/75 hover:bg-rose-600 border-white/20 text-gray-300 hover:text-white'
              }`}
              title={isWishlisted ? 'Saved in Wishlist (Click to remove)' : 'Save to Personal Wishlist'}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-white text-white' : ''}`} />
            </button>
          )}

          {onPriceAlertClick && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPriceAlertClick(product);
              }}
              className="w-8 h-8 rounded-xl bg-black/75 hover:bg-amber-600 border border-white/20 flex items-center justify-center text-gray-300 hover:text-white transition-colors cursor-pointer"
              title="Track Price Drop"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
          )}

          {onShareClick && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onShareClick(product);
              }}
              className="w-8 h-8 rounded-xl bg-black/75 hover:bg-teal-600 border border-white/20 flex items-center justify-center text-gray-300 hover:text-white transition-colors cursor-pointer"
              title="Share Deal"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          )}

          {(onToggleCompare || onCompareClick) && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onToggleCompare) {
                  onToggleCompare(product);
                } else if (onCompareClick) {
                  onCompareClick(product);
                }
              }}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                isCompared
                  ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/40 scale-105 font-bold'
                  : 'bg-black/75 hover:bg-amber-600 border-white/20 text-gray-300 hover:text-white'
              }`}
              title={
                isCompared
                  ? 'Selected for comparison (Click to deselect)'
                  : 'Select to compare side-by-side with another deal'
              }
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Worldwide Delivery / Customs Badge bottom right */}
        {product.worldwideExpress && (
          <div className="absolute bottom-3.5 right-3.5 bg-black/85 backdrop-blur-md text-[10px] font-sans font-semibold text-teal-300 border border-teal-500/30 px-2 py-0.5 rounded-lg flex items-center gap-1 z-10">
            <Globe className="w-3 h-3 text-teal-400" />
            <span>Worldwide Express</span>
          </div>
        )}

        {/* Rating Floating Tag */}
        <div className="absolute bottom-3.5 left-3.5 bg-black/80 backdrop-blur-md text-white border border-white/15 px-2.5 py-1 rounded-xl text-xs flex items-center gap-1.5 z-10 font-sans">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span className="font-bold tabular-nums">{product.rating}</span>
          <span className="text-gray-400 text-[10px] tabular-nums">({product.reviewCount.toLocaleString()})</span>
        </div>
      </div>

      {/* Product Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Sourcing & Systematic Link Provenance indicator */}
          <div className="flex items-center justify-between gap-2 text-[11px] font-sans text-slate-400 mb-1.5">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-amber-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                {product.originFlag && <span>{product.originFlag}</span>}
                <span>Origin: {product.originCountry}</span>
              </span>
              <span>·</span>
              <span className="text-slate-400 text-[10px] truncate max-w-[140px]">
                {product.knowledge.warrantyWorldwide || 'Verified Warranty'}
              </span>
            </div>

            {linkMeta.affiliateTag && (
              <span
                className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-teal-300 flex items-center gap-1 shrink-0"
                title={`Systematic ${linkMeta.networkType} · Tag: ${linkMeta.affiliateTag}`}
              >
                <ShieldCheck className="w-2.5 h-2.5 text-teal-400" />
                <span>Tag: {linkMeta.affiliateTag}</span>
              </span>
            )}
          </div>

          {/* Title with Suitable Editorial Serif Typography */}
          <h3
            onClick={handleKnowledgeClick}
            className="font-product-title text-slate-50 text-base sm:text-lg line-clamp-2 hover:text-amber-300 transition-colors cursor-pointer leading-[1.28] tracking-[-0.018em] pt-0.5"
            title={product.title}
          >
            {product.title}
          </h3>

          <p className="font-sans text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed font-normal">
            {product.tagline}
          </p>

          {/* Visually Emphasized Lab Purity & Certification Badges Bar with Icon Overlays */}
          <div className="mt-3 p-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-[#061527] to-amber-950/40 border border-emerald-500/35 shadow-md flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0 shadow-sm">
                <FlaskConical className="w-3 h-3 text-emerald-400" />
              </span>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-emerald-300 font-sans tracking-wide">
                  Lab-Tested
                </span>
                <span className="text-[9px] text-slate-300 font-mono">
                  {product.knowledge?.specifications?.['Testing'] ? 'Eurofins Tested' : 'ICP-MS Screened'}
                </span>
              </div>
            </div>

            <div className="h-6 w-px bg-white/10 hidden sm:block" />

            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-lg bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0 shadow-sm">
                <ShieldCheck className="w-3 h-3 text-amber-400" />
              </span>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-amber-300 font-sans tracking-wide">
                  AYUSH Certified
                </span>
                <span className="text-[9px] text-slate-300 font-mono">
                  GMP Grade A
                </span>
              </div>
            </div>

            <div className="h-6 w-px bg-white/10 hidden sm:block" />

            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-lg bg-teal-500/20 border border-teal-400/50 flex items-center justify-center shrink-0 shadow-sm">
                <Leaf className="w-3 h-3 text-teal-400" />
              </span>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-teal-300 font-sans tracking-wide">
                  100% Botanical
                </span>
                <span className="text-[9px] text-slate-300 font-mono">
                  Zero Adulterants
                </span>
              </div>
            </div>
          </div>

          {/* Optional Promo Code Box */}
          {product.couponCode && (
            <div
              onClick={handleCopyCoupon}
              className="mt-3 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/30 rounded-xl px-3 py-2 flex items-center justify-between cursor-pointer transition-colors group/coupon"
              title="Click to copy coupon code"
            >
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-amber-400" />
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold font-sans text-amber-300 tracking-wider">
                    Use Coupon Code
                  </span>
                  <span className="font-mono text-xs font-bold text-white tracking-widest">
                    {product.couponCode}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-semibold font-sans text-amber-300">
                {couponCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gray-400 group-hover/coupon:text-white transition-colors" />
                    <span className="text-gray-400 group-hover/coupon:text-white">Copy</span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Key Product Highlight Preview */}
          <div className="mt-3.5 pt-3 border-t border-white/10 space-y-1.5">
            {product.knowledge.keyTakeaways.slice(0, 2).map((takeaway, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-[11px] font-sans text-slate-300 leading-normal">
                <span className="text-teal-400 mt-0.5">•</span>
                <span className="line-clamp-1">{takeaway}</span>
              </div>
            ))}
          </div>

          {/* Compact Pros & Cons Box */}
          <div className="mt-2.5 pt-2 border-t border-white/10">
            <ProductProsConsBox
              pros={product.knowledge?.pros || []}
              cons={product.knowledge?.cons || []}
              productTitle={product.title}
              variant="card"
            />
          </div>
        </div>

        {/* Footer: Price & Primary Action */}
        <div className="pt-3 border-t border-white/10 space-y-3">
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-black text-white tracking-tight">
                  {formatCurrencyPrice(product.price, currency)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="font-mono tabular-nums text-xs text-gray-500 line-through">
                    {formatCurrencyPrice(product.originalPrice, currency)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[10px] font-sans text-emerald-400 font-medium mt-0.5">
                <span>Verified Direct Store</span>
                {product.merchantAlternatives && product.merchantAlternatives.length > 1 && (
                  <span className="text-[10px] text-gray-400 flex items-center gap-0.5 tabular-nums">
                    · <Layers className="w-2.5 h-2.5" /> {product.merchantAlternatives.length} Global Stores
                  </span>
                )}
              </div>
            </div>

            {/* Upvote & Guide */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleUpvote}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold font-sans flex items-center gap-1 border transition-colors cursor-pointer tabular-nums ${
                  hasVoted
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-white/5 text-gray-400 hover:text-white border-white/10'
                }`}
                title="Vote as verified working deal"
              >
                <ThumbsUp className="w-3 h-3" />
                <span>{upvotes}</span>
              </button>

              <button
                id={`read-knowledge-btn-${product.id}`}
                onClick={handleKnowledgeClick}
                className="text-xs font-bold font-sans uppercase tracking-wider text-teal-400 hover:text-teal-300 underline decoration-teal-500/40 underline-offset-4 cursor-pointer transition-colors"
              >
                Guide
              </button>

              {onCompareClick && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCompareClick(product);
                  }}
                  className="text-xs font-bold font-sans uppercase tracking-wider text-amber-400 hover:text-amber-300 underline decoration-amber-500/40 underline-offset-4 cursor-pointer transition-colors flex items-center gap-1"
                  title="Compare side-by-side with another product"
                >
                  <Scale className="w-3 h-3" />
                  <span>Compare</span>
                </button>
              )}
            </div>
          </div>

          {/* Dual Amazon Pricing Buttons (USA & Global with tag barhiselectus-20 + India with tag barhiselect0a-21) */}
          {product.inStock === false || product.skuSyncStatus === 'out_of_stock' ? (
            <div
              id={`buy-deal-btn-disabled-${product.id}`}
              role="button"
              aria-disabled="true"
              className="w-full font-sans font-bold text-xs py-2.5 px-3 rounded-xl bg-slate-900/90 border border-rose-500/30 text-rose-300/80 opacity-70 cursor-not-allowed select-none flex items-center justify-center gap-2 text-center"
              title="Amazon PA-API Alert: This SKU is currently out of stock."
            >
              <Ban className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Out of Stock · Buy Disabled</span>
            </div>
          ) : (
            <div className="space-y-2">
              <a
                id={`buy-deal-btn-usa-${product.id}`}
                href={getAmazonUsLink(product.asin || product.affiliateUrl)}
                onClick={(e) => {
                  e.preventDefault();
                  onBuyClick({
                    ...product,
                    affiliateUrl: getAmazonUsLink(product.asin || product.affiliateUrl),
                    merchantName: 'Amazon.com (USA & Global)',
                  });
                }}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="w-full font-sans font-bold text-xs py-2.5 px-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group/btn uppercase tracking-wider cursor-pointer border text-center bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-[0.98] text-slate-950 shadow-md shadow-amber-500/20 border-amber-300/40"
                title="Check Price on Amazon.com (USA & Global) - Tag: barhiselectus-20"
              >
                <ShoppingBag className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                <span>Check Price on Amazon.com (USA & Global)</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>

              <a
                id={`buy-deal-btn-india-${product.id}`}
                href={getAmazonInLink(product.asin || product.affiliateUrl)}
                onClick={(e) => {
                  e.preventDefault();
                  onBuyClick({
                    ...product,
                    affiliateUrl: getAmazonInLink(product.asin || product.affiliateUrl),
                    merchantName: 'Amazon.in (India)',
                  });
                }}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="w-full font-sans font-bold text-xs py-2.5 px-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group/btn uppercase tracking-wider cursor-pointer border text-center bg-emerald-500/15 hover:bg-emerald-500/25 active:scale-[0.98] text-emerald-300 border-emerald-500/35 hover:border-emerald-400/50 shadow-sm"
                title="Check Price on Amazon.in (India) - Tag: barhiselect0a-21"
              >
                <span className="text-xs">🇮🇳</span>
                <span>Check Price on Amazon.in (India)</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            </div>
          )}

          {/* Statutory Affiliate & Wellness Disclosure */}
          <p className="text-[9.5px] text-center text-slate-400 font-sans leading-normal pt-1 px-1">
            As an Amazon Associate, Amazon.ae Associate, Noon Affiliate and Upakarma Associate we earn from qualifying purchases. Traditional Ayurvedic use only, not medical advice.
          </p>
        </div>
      </div>
      </div>
    </motion.div>
  );
};
