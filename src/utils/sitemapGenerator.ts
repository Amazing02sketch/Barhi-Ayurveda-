import { Product } from '../types';
import { INITIAL_PRODUCTS } from '../data/products';

export interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: number;
  category?: string;
  title?: string;
  imageUrl?: string;
  description?: string;
}

export interface SitemapStats {
  totalUrls: number;
  categoryUrlsCount: number;
  productUrlsCount: number;
  specialUrlsCount: number;
  categories: string[];
  generatedAt: string;
  fileSizeBytes: number;
}

export const SITEMAP_CATEGORIES = [
  {
    id: 'shilajit',
    slug: 'shilajit',
    name: 'Shilajit Resin',
    description: 'Authentic Himalayan Shilajit resin, Gold Grade 75%+ fulvic acid, lab-certified for heavy metal purity.',
    priority: 1.0,
    changefreq: 'daily' as const,
  },
  {
    id: 'ashwagandha',
    slug: 'ashwagandha',
    name: 'Ashwagandha',
    description: 'Certified Organic KSM-66 Ashwagandha root extract for stress resilience, vitality, and hormonal balance.',
    priority: 0.95,
    changefreq: 'daily' as const,
  },
  {
    id: 'triphala',
    slug: 'triphala',
    name: 'Triphala',
    description: 'Vedic certified organic Triphala blend (Amla, Haritaki, Bibhitaki) for gut health and daily detox.',
    priority: 0.90,
    changefreq: 'daily' as const,
  },
  {
    id: 'brahmi',
    slug: 'brahmi',
    name: 'Brahmi',
    description: 'Standardized Bacopa Monnieri 50% bacosides for memory, neuroprotection, and focused clarity.',
    priority: 0.90,
    changefreq: 'daily' as const,
  },
  {
    id: 'neem',
    slug: 'neem',
    name: 'Neem',
    description: 'Wildcrafted organic Neem leaf extract for blood purification, skin clarity, and immune detox.',
    priority: 0.85,
    changefreq: 'daily' as const,
  },
  {
    id: 'turmeric',
    slug: 'turmeric',
    name: 'Turmeric / Curcumin',
    description: 'Standardized 95% Curcuminoids with BioPerine black pepper extract for joint mobility and anti-inflammatory relief.',
    priority: 0.90,
    changefreq: 'daily' as const,
  },
  {
    id: 'chyawanprash',
    slug: 'chyawanprash',
    name: 'Chyawanprash',
    description: 'Authentic Vedic Amla & 40+ botanical Rasayana jam for deep immune defense, longevity, and stamina.',
    priority: 0.90,
    changefreq: 'daily' as const,
  },
  {
    id: 'shatavari',
    slug: 'shatavari',
    name: 'Shatavari',
    description: 'Pure organic Shatavari root adaptogen for female wellness, hormonal balance, and vitality.',
    priority: 0.85,
    changefreq: 'daily' as const,
  },
  {
    id: 'moringa',
    slug: 'moringa',
    name: 'Moringa',
    description: 'Nutrient-rich Organic Moringa Oleifera leaf powder packed with chlorophyll, protein, and phytonutrients.',
    priority: 0.85,
    changefreq: 'daily' as const,
  },
  {
    id: 'tulsi',
    slug: 'tulsi',
    name: 'Tulsi',
    description: 'Holy Basil three-leaf blend (Krishna, Rama, Vana) for respiratory calm, adaptogenic soothe, and adrenal balance.',
    priority: 0.85,
    changefreq: 'daily' as const,
  },
  {
    id: 'giloy',
    slug: 'giloy',
    name: 'Giloy',
    description: 'Pure Guduchi (Tinospora Cordifolia) extract for natural immune surveillance and platelet vitality.',
    priority: 0.85,
    changefreq: 'daily' as const,
  },
] as const;

/**
 * Escapes special XML characters
 */
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case '\'':
        return '&apos;';
      case '"':
        return '&quot;';
      default:
        return c;
    }
  });
}

/**
 * Generates an array of all dynamic Sitemap URL entries for BarhiSelect.in
 */
