import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Globe, DollarSign, AlertCircle, ArrowRight, ShieldCheck, RefreshCw, Compass, Sparkles } from 'lucide-react';
import { CurrencyCode } from '../types';
import { CURRENCIES } from '../utils/currency';

interface CurrencySwitchToastProps {
  currency: CurrencyCode;
  isVisible: boolean;
  onClose: () => void;
  onOpenStandardsModal?: () => void;
  durationMs?: number;
  isAutoDetected?: boolean;
  detectionSource?: string;
  onResetAutoDetect?: () => void;
}

export const CurrencySwitchToast: React.FC<CurrencySwitchToastProps> = ({
  currency,
  isVisible,
  onClose,
  onOpenStandardsModal,
  durationMs = 7000,
  isAutoDetected = false,
  detectionSource = '',
  onResetAutoDetect,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);

  const config = CURRENCIES[currency] || CURRENCIES.USD;
  const isUSD = currency === 'USD';

  // Progress countdown and auto-dismiss
  useEffect(() => {
    if (!isVisible) {
      setProgress(100);
      return;
    }

    const intervalTime = 50; // tick every 50ms
    const step = (intervalTime / durationMs) * 100;

    const timer = setInterval(() => {
      if (!isPaused) {
        setProgress((prev) => {
          if (prev <= step) {
            clearInterval(timer);
            onClose();
            return 0;
          }
          return prev - step;
        });
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isVisible, isPaused, durationMs, onClose]);

  // Reset progress whenever currency changes
  useEffect(() => {
    if (isVisible) {
      setProgress(100);
    }
  }, [currency]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key={`currency-toast-${currency}`}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-md w-auto bg-[#071324]/95 backdrop-blur-2xl border border-amber-500/40 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden text-white font-sans"
          role="status"
          aria-live="polite"
        >
          {/* Top Iridescent Ambient Accent */}
          <div className="h-[2px] bg-gradient-to-r from-teal-400 via-amber-400 to-emerald-400 w-full" />

          <div className="p-4 space-y-3">
            {/* Header: Flag, Name & Close Button */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xl sm:text-2xl drop-shadow-sm select-none">
                  {config.flag}
                </span>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs sm:text-sm font-bold text-white font-display tracking-tight">
                      Display Currency: {config.name}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/35">
                      {config.code} ({config.symbol})
                    </span>
                    {isAutoDetected ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/35 flex items-center gap-1">
                        <Compass className="w-3 h-3 text-teal-400" />
                        <span>Auto-Detected {detectionSource ? `(${detectionSource})` : ''}</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/35 flex items-center gap-1">
                        <span>Manual Selection</span>
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center justify-between gap-2 mt-0.5 flex-wrap">
                    <div className="flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 text-teal-400 animate-spin-slow" />
                      <span>Real-Time Indicative Pricing Active</span>
                    </div>
                    {!isAutoDetected && onResetAutoDetect && (
                      <button
                        onClick={onResetAutoDetect}
                        className="text-teal-300 hover:text-teal-200 underline text-[10px] cursor-pointer"
                      >
                        Reset to Auto-Detect
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                aria-label="Dismiss currency notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Exchange Rate & Source Card */}
            <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1 font-medium">
                  <Globe className="w-3.5 h-3.5 text-teal-400" />
                  Conversion Source:
                </span>
                <span className="font-semibold text-slate-200">
                  Global Forex Mid-Market Data
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/5">
                <span className="text-slate-400">Current Benchmark:</span>
                <span className="font-mono font-bold text-amber-300">
                  {isUSD ? (
                    '1.00 USD (Base Anchor)'
                  ) : (
                    `1 USD ≈ ${config.symbol}${config.rate.toLocaleString(undefined, {
                      minimumFractionDigits: config.fractionDigits > 0 ? 2 : 0,
                      maximumFractionDigits: 2,
                    })} ${config.code}`
                  )}
                </span>
              </div>
            </div>

            {/* Bank Processing & Foreign Transaction Fee Notice */}
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-[10.5px] sm:text-[11px] text-slate-300 leading-snug">
                <p className="font-semibold text-amber-300">
                  Bank Processing & Cross-Border Fee Note
                </p>
                <p className="text-slate-300">
                  Displayed amounts are live estimates for comparison. Depending on your credit card or financial institution, a standard <strong className="text-white">1% to 2.5% foreign transaction fee</strong> or dynamic conversion margin may apply at the merchant's checkout.
                </p>
              </div>
            </div>

            {/* Footer Action Links */}
            <div className="flex items-center justify-between pt-1">
              <div className="text-[10px] text-slate-500 font-mono">
                {isPaused ? 'Auto-dismiss paused' : 'Auto-closing shortly'}
              </div>

              {onOpenStandardsModal && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenStandardsModal();
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 hover:underline cursor-pointer"
                >
                  <span>Protocol Details</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Bottom Countdown Progress Bar */}
          <div className="h-1 bg-white/10 w-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-amber-400 via-teal-400 to-emerald-400"
              style={{ width: `${progress}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
