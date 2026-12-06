import React from 'react';
import {
  X,
  Sparkles,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Mail,
  HeartHandshake,
  Cpu,
  Leaf,
  ArrowRight,
} from 'lucide-react';
import { BarhiSelectLogo } from './BarhiSelectLogo';

interface AboutUsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenContact?: () => void;
  onOpenPrivacy?: () => void;
  onOpenDisclosure?: () => void;
}

export const AboutUsModal: React.FC<AboutUsModalProps> = ({
  isOpen,
  onClose,
  onOpenContact,
  onOpenPrivacy,
  onOpenDisclosure,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="about-us-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto animate-fade-in font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="about-us-modal-card"
        className="relative w-full max-w-3xl my-6 bg-[#071324] text-white rounded-2xl sm:rounded-3xl shadow-2xl border border-amber-500/40 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-6 py-5 bg-gradient-to-r from-[#06182c] via-[#09223e] to-[#06182c] border-b border-amber-500/25 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <BarhiSelectLogo size="sm" subtitle="About Our Curation" />
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Mission Statement Hero Box */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-amber-500/15 via-white/[0.03] to-teal-500/10 border border-amber-500/30 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono font-bold uppercase tracking-wider border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Core Mission</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white leading-snug">
              Authentic Ayurvedic Products for Global Customers
            </h2>
            <p className="text-sm sm:text-base text-amber-200/90 font-serif italic leading-relaxed">
              &ldquo;Lab-tested comparison of best Ayurveda for global customers in USA, India, UAE, UK, Canada & Australia.&rdquo;
            </p>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans pt-1">
              We empower cross-border wellness seekers to discover authentic, laboratory-certified Ayurvedic botanicals. Every curation features verified dual Amazon affiliate links (Amazon.com for USA & Global, Amazon.in for India), real-time multi-currency comparisons, and zero adulterated or low-grade formulations.
            </p>
          </div>

          {/* Three Key Geographic Focus Areas */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span>Global Ayurvedic Dispatch Footprint</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-400">USA · India · UAE · UK · CA · AU</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* USA */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🇺🇸</span>
                  <div>
                    <h4 className="text-xs font-bold text-white">United States (USA & Global)</h4>
                    <span className="text-[10px] font-mono text-amber-300">Amazon.com &amp; iHerb Global</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Fast global delivery across the US, UK, Canada, Australia and worldwide. Always verify organic and GMP certifications directly on the store listing.
                </p>
              </div>

              {/* UAE */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🇦🇪</span>
                  <div>
                    <h4 className="text-xs font-bold text-white">United Arab Emirates (UAE)</h4>
                    <span className="text-[10px] font-mono text-teal-300">AED (د.إ) Live Index</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Authorized international dispatch across Dubai, Abu Dhabi, and the GCC with certified customs-compliant botanical labeling.
                </p>
              </div>

              {/* India */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🇮🇳</span>
                  <div>
                    <h4 className="text-xs font-bold text-white">India</h4>
                    <span className="text-[10px] font-mono text-emerald-300">Amazon.in Regional Store</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Sourced through official Himalayan and Vedic herbal storefronts with nationwide delivery; confirm batch testing details on the seller page.
                </p>
              </div>
            </div>
          </div>

          {/* Two Curation Categories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                1. Third-Party COA &amp; Purity Guidance
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                We highlight Shilajit resins, herbal churnas, and botanical extracts from brands known for publishing third-party heavy-metal COAs (lead, arsenic, cadmium, mercury)—always verify the latest certificate on the store page.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                2. Authentic Vedic Botanicals Only
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Exclusively 100% Ayurvedic categories: Himalayan Shilajit Resin, Ashwagandha KSM-66, Triphala, Brahmi, Neem, Turmeric Curcumin 95%, Chyawanprash, Shatavari, Moringa, Tulsi, and Giloy.
              </p>
            </div>
          </div>

          {/* 4 Guarantees */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono block">
              The BarhiSelect Guarantee
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Zero price markups · Retailer pays referral fees</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Direct official store checkouts (Amazon, Noon, Upakarma)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Zero personal data storage · Affiliate cookies only</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Authentic manufacturer warranties honored globally</span>
              </div>
            </div>
          </div>

          {/* Contact & Transparency Navigation Bar */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Mail className="w-4 h-4 text-teal-400" />
              <span>Questions? Write to our editorial desk:</span>
              <a
                href="mailto:tejasbhedre.2005@gmail.com"
                className="font-mono text-amber-300 hover:text-amber-200 underline"
              >
                tejasbhedre.2005@gmail.com
              </a>
            </div>

            <div className="flex items-center gap-2">
              {onOpenContact && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenContact();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold cursor-pointer transition-colors"
                >
                  Contact Desk
                </button>
              )}
              {onOpenDisclosure && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenDisclosure();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold cursor-pointer transition-colors"
                >
                  Affiliate Disclosure
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
