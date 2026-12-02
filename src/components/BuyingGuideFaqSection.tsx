import React, { useState } from 'react';
import {
  HelpCircle,
  BookOpen,
  ChevronDown,
  CheckCircle2,
  Scale,
  ShieldCheck,
  Zap,
  Globe,
  Truck,
  Sparkles,
  ExternalLink,
  Search,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';

interface BuyingGuideFaqSectionProps {
  products: Product[];
  currency?: CurrencyCode;
  onOpenComparison?: (prodA?: Product, prodB?: Product) => void;
  onSelectCategory?: (category: string) => void;
}

export const BuyingGuideFaqSection: React.FC<BuyingGuideFaqSectionProps> = ({
  products,
  currency = 'USD',
  onOpenComparison,
  onSelectCategory,
}) => {
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(0);
  const [faqSearch, setFaqSearch] = useState('');

  const faqs = [
    {
      question: 'How does BarhiSelect.in independently verify product deals and merchant links?',
      answer:
        'Every product listed on BarhiSelect undergoes a strict 5-stage verification protocol: (1) Direct merchant domain SSL validation, (2) Manufacturer warranty check, (3) Historical 30-day price benchmarking to verify real savings, (4) Anti-phishing link sanitization, and (5) Country-of-origin certification. We link exclusively to official brand storefronts and verified retailers like Amazon Global, Amazon India, iHerb, and Best Buy.',
      category: 'Verification & Security',
    },
    {
      question: 'What is the Amazon Associates statutory disclosure and how do affiliate commissions work?',
      answer:
        'BarhiSelect.in is a participant in the Amazon Services LLC Associates Program and international affiliate networks. As an Amazon Associate, we earn from qualifying purchases at zero added cost to you. Product prices, coupons, and discounts are identical whether you visit through our curated links or directly. In fact, our negotiated coupon codes frequently grant additional discounts beyond standard retail prices.',
      category: 'Affiliate Transparency',
    },
    {
      question: 'How do multi-currency conversions and live forex price tracking operate?',
      answer:
        'Our real-time forex pricing engine supports USD ($), INR (₹), EUR (€), GBP (£), AED (د.إ), and JPY (¥). We calculate live currency conversions using interbank mid-market exchange rates, factoring in regional shipping and pre-cleared customs so international buyers see exact localized price comparisons without hidden surprises at checkout.',
      category: 'Currency & Pricing',
    },
    {
      question: 'How does the Product Comparison tool work (Product A vs B vs C)?',
      answer:
        'Our Side-by-Side Comparison engine allows buyers to pit flagship products directly against each other. It compares live prices, buyer scores, authentic pros and cons, manufacturer warranties, weight, electrical voltage specs, and editorial "Best For" recommendations so you can make confident, informed purchasing decisions.',
      category: 'Comparison Tools',
    },
    {
      question: 'How are international customs, duties, and global express shipping handled?',
      answer:
        'Products marked with "Customs Pre-Cleared · Global Express" (DDP - Delivered Duty Paid) have all import taxes and brokerage fees pre-calculated at merchant checkout. You will not receive unexpected tariff bills at your doorstep. For standard cross-border items, our product dossiers provide exact voltage/plug compatibility guides.',
      category: 'Shipping & Logistics',
    },
    {
      question: 'What does the "Editor’s Choice" benchmark and "Buyer Score" mean?',
      answer:
        'The "Editor’s Choice" badge is awarded only to products that achieve a minimum 4.7/5.0 verified buyer score, have under 1.5% global return rates, and offer unmatched price-to-performance value within their category. All reviews are aggregated across thousands of verified international purchase logs.',
      category: 'Curated Quality',
    },
    {
      question: 'What cookies or client-side browser storage does BarhiSelect use?',
      answer:
        'BarhiSelect adheres to zero-tracking privacy principles. We do not use intrusive cross-site ad trackers or behavioral cookies. We use simple browser localStorage strictly to save your active currency preference (barhiselect_currency_v1) and your saved wishlist items (barhiselect_wishlist_v1). All storage can be reset at any time with a single click.',
      category: 'Privacy & Cookies',
    },
    {
      question: 'How can I submit a new deal or report a pricing discrepancy?',
      answer:
        'Click the "Submit Deal" link in our top navigation or footer to submit a verified product URL, coupon code, and discount proof to our editorial desk. To report a sold-out item or expired coupon, use our Contact page or click the flag icon on any product card for an automated review within 12 business hours.',
      category: 'Editorial Desk',
    },
  ];

  const filteredFaqs = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.answer.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.category.toLowerCase().includes(faqSearch.toLowerCase())
  );

  // Schema.org FAQPage structured data for Google SEO
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  // Top 3 Benchmark Products for Quick Comparison Matrix
  const showcaseProducts = products.slice(0, 3);

  return (
    <section id="buying-guide-faq" className="mt-20 pt-12 border-t border-white/10 font-sans">
      {/* Schema.org FAQPage Injection for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header with Editorial Fade-in-up Scroll Reveal matching Hero Headline */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.15,
                delayChildren: 0.1,
              },
            },
          }}
          className="text-center max-w-3xl mx-auto space-y-3"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono font-bold uppercase tracking-wider"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Buyer Intelligence & SEO FAQ</span>
          </motion.div>

          <motion.h2
            variants={{
              hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className="text-2xl sm:text-4xl lg:text-5xl font-black font-serif text-white tracking-tight leading-[1.2]"
          >
            <span className="inline-block">Global Buying Guide.</span>{' '}
            <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-teal-300 font-serif">
              Verified Deal Intelligence.
            </span>
          </motion.h2>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto"
          >
            Essential purchasing knowledge, international warranty guidelines, and transparent operational answers to ensure safe, authentic cross-border shopping.
          </motion.p>
        </motion.div>

        {/* 1. Quick 3-Way Product Comparison Table Preview */}
        {showcaseProducts.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 32, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#071324] rounded-3xl p-6 sm:p-8 border border-teal-500/30 shadow-2xl space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-teal-400 font-bold block mb-1">
                  Product Comparison Matrix
                </span>
                <h3 className="text-lg sm:text-xl font-serif font-bold text-white flex items-center gap-2">
                  <Scale className="w-5 h-5 text-amber-400" />
                  <span>Flagship Benchmarks (Side-by-Side)</span>
                </h3>
              </div>
              {onOpenComparison && (
                <button
                  onClick={() => onOpenComparison(showcaseProducts[0], showcaseProducts[1])}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer self-start sm:self-auto"
                >
                  <Scale className="w-4 h-4" />
                  <span>Open Full Comparison Engine</span>
                </button>
              )}
            </div>

            {/* Responsive Comparison Table (A vs B vs C) */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[620px]">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4 w-1/4">Metric</th>
                    {showcaseProducts.map((p, idx) => (
                      <th key={p.id} className="py-3 px-4 w-1/4 font-bold text-white">
                        <span className="text-[10px] font-mono text-amber-400 block">
                          Product {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="line-clamp-1">{p.title}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {/* Price */}
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">Current Deal Price</td>
                    {showcaseProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4">
                        <span className="font-mono text-sm font-bold text-white">
                          {formatCurrencyPrice(p.price, currency)}
                        </span>
                        {p.originalPrice > p.price && (
                          <span className="text-[10px] text-gray-500 line-through font-mono ml-2">
                            {formatCurrencyPrice(p.originalPrice, currency)}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Buyer Rating */}
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">Buyer Score</td>
                    {showcaseProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4">
                        <span className="text-amber-400 font-bold">★ {p.rating}</span>
                        <span className="text-[10px] text-slate-400 ml-1">
                          ({p.reviewCount.toLocaleString()} reviews)
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Best For Editorial Tag */}
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">Best For</td>
                    {showcaseProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 font-semibold text-[10px] inline-block">
                          {p.badge || 'Verified Benchmark'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Merchant & Origin */}
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">Merchant / Origin</td>
                    {showcaseProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[11px]">
                        <span>{p.originFlag} {p.originCountry}</span> ·{' '}
                        <span className="text-teal-300">{p.merchantName}</span>
                      </td>
                    ))}
                  </tr>

                  {/* Key Advantage (Pros highlight) */}
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">Key Advantage (Pro)</td>
                    {showcaseProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-emerald-400 text-[11px] leading-snug">
                        <div className="flex items-start gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{p.knowledge?.pros?.[0] || 'Top build quality'}</span>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* 2. Four Pillars of International Smart Buying with Staggered Editorial Reveal */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.1, delayChildren: 0.1 },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 hover:border-amber-400/30 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Zap className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
              1. AYUSH & Herb Purity
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              We exclusively list botanicals verified by AYUSH GMP certifications, USDA Organic audits, and traditional classical Shastric extraction processes with zero synthetic additives.
            </p>
          </motion.div>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 hover:border-teal-400/30 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
              2. Heavy Metal Screened
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every batch undergoes Eurofins or NABL-accredited laboratory testing for lead, arsenic, mercury, and cadmium to ensure 100% international food-safety compliance.
            </p>
          </motion.div>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 hover:border-purple-400/30 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Globe className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
              3. USA & Global Dispatch
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Verified Amazon Prime fulfillment across USA, UAE, UK, Canada, Australia and India ensures tamper-evident packaging and authentic direct batch fulfillment.
            </p>
          </motion.div>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              },
            }}
            className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 hover:border-emerald-400/30 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Truck className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
              4. Standardized Actives
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              We benchmark active therapeutic compounds: 85%+ Fulvic Acid in Shilajit, 5% withanolides in Ashwagandha, and 95% standardized curcuminoids with BioPerine in Turmeric.
            </p>
          </motion.div>
        </motion.div>

        {/* 3. Searchable FAQ Accordion with Scroll Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold block mb-1">
                Frequently Asked Questions
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                Everything You Need to Know
              </h3>
            </div>

            {/* Quick Search */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder="Search FAQs (customs, amazon, price)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq, index) => {
              const isOpen = activeFaqIndex === index;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden transition-colors hover:border-white/20"
                >
                  <button
                    onClick={() => setActiveFaqIndex(isOpen ? null : index)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-white/5 text-amber-300 text-[10px] font-mono font-bold flex items-center justify-center shrink-0 border border-white/10">
                        Q{index + 1}
                      </span>
                      <span className="font-serif font-bold text-sm sm:text-base text-white text-left">
                        {faq.question}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline-block text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10">
                        {faq.category}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-amber-400' : ''
                        }`}
                      />
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 pl-13">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
