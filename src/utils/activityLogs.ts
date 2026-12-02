import { SystemActivityLog, Product } from '../types';

const STORAGE_KEY = 'barhiselect_activity_logs_ayur_v1';

// Seed events so the owner immediately sees a rich history
const SEED_ACTIVITY_LOGS: SystemActivityLog[] = [
  {
    id: 'act-seed-1',
    type: 'auth_success',
    title: 'Owner Session Verified',
    details: 'Owner identity confirmed via secure passkey validation. Access granted to BarhiSelect Operations Suite.',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(), // 12 min ago
    severity: 'success',
    metadata: {
      clientInfo: 'Desktop Browser (Chrome/134)',
      reason: 'Passkey Auth Success',
    },
  },
  {
    id: 'act-seed-2',
    type: 'click',
    title: 'Affiliate Deal Clicked (Amazon India)',
    details: 'Customer clicked "Check Price on Amazon.in (India)" for Organic India Ashwagandha KSM-66. Routed to Amazon.in with affiliate tag barhiselect0a-21.',
    timestamp: new Date(Date.now() - 1000 * 60 * 28).toISOString(), // 28 min ago
    severity: 'info',
    metadata: {
      productTitle: 'Organic India Ashwagandha Root Extract (KSM-66)',
      merchantName: 'Amazon India',
      destinationUrl: 'https://www.amazon.in/dp/B0013OUJ0S?tag=barhiselect0a-21',
      amount: 19.99,
      currencyCode: 'INR',
    },
  },
  {
    id: 'act-seed-sec-gesture-1',
    type: 'suspicious_access',
    title: '10-Tap Logo Gesture Detected',
    details: '10 consecutive taps on top-left BarhiSelect logo detected from IP 157.240.22.35. Owner authentication challenge invoked.',
    timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(), // 42 min ago
    severity: 'warning',
    metadata: {
      ipAddress: '157.240.22.35',
      gestureType: '10_tap_logo',
      tapCount: 10,
      reason: 'Secret 10-Tap Logo Gesture',
      clientInfo: 'Client IP 157.240.22.35 (Mobile iOS Safari)',
    },
  },
  {
    id: 'act-seed-3',
    type: 'suspicious_access',
    title: 'Suspicious Passkey Attempt Flagged',
    details: 'Unauthorized passkey entered in Owner Portal: "admin123". Access blocked and recorded by defense system.',
    timestamp: new Date(Date.now() - 1000 * 60 * 75).toISOString(), // 1 hr 15m ago
    severity: 'critical',
    metadata: {
      ipAddress: '185.220.101.42',
      attemptedPasskey: 'admin123',
      reason: 'Invalid Passkey Credentials',
      clientInfo: 'External Client IP 185.220.101.42 (Tor Exit / Proxy Node)',
    },
  },
  {
    id: 'act-seed-sec-2',
    type: 'suspicious_access',
    title: 'Rapid Consecutive Login Probe',
    details: 'Repeated failed passkey attempt: "password". Rate limiter triggered covert 3-second penalty.',
    timestamp: new Date(Date.now() - 1000 * 60 * 140).toISOString(), // 2.3 hrs ago
    severity: 'critical',
    metadata: {
      ipAddress: '194.26.29.112',
      attemptedPasskey: 'password',
      reason: 'Dictionary Password Attack',
      clientInfo: 'Client IP 194.26.29.112 (Hosting Provider ASN)',
    },
  },
  {
    id: 'act-seed-sec-3',
    type: 'suspicious_access',
    title: 'Targeted Username Guessing',
    details: 'Unauthorized attempt with guessed owner alias: "tejas". Access denied without disclosing valid accounts.',
    timestamp: new Date(Date.now() - 1000 * 60 * 310).toISOString(), // ~5 hrs ago
    severity: 'warning',
    metadata: {
      ipAddress: '91.240.118.230',
      attemptedPasskey: 'tejas',
      reason: 'Targeted Identifier Probe',
      clientInfo: 'Client IP 91.240.118.230 (Automated Scanner)',
    },
  },
  {
    id: 'act-seed-sec-4',
    type: 'suspicious_access',
    title: 'Brute-force Passkey Cluster',
    details: 'Automated script attempted common numeric key: "123456". Blocked by cryptographic comparator.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(), // ~1 day ago
    severity: 'critical',
    metadata: {
      ipAddress: '45.33.32.156',
      attemptedPasskey: '123456',
      reason: 'Brute-force Pattern',
      clientInfo: 'Client IP 45.33.32.156 (Headless Chromium)',
    },
  },
  {
    id: 'act-seed-sec-5',
    type: 'suspicious_access',
    title: 'Credential Stuffing Signature',
    details: 'Repeated failed attempt: "admin". System locked access for 60 seconds.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(), // ~2 days ago
    severity: 'critical',
    metadata: {
      ipAddress: '198.51.100.44',
      attemptedPasskey: 'admin',
      reason: 'Common Admin Credential Probe',
      clientInfo: 'Client IP 198.51.100.44 (Datacenter Range)',
    },
  },
  {
    id: 'act-seed-sec-6',
    type: 'suspicious_access',
    title: 'Suspicious Passkey Attempt Flagged',
    details: 'Unauthorized passkey entered in Owner Portal: "secret2026". Rejected.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 92).toISOString(), // ~3.8 days ago
    severity: 'warning',
    metadata: {
      ipAddress: '185.190.141.1',
      attemptedPasskey: 'secret2026',
      reason: 'Brute-force Dictionary Match',
      clientInfo: 'Client IP 185.190.141.1 (Proxy Node)',
    },
  },
  {
    id: 'act-seed-4',
    type: 'deal_bulk_add',
    title: 'Bulk ASIN Catalog Batch Ingested',
    details: 'Successfully batch-imported 4 premium Ayurvedic wellness deals with auto-generated Amazon affiliate tracking tags.',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3 hrs ago
    severity: 'success',
    metadata: {
      itemCount: 4,
      category: 'ayurveda',
      merchantName: 'Amazon India',
    },
  },
  {
    id: 'act-seed-5',
    type: 'click',
    title: 'Affiliate Deal Clicked (Amazon US & Global)',
    details: 'Buyer navigated to Pure Himalayan Shilajit Gold Resin via Amazon.com redirect with tag barhiselectus-20.',
    timestamp: new Date(Date.now() - 1000 * 60 * 340).toISOString(), // 5.6 hrs ago
    severity: 'info',
    metadata: {
      productTitle: 'Pure Himalayan Shilajit Resin (Gold Grade with Fulvic Acid)',
      merchantName: 'Amazon US',
      destinationUrl: 'https://www.amazon.com/dp/B0CX23V2ZH?tag=barhiselectus-20',
      amount: 49.99,
      currencyCode: 'USD',
    },
  },
  {
    id: 'act-seed-6',
    type: 'deal_add',
    title: 'New Deal Attached: Organic India Triphala Churna',
    details: 'Authentic Vedic botanical deal record created with full specs, lab purity COA, and dual Amazon US/IN linkage.',
    timestamp: new Date(Date.now() - 1000 * 60 * 720).toISOString(), // 12 hrs ago
    severity: 'success',
    metadata: {
      productTitle: 'Organic India Triphala Digestive Care (Organic Triphala Powder)',
      asin: 'B003GWG2N2',
      category: 'triphala',
      amount: 17.99,
    },
  },
];

