import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ExternalLink, Copy, Check, X, Tag, Store, ShieldCheck, Globe } from 'lucide-react';
import { Product, CurrencyCode } from '../types';
import { validateAndSanitizeAffiliateUrl, SECURE_AFFILIATE_LINK_REL } from '../utils/security';
import { analyzeSystematicLink } from '../utils/affiliateLink';
import { BarhiSelectLogo } from './BarhiSelectLogo';
import { formatCurrencyPrice } from '../utils/currency';

interface AffiliateClickModalProps {
  product: Product | null;
  currency?: CurrencyCode;
  isOpen: boolean;
  onClose: () => void;
  onConfirmRedirect: (url: string) => void;
}

export const AffiliateClickModal: React.FC<AffiliateClickModalProps> = ({
  product,
  currency = 'USD',
  isOpen,
  onClose,
  onConfirmRedirect,
}) => {
  const [copied, setCopied] = useState(false);
  const [couponCopied, setCouponCopied] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [paused, setPaused] = useState(false);

  const linkMeta = useMemo(
    () => (product?.affiliateUrl ? analyzeSystematicLink(product.affiliateUrl) : null),
    [product?.affiliateUrl]
  );

  const security = useMemo(
    () => (product?.affiliateUrl ? validateAndSanitizeAffiliateUrl(product.affiliateUrl) : null),
    [product?.affiliateUrl]
  );

  const handleProceed = () => {
    if (!product) return;
    const targetUrl = security?.sanitizedUrl || product.affiliateUrl;
    onConfirmRedirect(targetUrl);
    try {
      const opened = window.open(targetUrl, '_blank', `${SECURE_AFFILIATE_LINK_REL}`);
      if (opened) {
        opened.opener = null;
      }
    } catch {
      // Safe fallback if window.open is blocked
    }
    onClose();
  };

  // Reset state and trigger celebratory confetti when modal opens
  useEffect(() => {
    if (!isOpen || !product) {
      setCountdown(3);
      setPaused(false);
      return;
    }

    setCountdown(3);
    setPaused(false);

    try {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.55 },
        colors: ['#E5B942', '#14B8A6', '#062038', '#F3D368'],
      });
    } catch {
      // Safe fallback if confetti fails
    }
  }, [isOpen, product]);

  // Handle countdown timer safely without triggering setState during render
  useEffect(() => {
    if (!isOpen || !product || paused) return;

    if (countdown <= 0) {
      const timer = setTimeout(() => {
        handleProceed();
      }, 0);
      return () => clearTimeout(timer);
    }

    const interval = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, product, paused, countdown]);

  if (!isOpen || !product) return null;

  const discountPercent = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const handleCopyLink = () => {
    navigator.clipboard.writeText(security?.sanitizedUrl || product.affiliateUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCoupon = () => {
    if (!product.couponCode) return;
    navigator.clipboard.writeText(product.couponCode);
    setCouponCopied(true);
    setTimeout(() => setCouponCopied(false), 2000);
  };

  return (
    <div
      id="affiliate-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="affiliate-modal-content"
        className="relative w-full max-w-lg bg-[#071324] text-white rounded-3xl shadow-2xl border border-amber-500/30 overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-white/5 border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BarhiSelectLogo size="sm" showText={false} />
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-white font-sans">
                BarhiSelect.in Verified Gateway
              </h3>
              <p className="text-[11px] text-amber-300 font-medium font-sans">
                Direct Merchant Protocol · {product.merchantName}
              </p>
            </div>
          </div>
          <button
            id="close-affiliate-modal"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Product Highlight Banner */}
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4">
            <img
              src={product.imageUrl}
              alt={product.title}
              referrerPolicy="no-referrer"
              className="w-20 h-20 object-cover rounded-xl shrink-0 bg-black/40 border border-white/10"
            />
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 inline-block mb-1 font-sans">
                {product.originFlag} {product.merchantName} Official
              </span>
              <h4 className="text-sm sm:text-base font-product-title text-slate-50 line-clamp-1 tracking-[-0.015em]">
                {product.title}
              </h4>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-black font-mono text-white">
                  {formatCurrencyPrice(product.price, currency)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-xs text-gray-500 line-through font-mono">
                    {formatCurrencyPrice(product.originalPrice, currency)}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="text-xs font-bold text-emerald-400 font-sans">
                    Save {discountPercent}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Coupon Code Callout if available */}
          {product.couponCode && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Tag className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 font-sans">
                    Apply At Merchant Checkout
                  </div>
                  <div className="font-mono text-base font-bold text-white tracking-wider">
                    {product.couponCode}
                  </div>
                </div>
              </div>
              <button
                onClick={handleCopyCoupon}
                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold font-sans uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {couponCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{couponCopied ? 'Copied' : 'Copy Code'}</span>
              </button>
            </div>
          )}

          {/* Systematic Link & Security Checklist */}
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-sans">
              <span className="font-bold text-gray-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{linkMeta?.networkType || 'Official Retail Partner'}</span>
              </span>
              <span className="text-emerald-400 font-mono text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                256-bit SSL Verified
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono">
              <span className="truncate">{security?.domain || linkMeta?.merchantDomain || product.merchantName}</span>
              {linkMeta?.affiliateTag && (
                <span className="text-amber-300 shrink-0">Tag: {linkMeta.affiliateTag}</span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 font-sans pt-1.5 border-t border-white/5 flex items-center justify-between">
              <span>Zero price markup · Official checkout</span>
              <span className="text-teal-300 font-mono text-[10px]">
                {linkMeta?.cookieWindow ? linkMeta.cookieWindow.split(' ').slice(0, 2).join(' ') : '24h Standard'}
              </span>
            </div>
          </div>

          {/* Countdown & Redirect Buttons */}
          <div className="space-y-3 pt-1">
            <button
              onClick={handleProceed}
              className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-teal-600 hover:brightness-110 active:scale-[0.99] text-white font-sans font-bold text-sm py-3.5 px-4 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
            >
              <span>Continue to {product.merchantName} ({countdown}s)</span>
              <ExternalLink className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between text-xs font-sans text-gray-400">
              <button
                onClick={() => setPaused(!paused)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {paused ? '▶ Resume timer' : '⏸ Pause countdown'}
              </button>

              <button
                onClick={handleCopyLink}
                className="hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Link Copied' : 'Copy Raw Link'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
