import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  SlidersHorizontal,
  RotateCcw,
  Globe,
  Tag,
  Heart,
  Leaf,
  Check,
  Flame,
  Star,
  ArrowUpDown,
  Sparkles,
  Scale,
  ShieldCheck,
  Mail,
  BookOpen,
  LayoutGrid,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GlobalRegionInfo, CurrencyCode } from '../types';

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: readonly { id: string; name: string }[] | { id: string; name: string }[];
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  regions: readonly GlobalRegionInfo[] | GlobalRegionInfo[];
  selectedRegion: string;
  onSelectRegion: (id: any, currency?: CurrencyCode) => void;
  dealFilter: string;
  onSelectDealFilter: (filter: any) => void;
  sortBy: string;
  onSelectSortBy: (sort: any) => void;
  wishlistCount: number;
  totalFilteredCount: number;
  onResetAll: () => void;
  onOpenAyurvedaGuide: () => void;
  onOpenComparison?: () => void;
  onOpenPrivacy?: () => void;
  onOpenContact?: () => void;
  onOpenAboutUs?: () => void;
  onOpenAffiliateDisclosure?: () => void;
  onOpenShilajitGuide?: () => void;
  isOwnerUnlocked?: boolean;
  onOpenOwnerPortal?: () => void;
  onOpenOwnerAuth?: () => void;
  mobileFeedMode?: 'grid' | 'swipe';
  onSelectMobileFeedMode?: (mode: 'grid' | 'swipe') => void;
  dismissedCount?: number;
  onResetDismissed?: () => void;
}

