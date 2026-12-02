import React from 'react';

interface PeacockFeatherProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
}

export const PeacockFeather: React.FC<PeacockFeatherProps> = ({
  className = '',
  size = 'md',
  animated = false,
}) => {
  const sizeMap = {
    xs: 'w-4 h-5',
    sm: 'w-5 h-7',
    md: 'w-8 h-10',
    lg: 'w-12 h-16',
    xl: 'w-20 h-28',
  };

  return (
    <span
      className={`inline-flex items-center justify-center relative select-none ${
        animated ? 'group cursor-pointer' : ''
      } ${className}`}
      title="Barhi (बर्ही) · The Royal Peacock Plume"
    >
      <svg
        viewBox="0 0 100 130"
        className={`${sizeMap[size]} overflow-visible transition-transform duration-500 ${
          animated ? 'group-hover:rotate-6 group-hover:scale-110' : ''
        }`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Peacock Feather Motif"
      >
        <defs>
          {/* Gold Quill Spine Gradient */}
          <linearGradient id="pfQuill" x1="20%" y1="100%" x2="80%" y2="0%">
            <stop offset="0%" stopColor="#C69214" />
            <stop offset="40%" stopColor="#F59E0B" />
            <stop offset="80%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#FFFBEB" />
          </linearGradient>

          {/* Outer Emerald Filaments Gradient */}
          <linearGradient id="pfEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="50%" stopColor="#059669" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>

          {/* Golden Bronze Halo */}
          <radialGradient id="pfHalo" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="40%" stopColor="#F59E0B" />
            <stop offset="75%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#047857" stopOpacity="0.4" />
          </radialGradient>

          {/* Iridescent Turquoise / Cyan Ring */}
          <radialGradient id="pfCyanRing" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#06B6D4" />
            <stop offset="85%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </radialGradient>

          {/* Royal Sapphire / Deep Indigo Core Eye (Ocellus) */}
          <radialGradient id="pfSapphireEye" cx="50%" cy="35%" r="50%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="35%" stopColor="#312E81" />
            <stop offset="75%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#0B0F19" />
          </radialGradient>

          {/* Golden Shimmer Filter */}
          <filter id="pfGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient Glow */}
        <ellipse
          cx="50"
          cy="45"
          rx="32"
          ry="38"
          fill="#10B981"
          opacity="0.15"
          className="blur-xs"
        />

        {/* Radiating Filaments / Fine Barbs (Left & Right) */}
        <g stroke="url(#pfEmerald)" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
          {/* Left Plumage Sprays */}
          <path d="M 46 80 C 30 75 14 62 10 44" />
          <path d="M 47 70 C 26 65 12 50 12 34" />
          <path d="M 48 60 C 24 52 14 36 18 22" />
          <path d="M 49 50 C 26 40 20 25 28 14" />
          <path d="M 50 40 C 32 30 30 16 40 8" />

          {/* Right Plumage Sprays */}
          <path d="M 54 80 C 70 75 86 62 90 44" />
          <path d="M 53 70 C 74 65 88 50 88 34" />
          <path d="M 52 60 C 76 52 86 36 82 22" />
          <path d="M 51 50 C 74 40 80 25 72 14" />
          <path d="M 50 40 C 68 30 70 16 60 8" />

          {/* Tip Filaments */}
          <path d="M 50 25 C 48 15 46 8 48 2" />
          <path d="M 50 25 C 52 15 54 8 52 2" />
        </g>

        {/* Outer Feather Plume Shell (Soft fan) */}
        <path
          d="M 50 8 C 22 18 18 52 35 75 C 43 85 48 95 48 105 L 52 105 C 52 95 57 85 65 75 C 82 52 78 18 50 8 Z"
          fill="url(#pfEmerald)"
          opacity="0.35"
        />

        {/* Golden Bronze Radiant Halo Ring */}
        <ellipse
          cx="50"
          cy="42"
          rx="25"
          ry="30"
          fill="url(#pfHalo)"
          stroke="#F59E0B"
          strokeWidth="1"
          opacity="0.95"
        />

        {/* Turquoise / Cyan Vibrant Iris Layer */}
        <ellipse
          cx="50"
          cy="44"
          rx="18"
          ry="22"
          fill="url(#pfCyanRing)"
          stroke="#38BDF8"
          strokeWidth="1.2"
        />

        {/* Deep Royal Midnight Sapphire Eye (The Ocellus) */}
        <path
          d="M 50 30 C 40 30 34 38 34 46 C 34 54 42 62 50 62 C 58 62 66 54 66 46 C 66 38 60 30 50 30 Z"
          fill="url(#pfSapphireEye)"
          stroke="#E5B942"
          strokeWidth="1"
        />

        {/* Inner Brilliant Cyan Moon Crescent */}
        <path
          d="M 44 48 C 44 42 47 38 52 38 C 55 38 57 40 58 43 C 54 41 49 43 47 48 C 46 51 47 54 49 56 C 46 55 44 52 44 48 Z"
          fill="#38BDF8"
          opacity="0.9"
        />

        {/* Golden Starlight Jewel in the Heart */}
        <circle cx="51" cy="45" r="3" fill="#FFF5C0" filter="url(#pfGlow)" />
        <circle cx="51" cy="45" r="1.5" fill="#FFFFFF" />

        {/* Elegant Curved Stem / Quill (Rachis) */}
        <path
          d="M 40 128 Q 47 98 50 55 T 50 15"
          stroke="url(#pfQuill)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Quill Ridge Highlight */}
        <path
          d="M 40 128 Q 47 98 50 55"
          stroke="#FFFFFF"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.6"
        />
      </svg>
    </span>
  );
};
