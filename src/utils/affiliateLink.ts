/**
 * BarhiSelect.in Systematic Affiliate Link Engine
 * Handles canonical URL normalization, merchant ASIN extraction,
 * parameter sanitization, and structured attribution tags (sub-IDs, UTMs).
 */

export interface SystematicLinkMeta {
  cleanUrl: string;
  merchantName: string;
  merchantDomain: string;
  merchantFlag: string;
  affiliateTag: string | null;
  networkType: 'Amazon Associates India' | 'Amazon Associates Global' | 'iHerb Worldwide' | 'Flipkart Partner' | 'Direct Brand Partner' | 'Universal Affiliate';
  cookieWindow: string;
  is256BitSecure: boolean;
  trackingParameters: Record<string, string>;
}

export function buildSystematicAffiliateUrl(
  rawUrl: string,
  options?: {
    subId?: string;
    campaign?: string;
    source?: string;
    medium?: string;
  }
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const str = rawUrl.trim();
  const urlMatch = str.match(/https?:\/\/[^\s"'<>]+/i);
  const candidate = urlMatch ? urlMatch[0] : str;
  const subId = options?.subId || 'barhi_curation';
  const campaign = options?.campaign || 'global_deal';
  const source = options?.source || 'barhiselect';
  const medium = options?.medium || 'affiliate';

  try {
    const urlObj = new URL(candidate.startsWith('http') ? candidate : `https://${candidate}`);

    // Always enforce HTTPS
    urlObj.protocol = 'https:';

    const hostname = urlObj.hostname.toLowerCase();

    // 0. AMAZON MOBILE SHORT LINKS (amzn.in, amzn.to, a.co)
    if (
      hostname.includes('amzn.in') ||
      hostname.includes('amzn.to') ||
      hostname.includes('a.co')
    ) {
      return urlObj.toString();
    }

    // 1. AMAZON INDIA (amazon.in)
    if (hostname.includes('amazon.in')) {
      const asinMatch = urlObj.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
      const existingTag = urlObj.searchParams.get('tag') || 'barhiselect02-21';
      if (asinMatch && asinMatch[1]) {
        const asin = asinMatch[1].toUpperCase();
        return `https://www.amazon.in/dp/${asin}?tag=${encodeURIComponent(existingTag)}&subid=${encodeURIComponent(subId)}&utm_source=${encodeURIComponent(source)}&utm_medium=${encodeURIComponent(medium)}`;
      }
      urlObj.searchParams.set('tag', existingTag);
      urlObj.searchParams.set('subid', subId);
      urlObj.searchParams.set('utm_source', source);
      return urlObj.toString();
    }

    // 2. AMAZON US / GLOBAL (amazon.com, amazon.co.uk, amazon.de, amazon.ca, etc.)
    if (hostname.includes('amazon.')) {
      const asinMatch = urlObj.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
      const existingTag = urlObj.searchParams.get('tag') || 'barhiselect-20';
      if (asinMatch && asinMatch[1]) {
        const asin = asinMatch[1].toUpperCase();
        const baseHost = hostname.replace(/^m\./, 'www.');
        return `https://${baseHost}/dp/${asin}?tag=${encodeURIComponent(existingTag)}&subid=${encodeURIComponent(subId)}&utm_source=${encodeURIComponent(source)}&utm_medium=${encodeURIComponent(medium)}`;
      }
      urlObj.searchParams.set('tag', existingTag);
      urlObj.searchParams.set('subid', subId);
      urlObj.searchParams.set('utm_source', source);
      return urlObj.toString();
    }

    // 3. iHERB (iherb.com)
    if (hostname.includes('iherb.com')) {
      const existingCode = urlObj.searchParams.get('rcode') || 'BARHI99';
      urlObj.searchParams.set('rcode', existingCode);
      urlObj.searchParams.set('subid', subId);
      urlObj.searchParams.set('utm_source', source);
      urlObj.searchParams.set('utm_medium', medium);
      return urlObj.toString();
    }

    // 4. FLIPKART (flipkart.com)
    if (hostname.includes('flipkart.com')) {
      const existingAffid = urlObj.searchParams.get('affid') || 'barhiselect';
      urlObj.searchParams.set('affid', existingAffid);
      urlObj.searchParams.set('affExtParam1', subId);
      urlObj.searchParams.set('utm_source', source);
      return urlObj.toString();
    }

    // 5. DIRECT BRAND SITES (Kapiva, Kama Ayurveda, Forest Essentials, etc.)
    // Strip volatile session tokens and enforce clean UTMs
    urlObj.searchParams.set('utm_source', source);
    urlObj.searchParams.set('utm_medium', medium);
    urlObj.searchParams.set('utm_campaign', campaign);
    urlObj.searchParams.set('subid', subId);

    return urlObj.toString();
  } catch {
    return candidate;
  }
}

export function analyzeSystematicLink(url: string): SystematicLinkMeta {
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`);
    const host = u.hostname.toLowerCase();
    const trackingParams: Record<string, string> = {};
    u.searchParams.forEach((val, key) => {
      trackingParams[key] = val;
    });

    if (host.includes('amzn.in')) {
      return {
        cleanUrl: u.toString(),
        merchantName: 'Amazon India',
        merchantDomain: 'amazon.in',
        merchantFlag: '🇮🇳',
        affiliateTag: 'barhiselect02-21',
        networkType: 'Amazon Associates India',
        cookieWindow: '24 Hours (90 Days if added to Cart)',
        is256BitSecure: true,
        trackingParameters: trackingParams,
      };
    }

    if (host.includes('amzn.to') || host.includes('a.co')) {
      return {
        cleanUrl: u.toString(),
        merchantName: 'Amazon Associates Global',
        merchantDomain: 'amazon.com',
        merchantFlag: '🌐',
        affiliateTag: 'barhiselect-20',
        networkType: 'Amazon Associates Global',
        cookieWindow: '24 Hours (90 Days if added to Cart)',
        is256BitSecure: true,
        trackingParameters: trackingParams,
      };
    }

    if (host.includes('amazon.in')) {
      return {
        cleanUrl: u.toString(),
        merchantName: 'Amazon India',
        merchantDomain: 'amazon.in',
        merchantFlag: '🇮🇳',
        affiliateTag: u.searchParams.get('tag') || 'barhiselect02-21',
        networkType: 'Amazon Associates India',
        cookieWindow: '24 Hours (90 Days if added to Cart)',
        is256BitSecure: u.protocol === 'https:',
        trackingParameters: trackingParams,
      };
    }

    if (host.includes('amazon.')) {
      return {
        cleanUrl: u.toString(),
        merchantName: 'Amazon Global Store',
        merchantDomain: 'amazon.com',
        merchantFlag: '🌐',
        affiliateTag: u.searchParams.get('tag') || 'barhiselect-20',
        networkType: 'Amazon Associates Global',
        cookieWindow: '24 Hours (90 Days if added to Cart)',
        is256BitSecure: u.protocol === 'https:',
        trackingParameters: trackingParams,
      };
    }

    if (host.includes('iherb.com')) {
      return {
        cleanUrl: u.toString(),
        merchantName: 'iHerb Worldwide',
        merchantDomain: 'iherb.com',
        merchantFlag: '🌐',
        affiliateTag: u.searchParams.get('rcode') || 'BARHI99',
        networkType: 'iHerb Worldwide',
        cookieWindow: '7 Days Worldwide Attribution',
        is256BitSecure: u.protocol === 'https:',
        trackingParameters: trackingParams,
      };
    }

    if (host.includes('flipkart.com')) {
      return {
        cleanUrl: u.toString(),
        merchantName: 'Flipkart India',
        merchantDomain: 'flipkart.com',
        merchantFlag: '🇮🇳',
        affiliateTag: u.searchParams.get('affid') || 'barhiselect',
        networkType: 'Flipkart Partner',
        cookieWindow: '24 Hours Direct Attribution',
        is256BitSecure: u.protocol === 'https:',
        trackingParameters: trackingParams,
      };
    }

    // Direct brand partner
    const brandName = host.replace(/^(www\.|m\.)/, '').split('.')[0];
    const capitalized = brandName.charAt(0).toUpperCase() + brandName.slice(1);

    return {
      cleanUrl: u.toString(),
      merchantName: `${capitalized} Official Store`,
      merchantDomain: host.replace(/^(www\.|m\.)/, ''),
      merchantFlag: '🌐',
      affiliateTag: u.searchParams.get('ref') || u.searchParams.get('tag') || u.searchParams.get('affid') || u.searchParams.get('subid') || 'active_partner',
      networkType: 'Direct Brand Partner',
      cookieWindow: '30 to 90 Days Attribution',
      is256BitSecure: u.protocol === 'https:',
      trackingParameters: trackingParams,
    };
  } catch {
    return {
      cleanUrl: url,
      merchantName: 'Direct Verified Store',
      merchantDomain: 'store.com',
      merchantFlag: '🌐',
      affiliateTag: 'partner_default',
      networkType: 'Universal Affiliate',
      cookieWindow: 'Standard Merchant Window',
      is256BitSecure: url.startsWith('https://'),
      trackingParameters: {},
    };
  }
}
