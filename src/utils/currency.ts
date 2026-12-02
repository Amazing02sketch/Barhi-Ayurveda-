import { CurrencyCode, CurrencyConfig, GlobalRegion, GlobalRegionInfo } from '../types';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    rate: 1.0,
    flag: '🇺🇸',
    fractionDigits: 2,
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    rate: 83.65,
    flag: '🇮🇳',
    fractionDigits: 0,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    rate: 0.92,
    flag: '🇪🇺',
    fractionDigits: 2,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    rate: 0.78,
    flag: '🇬🇧',
    fractionDigits: 2,
  },
  AED: {
    code: 'AED',
    symbol: 'AED ',
    name: 'UAE Dirham',
    rate: 3.67,
    flag: '🇦🇪',
    fractionDigits: 2,
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    name: 'Japanese Yen',
    rate: 152.5,
    flag: '🇯🇵',
    fractionDigits: 0,
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    name: 'Canadian Dollar',
    rate: 1.36,
    flag: '🇨🇦',
    fractionDigits: 2,
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    name: 'Australian Dollar',
    rate: 1.51,
    flag: '🇦🇺',
    fractionDigits: 2,
  },
  SGD: {
    code: 'SGD',
    symbol: 'S$',
    name: 'Singapore Dollar',
    rate: 1.33,
    flag: '🇸🇬',
    fractionDigits: 2,
  },
};

export const GLOBAL_REGIONS: GlobalRegionInfo[] = [
  { id: 'all', name: 'Worldwide / All', flag: '🌐', currency: 'USD' },
  { id: 'in', name: 'India (Direct / Express)', flag: '🇮🇳', currency: 'INR' },
  { id: 'na', name: 'North America (US / CA)', flag: '🇺🇸', currency: 'USD' },
  { id: 'eu', name: 'European Union', flag: '🇪🇺', currency: 'EUR' },
  { id: 'uk', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP' },
  { id: 'me', name: 'Middle East (UAE / Gulf)', flag: '🇦🇪', currency: 'AED' },
  { id: 'apac', name: 'Asia-Pacific (JP / SG / AU)', flag: '🌏', currency: 'SGD' },
];

/**
 * Converts a base USD price to the target currency
 */
export function convertPrice(amountInUSD: number, targetCurrency: CurrencyCode | string = 'USD'): number {
  const config = CURRENCIES[targetCurrency as CurrencyCode] || CURRENCIES.USD;
  const converted = amountInUSD * config.rate;
  if (config.fractionDigits === 0) {
    return Math.round(converted);
  }
  return Math.round(converted * 100) / 100;
}

/**
 * Formats a base USD price into a localized string for the target currency
 */
export function formatCurrencyPrice(amountInUSD: number, targetCurrency: CurrencyCode | string = 'USD'): string {
  const config = CURRENCIES[targetCurrency as CurrencyCode] || CURRENCIES.USD;
  const converted = convertPrice(amountInUSD, targetCurrency);

  const formattedNumber = converted.toLocaleString(
    targetCurrency === 'INR' ? 'en-IN' : 'en-US',
    {
      minimumFractionDigits: config.fractionDigits,
      maximumFractionDigits: config.fractionDigits,
    }
  );

  return `${config.symbol}${formattedNumber}`;
}

/**
 * Maps ISO 2-letter country code to our supported CurrencyCode
 */
export function mapCountryToCurrency(countryCode?: string): CurrencyCode | null {
  if (!countryCode) return null;
  const code = countryCode.toUpperCase().trim();

  // India
  if (code === 'IN') return 'INR';

  // United Kingdom
  if (['GB', 'UK', 'IM', 'JE', 'GG'].includes(code)) return 'GBP';

  // Eurozone countries
  if ([
    'DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'AT', 'IE', 'FI', 'PT', 'GR',
    'EE', 'LV', 'LT', 'SK', 'SI', 'LU', 'CY', 'MT', 'MC', 'SM', 'VA',
    'AD', 'ME', 'XK'
  ].includes(code)) {
    return 'EUR';
  }

  // UAE and Gulf regions
  if (['AE', 'SA', 'QA', 'KW', 'BH', 'OM'].includes(code)) return 'AED';

  // Japan
  if (code === 'JP') return 'JPY';

  // Canada
  if (code === 'CA') return 'CAD';

  // Australia & New Zealand
  if (['AU', 'NZ'].includes(code)) return 'AUD';

  // Singapore & SE Asia
  if (['SG', 'MY'].includes(code)) return 'SGD';

  // United States & Default
  if (code === 'US') return 'USD';

  return null;
}

/**
 * Synchronous browser detection using Intl.DateTimeFormat timezone and navigator.languages
 */
export function detectCurrencyFromBrowser(): {
  currency: CurrencyCode;
  method: 'timezone' | 'locale' | 'default';
  detail: string;
} {
  // 1. Timezone Check (highest reliability for user physical location)
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      if (tz.includes('Kolkata') || tz.includes('Calcutta') || tz.startsWith('Asia/Colombo')) {
        return { currency: 'INR', method: 'timezone', detail: `Timezone: ${tz}` };
      }
      if (tz.includes('London') || tz.includes('Belfast')) {
        return { currency: 'GBP', method: 'timezone', detail: `Timezone: ${tz}` };
      }
      if (tz.includes('Dubai') || tz.includes('Abu_Dhabi') || tz.includes('Muscat')) {
        return { currency: 'AED', method: 'timezone', detail: `Timezone: ${tz}` };
      }
      if (tz.includes('Tokyo')) {
        return { currency: 'JPY', method: 'timezone', detail: `Timezone: ${tz}` };
      }
      if (
        tz.includes('Toronto') ||
        tz.includes('Vancouver') ||
        tz.includes('Montreal') ||
        tz.includes('Edmonton') ||
        tz.includes('Winnipeg') ||
        tz.includes('Halifax')
      ) {
        return { currency: 'CAD', method: 'timezone', detail: `Timezone: ${tz}` };
      }
      if (tz.startsWith('Australia/') || tz.includes('Sydney') || tz.includes('Melbourne')) {
        return { currency: 'AUD', method: 'timezone', detail: `Timezone: ${tz}` };
      }
      if (tz.includes('Singapore') || tz.includes('Kuala_Lumpur')) {
        return { currency: 'SGD', method: 'timezone', detail: `Timezone: ${tz}` };
      }
      if (
        tz.startsWith('Europe/') &&
        !tz.includes('London') &&
        !tz.includes('Dublin') &&
        !tz.includes('Kyiv') &&
        !tz.includes('Moscow')
      ) {
        return { currency: 'EUR', method: 'timezone', detail: `Timezone: ${tz}` };
      }
    }
  } catch {}

  // 2. Browser Locale Check
  try {
    const languages = [
      ...(navigator.languages || []),
      navigator.language || '',
    ].filter(Boolean);

    for (const lang of languages) {
      const match = lang.match(/[-_]([A-Za-z]{2})$/);
      if (match && match[1]) {
        const country = match[1].toUpperCase();
        const mapped = mapCountryToCurrency(country);
        if (mapped) {
          return { currency: mapped, method: 'locale', detail: `Locale: ${lang}` };
        }
      }
    }
  } catch {}

  return { currency: 'USD', method: 'default', detail: 'Default fallback (USD)' };
}

