import React, { useState, useMemo } from 'react';
import {
  X,
  Sparkles,
  ArrowRight,
  RotateCcw,
  ExternalLink,
  ShoppingBag,
  Leaf,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CurrencyCode, DoshaType, Product } from '../types';
import {
  DOSHA_PROFILES,
  getProductDoshaBadge,
  getProductTraditionalUse,
  getProductIherbUrl,
} from '../utils/ayurveda';
import { getAmazonLink } from '../../lib/affiliate.js';
import { playPopSound } from '../utils/audio';

interface DoshaQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  currency: CurrencyCode;
  onBuyClick: (product: Product) => void;
  onOpenProductDetail: (product: Product) => void;
}

interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: {
    label: string;
    detail: string;
    dosha: DoshaType;
  }[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'energy',
    topic: 'Daily Energy Levels',
    question: 'How would you describe your natural energy throughout the day?',
    options: [
      {
        label: 'Fast bursts, then I tire quickly',
        detail: 'Creative spikes followed by sudden afternoon fatigue',
        dosha: 'Vata',
      },
      {
        label: 'Sharp, intense, and goal-driven',
        detail: 'Strong focus all day unless I skip meals or overwork',
        dosha: 'Pitta',
      },
      {
        label: 'Slow to start, steady stamina later',
        detail: 'Calm endurance, though mornings can feel heavy',
        dosha: 'Kapha',
      },
    ],
  },
  {
    id: 'sleep',
    topic: 'Sleep Quality',
    question: 'What does a typical night of sleep feel like for you?',
    options: [
      {
        label: 'Light or restless sleep',
        detail: 'Racing thoughts make it easy to wake up at 2–3 AM',
        dosha: 'Vata',
      },
      {
        label: 'Sound, moderate, sometimes warm',
        detail: 'I fall asleep fast unless heated or mentally stimulated',
        dosha: 'Pitta',
      },
      {
        label: 'Deep, heavy, and long sleep',
        detail: 'I love 8+ hours and still feel groggy waking up',
        dosha: 'Kapha',
      },
    ],
  },
  {
    id: 'digestion',
    topic: 'Digestion',
    question: 'How does your digestion respond to meals?',
    options: [
      {
        label: 'Variable, irregular, or prone to gas',
        detail: 'Appetite fluctuates and cold salads cause bloating',
        dosha: 'Vata',
      },
      {
        label: 'Strong, fast, or prone to acidity',
        detail: 'I get irritable ("hangry") quickly if lunch is late',
        dosha: 'Pitta',
      },
      {
        label: 'Slow, steady, and easily weighed down',
        detail: 'Heavy or rich foods leave me feeling sluggish',
        dosha: 'Kapha',
      },
    ],
  },
  {
    id: 'temperature',
    topic: 'Body Temperature Preference',
    question: 'Which climate and temperature feels best for your body?',
    options: [
      {
        label: 'I dislike cold wind and love warmth',
        detail: 'My hands and feet cool down easily; warm tea comforts me',
        dosha: 'Vata',
      },
      {
        label: 'I run warm and crave cool air',
        detail: 'Summer heat drains me; cool breezes feel refreshing',
        dosha: 'Pitta',
      },
      {
        label: 'I dislike cold, damp weather',
        detail: 'Dry, warm sunlight lifts my mood and clears heaviness',
        dosha: 'Kapha',
      },
    ],
  },
  {
    id: 'stress',
    topic: 'Stress Response',
    question: 'Under sudden pressure or busy weeks, how do you react?',
    options: [
      {
        label: 'Anxious, scattered, or overwhelmed',
        detail: 'My mind jumps across worries and feels ungrounded',
        dosha: 'Vata',
      },
      {
        label: 'Irritable, impatient, or overly intense',
        detail: 'I get frustrated quickly when plans slow down',
        dosha: 'Pitta',
      },
      {
        label: 'Withdrawn, unmotivated, or stubborn',
        detail: 'I prefer comfort routines and resist rapid change',
        dosha: 'Kapha',
      },
    ],
  },
];

