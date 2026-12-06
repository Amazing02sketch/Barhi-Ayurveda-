import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  Copy,
  Check,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Award,
  Globe,
  Tag,
  DollarSign,
  TrendingUp,
  Layers,
  Leaf,
  Plus,
} from 'lucide-react';
import { Product } from '../types';
import { HERB_CATEGORY_IMAGES } from '../data/herbImages';

interface AyurvedaAffiliateGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: Partial<Product>) => void;
}

const TEMPLATES: Array<{
  name: string;
  badge: string;
  commission: string;
  merchant: string;
  data: Partial<Product>;
}> = [
  {
    name: 'Himalayan Gold Grade Shilajit Resin',
    badge: 'Check 3rd-Party COA',
    commission: '8% – 12% Avg. Commission',
    merchant: 'Amazon / iHerb',
    data: {
      title: 'Pure Himalayan Gold Grade Shilajit Resin (Fulvic Acid Standard)',
      tagline: 'Traditional high-altitude Himalayan resin purified with triphala decoction. Look for third-party heavy-metal lab reports on the store listing.',
      category: 'shilajit',
      price: 49.0,
      originalPrice: 68.0,
      currency: '$',
      affiliateUrl: 'https://www.amazon.in/dp/B08XWN4K2L?tag=YOUR_TAG-21',
      merchantName: 'Amazon India',
      merchantDomain: 'amazon.in',
      merchantBadgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-300',
      rating: 4.9,
      reviewCount: 9430,
      imageUrl: HERB_CATEGORY_IMAGES.shilajit,
      badge: 'Traditional Resin',
      originCountry: 'India (Himalayas)',
      originFlag: '🇮🇳',
      estimatedCommissionPercent: 8.0,
      knowledge: {
        keyTakeaways: [
          'Gold-grade Himalayan shilajit prepared with traditional Shodhana triphala decoction process.',
          'Rich in natural fulvic acid and ionic trace minerals.',
          'Verify current batch heavy-metal COA on the seller page.',
        ],
        whyBuy: 'Classic Rasayana resin traditionally used for daily stamina and mineral vitality.',
        pros: [
          'Look for published fulvic acid % & batch COA',
          'Includes stainless micro-measuring spoon on most jars',
          'Prefer resin free from synthetic fillers',
        ],
        cons: [
          'Strong earthy aroma characteristic of authentic Himalayan resin',
        ],
        specifications: {
          'Form': 'Pure semi-solid resin',
          'Preparation': 'Dissolve pea-sized amount in warm water or milk',
        },
        voltageCompatibility: 'Store away from heat and moisture',
        warrantyWorldwide: 'Verify store return policy',
        targetAudience: 'Professionals and traditional wellness seekers.',
        verifiedBuyerScore: 95,
        expertVerdict: 'Look for dark amber resin in glass jars with current lab reports.',
      },
    },
  },
  {
    name: 'KSM-66 Ashwagandha Root Extract (600mg)',
    badge: 'Root-Only Extract',
    commission: '7% – 10% Avg. Commission',
    merchant: 'iHerb Global / Amazon',
    data: {
      title: 'KSM-66 Ashwagandha Root Extract (600mg Standardization)',
      tagline: 'Look for third-party lab-tested KSM-66 root extract without leaf fillers. Verify organic & GMP certifications on the store page.',
      category: 'ashwagandha',
      price: 26.5,
      originalPrice: 34.0,
      currency: '$',
      affiliateUrl: 'https://www.iherb.com/pr/organic-ksm66-ashwagandha-600mg/?rcode=YOUR_CODE',
      merchantName: 'iHerb Global',
      merchantDomain: 'iherb.com',
      merchantBadgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-300',
      rating: 4.8,
      reviewCount: 18200,
      imageUrl: HERB_CATEGORY_IMAGES.ashwagandha,
      badge: 'Root Extract',
      originCountry: 'India (Rajasthan)',
      originFlag: '🇮🇳',
      estimatedCommissionPercent: 7.0,
      knowledge: {
        keyTakeaways: [
          'Standardized to 5% withanolides from whole root only.',
          'Verify organic and GMP badges on the official merchant page.',
          'Traditional Rasayana herb for evening calm and stress resilience.',
        ],
        whyBuy: 'Benchmark root extract formulation widely studied for calm balance.',
        pros: [
          'Root-only extract (zero aerial leaf dilution)',
          'Look for third-party lab-tested KSM-66 badges',
          'Convenient capsule dosing',
        ],
        cons: [
          'Requires consistent daily intake over several weeks',
        ],
        specifications: {
          'Dosage': '600mg KSM-66 root extract',
          'Standardization': '5% Withanolides',
        },
        voltageCompatibility: 'Room temperature dietary supplement',
        warrantyWorldwide: 'Verify store return policy',
        targetAudience: 'Adults seeking evening calm and recovery.',
        verifiedBuyerScore: 95,
        expertVerdict: 'Prefer clean root-only extracts with GMP and organic labeling on the product page.',
      },
    },
  },
  {
    name: 'Classical Organic Triphala Churna',
    badge: 'Three-Fruit Rasayana',
    commission: '7% – 10% Avg. Commission',
    merchant: 'Amazon / iHerb',
    data: {
      title: 'Classical Triphala Three-Fruit Powder & Tablets',
      tagline: 'Traditional blend of Amla, Haritaki, and Bibhitaki for gentle overnight digestive balance. Verify organic & GMP labels on the listing.',
      category: 'triphala',
      price: 19.0,
      originalPrice: 24.0,
      currency: '$',
      affiliateUrl: 'https://www.amazon.com/dp/B003GWG2N2?tag=YOUR_TAG-20',
      merchantName: 'Amazon Global',
      merchantDomain: 'amazon.com',
      merchantBadgeColor: 'bg-amber-500/10 text-amber-300 border-amber-300/30',
      rating: 4.8,
      reviewCount: 7650,
      imageUrl: HERB_CATEGORY_IMAGES.triphala,
      badge: 'Classical Formula',
      originCountry: 'India',
      originFlag: '🇮🇳',
      estimatedCommissionPercent: 8.0,
      knowledge: {
        keyTakeaways: [
          'Classical equal-parts blend of Amalaki, Bibhitaki, and Haritaki.',
          'Traditional gentle bowel & digestion support.',
          'Check store page for organic certification and heavy-metal testing.',
        ],
        whyBuy: 'Time-honored Tridoshic Rasayana gentle enough for regular nightly routine.',
        pros: [
          'Supports gentle daily digestion without harsh stimulants',
          'Widely available in both churna powder and caplets',
        ],
        cons: [
          'Powder has a strong astringent, sour-bitter taste',
        ],
        specifications: {
          'Ingredients': 'Amalaki, Haritaki, Bibhitaki',
        },
        voltageCompatibility: 'Store in cool dry jar',
        warrantyWorldwide: 'Verify store return policy',
        targetAudience: 'Adults seeking gentle traditional digestive balance.',
        verifiedBuyerScore: 95,
        expertVerdict: 'Choose fresh-harvested organic Triphala with transparent batch sourcing.',
      },
    },
  },
  {
    name: 'Organic Brahmi (Bacopa Monnieri) Leaf',
    badge: 'Focus & Memory Herb',
    commission: '7% – 9% Avg. Commission',
    merchant: 'Amazon Global / iHerb',
    data: {
      title: 'Standardized Brahmi (Bacopa Monnieri) Extract',
      tagline: 'Traditional Medhya Rasayana herb for calm memory & mental clarity. Check store page for bacoside standardization and COA details.',
      category: 'brahmi',
      price: 24.0,
      originalPrice: 30.0,
      currency: '$',
      affiliateUrl: 'https://www.amazon.com/dp/B07DYP6Q34?tag=YOUR_TAG-20',
      merchantName: 'Amazon Global',
      merchantDomain: 'amazon.com',
      merchantBadgeColor: 'bg-amber-500/10 text-amber-300 border-amber-300/30',
      rating: 4.8,
      reviewCount: 3840,
      imageUrl: HERB_CATEGORY_IMAGES.brahmi,
      badge: 'Medhya Rasayana',
      originCountry: 'India',
      originFlag: '🇮🇳',
      estimatedCommissionPercent: 7.5,
      knowledge: {
        keyTakeaways: [
          'Classical Ayurvedic brain tonic (Medhya Rasayana).',
          'Verify bacoside standardization and organic certifications on the store page.',
        ],
        whyBuy: 'Supports calm cognitive endurance without caffeine.',
        pros: [
          'Non-stimulating focus support',
          'Pairs well with warm ghee or milk traditionally',
        ],
        cons: [
          'Works gradually over consistent multi-week routines',
        ],
        specifications: {
          'Form': 'Leaf powder or standardized extract capsules',
        },
        voltageCompatibility: 'Room temperature dietary supplement',
        warrantyWorldwide: 'Verify store return policy',
        targetAudience: 'Students, researchers, and calm focus seekers.',
        verifiedBuyerScore: 95,
        expertVerdict: 'Look for verified Bacopa monnieri extracts tested for heavy metals.',
      },
    },
  },
];

