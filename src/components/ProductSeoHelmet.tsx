import React, { useEffect } from 'react';
import { Product, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';

interface ProductSeoHelmetProps {
  product: Product | null;
  currency?: CurrencyCode;
}

/**
 * ProductSeoHelmet dynamically injects and updates document metadata,
 * Open Graph social sharing tags, Twitter cards, and Schema.org Product JSON-LD
 * for individual product detail views.
 */
export const ProductSeoHelmet: React.FC<ProductSeoHelmetProps> = ({
  product,
  currency = 'USD',
}) => {
  useEffect(() => {
    if (!product) return;

    // Cache original metadata to restore on unmount
    const originalTitle = document.title;
    const originalTags: { selector: string; attribute: string; value: string | null }[] = [];

    // Helper to safely update or create meta tags
    const setMetaTag = (attrName: 'property' | 'name', attrVal: string, content: string) => {
      let element = document.querySelector(`meta[${attrName}="${attrVal}"]`) as HTMLMetaElement | null;
      if (element) {
        originalTags.push({
          selector: `meta[${attrName}="${attrVal}"]`,
          attribute: 'content',
          value: element.getAttribute('content'),
        });
        element.setAttribute('content', content);
      } else {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrVal);
        element.setAttribute('content', content);
        document.head.appendChild(element);
        originalTags.push({
          selector: `meta[${attrName}="${attrVal}"]`,
          attribute: '__created__',
          value: null,
        });
      }
    };

    const formattedPrice = formatCurrencyPrice(product.price, currency);
    const savingsPercent = Math.round(
      ((product.originalPrice - product.price) / product.originalPrice) * 100
    );
    const pageTitle = `${product.title} (${formattedPrice}) | BarhiSelect.in`;
    const canonicalUrl = `${window.location.origin}${window.location.pathname}?product=${product.id}`;
    const description = `${product.tagline || product.title} · Verified Deal at ${product.merchantName}. Save ${savingsPercent}% (${formattedPrice}). International price tracking, authentic ratings, and direct merchant links.`;

    // 1. Update Document Title
    document.title = pageTitle;

    // 2. Standard Meta Description
    setMetaTag('name', 'description', description);

    // 3. Open Graph Tags
    setMetaTag('property', 'og:type', 'product');
    setMetaTag('property', 'og:title', `${product.title} - ${formattedPrice}`);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:image', product.imageUrl);
    setMetaTag('property', 'og:image:secure_url', product.imageUrl);
    setMetaTag('property', 'og:image:alt', product.title);
    setMetaTag('property', 'og:image:width', '1200');
    setMetaTag('property', 'og:image:height', '630');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:site_name', 'BarhiSelect.in');

    // 4. Product-Specific Open Graph Tags
    setMetaTag('property', 'product:price:amount', String(product.price));
    setMetaTag('property', 'product:price:currency', currency);
    setMetaTag('property', 'product:availability', 'in stock');
    setMetaTag('property', 'product:brand', product.merchantName);
    setMetaTag('property', 'product:condition', 'new');

    // 5. Twitter / X Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:site', '@BarhiSelect');
    setMetaTag('name', 'twitter:title', `${product.title} · ${formattedPrice}`);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', product.imageUrl);
    setMetaTag('name', 'twitter:image:alt', product.title);
    setMetaTag('name', 'twitter:label1', 'Price');
    setMetaTag('name', 'twitter:data1', formattedPrice);
    setMetaTag('name', 'twitter:label2', 'Merchant');
    setMetaTag('name', 'twitter:data2', product.merchantName);

    // 6. Schema.org Product Structured Data (JSON-LD)
    let jsonLdScript = document.getElementById('product-jsonld') as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'product-jsonld';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }

    const structuredData = {
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: product.title,
      image: [product.imageUrl],
      description: product.tagline || product.knowledge?.whyBuy || description,
      sku: product.id,
      mpn: product.id,
      brand: {
        '@type': 'Brand',
        name: product.merchantName,
      },
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: currency,
        price: product.price,
        priceValidUntil: '2027-12-31',
        itemCondition: 'https://schema.org/NewCondition',
        availability: 'https://schema.org/InStock',
        seller: {
          '@type': 'Organization',
          name: product.merchantName,
        },
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating,
        reviewCount: product.reviewCount,
        bestRating: '5',
        worstRating: '1',
      },
    };

    jsonLdScript.textContent = JSON.stringify(structuredData);

    // Cleanup: restore default metadata when modal closes
    return () => {
      document.title = originalTitle;
      originalTags.forEach(({ selector, attribute, value }) => {
        const el = document.querySelector(selector) as HTMLMetaElement | null;
        if (el) {
          if (attribute === '__created__') {
            el.remove();
          } else if (value !== null) {
            el.setAttribute(attribute, value);
          }
        }
      });

      const scriptEl = document.getElementById('product-jsonld');
      if (scriptEl) {
        scriptEl.remove();
      }
    };
  }, [product, currency]);

  if (!product) return null;

  const formattedPrice = formatCurrencyPrice(product.price, currency);
  const canonicalUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?product=${product.id}`
    : `https://barhiselect.in/?product=${product.id}`;

  return (
    <>
      {/* React 19 Document Metadata Hoisting */}
      <title>{`${product.title} (${formattedPrice}) | BarhiSelect.in`}</title>
      <meta
        name="description"
        content={`${product.tagline || product.title} · Verified Deal at ${product.merchantName}. International price tracking and authentic reviews.`}
      />

      {/* Open Graph Tags */}
      <meta property="og:type" content="product" />
      <meta property="og:title" content={`${product.title} - ${formattedPrice}`} />
      <meta
        property="og:description"
        content={`${product.tagline || product.title} - Verified Deal at ${product.merchantName}. Save with international price tracking.`}
      />
      <meta property="og:image" content={product.imageUrl} />
      <meta property="og:image:secure_url" content={product.imageUrl} />
      <meta property="og:image:alt" content={product.title} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content="BarhiSelect.in" />

      {/* Product Specific Tags */}
      <meta property="product:price:amount" content={String(product.price)} />
      <meta property="product:price:currency" content={currency} />
      <meta property="product:availability" content="in stock" />
      <meta property="product:brand" content={product.merchantName} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={`${product.title} · ${formattedPrice}`} />
      <meta name="twitter:description" content={product.tagline || product.title} />
      <meta name="twitter:image" content={product.imageUrl} />
      <meta name="twitter:image:alt" content={product.title} />
    </>
  );
};
