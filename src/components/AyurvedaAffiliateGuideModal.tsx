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
    name: 'Pure Himalayan Gold Grade Shilajit Resin',
    badge: 'AYUSH Certified',
    commission: '8% – 12% Avg. Commission',
    merchant: 'Amazon India / Global',
    data: {
      title: 'Pure Himalayan Gold Grade Shilajit Resin (85%+ Fulvic Acid Lab-Certified)',
      tagline: 'Harvested above 18,000 ft in the pristine Himalayas. 84+ ionic trace minerals with certified 3rd-party heavy-metal clearance.',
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
      imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
      badge: 'AYUSH Certified',
      originCountry: 'India (Himalayas)',
      originFlag: '🇮🇳',
      couponCode: 'VEDA15',
      estimatedCommissionPercent: 8.0,
      knowledge: {
        keyTakeaways: [
          'Gold-grade Himalayan shilajit purified with traditional Shodhana triphala decoction process.',
          'Over 85% verified fulvic acid and ionic trace minerals to support cellular endurance.',
          'Certified free from harmful heavy metals (lead, arsenic, mercury) by accredited labs.',
        ],
        whyBuy: 'Premier Rasayana adaptogen for sustained stamina, focus, and healthy aging without synthetic stimulants.',
        pros: [
          'Lab-certified 85%+ fulvic acid content',
          'Includes stainless micro-measuring spoon',
          'Zero chemical additives or preservatives',
        ],
        cons: [
          'Strong earthy, pungent aroma characteristic of authentic Himalayan resin',
        ],
        specifications: {
          'Form': 'Pure semi-solid resin',
          'Net Weight': '50 Grams (~100 Servings)',
          'Certification': 'AYUSH GMP Certified',
        },
        voltageCompatibility: 'Non-electrical pure herbal compound',
        warrantyWorldwide: '100% Purity & Lab Certificate Guarantee',
        targetAudience: 'Athletes, professionals, and mindful vitality seekers.',
        verifiedBuyerScore: 99,
        expertVerdict: 'Exceptional gold-grade purity with verifiable batch testing.',
      },
    },
  },
  {
    name: 'Organic KSM-66 Ashwagandha Root Extract (600mg)',
    badge: 'USDA Organic',
    commission: '7% – 10% Avg. Commission',
    merchant: 'iHerb Global / Amazon',
    data: {
      title: 'Organic KSM-66 Ashwagandha Root Extract (600mg Clinical Strength)',
      tagline: 'World’s highest concentration full-spectrum root extract. Clinically validated for cortisol reduction, calm focus & restorative sleep.',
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
      imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
      badge: 'USDA Organic',
      originCountry: 'India (Rajasthan)',
      originFlag: '🇮🇳',
      couponCode: 'ASHWA10',
      estimatedCommissionPercent: 7.0,
      knowledge: {
        keyTakeaways: [
          'Standardized to 5% withanolides by HPLC using green chemistry.',
          'Backed by double-blind placebo human clinical trials for cortisol reduction.',
          '100% organic root extract with zero leaves.',
        ],
        whyBuy: 'Clinical-grade adaptogen that calms sympathetic nervous system stress without grogginess.',
        pros: [
          'USDA Organic & Non-GMO Project Verified',
          'Solvent-free clean extraction',
          'Convenient 60-day supply',
        ],
        cons: [
          'Requires 3 to 4 weeks of consistent daily usage for peak benefits',
        ],
        specifications: {
          'Dosage': '600mg KSM-66 + 5mg BioPerine per serving',
          'Capsules': '120 Vegan Capsules',
          'Standardization': '5% Withanolides',
        },
        voltageCompatibility: 'Room temperature herbal dietary supplement',
        warrantyWorldwide: '30-Day Money-Back Quality Guarantee',
        targetAudience: 'Executives, busy parents, and active recovery seekers.',
        verifiedBuyerScore: 97,
        expertVerdict: 'The benchmark ashwagandha formulation backed by real science.',
      },
    },
  },
  {
    name: 'Kama Ayurveda Kumkumadi Miraculous Night Fluid',
    badge: 'Royal Saffron Formula',
    commission: '10% – 15% Avg. Commission',
    merchant: 'Kama Ayurveda Flagship',
    data: {
      title: 'Kama Ayurveda Pure Kumkumadi Miraculous Beauty Ayurvedic Night Fluid',
      tagline: 'Classical 26-herb Ayurvedic formulation with Pure Kashmiri Saffron (Kesar), Sandalwood & Indian Lotus for radiant skin renewal.',
      category: 'triphala',
      price: 85.0,
      originalPrice: 105.0,
      currency: '$',
      affiliateUrl: 'https://www.kamaayurveda.com/products/kumkumadi-miraculous-beauty-fluid?ref=YOUR_TAG',
      merchantName: 'Kama Ayurveda Flagship',
      merchantDomain: 'kamaayurveda.com',
      merchantBadgeColor: 'bg-amber-500/10 text-amber-700 border-amber-300',
      rating: 4.9,
      reviewCount: 6890,
      imageUrl: 'https://images.unsplash.com/photo-1608248597359-0091219b6748?auto=format&fit=crop&w=800&q=80',
      badge: 'Royal Saffron Formula',
      originCountry: 'India',
      originFlag: '🇮🇳',
      couponCode: 'KESAR10',
      estimatedCommissionPercent: 10.0,
      knowledge: {
        keyTakeaways: [
          'Classical formulation from Ashtanga Hrudaya featuring genuine Kashmiri saffron.',
          '26 Ayurvedic herbs infused in pure cold-pressed sesame oil.',
          'Deeply brightens pigmentation and restores natural skin radiance.',
        ],
        whyBuy: 'The gold standard in botanical skin renewal, delivering radiant illumination without retinoids.',
        pros: [
          '100% natural and vegetarian elixir',
          'Visible radiance improvements in 21 days',
          'Bottle lasts 3-4 months with 3 nightly drops',
        ],
        cons: [
          'Luxury investment price point',
        ],
        specifications: {
          'Volume': '12 ml Glass Dropper Bottle',
          'Key Actives': 'Kashmiri Saffron, Sandalwood, Manjistha',
        },
        voltageCompatibility: 'Non-electrical topical beauty oil',
        warrantyWorldwide: '100% Authentic Sealed Manufacturer Guarantee',
        targetAudience: 'Holistic skincare enthusiasts seeking luxury organic radiance.',
        verifiedBuyerScore: 98,
        expertVerdict: 'Undisputed luxury benchmark in authentic Ayurvedic skincare.',
      },
    },
  },
  {
    name: 'Pure Hand-Hammered Copper Water Pitcher (Tamra Jal)',
    badge: '100% Pure Copper',
    commission: '7% – 9% Avg. Commission',
    merchant: 'Amazon Global / Vedic Home',
    data: {
      title: 'Hand-Hammered Pure Ayurvedic Copper Water Pitcher with Tumbler Set (Tamra Jal)',
      tagline: '100% heavy-gauge pure food-grade copper. Natural overnight water alkalizer and ionizer for dosha balance and digestive wellness.',
      category: 'brahmi',
      price: 44.0,
      originalPrice: 59.99,
      currency: '$',
      affiliateUrl: 'https://www.amazon.com/dp/B07DYP6Q34?tag=YOUR_TAG-20',
      merchantName: 'Amazon Global',
      merchantDomain: 'amazon.com',
      merchantBadgeColor: 'bg-amber-500/10 text-amber-700 border-amber-300',
      rating: 4.8,
      reviewCount: 3840,
      imageUrl: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
      badge: '100% Pure Copper',
      originCountry: 'India (Artisan Crafted)',
      originFlag: '🇮🇳',
      couponCode: 'COPPER10',
      estimatedCommissionPercent: 7.5,
      knowledge: {
        keyTakeaways: [
          'Ayurvedic Tamra Jal technique: resting drinking water overnight infuses micro-traces of copper.',
          'Natural oligodynamic antibacterial properties support digestive vitality and dosha balance.',
          'Heavy gauge copper handcrafted by master artisans with unlined, food-grade interior.',
        ],
        whyBuy: 'Heirloom replacement for plastic jugs, honoring the authentic Ayurvedic morning hydration practice.',
        pros: [
          '100% pure food-grade copper with zero lead, nickel, or inner lacquers',
          'Includes 1500ml pitcher and 2 matching tumblers',
          'Heirloom hand-hammered texture',
        ],
        cons: [
          'Naturally patinas over time; requires lemon and salt to polish',
        ],
        specifications: {
          'Capacity': '1500 ml Pitcher + 2x 300 ml Cups',
          'Purity': '99.7% Pure Heavy-Gauge Copper',
        },
        voltageCompatibility: 'Non-electrical artisanal drinkware',
        warrantyWorldwide: 'Lifetime Craftsmanship Guarantee',
        targetAudience: 'Yoga practitioners, wellness homes, and eco-conscious families.',
        verifiedBuyerScore: 96,
        expertVerdict: 'Exceptional artisan craftsmanship with authentic unlined Ayurvedic copper.',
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
                          <span className="text-amber-300 font-mono font-bold">${tmpl.data.price?.toFixed(2)}</span>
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
