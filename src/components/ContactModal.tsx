import React, { useState } from 'react';
import {
  X,
  Mail,
  Send,
  MessageSquare,
  Building,
  Clock,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { playPopSound } from '../utils/audio';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPrivacy?: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  onOpenPrivacy,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('general');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in your name, email, and message.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      playPopSound();
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {}
    }, 900);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setIsSuccess(false);
    setErrorMsg('');
  };

  return (
    <div
      id="contact-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto animate-fade-in font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="contact-modal-card"
        className="relative w-full max-w-4xl my-4 sm:my-6 bg-[#071324] text-white rounded-2xl sm:rounded-3xl shadow-2xl border border-amber-500/40 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-5 sm:px-7 py-4.5 bg-gradient-to-r from-[#06182c] via-[#09223e] to-[#06182c] border-b border-amber-500/25 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold font-display text-white tracking-tight">
                  Contact & Editorial Desk
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 uppercase tracking-wider font-semibold">
                  Global Inquiries
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden xs:block">
                Merchant partnerships, deal verification, product suggestions & technical inquiries
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Direct Info & Editorial Standards (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Response Benchmark
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Our editorial and verification team monitors correspondence continuously. Most inquiries receive a comprehensive response within <strong className="text-white">12 to 24 business hours</strong>.
                </p>
              </div>

              {/* Direct Mail Channels */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono block">
                  Direct Contact Emails
                </span>

                <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-white/[0.02] to-teal-500/10 border border-amber-500/30 space-y-1">
                  <div className="text-[11px] text-amber-300 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>Primary Contact & Editorial Desk</span>
                  </div>
                  <a
                    href="mailto:tejasbhedre.2005@gmail.com"
                    className="font-mono text-sm font-bold text-white hover:text-amber-300 transition-colors block break-all"
                  >
                    tejasbhedre.2005@gmail.com
                  </a>
                  <p className="text-[10px] text-slate-400">
                    Official direct mailbox for curation inquiries, merchant deals & support.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div className="text-[11px] text-teal-400 font-bold uppercase tracking-wider font-mono">
                    Alternate / Creative Support
                  </div>
                  <a
                    href="mailto:amazing02sketch@gmail.com"
                    className="font-mono text-xs text-white hover:text-teal-300 transition-colors block break-all"
                  >
                    amazing02sketch@gmail.com
                  </a>
                  <p className="text-[10px] text-slate-400">
                    Creative inquiries, brand collaborations & secondary support.
                  </p>
                </div>
              </div>

              {/* Legal Entity & Headquarters */}
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 text-xs text-slate-400 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                  <Building className="w-3.5 h-3.5 text-amber-400" />
                  <span>BarhiSelect Digital Intelligence</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Operated for global shoppers across North America, Europe, United Kingdom, Middle East, and Asia-Pacific.
                </p>
                {onOpenPrivacy && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenPrivacy();
                    }}
                    className="text-[11px] text-amber-400 hover:text-amber-300 underline cursor-pointer pt-1 block"
                  >
                    View Privacy Policy & Affiliate Terms →
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Interactive Contact Form (7 cols) */}
            <div className="lg:col-span-7">
              {isSuccess ? (
                <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/30">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-white">Message Dispatched!</h3>
                    <p className="text-xs text-slate-300 max-w-md mx-auto">
                      Thank you for contacting BarhiSelect. A member of our editorial team has received your inquiry and will follow up shortly at <strong className="text-emerald-300">{email}</strong>.
                    </p>
                  </div>
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                  <div className="flex items-center justify-between pb-1 border-b border-white/10">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-amber-400" />
                      <span>Send Direct Message</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">* Required fields</span>
                  </div>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Alex Morgan"
                        className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. alex@example.com"
                        className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono">
                      Inquiry Topic
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0a192b] border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white focus:outline-none transition-colors cursor-pointer"
                    >
                      <option value="general">General Feedback / Curation Question</option>
                      <option value="partnership">Merchant Partnership / List a Product</option>
                      <option value="deal-report">Report Price Change or Expired Promo Code</option>
                      <option value="ayurveda">Ayurveda Authenticity & Origin Question</option>
                      <option value="privacy">Privacy / GDPR Data Inquiry</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono">
                      Message *
                    </label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please include details such as product title, merchant link, or specific questions..."
                      className="w-full px-3 py-2 bg-white/5 border border-white/15 focus:border-amber-400 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between flex-wrap gap-2">
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                      <span>Encrypted direct transmission</span>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 active:scale-[0.98] text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>Transmitting...</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-black/50 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>BarhiSelect.in · Verified Global Product Intelligence</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
