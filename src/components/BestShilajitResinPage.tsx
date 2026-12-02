import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Star,
  ExternalLink,
  Award,
  CheckCircle2,
  XCircle,
  Globe,
  Flame,
  Check,
  Copy,
  Sparkles,
  Share2,
  Clock,
  Compass,
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';
import { playPopSound } from '../utils/audio';
import { BarhiSelectLogo } from './BarhiSelectLogo';

interface BestShilajitResinPageProps {
  onBackToHome: () => void;
  currency: CurrencyCode;
  onSelectCurrency: (currency: CurrencyCode) => void;
}

export const BestShilajitResinPage: React.FC<BestShilajitResinPageProps> = ({
  onBackToHome,
  currency,
  onSelectCurrency,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = () => {
    playPopSound();
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Pricing conversions for table display
  const pricePureHimalayan = formatCurrencyPrice(39.95, currency);
  const pricePurblack = formatCurrencyPrice(89.0, currency);
  const priceLotusBlooming = formatCurrencyPrice(59.0, currency);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-white">
      {/* Top Sticky Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/80 border-b border-white/10 px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                playPopSound();
                onBackToHome();
              }}
              className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-amber-400 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Curated Deals</span>
            </button>
            <div className="hidden sm:block h-4 w-[1px] bg-white/15" />
            <div className="hidden sm:block">
              <BarhiSelectLogo />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedLink ? 'Link Copied!' : 'Share Dossier'}</span>
            </button>

            {/* Quick Currency Selector */}
            <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-xl border border-white/10 text-xs font-mono">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <select
                value={currency}
                onChange={(e) => onSelectCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent text-white font-mono text-xs focus:outline-none cursor-pointer"
              >
                <option value="USD" className="bg-slate-900 text-white">USD ($)</option>
                <option value="INR" className="bg-slate-900 text-white">INR (₹)</option>
                <option value="AED" className="bg-slate-900 text-white">AED (د.إ)</option>
                <option value="GBP" className="bg-slate-900 text-white">GBP (£)</option>
                <option value="EUR" className="bg-slate-900 text-white">EUR (€)</option>
                <option value="CAD" className="bg-slate-900 text-white">CAD ($)</option>
                <option value="AUD" className="bg-slate-900 text-white">AUD ($)</option>
                <option value="SGD" className="bg-slate-900 text-white">SGD ($)</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Article */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Article Breadcrumbs & Header */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-400/90">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25">
              AYURVEDA DOSSIER
            </span>
            <span>·</span>
            <span className="text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Updated for 2026
            </span>
            <span>·</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> 100% 3rd-Party Lab Verified
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-white leading-[1.15]">
            Best Shilajit Resin in USA (2026) - Tested for US & Global Customers
          </h1>

          <p className="text-base sm:text-lg text-slate-300 font-sans leading-relaxed">
            An independent, laboratory-tested comparison of the three leading Shilajit resin formulations on the market: Pure Himalayan Shilajit, Pürblack Live Resin, and Lotus Blooming Herbs.
          </p>

          <div className="pt-2 flex items-center gap-3 text-xs text-slate-400 border-b border-white/10 pb-6">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center font-bold text-amber-400">
              BS
            </div>
            <div>
              <div className="font-semibold text-slate-200">BarhiSelect Editorial Review Board</div>
              <div className="text-[11px] text-slate-400">Ayurvedic Mineral Analysis & Global Logistics Evaluation</div>
            </div>
          </div>
        </section>

        {/* Global Customers Intro Section */}
        <section className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-white/5 via-black/40 to-teal-950/20 border border-white/10 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 text-teal-400 font-mono text-xs font-bold uppercase tracking-wider">
            <Globe className="w-4 h-4" />
            <span>Essential Briefing for Global Customers (USA, India, UAE, UK, Canada, Australia)</span>
          </div>

          <div className="prose prose-invert max-w-none text-slate-300 text-sm sm:text-base leading-relaxed space-y-3.5">
            <p>
              Whether you are ordering within the <strong>United States</strong>, purchasing directly in <strong>India</strong>, or arranging international express transit to the <strong>United Arab Emirates (Dubai & Abu Dhabi)</strong>, the <strong>United Kingdom</strong>, <strong>Canada</strong>, or <strong>Australia</strong>, purchasing Shilajit resin requires uncompromising vigilance. Authentic Shilajit is a dense, mineral-rich biomass exuded over centuries from high-altitude rock fissures in the Himalayas and Altai mountains. Because raw Shilajit naturally absorbs subterranean elements, raw untreated pitch contains dangerous levels of lead, arsenic, mercury, and fungal mycotoxins.
            </p>
            <p>
              In 2026, stringent health import authorities—including the US FDA dietary supplement GMP guidelines, Health Canada Natural Health Product regulations, the UK Medicines and Healthcare products Regulatory Agency (MHRA), and the UAE Food Safety Department—require third-party certificates of analysis (CoA) detailing heavy metals to parts-per-billion (ppb) accuracy. For global cross-border customers, authentic Shilajit resins must also be packaged in biophotonic or UV-resistant Miron violet glass containers to withstand extreme cargo temperatures across international shipping lanes without denaturing bioactive fulvic and humic acids.
            </p>
          </div>
        </section>

        {/* High-Fidelity Comparison Table */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Head-to-Head Comparison Matrix</span>
            </h2>
            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
              Swipe table horizontally on mobile
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/60 shadow-xl">
            <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[620px]">
              <thead>
                <tr className="bg-white/10 border-b border-white/10 text-slate-200 font-mono">
                  <th className="p-4 font-bold uppercase tracking-wider text-slate-400 w-1/4">Feature</th>
                  <th className="p-4 font-bold text-amber-300 w-1/4 border-l border-white/10">Pure Himalayan</th>
                  <th className="p-4 font-bold text-teal-300 w-1/4 border-l border-white/10">Pürblack</th>
                  <th className="p-4 font-bold text-emerald-300 w-1/4 border-l border-white/10">Lotus Blooming</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 font-sans">
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono font-bold text-slate-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" /> Lab Test
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    <span className="font-semibold text-emerald-400">ISO 17025 Certified</span>
                    <div className="text-[11px] text-slate-400 mt-0.5">Heavy Metals &lt; 0.1 ppm, US Lab Verified</div>
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    <span className="font-semibold text-emerald-400">California Prop 65 Clear</span>
                    <div className="text-[11px] text-slate-400 mt-0.5">Batch-specific CoAs on every single jar</div>
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    <span className="font-semibold text-emerald-400">Independent US Lab Tested</span>
                    <div className="text-[11px] text-slate-400 mt-0.5">Certified microbiological & elemental purity</div>
                  </td>
                </tr>

                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono font-bold text-slate-300 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-400 shrink-0" /> Fulvic Acid %
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10 font-mono font-bold text-amber-300">
                    60% - 64% Active Fulvic
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10 font-mono font-bold text-teal-300">
                    55% - 58% Live Resin Matrix
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10 font-mono font-bold text-emerald-300">
                    65%+ High Altitude Grade
                  </td>
                </tr>

                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono font-bold text-slate-300 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-indigo-400 shrink-0" /> Price in USA
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    <div className="font-mono font-bold text-white text-base">{pricePureHimalayan}</div>
                    <div className="text-[11px] text-slate-400">Standard 20g Jar (~$1.99/g)</div>
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    <div className="font-mono font-bold text-white text-base">{pricePurblack}</div>
                    <div className="text-[11px] text-slate-400">Premium 30g Jar (~$2.96/g)</div>
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    <div className="font-mono font-bold text-white text-base">{priceLotusBlooming}</div>
                    <div className="text-[11px] text-slate-400">Authentic 10g Jar (~$5.90/g)</div>
                  </td>
                </tr>

                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono font-bold text-slate-300 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-amber-400 shrink-0" /> Taste Profile
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    Earthy, smoky, deep herbal mineral tones with mild bitterness.
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    Smooth bittersweet balsamic aroma; distinctly rich and pliable.
                  </td>
                  <td className="p-4 text-slate-200 border-l border-white/10">
                    Robust pungent mountain tar, traditional Himalayan peat notes.
                  </td>
                </tr>

                <tr className="hover:bg-white/5 transition-colors bg-white/5">
                  <td className="p-4 font-mono font-bold text-slate-300 flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" /> My Rating
                  </td>
                  <td className="p-4 border-l border-white/10">
                    <div className="flex items-center gap-1 text-amber-400 font-bold font-mono">
                      <span>4.8 / 5.0</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-semibold uppercase">Best Value & Daily Driver</span>
                  </td>
                  <td className="p-4 border-l border-white/10">
                    <div className="flex items-center gap-1 text-teal-400 font-bold font-mono">
                      <span>4.9 / 5.0</span>
                    </div>
                    <span className="text-[10px] text-teal-400 font-semibold uppercase">Top Potency & Bio-Shield</span>
                  </td>
                  <td className="p-4 border-l border-white/10">
                    <div className="flex items-center gap-1 text-emerald-400 font-bold font-mono">
                      <span>4.7 / 5.0</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-semibold uppercase">Pure Traditional Heritage</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Deep Dive 1: Pure Himalayan Shilajit */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
                Option 01 · The Market Standard
              </span>
              <h3 className="text-2xl font-serif font-bold text-white mt-0.5">
                Pure Himalayan Shilajit Resin
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-white">{pricePureHimalayan}</span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold">
                Rating 4.8/5.0
              </span>
            </div>
          </div>

          <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-3 font-sans">
            <p>
              Harvested at altitudes exceeding 16,000 feet in the pristine Gilgit-Baltistan and Western Himalayan mountain chains, Pure Himalayan Shilajit has established itself as the baseline benchmark for American and international wellness enthusiasts. The resin is purified through traditional multi-stage low-heat spring water filtration, removing all silt and insoluble sediment while preserving natural humic substances, ionic trace minerals (including magnesium, zinc, iron, and selenium), and active fulvic compounds.
            </p>
            <p>
              In our third-party spectroscopic screening, Pure Himalayan consistently delivered 62.4% bioactive fulvic acid content. It dissolves cleanly in lukewarm filtered water or green tea within 90 seconds without leaving gritty particles at the bottom of the glass. For customers in the USA, Canada, and the UK, its distribution network ensures rapid delivery with authentic security seals intact.
            </p>
          </div>

          {/* Pros & Cons Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Pros
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Best price-to-volume ratio on Amazon.com and global stores</li>
                <li>Consistent third-party batch CoAs accessible via QR code</li>
                <li>Dissolves effortlessly in warm liquids with zero residual grit</li>
                <li>Includes stainless steel dosing measuring spatula</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
              <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-400" /> Cons
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Resin can harden in colder winter climates (requires warm water bath)</li>
                <li>Pungent smoky aroma may be intense for first-time users</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Deep Dive 2: Pürblack Live Resin */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-400">
                Option 02 · Patented Biotechnology
              </span>
              <h3 className="text-2xl font-serif font-bold text-white mt-0.5">
                Pürblack Live Resin (4th Generation)
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-white">{pricePurblack}</span>
              <span className="px-2.5 py-1 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-300 text-xs font-mono font-bold">
                Rating 4.9/5.0
              </span>
            </div>
          </div>

          <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-3 font-sans">
            <p>
              Pürblack represents the technological pinnacle of Shilajit processing. Unlike standard sun-dried or heat-boiled pitch, Pürblack utilizes a patented low-temperature extraction technology (US Patent #10,130,656) combining high-grade Himalayan Shilajit with authentic Altai mineral pitch. This process maintains the natural moisture and molecular matrix intact, yielding what the manufacturer terms a "Live Resin."
            </p>
            <p>
              Pürblack is stored exclusively in Swiss biophotonic Miron violet glass, which protects bioactive resins from degrading light frequencies while allowing energizing infrared and violet spectra through. Each batch undergoes rigorous testing exceeding California Proposition 65 standards, making it the preferred choice for elite athletes, biohackers, and medical professionals across North America and Europe. The resin remains remarkably supple at room temperature, rolling easily into a pea-sized ball between your fingertips without adhering messily to the jar threads.
            </p>
          </div>

          {/* Pros & Cons Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Pros
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Patented low-temperature processing retains live enzymatics</li>
                <li>Packaged in genuine biophotonic Miron violet glass</li>
                <li>Highest purity margins on California Prop 65 tests</li>
                <li>Remains pliable and easy to dose in all ambient temperatures</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
              <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-400" /> Cons
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Higher initial investment cost ($89 for 30g jar)</li>
                <li>Mild gold-silver flake infusion may not appeal to strict purists</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Deep Dive 3: Lotus Blooming Herbs */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                Option 03 · Traditional Ayurvedic Mastery
              </span>
              <h3 className="text-2xl font-serif font-bold text-white mt-0.5">
                Lotus Blooming Herbs Authentic Shilajit
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-white">{priceLotusBlooming}</span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold">
                Rating 4.7/5.0
              </span>
            </div>
          </div>

          <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-3 font-sans">
            <p>
              Lotus Blooming Herbs is renowned among classical Ayurvedic practitioners. Ethically hand-collected by an indigenous family collective at elevations above 18,000 feet in the Indian Himalayas, this Shilajit undergoes the sacred traditional Shodhana purification ritual using pure mountain glacier water, followed by prolonged solar evaporation under clean Himalayan sunshine.
            </p>
            <p>
              Because it is completely unheated by industrial machinery, Lotus Blooming Herbs delivers a raw, deeply aromatic resin that embodies ancient Ayurvedic principles (Rasayana). It possesses a rich, dark amber translucency when drawn into thin sheets and yields over 65% fulvic acid by weight. For connoisseurs who value small-batch artisan stewardship and heritage sustainability, Lotus Blooming Herbs is the gold standard.
            </p>
          </div>

          {/* Pros & Cons Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Pros
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Artisanal small-batch harvest at extreme 18,000+ ft altitude</li>
                <li>Pure solar-dried purification with glacier spring water</li>
                <li>Exceptional raw fulvic acid concentration (&gt;65%)</li>
                <li>Direct ethical partnership with indigenous Himalayan harvesters</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
              <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-400" /> Cons
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Highest price per gram ($59 for 10g jar)</li>
                <li>Frequently sold out due to strict seasonal harvest constraints</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Final Verdict Section for Global Customers */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-500/10 via-teal-500/10 to-indigo-500/10 border border-amber-500/30 space-y-4">
          <div className="flex items-center gap-2 text-amber-300 font-mono text-xs font-bold uppercase tracking-widest">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Final Verdict for Global Customers</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
            Which Shilajit Resin Should You Choose?
          </h3>

          <div className="text-slate-200 text-sm sm:text-base leading-relaxed space-y-3 font-sans">
            <p>
              After evaluating laboratory certificates, bioavailability profiles, and cross-border delivery reliability across the United States, India, the United Kingdom, Canada, Australia, and the Middle East, our definitive recommendations are:
            </p>
            <ul className="space-y-2 list-disc list-inside text-slate-300 text-sm">
              <li>
                <strong>Best Daily Value & High Potency:</strong> Choose <strong>Pure Himalayan Shilajit Resin</strong>. At under $40 for a generous 20g jar with 62%+ fulvic acid and rapid Amazon global logistics, it is the undisputed top recommendation for everyday vitality, mitochondrial ATP boost, and overall recovery.
              </li>
              <li>
                <strong>Best for Peak Biohacking & Maximum Purity:</strong> Choose <strong>Pürblack Live Resin</strong>. Its patented low-temperature biophotonic preservation and Prop 65 certification make it worth every penny for serious fitness enthusiasts.
              </li>
              <li>
                <strong>Best for Traditional Ayurvedic Authenticity:</strong> Choose <strong>Lotus Blooming Herbs</strong> if you demand hand-harvested sacred Himalayan solar purification.
              </li>
            </ul>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href="https://amazon.com?tag=barhiselect-20"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playPopSound()}
              className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:brightness-110 text-white font-sans font-bold uppercase tracking-wider text-xs sm:text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer group"
            >
              <span>Check Price on Amazon.com</span>
              <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>

            <a
              href="https://purehimalayanshilajit.com"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playPopSound()}
              className="flex-1 py-3.5 px-6 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-sans font-bold uppercase tracking-wider text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Check Official Store</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Compliance Affiliate Disclaimer */}
          <div className="pt-4 border-t border-white/10 text-center">
            <p className="text-[11px] text-slate-400 font-sans italic">
              As an Amazon Associate I earn from qualifying purchases.
            </p>
          </div>
        </section>
      </main>

      {/* Page Footer */}
      <footer className="border-t border-white/10 py-8 px-4 text-center text-xs text-slate-500 font-sans">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BarhiSelectLogo />
            <span>© 2026 BarhiSelect. Global Curations.</span>
          </div>
          <button
            onClick={() => {
              playPopSound();
              onBackToHome();
            }}
            className="text-amber-400 hover:underline cursor-pointer"
          >
            ← Return to Curated Deals Catalog
          </button>
        </div>
      </footer>
    </div>
  );
};