export const AyurvedaAffiliateGuideModal: React.FC<AyurvedaAffiliateGuideModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  const [activeTab, setActiveTab] = useState<'programs' | 'tracking' | 'format' | 'purity' | 'templates'>('programs');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div
      id="ayurveda-guide-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="ayurveda-guide-modal-card"
        className="relative w-full max-w-4xl my-6 bg-[#06141a] text-white rounded-[32px] shadow-2xl border border-emerald-500/35 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-950/80 via-[#062024] to-[#041217] border-b border-emerald-500/30 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base sm:text-lg text-white">
                  Ayurveda Affiliate Setup & Partner Guide
                </h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-sans">
                  Official Blueprint
                </span>
              </div>
              <p className="text-xs text-emerald-200/70 font-sans">
                Curate verified Ayurvedic wellness deals with authentic certifications and tracking links
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-emerald-500/20 bg-black/40 overflow-x-auto text-xs font-sans font-semibold">
          <button
            onClick={() => setActiveTab('programs')}
            className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'programs'
                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>1. Partner Networks</span>
          </button>
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'tracking'
                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>2. Link & Tracking Setup</span>
          </button>
          <button
            onClick={() => setActiveTab('format')}
            className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'format'
                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3. Format for 'Add Deal'</span>
          </button>
          <button
            onClick={() => setActiveTab('purity')}
            className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'purity'
                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>4. Purity Standards</span>
          </button>
          <button
            onClick={() => setActiveTab('templates')}
            className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'templates'
                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-amber-300 font-bold">5. 1-Click Templates</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm font-sans">
          {/* TAB 1: PARTNER NETWORKS */}
          {activeTab === 'programs' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
                <Award className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <h4 className="font-bold text-emerald-300 text-sm">
                    Where to Source Genuine Ayurvedic Affiliate Programs
                  </h4>
                  <p className="text-slate-300 leading-relaxed">
                    Ayurvedic wellness operates on high buyer trust and recurring purchases. These networks feature lab-tested brands with instant payout tracking.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Amazon Associates India & Global */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm flex items-center gap-1.5">
                      <span>🇮🇳 Amazon India Associates</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                      5.0% – 9.0% Commission
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Highest conversion rate for Indian shoppers. Covers Kapiva, Baidyanath, Organic India, Dabur, and Pure Copper drinkware with Prime next-day shipping.
                  </p>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">Tag: ?tag=yourtagin-21</span>
                    <a
                      href="https://affiliate-program.amazon.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                    >
                      <span>Join Free</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* iHerb Global Affiliate */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm flex items-center gap-1.5">
                      <span>🌐 iHerb Global Rewards</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                      5.0% – 10.0% Commission
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Ships Ayurvedic supplements worldwide to 150+ countries. Best for US, UK, Canada, and EU buyers seeking certified KSM-66 Ashwagandha and Triphala.
                  </p>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">Code: ?rcode=YOURCODE</span>
                    <a
                      href="https://www.iherb.com/info/rewards"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                    >
                      <span>Join Free</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Direct Luxury Ayurvedic Brands */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm flex items-center gap-1.5">
                      <span>✨ Kama Ayurveda & Forest Essentials</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                      8.0% – 15.0% Commission
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    High average order value ($80–$150). Focus on Kumkumadi Miraculous night oils, Pure Sandalwood, and Bringadi intensive hair treatments.
                  </p>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">Via Impact.com / ShareASale</span>
                    <span className="text-slate-400">High AOV</span>
                  </div>
                </div>

                {/* Indian Affiliate Networks */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm flex items-center gap-1.5">
                      <span>🇮🇳 vCommission & Cuelinks</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded border border-teal-500/30">
                      Up to 20.0% CPS
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Aggregate direct partner campaigns for Kapiva, Tata 1mg Ayurveda, Patanjali, and Ayurvedic wellness clinics with unified INR bank wire payouts.
                  </p>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">Direct UPI / NEFT payouts</span>
                    <a
                      href="https://vcommission.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                    >
                      <span>vCommission</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LINK & TRACKING SETUP */}
          {activeTab === 'tracking' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="space-y-3 text-xs">
                <h4 className="font-bold text-white text-sm">
                  How to Build & Verify Your Ayurvedic Tracking Links
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Always use clean, encrypted HTTPS direct links with your assigned tag so commissions attribute to your wallet correctly.
                </p>
              </div>

              {/* Amazon Tag Format */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300 text-xs">Amazon Associates Tag Structure:</span>
                  <button
                    onClick={() => handleCopy('https://www.amazon.in/dp/B08XWN4K2L?tag=barhiselect02-21', 'amz')}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 font-mono cursor-pointer"
                  >
                    {copiedText === 'amz' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedText === 'amz' ? 'Copied' : 'Copy Example'}</span>
                  </button>
                </div>
                <div className="bg-[#050c18] p-3 rounded-xl font-mono text-xs text-slate-200 overflow-x-auto border border-white/10">
                  https://www.amazon.in/dp/<span className="text-teal-300">B08XWN4K2L</span>?tag=<span className="text-amber-300">YOUR_ASSOCIATE_TAG-21</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Replace <code className="text-amber-300">YOUR_ASSOCIATE_TAG-21</code> with your Amazon Associates India Store ID (or <code className="text-amber-300">-20</code> for Amazon US).
                </p>
              </div>

              {/* iHerb Rewards Format */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-300 text-xs">iHerb Worldwide Rewards Structure:</span>
                  <button
                    onClick={() => handleCopy('https://www.iherb.com/pr/organic-ksm66-ashwagandha-600mg/?rcode=BARHI99', 'iherb')}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 font-mono cursor-pointer"
                  >
                    {copiedText === 'iherb' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedText === 'iherb' ? 'Copied' : 'Copy Example'}</span>
                  </button>
                </div>
                <div className="bg-[#050c18] p-3 rounded-xl font-mono text-xs text-slate-200 overflow-x-auto border border-white/10">
                  https://www.iherb.com/pr/<span className="text-teal-300">product-slug-id</span>/?rcode=<span className="text-emerald-300">YOUR_REWARDS_CODE</span>
                </div>
              </div>

              {/* Security Link Shield Notes */}
              <div className="p-3.5 rounded-xl bg-teal-500/10 border border-teal-500/25 flex items-start gap-2.5 text-xs text-teal-200">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold text-white">BarhiSelect 256-bit Link Shield Active:</span>
                  <p className="text-[11px] text-slate-300">
                    The app automatically validates your affiliate URLs on submission to ensure they use valid HTTPS protocols, prevent malformed query strings, and strip vulnerable redirects.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FORMAT FOR 'ADD DEAL' */}
          {activeTab === 'format' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-white text-sm">
                  Exact Field Format When Clicking "+ Attach Deal"
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Use this checklist to ensure your Ayurvedic product cards look editorial, professional, and high-converting:
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                    1
                  </div>
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-white">Category:</span>
                    <p className="text-slate-300">
                      Select <code className="text-emerald-300">🌿 Ayurveda & Herbal Wellness</code>. This filters the item into the Ayurvedic tab and assigns herbal badges.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                    2
                  </div>
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-white">Title & Verification Tagline:</span>
                    <p className="text-slate-300">
                      Include the standardization percentage (e.g. <em>"Pure Himalayan Gold Grade Shilajit Resin (85%+ Fulvic Acid Lab-Certified)"</em>).
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                    3
                  </div>
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-white">Base Price (USD):</span>
                    <p className="text-slate-300">
                      Enter the price in USD (e.g. <code className="text-amber-300">$49.00</code>). When shoppers toggle to <strong>₹ INR</strong>, the currency engine automatically converts it to <strong>₹4,099</strong> based on live exchange rates!
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                    4
                  </div>
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-white">Product Studio Photo URL:</span>
                    <p className="text-slate-300">
                      Use high-resolution square/horizontal photography. You can pick any of the 4 built-in Ayurvedic presets (Shilajit, Ashwagandha, Kumkumadi oil, Copper vessel) with 1 click.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                    5
                  </div>
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-white">Origin & Flag:</span>
                    <p className="text-slate-300">
                      Set Origin Country to <code className="text-white">India</code> with flag <code className="text-white">🇮🇳</code>. This activates the provenance guarantee badge on the card.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PURITY & CERTIFICATION STANDARDS */}
          {activeTab === 'purity' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-white text-sm">
                  What Makes an Ayurvedic Product "Curated & Verified" on BarhiSelect
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  To protect your audience and ensure zero return rates, only feature Ayurvedic products that satisfy these four pillars:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-emerald-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>AYUSH GMP Certification</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Manufacturer must hold a valid Good Manufacturing Practices license from the Ministry of AYUSH, Government of India.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-emerald-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>3rd-Party Heavy Metal Testing</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Must be tested for Lead, Arsenic, Cadmium, and Mercury with levels well below FDA and FSSAI safe limits.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-emerald-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Active Botanical Standardization</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Look for verified active ingredients: Withanolides &ge; 5% for Ashwagandha, Fulvic Acid &ge; 80% for Shilajit, Kashmiri saffron for Kumkumadi.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-emerald-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>100% Unadulterated Packaging</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Dark glass dropper bottles for facial oils, airtight sealed jars with dosage spoons for resin, and food-grade raw unlined copper for drinkware.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: 1-CLICK STARTER TEMPLATES */}
          {activeTab === 'templates' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-amber-300 text-sm flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Instant 1-Click Launch Templates</span>
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    Click <strong>"Load into Add Deal"</strong> on any verified template below. The form will open pre-filled with high-converting specs, so you only need to swap in your personal affiliate link!
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {TEMPLATES.map((tmpl, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-white/5 hover:bg-white/[0.08] border border-white/10 hover:border-emerald-500/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={tmpl.data.imageUrl}
                        alt={tmpl.name}
                        className="w-14 h-14 rounded-xl object-cover bg-black/40 border border-white/10 shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs sm:text-sm font-serif">
                            {tmpl.name}
                          </span>
                          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {tmpl.badge}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2 font-sans">
                          <span>{tmpl.merchant}</span>
                          <span>•</span>
                          <span className="text-emerald-400 font-bold">{tmpl.commission}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onSelectTemplate(tmpl.data);
                        onClose();
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Load into Add Deal</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/60 border-t border-emerald-500/20 px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-sans">
          <div className="text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>All Ayurvedic deals pass BarhiSelect 256-bit safe link protocols</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold transition-colors cursor-pointer"
            >
              Close Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
