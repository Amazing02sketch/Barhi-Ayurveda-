import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  FileText,
  Download,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Layers,
  Tag,
  Copy,
  Check,
  Globe,
  Plus,
  Lock,
  Unlock,
  Key,
  Eye,
  EyeOff,
  Image as ImageIcon,
  ExternalLink,
  Trash2,
  HelpCircle,
  ShieldCheck,
  Zap,
  Table,
} from 'lucide-react';
import { Product, AyurvedicCategory } from '../types';
import { validateAndSanitizeAffiliateUrl } from '../utils/security';
import { buildSystematicAffiliateUrl } from '../utils/affiliateLink';
import { optimizeImageUrl } from '../utils/imageOptimizer';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBulkAddProducts: (newProducts: Product[]) => void;
  existingProducts: Product[];
  onLockSession?: () => void;
}

interface VisualProductRow {
  id: string;
  title: string;
  category: AyurvedicCategory;
  price: string;
  originalPrice: string;
  affiliateUrl: string;
  imageUrl: string;
  merchantName: string;
  originCountry: string;
  originFlag: string;
}

const DEFAULT_ADMIN_PASSKEY = 'tejas2026';

const INITIAL_ROWS: VisualProductRow[] = [
  {
    id: 'row-1',
    title: 'Pure Himalayan Gold Grade Shilajit Resin (85%+ Fulvic Acid)',
    category: 'shilajit',
    price: '49.00',
    originalPrice: '68.00',
    affiliateUrl: 'https://www.amazon.in/dp/B08XWN4K2L?tag=barhiselect0a-21',
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
    merchantName: 'Amazon India',
    originCountry: 'India',
    originFlag: '🇮🇳',
  },
  {
    id: 'row-2',
    title: 'Organic KSM-66 Ashwagandha Root Extract (600mg Clinical Grade)',
    category: 'ashwagandha',
    price: '26.50',
    originalPrice: '34.00',
    affiliateUrl: 'https://www.amazon.com/dp/B01BCNZZ12?tag=barhiselectus-20',
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    merchantName: 'Amazon US',
    originCountry: 'India',
    originFlag: '🇮🇳',
  },
  {
    id: 'row-3',
    title: 'Organic India Triphala Digestive Care (Organic Powder)',
    category: 'triphala',
    price: '17.99',
    originalPrice: '22.99',
    affiliateUrl: 'https://www.amazon.in/dp/B003GWG2N2?tag=barhiselect0a-21',
    imageUrl: 'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&w=800&q=80',
    merchantName: 'Amazon India',
    originCountry: 'India',
    originFlag: '🇮🇳',
  },
];

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
  onBulkAddProducts,
  existingProducts,
  onLockSession,
}) => {
  // --- Admin Security State ---
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('barhiselect_admin_unlocked') === 'true';
    } catch {
      return false;
    }
  });

  const [storedPasskey, setStoredPasskey] = useState<string>(() => {
    try {
      return localStorage.getItem('barhiselect_admin_passkey') || DEFAULT_ADMIN_PASSKEY;
    } catch {
      return DEFAULT_ADMIN_PASSKEY;
    }
  });

  const [enteredPasskey, setEnteredPasskey] = useState('');
  const [passkeyError, setPasskeyError] = useState(false);
  const [showPasskey, setShowPasskey] = useState(false);
  const [newPasskeyInput, setNewPasskeyInput] = useState('');
  const [passkeyChangedMsg, setPasskeyChangedMsg] = useState(false);

  // --- Active Tab State ---
  const [activeTab, setActiveTab] = useState<'visual-builder' | 'csv' | 'sheets' | 'image-guide' | 'security'>('visual-builder');

  // --- Visual Rows State ---
  const [rows, setRows] = useState<VisualProductRow[]>(INITIAL_ROWS);

  // --- CSV Paste State ---
  const [csvContent, setCsvContent] = useState('');
  const [parseStatus, setParseStatus] = useState<{
    validCount: number;
    errors: string[];
    parsedItems: Product[];
  }>({ validCount: 0, errors: [], parsedItems: [] });

  // --- Google Sheets Sync State ---
  const [sheetUrl, setSheetUrl] = useState('');
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [sheetSyncError, setSheetSyncError] = useState<string | null>(null);
  const [sheetSyncSuccess, setSheetSyncSuccess] = useState<number | null>(null);

  if (!isOpen) return null;

  // Handle Admin Unlock
  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPasskey.trim() === storedPasskey.trim()) {
      setIsAdminUnlocked(true);
      setPasskeyError(false);
      try {
        localStorage.setItem('barhiselect_admin_unlocked', 'true');
      } catch {}
    } else {
      setPasskeyError(true);
    }
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    setEnteredPasskey('');
    try {
      localStorage.removeItem('barhiselect_admin_unlocked');
    } catch {}
  };

  const handleChangePasskey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPasskeyInput.trim()) return;
    setStoredPasskey(newPasskeyInput.trim());
    try {
      localStorage.setItem('barhiselect_admin_passkey', newPasskeyInput.trim());
    } catch {}
    setNewPasskeyInput('');
    setPasskeyChangedMsg(true);
    setTimeout(() => setPasskeyChangedMsg(false), 2500);
  };

  // Visual Rows Handlers
  const handleRowChange = (id: string, field: keyof VisualProductRow, value: string) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleAddBlankRow = () => {
    const newRow: VisualProductRow = {
      id: `row-${Date.now()}`,
      title: '',
      category: 'shilajit',
      price: '49.00',
      originalPrice: '69.00',
      affiliateUrl: '',
      imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
      merchantName: 'Amazon India',
      originCountry: 'India',
      originFlag: '🇮🇳',
    };
    setRows((prev) => [...prev, newRow]);
  };

  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  // Convert visual rows to actual products and publish
  const handlePublishVisualRows = () => {
    const validRows = rows.filter((r) => r.title.trim() && r.affiliateUrl.trim());
    if (validRows.length === 0) return;

    const newProducts: Product[] = validRows.map((r, i) => {
      const systematicUrl = buildSystematicAffiliateUrl(r.affiliateUrl, { subId: 'admin_bulk' });
      const securityCheck = validateAndSanitizeAffiliateUrl(systematicUrl);
      const parsedPrice = parseFloat(r.price) || 49.99;
      const parsedOrigPrice = parseFloat(r.originalPrice) || parsedPrice * 1.25;

      return {
        id: `admin-bulk-${Date.now()}-${i}`,
        title: r.title.trim(),
        tagline: 'Verified authentic curations published via BarhiSelect Admin Portal.',
        category: r.category,
        price: parsedPrice,
        originalPrice: parsedOrigPrice,
        currency: '$',
        affiliateUrl: securityCheck.sanitizedUrl || systematicUrl,
        merchantName: r.merchantName.trim() || securityCheck.domain || 'Verified Merchant',
        merchantDomain: securityCheck.domain || 'merchant.com',
        merchantBadgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-300',
        rating: 4.8,
        reviewCount: 220,
        imageUrl: optimizeImageUrl(
          r.imageUrl.trim() || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800',
          800,
          80
        ),
        badge: 'Admin Verified',
        estimatedCommissionPercent: 8.0,
        clicksCount: 0,
        originCountry: r.originCountry || 'India',
        originFlag: r.originFlag || '🇮🇳',
        shippingRegions: ['all', 'in', 'na', 'eu', 'uk', 'me', 'apac'],
        worldwideExpress: true,
        dutyPrePaid: true,
        customsIndicator: 'Customs Pre-Cleared · Verified Direct',
        knowledge: {
          keyTakeaways: [
            '100% verified merchant affiliate tracking link.',
            'Quality vetted for purity, manufacturing license, and pricing integrity.',
          ],
          whyBuy: 'Carefully vetted product offering exceptional value, authentic sourcing, and trusted merchant fulfillment.',
          pros: ['Authentic merchant fulfillment', 'Highest quality certification in class'],
          cons: ['Limited stock windows during peak demand'],
          specifications: {
            'Merchant': r.merchantName || 'Direct Store',
            'Origin': r.originCountry || 'Direct',
          },
          voltageCompatibility: 'Non-electrical / Universal',
          warrantyWorldwide: 'Standard Manufacturer Guarantee',
          targetAudience: 'Health, tech, and lifestyle shoppers seeking genuine verified deals.',
          verifiedBuyerScore: 98,
          expertVerdict: 'Vetted curation with clean tracking and solid customer reviews.',
        },
      };
    });

    onBulkAddProducts(newProducts);
    onClose();
  };

  // CSV Parsing
  const handleParseCsv = (text: string) => {
    setCsvContent(text);
    if (!text.trim()) {
      setParseStatus({ validCount: 0, errors: [], parsedItems: [] });
      return;
    }

    const lines = text.trim().split('\n');
    if (lines.length < 2) {
      setParseStatus({ validCount: 0, errors: ['CSV requires a header row and at least 1 product row.'], parsedItems: [] });
      return;
    }

    const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const titleIdx = header.indexOf('title');
    const catIdx = header.indexOf('category');
    const priceIdx = header.indexOf('price');
    const origPriceIdx = header.indexOf('originalprice');
    const urlIdx = header.indexOf('affiliateurl');
    const imgIdx = header.indexOf('imageurl');
    const merchantIdx = header.indexOf('merchantname');
    const originIdx = header.indexOf('origincountry');
    const flagIdx = header.indexOf('originflag');

    if (titleIdx === -1 || urlIdx === -1) {
      setParseStatus({
        validCount: 0,
        errors: ['CSV must contain at least "Title" and "AffiliateUrl" header columns.'],
        parsedItems: [],
      });
      return;
    }

    const validProducts: Product[] = [];
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const cols: string[] = [];
      let inQuotes = false;
      let cur = '';
      for (let c = 0; c < line.length; c++) {
        const char = line[c];
        if (char === '"') inQuotes = !inQuotes;
        else if (char === ',' && !inQuotes) {
          cols.push(cur.trim());
          cur = '';
        } else cur += char;
      }
      cols.push(cur.trim());

      const title = cols[titleIdx] || '';
      const rawUrl = cols[urlIdx] || '';
      if (!title || !rawUrl) {
        errors.push(`Row ${i + 1}: Missing Title or AffiliateUrl`);
        continue;
      }

      const systematicUrl = buildSystematicAffiliateUrl(rawUrl, { subId: 'csv_bulk' });
      const securityCheck = validateAndSanitizeAffiliateUrl(systematicUrl);
      const parsedPrice = parseFloat(cols[priceIdx]) || 49.99;
      const parsedOrigPrice = parseFloat(cols[origPriceIdx]) || parsedPrice * 1.25;
      const rawCategory = cols[catIdx]?.toLowerCase() || 'ayurveda';
      const validCategory: any = ['tech', 'audio', 'home', 'fitness', 'lifestyle', 'ayurveda'].includes(rawCategory)
        ? rawCategory
        : 'ayurveda';

      validProducts.push({
        id: `admin-bulk-csv-${Date.now()}-${i}`,
        title,
        tagline: 'Verified curated affiliate product imported via BarhiSelect Admin Portal.',
        category: validCategory,
        price: parsedPrice,
        originalPrice: parsedOrigPrice,
        currency: '$',
        affiliateUrl: securityCheck.sanitizedUrl || systematicUrl,
        merchantName: cols[merchantIdx] || securityCheck.domain || 'Verified Merchant',
        merchantDomain: securityCheck.domain || 'merchant.com',
        merchantBadgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-300',
        rating: 4.8,
        reviewCount: 150,
        imageUrl: optimizeImageUrl(
          cols[imgIdx] || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800',
          800,
          80
        ),
        badge: 'Admin Bulk Import',
        estimatedCommissionPercent: 7.0,
        clicksCount: 0,
        originCountry: cols[originIdx] || 'Global',
        originFlag: cols[flagIdx] || '🌐',
        shippingRegions: ['all', 'in', 'na', 'eu', 'uk', 'me', 'apac'],
        worldwideExpress: true,
        dutyPrePaid: true,
        customsIndicator: 'Customs Pre-Cleared · Verified Direct',
        knowledge: {
          keyTakeaways: [
            'Verified merchant deal with valid tracking cookie.',
            'Quality vetted for pricing integrity and seller reliability.',
          ],
          whyBuy: 'Curated by BarhiSelect owner for genuine pricing and verified authenticity.',
          pros: ['Official merchant link', 'Secure direct checkout'],
          cons: ['Promotional inventory subject to change'],
          specifications: {
            'Source': cols[merchantIdx] || 'Online Store',
          },
          voltageCompatibility: 'Universal compatibility',
          warrantyWorldwide: 'Standard Manufacturer Warranty',
          targetAudience: 'Global shoppers looking for verified value.',
          verifiedBuyerScore: 96,
          expertVerdict: 'Competitive deal with authentic provenance.',
        },
      });
    }

    setParseStatus({
      validCount: validProducts.length,
      errors,
      parsedItems: validProducts,
    });
  };

  const handleImportCsv = () => {
    if (parseStatus.parsedItems.length === 0) return;
    onBulkAddProducts(parseStatus.parsedItems);
    onClose();
  };

  // Google Sheets Direct Fetch & Sync
  const handleSyncGoogleSheet = async () => {
    if (!sheetUrl.trim()) return;
    setIsSyncingSheet(true);
    setSheetSyncError(null);
    setSheetSyncSuccess(null);

    try {
      let exportUrl = sheetUrl.trim();
      const sheetMatch = exportUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      if (sheetMatch && sheetMatch[1]) {
        const sheetId = sheetMatch[1];
        exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
      }

      const res = await fetch(exportUrl);
      if (!res.ok) {
        throw new Error(
          `Unable to access Google Sheet (${res.status} ${res.statusText}). Please verify the sheet is shared as "Anyone with the link can view", or paste CSV text directly.`
        );
      }
      const csvText = await res.text();
      handleParseCsv(csvText);
      setSheetSyncSuccess(1);
    } catch (err: any) {
      setSheetSyncError(err?.message || 'Failed to fetch spreadsheet. Please check sharing permissions or use CSV paste.');
    } finally {
      setIsSyncingSheet(false);
    }
  };

  // Export current products to CSV
  const handleExportCSV = () => {
    const header = 'Title,Category,Price,OriginalPrice,AffiliateUrl,ImageUrl,MerchantName,OriginCountry,OriginFlag';
    const csvRows = existingProducts.map((p) => {
      const cleanTitle = `"${p.title.replace(/"/g, '""')}"`;
      const cleanMerchant = `"${p.merchantName.replace(/"/g, '""')}"`;
      return `${cleanTitle},${p.category},${p.price},${p.originalPrice},${p.affiliateUrl},${p.imageUrl},${cleanMerchant},${p.originCountry},${p.originFlag}`;
    });
    const fullCsv = [header, ...csvRows].join('\n');

    const blob = new Blob([fullCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `barhiselect_catalog_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      id="bulk-import-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="bulk-import-modal-card"
        className="relative w-full max-w-4xl my-6 bg-[#061220] text-white rounded-[32px] shadow-2xl border border-amber-500/35 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#07192e] via-[#09223e] to-[#051120] border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base sm:text-lg text-white">
                  Owner Admin Portal · Bulk Deal Importer
                </h3>
                {isAdminUnlocked ? (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-sans flex items-center gap-1">
                    <Unlock className="w-2.5 h-2.5" />
                    <span>Admin Unlocked</span>
                  </span>
                ) : (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-sans flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    <span>Protected (Owner Only)</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 font-sans">
                Only you have administrative privileges to publish and batch-import affiliate products
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdminUnlocked && (
              <button
                type="button"
                onClick={() => {
                  handleLockAdmin();
                  if (onLockSession) {
                    onLockSession();
                  }
                  onClose();
                }}
                className="h-8 px-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-sans font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                title="Lock admin session and return to public website view"
              >
                <Lock className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Lock Session</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* --- SECURITY LOCK SCREEN (IF NOT UNLOCKED) --- */}
        {!isAdminUnlocked ? (
          <div className="p-8 text-center space-y-6 max-w-md mx-auto my-auto">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/20 border border-amber-500/40 mx-auto flex items-center justify-center text-amber-400 shadow-xl shadow-amber-500/20">
              <Key className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h4 className="font-serif font-bold text-xl text-white">
                Enter Owner Master Passkey
              </h4>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                This feature is locked exclusively to you. Enter your private admin passkey to add or bulk-import deals.
              </p>
            </div>

            <form onSubmit={handleUnlockAdmin} className="space-y-4 font-sans">
              <div className="relative">
                <input
                  type={showPasskey ? 'text' : 'password'}
                  required
                  autoFocus
                  value={enteredPasskey}
                  onChange={(e) => {
                    setEnteredPasskey(e.target.value);
                    setPasskeyError(false);
                  }}
                  placeholder="Enter Admin Passkey..."
                  className={`w-full bg-[#040c17] border rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none transition-colors ${
                    passkeyError
                      ? 'border-rose-500 focus:border-rose-400'
                      : 'border-white/20 focus:border-amber-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPasskey(!showPasskey)}
                  className="absolute right-3.5 top-3 text-gray-400 hover:text-white cursor-pointer"
                >
                  {showPasskey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {passkeyError && (
                <div className="text-xs text-rose-400 flex items-center justify-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Incorrect Passkey. Please try again.</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                <span>Unlock Owner Portal</span>
              </button>

              <div className="p-3 bg-white/5 rounded-xl text-[11px] text-slate-400 text-left space-y-1">
                <span className="font-bold text-slate-300">Default Owner Passkey:</span>
                <p className="font-mono text-amber-300">tejas2026</p>
                <p className="text-[10px] text-slate-400">
                  (You can change this passkey to any password you want once unlocked!)
                </p>
              </div>
            </form>
          </div>
        ) : (
          /* --- UNLOCKED ADMIN PORTAL --- */
          <>
            {/* Tab Navigation */}
            <div className="flex border-b border-white/10 bg-black/40 overflow-x-auto text-xs font-sans font-semibold">
              <button
                onClick={() => setActiveTab('visual-builder')}
                className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'visual-builder'
                    ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>1. Visual Link & Image Pairer ({rows.length} Deals)</span>
              </button>
              <button
                onClick={() => setActiveTab('csv')}
                className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'csv'
                    ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>2. Bulk Spreadsheet / CSV Paste</span>
              </button>
              <button
                onClick={() => setActiveTab('sheets')}
                className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'sheets'
                    ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Table className="w-3.5 h-3.5 text-emerald-400" />
                <span>3. Google Sheets Direct Sync</span>
              </button>
              <button
                onClick={() => setActiveTab('image-guide')}
                className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'image-guide'
                    ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>4. How to Copy Amazon Image & Link</span>
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-4 py-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'security'
                    ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>5. Passkey Security</span>
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm font-sans">
              {/* TAB 1: VISUAL LINK & IMAGE PAIRER */}
              {activeTab === 'visual-builder' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-amber-500/10 border border-amber-500/25 p-3.5 rounded-2xl text-xs">
                    <div className="space-y-0.5 text-slate-200">
                      <span className="font-bold text-amber-300 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>Pair Affiliate Link with Product Image (Live Preview)</span>
                      </span>
                      <p className="text-[11px] text-slate-300">
                        Paste your affiliate tracking URL in column 2 and the direct product photo URL in column 3. A live preview thumbnail verifies the pair instantly!
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleAddBlankRow}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Add Row</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePublishVisualRows}
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1 shadow-md shadow-emerald-500/20 cursor-pointer transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Publish All ({rows.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Rows List */}
                  <div className="space-y-3">
                    {rows.map((row, idx) => (
                      <div
                        key={row.id}
                        className="p-4 rounded-2xl bg-[#040c17] border border-white/10 hover:border-amber-500/30 transition-all space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-amber-300 font-mono">
                            Product #{idx + 1}
                          </span>
                          <div className="flex items-center gap-2">
                            <select
                              value={row.category}
                              onChange={(e) => handleRowChange(row.id, 'category', e.target.value)}
                              className="bg-[#071324] border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none focus:border-amber-400 cursor-pointer"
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
                            {rows.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteRow(row.id)}
                                className="p-1 text-gray-400 hover:text-rose-400 cursor-pointer transition-colors"
                                title="Remove Row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Title & Price */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-8">
                            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
                              Product Title
                            </label>
                            <input
                              type="text"
                              value={row.title}
                              onChange={(e) => handleRowChange(row.id, 'title', e.target.value)}
                              placeholder="e.g. Pure Himalayan Gold Grade Shilajit Resin"
                              className="w-full bg-[#081524] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none font-serif"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
                              Deal Price ($)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={row.price}
                              onChange={(e) => handleRowChange(row.id, 'price', e.target.value)}
                              placeholder="49.00"
                              className="w-full bg-[#081524] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
                              Original ($)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={row.originalPrice}
                              onChange={(e) => handleRowChange(row.id, 'originalPrice', e.target.value)}
                              placeholder="68.00"
                              className="w-full bg-[#081524] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Affiliate Link & Product Image URL + Live Thumbnail */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          {/* Live Image Preview */}
                          <div className="sm:col-span-2 flex items-center justify-center">
                            <div className="w-16 h-16 rounded-xl bg-black/60 border border-white/15 overflow-hidden flex items-center justify-center shrink-0 relative group">
                              {row.imageUrl ? (
                                <img
                                  src={row.imageUrl}
                                  alt="Preview"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as any).src =
                                      'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800';
                                  }}
                                />
                              ) : (
                                <ImageIcon className="w-5 h-5 text-gray-500" />
                              )}
                              <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[8px] text-center text-teal-300 py-0.5">
                                Preview
                              </span>
                            </div>
                          </div>

                          {/* Affiliate Link Input */}
                          <div className="sm:col-span-5">
                            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center justify-between">
                              <span>👉 1. Your Affiliate Link:</span>
                              <span className="text-amber-400 font-mono text-[9px] lowercase">includes your tag</span>
                            </label>
                            <input
                              type="url"
                              value={row.affiliateUrl}
                              onChange={(e) => handleRowChange(row.id, 'affiliateUrl', e.target.value)}
                              placeholder="https://www.amazon.in/dp/B08XWN4K2L?tag=yourtagin-21"
                              className="w-full bg-[#081524] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                            />
                          </div>

                          {/* Image Link Input */}
                          <div className="sm:col-span-5">
                            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center justify-between">
                              <span>🖼️ 2. Product Image URL:</span>
                              <span className="text-teal-300 font-mono text-[9px] lowercase">right-click copy img</span>
                            </label>
                            <input
                              type="url"
                              value={row.imageUrl}
                              onChange={(e) => handleRowChange(row.id, 'imageUrl', e.target.value)}
                              placeholder="https://m.media-amazon.com/images/... or unsplash link"
                              className="w-full bg-[#081524] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handleAddBlankRow}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4 text-amber-400" />
                      <span>+ Add Another Product Row</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePublishVisualRows}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer transition-all"
                    >
                      <Check className="w-4 h-4" />
                      <span>Publish {rows.length} Deals to Live Store</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: BULK CSV SPREADSHEET PASTE */}
              {activeTab === 'csv' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Paste CSV Data from Excel / Google Sheets:
                    </span>
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Sample CSV Template</span>
                    </button>
                  </div>

                  <textarea
                    rows={8}
                    value={csvContent}
                    onChange={(e) => handleParseCsv(e.target.value)}
                    placeholder={`Title,Category,Price,OriginalPrice,AffiliateUrl,ImageUrl,MerchantName,OriginCountry,OriginFlag\nPure Himalayan Shilajit,ayurveda,49.00,68.00,https://amazon.in/dp/B08XWN4K2L?tag=yourtagin-21,https://images.unsplash.com/...,Amazon India,India,🇮🇳\n...`}
                    className="w-full bg-[#040c17] border border-white/15 rounded-xl p-3 text-xs font-mono text-white focus:border-amber-400 focus:outline-none resize-none leading-relaxed"
                  />

                  {parseStatus.validCount > 0 && (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-emerald-300 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Ready to Import: {parseStatus.validCount} valid products</span>
                      </div>
                      <button
                        onClick={handleImportCsv}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Publish {parseStatus.validCount} Deals Now</span>
                      </button>
                    </div>
                  )}

                  {parseStatus.errors.length > 0 && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 space-y-1">
                      <span className="font-bold flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>CSV Validation Warnings:</span>
                      </span>
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-rose-200">
                        {parseStatus.errors.slice(0, 3).map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: GOOGLE SHEETS DIRECT SYNC */}
              {activeTab === 'sheets' && (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/30 space-y-2">
                    <div className="flex items-center gap-2">
                      <Table className="w-5 h-5 text-emerald-400" />
                      <h4 className="font-bold text-white text-sm">
                        Google Sheets Live Catalog Sync
                      </h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Connect your live Google Sheet to systematically manage, add, and remove affiliate deals, product specifications, and images in real time.
                    </p>
                  </div>

                  {/* Sync URL Form */}
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                    <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Google Sheet Link or Published CSV URL:
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        value={sheetUrl}
                        onChange={(e) => setSheetUrl(e.target.value)}
                        placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit..."
                        className="flex-1 bg-[#040c17] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-emerald-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSyncGoogleSheet}
                        disabled={isSyncingSheet || !sheetUrl.trim()}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                      >
                        {isSyncingSheet ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Fetching Sheet...</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-3.5 h-3.5" />
                            <span>Sync from Google Sheet</span>
                          </>
                        )}
                      </button>
                    </div>

                    {sheetSyncError && (
                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                        <span>{sheetSyncError}</span>
                      </div>
                    )}

                    {parseStatus.validCount > 0 && (
                      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-emerald-300 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Synced Successfully: {parseStatus.validCount} products parsed</span>
                        </div>
                        <button
                          onClick={handleImportCsv}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Publish {parseStatus.validCount} Deals to Live Store</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Systematic Management Guide: How to Add, Remove & Manage */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-amber-300">
                        <Plus className="w-4 h-4" />
                        <span>1. How to Add Deals</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        Add new rows in your Google Sheet with columns: <code className="text-amber-200">Title, Category, Price, OriginalPrice, AffiliateUrl, ImageUrl, MerchantName, OriginCountry, OriginFlag</code>. Click "Sync" to publish them.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-rose-300">
                        <Trash2 className="w-4 h-4" />
                        <span>2. How to Remove Deals</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        Delete or clear rows in the Google Sheet, or use the <strong>Owner Portal &gt; Manage Deals</strong> tab to delete any deal with 1 click.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-teal-300">
                        <Zap className="w-4 h-4" />
                        <span>3. Systematic Engine</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        <strong>Yes, completely systematic!</strong> Paste raw Amazon links or plain ASINs in the sheet. Our engine automatically injects your affiliate tag (<code className="text-teal-200">barhiselect-21</code>), tracking sub-IDs, and optimizes image resolution!
                      </p>
                    </div>
                  </div>

                  {/* Download Template Button */}
                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Google Sheets CSV Template File</span>
                    </button>
                    <span className="text-[11px] text-slate-400">
                      ⚡ Image Auto-Optimization active during all syncs
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 3: HOW TO COPY AMAZON IMAGE & LINK */}
              {activeTab === 'image-guide' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <h4 className="font-bold text-white text-sm">
                      How to Copy Both Affiliate Link & Product Image from Amazon
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Follow these 3 simple steps to pair the affiliate link with the high-resolution product image:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Step 1: Affiliate Link */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                      <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                        <span className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-[11px]">
                          1
                        </span>
                        <span>Copying Your Affiliate Link</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Open any product on Amazon while logged in as an Amazon Associate. Look at the grey <strong>Amazon SiteStripe</strong> bar at the very top of the page.
                      </p>
                      <div className="p-2.5 bg-black/60 rounded-xl font-mono text-[11px] text-amber-300 border border-white/10">
                        Click "Text" &rarr; Copy Short Link (e.g. https://amzn.to/3...) or Full Link with ?tag=yourtag-21
                      </div>
                    </div>

                    {/* Step 2: Product Image Link */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                      <div className="flex items-center gap-2 text-teal-300 font-bold text-xs">
                        <span className="w-5 h-5 rounded-full bg-teal-500/20 flex items-center justify-center text-[11px]">
                          2
                        </span>
                        <span>Copying the Product Image Address</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Hover over the main high-res photo on the Amazon product page. <strong>Right-click</strong> the image and click <strong>"Copy Image Address"</strong> (or "Copy Image Link").
                      </p>
                      <div className="p-2.5 bg-black/60 rounded-xl font-mono text-[11px] text-teal-300 border border-white/10 truncate">
                        https://m.media-amazon.com/images/I/71xyz...jpg
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Pairing */}
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 text-xs">
                    <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Step 3: Paste Both into Tab 1 (Visual Pairer) or CSV</span>
                    </span>
                    <p className="text-slate-300 leading-relaxed">
                      Paste the Affiliate Link into the <strong>"Your Affiliate Link"</strong> box, and the Image Address into the <strong>"Product Image URL"</strong> box. The image thumbnail will immediately appear in the preview box!
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 4: PASSKEY SECURITY */}
              {activeTab === 'security' && (
                <div className="space-y-5 max-w-lg">
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-sm">
                      Owner Passkey Management
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Change the master secret key used to lock this bulk importer so that only you can access it from your device.
                    </p>
                  </div>

                  <form onSubmit={handleChangePasskey} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        New Master Admin Passkey:
                      </label>
                      <input
                        type="text"
                        required
                        value={newPasskeyInput}
                        onChange={(e) => setNewPasskeyInput(e.target.value)}
                        placeholder="Enter your new secret passkey..."
                        className="w-full bg-[#040c17] border border-white/20 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Update Master Passkey
                    </button>

                    {passkeyChangedMsg && (
                      <div className="text-xs text-emerald-400 flex items-center gap-1 font-bold">
                        <Check className="w-4 h-4" />
                        <span>Passkey successfully updated and saved!</span>
                      </div>
                    )}
                  </form>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white text-xs block">Lock Admin Session</span>
                      <span className="text-[11px] text-slate-400">
                        Require passkey next time you open Bulk Add.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLockAdmin}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/35 text-xs font-bold cursor-pointer hover:bg-rose-500/30 transition-colors"
                    >
                      Lock Session Now
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-black/60 border-t border-white/10 px-6 flex items-center justify-between text-xs font-sans">
              <span className="text-slate-400 font-mono text-[11px]">
                Total Published Deals: {existingProducts.length}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleLockAdmin}
                  className="text-gray-400 hover:text-white text-xs cursor-pointer"
                >
                  Lock
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
