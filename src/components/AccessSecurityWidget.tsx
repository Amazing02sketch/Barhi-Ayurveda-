import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Radio,
  Sparkles,
  Lock,
  Globe,
  Clock,
  Terminal,
  RefreshCw,
  Copy,
  Check,
  FileDown,
  AlertTriangle,
  Flame,
  Search,
  Filter,
  Eye,
  Key,
} from 'lucide-react';
import { SystemActivityLog } from '../types';
import {
  AccessSecurityAlert,
  extractIpFromLog,
  simulateSecurityProbe,
  log10TapGestureSecurityEvent,
  logInvalidSecretPasskeyEvent,
  detectClientIp,
  getCachedClientIp,
} from '../utils/security';
import { playPopSound } from '../utils/audio';

interface AccessSecurityWidgetProps {
  activityLogs: SystemActivityLog[];
  onRefreshLogs?: () => void;
  onFireToast?: (alert: AccessSecurityAlert) => void;
  className?: string;
}

export const AccessSecurityWidget: React.FC<AccessSecurityWidgetProps> = ({
  activityLogs,
  onRefreshLogs,
  onFireToast,
  className = '',
}) => {
  const [filterType, setFilterType] = useState<'all' | 'gestures' | 'invalid_keys' | 'critical'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedIp, setCopiedIp] = useState<string | null>(null);
  const [clientIp, setClientIp] = useState<string>(getCachedClientIp());
  const [isSimulating, setIsSimulating] = useState(false);
  const [internalToast, setInternalToast] = useState<string | null>(null);

  // Fetch client IP on mount
  useEffect(() => {
    detectClientIp().then((ip) => {
      if (ip) setClientIp(ip);
    });
  }, []);

  // Filter logs down to security events (suspicious attempts, 10-tap gestures, and auth events)
  const securityLogs = useMemo(() => {
    return activityLogs.filter(
      (log) =>
        log.type === 'suspicious_access' ||
        log.type === 'auth_success' ||
        log.metadata?.gestureType === '10_tap_logo' ||
        log.title?.toLowerCase().includes('gesture') ||
        log.title?.toLowerCase().includes('passkey')
    );
  }, [activityLogs]);

  // Specific 10-tap gesture logs
  const gestureLogs = useMemo(() => {
    return securityLogs.filter(
      (log) =>
        log.metadata?.gestureType === '10_tap_logo' ||
        log.title?.toLowerCase().includes('10-tap') ||
        log.title?.toLowerCase().includes('gesture') ||
        log.details?.toLowerCase().includes('10 consecutive taps')
    );
  }, [securityLogs]);

  // Invalid secret passkey logs
  const invalidPasskeyLogs = useMemo(() => {
    return securityLogs.filter(
      (log) =>
        log.type === 'suspicious_access' &&
        !log.metadata?.gestureType &&
        !log.title?.toLowerCase().includes('gesture')
    );
  }, [securityLogs]);

  // Unique IP addresses captured
  const uniqueIps = useMemo(() => {
    const ips = new Set<string>();
    securityLogs.forEach((log) => {
      const ip = extractIpFromLog(log);
      if (ip) ips.add(ip);
    });
    return Array.from(ips);
  }, [securityLogs]);

  // Threat level assessment
  const threatLevel = useMemo(() => {
    if (invalidPasskeyLogs.length === 0) {
      return {
        label: 'PERIMETER SECURE',
        color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
        icon: ShieldCheck,
      };
    }
    if (invalidPasskeyLogs.length >= 6) {
      return {
        label: 'HIGH ALERT · REPEATED PROBES',
        color: 'text-rose-400 bg-rose-500/20 border-rose-500/40 animate-pulse',
        icon: Flame,
      };
    }
    if (invalidPasskeyLogs.length >= 2) {
      return {
        label: 'ELEVATED MONITORING',
        color: 'text-amber-400 bg-amber-500/20 border-amber-500/30',
        icon: AlertTriangle,
      };
    }
    return {
      label: 'GUARDED',
      color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
      icon: ShieldAlert,
    };
  }, [invalidPasskeyLogs]);

  // Filtered log entries
  const displayedLogs = useMemo(() => {
    let result = securityLogs;

    if (filterType === 'gestures') {
      result = gestureLogs;
    } else if (filterType === 'invalid_keys') {
      result = invalidPasskeyLogs;
    } else if (filterType === 'critical') {
      result = result.filter((l) => l.severity === 'critical');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((l) => {
        const ip = extractIpFromLog(l).toLowerCase();
        const title = (l.title || '').toLowerCase();
        const details = (l.details || '').toLowerCase();
        const passkey = (l.metadata?.attemptedPasskey || '').toLowerCase();
        return ip.includes(q) || title.includes(q) || details.includes(q) || passkey.includes(q);
      });
    }

    return result;
  }, [securityLogs, filterType, searchQuery, gestureLogs, invalidPasskeyLogs]);

  const handleCopyIp = (ip: string) => {
    try {
      navigator.clipboard.writeText(ip);
      setCopiedIp(ip);
      playPopSound();
      setTimeout(() => setCopiedIp(null), 2000);
    } catch {}
  };

  const handleSimulate10Tap = async () => {
    setIsSimulating(true);
    playPopSound();
    try {
      const { log, alert } = await simulateSecurityProbe('gesture_10_tap');
      if (onRefreshLogs) onRefreshLogs();
      if (onFireToast) onFireToast(alert);
      setInternalToast(`10-Tap Gesture Alert simulated from IP ${alert.ipAddress}!`);
      setTimeout(() => setInternalToast(null), 3500);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleSimulateInvalidAccess = async () => {
    setIsSimulating(true);
    playPopSound();
    try {
      const { log, alert } = await simulateSecurityProbe('invalid_secret');
      if (onRefreshLogs) onRefreshLogs();
      if (onFireToast) onFireToast(alert);
      setInternalToast(`Invalid Secret Access Alert simulated from IP ${alert.ipAddress}!`);
      setTimeout(() => setInternalToast(null), 3500);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleExportSecurityJson = () => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      threatStatus: threatLevel.label,
      totalSecurityEvents: securityLogs.length,
      gestureTriggersCount: gestureLogs.length,
      invalidPasskeyAttemptsCount: invalidPasskeyLogs.length,
      uniqueIpCount: uniqueIps.length,
      monitoredClientIp: clientIp,
      events: securityLogs.map((l) => ({
        id: l.id,
        type: l.type,
        title: l.title,
        details: l.details,
        ipAddress: extractIpFromLog(l),
        timestamp: l.timestamp,
        severity: l.severity,
        metadata: l.metadata,
      })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `barhiselect-access-security-log-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setInternalToast('Exported Access Security Audit Log as JSON');
    setTimeout(() => setInternalToast(null), 3000);
  };

  const ThreatIcon = threatLevel.icon;

  return (
    <div
      className={`rounded-3xl bg-gradient-to-br from-[#06101e] via-[#09182d] to-[#040c18] border-2 border-amber-500/40 p-5 sm:p-7 shadow-2xl relative overflow-hidden font-sans space-y-6 ${className}`}
    >
      {/* Glow Effects */}
      <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10 border-b border-white/10 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white tracking-tight">
                  Access Security
                </h3>
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${threatLevel.color}`}
                >
                  <ThreatIcon className="w-3 h-3" />
                  <span>{threatLevel.label}</span>
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Real-time intrusion radar monitoring 10-tap logo gestures, invalid passkeys, and client IP addresses.
              </p>
            </div>
          </div>
        </div>

        {/* Live Status & Host IP Badge */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 border border-emerald-500/30 text-emerald-400 font-mono text-xs">
            <Radio className="w-3.5 h-3.5 animate-ping text-emerald-400" />
            <span className="font-bold">LIVE RADAR ACTIVE</span>
          </div>

          <div
            onClick={() => handleCopyIp(clientIp)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 font-mono text-xs cursor-pointer transition-colors"
            title="Click to copy client IP"
          >
            <Globe className="w-3.5 h-3.5 text-teal-400" />
            <span>IP:</span>
            <strong className="text-white font-bold">{clientIp}</strong>
            {copiedIp === clientIp ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3 text-slate-400" />
            )}
          </div>

          <button
            onClick={handleExportSecurityJson}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export forensic audit log"
          >
            <FileDown className="w-3.5 h-3.5 text-amber-400" />
            <span>Export Log</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 relative z-10">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase font-bold text-[10px]">10-Tap Gesture Triggers</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-mono font-black text-amber-400">{gestureLogs.length}</div>
          <p className="text-[10px] text-slate-400">Header logo tap attempts</p>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase font-bold text-[10px]">Invalid Passkey Attempts</span>
            <Lock className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-mono font-black text-rose-400">{invalidPasskeyLogs.length}</div>
          <p className="text-[10px] text-slate-400">Blocked secret access attempts</p>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase font-bold text-[10px]">Logged Unique IPs</span>
            <Globe className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-mono font-black text-teal-300">{uniqueIps.length}</div>
          <p className="text-[10px] text-slate-400">Tracked origin nodes</p>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase font-bold text-[10px]">Defense State</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-sm font-mono font-bold text-emerald-400 flex items-center gap-1.5 mt-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>100% Intercepting</span>
          </div>
          <p className="text-[10px] text-slate-400">Covert gateway locked</p>
        </div>
      </div>

      {/* Real-Time Testing & Simulation Buttons */}
      <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs relative z-10">
        <div className="flex items-center gap-2 text-slate-300">
          <Terminal className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-bold">Test Real-Time Alert Feeds:</span>
          <span className="text-slate-400 hidden sm:inline">(Fires live toast & appends IP/timestamp to log)</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            disabled={isSimulating}
            onClick={handleSimulate10Tap}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>+ Simulate 10-Tap Gesture</span>
          </button>

          <button
            type="button"
            disabled={isSimulating}
            onClick={handleSimulateInvalidAccess}
            className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md disabled:opacity-50"
          >
            <ShieldX className="w-3.5 h-3.5" />
            <span>+ Simulate Invalid Passkey</span>
          </button>

          {onRefreshLogs && (
            <button
              type="button"
              onClick={() => {
                onRefreshLogs();
                playPopSound();
              }}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Refresh security logs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Security Activity Log: Search & Filters */}
      <div className="space-y-3 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h4 className="font-serif font-bold text-sm text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-400" />
              <span>Security Activity Log (IP Addresses & Timestamps)</span>
            </h4>
            <span className="text-[10px] font-mono text-slate-400">
              ({displayedLogs.length} events)
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              All Security ({securityLogs.length})
            </button>

            <button
              onClick={() => setFilterType('gestures')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                filterType === 'gestures'
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>10-Tap Gestures ({gestureLogs.length})</span>
            </button>

            <button
              onClick={() => setFilterType('invalid_keys')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                filterType === 'invalid_keys'
                  ? 'bg-rose-500 text-white font-black'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Lock className="w-3 h-3" />
              <span>Invalid Passkeys ({invalidPasskeyLogs.length})</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search activity by IP address (e.g. 185.220), passkey, or keyword..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-black/40 border border-white/10 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60 transition-colors font-mono"
          />
        </div>

        {/* The Detailed Activity Log Table / Cards */}
        {displayedLogs.length === 0 ? (
          <div className="p-8 rounded-2xl bg-black/30 border border-white/10 text-center space-y-1.5">
            <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-xs font-bold text-white">No Matching Security Incidents</p>
            <p className="text-[11px] text-slate-400">
              Perimeter is clean. Tap "+ Simulate" above or execute a 10-tap logo gesture to see it logged here in real-time.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1 select-text">
            {displayedLogs.map((log) => {
              const logIp = extractIpFromLog(log);
              const isGesture =
                log.metadata?.gestureType === '10_tap_logo' ||
                log.title?.toLowerCase().includes('10-tap') ||
                log.title?.toLowerCase().includes('gesture');
              const isInvalidKey =
                log.type === 'suspicious_access' && !isGesture;
              const formattedDate = new Date(log.timestamp).toLocaleString();

              return (
                <div
                  key={log.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    isInvalidKey
                      ? 'bg-rose-950/20 border-rose-500/30 hover:border-rose-500/50'
                      : isGesture
                      ? 'bg-amber-950/20 border-amber-500/30 hover:border-amber-500/50'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          isInvalidKey
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : isGesture
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {isInvalidKey ? (
                          <ShieldX className="w-4 h-4" />
                        ) : isGesture ? (
                          <Sparkles className="w-4 h-4" />
                        ) : (
                          <ShieldCheck className="w-4 h-4" />
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-white">{log.title}</span>
                          <span
                            className={`text-[9px] font-mono uppercase font-bold px-1.5 py-0.5 rounded ${
                              log.severity === 'critical'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : log.severity === 'warning'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            }`}
                          >
                            {log.severity}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">{log.details}</p>
                      </div>
                    </div>

                    {/* Forensic Details: IP Address & Timestamp */}
                    <div className="flex flex-wrap sm:flex-col sm:items-end gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleCopyIp(logIp)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/50 hover:bg-white/10 border border-white/15 text-slate-200 text-[11px] font-mono font-bold transition-colors cursor-pointer"
                          title="Click to copy IP"
                        >
                          <Globe className="w-3 h-3 text-teal-400" />
                          <span>{logIp}</span>
                          {copiedIp === logIp ? (
                            <Check className="w-2.5 h-2.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-2.5 h-2.5 text-slate-400" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{formattedDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Metadata extra line if passkey was attempted */}
                  {log.metadata?.attemptedPasskey && (
                    <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Key className="w-3 h-3 text-rose-400" />
                        <span>Attempted Key:</span>
                        <code className="text-rose-300 font-bold bg-rose-500/10 px-1 py-0.5 rounded">
                          "{log.metadata.attemptedPasskey}"
                        </code>
                      </div>
                      <span className="text-emerald-400">Action: Intercepted & Blocked</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Internal feedback toast */}
      {internalToast && (
        <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-200 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>{internalToast}</span>
        </div>
      )}
    </div>
  );
};
