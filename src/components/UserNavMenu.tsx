import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  ChevronDown,
  Sparkles,
  Sliders,
  Heart,
  LogOut,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface UserNavMenuProps {
  onOpenWishlist?: () => void;
}

export const UserNavMenu: React.FC<UserNavMenuProps> = ({ onOpenWishlist }) => {
  const {
    user,
    isAuthenticated,
    openAuthModal,
    openProfileModal,
    logout,
  } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => openAuthModal('signin')}
          className="h-8 sm:h-9 px-2.5 sm:px-3 text-[11px] sm:text-xs font-semibold text-slate-200 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-amber-400/40 rounded-lg sm:rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
          title="Sign in or join Barhi Select"
        >
          <User className="w-3.5 h-3.5 text-amber-400" />
          <span>Sign In</span>
        </button>
      </div>
    );
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const firstName = user.name.split(' ')[0];

  return (
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-8 sm:h-9 flex items-center gap-2 pl-1.5 pr-2.5 text-[11px] sm:text-xs font-medium text-slate-200 bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-amber-400/40 rounded-lg sm:rounded-xl transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500/50 shrink-0"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div
          className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center font-bold text-[10px] text-slate-950 shadow-sm shrink-0"
          style={{ backgroundColor: user.avatarColor || '#f59e0b' }}
        >
          {initials}
        </div>
        <span className="max-w-[70px] sm:max-w-[100px] truncate text-slate-200 font-semibold">{firstName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-md">
          {/* User header item */}
          <div className="px-3.5 py-2 border-b border-slate-800/80">
            <div className="text-xs font-semibold text-white truncate">{user.name}</div>
            <div className="text-[11px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              <span>{user.role === 'vip' ? 'VIP Member' : 'Curator Member'}</span>
            </div>
          </div>

          <div className="py-1">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openProfileModal();
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
            >
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>Profile & Preferences</span>
            </button>

            {onOpenWishlist && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenWishlist();
                }}
                className="w-full flex items-center justify-between px-3.5 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>Saved Wishlist</span>
                </div>
                <span className="px-1.5 py-0.2 text-[10px] font-semibold bg-slate-800 text-slate-300 rounded-full">
                  {user.wishlistProductIds?.length || 0}
                </span>
              </button>
            )}
          </div>

          <div className="pt-1 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors text-left"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
