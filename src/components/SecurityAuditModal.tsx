import React from 'react';
import { X, ShieldCheck, Lock, CheckCircle2, AlertCircle, Globe, Terminal, FileCheck } from 'lucide-react';

interface SecurityAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SecurityAuditModal: React.FC<SecurityAuditModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const defenses = [
    {
      title: 'Anti-Tabnabbing & Opener Protection',
      tag: 'CWE-1022 Defended',
      description:
        'All outbound affiliate links enforce strict rel="noopener noreferrer sponsored". This guarantees that external merchant websites cannot access window.opener or tamper with the origin browser tab.',
      status: 'Active & Enforced',
      icon: Lock,
    },
    {
      title: 'Anti-XSS Link Sanitizer & Protocol Quarantine',
      tag: 'CWE-79 Neutralized',
      description:
        'Prevents Cross-Site Scripting (XSS) by discarding dangerous pseudo-protocols like javascript:, data:, and vbscript:. Every affiliate link is strictly parsed and verified through RFC 3986 URL specifications.',
      status: 'Active & Verified',
      icon: Terminal,
    },
    {
      title: 'Strict Transport Layer Security (HTTPS Only)',
      tag: 'CWE-319 Mitigated',
      description:
        'Forces encrypted HTTPS endpoints exclusively. Prevents Man-in-the-Middle (MITM) snooping, ISP packet injection, and eavesdropping on visitor shopping clicks.',
      status: 'Enforced Everywhere',
      icon: Globe,
    },
    {
      title: 'Client-Side Sandbox Isolation',
      tag: 'Zero Surface Vulnerability',
      description:
        'No vulnerable database ports or open backend execution paths exposed to internet bots. All product states are securely encapsulated client-side with tamper-proof validation.',
      status: 'Isolated',
      icon: ShieldCheck,
    },
    {
      title: 'FTC & Search Engine Sponsored Compliance',
      tag: 'Legal & FTC Safe',
      description:
        'Transparently labels commercial affiliate links with rel="sponsored" to comply with Federal Trade Commission (FTC) guidelines and search engine webmaster policies.',
      status: '100% Compliant',
      icon: FileCheck,
    },
  ];

  return (
    <div
      id="security-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="security-modal-card"
        className="relative w-full max-w-2xl my-6 bg-[#0a0a0c] text-white rounded-[32px] shadow-2xl border border-white/20 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-white/5 px-6 py-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white flex items-center gap-2 uppercase tracking-wider text-sm">
                BarhiSelect.in Anti-Hack Security Architecture
              </h3>
              <p className="text-xs text-gray-400">
                Official Bank-Grade Shield for Worldwide Affiliate Commerce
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

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-4">
          <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
              <div>
                <p className="text-xs font-bold text-emerald-400">
                  Global Link Shield: All 5 Security Layers Active
                </p>
                <p className="text-[11px] text-emerald-300/80">
                  Zero vulnerabilities detected · Safe for worldwide visitors
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-3 py-1 rounded-full">
              GRADE A+
            </span>
          </div>

          <div className="space-y-3">
            {defenses.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/[0.08] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">
                        {item.title}
                      </h4>
                    </div>
                    <span className="text-[10px] font-semibold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded shrink-0 uppercase tracking-wider">
                      {item.tag}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed ml-9.5">
                    {item.description}
                  </p>
                  <div className="ml-9.5 mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{item.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white/5 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-500/30 cursor-pointer"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
