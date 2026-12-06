import React, { useEffect } from 'react';
import { Product, CurrencyCode } from '../types';

interface ProductSeoHelmetProps {
  product: Product | null;
  currency?: CurrencyCode;
}

/**
 * ProductSeoHelmet dynamically updates document metadata, Open Graph tags,
 * Twitter cards, and Schema.org Product JSON-LD without hardcoded static
 * pricing or unverified review counts for full Amazon Associates compliance.
 */
export const ProductSeoHelmet: React.FC<ProductSeoHelmetProps> = ({
  product,
}) => {
  useEffect(() => {
    if (!product) return;

    const originalTitle = document.title;
    const originalTags: { selector: string; attribute: string; value: string | null }[] = [];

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

    const pageTitle = `${product.title} | Barhi Select`;
    const canonicalUrl = `${window.location.origin}${window.location.pathname}?product=${product.id}`;
    const description = `${product.tagline || product.title} · Check live pricing and third-party lab details on ${product.merchantName} or iHerb.`;

    document.title = pageTitle;
    setMetaTag('name', 'description', description);

    setMetaTag('property', 'og:type', 'product');
    setMetaTag('property', 'og:title', product.title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:image', product.imageUrl);
    setMetaTag('property', 'og:image:secure_url', product.imageUrl);
    setMetaTag('property', 'og:image:alt', product.title);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:site_name', 'Barhi Select');

    setMetaTag('property', 'product:brand', product.merchantName);
    setMetaTag('property', 'product:condition', 'new');

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:site', '@BarhiSelect');
    setMetaTag('name', 'twitter:title', product.title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', product.imageUrl);
    setMetaTag('name', 'twitter:image:alt', product.title);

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
      brand: {
        '@type': 'Brand',
        name: product.merchantName,
      },
    };

    jsonLdScript.textContent = JSON.stringify(structuredData);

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
  }, [product]);

  if (!product) return null;

  const canonicalUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?product=${product.id}`
      : `https://barhiselect.in/?product=${product.id}`;

  return (
    <>
      <title>{`${product.title} | Barhi Select`}</title>
      <meta
        name="description"
        content={`${product.tagline || product.title} · Check live pricing and third-party lab reports on Amazon or iHerb.`}
      />
      <meta property="og:type" content="product" />
      <meta property="og:title" content={product.title} />
      <meta property="og:description" content={product.tagline || product.title} />
      <meta property="og:image" content={product.imageUrl} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content="Barhi Select" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={product.title} />
      <meta name="twitter:description" content={product.tagline || product.title} />
      <meta name="twitter:image" content={product.imageUrl} />
    </>
  );
};
