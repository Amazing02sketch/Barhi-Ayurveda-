export const AFFILIATE_TAG = 'barhiselect02-21';

export const COUNTRY_TAGS: Record<string, { domain: string; tag: string }> = {
  INR: { domain: 'amazon.in', tag: 'barhiselect02-21' },
  USD: { domain: 'amazon.com', tag: 'barhiselect-20' },
  GBP: { domain: 'amazon.co.uk', tag: 'barhiselectuk-21' },
  EUR: { domain: 'amazon.de', tag: 'barhiselectde-21' },
  AED: { domain: 'amazon.ae', tag: 'barhiselectae-21' },
  CAD: { domain: 'amazon.ca', tag: 'barhiselectca-20' },
};

export function getAmazonLink(asinOrUrl?: string | null, currency: string = 'INR'): string {
  if (!asinOrUrl) return '#';
  const target = COUNTRY_TAGS[currency.toUpperCase()] || COUNTRY_TAGS.INR;

  if (asinOrUrl.startsWith('B0') || asinOrUrl.startsWith('B07') || asinOrUrl.length === 10) {
    return `https://www.${target.domain}/dp/${asinOrUrl}?tag=${target.tag}&linkCode=ll1`;
  }

  try {
    const url = new URL(asinOrUrl);
    if (url.hostname.includes('amazon.in')) {
      url.searchParams.set('tag', COUNTRY_TAGS.INR.tag);
    } else if (url.hostname.includes('amazon.co.uk')) {
      url.searchParams.set('tag', COUNTRY_TAGS.GBP.tag);
    } else if (url.hostname.includes('amazon.ca')) {
      url.searchParams.set('tag', COUNTRY_TAGS.CAD.tag);
    } else if (url.hostname.includes('amazon.ae')) {
      url.searchParams.set('tag', COUNTRY_TAGS.AED.tag);
    } else if (url.hostname.includes('amazon.de')) {
      url.searchParams.set('tag', COUNTRY_TAGS.EUR.tag);
    } else if (url.hostname.includes('amazon.')) {
      url.searchParams.set('tag', target.tag);
    }
    return url.toString();
  } catch {
    return `https://www.${target.domain}/dp/${asinOrUrl}?tag=${target.tag}&linkCode=ll1`;
  }
}
