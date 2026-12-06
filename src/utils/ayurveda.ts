import { AyurvedicCategory, DoshaType, Product, WellnessGoal } from '../types';
import { getIherbLink } from '../../lib/affiliate.js';
import { getHerbImageForCategory } from '../data/herbImages';

export const AYURVEDIC_DOSHA_DEFAULTS: Record<
  AyurvedicCategory,
  { doshaBadge: string; traditionalUse: string; iherbSearch: string }
> = {
  shilajit: {
    doshaBadge: 'Balances Vata & Kapha',
    traditionalUse: 'Dissolve a pea-sized amount in warm water or milk in the morning',
    iherbSearch: 'shilajit resin',
  },
  ashwagandha: {
    doshaBadge: 'Pacifies Vata & Kapha',
    traditionalUse: 'Take 1 hour before bed with warm water or milk',
    iherbSearch: 'ashwagandha ksm-66',
  },
  triphala: {
    doshaBadge: 'Tridoshic – All Doshas',
    traditionalUse: 'Take 1/2 tsp or 2 capsules with warm water before bedtime',
    iherbSearch: 'triphala organic',
  },
  brahmi: {
    doshaBadge: 'Tridoshic · Cools Pitta',
    traditionalUse: 'Take in the morning with warm water or a dash of organic ghee',
    iherbSearch: 'brahmi bacopa',
  },
  turmeric: {
    doshaBadge: 'Balances Kapha & Vata',
    traditionalUse: 'Take with meals and a pinch of black pepper for absorption',
    iherbSearch: 'turmeric curcumin bioperine',
  },
  chyawanprash: {
    doshaBadge: 'Tridoshic · Nourishes Vata',
    traditionalUse: 'Take 1 teaspoon each morning on an empty stomach or in warm milk',
    iherbSearch: 'chyawanprash organic',
  },
  neem: {
    doshaBadge: 'Balances Pitta & Kapha',
    traditionalUse: 'Take 1 capsule with water after lunch for seasonal cleansing',
    iherbSearch: 'organic neem leaf',
  },
  shatavari: {
    doshaBadge: 'Pacifies Vata & Pitta',
    traditionalUse: 'Mix with warm milk or take after meals twice daily',
    iherbSearch: 'shatavari root organic',
  },
  moringa: {
    doshaBadge: 'Balances Kapha & Vata',
    traditionalUse: 'Blend 1 teaspoon into warm water, tea, or smoothies each morning',
    iherbSearch: 'moringa leaf organic',
  },
  tulsi: {
    doshaBadge: 'Balances Kapha & Vata',
    traditionalUse: 'Steep or take with warm water morning and afternoon',
    iherbSearch: 'tulsi holy basil organic',
  },
  giloy: {
    doshaBadge: 'Tridoshic · Cools Pitta',
    traditionalUse: 'Take with warm water in the morning prior to breakfast',
    iherbSearch: 'giloy guduchi organic',
  },
};

export interface WellnessGoalFilterOption {
  id: WellnessGoal;
  label: string;
  categories: AyurvedicCategory[];
}

export const WELLNESS_GOAL_FILTERS: WellnessGoalFilterOption[] = [
  { id: 'all', label: 'All Goals', categories: [] },
  { id: 'energy', label: 'Energy & Stamina', categories: ['shilajit', 'moringa'] },
  { id: 'stress', label: 'Stress & Sleep', categories: ['ashwagandha', 'tulsi'] },
  { id: 'digestion', label: 'Digestion & Detox', categories: ['triphala', 'neem'] },
  { id: 'brain', label: 'Brain & Focus', categories: ['brahmi'] },
  { id: 'immunity', label: 'Immunity', categories: ['giloy', 'chyawanprash', 'turmeric'] },
];

export const DOSHA_PROFILES: Record<
  DoshaType,
  {
    title: string;
    subtitle: string;
    description: string;
    recommendedCategories: AyurvedicCategory[];
    accentClass: string;
    badgeClass: string;
  }
> = {
  Vata: {
    title: 'Vata (Air & Ether)',
    subtitle: 'Creative, quick-moving, & sensitive to chill or restlessness',
    description:
      'Your constitution thrives on warmth, steady routines, and deeply nourishing adaptogens. Grounding roots and classical Rasayana blends help calm nervous energy and support deep sleep.',
    recommendedCategories: ['ashwagandha', 'shatavari', 'chyawanprash'],
    accentClass: 'text-amber-300',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  },
  Pitta: {
    title: 'Pitta (Fire & Water)',
    subtitle: 'Focused, driven, & naturally warm with sharp metabolism',
    description:
      'Your constitution performs best with cooling, soothing, and purifying botanicals. Bitter and clarifying herbs help temper internal heat, sharpen calm recall, and balance digestion.',
    recommendedCategories: ['brahmi', 'neem', 'triphala'],
    accentClass: 'text-teal-300',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/35',
  },
  Kapha: {
    title: 'Kapha (Earth & Water)',
    subtitle: 'Steady, resilient, & grounded with slower-paced stamina',
    description:
      'Your constitution comes alive with warming, energizing, and light mineral-rich tonics. Fulvic-dense resins and warming spices support healthy metabolism, clarity, and daily drive.',
    recommendedCategories: ['shilajit', 'turmeric', 'triphala'],
    accentClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  },
};

export function getProductDoshaBadge(product: Product): string {
  if (product.doshaBadge) return product.doshaBadge;
  return AYURVEDIC_DOSHA_DEFAULTS[product.category]?.doshaBadge || 'Tridoshic – All Doshas';
}

export function getProductTraditionalUse(product: Product): string {
  if (product.traditionalUse) return product.traditionalUse;
  return (
    AYURVEDIC_DOSHA_DEFAULTS[product.category]?.traditionalUse ||
    'Take daily with lukewarm water as directed on the label'
  );
}

export function getProductIherbUrl(product: Product): string {
  if (product.iherbUrl) return product.iherbUrl;
  const search = AYURVEDIC_DOSHA_DEFAULTS[product.category]?.iherbSearch || product.title;
  return getIherbLink(search);
}

export function normalizeProductMetadata(product: Product): Product {
  const defaults = AYURVEDIC_DOSHA_DEFAULTS[product.category];
  const hasLegacyUnsplash =
    !product.imageUrl || product.imageUrl.includes('images.unsplash.com');

  return {
    ...product,
    imageUrl: hasLegacyUnsplash ? getHerbImageForCategory(product.category) : product.imageUrl,
    doshaBadge: product.doshaBadge || defaults?.doshaBadge || 'Tridoshic – All Doshas',
    traditionalUse:
      product.traditionalUse ||
      defaults?.traditionalUse ||
      'Take daily with lukewarm water as directed on the label',
    iherbUrl: product.iherbUrl || getIherbLink(defaults?.iherbSearch || product.title),
    // Strip any unverified static coupon fields for strict Amazon Associates compliance
    couponCode: undefined,
    couponDiscount: undefined,
    couponExpiry: undefined,
  };
}