export const DoshaQuizModal: React.FC<DoshaQuizModalProps> = ({
  isOpen,
  onClose,
  products,
  currency,
  onBuyClick,
  onOpenProductDetail,
}) => {
  const [step, setStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, DoshaType>>({});

  const isCompleted = step >= QUIZ_QUESTIONS.length;
  const currentQuestion = QUIZ_QUESTIONS[Math.min(step, QUIZ_QUESTIONS.length - 1)];

  const scores = useMemo(() => {
    const counts: Record<DoshaType, number> = { Vata: 0, Pitta: 0, Kapha: 0 };
    Object.values(answers).forEach((d) => {
      counts[d] += 1;
    });
    return counts;
  }, [answers]);

  const dominantDosha: DoshaType = useMemo(() => {
    const entries = (Object.entries(scores) as [DoshaType, number][]).sort(
      (a, b) => b[1] - a[1]
    );
    return entries[0]?.[0] || 'Vata';
  }, [scores]);

  const profile = DOSHA_PROFILES[dominantDosha];

  const recommendedProducts = useMemo(() => {
    const picked: Product[] = [];
    for (const cat of profile.recommendedCategories) {
      const match = products.find((p) => p.category === cat && !p.hidden);
      if (match) picked.push(match);
    }
    return picked.slice(0, 3);
  }, [products, profile]);

  const handleSelectOption = (questionId: string, dosha: DoshaType) => {
    playPopSound();
    setAnswers((prev) => ({ ...prev, [questionId]: dosha }));
    setStep((prev) => prev + 1);
  };

  const handleRetake = () => {
    playPopSound();
    setAnswers({});
    setStep(0);
  };

  if (!isOpen) return null;

  const progressPercent = isCompleted
    ? 100
    : Math.round(((step + 1) / QUIZ_QUESTIONS.length) * 100);

  return (
    <div
      id="dosha-quiz-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl my-auto bg-[#071324] text-white rounded-3xl border border-amber-500/35 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-[#06182c] via-[#09223e] to-[#06182c] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400/20 to-amber-500/25 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Leaf className="w-4.5 h-4.5 text-teal-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif font-bold text-base sm:text-lg text-white truncate">
                30-Second Dosha Discovery
              </h2>
              <p className="text-[11px] font-sans text-teal-300/90 truncate">
                {isCompleted
                  ? 'Your Personalized Ayurvedic Assessment'
                  : `Question ${step + 1} of ${QUIZ_QUESTIONS.length} · ${currentQuestion.topic}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close Dosha quiz"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-white/10 shrink-0">
          <div
            className="h-full bg-gradient-to-r from-teal-400 via-amber-400 to-amber-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <AnimatePresence mode="wait">
            {!isCompleted ? (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>{currentQuestion.topic}</span>
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug pt-1">
                    {currentQuestion.question}
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt) => {
                    const isPicked = answers[currentQuestion.id] === opt.dosha;
                    return (
                      <button
                        key={opt.dosha}
                        type="button"
                        onClick={() => handleSelectOption(currentQuestion.id, opt.dosha)}
                        className={`w-full text-left p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer group flex items-center justify-between gap-3 ${
                          isPicked
                            ? 'bg-amber-500/15 border-amber-400 shadow-md shadow-amber-500/15'
                            : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 hover:border-amber-400/50'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-sm font-sans font-bold text-white group-hover:text-amber-300 transition-colors">
                            {opt.label}
                          </div>
                          <div className="text-xs font-sans text-slate-400 leading-relaxed">
                            {opt.detail}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    );
                  })}
                </div>

                {step > 0 && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setStep((s) => Math.max(0, s - 1))}
                      className="text-xs font-sans text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
                    >
                      ← Back to previous question
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="dosha-result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28 }}
                className="space-y-5"
              >
                {/* Result Card */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#0a1d36] via-[#071529] to-[#061826] border border-amber-500/35 shadow-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${profile.badgeClass}`}
                    >
                      Dominant Dosha: {dominantDosha}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
                      <span>V: {scores.Vata}</span>
                      <span className="text-slate-600">·</span>
                      <span>P: {scores.Pitta}</span>
                      <span className="text-slate-600">·</span>
                      <span>K: {scores.Kapha}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className={`font-serif text-xl sm:text-2xl font-bold ${profile.accentClass}`}>
                      {profile.title}
                    </h3>
                    <p className="text-xs font-sans text-amber-200/80 font-medium mt-0.5">
                      {profile.subtitle}
                    </p>
                  </div>

                  {/* Concise explanation (no truncation) */}
                  <p className="text-xs sm:text-sm font-sans text-slate-200 leading-relaxed">
                    {profile.description}
                  </p>
                </div>

                {/* Recommended Herbs from Catalog */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                      <span>Curated Herbs for {dominantDosha} Balance</span>
                    </h4>
                    <span className="text-[10px] font-sans text-slate-400">
                      Traditional Picks
                    </span>
                  </div>

                  <div className="space-y-3">
                    {recommendedProducts.map((herb) => {
                      const amazonHref = getAmazonLink(herb.asin || herb.affiliateUrl, currency);
                      const iherbHref = getProductIherbUrl(herb);
                      return (
                        <div
                          key={herb.id}
                          className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-amber-400/45 transition-colors space-y-3"
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={herb.imageUrl}
                              alt={herb.title}
                              referrerPolicy="no-referrer"
                              onClick={() => {
                                onClose();
                                onOpenProductDetail(herb);
                              }}
                              className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover shrink-0 border border-white/10 cursor-pointer"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] font-sans font-semibold px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-300 border border-teal-500/30">
                                  {getProductDoshaBadge(herb)}
                                </span>
                              </div>
                              <h5
                                onClick={() => {
                                  onClose();
                                  onOpenProductDetail(herb);
                                }}
                                className="font-product-title text-sm text-white hover:text-amber-300 cursor-pointer transition-colors leading-snug"
                              >
                                {herb.title}
                              </h5>
                              <p className="text-[11px] font-sans text-slate-300 leading-relaxed">
                                <span className="text-amber-300 font-semibold">Traditional Use: </span>
                                {getProductTraditionalUse(herb)}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <a
                              href={amazonHref}
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                              onClick={(e) => {
                                e.preventDefault();
                                onBuyClick({
                                  ...herb,
                                  affiliateUrl: amazonHref,
                                  merchantName: currency === 'INR' ? 'Amazon.in (India)' : 'Amazon (USA & Global)',
                                });
                              }}
                              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-sans font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Check Price on Amazon →</span>
                            </a>

                            <a
                              href={iherbHref}
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                              className="w-full py-2 px-3 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/35 text-teal-200 font-sans font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                            >
                              <span>View on iHerb →</span>
                              <ExternalLink className="w-3 h-3 opacity-80" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Retake Button + Disclaimer */}
                <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-sans font-semibold text-amber-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake Quiz</span>
                  </button>

                  <p className="text-[11px] font-sans text-slate-400 flex items-center gap-1.5 text-center sm:text-right">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>For educational purposes only, not medical advice.</span>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
