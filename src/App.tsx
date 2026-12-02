import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Search,
  ArrowRight,
  ArrowUp,
  Crown,
  Tag,
  Star,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Bell,
  Share2,
  Copy,
  Check,
  Flame,
  ThumbsUp,
  Globe,
  Zap,
  Plane,
  DollarSign,
  ChevronDown,
  Layers,
  Award,
  X,
  Leaf,
  Upload,
  Heart,
  Lock,
  Unlock,
  Key,
  SlidersHorizontal,
  Scale,
  Mail,
  BookOpen,
  Info,
  FileText,
  Ban,
  LayoutDashboard,
  LayoutGrid,
  RotateCcw,
  Download,
} from 'lucide-react';
import { Product, AffiliateClickLog, CurrencyCode, GlobalRegion } from './types';
import { INITIAL_PRODUCTS } from './data/products';
import { BarhiSelectLogo } from './components/BarhiSelectLogo';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AffiliateClickModal } from './components/AffiliateClickModal';
import { AddProductModal } from './components/AddProductModal';
import { PriceAlertModal } from './components/PriceAlertModal';
import { ShareDealModal } from './components/ShareDealModal';
import { EarningsStatsModal } from './components/EarningsStatsModal';
import { AffiliateLinkGeneratorModal } from './components/AffiliateLinkGeneratorModal';
import { BrandAssetModal } from './components/BrandAssetModal';
import { GlobalStandardsModal } from './components/GlobalStandardsModal';
import { SecurityTrustBand } from './components/SecurityTrustBand';
import { SecurityAuditModal } from './components/SecurityAuditModal';
import { CurrencySwitchToast } from './components/CurrencySwitchToast';
import { ProductComparisonModal } from './components/ProductComparisonModal';
import { ComparisonTray } from './components/ComparisonTray';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { ContactModal } from './components/ContactModal';
import { AboutUsModal } from './components/AboutUsModal';
import { AffiliateDisclosureModal } from './components/AffiliateDisclosureModal';
import { AyurvedaAffiliateGuideModal } from './components/AyurvedaAffiliateGuideModal';
import { BulkImportModal } from './components/BulkImportModal';
import { WishlistModal } from './components/WishlistModal';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { useAuth } from './context/AuthContext';
import { TrendingSearchDropdown } from './components/TrendingSearchDropdown';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { OwnerPortalView } from './components/OwnerPortalView';
import { MobileFilterDrawer } from './components/MobileFilterDrawer';
import { BuyingGuideFaqSection } from './components/BuyingGuideFaqSection';
import { BestShilajitResinPage } from './components/BestShilajitResinPage';
import { PeacockFeather } from './components/PeacockFeather';
import { MobileSwipeDeck } from './components/MobileSwipeDeck';
import { QuickAddProductModal } from './components/QuickAddProductModal';
import { AccessSecurityToast } from './components/AccessSecurityToast';
import { CodeExportModal } from './components/CodeExportModal';
import {
  log10TapGestureSecurityEvent,
  subscribeToSecurityAlerts,
  AccessSecurityAlert,
} from './utils/security';
import { triggerHapticFeedback } from './utils/haptics';
import { getAmazonLink } from '../lib/affiliate.js';
import {
  CURRENCIES,
  GLOBAL_REGIONS,
  formatCurrencyPrice,
  convertPrice,
  getInitialCurrencyState,
  detectCurrencyFromIp,
  detectCurrencyFromBrowser,
  saveManualCurrencyOverride,
  clearManualCurrencyOverride,
  isManualCurrencyOverrideActive,
} from './utils/currency';
import { playPopSound } from './utils/audio';
import {
  logAffiliateClickActivity,
  logDealAddActivity,
  logBulkDealAddActivity,
  logDealUpdateActivity,
  logDealDeleteActivity,
} from './utils/activityLogs';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = [
  { id: 'all', name: 'All Curations' },
  { id: 'shilajit', name: '⛰️ Shilajit Resin' },
  { id: 'ashwagandha', name: '🌿 Ashwagandha' },
  { id: 'triphala', name: '🍃 Triphala' },
  { id: 'brahmi', name: '🧠 Brahmi' },
  { id: 'neem', name: '🌱 Neem' },
  { id: 'turmeric', name: '✨ Turmeric / Curcumin' },
  { id: 'chyawanprash', name: '🍯 Chyawanprash' },
  { id: 'shatavari', name: '🌸 Shatavari' },
  { id: 'moringa', name: '🥗 Moringa' },
  { id: 'tulsi', name: '🪔 Tulsi' },
  { id: 'giloy', name: '🛡️ Giloy' },
] as const;

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    const allowedCategories = [
      'shilajit',
      'ashwagandha',
      'triphala',
      'brahmi',
      'neem',
      'turmeric',
      'chyawanprash',
      'shatavari',
      'moringa',
      'tulsi',
      'giloy',
    ];

    try {
      // Clear out legacy non-Ayurvedic products from localStorage
      const saved = localStorage.getItem('barhiselect_products_ayur_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        const filtered = parsed.filter((p) => allowedCategories.includes(p.category));
        if (filtered.length > 0) return filtered;
      }
    } catch {}
    return INITIAL_PRODUCTS;
  });

  const [clickLogs, setClickLogs] = useState<AffiliateClickLog[]>(() => {
    try {
      const saved = localStorage.getItem('barhiselect_click_logs_v2');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}
    return [];
  });

  // Global Multi-Currency State (Auto-detection by IP / Browser Locale with Manual Override)
  const [initialCurrencyData] = useState(() => getInitialCurrencyState());
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrencyData.currency);
  const [isAutoDetected, setIsAutoDetected] = useState<boolean>(initialCurrencyData.isAutoDetected);
  const [detectionSource, setDetectionSource] = useState<string>(initialCurrencyData.detectionSource);

  // Global Region Market Filter
  const [selectedRegion, setSelectedRegion] = useState<GlobalRegion>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined' && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const cat = params.get('category');
        if (
          cat &&
          [
            'shilajit',
            'ashwagandha',
            'triphala',
            'brahmi',
            'neem',
            'turmeric',
            'chyawanprash',
            'shatavari',
            'moringa',
            'tulsi',
            'giloy',
          ].includes(cat.toLowerCase())
        ) {
          return cat.toLowerCase();
        }
      }
    } catch {}
    return 'all';
  });
  const [dealFilter, setDealFilter] = useState<'all' | 'coupons' | 'featured' | 'worldwide' | 'under200' | 'wishlist'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'discount' | 'price-low' | 'price-high' | 'rating'>('featured');
  const [spotlightCouponCopied, setSpotlightCouponCopied] = useState<boolean>(false);

  // Wishlist State (Synced to localStorage with strict Ayurvedic validation)
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      localStorage.removeItem('barhiselect_wishlist_v1'); // Purge stale legacy wishlist items
      const saved = localStorage.getItem('barhiselect_wishlist_ayur_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validIds = new Set(INITIAL_PRODUCTS.map((p) => p.id));
          return parsed.filter((id: string) => validIds.has(id));
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  // User Authentication & Session Hook
  const { user, syncWishlist, recordDealClick } = useAuth();

  // Merge user's synchronized wishlist with local state upon sign-in (strictly filtered for Ayurveda)
  useEffect(() => {
    if (user && Array.isArray(user.wishlistProductIds) && user.wishlistProductIds.length > 0) {
      const validIds = new Set(INITIAL_PRODUCTS.map((p) => p.id));
      const cleanUserIds = user.wishlistProductIds.filter((id: string) => validIds.has(id));
      setWishlistIds((prev) => Array.from(new Set([...prev, ...cleanUserIds])));
    }
  }, [user]);

  // Mobile Product Feed Mode ('grid' vs 'swipe' Tinder-style deck)
  const [mobileFeedMode, setMobileFeedMode] = useState<'grid' | 'swipe'>('grid');

  // Dismissed Deal IDs (allows swiping left to dismiss deals in mobile feed)
  const [dismissedProductIds, setDismissedProductIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('barhiselect_dismissed_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('barhiselect_dismissed_v1', JSON.stringify(dismissedProductIds));
    } catch {}
  }, [dismissedProductIds]);

  // Modals state
  const [affiliateModalProduct, setAffiliateModalProduct] = useState<Product | null>(null);
  const [detailModalProduct, setDetailModalProduct] = useState<Product | null>(null);
  const [priceAlertProduct, setPriceAlertProduct] = useState<Product | null>(null);
  const [shareProduct, setShareProduct] = useState<Product | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEarningsModalOpen, setIsEarningsModalOpen] = useState(false);
  const [isLinkGenModalOpen, setIsLinkGenModalOpen] = useState(false);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isGlobalStandardsModalOpen, setIsGlobalStandardsModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [isCurrencyToastVisible, setIsCurrencyToastVisible] = useState(false);
  const [isPrivacyPolicyOpen, setIsPrivacyPolicyOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isAboutUsOpen, setIsAboutUsOpen] = useState(false);
  const [isAffiliateDisclosureOpen, setIsAffiliateDisclosureOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isCodeExportOpen, setIsCodeExportOpen] = useState(false);
  const prevCurrencyRef = useRef<CurrencyCode>(currency);

  // Side-by-Side Comparison Modal & Selection State
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [comparisonProductA, setComparisonProductA] = useState<Product | null>(null);
  const [comparisonProductB, setComparisonProductB] = useState<Product | null>(null);
  const [selectedComparisonIds, setSelectedComparisonIds] = useState<string[]>([]);

  const handleOpenComparison = (prodA?: Product, prodB?: Product) => {
    if (prodA) setComparisonProductA(prodA);
    if (prodB) setComparisonProductB(prodB);
    setIsComparisonModalOpen(true);
    playPopSound();
  };

  const handleToggleCompare = (product: Product) => {
    playPopSound();
    setSelectedComparisonIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 2) {
        // Swap out the second product so user now compares product 1 with product 3
        return [prev[0], product.id];
      }
      return [...prev, product.id];
    });
  };

  const handleRemoveComparisonProduct = (productId: string) => {
    playPopSound();
    setSelectedComparisonIds((prev) => prev.filter((id) => id !== productId));
  };

  const handleClearComparison = () => {
    playPopSound();
    setSelectedComparisonIds([]);
  };

  const handleCompareNow = () => {
    if (selectedComparisonIds.length === 2) {
      const prodA = products.find((p) => p.id === selectedComparisonIds[0]);
      const prodB = products.find((p) => p.id === selectedComparisonIds[1]);
      if (prodA && prodB) {
        handleOpenComparison(prodA, prodB);
      }
    }
  };

  // Manual currency selection handler (locks manual override preference)
  const handleSelectCurrencyManual = (newCurrency: CurrencyCode) => {
    saveManualCurrencyOverride(newCurrency);
    setIsAutoDetected(false);
    setDetectionSource('User Manual Selection');
    setCurrency(newCurrency);
    setIsCurrencyToastVisible(true);
    playPopSound();
  };

  // Reset currency override and re-run auto-detection
  const handleResetCurrencyAutoDetect = () => {
    clearManualCurrencyOverride();
    const detected = detectCurrencyFromBrowser();
    setCurrency(detected.currency);
    setIsAutoDetected(true);
    setDetectionSource(detected.detail);
    setIsCurrencyToastVisible(true);
    playPopSound();

    detectCurrencyFromIp(3000)
      .then((ipRes) => {
        if (ipRes && !isManualCurrencyOverrideActive()) {
          setCurrency(ipRes.currency);
          setIsAutoDetected(true);
          setDetectionSource(`IP Geolocation (${ipRes.countryCode})`);
        }
      })
      .catch(() => {});
  };

  // Keep USD ($) as default for global visitors unless manually changed via currency selector

  // Trigger currency notification when user changes currency
  useEffect(() => {
    if (prevCurrencyRef.current !== currency) {
      prevCurrencyRef.current = currency;
      setIsCurrencyToastVisible(true);
      playPopSound();
    }
  }, [currency]);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isAyurvedaGuideOpen, setIsAyurvedaGuideOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
  const [isMobileFilterDrawerOpen, setIsMobileFilterDrawerOpen] = useState(false);
  const [prefilledAddProduct, setPrefilledAddProduct] = useState<Partial<Product> | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Scroll listener for floating Back to Top button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Owner Access State ("Do not show anyone bulk click buttons except me in live website")
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState<boolean>(() => {
    try {
      // 1. Check URL parameters for instant 1-tap owner unlock
      if (typeof window !== 'undefined' && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const ownerParam = params.get('owner');
        const keyParam = params.get('key');
        const adminParam = params.get('admin');
        const portalParam = params.get('portal');
        if (
          ownerParam === 'tejas' ||
          ownerParam === 'true' ||
          keyParam === 'tejas2026' ||
          adminParam === 'true' ||
          portalParam === 'owner' ||
          portalParam === 'admin'
        ) {
          localStorage.setItem('barhiselect_admin_unlocked', 'true');
          return true;
        }
      }
      // 2. Check localStorage session
      return localStorage.getItem('barhiselect_admin_unlocked') === 'true';
    } catch {
      return false;
    }
  });

  const [ownerStatusToast, setOwnerStatusToast] = useState<string | null>(null);

  useEffect(() => {
    if (ownerStatusToast) {
      const timer = setTimeout(() => setOwnerStatusToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [ownerStatusToast]);

  const [globalSecurityAlert, setGlobalSecurityAlert] = useState<AccessSecurityAlert | null>(null);

  // Real-time Access Security alert listener (10-tap gesture, invalid secret attempts)
  useEffect(() => {
    const unsubscribe = subscribeToSecurityAlerts((alert) => {
      setGlobalSecurityAlert(alert);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (globalSecurityAlert) {
      const timer = setTimeout(() => setGlobalSecurityAlert(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [globalSecurityAlert]);

  const handleLockOwnerSession = () => {
    localStorage.removeItem('barhiselect_admin_unlocked');
    setIsOwnerUnlocked(false);
    setIsOwnerPortalOpen(false);
    setIsBulkImportOpen(false);
    setIsQuickAddOpen(false);
    setIsAddModalOpen(false);
    setIsOwnerAuthModalOpen(false);
    triggerHapticFeedback('medium');
    setOwnerStatusToast('🔒 Owner Session Locked: Switched to 100% Public Visitor View');
  };

  const handleUnlockOwnerSession = () => {
    localStorage.setItem('barhiselect_admin_unlocked', 'true');
    setIsOwnerUnlocked(true);
    triggerHapticFeedback('medium');
    setOwnerStatusToast('🔓 Owner Access Verified: Curator Controls & Bulk Add Enabled');
  };

  const [isOwnerPortalOpen, setIsOwnerPortalOpen] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const isUnlocked = localStorage.getItem('barhiselect_admin_unlocked') === 'true';
        if (!isUnlocked) return false;
        if (window.location.search) {
          const params = new URLSearchParams(window.location.search);
          return params.get('portal') === 'owner' || params.get('portal') === 'admin';
        }
      }
    } catch {}
    return false;
  });

  // Dedicated Best Shilajit Resin in USA (2026) Page State & Routing (/best-shilajit-resin-usa)
  const [isShilajitGuideOpen, setIsShilajitGuideOpen] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const pathname = window.location.pathname.toLowerCase();
        const params = new URLSearchParams(window.location.search);
        return (
          pathname.includes('best-shilajit-resin-usa') ||
          params.get('page') === 'best-shilajit-resin-usa' ||
          params.get('guide') === 'shilajit'
        );
      }
    } catch {}
    return false;
  });

  const navigateToShilajitGuide = () => {
    setIsShilajitGuideOpen(true);
    try {
      window.history.pushState(null, '', '/best-shilajit-resin-usa');
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToHomeFromShilajit = () => {
    setIsShilajitGuideOpen(false);
    try {
      window.history.pushState(null, '', '/');
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Listen to browser Back/Forward (popstate) buttons for /best-shilajit-resin-usa
  useEffect(() => {
    const handlePopState = () => {
      try {
        if (typeof window !== 'undefined') {
          const pathname = window.location.pathname.toLowerCase();
          const params = new URLSearchParams(window.location.search);
          const isShilajit =
            pathname.includes('best-shilajit-resin-usa') ||
            params.get('page') === 'best-shilajit-resin-usa' ||
            params.get('guide') === 'shilajit';
          setIsShilajitGuideOpen(isShilajit);
        }
      } catch {}
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [isOwnerAuthModalOpen, setIsOwnerAuthModalOpen] = useState(false);
  const [logoClickCount, setLogoClickCount] = useState(0);

  // Reset logo clicks after 2.5s of inactivity so normal visitors never trigger owner modal
  useEffect(() => {
    if (logoClickCount > 0) {
      const timer = setTimeout(() => setLogoClickCount(0), 2500);
      return () => clearTimeout(timer);
    }
  }, [logoClickCount]);

  // Covert Owner Hotkey (Ctrl+Shift+O / Cmd+Shift+O) and URL Hash listener (#owner)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Secret key combo: Ctrl+Shift+O or Cmd+Shift+O (Covert Owner Access)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'O' || e.key === 'o')) {
        e.preventDefault();
        setIsOwnerAuthModalOpen(true);
      }
    };

    const handleUrlCheck = () => {
      try {
        if (typeof window !== 'undefined') {
          const hash = window.location.hash.toLowerCase();
          const search = new URLSearchParams(window.location.search);
          const isOwnerRequested =
            hash === '#owner' ||
            hash === '#admin' ||
            search.get('owner') === 'true' ||
            search.get('owner') === '1' ||
            search.get('admin') === 'true' ||
            search.get('admin') === '1' ||
            search.get('portal') === 'owner' ||
            search.get('portal') === 'admin';

          if (isOwnerRequested) {
            const isUnlocked = localStorage.getItem('barhiselect_admin_unlocked') === 'true';
            if (isUnlocked) {
              setIsOwnerPortalOpen(true);
            } else {
              setIsOwnerAuthModalOpen(true);
            }
          }
        }
      } catch {}
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('hashchange', handleUrlCheck);
    handleUrlCheck();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', handleUrlCheck);
    };
  }, []);

  // Sync wishlist to local storage (strictly Ayurvedic)
  useEffect(() => {
    try {
      localStorage.setItem('barhiselect_wishlist_ayur_v2', JSON.stringify(wishlistIds));
      localStorage.removeItem('barhiselect_wishlist_v1');
    } catch {}
  }, [wishlistIds]);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem('barhiselect_products_v4', JSON.stringify(products));
      localStorage.setItem('barhiselect_products_v3', JSON.stringify(products));
    } catch {}
  }, [products]);

  // Dynamic Category SEO & Canonical Tag Synchronization for 'Luxury Curated Deals'
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const CATEGORY_SEO_MAP: Record<string, { title: string; desc: string; canonical: string }> = {
      all: {
        title: 'Barhi Select - Authentic Ayurvedic Botanicals',
        desc: 'Curated directory of authentic Ayurvedic formulations, Himalayan Shilajit resin, and traditional botanical wellness with verified purity metrics.',
        canonical: 'https://barhiselect.in/',
      },
      shilajit: {
        title: 'Pure Himalayan Shilajit Resin – Barhi Select',
        desc: 'Lab-tested 85%+ Fulvic Acid Gold Grade Himalayan Shilajit Resin with verified heavy-metal testing and direct merchant verification.',
        canonical: 'https://barhiselect.in/?category=shilajit',
      },
      ashwagandha: {
        title: 'Organic KSM-66 Ashwagandha Root Extract – Barhi Select',
        desc: 'Full-spectrum 600mg KSM-66 Ashwagandha root extract for stress resilience, calm vitality, and restful sleep for conscious consumers.',
        canonical: 'https://barhiselect.in/?category=ashwagandha',
      },
      triphala: {
        title: 'Traditional Organic Triphala Churna & Extract – Barhi Select',
        desc: 'Classical 3-Fruit Ayurvedic Rasayana (Amla, Haritaki, Bibhitaki) for gentle bowel regularity, gut microbiome balance, and natural internal detox.',
        canonical: 'https://barhiselect.in/?category=triphala',
      },
      brahmi: {
        title: 'Pure Organic Brahmi (Bacopa Monnieri) – Barhi Select',
        desc: 'Traditional Medhya Rasayana cognitive tonic standardized to 50% bacosides for mental alertness, memory consolidation, and calm focus.',
        canonical: 'https://barhiselect.in/?category=brahmi',
      },
      turmeric: {
        title: 'High-Potency Organic Turmeric Curcumin (95% Curcuminoids) – Barhi Select',
        desc: 'Standardized 95% curcuminoids paired with BioPerine black pepper extract for 2000% enhanced absorption and joint inflammation relief.',
        canonical: 'https://barhiselect.in/?category=turmeric',
      },
      chyawanprash: {
        title: 'Authentic Classical Vedic Chyawanprash – Barhi Select',
        desc: 'Ancient 50-herb Ayurvedic Rasayana prepared with wild forest amla, A2 desi cow ghee, and raw honey according to Charaka Samhita.',
        canonical: 'https://barhiselect.in/?category=chyawanprash',
      },
      neem: {
        title: 'Pure Organic Neem Leaf & Bark – Barhi Select',
        desc: 'Classical Ayurvedic blood cleanser and skin clarifier (Azadirachta Indica) for blemishes, Pitta cooling, and internal cellular purification.',
        canonical: 'https://barhiselect.in/?category=neem',
      },
      shatavari: {
        title: 'Organic Shatavari Root Extract – Barhi Select',
        desc: 'Classical Ayurvedic Queen of Herbs (Asparagus Racemosus) for female hormonal balance, reproductive vitality, and soothing rejuvenation.',
        canonical: 'https://barhiselect.in/?category=shatavari',
      },
      moringa: {
        title: 'Raw Organic Moringa Leaf Superfood – Barhi Select',
        desc: 'Shade-dried organic drumstick leaf with 92 nutrients, 46 antioxidants, and natural iron for plant-based cellular nutrition.',
        canonical: 'https://barhiselect.in/?category=moringa',
      },
      tulsi: {
        title: 'Organic Sacred Tulsi (Holy Basil) – Barhi Select',
        desc: 'Proprietary adaptogenic blend of Krishna, Rama, and Vana Tulsi for respiratory lung ease, seasonal defense, and emotional uplift.',
        canonical: 'https://barhiselect.in/?category=tulsi',
      },
      giloy: {
        title: 'Pure Organic Giloy (Guduchi Amrita) – Barhi Select',
        desc: 'Ayurvedic nectar of immortality (Tinospora Cordifolia) for platelet support, master immunomodulation, and seasonal defense.',
        canonical: 'https://barhiselect.in/?category=giloy',
      },
    };

    const targetSeo = CATEGORY_SEO_MAP[selectedCategory] || CATEGORY_SEO_MAP.all;

    // 1. Update Document Title
    document.title = targetSeo.title;

    // 2. Update Primary Meta Description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', targetSeo.desc);
    }

    // 3. Update OpenGraph Description & URL
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', targetSeo.desc);
    }
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute('content', targetSeo.canonical);
    }

    // 4. Update Twitter Description & URL
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) {
      twDesc.setAttribute('content', targetSeo.desc);
    }
    const twUrl = document.querySelector('meta[name="twitter:url"]');
    if (twUrl) {
      twUrl.setAttribute('content', targetSeo.canonical);
    }

    // 5. Update Canonical Link Element
    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (canonicalTag) {
      canonicalTag.setAttribute('href', targetSeo.canonical);
    } else {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      canonicalTag.setAttribute('href', targetSeo.canonical);
      document.head.appendChild(canonicalTag);
    }

    // 6. Deep URL Query Sync (without refreshing page)
    try {
      if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        if (selectedCategory === 'all') {
          url.searchParams.delete('category');
        } else {
          url.searchParams.set('category', selectedCategory);
        }
        window.history.replaceState({}, '', url.toString());
      }
    } catch {}
  }, [selectedCategory]);

  // Auto-fix in layout: Ensure all amazon.in links carry official affiliate tag
  useEffect(() => {
    const autoFixAmazonLinks = () => {
      document.querySelectorAll('a[href*="amazon.in"]').forEach((a) => {
        try {
          let u = new URL((a as HTMLAnchorElement).href);
          u.searchParams.set('tag', 'barhiselect02-21');
          (a as HTMLAnchorElement).href = u.toString();
        } catch {}
      });
    };

    autoFixAmazonLinks();

    const observer = new MutationObserver(() => {
      autoFixAmazonLinks();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('barhiselect_click_logs_v2', JSON.stringify(clickLogs));
    } catch {}
  }, [clickLogs]);

  useEffect(() => {
    try {
      localStorage.setItem('barhiselect_currency_v1', currency);
    } catch {}
  }, [currency]);

  // Deep-link resolution: Auto-open product detail modal if ?product={id} is in URL
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const prodId = params.get('product');
      if (prodId) {
        const match = products.find((p) => p.id === prodId);
        if (match) {
          setDetailModalProduct(match);
        }
      }
    } catch {}
  }, []);

  // Sync browser URL with currently opened product for seamless social link sharing
  useEffect(() => {
    try {
      const currentUrl = new URL(window.location.href);
      if (detailModalProduct) {
        currentUrl.searchParams.set('product', detailModalProduct.id);
        window.history.replaceState({}, '', currentUrl.toString());
      } else {
        if (currentUrl.searchParams.has('product')) {
          currentUrl.searchParams.delete('product');
          window.history.replaceState({}, '', currentUrl.toString());
        }
      }
    } catch {}
  }, [detailModalProduct]);

  // Handle Affiliate Buy Click -> Opens clean redirect modal
  const handleBuyClick = (product: Product) => {
    const finalUrl = product.asin
      ? getAmazonLink(product.asin, currency)
      : (product.affiliateUrl && (product.affiliateUrl.includes('amazon') || product.affiliateUrl.startsWith('B0'))
          ? getAmazonLink(product.affiliateUrl, currency)
          : product.affiliateUrl);

    const newLog: AffiliateClickLog = {
      id: `click-${Date.now()}`,
      productId: product.id,
      productTitle: product.title,
      merchantName: product.merchantName,
      destinationUrl: finalUrl,
      timestamp: new Date().toISOString(),
      isSecure: true,
      couponApplied: product.couponCode,
      commissionEstimate: (product.price * (product.estimatedCommissionPercent || 3.5)) / 100,
      currencyCode: currency,
    };

    setClickLogs((prev) => [newLog, ...prev.slice(0, 49)]);

    // Log to System Activity Log
    try {
      logAffiliateClickActivity(product, finalUrl, currency);
    } catch {}

    // Record to user's personalized click history if logged in
    try {
      recordDealClick(product.id, product.title, product.merchantName);
    } catch {}

    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, clicksCount: (p.clicksCount || 0) + 1 } : p))
    );

    setAffiliateModalProduct({
      ...product,
      affiliateUrl: finalUrl,
    });
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    try {
      logDealAddActivity(newProduct, 'manual');
    } catch {}
  };

  const handleBulkAddProducts = (newProducts: Product[]) => {
    setProducts((prev) => [...newProducts, ...prev]);
    try {
      logBulkDealAddActivity(
        newProducts.length,
        newProducts[0]?.category || 'General',
        'ASIN Batch'
      );
    } catch {}
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    setDetailModalProduct(updatedProduct);
    try {
      logDealUpdateActivity(updatedProduct);
    } catch {}
  };

  const handleDeleteProduct = (productId: string) => {
    const toDelete = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    playPopSound();
    if (toDelete) {
      try {
        logDealDeleteActivity(productId, toDelete.title);
      } catch {}
    }
  };

  const handleReplaceAllProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
    try {
      localStorage.setItem('barhiselect_products_v4', JSON.stringify(newProducts));
      logBulkDealAddActivity(
        newProducts.length,
        'All Categories',
        'Google Sheets Sync'
      );
    } catch {}
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const updated = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      if (!exists) {
        playPopSound();
      }
      try {
        syncWishlist(updated);
      } catch {}
      return updated;
    });
  };

  const handleClearWishlist = () => {
    setWishlistIds([]);
    try {
      syncWishlist([]);
    } catch {}
  };

  const handleDismissProduct = (productId: string) => {
    setDismissedProductIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
  };

  const handleUndoDismiss = (product: Product) => {
    setDismissedProductIds((prev) => prev.filter((id) => id !== product.id));
  };

  const handleResetDismissed = () => {
    setDismissedProductIds([]);
    playPopSound();
    triggerHapticFeedback('medium');
  };

  const wishlistProducts = useMemo(() => {
    return products.filter((p) => wishlistIds.includes(p.id));
  }, [products, wishlistIds]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'all') count++;
    if (selectedRegion !== 'all') count++;
    if (dealFilter !== 'all') count++;
    if (sortBy !== 'featured') count++;
    return count;
  }, [selectedCategory, selectedRegion, dealFilter, sortBy]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Amazon SKU Availability Shield: strictly hide products flagged/hidden by Owner
        if (p.hidden && !isOwnerUnlocked) return false;

        // Dismissed deals filter (users can dismiss via left swipe)
        if (dismissedProductIds.includes(p.id) && dealFilter !== 'wishlist') {
          return false;
        }

        // Category filter
        const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;

        // Region filter
        const matchesRegion =
          selectedRegion === 'all' ||
          (p.shippingRegions && p.shippingRegions.includes(selectedRegion));

        // Deal filter
        let matchesDealFilter = true;
        if (dealFilter === 'coupons') matchesDealFilter = Boolean(p.couponCode);
        if (dealFilter === 'featured') matchesDealFilter = Boolean(p.featured);
        if (dealFilter === 'worldwide') matchesDealFilter = Boolean(p.worldwideExpress);
        if (dealFilter === 'under200') matchesDealFilter = p.price < 200;
        if (dealFilter === 'wishlist') matchesDealFilter = wishlistIds.includes(p.id);

        // Search query
        const q = searchQuery.toLowerCase().trim();
        if (!q) return matchesCat && matchesRegion && matchesDealFilter;

        const matchesQuery =
          p.title.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.merchantName.toLowerCase().includes(q) ||
          p.originCountry.toLowerCase().includes(q) ||
          (p.couponCode && p.couponCode.toLowerCase().includes(q)) ||
          p.knowledge.keyTakeaways.some((k) => k.toLowerCase().includes(q));

        return matchesCat && matchesRegion && matchesDealFilter && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === 'discount') {
          const discA = (a.originalPrice - a.price) / a.originalPrice;
          const discB = (b.originalPrice - b.price) / b.originalPrice;
          return discB - discA;
        }
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [products, selectedCategory, selectedRegion, dealFilter, searchQuery, sortBy, isOwnerUnlocked, dismissedProductIds, wishlistIds]);

  // Spotlight Deal (Deal of the Day)
  const spotlightDeal = useMemo(() => {
    return (
      products.find((p) => p.featured && !p.hidden && p.inStock !== false) ||
      products.find((p) => !p.hidden && p.inStock !== false) ||
      products[0]
    );
  }, [products]);

  const spotlightDiscount = spotlightDeal
    ? Math.round(((spotlightDeal.originalPrice - spotlightDeal.price) / spotlightDeal.originalPrice) * 100)
    : 0;

  const handleCopySpotlightCoupon = () => {
    if (!spotlightDeal?.couponCode) return;
    navigator.clipboard.writeText(spotlightDeal.couponCode);
    setSpotlightCouponCopied(true);
    setTimeout(() => setSpotlightCouponCopied(false), 2000);
  };

  const activeCurrencyConfig = CURRENCIES[currency] || CURRENCIES.USD;

  if (isOwnerPortalOpen && isOwnerUnlocked) {
    return (
      <OwnerPortalView
        products={products}
        onAddProduct={handleAddProduct}
        onBulkAddProducts={handleBulkAddProducts}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onReplaceAllProducts={handleReplaceAllProducts}
        clickLogs={clickLogs}
        currency={currency}
        onClosePortal={() => setIsOwnerPortalOpen(false)}
        onLockSession={handleLockOwnerSession}
      />
    );
  }

  if (isShilajitGuideOpen) {
    return (
      <BestShilajitResinPage
        onBackToHome={navigateToHomeFromShilajit}
        currency={currency}
        onSelectCurrency={handleSelectCurrencyManual}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050912] text-white flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950 relative overflow-x-hidden">
      {/* Subtle luxury ambient glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[650px] h-[450px] bg-amber-500/10 rounded-full blur-[150px]" />
        <div className="absolute top-1/3 right-1/4 w-[550px] h-[450px] bg-teal-500/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-10 left-1/3 w-[600px] h-[350px] bg-indigo-500/10 rounded-full blur-[160px]" />
      </div>

      {/* Clean Static Global Wellness Directory Bar */}
      <div className="bg-[#020610] text-amber-200/95 text-[10px] sm:text-xs py-1.5 px-3 sm:px-6 border-b border-amber-500/15 relative z-40 font-sans">
        <div className="max-w-7xl mx-auto flex items-center justify-center text-center">
          <p className="font-mono font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[9.5px] sm:text-[11px] text-amber-300/95 leading-snug">
            CURATED AYURVEDIC DIRECTORY • GLOBAL WELLNESS STANDARDS
          </p>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#050912]/90 backdrop-blur-2xl border-b border-white/10 shadow-2xl relative">
        {/* Subtle Top Gold Shimmer Line */}
        <div className="h-[1px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent w-full absolute top-0 left-0" />

        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo & Wordmark */}
          <div
            className="flex items-center cursor-pointer shrink-0 transition-transform active:scale-95 select-none"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedRegion('all');
              setDealFilter('all');
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });

              // Secret owner gateway: Tap 5 to 10 times in a row
              setLogoClickCount((prev) => {
                const next = prev + 1;
                triggerHapticFeedback('selection');
                if (next >= 5) {
                  setIsOwnerAuthModalOpen(true);
                  triggerHapticFeedback('medium');
                }
                if (next >= 10) {
                  // Real-time 10-tap logo gesture detected: logs IP & timestamp and triggers security alert toast
                  log10TapGestureSecurityEvent();
                  triggerHapticFeedback('warning');
                  return 0;
                }
                return next;
              });
            }}
            title="Barhi Select Home"
          >
            <BarhiSelectLogo
              size="md"
              subtitle="Worldwide Curated Selections"
            />
          </div>

          {/* Desktop Search Bar with Trending Dropdown */}
          <div className="flex-1 max-w-md hidden md:block relative">
            <div className="relative flex items-center">
              <input
                id="search-input"
                type="text"
                value={searchQuery}
                onFocus={() => setIsDesktopSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDesktopSearchOpen(true);
                }}
                placeholder="Search Shilajit, Ashwagandha, Triphala, brands..."
                className="w-full pl-9 pr-14 py-2.5 text-xs bg-white/5 border border-white/15 focus:border-amber-500/80 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/40 transition-all font-sans shadow-inner"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-slate-400 hover:text-white p-1 rounded cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="absolute right-2.5 pointer-events-none text-[9px] font-mono text-slate-500 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 hidden lg:inline-block">
                  ⌘K
                </span>
              )}
            </div>

            <TrendingSearchDropdown
              searchQuery={searchQuery}
              isOpen={isDesktopSearchOpen}
              currency={currency}
              products={products}
              onSelectQuery={(q) => {
                setSearchQuery(q);
                setIsDesktopSearchOpen(false);
              }}
              onSelectCategory={(catId) => {
                setSelectedCategory(catId);
                setIsDesktopSearchOpen(false);
              }}
              onSelectProduct={(prod) => {
                setDetailModalProduct(prod);
                setIsDesktopSearchOpen(false);
              }}
              onClose={() => setIsDesktopSearchOpen(false)}
            />
          </div>

          {/* Right Header Controls: Clean & Mobile-Safe Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Currency Selector Pill */}
            <div className="relative">
              <button
                onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                className="h-8 sm:h-9 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white flex items-center gap-1 transition-colors cursor-pointer"
                title="Switch Display Currency"
              >
                <span className="text-xs sm:text-sm">{activeCurrencyConfig.flag}</span>
                <span className="font-mono text-amber-300 text-[11px] sm:text-xs">
                  {activeCurrencyConfig.code} ({activeCurrencyConfig.symbol.trim()})
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isCurrencyDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 bg-[#081220] border border-amber-500/30 rounded-2xl p-2 shadow-2xl z-50 animate-fadeIn"
                  onClick={() => setIsCurrencyDropdownOpen(false)}
                >
                  <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 font-sans flex items-center justify-between">
                    <span>Select Currency</span>
                    <span className="text-[9px] font-mono text-amber-400">Live Rates</span>
                  </div>

                  {/* Active currency status indicator */}
                  <div className="px-2 py-1.5 mb-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[10px] flex items-center justify-between">
                    <span className="text-slate-300 font-medium">
                      {isAutoDetected ? 'Auto-Detected' : 'Global Currency'}
                    </span>
                    {!isAutoDetected ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleResetCurrencyAutoDetect();
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className="text-teal-300 hover:text-teal-200 font-bold underline cursor-pointer text-[10px]"
                      >
                        Auto Detect
                      </button>
                    ) : (
                      <span className="text-teal-400 font-mono text-[9px] max-w-[100px] truncate" title={detectionSource}>
                        {detectionSource}
                      </span>
                    )}
                  </div>

                  <div className="max-h-64 overflow-y-auto space-y-1">
                    {(['USD', 'INR', 'GBP', 'EUR', 'AED'] as CurrencyCode[])
                      .map((code) => CURRENCIES[code])
                      .filter(Boolean)
                      .map((c) => (
                        <button
                          key={c.code}
                          onClick={() => {
                            handleSelectCurrencyManual(c.code);
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            currency === c.code
                              ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30'
                              : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span>{c.flag}</span>
                            <span>{c.name}</span>
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">{c.symbol.trim()}</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Side-by-Side Comparison Button */}
            <button
              id="header-compare-btn"
              onClick={() => handleOpenComparison()}
              className="h-8 sm:h-9 px-2 sm:px-3 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 flex items-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider shrink-0 shadow-sm"
              title="Side-by-Side Product Comparison Matrix"
            >
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden xs:inline">Compare</span>
            </button>

            {/* Best Shilajit Resin (USA 2026) Tested Guide Link */}
            <button
              id="header-shilajit-guide-btn"
              onClick={navigateToShilajitGuide}
              className="h-8 sm:h-9 px-2 sm:px-3 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 flex items-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider shrink-0 shadow-sm"
              title="Best Shilajit Resin in USA (2026) - Tested for US & Global Customers"
            >
              <Leaf className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Shilajit USA 2026</span>
              <span className="md:hidden">Resin</span>
            </button>

            {/* Owner Controls (Strictly visible ONLY when owner unlocked) */}
            {isOwnerUnlocked && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  id="header-add-deal-btn"
                  onClick={() => setIsAddModalOpen(true)}
                  className="h-8 sm:h-9 px-2 sm:px-3 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 flex items-center gap-1 transition-all cursor-pointer uppercase tracking-wider shrink-0 shadow-sm"
                  title="Attach new affiliate deal"
                >
                  <Tag className="w-3 h-3 text-amber-400" />
                  <span className="hidden xs:inline sm:inline">+ Deal</span>
                  <span className="xs:hidden">+</span>
                </button>

                <button
                  id="header-owner-portal-btn"
                  onClick={() => setIsOwnerPortalOpen(true)}
                  className="h-8 sm:h-9 px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-600 hover:brightness-110 text-slate-950 flex items-center gap-1.5 shadow-md shadow-teal-500/25 transition-all cursor-pointer uppercase tracking-wider shrink-0 border border-teal-300"
                  title="Open BarhiSelect Operations & Merchant Portal"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-slate-950" />
                  <span className="hidden sm:inline">Owner Portal</span>
                  <span className="sm:hidden">Portal</span>
                </button>

                <button
                  id="header-bulk-import-btn"
                  onClick={() => setIsBulkImportOpen(true)}
                  className="hidden md:flex h-9 px-3 text-xs font-bold rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 items-center gap-1.5 shadow-md shadow-amber-500/25 transition-all cursor-pointer uppercase tracking-wider shrink-0 border border-amber-300"
                  title="Bulk Add Products to Catalog"
                >
                  <Upload className="w-3.5 h-3.5 text-slate-950" />
                  <span>Bulk Add</span>
                </button>

                {/* Direct 1-Click Lock Session Button */}
                <button
                  id="header-lock-session-btn"
                  onClick={handleLockOwnerSession}
                  className="h-8 sm:h-9 px-2.5 sm:px-3 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/40 flex items-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider shrink-0 shadow-sm"
                  title="Lock Owner Session & Return to Public Visitor View"
                >
                  <Lock className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search Bar: Integrated Glassmorphic Search Bar */}
        <div className="px-3 pb-2.5 pt-0.5 md:hidden bg-[#050912]/95 backdrop-blur-2xl relative border-t border-white/5">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              id="mobile-search-input"
              type="text"
              value={searchQuery}
              onFocus={() => setIsMobileSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsMobileSearchOpen(true);
              }}
              placeholder="Search Shilajit, Ashwagandha, Triphala, brands..."
              className="w-full pl-8 pr-8 py-2 text-xs bg-white/5 border border-white/15 focus:border-amber-500/80 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/40 transition-all font-sans shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 text-slate-400 hover:text-white p-1 rounded cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <TrendingSearchDropdown
            searchQuery={searchQuery}
            isOpen={isMobileSearchOpen}
            currency={currency}
            products={products}
            onSelectQuery={(q) => {
              setSearchQuery(q);
              setIsMobileSearchOpen(false);
            }}
            onSelectCategory={(catId) => {
              setSelectedCategory(catId);
              setIsMobileSearchOpen(false);
            }}
            onSelectProduct={(prod) => {
              setDetailModalProduct(prod);
              setIsMobileSearchOpen(false);
            }}
            onClose={() => setIsMobileSearchOpen(false)}
          />
        </div>

        {/* Primary Navigation Menu: Home, Shilajit, Ashwagandha, Triphala, About, Contact */}
        <nav
          id="main-nav-menu"
          aria-label="Ayurvedic Categories"
          className="bg-[#030712]/95 border-t border-white/10 py-1.5 px-4 overflow-x-auto no-scrollbar shadow-inner"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-1.5 sm:gap-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-amber-500/25 text-amber-300 font-bold border border-amber-500/40 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('shilajit');
                const el = document.getElementById('deals-grid');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'shilajit'
                  ? 'bg-amber-500/25 text-amber-300 font-bold border border-amber-500/40 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>⛰️</span>
              <span>Shilajit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ashwagandha');
                const el = document.getElementById('deals-grid');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'ashwagandha'
                  ? 'bg-amber-500/25 text-amber-300 font-bold border border-amber-500/40 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>🌿</span>
              <span>Ashwagandha</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('triphala');
                const el = document.getElementById('deals-grid');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'triphala'
                  ? 'bg-amber-500/25 text-amber-300 font-bold border border-amber-500/40 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>🍃</span>
              <span>Triphala</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAboutUsOpen(true)}
              className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setIsContactOpen(true)}
              className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              Contact
            </button>
          </div>
        </nav>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-10 w-full relative z-10 pb-12">
        {/* Editorial Hero Showcase & Global Value Proposition */}
        <section className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#071324] via-[#091a2e] to-[#040914] text-white p-4 sm:p-8 lg:p-10 overflow-hidden shadow-2xl border border-amber-500/25">
          {/* Subtle Lightweight 3D Ambient Gold & Teal Floating Particles */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
            <span className="animate-orb-slow absolute top-8 left-[8%] w-2.5 h-2.5 rounded-full bg-amber-300/65 shadow-[0_0_14px_rgba(251,191,36,0.75)]" />
            <span className="animate-orb-alt absolute top-1/4 right-[14%] w-3 h-3 rounded-full bg-teal-400/60 shadow-[0_0_16px_rgba(45,212,191,0.75)]" style={{ animationDelay: '1.2s' }} />
            <span className="animate-orb-slow absolute bottom-14 left-[22%] w-2 h-2 rounded-full bg-teal-300/60 shadow-[0_0_12px_rgba(45,212,191,0.7)]" style={{ animationDelay: '2.4s' }} />
            <span className="animate-orb-alt absolute bottom-10 right-[32%] w-2 h-2 rounded-full bg-amber-400/55 shadow-[0_0_12px_rgba(251,191,36,0.7)]" style={{ animationDelay: '0.8s' }} />
            <span className="animate-orb-slow absolute top-1/2 left-[46%] w-1.5 h-1.5 rounded-full bg-amber-200/65 shadow-[0_0_10px_rgba(253,230,138,0.8)]" style={{ animationDelay: '3.1s' }} />
            <span className="animate-orb-alt hidden sm:block absolute top-16 left-[58%] w-2.5 h-2.5 rounded-full bg-teal-300/55 shadow-[0_0_14px_rgba(45,212,191,0.65)]" style={{ animationDelay: '1.9s' }} />
            <span className="animate-orb-slow hidden sm:block absolute bottom-24 right-[8%] w-2 h-2 rounded-full bg-amber-300/60 shadow-[0_0_12px_rgba(251,191,36,0.65)]" style={{ animationDelay: '2.9s' }} />
            <div className="animate-orb-slow absolute -top-12 right-1/4 w-44 h-44 rounded-full bg-teal-500/10 blur-3xl" />
            <div className="animate-orb-alt absolute -bottom-12 left-1/4 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl" style={{ animationDelay: '2s' }} />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            {/* Left Column: Editorial Headline & Value Pillars */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/5 backdrop-blur-md px-3 py-1 rounded-full border border-amber-500/30 text-[10px] sm:text-xs text-amber-300 font-sans">
                  <PeacockFeather size="xs" animated />
                  <span className="font-semibold uppercase tracking-wider">
                    Barhi (Royal Peacock) Curations · Zero Gray Market
                  </span>
                </div>

                <button
                  onClick={() => setIsBrandModalOpen(true)}
                  className="inline-flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 backdrop-blur-md px-2.5 py-1 rounded-full border border-amber-500/30 text-[10px] sm:text-[11px] text-amber-300 font-semibold font-sans transition-colors cursor-pointer"
                  title="View Official BarhiSelect Brand Identity"
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Official Brand Mark</span>
                </button>
              </div>

              <motion.h1
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.18,
                      delayChildren: 0.1,
                    },
                  },
                }}
                className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.2] font-serif text-white"
              >
                <motion.span
                  variants={{
                    hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                  className="inline-block"
                >
                  Barhi Select - Authentic Ayurvedic Products
                </motion.span>{' '}
                <br className="hidden sm:inline" />
                <motion.span
                  variants={{
                    hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                  className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 font-serif"
                >
                  for Global Customers Worldwide
                </motion.span>
              </motion.h1>

              <p className="text-sm sm:text-lg text-emerald-300/90 max-w-2xl leading-relaxed font-sans font-medium">
                Lab-tested directory of authentic Ayurvedic formulations for global wellness
              </p>

              {/* Three Affiliate-Safe Feature Cards with 3D Perspective Tilt & Gold Border Glow */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1 max-w-2xl">
                <div className="card-3d-tilt bg-white/[0.04] border border-white/10 rounded-xl sm:rounded-2xl p-3 text-center sm:text-left backdrop-blur-sm cursor-pointer">
                  <div className="text-xs sm:text-sm font-black font-display text-amber-400 tracking-wide uppercase">
                    3RD-PARTY LAB REPORTS
                  </div>
                  <div className="text-[11px] font-sans text-slate-300 font-medium mt-1">
                    Brands with verified COAs
                  </div>
                </div>
                <div className="card-3d-tilt bg-white/[0.04] border border-white/10 rounded-xl sm:rounded-2xl p-3 text-center sm:text-left backdrop-blur-sm cursor-pointer">
                  <div className="text-xs sm:text-sm font-black font-display text-emerald-400 tracking-wide uppercase">
                    PURITY FOCUSED
                  </div>
                  <div className="text-[11px] font-sans text-slate-300 font-medium mt-1">
                    Heavy-metal tested picks
                  </div>
                </div>
                <div className="card-3d-tilt bg-white/[0.04] border border-white/10 rounded-xl sm:rounded-2xl p-3 text-center sm:text-left backdrop-blur-sm cursor-pointer">
                  <div className="text-xs sm:text-sm font-black font-display text-teal-300 tracking-wide uppercase">
                    USA & GLOBAL
                  </div>
                  <div className="text-[11px] font-sans text-slate-300 font-medium mt-1">
                    Direct Amazon & iHerb links
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <a
                  href="#deals-grid"
                  className="btn-gold-sheen bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-[0.98] text-slate-950 font-sans font-black text-xs sm:text-sm px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl shadow-lg shadow-amber-500/25 flex items-center gap-2 uppercase tracking-wider transition-all cursor-pointer border border-amber-300/50"
                >
                  <span className="relative z-10">EXPLORE CATALOG</span>
                  <ArrowRight className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-950" />
                </a>

                <button
                  onClick={() => setIsGlobalStandardsModalOpen(true)}
                  className="bg-white/5 hover:bg-white/10 border border-white/20 text-gray-200 font-sans font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-3 sm:py-3.5 rounded-xl flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-400" />
                  <span>Protocol</span>
                </button>
              </div>
            </div>

            {/* Right Column: Featured Global Spotlight Card */}
            {spotlightDeal && (
              <div className="lg:col-span-5">
                <div className="bg-[#050c18] border border-amber-500/30 rounded-3xl p-5 shadow-2xl relative overflow-hidden group">
                  {/* Spotlight Banner Badge */}
                  <div className="flex items-center justify-between gap-2 mb-4 font-sans">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      Global Spotlight Selection
                    </span>
                    <span className="text-xs text-teal-400 font-bold tracking-wide flex items-center gap-1">
                      <span>{spotlightDeal.originFlag}</span>
                      <span>{spotlightDeal.merchantName} Official</span>
                    </span>
                  </div>

                  {/* Thumbnail Image */}
                  <div
                    className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-black/50 mb-4 cursor-pointer"
                    onClick={() => setDetailModalProduct(spotlightDeal)}
                  >
                    <img
                      src={spotlightDeal.imageUrl}
                      alt={spotlightDeal.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {spotlightDiscount > 0 && (
                      <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-mono font-black text-xs px-2.5 py-1 rounded-xl shadow-lg">
                        Save {spotlightDiscount}%
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-xl text-xs flex items-center gap-1 text-white border border-white/10 font-sans">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="font-bold tabular-nums">{spotlightDeal.rating}</span>
                      <span className="text-gray-400 text-[10px] tabular-nums">({spotlightDeal.reviewCount.toLocaleString()} reviews)</span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <h3
                    onClick={() => setDetailModalProduct(spotlightDeal)}
                    className="font-product-title text-lg sm:text-xl text-slate-50 line-clamp-1 hover:text-amber-300 cursor-pointer transition-colors leading-[1.26] tracking-[-0.018em]"
                  >
                    {spotlightDeal.title}
                  </h3>
                  <p className="font-sans text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed font-normal">
                    {spotlightDeal.tagline}
                  </p>

                  {/* Coupon Code Banner if available */}
                  {spotlightDeal.couponCode && (
                    <div
                      onClick={handleCopySpotlightCoupon}
                      className="mt-3 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/30 rounded-xl px-3 py-2 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Tag className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-mono text-xs font-bold text-amber-300 tracking-wider">
                          {spotlightDeal.couponCode}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold font-sans text-amber-300 flex items-center gap-1">
                        {spotlightCouponCopied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-gray-400" />
                            <span>Copy</span>
                          </>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Price & Action with Local Currency */}
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-mono tabular-nums text-2xl sm:text-3xl font-black text-white tracking-tight">
                        {formatCurrencyPrice(spotlightDeal.price, currency)}
                      </div>
                      {spotlightDeal.originalPrice > spotlightDeal.price && (
                        <div className="font-mono tabular-nums text-xs text-gray-500 line-through">
                          {formatCurrencyPrice(spotlightDeal.originalPrice, currency)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setDetailModalProduct(spotlightDeal)}
                        className="px-3 py-2.5 text-xs font-bold font-sans uppercase tracking-wider text-teal-400 hover:text-teal-300 border border-teal-500/30 hover:border-teal-500/60 rounded-xl transition-colors cursor-pointer"
                      >
                        Guide
                      </button>
                      {spotlightDeal.inStock === false || spotlightDeal.skuSyncStatus === 'out_of_stock' ? (
                        <button
                          disabled
                          aria-disabled="true"
                          className="bg-slate-900 border border-rose-500/30 text-rose-300 font-sans font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 uppercase tracking-wider opacity-60 cursor-not-allowed select-none"
                          title="Amazon PA-API Alert: Spotlight deal is out of stock. Button disabled."
                        >
                          <Ban className="w-3.5 h-3.5 text-rose-400" />
                          <span>Out of Stock</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBuyClick(spotlightDeal)}
                          className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-sans font-black text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-amber-500/20 border border-amber-300/40"
                        >
                          <span>Get Deal</span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-950" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Security & Trust Horizontal Band */}
        <SecurityTrustBand
          onOpenSecurityModal={() => setIsSecurityModalOpen(true)}
          onOpenGlobalStandardsModal={() => setIsGlobalStandardsModalOpen(true)}
        />

        {/* Global Regional Market Strip (Desktop view) */}
        <section className="hidden md:flex bg-white/5 border border-white/10 rounded-2xl p-3 items-center gap-2 overflow-x-auto no-scrollbar font-sans text-xs">
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 px-2 shrink-0 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>Target Region:</span>
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {GLOBAL_REGIONS.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setSelectedRegion(r.id);
                  if (r.id !== 'all' && r.currency) {
                    handleSelectCurrencyManual(r.currency);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedRegion === r.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/5'
                }`}
              >
                <span>{r.flag}</span>
                <span>{r.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Filter Bar & Category Controls with Scroll Reveal */}
        <motion.section
          id="deals-grid"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
          {/* Mobile View: Sleek Slide-Out Filter Drawer Trigger & Quick Bar */}
          <div className="md:hidden space-y-2.5 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMobileFilterDrawerOpen(true)}
                className="flex-1 py-2.5 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 active:scale-[0.98] text-white font-sans text-xs flex items-center justify-between shadow-sm transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2 truncate">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400 shrink-0 group-hover:rotate-12 transition-transform" />
                  <span className="font-bold text-white truncate">
                    {selectedCategory === 'all'
                      ? 'All Curations'
                      : CATEGORIES.find((c) => c.id === selectedCategory)?.name}
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-amber-300 font-mono text-[11px] shrink-0 flex items-center gap-1">
                    <span>{GLOBAL_REGIONS.find((r) => r.id === selectedRegion)?.flag}</span>
                    <span>{GLOBAL_REGIONS.find((r) => r.id === selectedRegion)?.id.toUpperCase()}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
                  {activeFilterCount > 0 ? (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono text-[10px] font-bold">
                      {activeFilterCount} Active
                    </span>
                  ) : (
                    <span className="text-[11px] text-amber-400/90 font-medium">Filter →</span>
                  )}
                </div>
              </button>

              {/* Mobile Quick Sort Selector */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="py-2.5 px-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer font-sans shrink-0 max-w-[130px]"
              >
                <option value="featured" className="bg-[#071324]">Sort: Featured</option>
                <option value="discount" className="bg-[#071324]">Sort: Savings %</option>
                <option value="rating" className="bg-[#071324]">Sort: Buyer Score</option>
                <option value="price-low" className="bg-[#071324]">Price: Low</option>
                <option value="price-high" className="bg-[#071324]">Price: High</option>
              </select>
            </div>

            {/* Mobile View Mode Switcher: Grid View vs Tinder Swipe Feed */}
            <div className="flex items-center justify-between gap-2 pt-1 pb-0.5">
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-0.5 rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMobileFeedMode('grid');
                    playPopSound();
                  }}
                  className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    mobileFeedMode === 'grid'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Grid Feed</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileFeedMode('swipe');
                    playPopSound();
                    triggerHapticFeedback('selection');
                  }}
                  className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    mobileFeedMode === 'swipe'
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold shadow-sm shadow-rose-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300/40" />
                  <span>Tinder Swipe</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-500/30 text-rose-300 font-mono font-bold">
                    Deck
                  </span>
                </button>
              </div>

              {dismissedProductIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetDismissed}
                  className="text-[11px] text-slate-400 hover:text-amber-300 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 transition-colors cursor-pointer"
                  title="Reset dismissed deals"
                >
                  <RotateCcw className="w-3 h-3 text-amber-400" />
                  <span>{dismissedProductIds.length} Dismissed · Reset</span>
                </button>
              )}
            </div>

            {/* Mobile Owner Fast Quick-Add Trigger Directly on Feed */}
            {isOwnerUnlocked && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsQuickAddOpen(true);
                    playPopSound();
                    triggerHapticFeedback('light');
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 active:scale-98 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/25 border border-amber-300/40 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
                  <span>⚡ Quick Add ASIN Directly to Feed</span>
                </button>
              </div>
            )}

            {/* Mobile Filter Summary Bar */}
            <div className="flex items-center justify-between gap-2 text-xs font-sans px-1">
              <span className="text-slate-400 text-[11px]">
                Showing <strong className="text-white font-mono">{filteredProducts.length}</strong> verified deals
              </span>

              {activeFilterCount > 0 && (
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedRegion('all');
                    setDealFilter('all');
                    setSortBy('featured');
                    setSearchQuery('');
                  }}
                  className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold cursor-pointer underline"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>

          {/* Desktop View: Full Category Pills & Filter Bar */}
          <div className="hidden md:flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-2 border-b border-white/10">
            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full pb-1 no-scrollbar font-sans">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md font-bold'
                      : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/5'
                  }`}
                >
                  {cat.name}
                </button>
              ))}

              {/* Active Coupons Pill */}
              <button
                onClick={() => setDealFilter(dealFilter === 'coupons' ? 'all' : 'coupons')}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shadow-sm shrink-0 ${
                  dealFilter === 'coupons'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
                title="Filter deals with active coupon codes"
              >
                <Tag className="w-3.5 h-3.5 text-amber-400" />
                <span>Active Coupons</span>
              </button>

              {/* Worldwide Delivery Pill */}
              <button
                onClick={() => setDealFilter(dealFilter === 'worldwide' ? 'all' : 'worldwide')}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shadow-sm shrink-0 ${
                  dealFilter === 'worldwide'
                    ? 'bg-teal-500 text-white font-bold shadow-md'
                    : 'bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30'
                }`}
                title="Filter products with worldwide express delivery"
              >
                <Globe className="w-3.5 h-3.5 text-teal-400" />
                <span>Worldwide Delivery</span>
              </button>

              {/* Ayurveda Guide Badge Pill */}
              <button
                onClick={() => setIsAyurvedaGuideOpen(true)}
                className="px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 shadow-sm shrink-0"
                title="Ayurveda Affiliate Setup & Partner Guide"
              >
                <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                <span>Ayurveda Guide</span>
              </button>

              {/* Wishlist Filter Pill */}
              <button
                onClick={() => setDealFilter(dealFilter === 'wishlist' ? 'all' : 'wishlist')}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shadow-sm shrink-0 ${
                  dealFilter === 'wishlist'
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}
                title="View your saved wishlist items"
              >
                <Heart className={`w-3.5 h-3.5 ${dealFilter === 'wishlist' ? 'fill-white text-white' : 'text-rose-400 fill-rose-400/40'}`} />
                <span>Saved Wishlist ({wishlistIds.length})</span>
              </button>
            </div>

            {/* Sort Dropdown & Bulk Add Button & Verified Count */}
            <div className="flex flex-wrap items-center justify-between w-full md:w-auto gap-3 text-xs font-sans">
              <span className="text-slate-400 text-xs shrink-0">
                <strong className="text-white font-mono tabular-nums">{filteredProducts.length}</strong> global curations verified
              </span>

              {/* View Switcher on Desktop toolbar */}
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-0.5 rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setMobileFeedMode('grid');
                    playPopSound();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                    mobileFeedMode === 'grid'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Grid Catalog"
                >
                  <LayoutGrid className="w-3 h-3" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileFeedMode('swipe');
                    playPopSound();
                    triggerHapticFeedback('selection');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                    mobileFeedMode === 'swipe'
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Tinder Swipe Deck"
                >
                  <Flame className="w-3 h-3 text-amber-300" />
                  <span>Swipe Deck</span>
                </button>
              </div>

              {/* Quick Add Button & Bulk Add Button in Catalog Toolbar - Strictly visible ONLY to owner */}
              {isOwnerUnlocked && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setIsQuickAddOpen(true);
                      playPopSound();
                      triggerHapticFeedback('light');
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/25 border border-amber-300/40 cursor-pointer uppercase tracking-wider"
                    title="Quick Add ASIN from Amazon directly to feed"
                  >
                    <Zap className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
                    <span>Quick Add</span>
                  </button>

                  <button
                    onClick={() => setIsBulkImportOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center gap-1.5 cursor-pointer uppercase tracking-wider transition-colors"
                    title="Bulk Add & Pair Deals (Owner Protected)"
                  >
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>Bulk Add</span>
                  </button>

                  <button
                    onClick={handleLockOwnerSession}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 font-bold text-xs flex items-center gap-1 cursor-pointer uppercase tracking-wider transition-colors"
                    title="Lock Owner Session & Return to Public Visitor View"
                  >
                    <Lock className="w-3.5 h-3.5 text-rose-400" />
                    <span className="hidden md:inline">Lock</span>
                  </button>
                </div>
              )}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer font-sans"
              >
                <option value="featured" className="bg-[#071324]">Sort: Featured Benchmark</option>
                <option value="discount" className="bg-[#071324]">Sort: Greatest Savings</option>
                <option value="rating" className="bg-[#071324]">Sort: Buyer Score</option>
                <option value="price-low" className="bg-[#071324]">Sort: Price Low to High</option>
                <option value="price-high" className="bg-[#071324]">Sort: Price High to Low</option>
              </select>
            </div>
          </div>

          {/* Products Grid or Tinder Swipe Deck Feed */}
          {mobileFeedMode === 'swipe' ? (
            <div className="py-2">
              <MobileSwipeDeck
                products={filteredProducts}
                currency={currency}
                wishlistIds={wishlistIds}
                onSaveDeal={(prod) => {
                  if (!wishlistIds.includes(prod.id)) {
                    handleToggleWishlist(prod.id);
                  }
                }}
                onDismissDeal={(prod) => handleDismissProduct(prod.id)}
                onUndoSwipe={(prod) => handleUndoDismiss(prod)}
                onOpenKnowledge={(prod) => setDetailModalProduct(prod)}
                onBuyClick={(prod) => handleBuyClick(prod)}
                onResetDismissed={handleResetDismissed}
                onSwitchToGridView={() => setMobileFeedMode('grid')}
                onOpenWishlist={() => setDealFilter('wishlist')}
              />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white/5 rounded-3xl border border-white/10 space-y-3">
              <Search className="w-10 h-10 text-gray-500 mx-auto" />
              <h3 className="font-serif text-lg font-bold text-white">No matching worldwide deals found</h3>
              <p className="font-sans text-xs text-slate-400">
                {dealFilter === 'wishlist'
                  ? 'Your wishlist has no saved items yet. Tap the heart icon on any product to save it!'
                  : dismissedProductIds.length > 0
                  ? `You have dismissed ${dismissedProductIds.length} deals in this feed session.`
                  : 'Try searching for something else or reset your regional/category filters.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {dismissedProductIds.length > 0 && (
                  <button
                    onClick={handleResetDismissed}
                    className="px-4 py-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold font-sans hover:bg-emerald-500/30 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore {dismissedProductIds.length} Dismissed Deals</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedRegion('all');
                    setDealFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold font-sans hover:bg-amber-500/30 transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    currency={currency}
                    onOpenKnowledge={(prod) => setDetailModalProduct(prod)}
                    onBuyClick={(prod) => handleBuyClick(prod)}
                    onPriceAlertClick={(prod) => setPriceAlertProduct(prod)}
                    onShareClick={(prod) => setShareProduct(prod)}
                    onCompareClick={(prod) => handleOpenComparison(prod)}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    isCompared={selectedComparisonIds.includes(product.id)}
                    onToggleCompare={handleToggleCompare}
                    onDismiss={handleDismissProduct}
                    enableMobileSwipe={true}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.section>

        {/* Global Buyer's Assurance Section with Editorial Fade-in-up Scroll Reveal */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={{
            hidden: { opacity: 0, y: 36, filter: 'blur(8px)' },
            visible: {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: {
                duration: 0.85,
                ease: [0.16, 1, 0.3, 1],
                staggerChildren: 0.14,
                delayChildren: 0.1,
              },
            },
          }}
          className="rounded-3xl bg-white/5 border border-white/10 p-6 sm:p-8 space-y-6"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.12, delayChildren: 0.05 },
              },
            }}
            className="max-w-2xl space-y-2"
          >
            <motion.span
              variants={{
                hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
                visible: {
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                  transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              className="inline-block text-[11px] font-bold font-sans uppercase tracking-widest text-amber-400"
            >
              The BarhiSelect.in Guarantee
            </motion.span>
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
              className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight leading-snug"
            >
              <span className="inline-block">Transparent Global Curation.</span>{' '}
              <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-teal-300">
                Zero Hidden Markup.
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
              className="text-sm text-slate-300 leading-relaxed font-sans font-normal"
            >
              We never inflate prices, hide duties, or recommend gray-market inventory. Every deal connects directly to official authorized vendors with genuine international manufacturer warranties.
            </motion.p>
          </motion.div>

          <motion.div
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1, delayChildren: 0.15 },
              },
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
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
              className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 font-sans hover:border-amber-400/30 transition-colors"
            >
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-sans">Direct Official Stores</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Connects straight to Amazon Global, Apple Flagship, Best Buy, and verified brand headquarters.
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
              className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 font-sans hover:border-teal-400/30 transition-colors"
            >
              <Tag className="w-5 h-5 text-teal-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-sans">Active Promo Codes</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Tested and verified coupon codes you can copy in 1 click for instant regional checkout discounts.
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
              className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 font-sans hover:border-sky-400/30 transition-colors"
            >
              <Zap className="w-5 h-5 text-sky-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-sans">Universal Voltage Guide</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Clear electrical specifications (100V-240V dual voltage compatibility) for safe cross-border purchasing.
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
              className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 font-sans hover:border-emerald-400/30 transition-colors"
            >
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-sans">Zero Price Markup</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                You pay the standard or lower discounted price. Referral fees are paid entirely by retailers.
              </p>
            </motion.div>
          </motion.div>
        </motion.section>

        {/* Global Buying Guide & Comprehensive SEO FAQ with Editorial Fade-in-up Scroll Reveal */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={{
            hidden: { opacity: 0, y: 36, filter: 'blur(8px)' },
            visible: {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
            },
          }}
        >
          <BuyingGuideFaqSection
            products={products}
            currency={currency}
            onOpenComparison={(prodA, prodB) => handleOpenComparison(prodA, prodB)}
            onSelectCategory={(cat) => setSelectedCategory(cat)}
          />
        </motion.section>
      </main>

      {/* Clean Global Footer with 4 Core Pages: About Us, Contact, Privacy Policy, and Affiliate Disclosure */}
      <footer className="bg-[#030712] border-t border-white/10 mt-16 pt-12 pb-8 px-4 sm:px-6 lg:px-8 text-xs text-gray-400 relative z-10 font-sans">
        <div className="max-w-7xl mx-auto space-y-10">
          {/* Top Feature: 4 Core Pages Interactive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Page 1: About Us */}
            <div
              onClick={() => setIsAboutUsOpen(true)}
              className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-white/[0.02] to-transparent border border-amber-500/30 hover:border-amber-400/60 transition-all cursor-pointer group space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold font-serif text-white group-hover:text-amber-300 transition-colors">
                    About Us
                  </h3>
                  <span className="text-[10px] font-mono text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/20">
                    Mission
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Barhi Select curates lab-tested Ayurvedic botanicals and traditional wellness essentials with transparent global pricing.
                </p>
              </div>
              <div className="pt-2 text-[11px] font-mono text-amber-400 group-hover:text-amber-300 flex items-center gap-1 font-semibold">
                <span>View Full Story</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* Page 2: Contact */}
            <div
              onClick={() => setIsContactOpen(true)}
              className="p-5 rounded-2xl bg-gradient-to-br from-teal-500/10 via-white/[0.02] to-transparent border border-teal-500/30 hover:border-teal-400/60 transition-all cursor-pointer group space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Mail className="w-4 h-4 text-teal-400" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold font-serif text-white group-hover:text-teal-300 transition-colors">
                    Contact
                  </h3>
                  <span className="text-[10px] font-mono text-teal-400 bg-teal-500/15 px-2 py-0.5 rounded border border-teal-500/20">
                    24h Desk
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Direct official mailbox: <strong className="text-white font-mono break-all">tejasbhedre.2005@gmail.com</strong>
                </p>
              </div>
              <div className="pt-2 text-[11px] font-mono text-teal-400 group-hover:text-teal-300 flex items-center gap-1 font-semibold">
                <span>Send Message</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* Page 3: Privacy Policy */}
            <div
              onClick={() => setIsPrivacyPolicyOpen(true)}
              className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-white/[0.02] to-transparent border border-emerald-500/30 hover:border-emerald-400/60 transition-all cursor-pointer group space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold font-serif text-white group-hover:text-emerald-300 transition-colors">
                    Privacy Policy
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/20">
                    No Tracking
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  We use affiliate cookies, we don't store personal data. Zero telemetry, user accounts not required.
                </p>
              </div>
              <div className="pt-2 text-[11px] font-mono text-emerald-400 group-hover:text-emerald-300 flex items-center gap-1 font-semibold">
                <span>Data Rights (GDPR)</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>

            {/* Page 4: Affiliate Disclosure */}
            <div
              onClick={() => setIsAffiliateDisclosureOpen(true)}
              className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/10 via-white/[0.02] to-transparent border border-purple-500/30 hover:border-purple-400/60 transition-all cursor-pointer group space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-4 h-4 text-purple-400" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold font-serif text-white group-hover:text-purple-300 transition-colors">
                    Affiliate Disclosure
                  </h3>
                  <span className="text-[10px] font-mono text-purple-400 bg-purple-500/15 px-2 py-0.5 rounded border border-purple-500/20">
                    Statutory
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-3">
                  As an Amazon Associate, Amazon.ae Associate, Noon Affiliate and Upakarma Associate we earn from qualifying purchases. Traditional Ayurvedic use only, not medical advice.
                </p>
              </div>
              <div className="pt-2 text-[11px] font-mono text-purple-400 group-hover:text-purple-300 flex items-center gap-1 font-semibold">
                <span>Full Notice & Terms</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          </div>

          {/* Main 4-Column Navigation Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pt-4 border-t border-white/10">
            {/* Column 1: Brand & Regional Presence (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <BarhiSelectLogo size="sm" subtitle="Worldwide Selection Platform" />
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                Barhi Select curates authentic Ayurvedic botanicals and wellness essentials with live pricing for USA, UAE, UK, Europe, and India, upholding strict affiliate transparency.
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 font-mono">
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" /> TLS 1.3 Certified
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-teal-300">
                  Affiliate Cookies Only
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-300">
                  USA · UAE · India
                </span>
              </div>
            </div>

            {/* Column 2: 4 Core Pages (3 cols) */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-amber-400">
                Core Pages & Transparency
              </h4>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <button
                    onClick={() => setIsAboutUsOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>About Us (Our Story & Mission)</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsContactOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-teal-400" />
                    <span>Contact (tejasbhedre.2005@gmail.com)</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsPrivacyPolicyOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Privacy Policy (No Personal Data)</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsAffiliateDisclosureOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-purple-400" />
                    <span>Affiliate Disclosure & Medical Disclaimer</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Platform Tools & Guides (3 cols) */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-teal-400">
                Curation Tools & Guides
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    onClick={() => handleOpenComparison()}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    <span>Side-by-Side Comparison</span>
                  </button>
                </li>
                <li>
                  <a
                    href="#buying-guide-faq"
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                    <span>Buying Guide & SEO FAQ</span>
                  </a>
                </li>
                <li>
                  <button
                    onClick={navigateToShilajitGuide}
                    className="text-amber-300 hover:text-amber-200 font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Leaf className="w-3.5 h-3.5 text-amber-400" />
                    <span>Best Shilajit Resin USA (2026 Dossier)</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsAyurvedaGuideOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Ayurveda & Herb Guide</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsWishlistModalOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                    <span>Saved Wishlist ({wishlistIds.length})</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsBrandModalOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                    <span>Brand Assets & Origin Lore</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Partnerships & Submissions (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-emerald-400">
                Partnerships
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    onClick={() => {
                      if (isOwnerUnlocked) {
                        setIsAddModalOpen(true);
                      } else {
                        setIsContactOpen(true);
                      }
                    }}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                    title={isOwnerUnlocked ? "Attach new product to catalog" : "Contact BarhiSelect for merchant partnerships"}
                  >
                    <Tag className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isOwnerUnlocked ? 'Submit Deal (+ Deal)' : 'Merchant Partner Inquiry'}</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsLinkGenModalOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Partner Toolkit</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsEarningsModalOpen(true)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Analytics</span>
                  </button>
                </li>
                {isOwnerUnlocked && (
                  <li>
                    <button
                      onClick={() => setIsBulkImportOpen(true)}
                      className="text-amber-400 hover:text-amber-300 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Bulk Importer</span>
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Clean Affiliate Disclosure & Health Disclaimer */}
          <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#050c1a] to-teal-500/10 border border-amber-500/30 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400" />
                <span className="font-bold text-amber-300 uppercase tracking-wider text-[11px] font-mono">
                  Affiliate Disclosure & Health Disclaimer
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setIsAboutUsOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-[11px] border border-white/15 transition-colors cursor-pointer"
                >
                  About Us
                </button>
                <button
                  onClick={() => setIsContactOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 font-semibold text-[11px] border border-teal-500/30 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Mail className="w-3 h-3" />
                  <span>Contact</span>
                </button>
                <button
                  onClick={() => setIsPrivacyPolicyOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-[11px] border border-white/15 transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
                <button
                  onClick={() => setIsAffiliateDisclosureOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold text-[11px] border border-amber-500/30 transition-colors cursor-pointer"
                >
                  Full Disclosure
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-black/55 border border-amber-500/25 space-y-1">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
                  Affiliate Disclosure
                </div>
                <p className="text-slate-200">
                  Barhi Select is reader-supported. We may earn a commission when you buy through links on our site at no extra cost to you.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-black/55 border border-teal-500/25 space-y-1">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-300">
                  Health Disclaimer
                </div>
                <p className="text-slate-200">
                  Information on this site is for educational purposes only and is not medical advice. Consult a healthcare professional before starting any supplement.
                </p>
              </div>
            </div>
          </div>

          {/* Mobile Bulk Action Button */}
          {/* Mobile Owner Quick Action Button - strictly visible ONLY when owner unlocked */}
          {isOwnerUnlocked && (
            <div className="sm:hidden w-full pt-2 flex flex-col items-center gap-2">
              <button
                onClick={() => setIsBulkImportOpen(true)}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 active:scale-[0.98] text-slate-950 font-sans font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 border border-amber-300/40 transition-all cursor-pointer"
              >
                <Upload className="w-4 h-4 text-slate-950" />
                <span>⚡ Bulk Add / Import Deals</span>
              </button>
              <button
                onClick={handleLockOwnerSession}
                className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 py-1 cursor-pointer font-semibold"
              >
                <Lock className="w-3.5 h-3.5 text-rose-400" />
                <span>Owner Mode Active · Tap to Lock Now</span>
              </button>
            </div>
          )}

        {/* Sub-Footer Copyright & 4 Pages Quick Links */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-500">
          <div className="flex items-center gap-2 flex-wrap text-center sm:text-left">
            <span>© 2026 BarhiSelect.in · Curated Global Product Intelligence (USA · UAE · India). All rights reserved.</span>
            {isOwnerUnlocked && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  onClick={() => setIsOwnerPortalOpen(true)}
                  className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40 text-[10px] font-bold hover:brightness-125 transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                  title="Open BarhiSelect Operations & Merchant Portal"
                >
                  <LayoutDashboard className="w-3 h-3 text-teal-400" />
                  <span>Operations Portal</span>
                </button>
                <button
                  onClick={handleLockOwnerSession}
                  className="text-slate-500 hover:text-rose-400 transition-colors cursor-pointer text-[10px] px-1 flex items-center gap-0.5"
                  title="Lock Owner Session & Return to Public Visitor View"
                >
                  <Lock className="w-2.5 h-2.5 text-rose-400" />
                  <span>Lock Session</span>
                </button>
              </div>
            )}
          </div>

            <div className="flex items-center gap-4 flex-wrap justify-center text-slate-400">
              <button
                onClick={() => setIsAboutUsOpen(true)}
                className="hover:text-amber-300 transition-colors cursor-pointer"
              >
                About Us
              </button>
              <span>·</span>
              <button
                onClick={() => setIsContactOpen(true)}
                className="hover:text-teal-300 transition-colors cursor-pointer"
              >
                Contact
              </button>
              <span>·</span>
              <button
                onClick={() => setIsPrivacyPolicyOpen(true)}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <span>·</span>
              <button
                onClick={() => setIsAffiliateDisclosureOpen(true)}
                className="hover:text-purple-300 transition-colors cursor-pointer"
              >
                Affiliate Disclosure
              </button>
              <span>·</span>
              <button
                id="footer-export-codebase-btn"
                onClick={() => {
                  setIsCodeExportOpen(true);
                  playPopSound();
                }}
                className="text-amber-400 hover:text-amber-300 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                title="Download full project ZIP, single JSON bundle, or browse files"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Codebase (.ZIP / JSON)</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top Button with Framer Motion */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            key="back-to-top"
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-40 p-3 rounded-full bg-[#081220]/90 backdrop-blur-xl border border-amber-500/40 text-amber-400 hover:text-slate-950 hover:bg-amber-400 hover:border-amber-300 shadow-xl shadow-black/60 hover:shadow-amber-500/30 transition-colors duration-200 cursor-pointer flex items-center justify-center group"
            aria-label="Back to Top"
            title="Scroll back to top"
          >
            <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform duration-200" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Modals */}
      <OwnerAuthModal
        isOpen={isOwnerAuthModalOpen}
        onClose={() => setIsOwnerAuthModalOpen(false)}
        isOwnerUnlocked={isOwnerUnlocked}
        onUnlock={handleUnlockOwnerSession}
        onLock={handleLockOwnerSession}
        onOpenPortal={() => setIsOwnerPortalOpen(true)}
      />
      <AffiliateClickModal
        product={affiliateModalProduct}
        currency={currency}
        isOpen={Boolean(affiliateModalProduct)}
        onClose={() => setAffiliateModalProduct(null)}
        onConfirmRedirect={() => {}}
      />

      <ProductDetailModal
        product={detailModalProduct}
        currency={currency}
        isOpen={Boolean(detailModalProduct)}
        onClose={() => setDetailModalProduct(null)}
        onBuyClick={(prod) => handleBuyClick(prod)}
        onPriceAlertClick={(prod) => {
          setDetailModalProduct(null);
          setPriceAlertProduct(prod);
        }}
        onShareClick={(prod) => {
          setDetailModalProduct(null);
          setShareProduct(prod);
        }}
        isWishlisted={Boolean(detailModalProduct && wishlistIds.includes(detailModalProduct.id))}
        onToggleWishlist={handleToggleWishlist}
        onCompareClick={(prod) => handleOpenComparison(prod)}
        isOwnerUnlocked={isOwnerUnlocked}
        onUpdateProduct={handleUpdateProduct}
      />

      <WishlistModal
        isOpen={isWishlistModalOpen}
        onClose={() => setIsWishlistModalOpen(false)}
        wishlistProducts={wishlistProducts}
        onRemoveFromWishlist={handleToggleWishlist}
        onClearWishlist={handleClearWishlist}
        onBuyClick={(prod) => handleBuyClick(prod)}
        onOpenProductDetail={(prod) => setDetailModalProduct(prod)}
        currency={currency}
      />

      <CodeExportModal
        isOpen={isCodeExportOpen}
        onClose={() => setIsCodeExportOpen(false)}
      />

      <AuthModal />

      <UserProfileModal
        onOpenWishlist={() => setIsWishlistModalOpen(true)}
        onCurrencyChange={(c) => handleSelectCurrencyManual(c)}
      />

      <PriceAlertModal
        product={priceAlertProduct}
        currency={currency}
        isOpen={Boolean(priceAlertProduct)}
        onClose={() => setPriceAlertProduct(null)}
      />

      <ShareDealModal
        product={shareProduct}
        currency={currency}
        isOpen={Boolean(shareProduct)}
        onClose={() => setShareProduct(null)}
      />

      <AddProductModal
        isOpen={isAddModalOpen && isOwnerUnlocked}
        onClose={() => {
          setIsAddModalOpen(false);
          setPrefilledAddProduct(null);
        }}
        onAddProduct={handleAddProduct}
        initialProduct={prefilledAddProduct}
        onOpenAyurvedaGuide={() => setIsAyurvedaGuideOpen(true)}
      />

      <AyurvedaAffiliateGuideModal
        isOpen={isAyurvedaGuideOpen}
        onClose={() => setIsAyurvedaGuideOpen(false)}
        onSelectTemplate={(template) => {
          setPrefilledAddProduct(template);
          setIsAddModalOpen(true);
        }}
      />

      <BulkImportModal
        isOpen={isBulkImportOpen && isOwnerUnlocked}
        onClose={() => setIsBulkImportOpen(false)}
        onBulkAddProducts={handleBulkAddProducts}
        existingProducts={products}
        onLockSession={handleLockOwnerSession}
      />

      <AffiliateLinkGeneratorModal
        products={products}
        currency={currency}
        isOpen={isLinkGenModalOpen}
        onClose={() => setIsLinkGenModalOpen(false)}
      />

      <EarningsStatsModal
        isOpen={isEarningsModalOpen}
        onClose={() => setIsEarningsModalOpen(false)}
        products={products}
        clickLogs={clickLogs}
        currency={currency}
      />

      <BrandAssetModal
        isOpen={isBrandModalOpen}
        onClose={() => setIsBrandModalOpen(false)}
      />

      <GlobalStandardsModal
        isOpen={isGlobalStandardsModalOpen}
        onClose={() => setIsGlobalStandardsModalOpen(false)}
        activeCurrency={currency}
        onSelectCurrency={(c) => {
          handleSelectCurrencyManual(c);
          setIsGlobalStandardsModalOpen(false);
        }}
      />

      <SecurityAuditModal
        isOpen={isSecurityModalOpen}
        onClose={() => setIsSecurityModalOpen(false)}
      />

      {/* Mobile Slide-Out Filter Drawer */}
      <MobileFilterDrawer
        isOpen={isMobileFilterDrawerOpen}
        onClose={() => setIsMobileFilterDrawerOpen(false)}
        categories={CATEGORIES}
        selectedCategory={selectedCategory}
        onSelectCategory={(id) => {
          setSelectedCategory(id);
          setIsMobileFilterDrawerOpen(false);
        }}
        regions={GLOBAL_REGIONS}
        selectedRegion={selectedRegion}
        onSelectRegion={(id, regCurrency) => {
          setSelectedRegion(id);
          if (id !== 'all' && regCurrency) {
            handleSelectCurrencyManual(regCurrency);
          }
          setIsMobileFilterDrawerOpen(false);
        }}
        dealFilter={dealFilter}
        onSelectDealFilter={(f) => {
          setDealFilter(f);
          setIsMobileFilterDrawerOpen(false);
        }}
        sortBy={sortBy}
        onSelectSortBy={(s) => {
          setSortBy(s);
          setIsMobileFilterDrawerOpen(false);
        }}
        wishlistCount={wishlistIds.length}
        totalFilteredCount={filteredProducts.length}
        onResetAll={() => {
          setSelectedCategory('all');
          setSelectedRegion('all');
          setDealFilter('all');
          setSortBy('featured');
          setSearchQuery('');
        }}
        onOpenAyurvedaGuide={() => setIsAyurvedaGuideOpen(true)}
        onOpenComparison={() => handleOpenComparison()}
        onOpenPrivacy={() => setIsPrivacyPolicyOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
        onOpenAboutUs={() => setIsAboutUsOpen(true)}
        onOpenAffiliateDisclosure={() => setIsAffiliateDisclosureOpen(true)}
        onOpenShilajitGuide={navigateToShilajitGuide}
        isOwnerUnlocked={isOwnerUnlocked}
        onOpenOwnerPortal={() => setIsOwnerPortalOpen(true)}
        onOpenOwnerAuth={() => setIsOwnerAuthModalOpen(true)}
        mobileFeedMode={mobileFeedMode}
        onSelectMobileFeedMode={(mode) => {
          setMobileFeedMode(mode);
          setIsMobileFilterDrawerOpen(false);
          playPopSound();
        }}
        dismissedCount={dismissedProductIds.length}
        onResetDismissed={handleResetDismissed}
      />

      {/* Floating Comparison Tray (when 1 or 2 products selected from feed) */}
      <ComparisonTray
        selectedProducts={selectedComparisonIds
          .map((id) => products.find((p) => p.id === id))
          .filter(Boolean) as Product[]}
        onRemoveProduct={handleRemoveComparisonProduct}
        onClear={handleClearComparison}
        onCompareNow={handleCompareNow}
        currency={currency}
      />

      {/* Side-by-Side Comparison Modal */}
      <ProductComparisonModal
        isOpen={isComparisonModalOpen}
        onClose={() => setIsComparisonModalOpen(false)}
        products={products}
        initialProductA={comparisonProductA}
        initialProductB={comparisonProductB}
        currency={currency}
        onBuyClick={(prod) => handleBuyClick(prod)}
        onOpenKnowledgeModal={(prod) => {
          setIsComparisonModalOpen(false);
          setDetailModalProduct(prod);
        }}
      />

      {/* Currency Switch Toast Notification */}
      <CurrencySwitchToast
        currency={currency}
        isVisible={isCurrencyToastVisible}
        onClose={() => setIsCurrencyToastVisible(false)}
        onOpenStandardsModal={() => setIsGlobalStandardsModalOpen(true)}
        isAutoDetected={isAutoDetected}
        detectionSource={detectionSource}
        onResetAutoDetect={handleResetCurrencyAutoDetect}
      />

      {/* Privacy Policy Page Modal */}
      <PrivacyPolicyModal
        isOpen={isPrivacyPolicyOpen}
        onClose={() => setIsPrivacyPolicyOpen(false)}
        onOpenContact={() => {
          setIsPrivacyPolicyOpen(false);
          setIsContactOpen(true);
        }}
      />

      {/* Contact Page Modal */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        onOpenPrivacy={() => {
          setIsContactOpen(false);
          setIsPrivacyPolicyOpen(true);
        }}
      />

      {/* About Us Page Modal */}
      <AboutUsModal
        isOpen={isAboutUsOpen}
        onClose={() => setIsAboutUsOpen(false)}
        onOpenContact={() => {
          setIsAboutUsOpen(false);
          setIsContactOpen(true);
        }}
        onOpenPrivacy={() => {
          setIsAboutUsOpen(false);
          setIsPrivacyPolicyOpen(true);
        }}
        onOpenDisclosure={() => {
          setIsAboutUsOpen(false);
          setIsAffiliateDisclosureOpen(true);
        }}
      />

      {/* Affiliate Disclosure Page Modal */}
      <AffiliateDisclosureModal
        isOpen={isAffiliateDisclosureOpen}
        onClose={() => setIsAffiliateDisclosureOpen(false)}
        onOpenPrivacy={() => {
          setIsAffiliateDisclosureOpen(false);
          setIsPrivacyPolicyOpen(true);
        }}
        onOpenContact={() => {
          setIsAffiliateDisclosureOpen(false);
          setIsContactOpen(true);
        }}
      />

      {/* Owner Fast-Path: Quick Add Product by ASIN Modal */}
      <QuickAddProductModal
        isOpen={isQuickAddOpen && isOwnerUnlocked}
        onClose={() => setIsQuickAddOpen(false)}
        onAddProduct={handleAddProduct}
        currency={currency}
      />

      {/* Floating Owner Quick-Add Button & Instant Lock on Main Feed */}
      {isOwnerUnlocked && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-6 right-6 z-40 hidden sm:flex items-center gap-2"
        >
          <button
            onClick={() => {
              setIsQuickAddOpen(true);
              playPopSound();
              triggerHapticFeedback('light');
            }}
            className="py-3 px-4.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-2xl shadow-amber-500/50 border border-amber-300/60 cursor-pointer transition-all group"
            title="Owner Fast Path: Quick Add ASIN without opening portal"
          >
            <Zap className="w-4 h-4 text-slate-950 fill-slate-950 group-hover:scale-110 transition-transform" />
            <span>⚡ Quick Add ASIN</span>
          </button>

          <button
            onClick={handleLockOwnerSession}
            className="p-3 rounded-2xl bg-[#081220]/90 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 border border-rose-500/40 shadow-xl cursor-pointer transition-all"
            title="Lock Owner Session & Return to Public Visitor View"
          >
            <Lock className="w-4 h-4 text-rose-400" />
          </button>
        </motion.div>
      )}

      {/* Owner Status Toast Notification */}
      {ownerStatusToast && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#081220]/95 border border-amber-500/50 text-white px-5 py-3 rounded-2xl shadow-2xl backdrop-blur-md flex items-center gap-3 text-xs font-bold"
        >
          <span>{ownerStatusToast}</span>
          <button
            onClick={() => setOwnerStatusToast(null)}
            className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}

      {/* Real-time Access Security Alert Toast */}
      <AccessSecurityToast
        alert={globalSecurityAlert}
        onDismiss={() => setGlobalSecurityAlert(null)}
      />
    </div>
  );
}
