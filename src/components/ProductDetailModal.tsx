import React, { useState, useMemo } from 'react';
import {
  X,
  Star,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  ExternalLink,
  Award,
  Layers,
  Flame,
  Bell,
  Share2,
  Store,
  Globe,
  Zap,
  Heart,
  Scale,
  Edit,
  MessageCircle,
  Box,
  Image as ImageIcon,
  EyeOff,
  AlertTriangle,
  Ban,
  Leaf,
  Check,
} from 'lucide-react';
import { Product, CurrencyCode } from '../types';
import { playPopSound } from '../utils/audio';
import { analyzeSystematicLink, buildSystematicAffiliateUrl } from '../utils/affiliateLink';
import { ProductProsConsBox } from './ProductProsConsBox';
import { ProductSeoHelmet } from './ProductSeoHelmet';
import { GeminiReviewSummary } from './GeminiReviewSummary';
import { Product3DViewer } from './Product3DViewer';
import { getAmazonLink } from '../../lib/affiliate.js';
import {
  getProductDoshaBadge,
  getProductTraditionalUse,
  getProductIherbUrl,
} from '../utils/ayurveda';

interface ProductDetailModalProps {
  product: Product | null;
  currency?: CurrencyCode;
  isOpen: boolean;
  onClose: () => void;
  onBuyClick: (product: Product) => void;
  onPriceAlertClick?: (product: Product) => void;
  onShareClick?: (product: Product) => void;
  onCompareClick?: (product: Product) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  isOwnerUnlocked?: boolean;
  onUpdateProduct?: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  currency = 'USD',
  isOpen,
  onClose,
  onBuyClick,
  onPriceAlertClick,
  onShareClick,
  onCompareClick,
  isWishlisted = false,
  onToggleWishlist,
  isOwnerUnlocked = false,
  onUpdateProduct,
}) => {
  const [mediaViewMode, setMediaViewMode] = useState<'photo' | '3d'>('photo');
  const [isEditingLink, setIsEditingLink] = useState(false);
  const [customAffiliateUrl, setCustomAffiliateUrl] = useState('');
  const [customMerchantName, setCustomMerchantName] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const linkMeta = useMemo(
    () => (product?.affiliateUrl ? analyzeSystematicLink(product.affiliateUrl) : null),
    [product?.affiliateUrl]
  );
  const systematicUrl = useMemo(
    () =>
      product?.affiliateUrl
        ? buildSystematicAffiliateUrl(product.affiliateUrl, { subId: 'detail_modal' })
        : '',
    [product?.affiliateUrl]
  );

  const dealUrl = useMemo(() => {
    if (product?.asin) return getAmazonLink(product.asin, currency);
    if (
      product?.affiliateUrl &&
      (product.affiliateUrl.includes('amazon') || product.affiliateUrl.startsWith('B0'))
    ) {
      return getAmazonLink(product.affiliateUrl, currency);
    }
    return systematicUrl;
  }, [product?.asin, product?.affiliateUrl, systematicUrl, currency]);

  const whatsappShareUrl = useMemo(() => {
    if (!product) return '';
    const shareUrl = dealUrl || product.affiliateUrl || (typeof window !== 'undefined' ? window.location.href : '');
    const prefilledText = `Check out this lab-tested Ayurvedic formulation on Barhi Select: *${product.title}*\n\nView verified sourcing & live store pricing here:\n${shareUrl}`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(prefilledText)}`;
  }, [product, dealUrl]);

  if (!isOpen || !product) return null;

  const doshaBadge = getProductDoshaBadge(product);
  const traditionalUse = getProductTraditionalUse(product);
  const iherbUrl = getProductIherbUrl(product);

  return (
    <>
      <ProductSeoHelmet product={product} currency={currency} />
      <div
        id="product-detail-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
      <div
        id="product-detail-modal-card"
        className="relative w-full max-w-3xl my-8 bg-[#071324] text-white rounded-[32px] shadow-2xl border border-teal-500/30 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#071324]/95 backdrop-blur z-10 sticky top-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-md bg-teal-500/10 border border-teal-500/20 text-teal-400">
              {product.category} Global Dossier
            </span>
            {product.badge && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                {product.badge}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onToggleWishlist && (
              <button
                onClick={() => onToggleWishlist(product.id)}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  isWishlisted
                    ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/30'
                    : 'text-gray-400 hover:text-white hover:bg-white/10 border-white/10'
                }`}
                title={isWishlisted ? 'Saved in Wishlist (Click to remove)' : 'Save to Wishlist'}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
              </button>
            )}
            {onPriceAlertClick && (
              <button
                onClick={() => onPriceAlertClick(product)}
                className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                title="Track price drop"
              >
                <Bell className="w-4 h-4 text-teal-400" />
              </button>
            )}
            {onShareClick && (
              <button
                onClick={() => onShareClick(product)}
                className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                title="Share deal"
              >
                <Share2 className="w-4 h-4 text-amber-400" />
              </button>
            )}
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playPopSound()}
              className="p-2 rounded-xl text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/15 border border-emerald-500/30 transition-colors cursor-pointer flex items-center justify-center"
              title="Share deal on WhatsApp"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
            </a>
            {onCompareClick && (
              <button
                onClick={() => {
                  onClose();
                  onCompareClick(product);
                }}
                className="p-2 rounded-xl text-gray-400 hover:text-amber-300 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer flex items-center gap-1"
                title="Compare side-by-side with another product"
              >
                <Scale className="w-4 h-4 text-amber-400" />
                <span className="text-xs hidden sm:inline">Compare</span>
              </button>
            )}
            <button
              onClick={() => {
                playPopSound();
                setMediaViewMode(mediaViewMode === '3d' ? 'photo' : '3d');
              }}
              className={`p-2 rounded-xl border transition-colors cursor-pointer flex items-center gap-1.5 ${
                mediaViewMode === '3d'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-amber-300 hover:bg-white/10 border-white/10'
              }`}
              title="Toggle interactive 3D model inspection"
            >
              <Box className="w-4 h-4 text-amber-400" />
              <span className="text-xs hidden sm:inline font-mono font-medium">
                {mediaViewMode === '3d' ? 'View Photo' : '3D View'}
              </span>
            </button>
            <button
              id="close-product-detail-btn"
              onClick={onClose}
              className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* Top Hero Section */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5 space-y-2.5">
              {/* Media Mode Tabs: Gallery Photo vs 3D Interactive Model */}
              <div className="flex items-center justify-between gap-1.5 bg-black/60 backdrop-blur-md p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    playPopSound();
                    setMediaViewMode('photo');
                  }}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    mediaViewMode === 'photo'
                      ? 'bg-white/15 text-white shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Photo View</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPopSound();
                    setMediaViewMode('3d');
                  }}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    mediaViewMode === '3d'
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-md shadow-amber-500/25'
                      : 'text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-current animate-pulse" />
                  <span>3D Model</span>
                  <span className="text-[9px] uppercase px-1 py-0.5 rounded bg-black/40 text-current font-mono">
                    360°
                  </span>
                </button>
              </div>

              {/* Viewport: 3D Canvas or High-Res Image */}
              {mediaViewMode === '3d' ? (
                <div className="relative rounded-2xl overflow-hidden aspect-square border border-amber-500/30 shadow-2xl">
                  <Product3DViewer product={product} height="h-full w-full aspect-square" />
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden bg-black/60 border border-white/15 aspect-square group">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md text-teal-200 border border-teal-400/35 font-sans font-semibold text-xs px-2.5 py-1 rounded-xl shadow-lg flex items-center gap-1.5">
                    <Leaf className="w-3.5 h-3.5 text-teal-400" />
                    <span>{doshaBadge}</span>
                  </div>
                  {product.originFlag && (
                    <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs flex items-center gap-1.5 border border-white/10 text-white font-sans">
                      <span>{product.originFlag}</span>
                      <span className="text-[11px] font-semibold">{product.originCountry}</span>
                    </div>
                  )}

                  {/* Quick Action Button on image to inspect in 3D */}
                  <button
                    onClick={() => {
                      playPopSound();
                      setMediaViewMode('3d');
                    }}
                    className="absolute bottom-3 right-3 bg-slate-950/85 hover:bg-amber-500 hover:text-slate-950 text-amber-300 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs flex items-center gap-1.5 border border-amber-500/40 transition-all font-mono font-medium shadow-xl cursor-pointer"
                    title="Launch 3D Model Inspection"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>Inspect in 3D</span>
                  </button>
                </div>
              )}
            </div>

            {/* Product Meta & Pricing */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5 font-sans flex-wrap">
                  <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                    {product.merchantName}
                  </span>
                  <span className="text-gray-500">·</span>
                  <div className="flex items-center gap-1 text-xs text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="font-bold tabular-nums">{product.rating}</span>
                    <span className="text-gray-400 tabular-nums">({product.reviewCount.toLocaleString()} reviews)</span>
                  </div>
                  {product.worldwideExpress && (
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Globe className="w-3 h-3" /> Worldwide Shipping
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-product-title text-slate-50 leading-[1.25] tracking-[-0.02em]">
                  {product.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 font-sans leading-relaxed">{product.tagline}</p>
              </div>

              {/* Dosha & Traditional Use + Live Pricing Availability */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-2.5 font-sans">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-200 border border-teal-400/35">
                      <Leaf className="w-3.5 h-3.5 text-teal-400" />
                      <span>{doshaBadge}</span>
                    </span>
                    <span className="text-xs text-emerald-400 font-semibold">
                      Live Merchant Pricing
                    </span>
                  </div>
                  <div className="text-xs font-bold text-gray-300 flex items-center gap-1 font-sans">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-mono tabular-nums">{product.knowledge.verifiedBuyerScore}%</span> Buyer Score
                  </div>
                </div>
                <div className="text-xs text-slate-200 bg-teal-950/35 border border-teal-500/20 rounded-xl px-3 py-2 flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-teal-300">Traditional Use: </strong>
                    {traditionalUse}
                  </span>
                </div>
              </div>

              {/* Systematic Affiliate Attribution Strip */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-sans">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>Network: <strong className="text-white">{linkMeta.networkType}</strong></span>
                  {linkMeta.affiliateTag && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                      Tag: {linkMeta.affiliateTag}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 font-mono text-[10px] shrink-0">
                  <span className="text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                    Cookie: {linkMeta.cookieWindow.split(' ')[0]} {linkMeta.cookieWindow.split(' ')[1]}
                  </span>
                  <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    256-bit Safe
                  </span>
                </div>
              </div>

              {/* SKU Availability & Catalog Shield Warnings */}
              {product.hidden && (
                <div className="p-3 bg-indigo-500/15 border border-indigo-500/30 rounded-xl flex items-center gap-2.5 text-xs text-indigo-200">
                  <EyeOff className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>
                    <strong>Owner Catalog Shield:</strong> This SKU is currently hidden from public storefront visitors.
                  </span>
                </div>
              )}

              {(product.inStock === false || product.skuSyncStatus === 'out_of_stock') && (
                <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl flex items-center gap-2.5 text-xs text-rose-200">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>
                    <strong>Amazon Inventory Notice:</strong> Currently reported as Out of Stock on Amazon. Affiliate links remain active for backorders & verified alternative merchants.
                  </span>
                </div>
              )}

              {/* Buy via Affiliate Link CTA - Dual Amazon Pricing (USA & Global + India) */}
              <div className="pt-1 space-y-2.5">
                {product.inStock === false || product.skuSyncStatus === 'out_of_stock' ? (
                  <button
                    id="detail-modal-buy-btn"
                    disabled
                    aria-disabled="true"
                    className="w-full font-sans font-bold uppercase tracking-wider py-3.5 px-5 rounded-xl border border-rose-500/30 bg-slate-900/90 text-rose-300/80 opacity-70 cursor-not-allowed select-none flex items-center justify-center gap-2 text-xs sm:text-sm"
                    title="Amazon PA-API Alert: This SKU is out of stock. Purchase button automatically disabled."
                  >
                    <Ban className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>Currently Unavailable · Buy Disabled</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      id="detail-modal-buy-btn-amazon"
                      href={dealUrl}
                      onClick={(e) => {
                        e.preventDefault();
                        onClose();
                        onBuyClick({
                          ...product,
                          affiliateUrl: dealUrl,
                          merchantName: currency === 'INR' ? 'Amazon.in' : 'Amazon',
                        });
                      }}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="w-full font-sans font-black py-3.5 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer text-xs sm:text-sm bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 text-slate-950 shadow-amber-500/20 text-center"
                      title={`Check Live Price on Amazon (${currency === 'INR' ? 'Tag: barhiselect0a-21' : 'Tag: barhiselectus-20'})`}
                    >
                      <ShoppingBag className="w-4 h-4 text-slate-950 group-hover:scale-110 transition-transform shrink-0" />
                      <span>Check Price on Amazon →</span>
                    </a>

                    <a
                      id="detail-modal-buy-btn-iherb"
                      href={iherbUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="w-full font-sans font-bold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 group cursor-pointer text-xs sm:text-sm bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-200 hover:text-white text-center"
                      title="View product on iHerb"
                    >
                      <Globe className="w-4 h-4 text-teal-400 shrink-0" />
                      <span>View on iHerb →</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
                    </a>
                  </div>
                )}

                <div className={`grid gap-2 mt-2.5 ${onCompareClick ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                  <a
                    href={whatsappShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playPopSound()}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 hover:border-emerald-500/60 text-emerald-300 hover:text-emerald-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm group"
                    title="Share this deal on WhatsApp with pre-filled affiliate link"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                    <span>Share via WhatsApp</span>
                  </a>

                  {onCompareClick && (
                    <button
                      onClick={() => {
                        onClose();
                        onCompareClick(product);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-amber-300 hover:text-amber-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Scale className="w-3.5 h-3.5 text-amber-400" />
                      <span>Compare Side-by-Side</span>
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-center text-slate-400 mt-1.5 font-sans">
                  Direct official merchant link · Zero markup · Authentic manufacturer international warranty.
                </p>

                {/* Direct Affiliate Link Quick Customizer / Editor (Owner Only) */}
                {isOwnerUnlocked && (
                  <div className="mt-3 pt-2.5 border-t border-white/10">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <ExternalLink className="w-3 h-3 text-amber-400" />
                        <span>Affiliate URL:</span>
                        <span className="font-mono text-[10px] text-amber-300 max-w-[160px] sm:max-w-[240px] truncate">
                          {product.affiliateUrl}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setCustomAffiliateUrl(product.affiliateUrl);
                          setCustomMerchantName(product.merchantName);
                          setIsEditingLink(!isEditingLink);
                          setSaveSuccess(false);
                        }}
                        className="text-[11px] text-teal-300 hover:text-teal-200 font-semibold flex items-center gap-1 cursor-pointer bg-white/5 hover:bg-white/10 px-2 py-0.5 rounded border border-white/15 transition-colors"
                        title="Directly edit this product's affiliate link"
                      >
                        <Edit className="w-3 h-3 text-teal-400" />
                        <span>{isEditingLink ? 'Close' : 'Edit Affiliate Link'}</span>
                      </button>
                    </div>

                    {/* Inline Editor Form */}
                    {isEditingLink && (
                      <div className="mt-2.5 p-3 rounded-xl bg-black/60 border border-teal-500/30 space-y-2.5 animate-fade-in font-sans">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-teal-300 uppercase tracking-wider font-mono">
                            Direct Affiliate Link Settings
                          </span>
                          {saveSuccess && (
                            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                              <Check className="w-3 h-3" /> Updated!
                            </span>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">
                            Destination Affiliate Link *
                          </label>
                          <input
                            type="url"
                            value={customAffiliateUrl}
                            onChange={(e) => setCustomAffiliateUrl(e.target.value)}
                            placeholder="e.g. https://www.amazon.com/dp/B00.../?tag=yourtag-20"
                            className="w-full px-2.5 py-1.5 bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg text-xs text-white font-mono placeholder-slate-500 focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">
                              Merchant Display Name
                            </label>
                            <input
                              type="text"
                              value={customMerchantName}
                              onChange={(e) => setCustomMerchantName(e.target.value)}
                              placeholder="e.g. Amazon Global"
                              className="w-full px-2.5 py-1.5 bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none"
                            />
                          </div>

                          {/* Quick Tag Appenders */}
                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">
                              Auto-Attach Associate Tag
                            </label>
                            <div className="flex items-center gap-1.5 pt-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const url = customAffiliateUrl.trim();
                                  if (!url) return;
                                  const separator = url.includes('?') ? '&' : '?';
                                  if (!url.includes('tag=')) {
                                    setCustomAffiliateUrl(`${url}${separator}tag=barhiselect-20`);
                                  }
                                }}
                                className="px-2 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[10px] font-mono rounded border border-amber-500/30 transition-colors cursor-pointer"
                                title="Attach Amazon US Associates tag"
                              >
                                + tag=barhiselect-20
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const url = customAffiliateUrl.trim();
                                  if (!url) return;
                                  const separator = url.includes('?') ? '&' : '?';
                                  if (!url.includes('tag=')) {
                                    setCustomAffiliateUrl(`${url}${separator}tag=barhiselect02-21`);
                                  }
                                }}
                                className="px-2 py-1 bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 text-[10px] font-mono rounded border border-teal-500/30 transition-colors cursor-pointer"
                                title="Attach Amazon India Associates tag"
                              >
                                + tag=barhiselect02-21
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="pt-1 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (!customAffiliateUrl.trim()) return;
                              const updated = {
                                ...product,
                                affiliateUrl: customAffiliateUrl.trim(),
                                merchantName: customMerchantName.trim() || product.merchantName,
                              };
                              onUpdateProduct?.(updated);
                              setSaveSuccess(true);
                              playPopSound();
                              setTimeout(() => {
                                setIsEditingLink(false);
                                setSaveSuccess(false);
                              }, 1000);
                            }}
                            className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-bold text-xs rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save Affiliate Link</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Global Electrical & Warranty Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-start gap-3">
              <Zap className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 font-sans block">
                  Electrical & Voltage
                </span>
                <span className="text-xs text-slate-300 font-mono">
                  {product.knowledge.voltageCompatibility || '100-240V Universal Dual Voltage'}
                </span>
              </div>
            </div>

            <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-teal-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 font-sans block">
                  International Warranty
                </span>
                <span className="text-xs text-slate-300 font-sans">
                  {product.knowledge.warrantyWorldwide || '100% Genuine Worldwide Warranty'}
                </span>
              </div>
            </div>
          </div>

          {/* Multi-Store Availability Comparison */}
          {product.merchantAlternatives && product.merchantAlternatives.length > 0 && (
            <div className="border-t border-white/10 pt-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5 font-sans">
                <Store className="w-4 h-4" />
                <span>Check Live Availability Across Official Stores</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {product.merchantAlternatives.map((alt, i) => (
                  <div
                    key={i}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1 font-sans">
                        <span className="font-bold text-white flex items-center gap-1">
                          <span>{alt.countryFlag || '🌐'}</span>
                          <span>{alt.merchantName}</span>
                        </span>
                        {alt.badge && (
                          <span className="text-[9px] font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded">
                            {alt.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-sans text-emerald-400 font-medium">
                        Live pricing at merchant checkout
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onBuyClick({ ...product, merchantName: alt.merchantName, affiliateUrl: alt.affiliateUrl });
                      }}
                      className="mt-2.5 w-full py-1.5 bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 rounded-lg text-[10px] font-bold font-sans uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Check at {alt.merchantName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Product Little Knowledge Section */}
          <div className="border-t border-white/10 pt-6 space-y-6">
            <div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-white flex items-center gap-2 mb-3 tracking-tight">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Product Knowledge: Key Takeaways</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {product.knowledge.keyTakeaways.map((point, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-white/5 rounded-2xl border border-white/10 text-xs text-slate-300 leading-relaxed font-sans"
                  >
                    <span className="font-mono font-bold text-amber-400 mr-1">#{idx + 1}</span>
                    {point}
                  </div>
                ))}
              </div>
            </div>

            {/* Why Buy & Who It Is For */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-400 mb-1.5 font-sans">
                  Why You Need It
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans font-normal">
                  {product.knowledge.whyBuy}
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-teal-400 mb-1.5 font-sans">
                  Target Audience
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans font-normal">
                  {product.knowledge.targetAudience}
                </p>
              </div>
            </div>

            {/* AI Review Summary with Gemini */}
            <GeminiReviewSummary product={product} />

            {/* Pros & Cons Dossier Box */}
            <ProductProsConsBox
              pros={product.knowledge?.pros || []}
              cons={product.knowledge?.cons || []}
              productTitle={product.title}
              variant="modal"
            />

            {/* Specifications Matrix */}
            <div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-white mb-3 flex items-center gap-2 tracking-tight">
                <Layers className="w-4 h-4 text-teal-400" />
                <span>Technical Specifications Matrix</span>
              </h3>
              <div className="bg-white/5 border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
                {Object.entries(product.knowledge.specifications).map(([key, val], idx) => (
                  <div key={idx} className="flex justify-between py-2.5 px-4 text-xs">
                    <span className="text-slate-400 font-sans font-medium">{key}</span>
                    <span className="text-white font-mono font-semibold">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Editorial Verdict */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-teal-500/10 to-indigo-500/10 border border-amber-500/30">
              <div className="text-[10px] font-bold font-sans uppercase tracking-widest text-amber-300 mb-1.5">
                BarhiSelect.in Editorial Verdict
              </div>
              <p className="font-serif text-sm sm:text-base text-slate-100 font-normal italic leading-relaxed">
                "{product.knowledge.expertVerdict}"
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};
