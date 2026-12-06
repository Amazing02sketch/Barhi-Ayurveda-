import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Scale,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { playPopSound } from '../utils/audio';

interface ProductProsConsBoxProps {
  pros: string[];
  cons: string[];
  productTitle?: string;
  variant?: 'card' | 'modal' | 'standalone';
  defaultExpanded?: boolean;
  className?: string;
}

export const ProductProsConsBox: React.FC<ProductProsConsBoxProps> = ({
  pros = [],
  cons = [],
  productTitle = 'Product',
  variant = 'modal',
  defaultExpanded = false,
  className = '',
}) => {
  const [filter, setFilter] = useState<'all' | 'pros' | 'cons'>('all');
  const [isExpanded, setIsExpanded] = useState<boolean>(
    variant === 'modal' ? true : defaultExpanded
  );
  const [isCopied, setIsCopied] = useState(false);

  const safePros = pros.length > 0 ? pros : ['High craftsmanship & verified authentic build'];
  const safeCons = cons.length > 0 ? cons : ['Premium price bracket'];

  const totalPoints = safePros.length + safeCons.length;
  const proPercentage = Math.round((safePros.length / totalPoints) * 100);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `Honest Assessment for ${productTitle}:\n\nPROS:\n${safePros
      .map((p) => `+ ${p}`)
      .join('\n')}\n\nCONS / LIMITATIONS:\n${safeCons
      .map((c) => `- ${c}`)
      .join('\n')}\n\nVia BarhiSelect.in Verified Curation`;

    navigator.clipboard.writeText(text);
    setIsCopied(true);
    playPopSound();
    setTimeout(() => setIsCopied(false), 2000);
  };

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
    playPopSound();
  };

  /* ---------------- CARD COMPACT VARIANT ---------------- */
  if (variant === 'card') {
    return (
      <div className={`w-full rounded-2xl bg-black/40 border border-white/10 overflow-hidden font-sans text-xs ${className}`}>
        {/* Compact Toggle Header */}
        <div
          onClick={toggleExpand}
          className="px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-white/[0.04] transition-colors"
          title="Click to toggle honest Pros & Cons"
        >
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-300">
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span>Honest Pros & Cons</span>
            </span>

            <div className="flex items-center gap-1 text-[10px] font-mono font-bold">
              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                +{safePros.length}
              </span>
              <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                -{safeCons.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-slate-400 text-[11px]">
            <span className="hidden xs:inline text-[10px] text-slate-500">
              {isExpanded ? 'Hide' : 'Expand'}
            </span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            )}
          </div>
        </div>

        {/* Collapsed Preview Teaser (Top 1 Pro & Top 1 Con, full readable sentences) */}
        {!isExpanded && (
          <div className="px-3 pb-2.5 pt-1 space-y-1.5 text-[11px] border-t border-white/5 bg-white/[0.01] leading-relaxed">
            <div className="flex items-start gap-1.5 text-slate-300">
              <span className="text-emerald-400 font-black shrink-0 font-mono text-[10px] mt-0.5">✓</span>
              <span className="text-slate-300">{safePros[0]}</span>
            </div>
            <div className="flex items-start gap-1.5 text-slate-400">
              <span className="text-rose-400 font-black shrink-0 font-mono text-[10px] mt-0.5">✕</span>
              <span className="text-slate-400">{safeCons[0]}</span>
            </div>
          </div>
        )}

        {/* Full Expanded View for Card */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="p-3 border-t border-white/10 bg-black/60 space-y-3"
            >
              {/* Pros List */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Key Strengths
                </span>
                <ul className="space-y-1">
                  {safePros.map((pro, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-200 leading-tight">
                      <span className="text-emerald-400 font-bold shrink-0 mt-0.5">•</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cons List */}
              <div className="space-y-1.5 pt-2 border-t border-white/5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Trade-offs
                </span>
                <ul className="space-y-1">
                  {safeCons.map((con, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-300 leading-tight">
                      <span className="text-rose-400 font-bold shrink-0 mt-0.5">•</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  /* ---------------- MODAL / STANDALONE FULL VARIANT ---------------- */
  return (
    <div
      className={`rounded-2xl sm:rounded-3xl bg-[#061426]/90 border border-amber-500/25 p-4 sm:p-6 space-y-5 shadow-xl text-white font-sans ${className}`}
    >
      {/* Box Header & Sentiment Ratio */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-serif text-base sm:text-lg font-bold text-white flex items-center gap-2 tracking-tight">
              <Scale className="w-5 h-5 text-amber-400" />
              <span>Honest Pros & Cons Dossier</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider font-semibold">
              Editorial Audit
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Unbiased breakdown of advantages, verified capabilities, and real-world limitations.
          </p>
        </div>

        {/* Action Controls: Copy & Filter Buttons */}
        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          {/* Filter Pills */}
          <div className="flex items-center p-1 rounded-xl bg-black/40 border border-white/10 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-white/15 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({totalPoints})
            </button>
            <button
              onClick={() => setFilter('pros')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                filter === 'pros'
                  ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-bold'
                  : 'text-slate-400 hover:text-emerald-300'
              }`}
            >
              Pros ({safePros.length})
            </button>
            <button
              onClick={() => setFilter('cons')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                filter === 'cons'
                  ? 'bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold'
                  : 'text-slate-400 hover:text-rose-300'
              }`}
            >
              Cons ({safeCons.length})
            </button>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs"
            title="Copy Pros & Cons Summary"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-bold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Visual Sentiment Ratio Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{safePros.length} Verified Advantages</span>
          </span>
          <span className="font-mono text-[11px] text-slate-400 font-medium">
            {proPercentage}% Positive Editorial Balance
          </span>
          <span className="text-rose-400 font-semibold flex items-center gap-1">
            <span>{safeCons.length} Known Trade-offs</span>
            <ThumbsDown className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-black/40 overflow-hidden flex border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
            style={{ width: `${proPercentage}%` }}
          />
          <div
            className="h-full bg-gradient-to-r from-rose-500 to-red-500"
            style={{ width: `${100 - proPercentage}%` }}
          />
        </div>
      </div>

      {/* Side-by-Side Pros & Cons Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* PROS COLUMN */}
        {(filter === 'all' || filter === 'pros') && (
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Key Strengths & Highlights</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {safePros.length} Pros
                </span>
              </div>

              <ul className="space-y-2.5">
                {safePros.map((pro, i) => (
                  <li
                    key={i}
                    className="p-2.5 rounded-xl bg-white/[0.02] border border-emerald-500/15 text-xs text-slate-200 flex items-start gap-2.5 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 text-xs font-mono font-bold mt-0.5">
                      ✓
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-slate-200">{pro}</p>
                      {i === 0 && (
                        <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                          Major Highlight
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 text-[11px] text-emerald-300/80 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Verify third-party COA &amp; certifications on the store listing.</span>
            </div>
          </div>
        )}

        {/* CONS COLUMN */}
        {(filter === 'all' || filter === 'cons') && (
          <div className="p-4 sm:p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-400" />
                  <span>Trade-offs & Considerations</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {safeCons.length} Cons
                </span>
              </div>

              <ul className="space-y-2.5">
                {safeCons.map((con, i) => (
                  <li
                    key={i}
                    className="p-2.5 rounded-xl bg-white/[0.02] border border-rose-500/15 text-xs text-slate-200 flex items-start gap-2.5 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-md bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 text-xs font-mono font-bold mt-0.5">
                      ✕
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-slate-300">{con}</p>
                      {i === 0 && (
                        <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300">
                          Consider Before Purchasing
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 text-[11px] text-rose-300/80 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>Full disclosure policy to prevent buyer remorse.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
