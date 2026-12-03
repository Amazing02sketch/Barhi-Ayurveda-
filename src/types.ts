export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'AED' | 'JPY' | 'CAD' | 'AUD' | 'SGD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rate: number; // against 1 USD
  flag: string;
  fractionDigits: number;
}

export type GlobalRegion = 'all' | 'na' | 'in' | 'eu' | 'uk' | 'me' | 'apac';

export interface GlobalRegionInfo {
  id: GlobalRegion;
  name: string;
  flag: string;
  currency: CurrencyCode;
}

export interface ProductKnowledge {
  keyTakeaways: string[];
  whyBuy: string;
  pros: string[];
  cons: string[];
  specifications: Record<string, string>;
  targetAudience: string;
  verifiedBuyerScore: number; // 0 to 100
  expertVerdict: string;
  voltageCompatibility?: string;
  warrantyWorldwide?: string;
}

export interface MerchantAlternative {
  merchantName: string;
  price: number;
  originalPrice: number;
  affiliateUrl: string;
  inStock: boolean;
  badge?: string;
  countryCode?: string;
  countryFlag?: string;
}

export type AyurvedicCategory =
  | 'shilajit'
  | 'ashwagandha'
  | 'triphala'
  | 'brahmi'
  | 'neem'
  | 'turmeric'
  | 'chyawanprash'
  | 'shatavari'
  | 'moringa'
  | 'tulsi'
  | 'giloy';

export type WellnessGoal =
  | 'all'
  | 'energy'
  | 'stress'
  | 'digestion'
  | 'brain'
  | 'immunity';

export type DoshaType = 'Vata' | 'Pitta' | 'Kapha';

export interface Product {
  id: string;
  title: string;
  tagline: string;
  category: AyurvedicCategory;
  doshaBadge?: string;
  traditionalUse?: string;
  iherbUrl?: string;
  price: number; // Base USD reference (internal sort only; never rendered publicly)
  originalPrice: number; // Base USD reference
  currency: string;
  asin?: string;
  affiliateUrl: string;
  merchantName: string;
  merchantDomain: string;
  merchantBadgeColor: string;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  badge?: string;
  knowledge: ProductKnowledge;
  estimatedCommissionPercent: number;
  clicksCount: number;
  featured?: boolean;
  couponCode?: string;
  couponDiscount?: string;
  couponExpiry?: string;
  lowestPrice30d?: number;
  dealVotes?: { up: number; down: number };
  merchantAlternatives?: MerchantAlternative[];
  // Global & Worldwide Features
  originCountry: string;
  originFlag: string;
  shippingRegions: GlobalRegion[];
  worldwideExpress: boolean;
  dutyPrePaid?: boolean;
  customsIndicator?: string;
  // Amazon SKU Availability & Sync
  inStock?: boolean;
  hidden?: boolean;
  skuSyncStatus?: 'in_stock' | 'out_of_stock' | 'invalid_asin' | 'invalid_tag' | 'unverified';
  lastSkuSyncAt?: string;
  skuSyncNotes?: string;
  affiliateStatus?: 'valid' | 'missing_tag' | 'invalid_url';
}

export interface SkuSyncResult {
  productId: string;
  asin?: string;
  title: string;
  inStock: boolean;
  hidden: boolean;
  status: 'in_stock' | 'out_of_stock' | 'invalid_asin' | 'invalid_tag' | 'unverified';
  tagFound?: string | null;
  expectedTag?: string;
  hasValidTag: boolean;
  stockNotes: string;
  domain: string;
  checkedAt: string;
  httpStatus?: number | null;
}

export interface SecurityCheckResult {
  isValid: boolean;
  isHttps: boolean;
  sanitizedUrl: string;
  domain: string;
  warnings: string[];
  safetyScore: number; // 0 to 100
  protocol: string;
}

export interface AffiliateClickLog {
  id: string;
  productId: string;
  productTitle: string;
  merchantName: string;
  destinationUrl: string;
  timestamp: string;
  isSecure: boolean;
  couponApplied?: string;
  commissionEstimate?: number;
  currencyCode?: CurrencyCode | string;
}

export interface PriceAlert {
  id: string;
  productId: string;
  productTitle: string;
  currentPrice: number;
  targetPrice: number;
  userEmail: string;
  dateCreated: string;
  currencyCode?: CurrencyCode | string;
  currencySymbol?: string;
}

export interface ReviewSummaryPro {
  point: string;
  highlight: string;
  mentionPercentage?: string;
}

export interface ReviewSummaryCon {
  point: string;
  highlight: string;
  severity?: 'minor' | 'notable';
}

export interface GeminiReviewSummaryData {
  summary: string;
  overallSentiment: string;
  sentimentScore: number;
  buyerConsensus: string;
  keyPros: ReviewSummaryPro[];
  keyCons: ReviewSummaryCon[];
  verifiedInsights: string[];
  buyerRecommendation?: string;
}

export type ActivityLogType =
  | 'click'
  | 'deal_add'
  | 'deal_bulk_add'
  | 'deal_update'
  | 'deal_delete'
  | 'auth_success'
  | 'suspicious_access'
  | 'sku_sync';

export type ActivitySeverity = 'info' | 'success' | 'warning' | 'critical';

export interface SystemActivityLog {
  id: string;
  type: ActivityLogType;
  title: string;
  details: string;
  timestamp: string; // ISO string
  severity: ActivitySeverity;
  metadata?: {
    productId?: string;
    productTitle?: string;
    merchantName?: string;
    destinationUrl?: string;
    attemptedPasskey?: string;
    reason?: string;
    clientInfo?: string;
    ipAddress?: string;
    gestureType?: string;
    tapCount?: number;
    itemCount?: number;
    amount?: number;
    currencyCode?: string;
    asin?: string;
    category?: string;
  };
}

export interface UserPreferences {
  currency: CurrencyCode;
  region: GlobalRegion;
  emailNotifications: boolean;
  compactCards?: boolean;
}

export interface UserPriceAlert {
  productId: string;
  targetPrice: number;
  currency: CurrencyCode;
  createdAt: string;
}

export interface UserClickHistoryItem {
  productId: string;
  productTitle: string;
  merchantName: string;
  clickedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'member' | 'vip';
  avatarColor?: string;
  createdAt: string;
  lastLoginAt: string;
  preferences: UserPreferences;
  wishlistProductIds: string[];
  priceAlerts: UserPriceAlert[];
  dealClickHistory: UserClickHistoryItem[];
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: UserProfile;
  error?: string;
}