export function buildSitemapEntries(
  baseUrl = 'https://barhiselect.in',
  products: Product[] = INITIAL_PRODUCTS
): SitemapUrlEntry[] {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const today = new Date().toISOString().split('T')[0];

  const entries: SitemapUrlEntry[] = [];

  // 1. Root Homepage
  entries.push({
    loc: `${cleanBase}/`,
    lastmod: today,
    changefreq: 'daily',
    priority: 1.0,
    title: 'BarhiSelect.in - Curated Deals & Global Product Knowledge',
    description: 'Luxury curated deals across flagship tech, audiophile sound, authentic Himalayan Ayurveda, smart living, and fitness.',
  });

  // 2. Dedicated Pillar Guides
  entries.push({
    loc: `${cleanBase}/best-shilajit-resin-usa`,
    lastmod: today,
    changefreq: 'daily',
    priority: 0.95,
    category: 'ayurveda',
    title: 'Best Shilajit Resin in USA (2026 Guide & Lab Teardown) - BarhiSelect',
    imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80',
    description: 'In-depth laboratory purity analysis and comparison of authentic Himalayan gold-grade Shilajit resins.',
  });

  // 3. Dynamic Product Categories (tech, audio, ayurveda, fitness, home, lifestyle)
  for (const cat of SITEMAP_CATEGORIES) {
    // Canonical query parameter URL
    entries.push({
      loc: `${cleanBase}/?category=${cat.id}`,
      lastmod: today,
      changefreq: cat.changefreq,
      priority: cat.priority,
      category: cat.id,
      title: `${cat.name} Luxury Curated Deals - BarhiSelect.in`,
      description: cat.description,
    });

    // Pretty path-based category URL
    entries.push({
      loc: `${cleanBase}/category/${cat.id}`,
      lastmod: today,
      changefreq: cat.changefreq,
      priority: cat.priority,
      category: cat.id,
      title: `${cat.name} Curated Selections & Price Drops - BarhiSelect`,
      description: cat.description,
    });
  }

  // 4. Curated Luxury Products
  for (const prod of products) {
    entries.push({
      loc: `${cleanBase}/?product=${prod.id}`,
      lastmod: today,
      changefreq: 'weekly',
      priority: prod.featured ? 0.85 : 0.80,
      category: prod.category,
      title: prod.title,
      imageUrl: prod.imageUrl,
      description: prod.tagline || `Verified luxury deal for ${prod.title} with worldwide shipping & genuine manufacturer warranty.`,
    });
  }

  return entries;
}

/**
 * Builds the complete XML sitemap document conforming to the sitemaps.org protocol
 * and Google Image sitemaps schema.
 */
export function generateSitemapXml(
  baseUrl = 'https://barhiselect.in',
  products: Product[] = INITIAL_PRODUCTS
): string {
  const entries = buildSitemapEntries(baseUrl, products);

  const xmlUrls = entries
    .map((entry) => {
      let imageNode = '';
      if (entry.imageUrl) {
        imageNode = `
    <image:image>
      <image:loc>${escapeXml(entry.imageUrl)}</image:loc>
      <image:title>${escapeXml(entry.title || 'BarhiSelect Curated Deal')}</image:title>
      ${entry.description ? `<image:caption>${escapeXml(entry.description)}</image:caption>` : ''}
    </image:image>`;
      }

      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority.toFixed(2)}</priority>${imageNode}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <!-- Generated dynamically by BarhiSelect Automated Sitemap Generator -->
  <!-- Categories dynamically indexed: tech, audio, ayurveda, fitness, home, lifestyle -->
${xmlUrls}
</urlset>`;
}

/**
 * Computes statistics for the generated sitemap
 */
export function getSitemapStats(
  baseUrl = 'https://barhiselect.in',
  products: Product[] = INITIAL_PRODUCTS
): SitemapStats {
  const entries = buildSitemapEntries(baseUrl, products);
  const xml = generateSitemapXml(baseUrl, products);

  const categoryEntries = entries.filter((e) => e.loc.includes('category=') || e.loc.includes('/category/'));
  const productEntries = entries.filter((e) => e.loc.includes('product='));
  const specialEntries = entries.filter(
    (e) => !e.loc.includes('category=') && !e.loc.includes('/category/') && !e.loc.includes('product=')
  );

  return {
    totalUrls: entries.length,
    categoryUrlsCount: categoryEntries.length,
    productUrlsCount: productEntries.length,
    specialUrlsCount: specialEntries.length,
    categories: SITEMAP_CATEGORIES.map((c) => c.id),
    generatedAt: new Date().toISOString(),
    fileSizeBytes: new Blob([xml]).size,
  };
}

/**
 * Triggers a browser download of the sitemap.xml file
 */
export function downloadSitemapXml(
  baseUrl = 'https://barhiselect.in',
  products: Product[] = INITIAL_PRODUCTS
): void {
  const xml = generateSitemapXml(baseUrl, products);
  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sitemap.xml';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
