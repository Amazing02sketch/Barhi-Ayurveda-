import shilajitImg from '../assets/images/herb_shilajit_resin_1796526673986.jpg';
import ashwagandhaImg from '../assets/images/herb_ashwagandha_root_1796526674376.jpg';
import triphalaImg from '../assets/images/herb_triphala_herbs_1796526676378.jpg';
import brahmiImg from '../assets/images/herb_brahmi_bacopa_1796526676555.jpg';
import turmericImg from '../assets/images/herb_turmeric_curcumin_1796526676201.jpg';
import chyawanprashImg from '../assets/images/herb_chyawanprash_jam_1796526676247.jpg';
import { AyurvedicCategory } from '../types';

export const HERB_CATEGORY_IMAGES: Record<AyurvedicCategory, string> = {
  shilajit: shilajitImg,
  ashwagandha: ashwagandhaImg,
  triphala: triphalaImg,
  brahmi: brahmiImg,
  turmeric: turmericImg,
  chyawanprash: chyawanprashImg,
  neem: '/herbs/neem.svg',
  shatavari: '/herbs/shatavari.svg',
  moringa: '/herbs/moringa.svg',
  tulsi: '/herbs/tulsi.svg',
  giloy: '/herbs/giloy.svg',
};

export function getHerbImageForCategory(category?: string): string {
  const key = (category || '').toLowerCase() as AyurvedicCategory;
  return HERB_CATEGORY_IMAGES[key] || HERB_CATEGORY_IMAGES.shilajit;
}
