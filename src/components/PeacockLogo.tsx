import React from 'react';
import { BarhiSelectLogo } from './BarhiSelectLogo';

interface PeacockLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero';
  showText?: boolean;
  textColor?: string;
  variant?: 'horizontal' | 'stacked' | 'icon';
  theme?: 'dark' | 'light' | 'auto';
  subtitle?: string;
}

export const PeacockLogo: React.FC<PeacockLogoProps> = (props) => {
  return <BarhiSelectLogo {...props} />;
};
