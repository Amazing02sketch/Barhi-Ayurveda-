import React from 'react';
import { X, Globe, ShieldCheck, Zap, Plane, CheckCircle2, DollarSign, Award } from 'lucide-react';
import { CURRENCIES } from '../utils/currency';
import { CurrencyCode } from '../types';

interface GlobalStandardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCurrency: CurrencyCode;
  onSelectCurrency: (code: CurrencyCode) => void;
}

export const GlobalStandardsModal: React.FC<GlobalStandardsModalProps> = ({
  isOpen,
  onClose,
  activeCurrency,
  onSelectCurrency,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="global-standards-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="global-standards-modal-card"
        className="relative w-full max-w-3xl bg-[#081220] border border-amber-500/30 rounded-3xl p-6 sm:p-8 text-white shadow-2xl max-h-[90vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Globe className="w-5 h-5 text-amber-400" />
            </span>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
                Global Commerce Standards
              </h2>
              <p className="text-xs text-slate-400 font-sans">
                BarhiSelect.in International Buyer Protection, Duty Clarity & Currency Engine
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Pillars of Ayurvedic Global Trust */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-sans font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>100% Authentic Vedic Sourcing</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Every botanical featured on BarhiSelect.in links strictly to authorized brand flagships (Upakarma, Organic India, Banyan Botanicals, Dabur, Kerala Ayurveda). We prohibit unverified third-party resellers and non-authentic formulations.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-teal-400 font-sans font-bold text-xs uppercase tracking-wider">
              <Award className="w-4 h-4" />
              <span>ICP-MS Heavy Metal Screening</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Every batch of Shilajit resin, herbal churna, and botanical extract is audited for lead, arsenic, cadmium, and mercury levels, adhering to stringent USP limits and California Proposition 65 thresholds.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-sky-400 font-sans font-bold text-xs uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>Standardized Active Bio-Actives</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              All botanicals require verified active constituent concentrations: 75%+ fulvic acid in Shilajit, 5%+ withanolides in Ashwagandha, and 95% curcuminoids with black pepper BioPerine.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-sans font-bold text-xs uppercase tracking-wider">
              <Globe className="w-4 h-4" />
              <span>Global Dual-Store Fulfillment</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Cross-border shoppers can choose between Amazon.com (USA & Global with tag barhiselectus-20) and Amazon.in (India with tag barhiselect0a-21) for rapid local delivery without customs delays.
            </p>
          </div>
        </div>

        {/* Live Currency Selector & Exchange Matrix */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 font-sans flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span>Supported Global Currencies & Active Rates (vs. 1.00 USD)</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Live Global Rates</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-2 pt-1 font-sans">
            {Object.values(CURRENCIES).map((c) => {
              const isSelected = activeCurrency === c.code;
              return (
                <button
                  key={c.code}
                  onClick={() => onSelectCurrency(c.code)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-500/50 text-white shadow-md'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{c.flag}</span>
                    <div>
                      <div className="font-bold text-xs leading-none">{c.code}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{c.name}</div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs font-semibold tabular-nums">
                    {c.symbol}
                    {c.rate.toFixed(c.fractionDigits === 0 ? 0 : 2)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Note */}
        <div className="pt-2 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between font-sans">
          <span>BarhiSelect.in · Registered International Deal Verification Registry</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Acknowledge & Return
          </button>
        </div>
      </div>
    </div>
  );
};
