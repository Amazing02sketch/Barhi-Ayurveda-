import React from 'react';

interface PeacockEmblemProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero';
  glow?: boolean;
  animated?: boolean;
}

export const PeacockEmblem: React.FC<PeacockEmblemProps> = ({
  className = '',
  size = 'md',
  glow = true,
  animated = true,
}) => {
  const sizeClasses = {
    xs: 'w-7 h-7 sm:w-8 sm:h-8',
    sm: 'w-8 h-8 sm:w-9 sm:h-9',
    md: 'w-9 h-9 xs:w-10 xs:h-10 sm:w-12 sm:h-12 lg:w-13 lg:h-13',
    lg: 'w-13 h-13 sm:w-15 sm:h-15',
    xl: 'w-18 h-18 sm:w-22 sm:h-22',
    '2xl': 'w-24 h-24 sm:w-28 sm:h-28',
    hero: 'w-32 h-32 sm:w-44 sm:h-44',
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 group ${sizeClasses[size]} ${className}`}
      aria-label="Official Barhi Royal Peacock Emblem"
    >
      {/* Ambient Iridescent Aura Glow */}
      {glow && (
        <div
          className={`absolute -inset-1.5 rounded-full opacity-60 group-hover:opacity-100 blur-md transition-all duration-500 pointer-events-none ${
            animated ? 'animate-peacock-glow' : ''
          }`}
          style={{
            background:
              'radial-gradient(circle at 45% 45%, rgba(6, 182, 212, 0.48) 0%, rgba(16, 185, 129, 0.34) 45%, rgba(2, 132, 199, 0.18) 75%, transparent 100%)',
          }}
        />
      )}

      {/* SVG Peacock Vector Emblem - Matching Official Line Art */}
      <svg
        viewBox="0 0 320 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full relative z-10 transition-transform duration-300 drop-shadow-[0_2px_12px_rgba(20,184,166,0.42)] ${
          animated ? 'animate-peacock-float hover:scale-105' : ''
        }`}
      >
        <defs>
          {/* Main Diagonal Linear Gradient (Peacock Sapphire Blue -> Vibrant Turquoise -> Emerald Green) */}
          <linearGradient id="peacockLineGrad" x1="10%" y1="90%" x2="90%" y2="10%">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="22%" stopColor="#0369A1" />
            <stop offset="42%" stopColor="#0284C7" />
            <stop offset="60%" stopColor="#06B6D4" />
            <stop offset="80%" stopColor="#059669" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>

          {/* Golden Ambient Luster for Beak & Crown Tips */}
          <linearGradient id="peacockGoldAccent" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          {/* Tail Plume Inner Glow */}
          <radialGradient id="peacockEyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#10B981" stopOpacity="0.2" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 1. Crown Feathers (3 Crest Plumes on Head) */}
        <g stroke="url(#peacockLineGrad)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Left Crest Feather */}
          <path d="M 98 64 C 94 54 84 46 76 43" />
          {/* Middle Crest Feather */}
          <path d="M 103 62 C 103 48 98 38 90 32" />
          {/* Right Crest Feather */}
          <path d="M 108 63 C 112 50 114 42 108 36" />
        </g>

        {/* Crest Feather Drops / Jewels */}
        <g fill="url(#peacockLineGrad)">
          <circle cx="74" cy="42" r="3.5" />
          <circle cx="88" cy="31" r="4" />
          <circle cx="108" cy="35" r="3.5" />
        </g>

        {/* 2. Head, Beak & Neck Contour */}
        <g stroke="url(#peacockLineGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Back of Head & Neck down to back */}
          <path d="M 108 63 C 117 76 122 102 118 126 C 114 146 108 162 104 174" />

          {/* Forehead and Beak Base */}
          <path d="M 96 65 C 86 73 78 81 72 88" />

          {/* Beak */}
          <path d="M 72 88 L 52 96 L 70 102" />

          {/* Throat & Graceful Arched Neck down to Breast */}
          <path d="M 70 102 C 80 118 84 136 78 158 C 72 176 64 196 74 218 C 86 242 110 256 142 258 C 182 260 216 250 240 236 C 248 231 254 224 250 214 C 246 204 234 200 220 206 C 200 215 174 220 148 218 C 118 216 96 200 92 174 C 88 152 98 132 106 120" />
        </g>

        {/* 3. Almond Eye with Inner Dot */}
        <g>
          {/* Eye Contour */}
          <path
            d="M 80 87 C 84 83 91 83 95 87 C 91 91 84 91 80 87 Z"
            fill="none"
            stroke="url(#peacockLineGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Pupil Highlight */}
          <circle cx="87.5" cy="87" r="2.2" fill="url(#peacockLineGrad)" />
        </g>

        {/* 4. Concentric Body & Wing Swirling Ribbon Loops */}
        <g stroke="url(#peacockLineGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Inner Swirl Arc 1 (Chest to Lower Flank) */}
          <path d="M 86 166 C 88 190 105 214 135 220 C 166 226 195 212 216 194 C 224 186 226 178 220 172 C 212 166 200 170 188 178 C 166 192 142 195 122 188 C 108 183 100 170 102 156" />

          {/* Inner Swirl Arc 2 (Wing Core Vortex) */}
          <path d="M 104 180 C 114 200 134 206 158 202 C 182 198 202 184 212 170 C 216 164 214 158 206 156 C 196 154 185 160 172 168 C 154 178 136 178 124 170" />

          {/* Base Swoop Line connecting bottom to tail train */}
          <path d="M 120 238 C 145 244 176 244 206 236 C 224 230 238 222 242 212" />
        </g>

        {/* 5. The Fanned Peacock Tail Plumes (Ascending Radial Corona) */}
        {/* Plume 1: Vertical Top Plume */}
        <g stroke="url(#peacockLineGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 118 126 C 114 96 122 62 142 34 C 146 28 152 28 155 35 C 165 58 172 88 168 120" />
        </g>
        {/* Plume 1 Inner Eye */}
        <path
          d="M 148 54 C 142 66 142 78 148 88 C 154 78 154 66 148 54 Z"
          fill="none"
          stroke="url(#peacockLineGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Plume 2: Upper Right Plume (~30 deg) */}
        <g stroke="url(#peacockLineGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 166 112 C 168 84 180 62 202 50 C 208 47 213 52 212 59 C 210 84 204 110 194 135" />
        </g>
        {/* Plume 2 Inner Eye */}
        <path
          d="M 197 70 C 190 80 192 90 200 98 C 204 88 202 78 197 70 Z"
          fill="none"
          stroke="url(#peacockLineGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Plume 3: Center Fan Plume (~55 deg) */}
        <g stroke="url(#peacockLineGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 190 130 C 198 108 216 92 238 92 C 245 92 248 98 245 106 C 238 128 226 150 210 168" />
        </g>
        {/* Plume 3 Inner Eye */}
        <path
          d="M 230 108 C 224 118 226 127 234 133 C 237 124 235 115 230 108 Z"
          fill="none"
          stroke="url(#peacockLineGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Plume 4: Lower Right Plume (~75 deg) */}
        <g stroke="url(#peacockLineGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 206 160 C 218 144 238 138 258 146 C 264 149 265 156 260 162 C 248 180 234 196 216 206" />
        </g>
        {/* Plume 4 Inner Eye */}
        <path
          d="M 248 158 C 242 166 244 174 250 178 C 253 171 252 164 248 158 Z"
          fill="none"
          stroke="url(#peacockLineGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Plume 5: Bottom Outer Plume (~95 deg) */}
        <g stroke="url(#peacockLineGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 212 198 C 228 190 248 194 262 206 C 266 210 264 216 258 220 C 242 228 226 230 208 226" />
        </g>
      </svg>
    </div>
  );
};
