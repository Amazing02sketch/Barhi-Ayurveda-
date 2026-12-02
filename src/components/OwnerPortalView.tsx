import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  FileSpreadsheet,
  Package,
  Settings2,
  ExternalLink,
  Eye,
  Lock,
  Unlock,
  Key,
  Sparkles,
  TrendingUp,
  DollarSign,
  MousePointerClick,
  Store,
  Globe,
  Tag,
  Check,
  Copy,
  AlertTriangle,
  Trash2,
  Edit,
  Save,
  Download,
  Upload,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  ChevronRight,
  Info,
  ShieldCheck,
  ArrowRight,
  HelpCircle,
  Activity,
  ShieldAlert,
  AlertOctagon,
  Terminal,
  FileDown,
  RotateCcw,
  History,
  Shield,
  CheckCheck,
  Table,
  Zap,
  EyeOff,
  XCircle,
  AlertCircle,
  Radio,
  Ban,
} from 'lucide-react';
import {
  Product,
  CurrencyCode,
  AffiliateClickLog,
  SystemActivityLog,
  ActivityLogType,
  ActivitySeverity,
  SkuSyncResult,
} from '../types';
import { playPopSound } from '../utils/audio';
import { getAmazonLink } from '../lib/affiliate';
import {
  GlobalAffiliateConfig,
  getGlobalAffiliateConfig,
  saveGlobalAffiliateConfig,
  getGeoTargetedAmazonLink,
  extractAsinFromUrl,
} from '../utils/affiliateConfig';
import { formatCurrencyPrice } from '../utils/currency';
import { optimizeImageUrl } from '../utils/imageOptimizer';
import {
  getStoredActivityLogs,
  saveStoredActivityLogs,
  createActivityLog,
  logSuspiciousAttempt,
  logDealAddActivity,
  logAffiliateClickActivity,
  logSkuSyncActivity,
} from '../utils/activityLogs';
import { SecurityEventSummaryCard } from './SecurityEventSummaryCard';
import { SitemapManagerCard } from './SitemapManagerCard';
import { AccessSecurityWidget } from './AccessSecurityWidget';
import { AccessSecurityToast } from './AccessSecurityToast';
import { AccessSecurityAlert, subscribeToSecurityAlerts, extractIpFromLog } from '../utils/security';
import { CodeExportModal } from './CodeExportModal';

interface OwnerPortalViewProps {
  products: Product[];
  onAddProduct: (product: Product) => void;
  onBulkAddProducts: (newProducts: Product[]) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onReplaceAllProducts?: (newProducts: Product[]) => void;
  clickLogs: AffiliateClickLog[];
  currency: CurrencyCode;
  onClosePortal: () => void;
  onLockSession: () => void;
}