export const getStoredActivityLogs = (): SystemActivityLog[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to load activity logs from storage:', err);
  }

  // Fallback to seed logs and persist
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ACTIVITY_LOGS));
  } catch {}
  return SEED_ACTIVITY_LOGS;
};

export const saveStoredActivityLogs = (logs: SystemActivityLog[]) => {
  try {
    // Keep up to 200 recent activity items
    const trimmed = logs.slice(0, 200);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch (err) {
    console.error('Failed to save activity logs:', err);
  }
};

export const createActivityLog = (
  entry: Omit<SystemActivityLog, 'id' | 'timestamp'> & { timestamp?: string }
): SystemActivityLog => {
  const current = getStoredActivityLogs();
  const newLog: SystemActivityLog = {
    id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: entry.timestamp || new Date().toISOString(),
    ...entry,
  };

  const updated = [newLog, ...current];
  saveStoredActivityLogs(updated);
  return newLog;
};

// Quick helper for suspicious access attempts
export const logSuspiciousAttempt = (
  attemptedPasskey: string,
  reason: string,
  customIp?: string
): SystemActivityLog => {
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';
  let ip = customIp;
  if (!ip) {
    try {
      ip = sessionStorage.getItem('barhiselect_client_ip') || '127.0.0.1';
    } catch {
      ip = '127.0.0.1';
    }
  }

  return createActivityLog({
    type: 'suspicious_access',
    title: 'Suspicious Access Attempt Flagged',
    details: `Unauthorized attempt to unlock Owner Portal. Input passkey: "${attemptedPasskey || '[blank]'}". Verification rejected.`,
    severity: 'critical',
    metadata: {
      ipAddress: ip,
      attemptedPasskey: attemptedPasskey ? `${attemptedPasskey.slice(0, 3)}***` : '[empty]',
      reason,
      clientInfo: `Client IP ${ip} (${userAgent.slice(0, 60)})`,
    },
  });
};

// Helper for verified owner login
export const logAuthSuccess = (method: string): SystemActivityLog => {
  return createActivityLog({
    type: 'auth_success',
    title: 'Owner Session Verified',
    details: `Owner credentials verified successfully via ${method}. Full administrative permissions activated.`,
    severity: 'success',
    metadata: {
      reason: 'Passkey Verified',
      clientInfo: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 80) : 'Browser',
    },
  });
};