/**
 * Asynchronous IP Geolocation Detection with short timeout and fallback
 */
export async function detectCurrencyFromIp(timeoutMs = 2800): Promise<{
  currency: CurrencyCode;
  countryCode: string;
  countryName: string;
  ip?: string;
} | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Primary Provider: api.country.is (ultra lightweight & fast CORS)
    const res = await fetch('https://api.country.is/', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data && data.country) {
        const mappedCurrency = mapCountryToCurrency(data.country);
        if (mappedCurrency) {
          return {
            currency: mappedCurrency,
            countryCode: data.country,
            countryName: data.country,
            ip: data.ip,
          };
        }
      }
    }
  } catch {
    // Fallback attempt: ipwho.is
    try {
      const fallbackRes = await fetch('https://ipwho.is/', {
        signal: controller.signal,
      });
      if (fallbackRes.ok) {
        const data = await fallbackRes.json();
        if (data && data.success && data.country_code) {
          const mappedCurrency = mapCountryToCurrency(data.country_code);
          if (mappedCurrency) {
            return {
              currency: mappedCurrency,
              countryCode: data.country_code,
              countryName: data.country || data.country_code,
              ip: data.ip,
            };
          }
        }
      }
    } catch {}
  } finally {
    clearTimeout(timer);
  }

  return null;
}

/**
 * Determines initial currency on page load, respecting manual override if previously set
 */
export function getInitialCurrencyState(): {
  currency: CurrencyCode;
  isAutoDetected: boolean;
  detectionSource: string;
} {
  try {
    const isManualOverride = localStorage.getItem('barhiselect_currency_manual_override') === 'true';
    const savedCurrency = localStorage.getItem('barhiselect_currency_v1');

    // If user explicitly chose a currency before, honor the manual override
    if (isManualOverride && savedCurrency && CURRENCIES[savedCurrency as CurrencyCode]) {
      return {
        currency: savedCurrency as CurrencyCode,
        isAutoDetected: false,
        detectionSource: 'User Manual Selection',
      };
    }
  } catch {}

  // Global visitor default: USD ($)
  return {
    currency: 'USD',
    isAutoDetected: false,
    detectionSource: 'Global Default (USD)',
  };
}

/**
 * Saves a manual currency override choice to localStorage
 */
export function saveManualCurrencyOverride(newCurrency: CurrencyCode): void {
  try {
    localStorage.setItem('barhiselect_currency_manual_override', 'true');
    localStorage.setItem('barhiselect_currency_v1', newCurrency);
  } catch {}
}

/**
 * Clears manual override so currency will be auto-detected again
 */
export function clearManualCurrencyOverride(): void {
  try {
    localStorage.removeItem('barhiselect_currency_manual_override');
  } catch {}
}

/**
 * Checks whether user has manually locked a currency override
 */
export function isManualCurrencyOverrideActive(): boolean {
  try {
    return localStorage.getItem('barhiselect_currency_manual_override') === 'true';
  } catch {
    return false;
  }
}
