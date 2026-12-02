import React, { useState } from 'react';
import { Share2, X, Copy, Check, ExternalLink, Sparkles, MessageCircle, Send, Mail } from 'lucide-react';
import { Product, CurrencyCode } from '../types';
import { playPopSound } from '../utils/audio';
import { formatCurrencyPrice } from '../utils/currency';

interface ShareDealModalProps {
  product: Product | null;
  currency?: CurrencyCode;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareDealModal: React.FC<ShareDealModalProps> = ({
  product,
  currency = 'USD',
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [linkType, setLinkType] = useState<'opengraph' | 'direct'>('opengraph');

  if (!isOpen || !product) return null;

  const formattedPrice = formatCurrencyPrice(product.price, currency);

  const productPageUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?product=${product.id}`
    : `https://barhiselect.in/?product=${product.id}`;

  const directAffiliateUrl = `${product.affiliateUrl}&utm_source=barhiselect_share`;

  const activeShareUrl = linkType === 'opengraph' ? productPageUrl : directAffiliateUrl;

  const shareText = `Check out this verified deal on ${product.title} (${formattedPrice}) on BarhiSelect.in!`;

  const handleCopy = () => {
    navigator.clipboard.writeText(`${shareText}\n${activeShareUrl}`);
    setCopied(true);
    playPopSound();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(activeShareUrl)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${activeShareUrl}`)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(activeShareUrl)}&text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent(`Deal Alert: ${product.title} on BarhiSelect.in`);
    const body = encodeURIComponent(`${shareText}\n\nView here: ${activeShareUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div
      id="share-deal-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="share-deal-modal-card"
        className="relative w-full max-w-lg bg-[#071324] text-white rounded-[32px] shadow-2xl border border-amber-500/30 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-white/5 border-b border-white/10 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-white">
                Share Global Deal
              </h3>
              <p className="text-[11px] text-amber-300 font-medium">
                Dynamic Open Graph Social Sharing Ready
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

        {/* Scrollable Body */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {/* Live Open Graph Card Social Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Live Social Card Preview
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                og:image & twitter:card Active
              </span>
            </div>

            {/* Social Card Mockup */}
            <div className="rounded-2xl border border-white/15 bg-black/50 overflow-hidden shadow-lg hover:border-amber-500/40 transition-colors">
              <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 right-2.5 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 text-xs font-mono font-bold text-amber-300">
                  {formattedPrice}
                </div>
                <div className="absolute bottom-2.5 left-2.5 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 text-[10px] font-mono text-slate-300 flex items-center gap-1">
                  <span>{product.originFlag}</span>
                  <span>{product.merchantName} Official</span>
                </div>
              </div>

              <div className="p-3.5 space-y-1 bg-white/[0.03]">
                <div className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">
                  barhiselect.in · Verified Curated Product
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">
                  {product.title}
                </h4>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {product.tagline || product.title} · International price tracking, authentic ratings, and direct merchant links.
                </p>
              </div>
            </div>
          </div>

          {/* Social Share Channel Buttons */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
              1-Click Share
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleShareWhatsApp}
                className="py-2.5 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </button>

              <button
                onClick={handleShareTelegram}
                className="py-2.5 px-3 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Telegram</span>
              </button>

              <button
                onClick={handleShareTwitter}
                className="py-2.5 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span className="font-black text-sm">𝕏</span>
                <span>X / Twitter</span>
              </button>

              <button
                onClick={handleShareEmail}
                className="py-2.5 px-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </button>
            </div>
          </div>

          {/* Link Type Selector & Copy Box */}
          <div className="space-y-2 pt-1 border-t border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                Select Link Type
              </span>
              <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/10">
                <button
                  type="button"
                  onClick={() => setLinkType('opengraph')}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                    linkType === 'opengraph'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Social Card Link
                </button>
                <button
                  type="button"
                  onClick={() => setLinkType('direct')}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                    linkType === 'direct'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Store Affiliate
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={activeShareUrl}
                className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 select-all truncate"
              />
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-teal-500 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all hover:brightness-110 cursor-pointer shrink-0 shadow-md"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <p className="text-[10px] text-slate-500 font-mono">
              {linkType === 'opengraph'
                ? '✓ Generates a rich preview card with high-res photo, price & description when pasted on WhatsApp, X, or iMessage.'
                : '✓ Directly redirects buyers to the retailer checkout with zero intermediary.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
