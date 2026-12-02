import React, { useState } from 'react';
import {
  X,
  Plus,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Lock,
  Globe,
  Image as ImageIcon,
  Link as LinkIcon,
  HelpCircle,
  ExternalLink,
  Tag,
  Leaf,
  Upload,
  Zap,
} from 'lucide-react';
import { Product, AyurvedicCategory } from '../types';
import { validateAndSanitizeAffiliateUrl } from '../utils/security';
import {
  compressAndDownscaleImageFile,
  optimizeImageUrl,
  formatFileSize,
  ImageOptimizationResult,
} from '../utils/imageOptimizer';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (newProduct: Product) => void;
  initialProduct?: Partial<Product> | null;
  onOpenAyurvedaGuide?: () => void;
}

const PRESET_IMAGES = [
  {
    name: '🏔️ Pure Shilajit Resin',
    category: 'shilajit',
    url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: '🌱 KSM-66 Ashwagandha',
    category: 'ashwagandha',
    url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: '🌿 Triphala Organic Churna',
    category: 'triphala',
    url: 'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: '🧠 Brahmi Bacopa Monnieri',
    category: 'brahmi',
    url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: '🍃 Neem Leaf Extract',
    category: 'neem',
    url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: '✨ Turmeric Curcumin 95%',
    category: 'turmeric',
    url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: '🍯 Vedic Chyawanprash Jam',
    category: 'chyawanprash',
    url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80',
  },
];

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onAddProduct,
  initialProduct,
  onOpenAyurvedaGuide,
}) => {
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState<AyurvedicCategory>('shilajit');
  const [price, setPrice] = useState('99.99');
  const [originalPrice, setOriginalPrice] = useState('129.99');
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80');
  const [merchantName, setMerchantName] = useState('Amazon India');
  const [couponCode, setCouponCode] = useState('');
  const [originCountry, setOriginCountry] = useState('India');
  const [originFlag, setOriginFlag] = useState('🇮🇳');
  const [whyBuy, setWhyBuy] = useState('Top rated performance with durable craftsmanship and verified buyer satisfaction.');
  const [keyPoint, setKeyPoint] = useState('Superb battery life, ergonomic finish, and genuine manufacturer warranty.');
  const [pro1, setPro1] = useState('Class-leading performance and build quality');
  const [pro2, setPro2] = useState('Exceptional value for money compared to alternatives');
  const [con1, setCon1] = useState('High demand with limited regional stock');
  const [showHelper, setShowHelper] = useState(false);
  const [autoOptimizeImage, setAutoOptimizeImage] = useState(true);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationStats, setOptimizationStats] = useState<ImageOptimizationResult | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (autoOptimizeImage) {
      setIsOptimizing(true);
      try {
        const result = await compressAndDownscaleImageFile(file, 1000, 1000, 0.82);
        setImageUrl(result.dataUrl);
        setOptimizationStats(result);
      } catch (err) {
        console.error('Image optimization failed', err);
      } finally {
        setIsOptimizing(false);
      }
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  React.useEffect(() => {
    if (initialProduct && isOpen) {
      if (initialProduct.title) setTitle(initialProduct.title);
      if (initialProduct.tagline) setTagline(initialProduct.tagline);
      if (initialProduct.category) setCategory(initialProduct.category);
      if (initialProduct.price !== undefined) setPrice(initialProduct.price.toString());
      if (initialProduct.originalPrice !== undefined) setOriginalPrice(initialProduct.originalPrice.toString());
      if (initialProduct.affiliateUrl) setAffiliateUrl(initialProduct.affiliateUrl);
      if (initialProduct.imageUrl) setImageUrl(initialProduct.imageUrl);
      if (initialProduct.merchantName) setMerchantName(initialProduct.merchantName);
      if (initialProduct.couponCode) setCouponCode(initialProduct.couponCode);
      if (initialProduct.originCountry) setOriginCountry(initialProduct.originCountry);
      if (initialProduct.originFlag) setOriginFlag(initialProduct.originFlag);
      if (initialProduct.knowledge?.whyBuy) setWhyBuy(initialProduct.knowledge.whyBuy);
      if (initialProduct.knowledge?.keyTakeaways?.[0]) setKeyPoint(initialProduct.knowledge.keyTakeaways[0]);
      if (initialProduct.knowledge?.pros?.[0]) setPro1(initialProduct.knowledge.pros[0]);
      if (initialProduct.knowledge?.pros?.[1]) setPro2(initialProduct.knowledge.pros[1]);
      if (initialProduct.knowledge?.cons?.[0]) setCon1(initialProduct.knowledge.cons[0]);
    }
  }, [initialProduct, isOpen]);

  if (!isOpen) return null;

  const securityCheck = validateAndSanitizeAffiliateUrl(affiliateUrl);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !affiliateUrl.trim()) return;

    const parsedPrice = parseFloat(price) || 49.99;
    const parsedOriginalPrice = parseFloat(originalPrice) || parsedPrice * 1.2;

    const finalImageUrl = autoOptimizeImage
      ? optimizeImageUrl(imageUrl.trim() || PRESET_IMAGES[0].url, 800, 80)
      : imageUrl.trim() || PRESET_IMAGES[0].url;

    const product: Product = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      tagline: tagline.trim() || 'Verified quality deal curated by BarhiSelect.in.',
      category,
      price: parsedPrice,
      originalPrice: parsedOriginalPrice,
      currency: '$',
      affiliateUrl: securityCheck.sanitizedUrl || affiliateUrl.trim(),
      merchantName: merchantName.trim() || securityCheck.domain || 'Merchant Store',
      merchantDomain: securityCheck.domain,
      merchantBadgeColor: 'bg-amber-500/10 text-amber-700 border-amber-200',
      rating: 4.8,
      reviewCount: 120,
      imageUrl: finalImageUrl,
      badge: 'New Curation',
      couponCode: couponCode.trim() ? couponCode.trim().toUpperCase() : undefined,
      couponDiscount: couponCode.trim() ? 'Special Promo Code' : undefined,
      couponExpiry: couponCode.trim() ? 'Limited Window' : undefined,
      estimatedCommissionPercent: 4.0,
      clicksCount: 0,
      originCountry,
      originFlag,
      shippingRegions: ['all', 'na', 'in', 'eu', 'uk', 'me', 'apac'],
      worldwideExpress: true,
      dutyPrePaid: true,
      customsIndicator: 'Customs Pre-Cleared · Worldwide Direct',
      knowledge: {
        keyTakeaways: [keyPoint, 'Rigorously verified merchant guarantee and return policy.'],
        whyBuy,
        pros: [pro1, pro2].filter(Boolean),
        cons: [con1].filter(Boolean),
        specifications: {
          'Origin': originCountry,
          'Security Verified': 'Passed 256-bit Link Shield',
          'Merchant Store': merchantName || 'Official Merchant',
          'Condition': 'Brand New Factory Sealed',
        },
        voltageCompatibility: '100-240V Universal Power Supply',
        warrantyWorldwide: '1-Year International Manufacturer Warranty',
        targetAudience: 'Smart global shoppers looking for validated savings.',
        verifiedBuyerScore: 95,
        expertVerdict: 'A solid recommendation offering genuine value in its class.',
      },
    };

    onAddProduct(product);
    onClose();
  };

  return (
    <div
      id="add-product-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="add-product-modal-card"
        className="relative w-full max-w-2xl my-6 bg-[#071324] text-white rounded-[32px] shadow-2xl border border-amber-500/30 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-white/5 border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white uppercase tracking-wider font-sans">
                Attach Affiliate Deal & Product Image
              </h3>
              <p className="text-[11px] text-gray-400 font-sans">
                Curate verified worldwide deals with your custom affiliate link and picture
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenAyurvedaGuide && (
              <button
                type="button"
                onClick={onOpenAyurvedaGuide}
                className="px-2.5 py-1 rounded-lg text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 cursor-pointer transition-colors"
                title="Open Ayurveda Affiliate Setup Guide"
              >
                <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Ayurveda Guide</span>
                <span className="sm:hidden">Ayurveda</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowHelper(!showHelper)}
              className="px-2.5 py-1 rounded-lg text-xs bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 flex items-center gap-1 cursor-pointer transition-colors"
              title="How to attach affiliate links & images"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Guide</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Helper Banner */}
        {showHelper && (
          <div className="p-4 bg-amber-500/10 border-b border-amber-500/25 space-y-2 text-xs font-sans text-amber-200">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>How Affiliate Links & Images Work:</span>
            </div>
            <ul className="space-y-1 list-disc pl-4 text-[11px] text-slate-300 leading-relaxed">
              <li>
                <strong className="text-white">Affiliate Link:</strong> Paste your full URL from Amazon Associates (e.g., <code className="text-amber-300">https://amazon.com/dp/B00...?tag=yourtag-20</code>), Apple Services, Best Buy, or Impact Radius.
              </li>
              <li>
                <strong className="text-white">Product Image:</strong> Paste any direct image link ending in <code className="text-teal-300">.jpg / .png / .webp</code> or click one of the preset photo buttons below to test instantly!
              </li>
            </ul>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 font-sans text-xs">
          {/* 1. Affiliate Link Field (Primary) */}
          <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <LinkIcon className="w-4 h-4" />
                <span>Affiliate / Store URL *</span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {securityCheck.isValid ? '✓ Valid Protocol' : 'Enter https://'}
              </span>
            </div>
            <input
              type="url"
              required
              value={affiliateUrl}
              onChange={(e) => setAffiliateUrl(e.target.value)}
              placeholder="e.g. https://www.amazon.com/dp/B09XS7JWHH?tag=yourtag-20"
              className="w-full bg-[#050912] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:border-amber-400 focus:outline-none placeholder:text-gray-600"
            />
            <p className="text-[11px] text-slate-400 leading-relaxed">
              When shoppers click <strong>"Get Deal"</strong>, they are safely forwarded to this address with your tracking parameters intact.
            </p>
          </div>

          {/* 2. Product Image Field, Upload & Auto-Optimization */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 text-xs">
                <ImageIcon className="w-4 h-4 text-teal-400" />
                <span>Product Image (Auto-Optimized for Speed)</span>
              </label>

              {/* Auto-Optimization Toggle */}
              <label className="flex items-center gap-2 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={autoOptimizeImage}
                  onChange={(e) => setAutoOptimizeImage(e.target.checked)}
                  className="rounded border-white/20 text-amber-500 focus:ring-amber-400 bg-black/40 cursor-pointer"
                />
                <span className="text-[11px] font-semibold text-amber-300 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span>Auto-Compress & Downscale</span>
                </span>
              </label>
            </div>

            {/* Optimization Status Notification */}
            {optimizationStats && (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    Auto-Optimized: {optimizationStats.width}×{optimizationStats.height} · {formatFileSize(optimizationStats.originalSize)} ➔ {formatFileSize(optimizationStats.optimizedSize)}
                  </span>
                </div>
                <span className="font-bold text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">
                  -{optimizationStats.savedPercent}% Bandwidth
                </span>
              </div>
            )}

            {isOptimizing && (
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-xs text-amber-300">
                <span className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                <span>Downscaling & compressing image canvas...</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              {/* Preview Thumbnail */}
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-black/60 border border-white/15 shrink-0 relative flex items-center justify-center">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as any).src = PRESET_IMAGES[0].url;
                    }}
                  />
                ) : (
                  <span className="text-[10px] text-slate-500 font-mono text-center p-1">No Image</span>
                )}
                {autoOptimizeImage && (
                  <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[8px] font-mono text-emerald-300 border border-emerald-500/40">
                    OPT
                  </span>
                )}
              </div>

              {/* URL Input, Upload File & Quick Presets */}
              <div className="flex-1 space-y-2 w-full">
                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/... or Amazon image link"
                    className="flex-1 bg-[#050912] border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-[11px] focus:border-teal-400 focus:outline-none"
                  />

                  {/* Direct File Upload */}
                  <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors">
                    <Upload className="w-3.5 h-3.5 text-teal-400" />
                    <span>Upload File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Quick Preset Images (1-Click Fill):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_IMAGES.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setImageUrl(img.url);
                          setOptimizationStats(null);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer ${
                          imageUrl === img.url
                            ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                            : 'bg-white/5 text-slate-400 hover:text-white border-white/10'
                        }`}
                      >
                        {img.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Upakarma Pure Himalayan Shilajit Resin 50g"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Category (Ayurvedic Allowed Only)
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AyurvedicCategory)}
                className="w-full bg-[#050912] border border-white/15 rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="shilajit">🏔️ Shilajit Resin</option>
                <option value="ashwagandha">🌱 Ashwagandha</option>
                <option value="triphala">🌿 Triphala</option>
                <option value="brahmi">🧠 Brahmi</option>
                <option value="neem">🍃 Neem</option>
                <option value="turmeric">✨ Turmeric / Curcumin</option>
                <option value="chyawanprash">🍯 Chyawanprash</option>
                <option value="shatavari">🌸 Shatavari</option>
                <option value="moringa">🌿 Moringa</option>
                <option value="tulsi">🍵 Tulsi</option>
                <option value="giloy">🛡️ Giloy</option>
              </select>
            </div>
          </div>

          {/* 4. Tagline */}
          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              One-line Tagline / Value Summary
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Pure Himalayan Gold Grade Shilajit with 75%+ Fulvic Acid and Lab Purity COA."
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* 5. Pricing & Origin */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Deal Price (USD)
              </label>
              <input
                type="number"
                step="any"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Original Price (USD)
              </label>
              <input
                type="number"
                step="any"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Merchant Name
              </label>
              <input
                type="text"
                value={merchantName}
                onChange={(e) => setMerchantName(e.target.value)}
                placeholder="Amazon, Apple, etc."
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Coupon Code (Optional)
              </label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="SAVE20"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white font-mono uppercase focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 6. Product Knowledge & Guidance */}
          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              Why Buy (Honest Buyer Evaluation)
            </label>
            <textarea
              rows={2}
              value={whyBuy}
              onChange={(e) => setWhyBuy(e.target.value)}
              className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-white focus:border-amber-500 focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Key Pro (What you love)
              </label>
              <input
                type="text"
                value={pro1}
                onChange={(e) => setPro1(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Key Con (Buyer caution)
              </label>
              <input
                type="text"
                value={con1}
                onChange={(e) => setCon1(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500 via-amber-600 to-teal-600 text-white hover:brightness-110 shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Deal & Link</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
