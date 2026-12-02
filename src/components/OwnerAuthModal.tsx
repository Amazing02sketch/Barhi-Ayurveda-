import React, { useState } from 'react';
import { X, Lock, Unlock, Key, ShieldCheck, AlertCircle, Eye, EyeOff, Sparkles, Check } from 'lucide-react';
import { logAuthSuccess } from '../utils/activityLogs';
import { logInvalidSecretPasskeyEvent } from '../utils/security';

interface OwnerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  isOwnerUnlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onOpenPortal?: () => void;
}

const DEFAULT_OWNER_KEYS = ['tejas2026', 'tejasbhedre.in@gmail.com', 'tejas', 'owner2026'];

export const OwnerAuthModal: React.FC<OwnerAuthModalProps> = ({
  isOpen,
  onClose,
  isOwnerUnlocked,
  onUnlock,
  onLock,
  onOpenPortal,
}) => {
  const [passkeyInput, setPasskeyInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const handleVerifyPasskey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = passkeyInput.trim().toLowerCase();

    // Check stored custom passkey or defaults
    const customPasskey = (localStorage.getItem('barhiselect_admin_passkey') || '').trim().toLowerCase();

    if (DEFAULT_OWNER_KEYS.includes(cleaned) || (customPasskey && cleaned === customPasskey)) {
      localStorage.setItem('barhiselect_admin_unlocked', 'true');
      logAuthSuccess('Passkey Authentication');
      onUnlock();
      setErrorMsg('');
      setPasskeyInput('');
      onClose();
      if (onOpenPortal) {
        onOpenPortal();
      }
    } else {
      logInvalidSecretPasskeyEvent(cleaned || '[empty]', 'Incorrect owner passkey attempt in modal');
      setErrorMsg('Incorrect owner passkey. Access is restricted to the platform administrator.');
    }
  };

  const handleLockSession = () => {
    localStorage.removeItem('barhiselect_admin_unlocked');
    onLock();
    onClose();
  };

  const handleCopyOwnerLink = () => {
    const url = `${window.location.origin}/?owner=tejas`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#081220] border border-amber-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl text-white space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
          title="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
            {isOwnerUnlocked ? <Unlock className="w-6 h-6 text-amber-400" /> : <Lock className="w-6 h-6 text-amber-400" />}
          </div>
          <div>
            <h3 id="owner-modal-title" className="font-serif text-lg font-bold text-white tracking-wide flex items-center gap-2">
              <span>Owner Access Portal</span>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/35">
                Restricted
              </span>
            </h3>
            <p className="text-xs text-slate-400 font-sans">
              Curator & Administrator controls for live website
            </p>
          </div>
        </div>

        {/* Current Status Box */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 font-sans">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Live Website Mode:</span>
            {isOwnerUnlocked ? (
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold font-mono text-[11px] bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>OWNER UNLOCKED</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px] bg-white/10 border border-white/15 px-2 py-0.5 rounded-full">
                <Lock className="w-3 h-3 text-slate-400" />
                <span>PUBLIC VISITOR VIEW</span>
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {isOwnerUnlocked
              ? 'Bulk Add, Quick Add, and Operations Portal are currently visible to you. General public visitors see zero admin buttons and zero lock keys.'
              : 'Bulk Add, Quick Add, and Operations Portal are strictly locked and hidden from all public visitors to keep the website clean, fast, and secure.'}
          </p>

          <div className="pt-1.5 border-t border-white/10 grid grid-cols-2 gap-2 text-[10px] text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              <span>5-to-10 Tap Logo Gesture</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
              <span>Shortcut: Ctrl+Shift+O</span>
            </div>
          </div>
        </div>

        {/* Form or Lock Toggle */}
        {!isOwnerUnlocked ? (
          <form onSubmit={handleVerifyPasskey} className="space-y-4 font-sans">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Enter Owner Passkey:</span>
                <span className="text-[10px] text-amber-400/80 font-mono">Owner: Tejas Bhedre</span>
              </label>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passkeyInput}
                  onChange={(e) => {
                    setPasskeyInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Enter tejas2026 or owner passkey..."
                  autoFocus
                  className="w-full pl-9 pr-10 py-2.5 bg-white/5 border border-white/20 focus:border-amber-500 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
                />
                <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-1.5 text-xs text-rose-400 mt-1 font-sans">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
            >
              <Unlock className="w-4 h-4 text-slate-950" />
              <span>Unlock Bulk Add Features</span>
            </button>
          </form>
        ) : (
          <div className="space-y-3 font-sans">
            {onOpenPortal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenPortal();
                }}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-teal-500 via-emerald-500 to-amber-500 hover:brightness-110 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-teal-500/25 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Open Operations Portal (Add & Bulk Setup)</span>
              </button>
            )}

            <button
              onClick={handleLockSession}
              className="w-full py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Lock className="w-4 h-4 text-rose-400" />
              <span>Lock / Test Public Visitor View</span>
            </button>

            {/* Quick 1-Click Bookmark Link */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-amber-300">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>1-Tap Auto-Unlock Bookmark</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyOwnerLink}
                  className="text-amber-400 hover:text-white flex items-center gap-1 cursor-pointer font-bold"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <span>Copy URL</span>
                  )}
                </button>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed font-mono truncate">
                {window.location.origin}/?owner=tejas
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
