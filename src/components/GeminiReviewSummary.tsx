import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  ShieldCheck,
  Star,
  Clock,
  Compass,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Product, GeminiReviewSummaryData } from '../types';
import { playPopSound } from '../utils/audio';

interface GeminiReviewSummaryProps {
  product: Product;
}

export const GeminiReviewSummary: React.FC<GeminiReviewSummaryProps> = ({ product }) => {
  const [data, setData] = useState<GeminiReviewSummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pros' | 'cons'>('all');
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const cacheKey = `barhiselect_gemini_review_v1_${product.id}`;

  // Load from localStorage cache on product switch
  useEffect(() => {
    setError(null);
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setData(JSON.parse(cached));
        return;
      }
    } catch {}
    setData(null);
  }, [product.id, cacheKey]);

  const fetchReviewAnalysis = async () => {
    setIsLoading(true);
    setError(null);
    playPopSound();

    try {
      const res = await fetch('/api/gemini/review-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: product.title,
          category: product.category,
          merchantName: product.merchantName,
          rating: product.rating,
          reviewCount: product.reviewCount,
          keyTakeaways: product.knowledge?.keyTakeaways || [],
          pros: product.knowledge?.pros || [],
          cons: product.knowledge?.cons || [],
          specifications: product.knowledge?.specifications || {},
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with HTTP ${res.status}`);
      }

      const json = await res.json();
      if (!json.success || !json.data) {
        throw new Error('Invalid analysis payload received from server');
      }

      setData(json.data);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(json.data));
      } catch {}
    } catch (err: any) {
      console.error('Error fetching Gemini review summary:', err);
      setError(err.message || 'Unable to generate review intelligence summary. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopySummary = () => {
    if (!data) return;
    const textToCopy = `BarhiSelect.in Verified Review Intelligence for "${product.title}"
Overall Sentiment: ${data.overallSentiment} (${data.sentimentScore}/100)
Consensus: ${data.buyerConsensus}

Executive Summary:
${data.summary}

Top Pros from Verified Buyers:
${data.keyPros.map((p) => `• ${p.point}: ${p.highlight} (${p.mentionPercentage || 'High frequency'})`).join('\n')}

Key Cons & Caveats:
${data.keyCons.map((c) => `• ${c.point}: ${c.highlight} [Severity: ${c.severity || 'Minor'}]`).join('\n')}

30-Day Long-Term Ownership Insights:
${data.verifiedInsights.map((i) => `• ${i}`).join('\n')}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    playPopSound();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-[#0a1728]/95 to-[#050e1c]/95 overflow-hidden shadow-xl font-sans relative">
      {/* Top Banner & Header */}
      <div className="p-4 sm:p-5 border-b border-white/10 bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400/20 to-teal-400/20 border border-amber-400/30 flex items-center justify-center shrink-0 shadow-inner">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-serif text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                <span>Gemini AI Review Intelligence</span>
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
                Verified Buyer Analysis
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
              AI synthesis of {product.reviewCount ? Number(product.reviewCount).toLocaleString() : 'thousands of'} real customer experiences, teardowns & long-term feedback.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          {data && (
            <button
              onClick={handleCopySummary}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Copy synthesis to clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}

          <button
            onClick={fetchReviewAnalysis}
            disabled={isLoading}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
              isLoading
                ? 'bg-amber-500/30 text-amber-200 cursor-wait'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-black'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Analyzing...' : data ? 'Re-Analyze' : 'Analyze Customer Reviews'}</span>
          </button>

          {data && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title={isExpanded ? 'Collapse section' : 'Expand section'}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Main Body */}
      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Initial Call-To-Action (When unanalyzed) */}
          {!data && !isLoading && !error && (
            <div className="p-5 sm:p-6 rounded-xl bg-white/[0.02] border border-dashed border-white/15 text-center space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h4 className="text-sm font-bold text-white">Synthesize Verified Buyer Pros & Cons</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Click below to let Gemini analyze customer feedback across merchants, separating authentic praises from critical real-world caveats.
                </p>
              </div>
              <button
                onClick={fetchReviewAnalysis}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-amber-500/20 inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Run Gemini Review Analysis Now</span>
              </button>
            </div>
          )}

          {/* Loading Animation */}
          {isLoading && (
            <div className="py-8 px-4 text-center space-y-4">
              <div className="relative w-12 h-12 mx-auto">
                <div className="absolute inset-0 rounded-full border-2 border-amber-400/20 animate-ping" />
                <div className="w-12 h-12 rounded-full border-2 border-t-amber-400 border-r-teal-400 border-b-transparent border-l-transparent animate-spin flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <p className="text-xs font-bold text-white tracking-wide">
                  Gemini API is reading {product.reviewCount ? Number(product.reviewCount).toLocaleString() : ''} customer reviews...
                </p>
                <p className="text-[11px] text-slate-400">
                  Identifying recurring praise, daily pain points, and unboxing consensus.
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
              <div className="flex-1 space-y-2">
                <p className="font-semibold">{error}</p>
                <button
                  onClick={fetchReviewAnalysis}
                  className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Retry Analysis
                </button>
              </div>
            </div>
          )}

          {/* Analysis Results View */}
          {data && !isLoading && (
            <div className="space-y-4 animate-fade-in">
              {/* Executive Consensus Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
                {/* Score & Sentiment Meter */}
                <div className="sm:col-span-4 p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Buyer Sentiment</span>
                    <span className="text-[10px] font-mono text-teal-300 font-bold">Consensus</span>
                  </div>
                  <div className="my-2 flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-black text-amber-300 tabular-nums">
                      {data.sentimentScore}%
                    </span>
                    <span className="text-xs font-semibold text-emerald-400 flex items-center gap-0.5">
                      <ThumbsUp className="w-3 h-3" /> Favorable
                    </span>
                  </div>
                  <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-teal-400 via-amber-400 to-emerald-400 rounded-full"
                      style={{ width: `${Math.min(100, Math.max(10, data.sentimentScore))}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-300 mt-2 font-medium">
                    Verdict: <strong className="text-white">{data.overallSentiment}</strong>
                  </span>
                </div>

                {/* Buyer Consensus Quote & Summary */}
                <div className="sm:col-span-8 p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between space-y-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 font-mono flex items-center gap-1 mb-1">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>Verified Buyer Consensus</span>
                    </div>
                    <p className="text-xs sm:text-sm font-serif italic text-slate-200 leading-snug">
                      &ldquo;{data.buyerConsensus}&rdquo;
                    </p>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans pt-1 border-t border-white/10">
                    {data.summary}
                  </p>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      activeTab === 'all'
                        ? 'bg-amber-400 text-slate-950 font-black'
                        : 'text-slate-400 hover:text-white bg-white/5'
                    }`}
                  >
                    All Findings
                  </button>
                  <button
                    onClick={() => setActiveTab('pros')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                      activeTab === 'pros'
                        ? 'bg-emerald-500 text-slate-950 font-black'
                        : 'text-emerald-400 hover:text-emerald-300 bg-emerald-500/10'
                    }`}
                  >
                    <span>Pros ({data.keyPros.length})</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('cons')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                      activeTab === 'cons'
                        ? 'bg-amber-500 text-slate-950 font-black'
                        : 'text-amber-400 hover:text-amber-300 bg-amber-500/10'
                    }`}
                  >
                    <span>Cons & Watchouts ({data.keyCons.length})</span>
                  </button>
                </div>

                <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
                  Generated via Gemini 3.8 Flash
                </span>
              </div>

              {/* Pros & Cons Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Pros Column */}
                {(activeTab === 'all' || activeTab === 'pros') && (
                  <div className={`space-y-2.5 ${activeTab === 'pros' ? 'md:col-span-2' : ''}`}>
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Key Verified Pros</span>
                    </div>

                    <div className="space-y-2">
                      {data.keyPros.map((pro, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-emerald-500/[0.04] border border-emerald-500/20 hover:border-emerald-500/40 transition-colors space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              {pro.point}
                            </span>
                            {pro.mentionPercentage && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                                {pro.mentionPercentage}
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] text-slate-300 leading-relaxed font-sans pl-3">
                            {pro.highlight}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cons Column */}
                {(activeTab === 'all' || activeTab === 'cons') && (
                  <div className={`space-y-2.5 ${activeTab === 'cons' ? 'md:col-span-2' : ''}`}>
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <span>Key Caveats & What To Know</span>
                    </div>

                    <div className="space-y-2">
                      {data.keyCons.map((con, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-amber-500/[0.04] border border-amber-500/20 hover:border-amber-500/40 transition-colors space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              {con.point}
                            </span>
                            <span
                              className={`text-[9.5px] font-mono uppercase font-bold px-1.5 py-0.5 rounded shrink-0 ${
                                con.severity === 'notable'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {con.severity === 'notable' ? 'Notable Caveat' : 'Minor Nuance'}
                            </span>
                          </div>
                          <p className="text-[11.5px] text-slate-300 leading-relaxed font-sans pl-3">
                            {con.highlight}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 30-Day Long-Term Ownership Insights */}
              {data.verifiedInsights && data.verifiedInsights.length > 0 && (
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-300 font-mono">
                    <Clock className="w-3.5 h-3.5 text-teal-400" />
                    <span>30+ Days Long-Term Ownership Discoveries</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {data.verifiedInsights.map((insight, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-black/40 border border-white/5 text-[11px] text-slate-300 leading-relaxed font-sans"
                      >
                        <span className="font-mono text-teal-400 font-bold mr-1">#{idx + 1}</span>
                        {insight}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Buyer Recommendation Verdict */}
              {data.buyerRecommendation && (
                <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/10 via-teal-500/10 to-transparent border-l-2 border-amber-400 text-xs text-slate-200 font-sans flex items-start gap-2">
                  <Compass className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <p className="leading-relaxed">
                    <strong className="text-amber-300">Shopper Advisory: </strong>
                    {data.buyerRecommendation}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
