import React from 'react';
import { PeacockEmblem } from './PeacockEmblem';

interface BarhiSelectLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero';
  showText?: boolean;
  hideTextOnMobile?: boolean;
  textColor?: string;
  variant?: 'horizontal' | 'stacked' | 'icon';
  theme?: 'dark' | 'light' | 'auto';
  subtitle?: string;
  showSubtitle?: boolean;
  emblemType?: 'peacock' | 'crest';
}

export const BarhiSelectLogo: React.FC<BarhiSelectLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
  hideTextOnMobile = false,
  textColor,
  variant = 'horizontal',
  theme = 'dark',
  subtitle = 'Worldwide Curated Selections',
  showSubtitle = true,
  emblemType = 'peacock',
}) => {
  const isStacked = variant === 'stacked';
  const isLight = theme === 'light';

  // Sizing definitions for typography
  const textSizes = {
    sm: {
      barhi: 'text-xs sm:text-sm',
      select: 'text-xs sm:text-sm',
      tld: 'text-[7.5px] sm:text-[8px] px-1 py-0.2',
      sub: 'text-[7.5px]',
    },
    md: {
      barhi: 'text-[15px] xs:text-[17px] sm:text-[22px]',
      select: 'text-[15px] xs:text-[17px] sm:text-[22px]',
      tld: 'text-[8px] sm:text-[9.5px] px-1.5 py-0.5',
      sub: 'text-[8px] sm:text-[9px]',
    },
    lg: {
      barhi: 'text-xl sm:text-2xl lg:text-3xl',
      select: 'text-xl sm:text-2xl lg:text-3xl',
      tld: 'text-[9px] sm:text-[10px] px-2 py-0.5',
      sub: 'text-[9px] sm:text-[10px]',
    },
    xl: {
      barhi: 'text-2xl sm:text-3xl lg:text-4xl',
      select: 'text-2xl sm:text-3xl lg:text-4xl',
      tld: 'text-[10px] sm:text-xs px-2 py-0.5',
      sub: 'text-[10px] sm:text-xs',
    },
    '2xl': {
      barhi: 'text-3xl sm:text-4xl lg:text-5xl',
      select: 'text-3xl sm:text-4xl lg:text-5xl',
      tld: 'text-xs sm:text-sm px-2.5 py-1',
      sub: 'text-xs sm:text-sm',
    },
    hero: {
      barhi: 'text-4xl sm:text-6xl lg:text-7xl',
      select: 'text-4xl sm:text-6xl lg:text-7xl',
      tld: 'text-sm sm:text-base px-3 py-1',
      sub: 'text-sm sm:text-base',
    },
  };

  const currentSize = textSizes[size] || textSizes.md;

  // Emblem sizing mapping
  const emblemSizes: Record<string, 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero'> = {
    sm: 'sm',
    md: 'md',
    lg: 'lg',
    xl: 'xl',
    '2xl': '2xl',
    hero: 'hero',
  };

  return (
    <div
      className={`select-none inline-flex items-center transition-all duration-300 group/brand ${
        isStacked ? 'flex-col items-center text-center gap-2.5' : 'gap-2 sm:gap-3.5'
      } ${className}`}
      id="barhiselect-brand-logo"
    >
      {/* 1. Official Peacock Logo Emblem (with Iridescent Sapphire-to-Emerald Gradient) */}
      <div className="relative shrink-0 flex items-center justify-center transition-transform duration-300 group-hover/brand:scale-105">
        <PeacockEmblem
          size={emblemSizes[size]}
          glow={theme !== 'light'}
          animated={true}
        />
      </div>

      {/* 2. Brand Typography Wordmark - Classical Regal Roman Serif & Luxury Gold */}
      {showText && (
        <div
          className={`${hideTextOnMobile ? 'hidden sm:flex' : 'flex'} flex-col ${
            isStacked ? 'items-center text-center' : 'items-start text-left'
          } min-w-0`}
        >
          {/* Main Title Row: BARHI + SELECT */}
          <div className="flex items-baseline tracking-tight leading-none">
            {/* "BARHI" - Classical Royal Roman Serif */}
            <span
              className={`font-display font-black ${currentSize.barhi} ${
                textColor ? textColor : isLight ? 'text-slate-900' : 'text-white'
              } tracking-[0.06em] leading-none drop-shadow-sm transition-colors`}
              style={{
                fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                letterSpacing: '0.06em',
              }}
            >
              BARHI
            </span>

            {/* "SELECT" - Luxury Imperial Gold Shimmer Gradient */}
            <span
              className={`font-display font-extrabold ${currentSize.select} text-transparent bg-clip-text bg-gradient-to-r from-[#FFF5C0] via-[#FBBF24] to-[#F59E0B] ml-1 sm:ml-1.5 leading-none drop-shadow-sm`}
              style={{
                fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                letterSpacing: '0.08em',
              }}
            >
              SELECT
            </span>
          </div>

          {/* Subtitle / Descriptor Line with Peacock Jewel Accent */}
          {showSubtitle && subtitle && (
            <div
              className={`hidden sm:flex items-center gap-1.5 font-sans uppercase font-bold ${
                currentSize.sub
              } mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}
              style={{ letterSpacing: '0.22em' }}
            >
              {/* Luminous Pulsing Emerald Jewel Dot */}
              <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 shrink-0 shadow-[0_0_6px_rgba(16,185,129,0.8)] animate-pulse" />
              <span className="truncate">{subtitle}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
