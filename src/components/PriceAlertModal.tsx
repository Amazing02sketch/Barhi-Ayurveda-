import React, { useState, useEffect } from 'react';
import { Bell, X, Check, ShieldCheck, TrendingDown, Mail, DollarSign, AlertCircle, Globe } from 'lucide-react';
import { Product, PriceAlert, CurrencyCode } from '../types';
import { playPopSound, playChimeSound } from '../utils/audio';
import { formatCurrencyPrice, convertPrice, CURRENCIES } from '../utils/currency';

interface PriceAlertModalProps {
  product: Product | null;
  currency?: CurrencyCode;
  isOpen: boolean;
  onClose: () => void;
  onAlertCreated?: (alert: PriceAlert) => void;
}

export const PriceAlertModal: React.FC<PriceAlertModalProps> = ({
  product,
  currency = 'USD',
  isOpen,
  onClose,
  onAlertCreated,
}) => {
  const currencyConfig = CURRENCIES[currency as CurrencyCode] || CURRENCIES.USD;
  const convertedCurrent = product ? convertPrice(product.price, currency) : 0;
  const defaultTarget = Math.round(convertedCurrent * 0.9);

  const [targetPrice, setTargetPrice] = useState<number>(defaultTarget);
  const [email, setEmail] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [testNotificationActive, setTestNotificationActive] = useState(false);

  useEffect(() => {
    if (product) {
      const converted = convertPrice(product.price, currency);
      setTargetPrice(Math.round(converted * 0.9));
      setIsSuccess(false);
      setTestNotificationActive(false);
    }
  }, [product, currency, isOpen]);

  if (!isOpen || !product) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || targetPrice <= 0) return;

    playChimeSound();

    const newAlert: PriceAlert = {
      id: `alert-${Date.now()}`,
      productId: product.id,
      productTitle: product.title,
      currentPrice: convertedCurrent,
      targetPrice,
      userEmail: email.trim(),
      dateCreated: new Date().toISOString(),
      currencyCode: currency,
      currencySymbol: currencyConfig.symbol,
    };

    // Save to local storage
    try {
      const existing = JSON.parse(localStorage.getItem('barhiselect_price_alerts_v1') || '[]');
      localStorage.setItem('barhiselect_price_alerts_v1', JSON.stringify([newAlert, ...existing]));
    } catch {}

    if (onAlertCreated) onAlertCreated(newAlert);
    setIsSuccess(true);
  };

  const handleTestAlertTrigger = () => {
    playChimeSound();
    setTestNotificationActive(true);
    setTimeout(() => {
      setTestNotificationActive(false);
    }, 4500);
  };

  const currentFormatted = formatCurrencyPrice(product.price, currency);

  return (
    <div
      id="price-alert-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="price-alert-modal-card"
        className="relative w-full max-w-lg bg-[#071324] border border-amber-500/30 rounded-3xl p-6 sm:p-8 text-white shadow-2xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Bell className="w-5 h-5 text-amber-400" />
            </span>
            <div>
              <h2 className="text-lg font-bold font-serif text-white tracking-tight">
                Global Price Drop Alert
              </h2>
              <p className="text-xs text-slate-400 font-sans">
                BarhiSelect Automated 24/7 International Merchant Scanner
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Product Snapshot */}
        <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs sm:text-sm font-serif font-bold text-white truncate">
              {product.title}
            </h4>
            <div className="flex items-center gap-2 mt-1 font-mono text-xs">
              <span className="text-slate-400">Current:</span>
              <span className="font-bold text-white tabular-nums">{currentFormatted}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                {product.originFlag} {product.merchantName}
              </span>
            </div>
          </div>
        </div>

        {isSuccess ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
              <Check className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif text-white">Alert Scheduled Successfully!</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto font-sans leading-relaxed">
                We'll email <strong className="text-white">{email}</strong> immediately when{' '}
                <strong className="text-teal-300">{product.title}</strong> drops to or below{' '}
                <strong className="text-amber-300 font-mono">
                  {currencyConfig.symbol}{targetPrice.toLocaleString()}
                </strong>.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={handleTestAlertTrigger}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Send Test Notification Preview
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-teal-500 text-white hover:brightness-110 transition-all cursor-pointer"
              >
                Done
              </button>
            </div>

            {testNotificationActive && (
              <div className="mt-3 p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-left text-xs text-amber-200 animate-slideUp font-sans">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-300" />
                  <span>Preview: Price Drop Alert Triggered!</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-1">
                  "BarhiSelect: {product.title} just hit {currencyConfig.symbol}{targetPrice.toLocaleString()} at {product.merchantName}!"
                </div>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 font-sans">
                Target Price ({currency})
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(parseFloat(e.target.value) || 0)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-white font-mono font-bold text-sm focus:border-amber-500 focus:outline-none"
                  required
                />
                <span className="absolute left-3.5 top-2.5 text-slate-400 font-mono font-bold text-sm">
                  {currencyConfig.symbol}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 font-sans">
                Suggested target: 10% below current price ({currencyConfig.symbol}{defaultTarget.toLocaleString()})
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 font-sans">
                Your Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-white text-xs placeholder:text-gray-500 focus:border-amber-500 focus:outline-none font-sans"
                  required
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1 font-sans">
                Zero spam. You will only receive a notification if the price drops.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/20 text-xs text-teal-300 flex items-center gap-2 font-sans">
              <ShieldCheck className="w-4 h-4 shrink-0 text-teal-400" />
              <span>Monitors official stores across US, Europe, India, and UAE.</span>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-sans transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500 to-teal-500 text-white hover:brightness-110 font-sans transition-all cursor-pointer shadow-lg shadow-amber-500/20"
              >
                Activate Alert
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
