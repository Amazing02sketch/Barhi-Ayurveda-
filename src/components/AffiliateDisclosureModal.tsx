import React, { useState } from 'react';
import {
  X,
  FileText,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Leaf,
  ShoppingBag,
  Sparkles,
  AlertCircle,
  Mail,
} from 'lucide-react';
import { playPopSound } from '../utils/audio';

interface AffiliateDisclosureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPrivacy?: () => void;
  onOpenContact?: () => void;
}

export const AffiliateDisclosureModal: React.FC<AffiliateDisclosureModalProps> = ({
  isOpen,
  onClose,
  onOpenPrivacy,
  onOpenContact,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const disclosureText =
    'As an Amazon Associate, Amazon.ae Associate, Noon Affiliate and Upakarma Associate we earn from qualifying purchases. Traditional Ayurvedic use only, not medical advice.';

  const handleCopy = () => {
    navigator.clipboard.writeText(disclosureText);
    setCopied(true);
    playPopSound();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="affiliate-disclosure-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto animate-fade-in font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="affiliate-disclosure-modal-card"
        className="relative w-full max-w-3xl my-6 bg-[#071324] text-white rounded-2xl sm:rounded-3xl shadow-2xl border border-amber-500/40 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-6 py-5 bg-gradient-to-r from-[#06182c] via-[#09223e] to-[#06182c] border-b border-amber-500/25 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-display text-white tracking-tight">
                Official Affiliate & Wellness Disclosure
              </h2>
              <p className="text-xs text-slate-400">
                Statutory Transparency · Amazon, Amazon.ae, Noon & Upakarma Partner Notice
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Statutory Primary Disclosure Callout Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-amber-500/20 via-black/60 to-amber-500/10 border-2 border-amber-400/60 shadow-xl space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Mandatory Statutory Statement
              </span>
              <button
                onClick={handleCopy}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-white font-mono text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-400" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>
            </div>

            <blockquote className="p-4 rounded-xl bg-black/80 border border-amber-500/40 text-sm sm:text-base text-amber-100 font-serif font-bold italic leading-relaxed">
              &ldquo;As an Amazon Associate, Amazon.ae Associate, Noon Affiliate and Upakarma Associate we earn from qualifying purchases. Traditional Ayurvedic use only, not medical advice.&rdquo;
            </blockquote>
          </div>

          {/* 4 Partner Networks Breakdown */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              <span>Authorized Merchant Partner Networks</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Amazon US / Global */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Amazon Associates (Global / USA)</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                    amazon.com / global
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Participant in the Amazon Services LLC Associates Program. We link directly to official Amazon storefronts and earn qualifying referral fees at zero markup to buyers.
                </p>
              </div>

              {/* Amazon.ae UAE */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Amazon.ae Associates (UAE / Middle East)</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/25">
                    amazon.ae
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Direct regional Amazon UAE affiliate partner catering to Dubai, Abu Dhabi, and Gulf buyers with localized AED pricing and domestic UAE express fulfillment.
                </p>
              </div>

              {/* Noon Affiliate */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Noon Affiliate Program (UAE & Gulf)</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-yellow-500/15 text-yellow-300 border border-yellow-500/25">
                    noon.com
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Official affiliate publisher for Noon marketplace across the United Arab Emirates and Saudi Arabia, featuring verified consumer tech and regional home appliances.
                </p>
              </div>

              {/* Upakarma Ayurveda */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Upakarma Ayurveda Associate (India)</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                    upakarma.com
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Authorized affiliate for Upakarma Ayurveda, offering certified pure Himalayan Shilajit, natural Ashwagandha, and classical wellness formulations.
                </p>
              </div>
            </div>
          </div>

          {/* Dedicated Wellness Medical Disclaimer Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
            <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider font-mono">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>Ayurvedic Wellness & Health Disclaimer</span>
            </div>
            <p className="text-xs sm:text-[12.5px] text-slate-200 leading-relaxed">
              <strong className="text-white">Traditional Ayurvedic use only, not medical advice.</strong> Products listed on BarhiSelect (including Shilajit resins, herbal elixirs, and dietary supplements) are intended for general nutritional and traditional lifestyle use. These statements have not been evaluated by the FDA, AYUSH, or any international food and drug regulatory authority. These products are not intended to diagnose, treat, cure, or prevent any illness or disease. Always consult your doctor or an authorized healthcare practitioner before starting any herbal regimen, especially if you are pregnant, nursing, taking medication, or have a medical condition.
            </p>
          </div>

          {/* Zero Cost Commitment */}
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2 text-xs text-slate-300">
            <span className="text-[11px] font-bold uppercase tracking-wider font-mono text-teal-400 block">
              Zero Surcharge Guarantee
            </span>
            <p className="leading-relaxed">
              Clicking our affiliate links will <strong className="text-white">never increase the price you pay</strong>. Affiliate commissions are paid entirely by merchant partner marketing budgets. In fact, through our tested regional promo codes, buyers often save additional money at checkout.
            </p>
          </div>

          {/* Footer Navigation */}
          <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span>Questions? Contact us:</span>
              <a href="mailto:tejasbhedre.2005@gmail.com" className="font-mono text-amber-300 hover:underline">
                tejasbhedre.2005@gmail.com
              </a>
            </div>

            <div className="flex items-center gap-2">
              {onOpenPrivacy && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenPrivacy();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold cursor-pointer transition-colors"
                >
                  Privacy Policy
                </button>
              )}
              {onOpenContact && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenContact();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold cursor-pointer transition-colors"
                >
                  Contact Desk
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