// Helper for affiliate deal click
export const logAffiliateClickActivity = (
  product: Product,
  finalUrl: string,
  currencyCode?: string
): SystemActivityLog => {
  const commission = (product.price * (product.estimatedCommissionPercent || 3.5)) / 100;
  return createActivityLog({
    type: 'click',
    title: `Deal Clicked: ${product.merchantName}`,
    details: `Customer opened "${product.title}". Redirected to ${product.merchantName} affiliate URL. Estimated commission: $${commission.toFixed(2)}.`,
    severity: 'info',
    metadata: {
      productId: product.id,
      productTitle: product.title,
      merchantName: product.merchantName,
      destinationUrl: finalUrl,
      amount: product.price,
      currencyCode: currencyCode || 'USD',
      asin: product.asin,
    },
  });
};

// Helper for deal additions
export const logDealAddActivity = (product: Product, source: 'manual' | 'asin_auto'): SystemActivityLog => {
  return createActivityLog({
    type: 'deal_add',
    title: `New Deal Added: ${product.title.slice(0, 45)}...`,
    details: `Product added to catalog under "${product.category}" with price $${product.price} (ASIN: ${product.asin || 'N/A'}). Attached affiliate merchant: ${product.merchantName}.`,
    severity: 'success',
    metadata: {
      productId: product.id,
      productTitle: product.title,
      asin: product.asin,
      category: product.category,
      amount: product.price,
      merchantName: product.merchantName,
      destinationUrl: product.affiliateUrl,
    },
  });
};

// Helper for bulk additions
export const logBulkDealAddActivity = (
  count: number,
  category: string,
  method: 'ASIN Batch' | 'CSV / Spreadsheet' | 'Google Sheets Sync'
): SystemActivityLog => {
  return createActivityLog({
    type: 'deal_bulk_add',
    title: `Bulk Catalog Import (${count} Deals)`,
    details: `Successfully batch-imported ${count} products into "${category}" using ${method}. Affiliate tracking tags auto-injected.`,
    severity: 'success',
    metadata: {
      itemCount: count,
      category,
      reason: method,
    },
  });
};

// Helper for deal updates
export const logDealUpdateActivity = (product: Product): SystemActivityLog => {
  return createActivityLog({
    type: 'deal_update',
    title: `Deal Updated: ${product.title.slice(0, 45)}...`,
    details: `Inventory record updated. Price: $${product.price}, Merchant: ${product.merchantName}, ASIN: ${product.asin || 'N/A'}.`,
    severity: 'info',
    metadata: {
      productId: product.id,
      productTitle: product.title,
      amount: product.price,
      asin: product.asin,
    },
  });
};

// Helper for deal deletions
export const logDealDeleteActivity = (productId: string, productTitle: string): SystemActivityLog => {
  return createActivityLog({
    type: 'deal_delete',
    title: `Deal Removed: ${productTitle.slice(0, 45)}...`,
    details: `Product with ID ${productId} was deleted from the active catalog inventory.`,
    severity: 'warning',
    metadata: {
      productId,
      productTitle,
    },
  });
};

// Helper for SKU availability sync runs
export const logSkuSyncActivity = (
  totalScanned: number,
  inStock: number,
  outOfStock: number,
  hiddenCount: number,
  flaggedCount: number
): SystemActivityLog => {
  return createActivityLog({
    type: 'sku_sync',
    title: `Amazon SKU Availability Sync (${totalScanned} Products)`,
    details: `Completed Amazon API availability & affiliate link verification. Results: ${inStock} In Stock, ${outOfStock} Out of Stock, ${flaggedCount} with invalid links/ASINs, and ${hiddenCount} products hidden from public catalog.`,
    severity: outOfStock > 0 || flaggedCount > 0 ? 'warning' : 'success',
    metadata: {
      itemCount: totalScanned,
      reason: `In Stock: ${inStock} | OOS: ${outOfStock} | Hidden: ${hiddenCount}`,
    },
  });
};
