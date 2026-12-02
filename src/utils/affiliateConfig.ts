export interface GlobalAffiliateConfig {
  amazonIndiaTag: string;
  amazonUsTag: string;
  amazonUkTag: string;
  amazonCaTag: string;
  amazonUaeTag: string;
  amazonDeTag: string;
  iherbCode: string;
  subId: string;
  autoGeoRoute: boolean;
}

export const DEFAULT_AFFILIATE_CONFIG: GlobalAffiliateConfig = {
  amazonIndiaTag: 'barhiselect02-21',
  amazonUsTag: 'barhiselect-20',
  amazonUkTag: 'barhiselectuk-21',
  amazonCaTag: 'barhiselectca-20',
  amazonUaeTag: 'barhiselectae-21',
  amazonDeTag: 'barhiselectde-21',
  iherbCode: 'BARHI99',
  subId: 'barhiselect_web',
  autoGeoRoute: true,
};

const STORAGE_KEY = 'barhiselect_global_affiliate_config_v1';

export function getGlobalAffiliateConfig(): GlobalAffiliateConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_AFFILIATE_CONFIG, ...JSON.parse(saved) };
    }
  } catch {}
  return DEFAULT_AFFILIATE_CONFIG;
}

export function saveGlobalAffiliateConfig(config: GlobalAffiliateConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {}
}

/**
 * Intelligently generates the optimal Amazon affiliate link based on buyer country/currency.
 * Ensures buyers from USA, India, UK, UAE, etc. are routed to their local Amazon store with the creator's respective tag!
 */
export function getGeoTargetedAmazonLink(
  asinOrUrl?: string | null,
  targetCurrency: string = 'USD'
): string {
  if (!asinOrUrl) return '#';

  const config = getGlobalAffiliateConfig();

  // If input is an ASIN (standard 10-char Amazon ID)
  const isAsin =
    asinOrUrl.length === 10 ||
    asinOrUrl.startsWith('B0') ||
    asinOrUrl.startsWith('B07');

  const asin = isAsin ? asinOrUrl.trim() : extractAsinFromUrl(asinOrUrl);

  if (asin) {
    switch (targetCurrency.toUpperCase()) {
      case 'INR':
        return `https://www.amazon.in/dp/${asin}?tag=${config.amazonIndiaTag}&linkCode=ll1`;
      case 'GBP':
        return `https://www.amazon.co.uk/dp/${asin}?tag=${config.amazonUkTag}&linkCode=ll1`;
      case 'EUR':
        return `https://www.amazon.de/dp/${asin}?tag=${config.amazonDeTag}&linkCode=ll1`;
      case 'AED':
        return `https://www.amazon.ae/dp/${asin}?tag=${config.amazonUaeTag}&linkCode=ll1`;
      case 'CAD':
        return `https://www.amazon.ca/dp/${asin}?tag=${config.amazonCaTag}&linkCode=ll1`;
      case 'USD':
      default:
        // If config says primary is Amazon India default, check domain
        if (config.autoGeoRoute) {
          return `https://www.amazon.com/dp/${asin}?tag=${config.amazonUsTag}&linkCode=ll1`;
        }
        return `https://www.amazon.in/dp/${asin}?tag=${config.amazonIndiaTag}&linkCode=ll1`;
    }
  }

  // If input is a URL, append or replace the appropriate country tag
  try {
    const parsed = new URL(asinOrUrl);
    if (parsed.hostname.includes('amazon.in')) {
      parsed.searchParams.set('tag', config.amazonIndiaTag);
    } else if (parsed.hostname.includes('amazon.co.uk')) {
      parsed.searchParams.set('tag', config.amazonUkTag);
    } else if (parsed.hostname.includes('amazon.ca')) {
      parsed.searchParams.set('tag', config.amazonCaTag);
    } else if (parsed.hostname.includes('amazon.ae')) {
      parsed.searchParams.set('tag', config.amazonUaeTag);
    } else if (parsed.hostname.includes('amazon.de')) {
      parsed.searchParams.set('tag', config.amazonDeTag);
    } else if (parsed.hostname.includes('amazon.')) {
      parsed.searchParams.set('tag', config.amazonUsTag);
    }
    return parsed.toString();
  } catch {
    return `https://www.amazon.in/dp/${asinOrUrl}?tag=${config.amazonIndiaTag}`;
  }
}

export function extractAsinFromUrl(url: string): string | null {
  try {
    const match = url.match(/(?:\/dp\/|\/gp\/product\/|\/asin\/)([A-Z0-9]{10})/i);
    if (match && match[1]) {
      return match[1].toUpperCase();
    }
  } catch {}
  return null;
}