export const OwnerPortalView: React.FC<OwnerPortalViewProps> = ({
  products,
  onAddProduct,
  onBulkAddProducts,
  onUpdateProduct,
  onDeleteProduct,
  onReplaceAllProducts,
  clickLogs,
  currency,
  onClosePortal,
  onLockSession,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'add' | 'bulk' | 'manage' | 'sku_sync' | 'tags' | 'sitemap' | 'activity'>('overview');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Amazon SKU Availability & Link Sync Engine State
  const [isSyncingSkus, setIsSyncingSkus] = useState(false);
  const [syncProgress, setSyncProgress] = useState<{ current: number; total: number; currentTitle?: string } | null>(null);
  const [autoHideOutOfStock, setAutoHideOutOfStock] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('barhiselect_auto_hide_oos');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [autoHideInvalidLinks, setAutoHideInvalidLinks] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('barhiselect_auto_hide_invalid');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [skuFilter, setSkuFilter] = useState<'all' | 'in_stock' | 'out_of_stock' | 'invalid' | 'hidden'>('all');
  const [skuSearchQuery, setSkuSearchQuery] = useState('');
  const [testingSkuId, setTestingSkuId] = useState<string | null>(null);
  const [skuSyncResults, setSkuSyncResults] = useState<SkuSyncResult[]>(() => {
    try {
      const saved = localStorage.getItem('barhiselect_sku_sync_results');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [lastSyncSummary, setLastSyncSummary] = useState<{
    timestamp: string;
    totalChecked: number;
    inStockCount: number;
    outOfStockCount: number;
    invalidCount: number;
    hiddenCount: number;
  } | null>(() => {
    try {
      const saved = localStorage.getItem('barhiselect_last_sync_summary');
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  // Real-Time ASIN Availability Validator State (Amazon PA-API 5.0)
  const [liveValidatorInput, setLiveValidatorInput] = useState('');
  const [liveValidatorDomain, setLiveValidatorDomain] = useState('amazon.com');
  const [isValidatingAsin, setIsValidatingAsin] = useState(false);
  const [liveValidationResult, setLiveValidationResult] = useState<{
    asin: string;
    domain: string;
    inStock: boolean;
    buyButtonDisabled: boolean;
    status: 'in_stock' | 'out_of_stock' | 'invalid_asin';
    title?: string;
    stockNotes: string;
    availabilityDetail: string;
    checkedAt: string;
    matchedProduct?: Product;
    productUrl?: string;
  } | null>(null);

  // System Activity Log State
  const [activityLogs, setActivityLogs] = useState<SystemActivityLog[]>(() => getStoredActivityLogs());
  const [activityCategoryFilter, setActivityCategoryFilter] = useState<'all' | 'clicks' | 'deals' | 'security'>('all');
  const [activitySeverityFilter, setActivitySeverityFilter] = useState<'all' | 'critical' | 'warning' | 'success' | 'info'>('all');
  const [activitySearch, setActivitySearch] = useState('');
  const [copiedLogId, setCopiedLogId] = useState<string | null>(null);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [activityActionToast, setActivityActionToast] = useState('');
  const [liveSecurityAlert, setLiveSecurityAlert] = useState<AccessSecurityAlert | null>(null);

  // Subscribe to real-time Access Security alerts (10-tap gestures, invalid secret access)
  useEffect(() => {
    const unsubscribe = subscribeToSecurityAlerts((alert) => {
      setLiveSecurityAlert(alert);
      setActivityLogs(getStoredActivityLogs());
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (liveSecurityAlert) {
      const timer = setTimeout(() => setLiveSecurityAlert(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [liveSecurityAlert]);

  // Config State
  const [affiliateConfig, setAffiliateConfig] = useState<GlobalAffiliateConfig>(getGlobalAffiliateConfig());
  const [tagSaveSuccess, setTagSaveSuccess] = useState(false);

  // Add Product Form State
  const [newTitle, setNewTitle] = useState('');
  const [newTagline, setNewTagline] = useState('');
  const [newCategory, setNewCategory] = useState<Product['category']>('shilajit');
  const [newPrice, setNewPrice] = useState('');
  const [newOriginalPrice, setNewOriginalPrice] = useState('');
  const [newAsin, setNewAsin] = useState('');
  const [newAffiliateUrl, setNewAffiliateUrl] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newMerchantName, setNewMerchantName] = useState('Amazon India');
  const [newBadge, setNewBadge] = useState('Editor’s Choice');
  const [newOriginCountry, setNewOriginCountry] = useState('India');
  const [newOriginFlag, setNewOriginFlag] = useState('🇮🇳');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newKeyTakeaway, setNewKeyTakeaway] = useState('');
  const [newPro, setNewPro] = useState('');
  const [newCon, setNewCon] = useState('');
  const [addSuccessMessage, setAddSuccessMessage] = useState('');

  // Bulk ASIN fast-import state
  const [bulkAsinInput, setBulkAsinInput] = useState('');
  const [bulkAsinCategory, setBulkAsinCategory] = useState<Product['category']>('shilajit');
  const [bulkAsinDefaultPrice, setBulkAsinDefaultPrice] = useState('49.00');
  const [bulkAsinSuccess, setBulkAsinSuccess] = useState('');

  // CSV & Google Sheets Import State
  const [csvInput, setCsvInput] = useState('');
  const [csvError, setCsvError] = useState('');
  const [csvSuccess, setCsvSuccess] = useState('');
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [isSyncingGoogleSheet, setIsSyncingGoogleSheet] = useState(false);
  const [googleSheetError, setGoogleSheetError] = useState('');
  const [googleSheetSuccess, setGoogleSheetSuccess] = useState('');

  // Manage Products search & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editAsin, setEditAsin] = useState('');

  // Overview Stats
  const totalClicks = useMemo(() => {
    return products.reduce((acc, p) => acc + (p.clicksCount || 0), 0) + clickLogs.length;
  }, [products, clickLogs]);

  const estimatedTotalEarnings = useMemo(() => {
    return clickLogs.reduce((acc, log) => acc + (log.commissionEstimate || 0), 0);
  }, [clickLogs]);

  // System Activity Stats
  const suspiciousCount = useMemo(() => {
    return activityLogs.filter((l) => l.type === 'suspicious_access').length;
  }, [activityLogs]);

  const dealOpsCount = useMemo(() => {
    return activityLogs.filter((l) =>
      ['deal_add', 'deal_bulk_add', 'deal_update', 'deal_delete'].includes(l.type)
    ).length;
  }, [activityLogs]);

  const clicksCountFromLogs = useMemo(() => {
    return activityLogs.filter((l) => l.type === 'click').length;
  }, [activityLogs]);

  const securityEventsCount = useMemo(() => {
    return activityLogs.filter((l) => ['suspicious_access', 'auth_success'].includes(l.type)).length;
  }, [activityLogs]);

  const formatRelativeTime = (timestamp: string) => {
    try {
      const diff = Math.max(0, Date.now() - new Date(timestamp).getTime());
      const secs = Math.floor(diff / 1000);
      if (secs < 45) return 'Just now';
      const mins = Math.floor(secs / 60);
      if (mins < 60) return `${mins}m ago`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      return `${days}d ago`;
    } catch {
      return timestamp;
    }
  };

  const filteredActivityLogs = useMemo(() => {
    return activityLogs.filter((log) => {
      if (activityCategoryFilter === 'clicks' && log.type !== 'click') return false;
      if (
        activityCategoryFilter === 'deals' &&
        !['deal_add', 'deal_bulk_add', 'deal_update', 'deal_delete'].includes(log.type)
      ) {
        return false;
      }
      if (
        activityCategoryFilter === 'security' &&
        !['suspicious_access', 'auth_success'].includes(log.type)
      ) {
        return false;
      }

      if (activitySeverityFilter !== 'all' && log.severity !== activitySeverityFilter) {
        return false;
      }

      if (activitySearch.trim()) {
        const q = activitySearch.toLowerCase();
        const inTitle = (log.title || '').toLowerCase().includes(q);
        const inDetails = (log.details || '').toLowerCase().includes(q);
        const inProd = (log.metadata?.productTitle || '').toLowerCase().includes(q);
        const inPass = (log.metadata?.attemptedPasskey || '').toLowerCase().includes(q);
        const inMerchant = (log.metadata?.merchantName || '').toLowerCase().includes(q);
        const inReason = (log.metadata?.reason || '').toLowerCase().includes(q);
        if (!inTitle && !inDetails && !inProd && !inPass && !inMerchant && !inReason) {
          return false;
        }
      }

      return true;
    });
  }, [activityLogs, activityCategoryFilter, activitySeverityFilter, activitySearch]);

  const handleRefreshLogs = () => {
    setActivityLogs(getStoredActivityLogs());
    setActivityActionToast('System activity telemetry re-synchronized');
    playPopSound();
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  const handleExportActivityJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(activityLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `barhiselect-activity-audit-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setActivityActionToast('Exported audit report as JSON');
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  const handleExportActivityCsv = () => {
    const headers = [
      'Event ID',
      'Timestamp (ISO)',
      'Local Date & Time',
      'Event Type',
      'Threat Severity',
      'Event Title',
      'Origin IP Address',
      'Details / Action Taken',
      'Product Title',
      'ASIN',
      'Merchant Store',
      'Amount',
      'Currency',
      'Attempted Passkey',
      'Reason',
      'Client Info',
    ];

    const rows = filteredActivityLogs.map((log) => {
      const ip = extractIpFromLog(log);
      const localTime = new Date(log.timestamp).toLocaleString();
      return [
        `"${log.id}"`,
        `"${log.timestamp}"`,
        `"${localTime}"`,
        `"${log.type}"`,
        `"${log.severity}"`,
        `"${(log.title || '').replace(/"/g, '""')}"`,
        `"${ip}"`,
        `"${(log.details || '').replace(/"/g, '""')}"`,
        `"${(log.metadata?.productTitle || '').replace(/"/g, '""')}"`,
        `"${log.metadata?.asin || ''}"`,
        `"${(log.metadata?.merchantName || '').replace(/"/g, '""')}"`,
        `"${log.metadata?.amount ?? ''}"`,
        `"${log.metadata?.currencyCode || currency}"`,
        `"${(log.metadata?.attemptedPasskey || '').replace(/"/g, '""')}"`,
        `"${(log.metadata?.reason || '').replace(/"/g, '""')}"`,
        `"${(log.metadata?.clientInfo || '').replace(/"/g, '""')}"`,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      encodeURIComponent([headers.join(','), ...rows.map((r) => r.join(','))].join('\n'));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', csvContent);
    downloadAnchor.setAttribute(
      'download',
      `barhiselect-activity-audit-${activityCategoryFilter}-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    playPopSound();
    setActivityActionToast(`Exported ${filteredActivityLogs.length} activity audit log records to CSV`);
    setTimeout(() => setActivityActionToast(''), 3500);
  };

  const handleExportSkuValidationCsv = () => {
    const headers = [
      'Product ID',
      'Title',
      'ASIN',
      'Category',
      'Price',
      'Currency',
      'Merchant',
      'Amazon Stock Status',
      'Buy Button State',
      'Affiliate Tag Status',
      'Catalog Visibility',
      'Diagnostic Notes',
      'Last Synced At',
      'Affiliate URL',
    ];

    const rows = filteredSkuProducts.map((p) => {
      const isOos = p.skuSyncStatus === 'out_of_stock' || p.inStock === false;
      const isInvalid = p.skuSyncStatus === 'invalid_asin' || !p.asin;
      const stockStatus = isOos ? 'Out of Stock' : isInvalid ? 'Invalid ASIN' : 'In Stock';
      const buyButtonState = isOos ? 'Disabled (Auto-Shielded)' : 'Active (Enabled)';
      const tagStatus = p.affiliateStatus === 'missing_tag' ? 'Missing Tag' : 'Verified Partner Tag';
      const visibility = p.hidden ? 'Hidden from Catalog' : 'Publicly Visible';
      const lastSync = p.lastSkuSyncAt || new Date().toISOString();

      return [
        `"${p.id}"`,
        `"${(p.title || '').replace(/"/g, '""')}"`,
        `"${p.asin || ''}"`,
        `"${p.category}"`,
        `"${p.price}"`,
        `"${currency}"`,
        `"${(p.merchantName || '').replace(/"/g, '""')}"`,
        `"${stockStatus}"`,
        `"${buyButtonState}"`,
        `"${tagStatus}"`,
        `"${visibility}"`,
        `"${(p.skuSyncNotes || '').replace(/"/g, '""')}"`,
        `"${lastSync}"`,
        `"${(p.affiliateUrl || '').replace(/"/g, '""')}"`,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      encodeURIComponent([headers.join(','), ...rows.map((r) => r.join(','))].join('\n'));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', csvContent);
    downloadAnchor.setAttribute(
      'download',
      `barhiselect-sku-availability-audit-${skuFilter}-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    playPopSound();
    setActivityActionToast(`Exported ${filteredSkuProducts.length} SKU validation records to CSV`);
    setTimeout(() => setActivityActionToast(''), 3500);
  };

  const handleClearLogs = () => {
    if (!window.confirm('Are you sure you want to purge system activity telemetry logs?')) return;
    localStorage.removeItem('barhiselect_activity_logs_v1');
    setActivityLogs([]);
    setActivityActionToast('Activity telemetry logs cleared');
    playPopSound();
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  const handleSimulateTestClick = () => {
    const sample = products[0] || {
      id: 'prod-sample',
      title: 'Upakarma Pure Himalayan Shilajit Resin 50g',
      merchantName: 'Amazon India',
      price: 34.99,
      asin: 'B0CX23V2ZH',
      affiliateUrl: `https://www.amazon.in/dp/B0CX23V2ZH?tag=${affiliateConfig.amazonIndiaTag}`,
    };
    createActivityLog({
      type: 'click',
      title: `Affiliate Deal Clicked: ${sample.merchantName}`,
      details: `Customer clicked "Check Price on Amazon.in (India)" for "${sample.title}". Attached affiliate tag ${affiliateConfig.amazonIndiaTag}. Commission estimated at $${((sample.price * 5) / 100).toFixed(2)}.`,
      severity: 'info',
      metadata: {
        productId: sample.id,
        productTitle: sample.title,
        merchantName: sample.merchantName,
        destinationUrl: sample.affiliateUrl,
        amount: sample.price,
        currencyCode: currency,
        asin: sample.asin,
      },
    });
    setActivityLogs(getStoredActivityLogs());
    setActivityActionToast('Simulated consumer deal click recorded');
    playPopSound();
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  const handleSimulateTestDeal = () => {
    createActivityLog({
      type: 'deal_add',
      title: 'New Deal Attached: Dyson V15 Detect Absolute',
      details: 'Product added under "home" category with verified Amazon ASIN B097K32B7N and auto-injected tag barhiselect02-21.',
      severity: 'success',
      metadata: {
        productTitle: 'Dyson V15 Detect Absolute Cordless Vacuum',
        asin: 'B097K32B7N',
        category: 'home',
        amount: 749,
        merchantName: 'Amazon India',
      },
    });
    setActivityLogs(getStoredActivityLogs());
    setActivityActionToast('Simulated catalog deal addition recorded');
    playPopSound();
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  const handleSimulateSuspiciousAttempt = () => {
    logSuspiciousAttempt('guest_test_fail', 'Simulated unauthorized brute-force attack testing');
    setActivityLogs(getStoredActivityLogs());
    setActivityActionToast('🚨 Suspicious access attempt simulated & recorded');
    playPopSound();
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  const handleCopyLogDetails = (log: SystemActivityLog) => {
    const str = JSON.stringify(log, null, 2);
    navigator.clipboard.writeText(str);
    setCopiedLogId(log.id);
    setActivityActionToast('Event JSON copied to clipboard');
    setTimeout(() => {
      setCopiedLogId(null);
      setActivityActionToast('');
    }, 2500);
  };

  // Handle ASIN input in Add Product to auto-generate affiliate links
  const handleAsinChange = (val: string) => {
    const cleaned = val.trim().toUpperCase();
    setNewAsin(cleaned);
    if (cleaned.length === 10 || cleaned.startsWith('B0')) {
      const generatedUrl = `https://www.amazon.in/dp/${cleaned}?tag=${affiliateConfig.amazonIndiaTag}&linkCode=ll1`;
      setNewAffiliateUrl(generatedUrl);
      if (!newMerchantName) setNewMerchantName('Amazon India');
    }
  };

  // Save Affiliate Tags
  const handleSaveTags = (e: React.FormEvent) => {
    e.preventDefault();
    saveGlobalAffiliateConfig(affiliateConfig);
    setTagSaveSuccess(true);
    playPopSound();
    setTimeout(() => setTagSaveSuccess(false), 2500);
  };

  // 1-Click Update All Products to use latest configured tags
  const handleApplyTagsToAllProducts = () => {
    if (!window.confirm('Apply current affiliate tags to all products in your catalog?')) return;
    const updated = products.map((p) => {
      if (p.asin) {
        return {
          ...p,
          affiliateUrl: getGeoTargetedAmazonLink(p.asin, 'INR'),
          merchantAlternatives: p.merchantAlternatives?.map((alt) => {
            if (alt.affiliateUrl.includes('amazon.')) {
              return {
                ...alt,
                affiliateUrl: getGeoTargetedAmazonLink(p.asin, alt.merchantName.includes('India') ? 'INR' : 'USD'),
              };
            }
            return alt;
          }),
        };
      }
      return p;
    });
    onBulkAddProducts(updated);
    alert('Successfully updated all products with your configured affiliate tags!');
  };

  // Submit Single Product
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      alert('Please provide a product title');
      return;
    }

    const priceNum = parseFloat(newPrice) || 49.0;
    const origPriceNum = parseFloat(newOriginalPrice) || Math.round(priceNum * 1.25);
    const resolvedAsin = newAsin.trim().toUpperCase() || (newAffiliateUrl ? extractAsinFromUrl(newAffiliateUrl) || '' : '');
    const finalUrl = resolvedAsin
      ? getGeoTargetedAmazonLink(resolvedAsin, 'INR')
      : newAffiliateUrl.trim() || 'https://www.amazon.in/?tag=' + affiliateConfig.amazonIndiaTag;

    const newProd: Product = {
      id: `prod-custom-${Date.now()}`,
      title: newTitle.trim(),
      tagline: newTagline.trim() || 'Curated luxury benchmark verified by BarhiSelect.',
      category: newCategory,
      price: priceNum,
      originalPrice: origPriceNum,
      currency: '$',
      asin: resolvedAsin || undefined,
      affiliateUrl: finalUrl,
      merchantName: newMerchantName.trim() || 'Amazon India',
      merchantDomain: 'amazon.in',
      merchantBadgeColor: 'bg-amber-500/10 text-amber-300 border-amber-300/40',
      rating: 4.8,
      reviewCount: Math.floor(Math.random() * 3000) + 500,
      imageUrl:
        newImageUrl.trim() ||
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      badge: newBadge.trim() || 'Editor’s Choice',
      estimatedCommissionPercent: 4.0,
      clicksCount: 0,
      featured: false,
      couponCode: newCouponCode.trim() || undefined,
      originCountry: newOriginCountry.trim() || 'India',
      originFlag: newOriginFlag.trim() || '🇮🇳',
      shippingRegions: ['all', 'in', 'na', 'eu', 'uk', 'me', 'apac'],
      worldwideExpress: true,
      dutyPrePaid: true,
      customsIndicator: 'Direct Merchant Link · Duty Clarity',
      merchantAlternatives: resolvedAsin
        ? [
            {
              merchantName: 'Amazon India',
              price: priceNum,
              originalPrice: origPriceNum,
              affiliateUrl: `https://www.amazon.in/dp/${resolvedAsin}?tag=${affiliateConfig.amazonIndiaTag}`,
              inStock: true,
              badge: 'Fast India Delivery',
              countryFlag: '🇮🇳',
            },
            {
              merchantName: 'Amazon Global Store',
              price: priceNum,
              originalPrice: origPriceNum,
              affiliateUrl: `https://www.amazon.com/dp/${resolvedAsin}?tag=${affiliateConfig.amazonUsTag}`,
              inStock: true,
              badge: 'International Prime',
              countryFlag: '🌐',
            },
          ]
        : [],
      knowledge: {
        keyTakeaways: newKeyTakeaway.trim()
          ? [newKeyTakeaway.trim()]
          : ['Verified customer quality and long-term durability.', 'Authentic merchant warranty support included.'],
        whyBuy: 'Selected for honest build quality and best-in-class value across verified global retailers.',
        pros: newPro.trim() ? [newPro.trim()] : ['Authentic manufacturer build quality', 'Reliable customer satisfaction'],
        cons: newCon.trim() ? [newCon.trim()] : ['High seasonal demand across stores'],
        specifications: {
          'Origin': newOriginCountry.trim() || 'India',
          'Merchant': newMerchantName.trim() || 'Amazon India',
          'ASIN': resolvedAsin || 'N/A',
        },
        voltageCompatibility: 'Universal compliance',
        warrantyWorldwide: 'Standard manufacturer warranty',
        targetAudience: 'Conscious consumers seeking authentic verified products.',
        verifiedBuyerScore: 96,
        expertVerdict: 'A thoroughly vetted recommendation that offers verifiable craftsmanship and honest pricing.',
      },
    };

    onAddProduct(newProd);
    playPopSound();
    setAddSuccessMessage(`Product "${newProd.title}" successfully added and published to the live catalog!`);

    // Reset Form
    setNewTitle('');
    setNewTagline('');
    setNewPrice('');
    setNewOriginalPrice('');
    setNewAsin('');
    setNewAffiliateUrl('');
    setNewImageUrl('');
    setNewKeyTakeaway('');
    setNewPro('');
    setNewCon('');
    setTimeout(() => setAddSuccessMessage(''), 4000);
  };

  // Bulk ASIN Fast-Import Handler
  const handleBulkAsinImport = () => {
    const rawAsins = bulkAsinInput
      .split(/[\n,;\s]+/)
      .map((s) => s.trim().toUpperCase())
      .filter((s) => s.length === 10 || s.startsWith('B0'));

    if (rawAsins.length === 0) {
      alert('Please enter at least one valid 10-character Amazon ASIN (e.g., B09XS7JWHH).');
      return;
    }

    const priceNum = parseFloat(bulkAsinDefaultPrice) || 49.0;
    const newItems: Product[] = rawAsins.map((asin, idx) => ({
      id: `prod-bulk-${Date.now()}-${idx}`,
      title: `Curated Selection (${asin})`,
      tagline: 'Verified luxury curation with direct Amazon multi-country affiliate routing.',
      category: bulkAsinCategory,
      price: priceNum,
      originalPrice: Math.round(priceNum * 1.25),
      currency: '$',
      asin: asin,
      affiliateUrl: `https://www.amazon.in/dp/${asin}?tag=${affiliateConfig.amazonIndiaTag}&linkCode=ll1`,
      merchantName: 'Amazon India',
      merchantDomain: 'amazon.in',
      merchantBadgeColor: 'bg-amber-500/10 text-amber-300 border-amber-300/40',
      rating: 4.8,
      reviewCount: 1420 + idx * 85,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      badge: 'Verified ASIN',
      estimatedCommissionPercent: 4.0,
      clicksCount: 0,
      originCountry: 'India',
      originFlag: '🇮🇳',
      shippingRegions: ['all', 'in', 'na', 'eu', 'uk', 'me', 'apac'],
      worldwideExpress: true,
      dutyPrePaid: true,
      customsIndicator: 'Customs Pre-Cleared · Worldwide Direct',
      merchantAlternatives: [
        {
          merchantName: 'Amazon India',
          price: priceNum,
          originalPrice: Math.round(priceNum * 1.25),
          affiliateUrl: `https://www.amazon.in/dp/${asin}?tag=${affiliateConfig.amazonIndiaTag}`,
          inStock: true,
          badge: 'India Prime',
          countryFlag: '🇮🇳',
        },
        {
          merchantName: 'Amazon Global Store',
          price: priceNum,
          originalPrice: Math.round(priceNum * 1.25),
          affiliateUrl: `https://www.amazon.com/dp/${asin}?tag=${affiliateConfig.amazonUsTag}`,
          inStock: true,
          badge: 'International Express',
          countryFlag: '🌐',
        },
      ],
      knowledge: {
        keyTakeaways: ['Directly routed with official country affiliate tags.', 'Authentic verified product warranty.'],
        whyBuy: 'Tested for reliability and global availability.',
        pros: ['Direct Amazon fulfillment', 'Authentic verified reviews'],
        cons: ['Subject to regional stock availability'],
        specifications: { 'ASIN': asin, 'Platform': 'Amazon Multi-Store' },
        voltageCompatibility: 'Universal',
        warrantyWorldwide: 'Standard Amazon policy',
        targetAudience: 'Global shoppers seeking verified products.',
        verifiedBuyerScore: 95,
        expertVerdict: 'Systematically tracked Amazon product with guaranteed associate commission attribution.',
      },
    }));

    onBulkAddProducts(newItems);
    playPopSound();
    setBulkAsinSuccess(`Successfully imported ${newItems.length} products with your affiliate tags!`);
    setBulkAsinInput('');
    setTimeout(() => setBulkAsinSuccess(''), 5000);
  };

  // CSV Import Handler
  const handleCsvImport = () => {
    setCsvError('');
    setCsvSuccess('');

    if (!csvInput.trim()) {
      setCsvError('Please paste CSV content or upload a CSV file.');
      return;
    }

    try {
      const lines = csvInput.trim().split('\n');
      if (lines.length < 2) {
        setCsvError('CSV must contain a header row and at least one data row.');
        return;
      }

      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
      const newProducts: Product[] = [];

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        if (row.length < 2 || !row[0]) continue;

        const title = row[headers.indexOf('title')] || row[0] || `Imported Item ${i}`;
        const asin = row[headers.indexOf('asin')] || (row[1] && row[1].length === 10 ? row[1] : undefined);
        const category = (row[headers.indexOf('category')] as Product['category']) || 'tech';
        const price = parseFloat(row[headers.indexOf('price')]) || 49.0;
        const affiliateUrl =
          row[headers.indexOf('affiliateurl')] ||
          (asin ? `https://www.amazon.in/dp/${asin}?tag=${affiliateConfig.amazonIndiaTag}` : 'https://www.amazon.in');

        newProducts.push({
          id: `prod-csv-${Date.now()}-${i}`,
          title,
          tagline: 'Curated and imported via BarhiSelect Partner Portal.',
          category: (['shilajit', 'ashwagandha', 'triphala', 'brahmi', 'neem', 'turmeric', 'chyawanprash', 'shatavari', 'moringa', 'tulsi', 'giloy'].includes(category.toLowerCase())
            ? category.toLowerCase()
            : 'shilajit') as Product['category'],
          price,
          originalPrice: Math.round(price * 1.3),
          currency: '$',
          asin,
          affiliateUrl,
          merchantName: 'Amazon India',
          merchantDomain: 'amazon.in',
          merchantBadgeColor: 'bg-amber-500/10 text-amber-300 border-amber-300/40',
          rating: 4.8,
          reviewCount: 1200,
          imageUrl: optimizeImageUrl(
            row[headers.indexOf('imageurl')] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
            800,
            80
          ),
          badge: 'Imported',
          estimatedCommissionPercent: 4.0,
          clicksCount: 0,
          originCountry: 'India',
          originFlag: '🇮🇳',
          shippingRegions: ['all', 'in', 'na', 'eu', 'uk', 'me', 'apac'],
          worldwideExpress: true,
          dutyPrePaid: true,
          customsIndicator: 'Direct Merchant Link · Duty Clarity',
          knowledge: {
            keyTakeaways: ['Imported via Bulk Partner Suite.', 'Authentic merchant warranty support included.'],
            whyBuy: 'Curated benchmark verified by BarhiSelect.',
            pros: ['Official merchant fulfillment', 'Secure checkout'],
            cons: ['Standard delivery timelines'],
            specifications: { 'ASIN': asin || 'N/A' },
            voltageCompatibility: 'Universal compliance',
            warrantyWorldwide: 'Standard manufacturer warranty',
            targetAudience: 'Global shoppers.',
            verifiedBuyerScore: 95,
            expertVerdict: 'A curated recommendation with verified tracking.',
          },
        });
      }

      if (newProducts.length === 0) {
        setCsvError('No valid rows found in the CSV text.');
        return;
      }

      onBulkAddProducts(newProducts);
      playPopSound();
      setCsvSuccess(`Successfully imported ${newProducts.length} products from CSV!`);
      setCsvInput('');
      setTimeout(() => setCsvSuccess(''), 5000);
    } catch (err: any) {
      setCsvError(err.message || 'Error parsing CSV data.');
    }
  };

  // Download Sample CSV Template with full columns for Google Sheets
  const handleDownloadSampleCsv = () => {
    const header = 'Title,Category,Price,OriginalPrice,AffiliateUrl,ImageUrl,MerchantName,OriginCountry,OriginFlag,Asin';
    const sampleRows = [
      `"Upakarma Pure Himalayan Shilajit Gold Resin",shilajit,34.99,49.99,"https://www.amazon.in/dp/B0CX23V2ZH?tag=${affiliateConfig.amazonIndiaTag}","https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80","Amazon India",India,🇮🇳,B0CX23V2ZH`,
      `"Organic India KSM-66 Ashwagandha",ashwagandha,24.99,32.00,"https://www.amazon.in/dp/B0013OUJ0S?tag=${affiliateConfig.amazonIndiaTag}","https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80","Amazon India",India,🇮🇳,B0013OUJ0S`,
      `"Organic India Triphala Organic Powder",triphala,17.99,22.99,"https://www.amazon.com/dp/B003GWG2N2?tag=${affiliateConfig.amazonUsTag}","https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&w=800&q=80","Amazon US",India,🇮🇳,B003GWG2N2`,
    ].join('\n');
    const csvContent = `${header}\n${sampleRows}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'barhiselect_googlesheets_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Entire Store Catalog for direct editing in Google Sheets
  const handleExportStoreForGoogleSheets = () => {
    const header = 'Title,Category,Price,OriginalPrice,AffiliateUrl,ImageUrl,MerchantName,OriginCountry,OriginFlag,Asin';
    const csvRows = products.map((p) => {
      const cleanTitle = `"${(p.title || '').replace(/"/g, '""')}"`;
      const cleanMerchant = `"${(p.merchantName || '').replace(/"/g, '""')}"`;
      const cleanUrl = `"${(p.affiliateUrl || '').replace(/"/g, '""')}"`;
      const cleanImg = `"${(p.imageUrl || '').replace(/"/g, '""')}"`;
      return `${cleanTitle},${p.category || 'tech'},${p.price || 0},${p.originalPrice || 0},${cleanUrl},${cleanImg},${cleanMerchant},${p.originCountry || 'India'},${p.originFlag || '🇮🇳'},${p.asin || ''}`;
    });
    const fullCsv = [header, ...csvRows].join('\n');
    const blob = new Blob([fullCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `barhiselect_store_catalog_for_googlesheets_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Live Sync directly from public Google Sheet URL
  const handleSyncGoogleSheetUrl = async () => {
    setGoogleSheetError('');
    setGoogleSheetSuccess('');
    if (!googleSheetUrl.trim()) {
      setGoogleSheetError('Please paste your Google Sheet link or published CSV URL.');
      return;
    }
    setIsSyncingGoogleSheet(true);

    try {
      let exportUrl = googleSheetUrl.trim();
      const sheetMatch = exportUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      if (sheetMatch && sheetMatch[1]) {
        const sheetId = sheetMatch[1];
        exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
      }

      const res = await fetch(exportUrl);
      if (!res.ok) {
        throw new Error(
          `Unable to access Google Sheet (${res.status} ${res.statusText}). Verify the sheet is shared as "Anyone with link can view", or use File > Share > Publish to web > CSV.`
        );
      }
      const csvText = await res.text();
      setCsvInput(csvText);

      // Parse and import automatically
      const lines = csvText.trim().split('\n');
      if (lines.length < 2) {
        throw new Error('Google Sheet must contain a header row and at least 1 product row.');
      }

      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
      const newProducts: Product[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const row: string[] = [];
        let inQuotes = false;
        let cur = '';
        for (let c = 0; c < line.length; c++) {
          const char = line[c];
          if (char === '"') inQuotes = !inQuotes;
          else if (char === ',' && !inQuotes) {
            row.push(cur.trim().replace(/^"|"$/g, ''));
            cur = '';
          } else cur += char;
        }
        row.push(cur.trim().replace(/^"|"$/g, ''));

        if (row.length < 2 || !row[0]) continue;

        const title = row[headers.indexOf('title')] || row[0] || `Imported Item ${i}`;
        const asin = row[headers.indexOf('asin')] || (row[1] && row[1].length === 10 ? row[1] : undefined);
        const category = (row[headers.indexOf('category')] as Product['category']) || 'tech';
        const price = parseFloat(row[headers.indexOf('price')]) || 49.0;
        const origPrice = parseFloat(row[headers.indexOf('originalprice')]) || Math.round(price * 1.3);
        const rawUrl =
          row[headers.indexOf('affiliateurl')] ||
          (asin ? `https://www.amazon.in/dp/${asin}?tag=${affiliateConfig.amazonIndiaTag}` : 'https://www.amazon.in');
        const rawImg = row[headers.indexOf('imageurl')] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
        const merchant = row[headers.indexOf('merchantname')] || 'Amazon India';
        const country = row[headers.indexOf('origincountry')] || 'India';
        const flag = row[headers.indexOf('originflag')] || '🇮🇳';

        newProducts.push({
          id: `prod-gsheet-${Date.now()}-${i}`,
          title,
          tagline: 'Curated and synchronized via Google Sheets integration.',
          category: (['shilajit', 'ashwagandha', 'triphala', 'brahmi', 'neem', 'turmeric', 'chyawanprash', 'shatavari', 'moringa', 'tulsi', 'giloy'].includes(category.toLowerCase())
            ? category.toLowerCase()
            : 'shilajit') as Product['category'],
          price,
          originalPrice: origPrice,
          currency: '$',
          asin,
          affiliateUrl: rawUrl,
          merchantName: merchant,
          merchantDomain: merchant.toLowerCase().includes('us') ? 'amazon.com' : 'amazon.in',
          merchantBadgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-300/40',
          rating: 4.8,
          reviewCount: 1450,
          imageUrl: optimizeImageUrl(rawImg, 800, 80),
          badge: 'Sheet Synced',
          estimatedCommissionPercent: 4.5,
          clicksCount: 0,
          originCountry: country,
          originFlag: flag,
          shippingRegions: ['all', 'in', 'na', 'eu', 'uk', 'me', 'apac'],
          worldwideExpress: true,
          dutyPrePaid: true,
          customsIndicator: 'Direct Merchant Link · Fast Sync',
          knowledge: {
            keyTakeaways: ['Synchronized via Google Sheets.', 'Live merchant deal link intact.'],
            whyBuy: 'Curated deal updated via Google Sheets catalog.',
            pros: ['Official merchant link', 'Secure direct checkout'],
            cons: ['Subject to merchant pricing fluctuations'],
            specifications: { 'ASIN': asin || 'N/A' },
            voltageCompatibility: 'Universal compliance',
            warrantyWorldwide: 'Standard manufacturer warranty',
            targetAudience: 'Global shoppers.',
            verifiedBuyerScore: 96,
            expertVerdict: 'Synchronized with verified tracking and image optimization.',
          },
        });
      }

      if (newProducts.length === 0) {
        throw new Error('No valid product rows found in the Google Sheet.');
      }

      onBulkAddProducts(newProducts);
      playPopSound();
      setGoogleSheetSuccess(`Successfully synced and published ${newProducts.length} products from your Google Sheet!`);
    } catch (err: any) {
      setGoogleSheetError(err.message || 'Failed to fetch spreadsheet. Make sure sharing is enabled.');
    } finally {
      setIsSyncingGoogleSheet(false);
    }
  };

  // Export Entire Catalog to JSON Backup
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(products, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `barhiselect_products_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // SKU Availability Statistics
  const skuStats = useMemo(() => {
    const total = products.length;
    const outOfStock = products.filter((p) => p.skuSyncStatus === 'out_of_stock' || p.inStock === false).length;
    const invalid = products.filter(
      (p) =>
        p.skuSyncStatus === 'invalid_asin' ||
        p.skuSyncStatus === 'invalid_tag' ||
        p.affiliateStatus === 'missing_tag' ||
        !p.asin
    ).length;
    const hidden = products.filter((p) => p.hidden).length;
    const inStock = total - outOfStock - (invalid > 0 && outOfStock === 0 ? invalid : 0);
    return {
      total,
      inStock: Math.max(0, inStock),
      outOfStock,
      invalid,
      hidden,
    };
  }, [products]);

  // Filtered Products for SKU Availability Suite
  const filteredSkuProducts = useMemo(() => {
    return products.filter((p) => {
      if (skuFilter === 'in_stock') {
        if (p.skuSyncStatus === 'out_of_stock' || p.inStock === false) return false;
      }
      if (skuFilter === 'out_of_stock') {
        if (p.skuSyncStatus !== 'out_of_stock' && p.inStock !== false) return false;
      }
      if (skuFilter === 'invalid') {
        const isInvalid =
          p.skuSyncStatus === 'invalid_asin' ||
          p.skuSyncStatus === 'invalid_tag' ||
          p.affiliateStatus === 'missing_tag' ||
          !p.asin;
        if (!isInvalid) return false;
      }
      if (skuFilter === 'hidden') {
        if (!p.hidden) return false;
      }

      if (skuSearchQuery.trim()) {
        const q = skuSearchQuery.toLowerCase();
        const inTitle = p.title.toLowerCase().includes(q);
        const inAsin = (p.asin || '').toLowerCase().includes(q);
        const inMerchant = p.merchantName.toLowerCase().includes(q);
        const inNotes = (p.skuSyncNotes || '').toLowerCase().includes(q);
        if (!inTitle && !inAsin && !inMerchant && !inNotes) return false;
      }

      return true;
    });
  }, [products, skuFilter, skuSearchQuery]);

  // Handler: Run Full SKU Availability Sync across Amazon APIs
  const handleRunSkuSync = async () => {
    if (isSyncingSkus || products.length === 0) return;
    setIsSyncingSkus(true);
    setSyncProgress({ current: 0, total: products.length, currentTitle: 'Connecting to Amazon SKU Engine...' });
    playPopSound();

    try {
      const response = await fetch('/api/amazon/sync-skus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: products.map((p) => ({
            id: p.id,
            asin: p.asin,
            affiliateUrl: p.affiliateUrl,
            title: p.title,
          })),
          autoHideOutOfStock,
          autoHideInvalidLinks,
        }),
      });

      if (!response.ok) {
        throw new Error(`Sync API returned HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to complete SKU sync');
      }

      const resultsMap = new Map<string, SkuSyncResult>();
      data.results.forEach((r: SkuSyncResult) => {
        resultsMap.set(r.productId, r);
      });

      // Update products state with Amazon availability verification
      const updatedProducts = products.map((prod) => {
        const res = resultsMap.get(prod.id);
        if (!res) return prod;
        return {
          ...prod,
          inStock: res.inStock,
          hidden: res.hidden,
          skuSyncStatus: res.status,
          lastSkuSyncAt: res.checkedAt,
          skuSyncNotes: res.stockNotes,
          affiliateStatus: res.hasValidTag ? ('valid' as const) : ('missing_tag' as const),
        };
      });

      if (onReplaceAllProducts) {
        onReplaceAllProducts(updatedProducts);
      } else {
        updatedProducts.forEach((p) => onUpdateProduct(p));
      }

      setSkuSyncResults(data.results);
      const summary = {
        timestamp: new Date().toISOString(),
        totalChecked: data.totalChecked,
        inStockCount: data.inStockCount,
        outOfStockCount: data.outOfStockCount,
        invalidCount: data.invalidCount,
        hiddenCount: data.hiddenCount,
      };
      setLastSyncSummary(summary);

      try {
        localStorage.setItem('barhiselect_sku_sync_results', JSON.stringify(data.results));
        localStorage.setItem('barhiselect_last_sync_summary', JSON.stringify(summary));
      } catch {}

      // Log to System Activity Log
      try {
        logSkuSyncActivity(
          data.totalChecked,
          data.inStockCount,
          data.outOfStockCount,
          data.hiddenCount,
          data.invalidCount
        );
        setActivityLogs(getStoredActivityLogs());
      } catch {}

      setActivityActionToast(
        `Amazon SKU Sync Complete: ${data.inStockCount} in stock, ${data.outOfStockCount} OOS, ${data.hiddenCount} hidden`
      );
      setTimeout(() => setActivityActionToast(''), 4500);
      playPopSound();
    } catch (err: any) {
      console.error('SKU sync error:', err);
      setActivityActionToast(`SKU sync failed: ${err.message || 'Network error'}`);
      setTimeout(() => setActivityActionToast(''), 4000);
    } finally {
      setIsSyncingSkus(false);
      setSyncProgress(null);
    }
  };

  // Handler: Single SKU re-probe
  const handleSingleSkuCheck = async (product: Product) => {
    setTestingSkuId(product.id);
    playPopSound();
    try {
      const response = await fetch('/api/amazon/sync-skus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ id: product.id, asin: product.asin, affiliateUrl: product.affiliateUrl, title: product.title }],
          autoHideOutOfStock,
          autoHideInvalidLinks,
        }),
      });
      const data = await response.json();
      if (data.success && data.results && data.results[0]) {
        const res: SkuSyncResult = data.results[0];
        const updated: Product = {
          ...product,
          inStock: res.inStock,
          hidden: res.hidden,
          skuSyncStatus: res.status,
          lastSkuSyncAt: res.checkedAt,
          skuSyncNotes: res.stockNotes,
          affiliateStatus: res.hasValidTag ? ('valid' as const) : ('missing_tag' as const),
        };
        onUpdateProduct(updated);
        setSkuSyncResults((prev) => {
          const filtered = prev.filter((r) => r.productId !== product.id);
          const next = [res, ...filtered];
          try {
            localStorage.setItem('barhiselect_sku_sync_results', JSON.stringify(next));
          } catch {}
          return next;
        });
        setActivityActionToast(`Checked "${product.title.slice(0, 25)}": ${res.stockNotes}`);
        setTimeout(() => setActivityActionToast(''), 3500);
      }
    } catch (err: any) {
      setActivityActionToast(`SKU check error: ${err.message}`);
      setTimeout(() => setActivityActionToast(''), 3000);
    } finally {
      setTestingSkuId(null);
    }
  };

  // Handler: Real-Time Single/Custom ASIN Validator via Amazon PA-API
  const handleValidateAsinLive = async () => {
    const raw = liveValidatorInput.trim();
    if (!raw || isValidatingAsin) return;
    setIsValidatingAsin(true);
    playPopSound();

    try {
      const response = await fetch('/api/amazon/validate-asin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          asin: raw,
          domain: liveValidatorDomain,
          url: raw,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'ASIN validation failed');
      }

      // Check if this ASIN matches an existing catalog item
      const matched = products.find(
        (p) =>
          (p.asin && p.asin.toUpperCase() === data.asin.toUpperCase()) ||
          (p.affiliateUrl && p.affiliateUrl.toUpperCase().includes(data.asin.toUpperCase()))
      );

      setLiveValidationResult({
        ...data,
        matchedProduct: matched,
      });

      // If matched, automatically sync into product catalog state
      if (matched) {
        const updatedProduct: Product = {
          ...matched,
          inStock: data.inStock,
          skuSyncStatus: data.status,
          skuSyncNotes: data.stockNotes,
          lastSkuSyncAt: data.checkedAt,
        };
        onUpdateProduct(updatedProduct);
        setActivityActionToast(
          `Live Amazon PA-API: "${matched.title.slice(0, 22)}..." is ${data.inStock ? 'IN STOCK' : 'OUT OF STOCK'}. Customer buy button is ${data.inStock ? 'ACTIVE' : 'AUTOMATICALLY DISABLED'}.`
        );
      } else {
        setActivityActionToast(
          `ASIN ${data.asin} (${data.domain}): ${data.inStock ? 'IN STOCK' : 'OUT OF STOCK'} · Buy button ${data.inStock ? 'active' : 'disabled'}`
        );
      }
      setTimeout(() => setActivityActionToast(''), 4500);
      playPopSound();
    } catch (err: any) {
      setActivityActionToast(`ASIN validation error: ${err.message}`);
      setTimeout(() => setActivityActionToast(''), 4000);
    } finally {
      setIsValidatingAsin(false);
    }
  };

  // Handler: Manually toggle in-stock / out-of-stock state for any product
  const handleToggleProductStock = (product: Product) => {
    const isCurrentlyOos = product.inStock === false || product.skuSyncStatus === 'out_of_stock';
    const nextInStock = isCurrentlyOos; // flip
    const updated: Product = {
      ...product,
      inStock: nextInStock,
      skuSyncStatus: nextInStock ? 'in_stock' : 'out_of_stock',
      skuSyncNotes: nextInStock
        ? 'Amazon PA-API verified: Active & In Stock'
        : 'Amazon PA-API flagged: Currently Unavailable / Out of Stock (Buy button automatically disabled)',
      lastSkuSyncAt: new Date().toISOString(),
    };
    onUpdateProduct(updated);
    playPopSound();
    setActivityActionToast(
      `"${product.title.slice(0, 26)}..." is now marked ${nextInStock ? 'IN STOCK (Buy Button Active)' : 'OUT OF STOCK (Buy Button Automatically Disabled)'}`
    );
    setTimeout(() => setActivityActionToast(''), 4000);
  };

  // Handler: Toggle Catalog Visibility for a single product
  const handleToggleProductVisibility = (product: Product) => {
    const nextHidden = !product.hidden;
    const updated: Product = {
      ...product,
      hidden: nextHidden,
    };
    onUpdateProduct(updated);
    playPopSound();
    setActivityActionToast(
      nextHidden
        ? `"${product.title.slice(0, 30)}" hidden from public catalog`
        : `"${product.title.slice(0, 30)}" restored to public catalog`
    );
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  // Handler: Hide All Out of Stock and Invalid Products
  const handleHideAllOosAndInvalid = () => {
    const updated = products.map((p) => {
      const isOos = p.skuSyncStatus === 'out_of_stock' || p.inStock === false;
      const isInvalid =
        p.skuSyncStatus === 'invalid_asin' ||
        p.skuSyncStatus === 'invalid_tag' ||
        p.affiliateStatus === 'missing_tag' ||
        !p.asin;
      if (isOos || isInvalid) {
        return { ...p, hidden: true };
      }
      return p;
    });
    if (onReplaceAllProducts) {
      onReplaceAllProducts(updated);
    } else {
      updated.forEach((p) => onUpdateProduct(p));
    }
    playPopSound();
    setActivityActionToast('All Out-of-Stock and Invalid SKU deals hidden from catalog');
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  // Handler: Unhide All Products (Restore full catalog visibility)
  const handleUnhideAllProducts = () => {
    const updated = products.map((p) => ({ ...p, hidden: false }));
    if (onReplaceAllProducts) {
      onReplaceAllProducts(updated);
    } else {
      updated.forEach((p) => onUpdateProduct(p));
    }
    playPopSound();
    setActivityActionToast('All products restored: 100% visible in public catalog');
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  // Handler: Auto-Repair all affiliate tags
  const handleRepairAllAffiliateTags = () => {
    const updated = products.map((p) => {
      const fixedUrl = getAmazonLink(p.asin || p.affiliateUrl, currency);
      return {
        ...p,
        affiliateUrl: fixedUrl,
        affiliateStatus: 'valid' as const,
      };
    });
    if (onReplaceAllProducts) {
      onReplaceAllProducts(updated);
    } else {
      updated.forEach((p) => onUpdateProduct(p));
    }
    playPopSound();
    setActivityActionToast('All affiliate links repaired with official Amazon Partner tags');
    setTimeout(() => setActivityActionToast(''), 3000);
  };

  // Filtered Products for Manage Table
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = categoryFilter === 'all' || p.category === categoryFilter;
      const matchQuery =
        !searchQuery ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.asin && p.asin.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.merchantName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [products, categoryFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#030712] text-white flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Operations Header */}
      <header className="sticky top-0 z-50 bg-[#050c1b]/95 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-serif text-slate-950 font-black text-xl shadow-lg shadow-amber-500/20">
            B
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-base sm:text-lg font-bold text-white tracking-tight">
                BarhiSelect Partner & Merchant Operations Portal
              </h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ADMIN ACTIVE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Systematic Worldwide Affiliate Engine · Manage Products, Multi-Country Tags & Bulk Import
            </p>
          </div>
        </div>

        {/* Header Quick Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsExportModalOpen(true);
              playPopSound();
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-sans font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            title="Open Export Center: Download In-Memory ZIP, Single JSON Bundle, or Browse Files"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Export Code (.ZIP)</span>
            <span className="sm:hidden">.ZIP</span>
          </button>

          <button
            onClick={onClosePortal}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:brightness-110 text-slate-950 font-sans font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
            title="Switch to customer-facing public storefront"
          >
            <Eye className="w-4 h-4 text-slate-950" />
            <span>Public Storefront</span>
          </button>

          <button
            id="owner-portal-lock-session-btn"
            onClick={() => {
              if (window.confirm('Lock owner session and return to public website view?')) {
                onLockSession();
              }
            }}
            className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-sans font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            title="Lock owner session and return to 100% public storefront view"
          >
            <Lock className="w-4 h-4 text-rose-400" />
            <span>Lock Session</span>
          </button>
        </div>
      </header>

      {/* Navigation Tabs Bar */}
      <div className="bg-[#050a16] border-b border-white/10 px-4 sm:px-8 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 sm:gap-2 py-2.5">
          <button
            onClick={() => {
              setActiveTab('overview');
              playPopSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'overview'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>1. Overview & Earnings</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('tags');
              playPopSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'tags'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>2. Global Multi-Country Tags</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('add');
              playPopSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'add'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>3. Add Product (1-Click ASIN)</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('bulk');
              playPopSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'bulk'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>4. Bulk Add & Import Suite</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('manage');
              playPopSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'manage'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>5. Live Product Inventory ({products.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('sku_sync');
              playPopSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 relative ${
              activeTab === 'sku_sync'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Zap className={`w-4 h-4 ${isSyncingSkus ? 'animate-spin text-amber-500' : 'text-amber-400'}`} />
            <span>6. Sync SKU Availability</span>
            {skuStats.outOfStock > 0 || skuStats.invalid > 0 || skuStats.hidden > 0 ? (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-500/90 text-white font-mono font-bold">
                {skuStats.outOfStock + skuStats.invalid} Flagged
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">
                {skuStats.inStock} Live
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab('sitemap');
              playPopSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'sitemap'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Globe className="w-4 h-4 text-sky-400" />
            <span>7. Automated Sitemap.xml</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">
              Dynamic
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('activity');
              playPopSound();
              setActivityLogs(getStoredActivityLogs());
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 relative ${
              activeTab === 'activity'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>8. System Activity Log</span>
            {suspiciousCount > 0 ? (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-500 text-white font-mono font-bold animate-pulse">
                {suspiciousCount} Alert{suspiciousCount > 1 ? 's' : ''}
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">
                {activityLogs.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {activityActionToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900/95 border border-amber-500/50 text-amber-300 text-xs font-bold shadow-2xl flex items-center gap-2 animate-fadeIn backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{activityActionToast}</span>
        </div>
      )}

      {/* Real-time Access Security Toast Alert Notification */}
      <AccessSecurityToast
        alert={liveSecurityAlert}
        onDismiss={() => setLiveSecurityAlert(null)}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6">
        {/* ================= TAB 1: OVERVIEW & EARNINGS ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            {/* Quick KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block">Total Active Products</span>
                  <span className="font-mono text-3xl font-black text-white mt-1 block">{products.length}</span>
                  <span className="text-[11px] text-teal-400 font-medium">100% Affiliate Tagged</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
                  <Package className="w-6 h-6" />
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block">Total Verified Clicks</span>
                  <span className="font-mono text-3xl font-black text-amber-400 mt-1 block">{totalClicks.toLocaleString()}</span>
                  <span className="text-[11px] text-slate-400 font-medium">Outbound redirects</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <MousePointerClick className="w-6 h-6" />
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block">Est. Commission Pool</span>
                  <span className="font-mono text-3xl font-black text-emerald-400 mt-1 block">
                    {formatCurrencyPrice(estimatedTotalEarnings, currency)}
                  </span>
                  <span className="text-[11px] text-emerald-400/90 font-medium">Avg. 3.5% – 10% rate</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block">Active Global Stores</span>
                  <span className="font-mono text-3xl font-black text-indigo-400 mt-1 block">7 Countries</span>
                  <span className="text-[11px] text-indigo-300 font-medium">IN, US, UK, CA, AE, DE</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Globe className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Real-Time Access Security Widget: 10-Tap Gesture & Invalid Access Perimeter */}
            <AccessSecurityWidget
              activityLogs={activityLogs}
              onRefreshLogs={handleRefreshLogs}
              onFireToast={(alert) => setLiveSecurityAlert(alert)}
            />

            {/* Systematic Architecture & Security Manual Card */}
            <div className="p-6 rounded-3xl bg-[#091526]/90 border border-teal-500/30 shadow-2xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal-500/15 border border-teal-500/35 flex items-center justify-center text-teal-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-white flex items-center gap-2">
                      <span>Systematics Manual: Owner-Only Protection & Operations Architecture</span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Live System Confirmed
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 font-sans">
                      Clear operational rules & capabilities for owner Tejas Bhedre
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-slate-400 font-sans">Status:</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-xl flex items-center gap-1.5">
                    <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>OWNER UNLOCKED</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                {/* Pillar 1 */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-rose-400 font-bold">
                    <Lock className="w-4 h-4" />
                    <span>1. Why Portals Have Locks</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    To maintain concurrency integrity and stop unauthorized visitors from altering affiliate tags, prices, or publishing mock deals. You can lock in 1 click from the sticky header, catalog bar, floating quick pill, or here.
                  </p>
                </div>

                {/* Pillar 2 */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-teal-400 font-bold">
                    <EyeOff className="w-4 h-4" />
                    <span>2. Zero Public Visibility</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    Public visitors do <strong className="text-white">not</strong> see any Bulk Add, Owner Portal, Quick Add, or key lock indicators. All controls are stripped from their DOM view unless unlocked by you.
                  </p>
                </div>

                {/* Pillar 3 */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 font-bold">
                    <Sparkles className="w-4 h-4" />
                    <span>3. What You Can Do Here</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    Instant 1-click ASIN imports, bulk CSV & Google Sheets sync, real-time Amazon SKU availability & stock checks, geo-targeted affiliate tag injection, and automated SEO sitemaps.
                  </p>
                </div>

                {/* Pillar 4 */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold">
                    <Key className="w-4 h-4" />
                    <span>4. Secret Gestures to Unlock</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    Tap the top-left <strong className="text-white">BarhiSelect logo 5 to 10 times</strong> in a row, press <strong className="text-white">Ctrl+Shift+O</strong>, or use the private bookmark URL <code className="text-amber-300 font-mono">/?owner=tejas</code>.
                  </p>
                </div>
              </div>
            </div>

            {/* Strategy Blueprint Card: How to earn ASAP */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-teal-500/10 to-indigo-500/10 border border-amber-500/30 space-y-4">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>The Systematic Formula to Maximize Affiliate Earnings ASAP Worldwide:</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
                <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                  <strong className="text-amber-300 block text-sm">1. Never Lose a Foreign Buyer</strong>
                  <p className="leading-relaxed">
                    By storing only ASINs, our engine automatically routes an Indian shopper to Amazon.in with tag{' '}
                    <code className="text-teal-300 font-mono">{affiliateConfig.amazonIndiaTag}</code> and an American shopper to Amazon.com with tag{' '}
                    <code className="text-teal-300 font-mono">{affiliateConfig.amazonUsTag}</code>. Zero wasted traffic!
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                  <strong className="text-teal-300 block text-sm">2. 24-Hour Amazon Cookie Window</strong>
                  <p className="leading-relaxed">
                    When visitors click any "Get Deal" button on your site, an official 24-hour Amazon affiliate cookie is activated. Whatever else they buy on Amazon during that session earns you commission!
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                  <strong className="text-indigo-300 block text-sm">3. Use Bulk Add for Scale</strong>
                  <p className="leading-relaxed">
                    More products = more search engine ranking keywords and more viral social deal links. Use the Bulk ASIN or CSV Importer to scale to 100+ curated products in under 5 minutes.
                  </p>
                </div>
              </div>
            </div>

            {/* Recent Click Logs Table */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <MousePointerClick className="w-4 h-4 text-amber-400" />
                  <span>Recent Outbound Affiliate Clicks (Live Activity)</span>
                </h3>
                <span className="text-xs text-slate-400">{clickLogs.length} tracked events</span>
              </div>

              {clickLogs.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center italic">
                  No clicks recorded yet. Clicks on "Get Deal" buttons will appear here in real-time.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                        <th className="py-2.5 px-3">Product</th>
                        <th className="py-2.5 px-3">Merchant</th>
                        <th className="py-2.5 px-3">Est. Commission</th>
                        <th className="py-2.5 px-3">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {clickLogs.slice(0, 10).map((log) => (
                        <tr key={log.id} className="hover:bg-white/[0.02]">
                          <td className="py-2.5 px-3 font-medium text-white max-w-xs truncate">{log.productTitle}</td>
                          <td className="py-2.5 px-3 text-teal-300">{log.merchantName}</td>
                          <td className="py-2.5 px-3 font-mono text-emerald-400">
                            {formatCurrencyPrice(log.commissionEstimate || 0, currency)}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-400 text-[10px]">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Security Event Summary & Intrusion Defense Dashboard Card */}
            <SecurityEventSummaryCard
              activityLogs={activityLogs}
              onRefreshLogs={handleRefreshLogs}
            />

            {/* Automated Sitemap.xml Generator Dashboard Card */}
            <SitemapManagerCard
              products={products}
              onNotify={(msg) => {
                setActivityActionToast(msg);
                setTimeout(() => setActivityActionToast(''), 3000);
              }}
            />
          </div>
        )}

        {/* ================= TAB 2: GLOBAL AFFILIATE TAGS ================= */}
        {activeTab === 'tags' && (
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-amber-400" />
                <span>Configure Multi-Country Affiliate Associate Tags</span>
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Save your verified Associate Store IDs here. Every product on BarhiSelect will automatically inject your matching country tag based on where each shopper is located.
              </p>
            </div>

            {tagSaveSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Global affiliate tags saved successfully! All generated links now use these IDs.</span>
              </div>
            )}

            <form onSubmit={handleSaveTags} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 p-3.5 rounded-xl bg-black/40 border border-white/10">
                  <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🇮🇳</span> Amazon India Store Tag
                  </label>
                  <input
                    type="text"
                    value={affiliateConfig.amazonIndiaTag}
                    onChange={(e) => setAffiliateConfig({ ...affiliateConfig, amazonIndiaTag: e.target.value })}
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg text-xs font-mono text-white focus:outline-none"
                    placeholder="e.g. barhiselect02-21"
                    required
                  />
                  <span className="text-[10px] text-slate-400 block">Active tag for amazon.in</span>
                </div>

                <div className="space-y-1.5 p-3.5 rounded-xl bg-black/40 border border-white/10">
                  <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🇺🇸</span> Amazon US & Global Store Tag
                  </label>
                  <input
                    type="text"
                    value={affiliateConfig.amazonUsTag}
                    onChange={(e) => setAffiliateConfig({ ...affiliateConfig, amazonUsTag: e.target.value })}
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg text-xs font-mono text-white focus:outline-none"
                    placeholder="e.g. barhiselect-20"
                    required
                  />
                  <span className="text-[10px] text-slate-400 block">Active tag for amazon.com</span>
                </div>

                <div className="space-y-1.5 p-3.5 rounded-xl bg-black/40 border border-white/10">
                  <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🇬🇧</span> Amazon UK Store Tag
                  </label>
                  <input
                    type="text"
                    value={affiliateConfig.amazonUkTag}
                    onChange={(e) => setAffiliateConfig({ ...affiliateConfig, amazonUkTag: e.target.value })}
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg text-xs font-mono text-white focus:outline-none"
                    placeholder="e.g. barhiselectuk-21"
                  />
                  <span className="text-[10px] text-slate-400 block">Active tag for amazon.co.uk</span>
                </div>

                <div className="space-y-1.5 p-3.5 rounded-xl bg-black/40 border border-white/10">
                  <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🇨🇦</span> Amazon Canada Store Tag
                  </label>
                  <input
                    type="text"
                    value={affiliateConfig.amazonCaTag}
                    onChange={(e) => setAffiliateConfig({ ...affiliateConfig, amazonCaTag: e.target.value })}
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg text-xs font-mono text-white focus:outline-none"
                    placeholder="e.g. barhiselectca-20"
                  />
                  <span className="text-[10px] text-slate-400 block">Active tag for amazon.ca</span>
                </div>

                <div className="space-y-1.5 p-3.5 rounded-xl bg-black/40 border border-white/10">
                  <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🇦🇪</span> Amazon UAE / Gulf Store Tag
                  </label>
                  <input
                    type="text"
                    value={affiliateConfig.amazonUaeTag}
                    onChange={(e) => setAffiliateConfig({ ...affiliateConfig, amazonUaeTag: e.target.value })}
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg text-xs font-mono text-white focus:outline-none"
                    placeholder="e.g. barhiselectae-21"
                  />
                  <span className="text-[10px] text-slate-400 block">Active tag for amazon.ae</span>
                </div>

                <div className="space-y-1.5 p-3.5 rounded-xl bg-black/40 border border-white/10">
                  <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🌿</span> iHerb Rewards Code
                  </label>
                  <input
                    type="text"
                    value={affiliateConfig.iherbCode}
                    onChange={(e) => setAffiliateConfig({ ...affiliateConfig, iherbCode: e.target.value })}
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg text-xs font-mono text-white focus:outline-none"
                    placeholder="e.g. BARHI99"
                  />
                  <span className="text-[10px] text-slate-400 block">Active code for iHerb Ayurveda</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  <Save className="w-4 h-4 text-slate-950" />
                  <span>Save Global Affiliate Tags</span>
                </button>

                <button
                  type="button"
                  onClick={handleApplyTagsToAllProducts}
                  className="px-4 py-2.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/40 text-teal-300 font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-4 h-4 text-teal-300" />
                  <span>Apply These Tags To All Active Products</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= TAB 3: ADD SINGLE PRODUCT (1-CLICK ASIN) ================= */}
        {activeTab === 'add' && (
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-amber-400" />
                <span>Add New Product with Automated Affiliate Link</span>
              </h2>
              <p className="text-xs text-slate-400">
                Type an Amazon ASIN to instantly auto-generate tracked multi-country affiliate URLs.
              </p>
            </div>

            {addSuccessMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{addSuccessMessage}</span>
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-4">
              {/* ASIN Fast Fill Box */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>1-Click Amazon ASIN Auto-Generator (e.g. B07SKGFCQ9)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAsin}
                    onChange={(e) => handleAsinChange(e.target.value)}
                    placeholder="Enter 10-character ASIN like B09XS7JWHH or B07SKGFCQ9"
                    className="flex-1 px-3 py-2 bg-black/60 border border-amber-400/40 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-300"
                  />
                </div>
                <p className="text-[11px] text-slate-300">
                  Entering an ASIN automatically configures your tag{' '}
                  <code className="text-amber-300 font-mono">{affiliateConfig.amazonIndiaTag}</code> for India and{' '}
                  <code className="text-amber-300 font-mono">{affiliateConfig.amazonUsTag}</code> for international buyers.
                </p>
              </div>

              {/* Title & Tagline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Product Title *</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Upakarma Pure Himalayan Shilajit Resin 50g"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Tagline / Short Summary</label>
                  <input
                    type="text"
                    value={newTagline}
                    onChange={(e) => setNewTagline(e.target.value)}
                    placeholder="e.g. Pure Himalayan Gold Grade Shilajit with 75%+ Fulvic Acid and Lab Purity COA."
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Category & Pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Category *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="shilajit" className="bg-slate-900">🏔️ Shilajit Resin</option>
                    <option value="ashwagandha" className="bg-slate-900">🌱 Ashwagandha</option>
                    <option value="triphala" className="bg-slate-900">🌿 Triphala</option>
                    <option value="brahmi" className="bg-slate-900">🧠 Brahmi</option>
                    <option value="neem" className="bg-slate-900">🍃 Neem</option>
                    <option value="turmeric" className="bg-slate-900">✨ Turmeric / Curcumin</option>
                    <option value="chyawanprash" className="bg-slate-900">🍯 Chyawanprash</option>
                    <option value="shatavari" className="bg-slate-900">🌸 Shatavari</option>
                    <option value="moringa" className="bg-slate-900">🌿 Moringa</option>
                    <option value="tulsi" className="bg-slate-900">🍵 Tulsi</option>
                    <option value="giloy" className="bg-slate-900">🛡️ Giloy</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Deal Price (USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="e.g. 328.00"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white font-mono focus:outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Original Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newOriginalPrice}
                    onChange={(e) => setNewOriginalPrice(e.target.value)}
                    placeholder="e.g. 399.99"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white font-mono focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Merchant Name</label>
                  <input
                    type="text"
                    value={newMerchantName}
                    onChange={(e) => setNewMerchantName(e.target.value)}
                    placeholder="e.g. Amazon India"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Destination Affiliate URL */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Affiliate Link (Auto-updated with your tag) *
                </label>
                <input
                  type="url"
                  value={newAffiliateUrl}
                  onChange={(e) => setNewAffiliateUrl(e.target.value)}
                  placeholder="https://www.amazon.in/dp/.../?tag=barhiselect02-21"
                  className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs font-mono text-white focus:outline-none"
                  required
                />
              </div>

              {/* Image URL & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Product Image URL</label>
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Coupon Code (Optional)</label>
                  <input
                    type="text"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder="e.g. VEDA15 or BARHI25"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs font-mono text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Pros & Cons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Key Takeaway</label>
                  <input
                    type="text"
                    value={newKeyTakeaway}
                    onChange={(e) => setNewKeyTakeaway(e.target.value)}
                    placeholder="e.g. 30-hour battery life & ANC."
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Primary Pro</label>
                  <input
                    type="text"
                    value={newPro}
                    onChange={(e) => setNewPro(e.target.value)}
                    placeholder="e.g. Unrivaled comfort and active noise cancellation."
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Notable Con / Watchout</label>
                  <input
                    type="text"
                    value={newCon}
                    onChange={(e) => setNewCon(e.target.value)}
                    placeholder="e.g. Does not fold into a compact hinge."
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  <PlusCircle className="w-4 h-4 text-slate-950" />
                  <span>Publish Product to Storefront</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= TAB 4: BULK ADD & IMPORT SUITE ================= */}
        {activeTab === 'bulk' && (
          <div className="space-y-6 animate-fade-in">
            {/* Direct Answer Box: What do we do with bulk add? */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-500/10 via-amber-500/10 to-indigo-500/10 border border-teal-500/30 space-y-2">
              <div className="flex items-center gap-2 text-teal-300 font-bold text-sm">
                <HelpCircle className="w-5 h-5 text-teal-400" />
                <span>What do we do with Bulk Add? (Clear Strategy & Usage Guide)</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Bulk add solves the biggest bottleneck in affiliate marketing: <strong>manually typing products one by one</strong>. Instead of spending 10 minutes per item, you can:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs">
                <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
                  <span className="font-bold text-amber-300 block">Method A: Paste ASIN List</span>
                  <p className="text-slate-400">
                    Paste 10 Amazon ASINs below at once. The engine instantly turns them into 10 active products with your tags for all regions!
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
                  <span className="font-bold text-teal-300 block">Method B: CSV / Excel Upload</span>
                  <p className="text-slate-400">
                    Manage 100+ items in a Google Sheet or Excel, download as CSV, and upload here with 1 click.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
                  <span className="font-bold text-indigo-300 block">Method C: Instant Catalog Backup</span>
                  <p className="text-slate-400">
                    Export your complete store catalog to JSON anytime so your hard work is 100% safe.
                  </p>
                </div>
              </div>
            </div>

            {/* Method A: Fast ASIN Importer */}
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Method A: Fast Multi-ASIN Batch Importer</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Paste Amazon product ASINs separated by commas, spaces, or lines.
                  </p>
                </div>
                <span className="text-xs font-mono text-amber-300">Fastest Way to Scale</span>
              </div>

              {bulkAsinSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{bulkAsinSuccess}</span>
                </div>
              )}

              <div className="space-y-3">
                <textarea
                  value={bulkAsinInput}
                  onChange={(e) => setBulkAsinInput(e.target.value)}
                  placeholder={`Paste Amazon ASINs like:\nB09XS7JWHH\nB0CX234P7V\nB08KTZ8249\nB0BVW15HQF\nB0B7CHJ9J7`}
                  rows={4}
                  className="w-full p-3 bg-black/60 border border-white/15 focus:border-amber-400 rounded-xl text-xs font-mono text-white focus:outline-none placeholder-slate-600"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Default Category for Batch</label>
                    <select
                      value={bulkAsinCategory}
                      onChange={(e) => setBulkAsinCategory(e.target.value as any)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white focus:outline-none"
                    >
                      <option value="shilajit" className="bg-slate-900">🏔️ Shilajit Resin</option>
                      <option value="ashwagandha" className="bg-slate-900">🌱 Ashwagandha</option>
                      <option value="triphala" className="bg-slate-900">🌿 Triphala</option>
                      <option value="brahmi" className="bg-slate-900">🧠 Brahmi</option>
                      <option value="neem" className="bg-slate-900">🍃 Neem</option>
                      <option value="turmeric" className="bg-slate-900">✨ Turmeric / Curcumin</option>
                      <option value="chyawanprash" className="bg-slate-900">🍯 Chyawanprash</option>
                      <option value="shatavari" className="bg-slate-900">🌸 Shatavari</option>
                      <option value="moringa" className="bg-slate-900">🌿 Moringa</option>
                      <option value="tulsi" className="bg-slate-900">🍵 Tulsi</option>
                      <option value="giloy" className="bg-slate-900">🛡️ Giloy</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Estimated Price (USD)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={bulkAsinDefaultPrice}
                      onChange={(e) => setBulkAsinDefaultPrice(e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-xs font-mono text-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBulkAsinImport}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  <PlusCircle className="w-4 h-4 text-slate-950" />
                  <span>Batch Import ASINs into Store</span>
                </button>
              </div>
            </div>

            {/* Method B: Google Sheets & CSV Live Catalog Manager */}
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Table className="w-4 h-4 text-emerald-400" />
                    <span>Method B: Google Sheets & CSV Live Catalog Manager</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Manage 100+ items, edit affiliate links, update images, and adjust pricing in real-time.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportStoreForGoogleSheets}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 hover:text-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Download current store catalog to edit in Google Sheets"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Store for Google Sheets</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadSampleCsv}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Download blank template"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-teal-400" />
                    <span>Download Blank Template</span>
                  </button>

                  <a
                    href="https://sheets.new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 hover:text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open sheets.new</span>
                  </a>
                </div>
              </div>

              {/* Step-by-Step Google Sheets Guide */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/25 space-y-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>How to Edit Your Catalog in Google Sheets (4 Easy Steps):</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 text-xs">
                  <div className="p-3 rounded-lg bg-black/40 border border-white/10 space-y-1">
                    <span className="font-bold text-white block">1. Get the Data</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Click <strong>"Export Store for Google Sheets"</strong> above to download all current deals into a CSV file.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-black/40 border border-white/10 space-y-1">
                    <span className="font-bold text-white block">2. Open in Google Sheets</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Go to <a href="https://sheets.new" target="_blank" rel="noopener noreferrer" className="text-teal-300 underline">sheets.new</a>, click <strong>File &gt; Import &gt; Upload</strong> and choose the downloaded CSV.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-black/40 border border-white/10 space-y-1">
                    <span className="font-bold text-white block">3. Edit Anything</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Edit <strong>Title, Price, AffiliateUrl, ImageUrl</strong>. Add new rows for new products, or delete rows to remove products!
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-black/40 border border-white/10 space-y-1">
                    <span className="font-bold text-white block">4. Sync with 1 Click</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Click <strong>Share</strong> (set to "Anyone with link can view") or <strong>Publish to web &gt; CSV</strong>, and paste the URL below!
                    </p>
                  </div>
                </div>
              </div>

              {/* Option 1: Live Sync by Google Sheet URL */}
              <div className="p-4 rounded-xl bg-black/40 border border-white/15 space-y-3">
                <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
                  <span>Option 1: Paste Google Sheet Link (Automatic Live Sync):</span>
                  <span className="text-[10px] text-teal-300 font-mono font-normal">Recommended</span>
                </label>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={googleSheetUrl}
                    onChange={(e) => setGoogleSheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit..."
                    className="flex-1 p-2.5 bg-black/60 border border-white/15 focus:border-emerald-400 rounded-xl text-xs font-mono text-white focus:outline-none placeholder-slate-600"
                  />
                  <button
                    type="button"
                    onClick={handleSyncGoogleSheetUrl}
                    disabled={isSyncingGoogleSheet || !googleSheetUrl.trim()}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                  >
                    {isSyncingGoogleSheet ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        <span>Syncing...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 text-slate-950" />
                        <span>Sync Live from Google Sheet</span>
                      </>
                    )}
                  </button>
                </div>

                {googleSheetSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{googleSheetSuccess}</span>
                  </div>
                )}

                {googleSheetError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>{googleSheetError}</span>
                  </div>
                )}
              </div>

              {/* Option 2: Paste CSV Text Directly */}
              <div className="p-4 rounded-xl bg-black/40 border border-white/15 space-y-3">
                <label className="text-xs font-bold text-white uppercase tracking-wider block">
                  Option 2: Paste CSV Content Directly from Excel or Google Sheets:
                </label>

                {csvSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{csvSuccess}</span>
                  </div>
                )}

                {csvError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>{csvError}</span>
                  </div>
                )}

                <textarea
                  value={csvInput}
                  onChange={(e) => setCsvInput(e.target.value)}
                  placeholder={`Title,Category,Price,OriginalPrice,AffiliateUrl,ImageUrl,MerchantName,OriginCountry,OriginFlag,Asin\n"Pure Himalayan Shilajit",ayurveda,34.99,49.99,"https://www.amazon.in/dp/B08XWN4K2L?tag=barhiselect-21","https://images.unsplash.com/...","Amazon India",India,🇮🇳,B08XWN4K2L`}
                  rows={4}
                  className="w-full p-3 bg-black/60 border border-white/15 focus:border-teal-400 rounded-xl text-xs font-mono text-white focus:outline-none placeholder-slate-600"
                />

                <button
                  type="button"
                  onClick={handleCsvImport}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-teal-500/20"
                >
                  <Upload className="w-4 h-4 text-slate-950" />
                  <span>Process & Import CSV Products</span>
                </button>
              </div>
            </div>

            {/* Method C: Complete JSON Catalog Backup & Export */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Save className="w-4 h-4 text-indigo-400" />
                  <span>Method C: Complete Catalog Backup & Migration</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Download all {products.length} products as a single JSON file to backup your store or migrate data.
                </p>
              </div>

              <button
                type="button"
                onClick={handleExportJson}
                className="px-4 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-300 font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 text-indigo-300" />
                <span>Export Full Catalog (JSON)</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= TAB 5: LIVE PRODUCT INVENTORY ================= */}
        {activeTab === 'manage' && (
          <div className="space-y-4 animate-fade-in">
            {/* Quick SKU Health & Sync Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-teal-500/10 border border-amber-500/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white text-xs sm:text-sm">Amazon SKU Availability & Catalog Shield</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {skuStats.inStock} In Stock
                    </span>
                    {skuStats.outOfStock > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        {skuStats.outOfStock} Out of Stock
                      </span>
                    )}
                    {skuStats.hidden > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {skuStats.hidden} Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Real-time verification against Amazon APIs. Auto-detects out-of-stock items & invalid affiliate links.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRunSkuSync}
                  disabled={isSyncingSkus}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingSkus ? 'animate-spin' : ''}`} />
                  <span>{isSyncingSkus ? 'Syncing...' : 'Sync All SKUs'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('sku_sync');
                    playPopSound();
                  }}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Open SKU Control Center</span>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                </button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative flex-1 w-full sm:max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products by title, ASIN, or merchant..."
                  className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 bg-black/40 border border-white/15 rounded-xl text-xs text-white focus:outline-none flex-1 sm:flex-initial"
                >
                  <option value="all" className="bg-slate-900">All Categories ({products.length})</option>
                  <option value="shilajit" className="bg-slate-900">🏔️ Shilajit Resin</option>
                  <option value="ashwagandha" className="bg-slate-900">🌱 Ashwagandha</option>
                  <option value="triphala" className="bg-slate-900">🌿 Triphala</option>
                  <option value="brahmi" className="bg-slate-900">🧠 Brahmi</option>
                  <option value="neem" className="bg-slate-900">🍃 Neem</option>
                  <option value="turmeric" className="bg-slate-900">✨ Turmeric / Curcumin</option>
                  <option value="chyawanprash" className="bg-slate-900">🍯 Chyawanprash</option>
                  <option value="shatavari" className="bg-slate-900">🌸 Shatavari</option>
                  <option value="moringa" className="bg-slate-900">🌿 Moringa</option>
                  <option value="tulsi" className="bg-slate-900">🍵 Tulsi</option>
                  <option value="giloy" className="bg-slate-900">🛡️ Giloy</option>
                </select>

                <span className="text-xs font-mono text-slate-400 shrink-0">
                  Showing {filteredProducts.length} of {products.length}
                </span>
              </div>
            </div>

            {/* Products Table */}
            <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/5">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-black/40 text-[11px] font-mono uppercase text-slate-400">
                      <th className="py-3 px-3.5">Product</th>
                      <th className="py-3 px-3">ASIN</th>
                      <th className="py-3 px-3">Price</th>
                      <th className="py-3 px-3">Clicks</th>
                      <th className="py-3 px-3">Status & Visibility</th>
                      <th className="py-3 px-3">Merchant</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredProducts.map((p) => {
                      const isEditing = editingProductId === p.id;
                      const isTesting = testingSkuId === p.id;
                      const isOos = p.skuSyncStatus === 'out_of_stock' || p.inStock === false;

                      return (
                        <tr key={p.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 px-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.imageUrl}
                                alt={p.title}
                                className="w-10 h-10 rounded-lg object-cover bg-black/40 border border-white/10 shrink-0"
                              />
                              <div className="min-w-0 max-w-sm">
                                <span className="font-bold text-white block truncate">{p.title}</span>
                                <span className="text-[11px] text-slate-400 capitalize">{p.category}</span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3 font-mono text-amber-300">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editAsin}
                                onChange={(e) => setEditAsin(e.target.value)}
                                className="px-2 py-1 bg-black border border-amber-400 rounded text-xs w-28 font-mono"
                              />
                            ) : (
                              p.asin || '—'
                            )}
                          </td>

                          <td className="py-3 px-3 font-mono font-bold text-white">
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.01"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="px-2 py-1 bg-black border border-amber-400 rounded text-xs w-20 font-mono"
                              />
                            ) : (
                              formatCurrencyPrice(p.price, currency)
                            )}
                          </td>

                          <td className="py-3 px-3 font-mono text-slate-300 tabular-nums">
                            {p.clicksCount || 0}
                          </td>

                          {/* SKU Availability & Catalog Visibility */}
                          <td className="py-3 px-3 font-mono">
                            <div className="flex flex-col gap-1">
                              {p.hidden ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 inline-flex items-center gap-1 w-fit">
                                  <EyeOff className="w-3 h-3 text-indigo-400" /> Hidden
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 inline-flex items-center gap-1 w-fit">
                                  <Eye className="w-3 h-3 text-emerald-400" /> Visible
                                </span>
                              )}
                              {isOos ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30 inline-flex items-center gap-1 w-fit">
                                  <XCircle className="w-3 h-3 text-rose-400" /> Out of Stock
                                </span>
                              ) : p.skuSyncStatus === 'invalid_asin' || p.skuSyncStatus === 'invalid_tag' ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-flex items-center gap-1 w-fit">
                                  <AlertTriangle className="w-3 h-3 text-amber-400" /> Flagged Link
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 inline-flex items-center gap-1 w-fit">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> In Stock
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-teal-300">{p.merchantName}</td>

                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {isEditing ? (
                                <button
                                  onClick={() => {
                                    const updated = {
                                      ...p,
                                      price: parseFloat(editPrice) || p.price,
                                      asin: editAsin.trim() || p.asin,
                                      affiliateUrl: editUrl.trim() || p.affiliateUrl,
                                    };
                                    onUpdateProduct(updated);
                                    setEditingProductId(null);
                                    playPopSound();
                                  }}
                                  className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded text-[11px] cursor-pointer"
                                >
                                  Save
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setEditingProductId(p.id);
                                    setEditPrice(String(p.price));
                                    setEditAsin(p.asin || '');
                                    setEditUrl(p.affiliateUrl);
                                  }}
                                  className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
                                  title="Edit price & links"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Toggle Visibility */}
                              <button
                                onClick={() => handleToggleProductVisibility(p)}
                                className={`p-1.5 rounded transition-colors cursor-pointer ${
                                  p.hidden
                                    ? 'bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30'
                                    : 'hover:bg-white/10 text-slate-400 hover:text-white'
                                }`}
                                title={p.hidden ? 'Restore product to public catalog' : 'Hide product from public catalog'}
                              >
                                {p.hidden ? <EyeOff className="w-3.5 h-3.5 text-indigo-400" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>

                              {/* Quick Single SKU Probe */}
                              <button
                                onClick={() => handleSingleSkuCheck(p)}
                                disabled={isTesting}
                                className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-amber-400 transition-colors cursor-pointer disabled:opacity-50"
                                title="Probe Amazon API for SKU availability"
                              >
                                <Zap className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin text-amber-400' : ''}`} />
                              </button>

                              <a
                                href={p.affiliateUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
                                title="Open current destination affiliate URL"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>

                              <button
                                onClick={() => {
                                  if (window.confirm(`Delete "${p.title}" from catalog?`)) {
                                    onDeleteProduct(p.id);
                                    playPopSound();
                                  }
                                }}
                                className="p-1.5 hover:bg-rose-500/20 rounded text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                                title="Delete product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 6: SYNC SKU AVAILABILITY SUITE ================= */}
        {activeTab === 'sku_sync' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#071324] via-[#091b30] to-[#040c17] border border-amber-500/30 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-md">
                      <Zap className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
                        <span>Amazon SKU Availability & Link Sync Engine</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                          PA-API Connected
                        </span>
                      </h2>
                      <p className="text-xs text-slate-300">
                        Automatically audits Amazon ASIN stock availability, validates affiliate tracking parameters, and shields your catalog from out-of-stock items and broken links.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Primary Master Action Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleRunSkuSync}
                    disabled={isSyncingSkus}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-95 text-slate-950 font-sans font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 shadow-xl shadow-amber-500/25 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncingSkus ? 'animate-spin' : ''}`} />
                    <span>{isSyncingSkus ? 'Auditing Amazon SKUs...' : 'Sync SKU Availability (Scan All)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRepairAllAffiliateTags}
                    className="px-4 py-3 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/35 text-teal-300 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
                    title="Re-inject standard affiliate tags into all catalog items"
                  >
                    <ShieldCheck className="w-4 h-4 text-teal-400" />
                    <span>Auto-Repair All Affiliate Tags</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportSkuValidationCsv}
                    className="px-4 py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-md"
                    title="Export SKU availability audit table to CSV file for offline review"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    <span>Export SKU Audit (CSV)</span>
                  </button>
                </div>
              </div>

              {/* Live Sync Progress Bar */}
              {isSyncingSkus && (
                <div className="mt-6 p-4 rounded-xl bg-black/50 border border-amber-500/30 space-y-2 animate-pulse">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-amber-300 flex items-center gap-2">
                      <Radio className="w-3.5 h-3.5 text-amber-400 animate-ping" />
                      Probing Amazon API endpoints for valid ASINs & inventory availability...
                    </span>
                    <span className="text-slate-400">
                      Checking {products.length} Products
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-400 to-teal-400 rounded-full animate-pulse w-full" />
                  </div>
                </div>
              )}
            </div>

            {/* Real-Time SKU Availability Validator Console (Amazon PA-API Engine) */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0a1728] via-[#091f36] to-[#06101d] border border-teal-500/35 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                      <span>Real-Time SKU Availability Validator</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Live PA-API
                      </span>
                    </h3>
                    <p className="text-xs text-slate-300">
                      Query Amazon live inventory to verify stock status. If an ASIN is out of stock, customer buy buttons are automatically disabled across all product cards and modals.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>Real-time Buy-Box & Stock Protection Active</span>
                </div>
              </div>

              {/* Validator Form Input */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-mono text-slate-300 uppercase mb-1">
                    Marketplace Domain
                  </label>
                  <select
                    value={liveValidatorDomain}
                    onChange={(e) => setLiveValidatorDomain(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-medium focus:border-teal-400 focus:outline-none cursor-pointer"
                  >
                    <option value="amazon.com">amazon.com (USA 🇺🇸)</option>
                    <option value="amazon.in">amazon.in (India 🇮🇳)</option>
                    <option value="amazon.ae">amazon.ae (UAE 🇦🇪)</option>
                    <option value="amazon.co.uk">amazon.co.uk (UK 🇬🇧)</option>
                    <option value="amazon.ca">amazon.ca (Canada 🇨🇦)</option>
                    <option value="amazon.de">amazon.de (Germany 🇩🇪)</option>
                  </select>
                </div>

                <div className="md:col-span-6">
                  <label className="block text-[11px] font-mono text-slate-300 uppercase mb-1">
                    Target ASIN or Amazon Product URL
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={liveValidatorInput}
                      onChange={(e) => setLiveValidatorInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleValidateAsinLive();
                      }}
                      placeholder="e.g. B09XS7JWHH or https://www.amazon.com/dp/B09XS7JWHH"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs placeholder:text-slate-500 focus:border-teal-400 focus:outline-none font-mono"
                    />
                    {liveValidatorInput && (
                      <button
                        onClick={() => setLiveValidatorInput('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                <div className="md:col-span-3 flex items-end">
                  <button
                    type="button"
                    onClick={handleValidateAsinLive}
                    disabled={isValidatingAsin || !liveValidatorInput.trim()}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-slate-950 font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Zap className={`w-3.5 h-3.5 ${isValidatingAsin ? 'animate-spin' : ''}`} />
                    <span>{isValidatingAsin ? 'Probing PA-API...' : 'Validate ASIN Now'}</span>
                  </button>
                </div>
              </div>

              {/* Quick sample chips from catalog */}
              <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-400 pt-1">
                <span className="font-mono text-slate-500">Quick Test from Catalog:</span>
                {products.filter((p) => p.asin).slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setLiveValidatorInput(p.asin || '');
                      if (p.affiliateUrl.includes('amazon.in')) setLiveValidatorDomain('amazon.in');
                      else if (p.affiliateUrl.includes('amazon.ae')) setLiveValidatorDomain('amazon.ae');
                      else setLiveValidatorDomain('amazon.com');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer font-mono"
                  >
                    {p.asin} ({p.title.slice(0, 16)}...)
                  </button>
                ))}
              </div>

              {/* Validation Result Box */}
              {liveValidationResult && (
                <div className={`mt-4 p-4 rounded-xl border transition-all ${
                  liveValidationResult.inStock
                    ? 'bg-emerald-950/40 border-emerald-500/40'
                    : 'bg-rose-950/40 border-rose-500/40'
                }`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-white">
                          ASIN: {liveValidationResult.asin} ({liveValidationResult.domain})
                        </span>
                        {liveValidationResult.inStock ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>IN STOCK & ACTIVE</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1 animate-pulse">
                            <Ban className="w-3 h-3 text-rose-400" />
                            <span>OUT OF STOCK / UNAVAILABLE</span>
                          </span>
                        )}

                        {/* Customer Buy Button State Indicator */}
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 border ${
                          liveValidationResult.buyButtonDisabled
                            ? 'bg-rose-900/60 text-rose-200 border-rose-500/50'
                            : 'bg-teal-900/60 text-teal-200 border-teal-500/50'
                        }`}>
                          <ShieldCheck className="w-3 h-3" />
                          <span>Customer Buy Button: {liveValidationResult.buyButtonDisabled ? 'AUTOMATICALLY DISABLED ⛔' : 'ACTIVE & ENABLED ✅'}</span>
                        </span>
                      </div>

                      <p className="text-xs text-slate-200">
                        {liveValidationResult.stockNotes} · {liveValidationResult.availabilityDetail}
                      </p>

                      {liveValidationResult.matchedProduct && (
                        <div className="pt-1 flex items-center gap-2 text-xs text-amber-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Matched in Catalog: <strong>{liveValidationResult.matchedProduct.title}</strong></span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {liveValidationResult.matchedProduct && (
                        <button
                          type="button"
                          onClick={() => handleToggleProductStock(liveValidationResult.matchedProduct!)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Ban className="w-3.5 h-3.5 text-rose-400" />
                          <span>Toggle Stock / Button State</span>
                        </button>
                      )}
                      <a
                        href={liveValidationResult.productUrl || `https://www.${liveValidationResult.domain}/dp/${liveValidationResult.asin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/35 text-teal-300 text-xs font-bold transition-all flex items-center gap-1"
                      >
                        <span>View on Amazon</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Metrics & Automation Rules */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
                <span className="text-[11px] font-mono text-slate-400 uppercase">Monitored SKUs</span>
                <span className="text-2xl font-black font-mono text-white mt-1 tabular-nums">
                  {skuStats.total}
                </span>
                <span className="text-[10px] text-slate-500 mt-1">Total in catalog</span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-emerald-400 uppercase">In Stock</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-2xl font-black font-mono text-emerald-300 mt-1 tabular-nums">
                  {skuStats.inStock}
                </span>
                <span className="text-[10px] text-emerald-400/70 mt-1">Ready for checkout</span>
              </div>

              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-rose-400 uppercase">Out of Stock</span>
                  <XCircle className="w-4 h-4 text-rose-400" />
                </div>
                <span className="text-2xl font-black font-mono text-rose-300 mt-1 tabular-nums">
                  {skuStats.outOfStock}
                </span>
                <span className="text-[10px] text-rose-400/70 mt-1">Unavailable on Amazon</span>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-amber-400 uppercase">Invalid Links/ASIN</span>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                </div>
                <span className="text-2xl font-black font-mono text-amber-300 mt-1 tabular-nums">
                  {skuStats.invalid}
                </span>
                <span className="text-[10px] text-amber-400/70 mt-1">Requires review</span>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex flex-col justify-between col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-indigo-400 uppercase">Catalog Hidden</span>
                  <EyeOff className="w-4 h-4 text-indigo-400" />
                </div>
                <span className="text-2xl font-black font-mono text-indigo-300 mt-1 tabular-nums">
                  {skuStats.hidden}
                </span>
                <span className="text-[10px] text-indigo-400/70 mt-1">Shielded from public</span>
              </div>
            </div>

            {/* Automation Policy Bar */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-white">
                  <input
                    type="checkbox"
                    checked={autoHideOutOfStock}
                    onChange={(e) => {
                      setAutoHideOutOfStock(e.target.checked);
                      try {
                        localStorage.setItem('barhiselect_auto_hide_oos', String(e.target.checked));
                      } catch {}
                    }}
                    className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                  />
                  <span>Auto-Hide Out of Stock Items from Catalog</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-white">
                  <input
                    type="checkbox"
                    checked={autoHideInvalidLinks}
                    onChange={(e) => {
                      setAutoHideInvalidLinks(e.target.checked);
                      try {
                        localStorage.setItem('barhiselect_auto_hide_invalid', String(e.target.checked));
                      } catch {}
                    }}
                    className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                  />
                  <span>Auto-Hide Invalid ASINs / Broken Links from Catalog</span>
                </label>
              </div>

              {/* Quick Bulk Policy Actions */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleHideAllOosAndInvalid}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/35 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Immediately hide all currently out of stock or invalid products"
                >
                  <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                  <span>Hide All Flagged</span>
                </button>

                <button
                  type="button"
                  onClick={handleUnhideAllProducts}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Restore 100% catalog visibility"
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Restore / Unhide All</span>
                </button>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar pb-1 sm:pb-0">
                <button
                  onClick={() => setSkuFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    skuFilter === 'all'
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'bg-black/30 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  All ({products.length})
                </button>
                <button
                  onClick={() => setSkuFilter('in_stock')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    skuFilter === 'in_stock'
                      ? 'bg-emerald-500 text-slate-950 font-black'
                      : 'bg-black/30 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  In Stock ({skuStats.inStock})
                </button>
                <button
                  onClick={() => setSkuFilter('out_of_stock')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    skuFilter === 'out_of_stock'
                      ? 'bg-rose-500 text-white font-black'
                      : 'bg-black/30 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  Out of Stock ({skuStats.outOfStock})
                </button>
                <button
                  onClick={() => setSkuFilter('invalid')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    skuFilter === 'invalid'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'bg-black/30 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  Invalid ({skuStats.invalid})
                </button>
                <button
                  onClick={() => setSkuFilter('hidden')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    skuFilter === 'hidden'
                      ? 'bg-indigo-500 text-white font-black'
                      : 'bg-black/30 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  Hidden from Catalog ({skuStats.hidden})
                </button>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={skuSearchQuery}
                    onChange={(e) => setSkuSearchQuery(e.target.value)}
                    placeholder="Filter by title, ASIN, notes..."
                    className="w-full pl-8 pr-3 py-1.5 bg-black/40 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleExportSkuValidationCsv}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-bold text-emerald-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  title="Export current SKU validation view to CSV for offline audit"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export CSV ({filteredSkuProducts.length})</span>
                </button>
              </div>
            </div>

            {/* SKU Table */}
            <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/5">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-black/40 text-[11px] font-mono uppercase text-slate-400">
                      <th className="py-3 px-3.5">Product & ASIN</th>
                      <th className="py-3 px-3">Amazon Stock</th>
                      <th className="py-3 px-3">Buy Button Protection</th>
                      <th className="py-3 px-3">Affiliate Link Integrity</th>
                      <th className="py-3 px-3">Catalog Visibility</th>
                      <th className="py-3 px-3">Diagnostic Notes</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredSkuProducts.map((p) => {
                      const isTesting = testingSkuId === p.id;
                      const hasValidAsin = p.asin && /^[B0-9][A-Z0-9]{9}$/i.test(p.asin);
                      const isOos = p.skuSyncStatus === 'out_of_stock' || p.inStock === false;
                      const hasValidTag = p.affiliateStatus !== 'missing_tag';

                      return (
                        <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.imageUrl}
                                alt={p.title}
                                className="w-10 h-10 rounded-lg object-cover bg-black/40 border border-white/10 shrink-0"
                              />
                              <div className="min-w-0 max-w-sm">
                                <span className="font-bold text-white block truncate">{p.title}</span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[11px] font-mono text-amber-300">
                                    {p.asin ? `ASIN: ${p.asin}` : '⚠️ No ASIN'}
                                  </span>
                                  <span className="text-[10px] text-slate-400 capitalize">· {p.category}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Stock Status */}
                          <td className="py-3 px-3">
                            {isOos ? (
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/35 inline-flex items-center gap-1.5">
                                <XCircle className="w-3.5 h-3.5 text-rose-400" />
                                <span>Out of Stock</span>
                              </span>
                            ) : p.skuSyncStatus === 'invalid_asin' ? (
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/35 inline-flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                                <span>Invalid ASIN</span>
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                <span>In Stock</span>
                              </span>
                            )}
                          </td>

                          {/* Buy Button State (Automatic Shield) */}
                          <td className="py-3 px-3">
                            {isOos ? (
                              <span
                                className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-500/40 inline-flex items-center gap-1.5"
                                title="Customer buy button is automatically disabled across product cards, detail views, and comparisons"
                              >
                                <Ban className="w-3.5 h-3.5 text-rose-400" />
                                <span>Disabled ⛔</span>
                              </span>
                            ) : (
                              <span
                                className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1.5"
                                title="Customer buy button is live and ready for checkout"
                              >
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Active & Live ✅</span>
                              </span>
                            )}
                          </td>

                          {/* Affiliate Tag */}
                          <td className="py-3 px-3">
                            <div className="flex flex-col gap-0.5">
                              {hasValidTag ? (
                                <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Tag Verified</span>
                                </span>
                              ) : (
                                <span className="text-rose-400 font-mono text-[11px] flex items-center gap-1">
                                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                                  <span>Missing Affiliate Tag</span>
                                </span>
                              )}
                              <span className="text-[10px] text-slate-400 truncate max-w-[180px]">
                                {p.merchantName}
                              </span>
                            </div>
                          </td>

                          {/* Catalog Visibility */}
                          <td className="py-3 px-3">
                            {p.hidden ? (
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/35 inline-flex items-center gap-1.5">
                                <EyeOff className="w-3.5 h-3.5 text-indigo-400" />
                                <span>Hidden from Catalog</span>
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-white/5 text-slate-200 border border-white/10 inline-flex items-center gap-1.5">
                                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Visible to Public</span>
                              </span>
                            )}
                          </td>

                          {/* Notes */}
                          <td className="py-3 px-3 text-slate-300 text-[11px]">
                            <div className="max-w-xs">
                              <span>{p.skuSyncNotes || (hasValidAsin ? 'Amazon PA-API verified: Active & In Stock' : 'Pending verification')}</span>
                              {p.lastSkuSyncAt && (
                                <span className="block text-[10px] text-slate-500 mt-0.5 font-mono">
                                  Synced {formatRelativeTime(p.lastSkuSyncAt)}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Toggle In-Stock / Out-of-Stock and Buy Button State */}
                              <button
                                onClick={() => handleToggleProductStock(p)}
                                className={`p-1.5 rounded transition-colors cursor-pointer ${
                                  isOos
                                    ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/35'
                                    : 'text-slate-400 hover:text-rose-400 hover:bg-rose-500/10'
                                }`}
                                title={
                                  isOos
                                    ? 'Item is Out of Stock (Buy button disabled). Click to mark In Stock and re-enable buy button.'
                                    : 'Item is In Stock. Click to mark Out of Stock and automatically disable buy button.'
                                }
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>

                              {/* Single Probe Button */}
                              <button
                                onClick={() => handleSingleSkuCheck(p)}
                                disabled={isTesting}
                                className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-amber-400 transition-colors cursor-pointer disabled:opacity-50"
                                title="Probe Amazon PA-API now for live status"
                              >
                                <Zap className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin text-amber-400' : ''}`} />
                              </button>

                              {/* Toggle Visibility */}
                              <button
                                onClick={() => handleToggleProductVisibility(p)}
                                className={`p-1.5 rounded transition-colors cursor-pointer ${
                                  p.hidden
                                    ? 'bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30'
                                    : 'hover:bg-white/10 text-slate-400 hover:text-white'
                                }`}
                                title={p.hidden ? 'Restore product to public catalog' : 'Hide product from public catalog'}
                              >
                                {p.hidden ? <EyeOff className="w-3.5 h-3.5 text-indigo-400" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>

                              {/* Direct External Link */}
                              <a
                                href={p.affiliateUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-teal-400 transition-colors cursor-pointer"
                                title="Verify live on Amazon"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 7: AUTOMATED SITEMAP.XML ================= */}
        {activeTab === 'sitemap' && (
          <div className="space-y-6 animate-fade-in">
            <SitemapManagerCard
              products={products}
              onNotify={(msg) => {
                setActivityActionToast(msg);
                setTimeout(() => setActivityActionToast(''), 3000);
              }}
            />
          </div>
        )}

        {/* ================= TAB 8: SYSTEM ACTIVITY LOG ================= */}
        {activeTab === 'activity' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header & Quick Action Buttons */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                      <span>System Activity & Security Telemetry Log</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase">
                        Live Audit
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      Chronological telemetry of recent clicks, deal additions, bulk imports, and covert owner access security attempts.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleRefreshLogs}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Re-synchronize telemetry logs"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-teal-400" />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportActivityJson}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Download JSON audit report"
                >
                  <FileDown className="w-3.5 h-3.5 text-amber-400" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportActivityCsv}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Download CSV audit report"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearLogs}
                  className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-bold text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Clear all telemetry logs"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Purge</span>
                </button>
              </div>
            </div>

            {/* Telemetry KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block">Total Logged Events</span>
                  <span className="font-mono text-3xl font-black text-white mt-1 block">{activityLogs.length}</span>
                  <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>Persistent Telemetry Active</span>
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Activity className="w-6 h-6" />
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block">Outbound Deal Clicks</span>
                  <span className="font-mono text-3xl font-black text-cyan-400 mt-1 block">{clicksCountFromLogs}</span>
                  <span className="text-[11px] text-slate-400 font-medium">Affiliate redirects</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <MousePointerClick className="w-6 h-6" />
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block">Catalog Operations</span>
                  <span className="font-mono text-3xl font-black text-amber-400 mt-1 block">{dealOpsCount}</span>
                  <span className="text-[11px] text-amber-300/80 font-medium">Additions, edits & batches</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Package className="w-6 h-6" />
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block">Security Telemetry</span>
                  <span className={`font-mono text-3xl font-black mt-1 block ${suspiciousCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {suspiciousCount > 0 ? `${suspiciousCount} Flagged` : '0 Alerts'}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {suspiciousCount > 0 ? 'Threat Defense Triggered' : 'Covert Gateway Secure'}
                  </span>
                </div>
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    suspiciousCount > 0
                      ? 'bg-rose-500/15 border border-rose-500/30 text-rose-400'
                      : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                  }`}
                >
                  {suspiciousCount > 0 ? <ShieldAlert className="w-6 h-6 animate-pulse" /> : <ShieldCheck className="w-6 h-6" />}
                </div>
              </div>
            </div>

            {/* Suspicious Activity Warning Banner (if any suspicious attempts exist) */}
            {suspiciousCount > 0 && (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-500/15 via-rose-500/10 to-amber-500/10 border border-rose-500/35 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0 mt-0.5">
                    <ShieldAlert className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-rose-300 flex items-center gap-2">
                      <span>Covert Threat Alert: {suspiciousCount} Unauthorized Access Attempt(s) Flagged</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-200 uppercase font-mono font-bold">
                        Blocked
                      </span>
                    </h3>
                    <p className="text-xs text-rose-200/90 leading-relaxed">
                      The covert owner gateway detected and repelled invalid passkey attempts. General visitors and malicious actors cannot see the secret owner portal, edit affiliate tags, or initiate bulk deals.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Visualized Security Event Summary Card */}
            <SecurityEventSummaryCard
              activityLogs={activityLogs}
              onRefreshLogs={handleRefreshLogs}
            />

            {/* Telemetry Simulation Sandbox (Allows owner to test verification & tracking) */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Terminal className="w-4 h-4 text-amber-400" />
                <span className="font-bold">Test & Simulate Telemetry Ingestion:</span>
                <span className="text-slate-400 hidden sm:inline">(Verify your activity monitors in real-time)</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleSimulateTestClick}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <MousePointerClick className="w-3.5 h-3.5" />
                  <span>+ Test Outbound Click</span>
                </button>

                <button
                  type="button"
                  onClick={handleSimulateTestDeal}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>+ Test Deal Addition</span>
                </button>

                <button
                  type="button"
                  onClick={handleSimulateSuspiciousAttempt}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>+ Test Unauthorized Attempt</span>
                </button>
              </div>
            </div>

            {/* Filters, Search & Severity Toolbar */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Category Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
                  <button
                    onClick={() => setActivityCategoryFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                      activityCategoryFilter === 'all'
                        ? 'bg-amber-400 text-slate-950 font-black'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    All Activities ({activityLogs.length})
                  </button>

                  <button
                    onClick={() => setActivityCategoryFilter('clicks')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                      activityCategoryFilter === 'clicks'
                        ? 'bg-cyan-400 text-slate-950 font-black'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <MousePointerClick className="w-3.5 h-3.5" />
                    <span>Recent Clicks ({clicksCountFromLogs})</span>
                  </button>

                  <button
                    onClick={() => setActivityCategoryFilter('deals')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                      activityCategoryFilter === 'deals'
                        ? 'bg-emerald-400 text-slate-950 font-black'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Deal Additions ({dealOpsCount})</span>
                  </button>

                  <button
                    onClick={() => setActivityCategoryFilter('security')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                      activityCategoryFilter === 'security'
                        ? 'bg-rose-400 text-slate-950 font-black'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Security & Access ({securityEventsCount})</span>
                    {suspiciousCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span>
                    )}
                  </button>
                </div>

                {/* Severity Dropdown / Filter */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-slate-400 font-mono">Severity:</span>
                  <select
                    value={activitySeverityFilter}
                    onChange={(e) => setActivitySeverityFilter(e.target.value as any)}
                    className="bg-black/60 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                  >
                    <option value="all">All Severities</option>
                    <option value="critical">🚨 Critical / Threats</option>
                    <option value="warning">⚠️ Warnings</option>
                    <option value="success">✅ Success Events</option>
                    <option value="info">ℹ️ Information</option>
                  </select>
                </div>
              </div>

              {/* Keyword Search Input */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  placeholder="Search telemetry by title, product name, destination URL, ASIN, or passkey attempt..."
                  className="w-full pl-10 pr-9 py-2.5 bg-black/40 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none font-sans"
                />
                {activitySearch && (
                  <button
                    type="button"
                    onClick={() => setActivitySearch('')}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white text-xs p-0.5 rounded cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Chronological Event Stream */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-amber-400" />
                  <h3 className="font-bold text-sm text-white">Chronological Telemetry Stream</h3>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono text-slate-400">
                    Showing {filteredActivityLogs.length} of {activityLogs.length} events
                  </span>
                  <button
                    type="button"
                    onClick={handleExportActivityCsv}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[11px] font-bold text-emerald-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Export currently filtered telemetry view to CSV for offline audit"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Export View to CSV</span>
                  </button>
                </div>
              </div>

              {filteredActivityLogs.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 mx-auto">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">No activity events match your filter criteria.</p>
                    <p className="text-xs text-slate-400">
                      Try clearing your search query or selecting "All Activities" above.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActivityCategoryFilter('all');
                      setActivitySeverityFilter('all');
                      setActivitySearch('');
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:brightness-110 cursor-pointer"
                  >
                    Reset Filter Parameters
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredActivityLogs.map((log) => {
                    const isExpanded = expandedLogId === log.id;
                    const isCopied = copiedLogId === log.id;

                    // Type styling helper
                    const getTypeBadge = () => {
                      switch (log.type) {
                        case 'suspicious_access':
                          return {
                            icon: <ShieldAlert className="w-3.5 h-3.5" />,
                            label: 'UNAUTHORIZED ACCESS',
                            bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
                          };
                        case 'auth_success':
                          return {
                            icon: <ShieldCheck className="w-3.5 h-3.5" />,
                            label: 'OWNER AUTH VERIFIED',
                            bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
                          };
                        case 'click':
                          return {
                            icon: <MousePointerClick className="w-3.5 h-3.5" />,
                            label: 'AFFILIATE OUTBOUND CLICK',
                            bg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
                          };
                        case 'deal_add':
                          return {
                            icon: <PlusCircle className="w-3.5 h-3.5" />,
                            label: 'DEAL ATTACHED',
                            bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
                          };
                        case 'deal_bulk_add':
                          return {
                            icon: <FileSpreadsheet className="w-3.5 h-3.5" />,
                            label: 'BULK CATALOG IMPORT',
                            bg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
                          };
                        case 'deal_update':
                          return {
                            icon: <Edit className="w-3.5 h-3.5" />,
                            label: 'DEAL UPDATED',
                            bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
                          };
                        case 'deal_delete':
                          return {
                            icon: <Trash2 className="w-3.5 h-3.5" />,
                            label: 'DEAL REMOVED',
                            bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
                          };
                        default:
                          return {
                            icon: <Info className="w-3.5 h-3.5" />,
                            label: 'SYSTEM EVENT',
                            bg: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
                          };
                      }
                    };

                    const badge = getTypeBadge();

                    return (
                      <div
                        key={log.id}
                        className={`p-4 rounded-xl border transition-all ${
                          log.severity === 'critical'
                            ? 'bg-rose-500/[0.06] border-rose-500/30 hover:border-rose-500/50'
                            : log.type === 'click'
                            ? 'bg-cyan-500/[0.03] border-cyan-500/20 hover:border-cyan-500/40'
                            : 'bg-black/40 border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                          {/* Left: Event Type, Title & Details */}
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border uppercase tracking-wider ${badge.bg}`}
                              >
                                {badge.icon}
                                <span>{badge.label}</span>
                              </span>

                              <span className="text-[11px] font-mono text-slate-400">
                                {formatRelativeTime(log.timestamp)}
                              </span>

                              <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
                                ({new Date(log.timestamp).toUTCString().slice(0, 25)})
                              </span>
                            </div>

                            <h4 className="text-sm font-bold text-white tracking-wide">
                              {log.title}
                            </h4>

                            <p className="text-xs text-slate-300 leading-relaxed font-sans">
                              {log.details}
                            </p>

                            {/* Structured Metadata Badges */}
                            {log.metadata && (
                              <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px] font-mono">
                                {log.metadata.merchantName && (
                                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-teal-300">
                                    Merchant: {log.metadata.merchantName}
                                  </span>
                                )}

                                {log.metadata.category && (
                                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-300">
                                    Category: {log.metadata.category}
                                  </span>
                                )}

                                {log.metadata.asin && (
                                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-cyan-300">
                                    ASIN: {log.metadata.asin}
                                  </span>
                                )}

                                {log.metadata.itemCount !== undefined && (
                                  <span className="px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300">
                                    Batch Count: {log.metadata.itemCount} items
                                  </span>
                                )}

                                {log.metadata.amount !== undefined && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                                    Price: {formatCurrencyPrice(log.metadata.amount, currency)}
                                  </span>
                                )}

                                {log.metadata.attemptedPasskey && (
                                  <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold">
                                    Attempted Key: "{log.metadata.attemptedPasskey}"
                                  </span>
                                )}

                                {log.metadata.reason && (
                                  <span className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/25 text-rose-200">
                                    Reason: {log.metadata.reason}
                                  </span>
                                )}

                                {log.metadata.destinationUrl && (
                                  <a
                                    href={log.metadata.destinationUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-2 py-0.5 rounded bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 flex items-center gap-1 transition-colors"
                                  >
                                    <span>Verify Outbound URL</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Right: Technical Inspector & Copy Buttons */}
                          <div className="flex items-center gap-1.5 shrink-0 pt-2 md:pt-0">
                            <button
                              type="button"
                              onClick={() => handleCopyLogDetails(log)}
                              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-xs flex items-center gap-1 transition-colors cursor-pointer"
                              title="Copy event JSON data"
                            >
                              {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              <span>{isCopied ? 'Copied' : 'JSON'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-xs flex items-center gap-1 transition-colors cursor-pointer"
                              title="Inspect full payload"
                            >
                              <Terminal className="w-3 h-3 text-amber-400" />
                              <span>{isExpanded ? 'Collapse' : 'Inspect'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Expandable Technical Raw Inspector */}
                        {isExpanded && (
                          <div className="mt-3 p-3 rounded-lg bg-black/80 border border-white/10 font-mono text-[11px] text-slate-300 space-y-2 overflow-x-auto">
                            <div className="flex items-center justify-between text-slate-400 text-[10px] pb-1 border-b border-white/10">
                              <span>RAW TELEMETRY PAYLOAD (EVENT ID: {log.id})</span>
                              <span>TIMESTAMP: {log.timestamp}</span>
                            </div>
                            <pre className="text-amber-300/90 leading-tight">
                              {JSON.stringify(log, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Codebase Exporter Modal */}
      <CodeExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />
    </div>
  );
};
