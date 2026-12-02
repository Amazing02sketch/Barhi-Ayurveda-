import React, { useState } from 'react';
import { X, Download, Copy, Check, Sparkles, ShieldCheck } from 'lucide-react';
import { BarhiSelectLogo } from './BarhiSelectLogo';
import { PeacockFeather } from './PeacockFeather';

interface BrandAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BrandAssetModal: React.FC<BrandAssetModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'light' | 'dark'>('dark');

  if (!isOpen) return null;

  const handleCopySvg = async () => {
    try {
      const response = await fetch('/barhiselect-logo.svg');
      const svgText = await response.text();
      await navigator.clipboard.writeText(svgText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadSvg = () => {
    const link = document.createElement('a');
    link.href = '/barhiselect-logo.svg';
    link.download = 'BarhiSelect-Official-Logo.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      id="brand-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="brand-modal-card"
        className="relative w-full max-w-2xl bg-[#081220] border border-amber-500/30 rounded-3xl p-6 sm:p-8 text-white shadow-2xl max-h-[90vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-black font-serif text-white">
                Official Brand Identity
              </h2>
              <p className="text-xs text-gray-400">
                BarhiSelect.in vector emblem, color palette and brand typography
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close brand modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Mode Toggle: Dark Luxury vs Light */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-300 font-semibold uppercase tracking-wider">
            Brand Mark Canvas
          </span>
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('dark')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'dark'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Dark Luxury Canvas
            </button>
            <button
              onClick={() => setActiveTab('light')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'light'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Light Background
            </button>
          </div>
        </div>

        {/* Brand Emblem Canvas */}
        <div
          className={`rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center transition-all duration-300 border ${
            activeTab === 'light'
              ? 'bg-white text-gray-900 border-gray-200 shadow-inner'
              : 'bg-[#040a16] text-white border-amber-500/30 shadow-2xl'
          }`}
        >
          <BarhiSelectLogo
            variant="stacked"
            size="2xl"
            theme={activeTab}
            subtitle={activeTab === 'light' ? undefined : 'Official Verified Brand Mark'}
          />
        </div>

        {/* Official Brand Palette */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-sans">
            Brand Color Tokens
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-[#0284C7] border border-white/20 shrink-0" />
              <div>
                <div className="text-[11px] font-bold text-white font-sans">Peacock Sapphire</div>
                <div className="text-[10px] font-mono text-slate-400">#0284C7</div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-[#06B6D4] border border-white/20 shrink-0" />
              <div>
                <div className="text-[11px] font-bold text-white font-sans">Peacock Cyan</div>
                <div className="text-[10px] font-mono text-slate-400">#06B6D4</div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-[#10B981] border border-white/20 shrink-0" />
              <div>
                <div className="text-[11px] font-bold text-white font-sans">Peacock Emerald</div>
                <div className="text-[10px] font-mono text-slate-400">#10B981</div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-[#FBBF24] border border-white/20 shrink-0" />
              <div>
                <div className="text-[11px] font-bold text-white font-sans">Imperial Gold</div>
                <div className="text-[10px] font-mono text-slate-400">#FBBF24</div>
              </div>
            </div>
          </div>
        </div>

        {/* Brand Typography Hierarchy Section */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-sans">
            BarhiSelect Typography Hierarchy
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 font-sans">Editorial Serif Headings</span>
                <span className="text-[10px] text-slate-400 font-mono">Playfair Display</span>
              </div>
              <p className="font-serif text-lg font-bold text-white leading-snug">
                The Gold Standard in Worldwide Selection
              </p>
              <p className="text-[11px] text-slate-400 font-sans">
                High-contrast editorial serif providing classical elegance, weight, and timeless distinction.
              </p>
            </div>

            <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 font-sans">Modern UI & Reading Body</span>
                <span className="text-[10px] text-slate-400 font-mono">Plus Jakarta Sans</span>
              </div>
              <p className="font-sans text-sm font-semibold text-white leading-snug">
                Clear, accessible, and balanced global interface legibility
              </p>
              <p className="text-[11px] text-slate-400 font-sans">
                High x-height geometric sans engineered for crisp reading on mobile and desktop viewports.
              </p>
            </div>

            <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 font-sans">Regal Roman Display</span>
                <span className="text-[10px] text-slate-400 font-mono">Cinzel</span>
              </div>
              <p className="font-serif text-base font-bold text-white tracking-widest uppercase">
                BARHI SELECT VERIFIED
              </p>
              <p className="text-[11px] text-slate-400 font-sans">
                Classical Roman proportion display typeface for official seals, international emblems, and category badges.
              </p>
            </div>

            <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 font-sans">Tabular Numerics & Rates</span>
                <span className="text-[10px] text-slate-400 font-mono">JetBrains Mono</span>
              </div>
              <p className="font-mono text-sm font-bold text-white tracking-wider">
                USD $1,349.00 · ₹112,845 · CODE: BARHI25
              </p>
              <p className="text-[11px] text-slate-400 font-sans">
                Monospaced numerals with zero ambiguity between O/0 and 1/l for exchange rates, prices, and coupon codes.
              </p>
            </div>
          </div>
        </div>

        {/* Barhi Peacock Plume Heritage Section */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 font-sans flex items-center gap-1.5">
              <span>The Barhi Heritage (बर्ही) · Royal Peacock Plume</span>
            </h3>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              Sanskrit Etymology
            </span>
          </div>

          <div className="p-4 bg-gradient-to-r from-[#033036]/60 via-[#062038]/60 to-[#020e1c] border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
            <div className="p-3 rounded-2xl bg-black/40 border border-emerald-500/30 shadow-lg shrink-0">
              <PeacockFeather size="lg" animated />
            </div>
            <div className="space-y-1.5 text-center sm:text-left">
              <h4 className="text-sm font-bold font-serif text-white flex items-center justify-center sm:justify-start gap-1.5">
                <span>The Sovereign Eye of Discernment</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                In classical Sanskrit, <strong className="text-amber-300 font-semibold">Barhi (बर्ही)</strong> is the ancient title for the <strong>Peacock</strong> — renowned for its radiant iridescent plumage and watchful eye. BarhiSelect curates the finest worldwide products through the discerning eye and imperial standard of the royal peacock feather.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs text-amber-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Scalable Vector Graphic (SVG) with Retina Precision</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySvg}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/15 text-white flex items-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Copied SVG</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-gray-400" />
                  <span>Copy SVG</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadSvg}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-teal-500 hover:brightness-110 text-white flex items-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download BarhiSelect SVG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