export const MobileFilterDrawer: React.FC<MobileFilterDrawerProps> = ({
  isOpen,
  onClose,
  categories,
  selectedCategory,
  onSelectCategory,
  regions,
  selectedRegion,
  onSelectRegion,
  dealFilter,
  onSelectDealFilter,
  sortBy,
  onSelectSortBy,
  wishlistCount,
  totalFilteredCount,
  onResetAll,
  onOpenAyurvedaGuide,
  onOpenComparison,
  onOpenPrivacy,
  onOpenContact,
  onOpenAboutUs,
  onOpenAffiliateDisclosure,
  onOpenShilajitGuide,
  isOwnerUnlocked,
  onOpenOwnerPortal,
  onOpenOwnerAuth,
  mobileFeedMode = 'grid',
  onSelectMobileFeedMode,
  dismissedCount = 0,
  onResetDismissed,
}) => {
  const { user, isAuthenticated, openAuthModal, openProfileModal } = useAuth();

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const activeFiltersCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedRegion !== 'all' ? 1 : 0) +
    (dealFilter !== 'all' ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          {/* Backdrop */}
          <motion.div
            key="mobile-filter-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm cursor-pointer"
          />

          {/* Slide-out Drawer Panel */}
          <motion.div
            key="mobile-filter-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative w-[88vw] max-w-sm h-full bg-[#06111f] border-l border-white/10 shadow-2xl flex flex-col z-10 text-white font-sans"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0 bg-[#040a14]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-product-title text-base font-bold text-white flex items-center gap-1.5">
                    Filter & Refine
                    {activeFiltersCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[10px] font-mono font-bold">
                        {activeFiltersCount}
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-400">Worldwide Catalog Selection</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {activeFiltersCount > 0 && (
                  <button
                    onClick={onResetAll}
                    className="p-2 text-[11px] text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                    title="Reset all filters"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Filter Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5 no-scrollbar text-xs">
              {/* Member Profile / Auth Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 to-[#081220] border border-amber-500/25 shadow-md">
                {isAuthenticated && user ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-slate-950 shadow-sm"
                        style={{ backgroundColor: user.avatarColor || '#f59e0b' }}
                      >
                        {user.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-white text-xs">{user.name}</div>
                        <div className="text-[10px] text-amber-400">Curator Member</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        openProfileModal();
                      }}
                      className="px-2.5 py-1 text-[11px] font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/30 rounded-lg hover:bg-amber-500/25 transition-colors cursor-pointer"
                    >
                      Settings
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white text-xs">Curator Member Access</div>
                      <div className="text-[10px] text-slate-400">Sync wishlists & price alerts</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        openAuthModal('signin');
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 rounded-lg shadow-sm hover:brightness-110 transition-all cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Feed Style (Tinder Deck vs Grid) */}
              {onSelectMobileFeedMode && (
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-400" />
                      <span>Deal Feed Style</span>
                    </span>
                    <span className="text-[10px] text-amber-400 font-mono">
                      {mobileFeedMode === 'swipe' ? 'Tinder Deck' : 'Standard Grid'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectMobileFeedMode('grid')}
                      className={`py-2 px-3 rounded-xl font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        mobileFeedMode === 'grid'
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                          : 'bg-white/5 text-slate-300 hover:text-white border border-white/5'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Standard Grid</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectMobileFeedMode('swipe')}
                      className={`py-2 px-3 rounded-xl font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        mobileFeedMode === 'swipe'
                          ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold shadow-sm'
                          : 'bg-white/5 text-slate-300 hover:text-white border border-white/5'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5 text-amber-400" />
                      <span>Tinder Swipe</span>
                    </button>
                  </div>

                  {dismissedCount > 0 && onResetDismissed && (
                    <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{dismissedCount} deals dismissed</span>
                      <button
                        type="button"
                        onClick={onResetDismissed}
                        className="text-amber-400 hover:text-amber-300 underline font-semibold cursor-pointer"
                      >
                        Reset & restore
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 1. Market Shipping Regions */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-amber-400" />
                    <span>Target Region</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {regions.find((r) => r.id === selectedRegion)?.name || 'Worldwide'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {regions.map((r) => {
                    const isSelected = selectedRegion === r.id;
                    return (
                      <button
                        key={r.id}
                        onClick={() => onSelectRegion(r.id, r.currency)}
                        className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold shadow-sm'
                            : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span className="text-base">{r.flag}</span>
                        <div className="truncate">
                          <div className="truncate font-semibold text-[11px]">{r.name}</div>
                          {r.currency && (
                            <div className="text-[9px] font-mono text-slate-400">{r.currency}</div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Product Categories */}
              <div className="space-y-2.5 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Categories</span>
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {categories.find((c) => c.id === selectedCategory)?.name || 'All'}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {categories.map((cat) => {
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => onSelectCategory(cat.id)}
                        className={`py-2 px-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-sm'
                            : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="text-xs font-semibold">{cat.name}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-slate-950 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Deal Filters */}
              <div className="space-y-2.5 pt-3 border-t border-white/10">
                <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>Curated Filters</span>
                </span>

                <div className="grid grid-cols-1 gap-2">
                  {/* Active Coupons */}
                  <button
                    onClick={() => onSelectDealFilter(dealFilter === 'coupons' ? 'all' : 'coupons')}
                    className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                      dealFilter === 'coupons'
                        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-sm'
                        : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-amber-400" />
                      <span>Active Coupon Codes</span>
                    </div>
                    {dealFilter === 'coupons' && <Check className="w-3.5 h-3.5 text-slate-950" />}
                  </button>

                  {/* Worldwide Express */}
                  <button
                    onClick={() =>
                      onSelectDealFilter(dealFilter === 'worldwide' ? 'all' : 'worldwide')
                    }
                    className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                      dealFilter === 'worldwide'
                        ? 'bg-teal-500 text-slate-950 font-bold border-teal-400 shadow-sm'
                        : 'bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border-teal-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-teal-400" />
                      <span>Worldwide Express Shipping</span>
                    </div>
                    {dealFilter === 'worldwide' && <Check className="w-3.5 h-3.5 text-slate-950" />}
                  </button>

                  {/* Wishlist */}
                  <button
                    onClick={() =>
                      onSelectDealFilter(dealFilter === 'wishlist' ? 'all' : 'wishlist')
                    }
                    className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                      dealFilter === 'wishlist'
                        ? 'bg-rose-500 text-white font-bold border-rose-400 shadow-sm'
                        : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Heart
                        className={`w-4 h-4 ${
                          dealFilter === 'wishlist' ? 'fill-white text-white' : 'text-rose-400'
                        }`}
                      />
                      <span>Saved Wishlist ({wishlistCount})</span>
                    </div>
                    {dealFilter === 'wishlist' && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>

                  {/* Ayurveda Guide */}
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAyurvedaGuide();
                    }}
                    className="p-2.5 rounded-xl border bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30 flex items-center justify-between transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Leaf className="w-4 h-4 text-emerald-400" />
                      <span>Ayurveda Affiliate Guide</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono">Open →</span>
                  </button>

                  {/* Side-by-Side Comparison */}
                  {onOpenComparison && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenComparison();
                      }}
                      className="p-2.5 rounded-xl border bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30 flex items-center justify-between transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Scale className="w-4 h-4 text-amber-400" />
                        <span>Compare Products (Side-by-Side)</span>
                      </div>
                      <span className="text-[10px] text-amber-400 font-mono">Compare →</span>
                    </button>
                  )}

                  {/* Buying Guide & SEO FAQ */}
                  <a
                    href="#buying-guide-faq"
                    onClick={() => onClose()}
                    className="p-2.5 rounded-xl border bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30 flex items-center justify-between transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      <span>Buying Guide & SEO FAQ</span>
                    </div>
                    <span className="text-[10px] text-amber-400 font-mono">Guide →</span>
                  </a>

                  {/* About Us */}
                  {onOpenAboutUs && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenAboutUs();
                      }}
                      className="p-2.5 rounded-xl border bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 flex items-center justify-between transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>About Barhi Select (USA · UAE · India)</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">About →</span>
                    </button>
                  )}

                  {/* Contact Us */}
                  {onOpenContact && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenContact();
                      }}
                      className="p-2.5 rounded-xl border bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 flex items-center justify-between transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-teal-400" />
                        <span>Contact (tejasbhedre.2005@gmail.com)</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">Contact →</span>
                    </button>
                  )}

                  {/* Privacy Policy */}
                  {onOpenPrivacy && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenPrivacy();
                      }}
                      className="p-2.5 rounded-xl border bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 flex items-center justify-between transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Privacy Policy (Affiliate Cookies Only)</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">View →</span>
                    </button>
                  )}

                  {/* Best Shilajit Resin (USA 2026) Special Report */}
                  {onOpenShilajitGuide && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenShilajitGuide();
                      }}
                      className="p-2.5 rounded-xl border bg-gradient-to-r from-amber-500/15 via-teal-500/15 to-emerald-500/15 hover:brightness-110 text-amber-300 border-amber-500/40 flex items-center justify-between transition-all cursor-pointer shadow-sm"
                    >
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-amber-400" />
                        <span className="font-semibold text-slate-100">Best Shilajit Resin (USA 2026)</span>
                      </div>
                      <span className="text-[10px] text-amber-400 font-mono font-bold">Report →</span>
                    </button>
                  )}

                  {/* Affiliate Disclosure */}
                  {onOpenAffiliateDisclosure && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenAffiliateDisclosure();
                      }}
                      className="p-2.5 rounded-xl border bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30 flex items-center justify-between transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                        <span>Affiliate & Wellness Disclosure</span>
                      </div>
                      <span className="text-[10px] text-amber-400 font-mono">Legal →</span>
                    </button>
                  )}

                  {/* Owner Operations Portal (Mobile Access - strictly visible ONLY when owner unlocked) */}
                  {isOwnerUnlocked && onOpenOwnerPortal && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenOwnerPortal();
                      }}
                      className="p-3 rounded-xl border bg-gradient-to-r from-teal-500/20 via-emerald-500/20 to-amber-500/20 hover:brightness-125 text-emerald-300 border-emerald-500/40 flex items-center justify-between transition-all cursor-pointer shadow-md"
                    >
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                        <span>⚡ Owner Operations Portal</span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold">MANAGE →</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 4. Sort Ordering */}
              <div className="space-y-2.5 pt-3 border-t border-white/10">
                <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sort Order</span>
                </span>

                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    { id: 'featured', label: 'Featured Benchmark' },
                    { id: 'discount', label: 'Greatest Savings %' },
                    { id: 'rating', label: 'Highest Buyer Score' },
                    { id: 'price-low', label: 'Price: Low to High' },
                    { id: 'price-high', label: 'Price: High to Low' },
                  ].map((s) => {
                    const isSelected = sortBy === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => onSelectSortBy(s.id)}
                        className={`py-2 px-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-white/15 border-amber-500/50 text-amber-300 font-bold'
                            : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="text-xs">{s.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Bottom Pinned Bar */}
            <div className="p-4 border-t border-white/10 bg-[#040a14] shrink-0 space-y-2">
              <button
                onClick={onClose}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-[0.98] text-slate-950 font-sans font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 border border-amber-300/40 transition-all cursor-pointer"
              >
                <span>View {totalFilteredCount} Results</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
