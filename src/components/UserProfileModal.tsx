import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Shield,
  KeyRound,
  Heart,
  ExternalLink,
  Check,
  AlertCircle,
  Loader2,
  LogOut,
  Sliders,
  Sparkles,
  Clock,
  Compass,
  Globe,
  Tag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CURRENCIES, GLOBAL_REGIONS } from '../utils/currency';
import { CurrencyCode, GlobalRegion } from '../types';

interface UserProfileModalProps {
  onOpenWishlist?: () => void;
  onCurrencyChange?: (currency: CurrencyCode) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  onOpenWishlist,
  onCurrencyChange,
}) => {
  const {
    user,
    isProfileModalOpen,
    closeProfileModal,
    updateProfile,
    changePassword,
    logout,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'profile' | 'wishlist' | 'security'>('profile');

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [currency, setCurrency] = useState<CurrencyCode>(user?.preferences?.currency || 'USD');
  const [region, setRegion] = useState<GlobalRegion>(user?.preferences?.region || 'all');
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor || '#f59e0b');
  const [emailNotifications, setEmailNotifications] = useState(
    user?.preferences?.emailNotifications ?? true
  );

  // Security password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status banners
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isProfileModalOpen || !user) return null;

  const AVATAR_COLORS = [
    { name: 'Amber Gold', hex: '#f59e0b' },
    { name: 'Emerald', hex: '#10b981' },
    { name: 'Indigo', hex: '#6366f1' },
    { name: 'Rose', hex: '#ec4899' },
    { name: 'Cyan', hex: '#06b6d4' },
    { name: 'Violet', hex: '#8b5cf6' },
  ];

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await updateProfile({
        name,
        avatarColor,
        preferences: {
          currency,
          region,
          emailNotifications,
        },
      });

      if (res.success) {
        setMessage({ type: 'success', text: 'Profile & preferences saved successfully.' });
        if (onCurrencyChange) {
          onCurrencyChange(currency);
        }
      } else {
        setMessage({ type: 'error', text: res.error || 'Failed to update profile.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Network error.' });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (newPassword.length < 8) {
      setMessage({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setLoading(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res.success) {
        setMessage({ type: 'success', text: 'Password changed successfully.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setMessage({ type: 'error', text: res.error || 'Failed to change password.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Network error.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeProfileModal();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="relative w-full max-w-xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Profile Identity */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-4">
            <div
              className="w-13 h-13 rounded-2xl flex items-center justify-center font-bold text-lg text-slate-950 shadow-md ring-2 ring-white/10"
              style={{ backgroundColor: avatarColor }}
            >
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="profile-modal-title" className="text-lg font-bold text-white tracking-tight">
                  {user.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full">
                  <Sparkles className="w-2.5 h-2.5" />
                  {user.role === 'vip' ? 'VIP Member' : 'Member'}
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3.5 h-3.5" />
                {user.email}
              </p>
            </div>
          </div>
          <button
            onClick={closeProfileModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/30">
          <button
            type="button"
            onClick={() => {
              setActiveTab('profile');
              setMessage(null);
            }}
            className={`py-3 px-4 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'profile'
                ? 'border-amber-400 text-amber-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Preferences</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('wishlist');
              setMessage(null);
            }}
            className={`py-3 px-4 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'wishlist'
                ? 'border-amber-400 text-amber-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Wishlist & Activity ({user.wishlistProductIds?.length || 0})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('security');
              setMessage(null);
            }}
            className={`py-3 px-4 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'security'
                ? 'border-amber-400 text-amber-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Security</span>
          </button>
        </div>

        {/* Notification Banner */}
        {message && (
          <div className="px-6 pt-4">
            <div
              className={`flex items-center gap-2.5 p-3 text-xs rounded-xl ${
                message.type === 'success'
                  ? 'text-emerald-300 bg-emerald-950/50 border border-emerald-800/60'
                  : 'text-rose-300 bg-rose-950/50 border border-rose-800/60'
              }`}
            >
              {message.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          </div>
        )}

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Display Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              {/* Avatar Accent Color */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Avatar Theme Accent
                </label>
                <div className="flex items-center gap-3">
                  {AVATAR_COLORS.map((col) => (
                    <button
                      key={col.hex}
                      type="button"
                      onClick={() => setAvatarColor(col.hex)}
                      className={`w-7 h-7 rounded-full transition-transform flex items-center justify-center ${
                        avatarColor === col.hex ? 'scale-115 ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-900' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: col.hex }}
                      title={col.name}
                    >
                      {avatarColor === col.hex && <Check className="w-3.5 h-3.5 text-slate-950" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shopping Preferences */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Preferred Currency
                  </label>
                  <div className="relative">
                    <Compass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                      className="w-full pl-10 pr-8 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                    >
                      {Object.values(CURRENCIES).map((c) => (
                        <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                          {c.flag} {c.code} ({c.symbol})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Destination Shipping Region
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value as GlobalRegion)}
                      className="w-full pl-10 pr-8 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                    >
                      {GLOBAL_REGIONS.map((r) => (
                        <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                          {r.flag} {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Notification preference */}
              <div className="pt-2">
                <label className="flex items-center gap-3 p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl cursor-pointer hover:border-slate-700 transition-colors">
                  <input
                    type="checkbox"
                    checked={emailNotifications}
                    onChange={(e) => setEmailNotifications(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500/30 bg-slate-900 border-slate-700"
                  />
                  <div>
                    <span className="text-xs font-medium text-slate-200">
                      Price drop alerts & major deal highlights
                    </span>
                    <p className="text-[11px] text-slate-400">
                      Receive occasional digests when items in your wishlist hit record low prices.
                    </p>
                  </div>
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs rounded-xl transition-all shadow-md shadow-amber-500/10 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save Preferences</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl">
                <div>
                  <div className="text-xs font-semibold text-white">
                    Synchronized Wishlist ({user.wishlistProductIds?.length || 0} items)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Saved products are permanently bound to your account and sync across devices.
                  </div>
                </div>
                {onOpenWishlist && (
                  <button
                    type="button"
                    onClick={() => {
                      closeProfileModal();
                      onOpenWishlist();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-amber-400 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 rounded-lg transition-colors"
                  >
                    <span>View Wishlist</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Deal Click History */}
              <div>
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Recent Visited Curations</span>
                </h4>
                {user.dealClickHistory && user.dealClickHistory.length > 0 ? (
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {user.dealClickHistory.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-800/80 rounded-lg text-xs"
                      >
                        <div className="truncate pr-2">
                          <span className="font-medium text-slate-200 block truncate">
                            {item.productTitle}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Tag className="w-2.5 h-2.5" />
                            {item.merchantName} • {new Date(item.clickedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center border border-dashed border-slate-800 rounded-xl text-xs text-slate-400">
                    No affiliate deals clicked yet. When you explore verified products, your visited deals will appear here for fast re-access.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-5">
              <form onSubmit={handleChangePassword} className="space-y-3.5">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                  <span>Update Account Password</span>
                </h4>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Confirm New
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new"
                      className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs rounded-xl transition-colors disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
                  <span>Change Password</span>
                </button>
              </form>

              {/* Sign out section */}
              <div className="pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-rose-950/40 hover:bg-rose-950/60 text-rose-300 hover:text-rose-200 border border-rose-800/40 rounded-xl text-xs font-medium transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out of Barhi Select</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
