import React from 'react';
import { X, TrendingUp, DollarSign, MousePointerClick, ShieldCheck, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { Product, AffiliateClickLog, CurrencyCode } from '../types';
import { formatCurrencyPrice } from '../utils/currency';

interface EarningsStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  clickLogs: AffiliateClickLog[];
  currency?: CurrencyCode;
}

export const EarningsStatsModal: React.FC<EarningsStatsModalProps> = ({
  isOpen,
  onClose,
  products,
  clickLogs,
  currency = 'USD',
}) => {
  if (!isOpen) return null;

  const totalClicks = products.reduce((acc, p) => acc + (p.clicksCount || 0), 0);
  const estimatedOrders = Math.round(totalClicks * 0.038);
  const totalEstimatedRevenueUSD = products.reduce((acc, p) => {
    const orders = (p.clicksCount || 0) * 0.038;
    const commission = (p.price * (p.estimatedCommissionPercent / 100)) * orders;
    return acc + commission;
  }, 0);

  return (
    <div
      id="earnings-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="earnings-modal-card"
        className="relative w-full max-w-2xl my-6 bg-[#071324] text-white rounded-[32px] shadow-2xl border border-amber-500/30 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-white/5 px-6 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white uppercase tracking-wider font-sans">
                BarhiSelect.in Partner Analytics
              </h3>
              <p className="text-[11px] text-gray-400 font-sans">
                Real-time tracking of outbound referral clicks and international commission yields
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-xs font-sans">
                <span>Total Outbound Clicks</span>
                <MousePointerClick className="w-4 h-4 text-teal-400" />
              </div>
              <div className="font-mono text-2xl font-bold text-white tabular-nums">
                {totalClicks.toLocaleString()}
              </div>
              <div className="text-[10px] text-emerald-400 font-medium font-sans flex items-center gap-1">
                <span>+18.4% this week</span>
              </div>
            </div>

            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-xs font-sans">
                <span>Estimated Orders</span>
                <ShoppingBag className="w-4 h-4 text-amber-400" />
              </div>
              <div className="font-mono text-2xl font-bold text-white tabular-nums">
                {estimatedOrders.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-400 font-sans">
                Based on ~3.8% avg conversion
              </div>
            </div>

            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-xs font-sans">
                <span>Est. Commission</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                {formatCurrencyPrice(totalEstimatedRevenueUSD, currency)}
              </div>
              <div className="text-[10px] text-slate-400 font-sans">
                Direct merchant partner payouts
              </div>
            </div>
          </div>

          {/* Top Converting Products Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-sans">
              Top Converting Curations
            </h4>
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden divide-y divide-white/10">
              {products
                .slice()
                .sort((a, b) => (b.clicksCount || 0) - (a.clicksCount || 0))
                .slice(0, 5)
                .map((product) => {
                  const estProductRevenue =
                    (product.clicksCount || 0) *
                    0.038 *
                    (product.price * ((product.estimatedCommissionPercent || 3.5) / 100));

                  return (
                    <div key={product.id} className="p-3.5 flex items-center justify-between gap-3 text-xs font-sans">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="w-10 h-10 rounded-lg object-cover bg-black/40 border border-white/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate max-w-xs">{product.title}</div>
                          <div className="text-slate-400 text-[11px]">
                            {product.originFlag} {product.merchantName} · {product.estimatedCommissionPercent}% tier
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold text-white tabular-nums">
                          {product.clicksCount} clicks
                        </div>
                        <div className="font-mono text-emerald-400 text-[11px] tabular-nums">
                          ~{formatCurrencyPrice(estProductRevenue, currency)}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Recent Audit Click Logs */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-sans">
              Live Click Activity Ledger ({clickLogs.length})
            </h4>
            {clickLogs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 bg-white/5 rounded-2xl border border-white/10 font-sans">
                No outbound clicks logged in this active session yet. Click "Get Deal" on any product to trigger an audit record.
              </div>
            ) : (
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden max-h-48 overflow-y-auto divide-y divide-white/10 font-mono text-[11px]">
                {clickLogs.map((log) => (
                  <div key={log.id} className="p-2.5 flex items-center justify-between text-slate-300">
                    <div className="truncate max-w-sm flex items-center gap-1.5">
                      <span className="text-emerald-400">✓</span>
                      <span className="text-white font-bold">{log.merchantName}</span>
                      <span className="text-slate-400 truncate">({log.productTitle})</span>
                    </div>
                    <div className="text-slate-400 shrink-0 text-[10px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
