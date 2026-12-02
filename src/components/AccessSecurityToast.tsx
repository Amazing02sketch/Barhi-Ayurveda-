import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, ShieldX, Sparkles, X, Globe, Clock, Radio } from 'lucide-react';
import { AccessSecurityAlert } from '../utils/security';

interface AccessSecurityToastProps {
  alert: AccessSecurityAlert | null;
  onDismiss: () => void;
}

export const AccessSecurityToast: React.FC<AccessSecurityToastProps> = ({ alert, onDismiss }) => {
  if (!alert) return null;

  const isGesture = alert.type === 'gesture_10_tap';
  const isInvalid = alert.type === 'invalid_secret';

  const borderColor = isInvalid
    ? 'border-rose-500/80 shadow-rose-950/50'
    : 'border-amber-500/80 shadow-amber-950/50';

  const badgeBg = isInvalid
    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
    : 'bg-amber-500/20 text-amber-300 border-amber-500/40';

  return (
    <AnimatePresence>
      <motion.div
        key={alert.id}
        initial={{ opacity: 0, y: -40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] max-w-lg w-[92vw] sm:w-auto"
      >
        <div
          className={`relative rounded-2xl bg-[#071324]/95 backdrop-blur-xl border-2 ${borderColor} p-4 sm:p-5 shadow-2xl text-white font-sans space-y-3 ring-1 ring-white/10`}
        >
          {/* Top Bar with Icon & Title */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-inner ${
                  isInvalid
                    ? 'bg-rose-500/20 border border-rose-500/50 text-rose-400'
                    : 'bg-amber-500/20 border border-amber-500/50 text-amber-400'
                }`}
              >
                {isInvalid ? (
                  <ShieldX className="w-5 h-5 animate-pulse" />
                ) : isGesture ? (
                  <Sparkles className="w-5 h-5 animate-spin" />
                ) : (
                  <ShieldAlert className="w-5 h-5" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif font-black text-sm tracking-wide text-white">
                    Access Security Alert
                  </span>
                  <span
                    className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${badgeBg}`}
                  >
                    {isInvalid ? 'Invalid Access Blocked' : '10-Tap Gesture Intercepted'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-200 mt-0.5">{alert.title}</p>
              </div>
            </div>

            <button
              onClick={onDismiss}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              title="Dismiss Alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Details / Message */}
          <div className="text-xs text-slate-300 leading-relaxed bg-white/5 rounded-xl p-2.5 border border-white/10">
            {alert.details || alert.message}
          </div>

          {/* Forensic Badges: IP Address & Timestamp */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10 text-[11px] font-mono">
            <div className="flex items-center gap-1.5 text-rose-300 bg-rose-500/10 border border-rose-500/25 px-2.5 py-1 rounded-lg">
              <Globe className="w-3.5 h-3.5 text-rose-400" />
              <span>IP Address:</span>
              <strong className="text-white font-bold">{alert.ipAddress}</strong>
            </div>

            <div className="flex items-center gap-1.5 text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-lg">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Timestamp:</span>
              <span className="text-slate-200">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>

          {/* Status strip */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span className="flex items-center gap-1 text-emerald-400">
              <Radio className="w-3 h-3 animate-ping" />
              Recorded in Activity Audit Log
            </span>
            <span className="text-slate-500">Auto-dismiss in 6s</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
