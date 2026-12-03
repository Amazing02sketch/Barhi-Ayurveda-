export const AMAZON_USA_TAG = 'barhiselectus-20';
export const AMAZON_INDIA_TAG = 'barhiselect0a-21';

export const AFFILIATE_TAG = AMAZON_INDIA_TAG;

export const COUNTRY_TAGS = {
  INR: { domain: 'amazon.in', tag: AMAZON_INDIA_TAG },
  USD: { domain: 'amazon.com', tag: AMAZON_USA_TAG },
  GBP: { domain: 'amazon.co.uk', tag: AMAZON_USA_TAG },
  EUR: { domain: 'amazon.de', tag: AMAZON_USA_TAG },
  AED: { domain: 'amazon.ae', tag: AMAZON_USA_TAG },
  CAD: { domain: 'amazon.ca', tag: AMAZON_USA_TAG },
  AUD: { domain: 'amazon.com.au', tag: AMAZON_USA_TAG },
};

function extractAsin(asinOrUrl) {
  if (!asinOrUrl) return '';
  const str = String(asinOrUrl).trim();
  const directMatch = str.match(/(?:dp\/|gp\/product\/|asin\/)?([B0-9][A-Z0-9]{9})/i);
  if (directMatch && directMatch[1]) {
    return directMatch[1].toUpperCase();
  }
  return '';
}

export function getAmazonUsLink(asinOrUrl) {
  if (!asinOrUrl) return 'https://www.amazon.com/?tag=barhiselectus-20';
  const asin = extractAsin(asinOrUrl);
  if (asin) {
    return `https://www.amazon.com/dp/${asin}?tag=${AMAZON_USA_TAG}&linkCode=ll1`;
  }
  try {
    const url = new URL(asinOrUrl);
    url.hostname = 'www.amazon.com';
    url.searchParams.set('tag', AMAZON_USA_TAG);
    return url.toString();
  } catch {
    return `https://www.amazon.com/dp/${asinOrUrl}?tag=${AMAZON_USA_TAG}&linkCode=ll1`;
  }
}

export function getAmazonInLink(asinOrUrl) {
  if (!asinOrUrl) return 'https://www.amazon.in/?tag=barhiselect0a-21';
  const asin = extractAsin(asinOrUrl);
  if (asin) {
    return `https://www.amazon.in/dp/${asin}?tag=${AMAZON_INDIA_TAG}&linkCode=ll1`;
  }
  try {
    const url = new URL(asinOrUrl);
    url.hostname = 'www.amazon.in';
    url.searchParams.set('tag', AMAZON_INDIA_TAG);
    return url.toString();
  } catch {
    return `https://www.amazon.in/dp/${asinOrUrl}?tag=${AMAZON_INDIA_TAG}&linkCode=ll1`;
  }
}

export function getAmazonLink(asinOrUrl, currency = 'USD') {
  if (!asinOrUrl) return '#';
  const curr = (currency || 'USD').toUpperCase();
  if (curr === 'INR') {
    return getAmazonInLink(asinOrUrl);
  }
  return getAmazonUsLink(asinOrUrl);
}

export function getIherbLink(queryOrHerb = '') {
  const cleaned = String(queryOrHerb || '').trim();
  if (!cleaned) return 'https://www.iherb.com/c/ayurvedic-herbs';
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  return `https://www.iherb.com/search?kw=${encodeURIComponent(cleaned)}`;
}
