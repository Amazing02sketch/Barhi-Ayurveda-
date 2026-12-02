import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Lock,
  Cookie,
  ExternalLink,
  CheckCircle2,
  FileText,
  Mail,
  Scale,
  Copy,
  Check,
} from 'lucide-react';
import { playPopSound } from '../utils/audio';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenContact?: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
  onOpenContact,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'cookies' | 'amazon' | 'rights'>('overview');
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyPolicy = () => {
    playPopSound();
    const text = `BarhiSelect.in Privacy Policy (Updated October 2026)\n\nCore Privacy Policy: We use affiliate cookies, we don't store personal data.\n\nAffiliate Disclosure: As an Amazon Associate, Amazon.ae Associate, Noon Affiliate and Upakarma Associate we earn from qualifying purchases. Traditional Ayurvedic use only, not medical advice.\n\nDirect Contact: tejasbhedre.2005@gmail.com`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div
      id="privacy-policy-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto animate-fade-in font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="privacy-policy-modal-card"
        className="relative w-full max-w-4xl my-4 sm:my-6 bg-[#071324] text-white rounded-2xl sm:rounded-3xl shadow-2xl border border-amber-500/40 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-5 sm:px-7 py-4.5 bg-gradient-to-r from-[#06182c] via-[#09223e] to-[#06182c] border-b border-amber-500/25 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold font-display text-white tracking-tight">
                  Privacy Policy & Data Protection
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider font-semibold">
                  GDPR & CCPA Compliant
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden xs:block">
                Effective Date: October 4, 2026 · Last Audited: Q4 2026
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyPolicy}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              title="Copy Summary"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
              <span className="hidden sm:inline">{isCopied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="px-5 sm:px-7 py-2.5 bg-black/40 border-b border-white/10 flex items-center gap-2 overflow-x-auto text-xs shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>1. Policy Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('amazon')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'amazon'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>2. Amazon & Affiliate Disclosure</span>
          </button>
          <button
            onClick={() => setActiveTab('cookies')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'cookies'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Cookie className="w-3.5 h-3.5" />
            <span>3. Cookies & Storage</span>
          </button>
          <button
            onClick={() => setActiveTab('rights')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'rights'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>4. User Rights & Contact</span>
          </button>
        </div>

        {/* Scrollable Policy Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-black/40 to-teal-500/15 border-2 border-amber-500/40 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 font-mono">
                  <Lock className="w-4 h-4 text-amber-400" />
                  Core Privacy Architecture
                </span>
                <blockquote className="text-base sm:text-lg font-serif font-bold text-white italic">
                  &ldquo;We use affiliate cookies, we don't store personal data.&rdquo;
                </blockquote>
                <p className="text-slate-200 text-xs sm:text-sm pt-1">
                  BarhiSelect.in operates on an analytics-free, privacy-first model. We do not require account registration, collect personal identifying records, or conduct behavioral tracking. Affiliate cookies are strictly used by retailers upon outbound click to recognize qualifying purchases.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400" />
                  What Information We Process
                </h3>
                <p>
                  When you access BarhiSelect.in, our platform collects minimal, non-identifying operational information:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-300">
                  <li><strong>Client-Side Preferences:</strong> Selected currency (e.g., USD, INR, EUR) and regional filter (e.g., Worldwide, India, North America) stored locally on your device via HTML5 LocalStorage.</li>
                  <li><strong>Wishlist & Comparisons:</strong> Selected comparison items and saved deal IDs, stored solely in your personal browser storage with zero cloud telemetry.</li>
                  <li><strong>Technical Server Logs:</strong> Standard web server requests (IP address, browser user-agent, requested URL) collected temporarily for security audit, DDoS mitigation, and system health.</li>
                </ul>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/10">
                <h3 className="text-sm sm:text-base font-bold text-white">Zero Third-Party Telemetry</h3>
                <p>
                  Unlike typical commercial deal aggregators, BarhiSelect does not install intrusive third-party session replay software, social tracking pixels (such as Meta Pixel or TikTok tracking), or invasive data brokers.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: AMAZON & AFFILIATE DISCLOSURE */}
          {activeTab === 'amazon' && (
            <div className="space-y-4">
              {/* Mandatory Amazon Statutory Statement */}
              <div className="p-4.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-black/40 to-amber-500/15 border-2 border-amber-500/40 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
                  <h4 className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                    Mandatory Amazon Associate Disclosure
                  </h4>
                </div>
                <blockquote className="p-3 bg-black/60 rounded-xl border border-amber-500/30 text-white font-serif font-bold text-sm sm:text-base italic">
                  &ldquo;As an Amazon Associate I earn from qualifying purchases.&rdquo;
                </blockquote>
                <p className="text-slate-300 text-xs">
                  This statutory statement is displayed in compliance with the Amazon Services LLC Associates Program Operating Agreement.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm sm:text-base font-bold text-white">How Affiliate Links Work</h3>
                <p>
                  BarhiSelect.in is an independent curation engine supported through commercial partnerships. When you click outbound merchant buttons (such as &ldquo;Get Deal at Amazon Global&rdquo; or &ldquo;Buy at Best Buy&rdquo;), your browser is directed to the official retailer website using a partner attribution link.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1">
                    <span className="text-[11px] font-bold text-emerald-400 block font-mono">Zero Extra Cost to You</span>
                    <p className="text-xs text-slate-300">
                      You always pay the merchant&apos;s standard listed price or lower discounted coupon rate. Affiliate commissions are paid entirely out of retailer advertising budgets.
                    </p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1">
                    <span className="text-[11px] font-bold text-teal-400 block font-mono">Editorial Independence</span>
                    <p className="text-xs text-slate-300">
                      Product selections, technical matrix comparisons, and honest pros/cons assessments are curated based on build quality and verification, not commission rates.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/10">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Pricing & Availability Notice</h4>
                <p className="text-xs text-slate-400">
                  Product prices, promo codes, and merchant inventory availability are accurate as of the date/time indexed and are subject to dynamic real-time changes by third-party retailers. Any price displayed on the merchant&apos;s checkout page at the time of purchase will apply to the purchase of this product.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: COOKIES & LOCAL STORAGE */}
          {activeTab === 'cookies' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <Cookie className="w-4 h-4 text-amber-400" />
                  Cookies & Browser Storage Technologies
                </h3>
                <p>
                  We believe in minimal storage footprint. Here is an exact inventory of what is saved on your device:
                </p>
              </div>

              <div className="border border-white/10 rounded-2xl overflow-hidden divide-y divide-white/10 bg-black/30">
                <div className="grid grid-cols-12 bg-white/5 p-3 font-mono font-bold text-[11px] text-amber-400 uppercase tracking-wider">
                  <div className="col-span-4">Storage Key</div>
                  <div className="col-span-4">Purpose</div>
                  <div className="col-span-4">Retention</div>
                </div>
                <div className="grid grid-cols-12 p-3 text-xs">
                  <div className="col-span-4 font-mono text-emerald-400">barhiselect_currency_v1</div>
                  <div className="col-span-4 text-slate-300">Remembers active currency (USD, INR, EUR, etc.)</div>
                  <div className="col-span-4 text-slate-400 font-mono">Persistent until cleared</div>
                </div>
                <div className="grid grid-cols-12 p-3 text-xs bg-white/[0.01]">
                  <div className="col-span-4 font-mono text-emerald-400">barhiselect_wishlist_v1</div>
                  <div className="col-span-4 text-slate-300">Stores IDs of bookmarked wishlist products</div>
                  <div className="col-span-4 text-slate-400 font-mono">Persistent until cleared</div>
                </div>
                <div className="grid grid-cols-12 p-3 text-xs">
                  <div className="col-span-4 font-mono text-emerald-400">Retailer Affiliate Cookies</div>
                  <div className="col-span-4 text-slate-300">Set by destination merchants (Amazon, etc.) upon click</div>
                  <div className="col-span-4 text-slate-400 font-mono">24h to 30 days (by merchant)</div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-slate-200">How to Clear or Disable Cookies</h4>
                <p className="text-xs text-slate-400">
                  You can clear your local storage and browser cookies at any time via your browser settings (&ldquo;Clear Browsing Data&rdquo;). Disabling storage will reset your preferred currency to USD on each visit but will not restrict browsing.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: RIGHTS & CONTACT */}
          {activeTab === 'rights' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <Scale className="w-4 h-4 text-amber-400" />
                  Your Legal Rights (GDPR / CCPA / DPDP)
                </h3>
                <p>
                  Regardless of your country of residence, BarhiSelect grants you comprehensive global data sovereignty rights:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1">
                    <span className="text-xs font-bold text-white block">Right to Know & Access</span>
                    <p className="text-xs text-slate-400">You may verify what data, if any, our systems have stored about your interaction.</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1">
                    <span className="text-xs font-bold text-white block">Right to Erase / Forget</span>
                    <p className="text-xs text-slate-400">Clear all local storage entries with 1 click or request purging of operational security logs.</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1">
                    <span className="text-xs font-bold text-white block">Do Not Sell My Info</span>
                    <p className="text-xs text-slate-400">We categorically do not sell, rent, or trade user data to third parties.</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1">
                    <span className="text-xs font-bold text-white block">Non-Discrimination</span>
                    <p className="text-xs text-slate-400">All users enjoy full access to our curated tools regardless of cookie preferences.</p>
                  </div>
                </div>
              </div>

              {/* Data Inquiries Box */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  Privacy Inquiries & Data Protection Officer
                </span>
                <p className="text-xs text-slate-300">
                  For any privacy inquiries, GDPR rights exercise, or affiliate disclosure clarifications, reach our privacy team:
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="mailto:tejasbhedre.2005@gmail.com"
                    className="font-mono text-xs text-amber-300 hover:underline bg-black/40 px-3 py-1.5 rounded-lg border border-amber-500/30"
                  >
                    tejasbhedre.2005@gmail.com
                  </a>
                  {onOpenContact && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenContact();
                      }}
                      className="text-xs text-teal-400 hover:text-teal-300 font-bold underline cursor-pointer"
                    >
                      Open Contact Desk →
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-black/50 border-t border-white/10 flex items-center justify-between flex-wrap gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>TLS 1.3 Certified HTTPS Encryption Active</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-bold transition-all shadow-md cursor-pointer"
          >
            I Understand & Agree
          </button>
        </div>
      </div>
    </div>
  );
};
