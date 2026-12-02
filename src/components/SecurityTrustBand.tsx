import React from 'react';
import { ShieldCheck, Lock, CheckCircle2, Globe, Truck, Sparkles, ArrowUpRight } from 'lucide-react';

interface SecurityTrustBandProps {
  onOpenSecurityModal?: () => void;
  onOpenGlobalStandardsModal?: () => void;
}

export const SecurityTrustBand: React.FC<SecurityTrustBandProps> = ({
  onOpenSecurityModal,
  onOpenGlobalStandardsModal,
}) => {
  const trustPillars = [
    {
      id: 'ssl',
      title: 'SSL Secure',
      subtitle: '256-Bit Bank-Grade Encryption',
      tag: 'TLS 1.3 Certified',
      tagColor: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
      iconBg: 'from-emerald-500/20 via-teal-500/15 to-transparent border-emerald-500/35 text-emerald-400',
      glow: 'group-hover:shadow-[0_0_20px_rgba(16,185,129,0.25)]',
      renderIcon: () => (
        <div className="relative">
          <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" />
          <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white absolute -bottom-0.5 -right-0.5 drop-shadow-md" />
        </div>
      ),
      action: onOpenSecurityModal,
    },
    {
      id: 'retailers',
      title: 'Verified Retailers',
      subtitle: '100% Authorized Brand Stores',
      tag: 'Zero Counterfeits',
      tagColor: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
      iconBg: 'from-amber-500/20 via-yellow-500/15 to-transparent border-amber-500/35 text-amber-400',
      glow: 'group-hover:shadow-[0_0_20px_rgba(245,158,11,0.25)]',
      renderIcon: () => (
        <div className="relative">
          <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" />
          <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-200 absolute -top-1 -right-1" />
        </div>
      ),
      action: onOpenGlobalStandardsModal,
    },
    {
      id: 'protection',
      title: 'Buyer Protection',
      subtitle: 'Guaranteed Purchases & Safe Links',
      tag: '100% Covered',
      tagColor: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
      iconBg: 'from-sky-500/20 via-cyan-500/15 to-transparent border-sky-500/35 text-sky-400',
      glow: 'group-hover:shadow-[0_0_20px_rgba(14,165,233,0.25)]',
      renderIcon: () => (
        <div className="relative">
          <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-sky-400" />
          <span className="w-2 h-2 rounded-full bg-cyan-300 absolute top-0.5 right-0.5 animate-ping opacity-75" />
        </div>
      ),
      action: onOpenSecurityModal,
    },
    {
      id: 'shipping',
      title: 'Fast Worldwide Shipping',
      subtitle: 'Pre-Cleared Customs & Express Air',
      tag: '180+ Countries',
      tagColor: 'text-teal-300 bg-teal-500/15 border-teal-500/30',
      iconBg: 'from-teal-500/20 via-emerald-500/15 to-transparent border-teal-500/35 text-teal-400',
      glow: 'group-hover:shadow-[0_0_20px_rgba(20,184,166,0.25)]',
      renderIcon: () => (
        <div className="relative">
          <Truck className="w-5 h-5 sm:w-6 sm:h-6 text-teal-400" />
          <Globe className="w-3 h-3 text-cyan-200 absolute -top-1 -right-1 opacity-80" />
        </div>
      ),
      action: onOpenGlobalStandardsModal,
    },
  ];

  return (
    <section
      aria-label="Security and Trust Guarantee"
      className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#06101e]/90 via-[#091a2e]/85 to-[#050c18]/90 backdrop-blur-xl border border-white/10 p-3.5 sm:p-5 shadow-xl overflow-hidden transition-all duration-300"
    >
      {/* Top Iridescent Peacock Shimmer Line */}
      <div className="h-[1px] bg-gradient-to-r from-transparent via-cyan-500/40 via-emerald-500/40 to-transparent w-full absolute top-0 left-0" />

      {/* Grid of Trust Badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 relative z-10">
        {trustPillars.map((pillar) => (
          <div
            key={pillar.id}
            onClick={pillar.action}
            className={`group relative flex items-start gap-2.5 sm:gap-3.5 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-white/20 transition-all duration-300 cursor-pointer ${pillar.glow}`}
            title={`Click to view ${pillar.title} verification protocol`}
          >
            {/* High-Quality Icon Container */}
            <div
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl shrink-0 flex items-center justify-center bg-gradient-to-br ${pillar.iconBg} border shadow-inner transition-transform duration-300 group-hover:scale-105`}
            >
              {pillar.renderIcon()}
            </div>

            {/* Content & Microcopy */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
                <h3 className="text-xs sm:text-sm font-bold text-white font-display tracking-tight leading-tight group-hover:text-amber-300 transition-colors">
                  {pillar.title}
                </h3>
                <ArrowUpRight className="w-3 h-3 text-slate-500 group-hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-all -ml-0.5" />
              </div>

              <p className="text-[10px] sm:text-[11.5px] text-slate-400 font-sans leading-tight mt-0.5 line-clamp-2 group-hover:text-slate-300 transition-colors">
                {pillar.subtitle}
              </p>

              <div className="mt-1.5 flex items-center">
                <span
                  className={`text-[8px] sm:text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-md border tracking-wide uppercase ${pillar.tagColor}`}
                >
                  {pillar.tag}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
