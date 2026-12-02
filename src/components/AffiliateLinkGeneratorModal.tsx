import React, { useState } from 'react';
import { Link, Copy, Check, Calculator, Sparkles, X, ExternalLink, Sliders, DollarSign, TrendingUp } from 'lucide-react';
import { Product, CurrencyCode } from '../types';
import { playPopSound } from '../utils/audio';
import { formatCurrencyPrice } from '../utils/currency';

interface AffiliateLinkGeneratorModalProps {
  products: Product[];
  isOpen: boolean;
  onClose: () => void;
  currency?: CurrencyCode;
}

export const AffiliateLinkGeneratorModal: React.FC<AffiliateLinkGeneratorModalProps> = ({
  products,
  isOpen,
  onClose,
  currency = 'USD',
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [subId, setSubId] = useState<string>('social_promo');
  const [campaign, setCampaign] = useState<string>('barhi_curations');
  const [copied, setCopied] = useState<boolean>(false);

  // Commission Calculator State
  const [monthlyTraffic, setMonthlyTraffic] = useState<number>(10000);
  const [conversionRate, setConversionRate] = useState<number>(3.5);

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];

  // Generated parameterized affiliate link
  const generateLink = () => {
    if (!selectedProduct) return '';
    try {
      const url = new URL(selectedProduct.affiliateUrl);
      if (subId.trim()) url.searchParams.set('subid', subId.trim());
      if (campaign.trim()) url.searchParams.set('utm_campaign', campaign.trim());
      url.searchParams.set('utm_source', 'barhiselect');
      url.searchParams.set('utm_medium', 'global_partner');
      return url.toString();
    } catch {
      return `${selectedProduct.affiliateUrl}&subid=${encodeURIComponent(subId)}&utm_source=barhiselect`;
    }
  };

  const currentGeneratedLink = generateLink();

  const handleCopy = () => {
    navigator.clipboard.writeText(currentGeneratedLink);
    setCopied(true);
    playPopSound();
    setTimeout(() => setCopied(false), 2000);
  };

  // Earnings calculations
  const productPrice = selectedProduct?.price || 100;
  const commissionRate = (selectedProduct?.estimatedCommissionPercent || 3.5) / 100;
  const commissionPerSale = productPrice * commissionRate;
  const estimatedMonthlySales = Math.round(monthlyTraffic * (conversionRate / 100));
  const estimatedMonthlyEarnings = estimatedMonthlySales * commissionPerSale;
  const estimatedAnnualEarnings = estimatedMonthlyEarnings * 12;

  return (
    <div
      id="link-generator-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="link-generator-modal-card"
        className="relative w-full max-w-2xl my-6 bg-[#071324] text-white rounded-[32px] shadow-2xl border border-amber-500/30 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-white/5 border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Link className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white uppercase tracking-wider font-sans">
                BarhiSelect.in Partner Toolkit & Link Builder
              </h3>
              <p className="text-[11px] text-gray-400 font-sans">
                Generate tracking tags with UTM attribution & projected commission calculator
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

        {/* Modal Content */}
        <div className="overflow-y-auto p-6 space-y-6 text-xs font-sans">
          {/* Product Selector */}
          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Select Product Deal
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-[#050912] border border-white/15 rounded-xl px-3.5 py-2.5 text-white font-medium focus:border-amber-500 focus:outline-none cursor-pointer"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#050912]">
                  {p.title} ({p.originFlag} {p.merchantName} - {formatCurrencyPrice(p.price, currency)})
                </option>
              ))}
            </select>
          </div>

          {/* Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                SubID / Channel Identifier
              </label>
              <input
                type="text"
                value={subId}
                onChange={(e) => setSubId(e.target.value)}
                placeholder="e.g. youtube_description, newsletter"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                UTM Campaign Name
              </label>
              <input
                type="text"
                value={campaign}
                onChange={(e) => setCampaign(e.target.value)}
                placeholder="e.g. summer_tech_deals"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Generated Link Display */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-2">
            <span className="font-bold uppercase tracking-wider text-amber-400 block text-[11px]">
              Ready-to-Deploy Global Tracking Link
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={currentGeneratedLink}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 font-mono text-[11px] text-amber-300 truncate select-all"
              />
              <button
                onClick={handleCopy}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-teal-500 hover:brightness-110 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 uppercase tracking-wider"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Projected Revenue Calculator */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5 text-xs">
                <Calculator className="w-4 h-4" />
                <span>Yield Estimator for {selectedProduct?.title.slice(0, 30)}...</span>
              </span>
              <span className="text-slate-400 text-[11px] font-mono">
                {selectedProduct?.estimatedCommissionPercent}% Commission Tier
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Monthly Click Traffic:</span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {monthlyTraffic.toLocaleString()} clicks
                  </span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="100000"
                  step="500"
                  value={monthlyTraffic}
                  onChange={(e) => setMonthlyTraffic(parseInt(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Store Conversion Rate:</span>
                  <span className="font-mono font-bold text-white tabular-nums">{conversionRate}%</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="10.0"
                  step="0.5"
                  value={conversionRate}
                  onChange={(e) => setConversionRate(parseFloat(e.target.value))}
                  className="w-full accent-teal-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
              <div className="p-3 bg-black/30 rounded-xl border border-white/5">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Est. Monthly Earnings</div>
                <div className="font-mono text-xl font-bold text-amber-300 tabular-nums mt-0.5">
                  {formatCurrencyPrice(estimatedMonthlyEarnings, currency)}
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  ~{estimatedMonthlySales.toLocaleString()} sales
                </div>
              </div>

              <div className="p-3 bg-black/30 rounded-xl border border-white/5">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Est. Annualized Yield</div>
                <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums mt-0.5">
                  {formatCurrencyPrice(estimatedAnnualEarnings, currency)}
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  Passive brand equity
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
