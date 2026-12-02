import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Radio,
  Zap,
  Terminal,
  Clock,
  Eye,
  Key,
  Flame,
  CheckCircle2,
  Download,
  RotateCcw,
} from 'lucide-react';
import { SystemActivityLog } from '../types';
import { playPopSound } from '../utils/audio';
import { logSuspiciousAttempt } from '../utils/activityLogs';

interface SecurityEventSummaryCardProps {
  activityLogs: SystemActivityLog[];
  onRefreshLogs?: () => void;
  className?: string;
}

interface TimeBucketData {
  timeKey: string;
  label: string;
  suspicious: number;
  verified: number;
  total: number;
  passkeys: string[];
}

interface PatternAnalysis {
  passkey: string;
  count: number;
  lastAttempt: string;
  category: 'Dictionary Attack' | 'Targeted Guess' | 'Numeric Brute-force' | 'Custom Probe';
  severity: 'critical' | 'warning' | 'info';
  clientIp?: string;
}

export const SecurityEventSummaryCard: React.FC<SecurityEventSummaryCardProps> = ({
  activityLogs,
  onRefreshLogs,
  className = '',
}) => {
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('7d');
  const [selectedPatternKey, setSelectedPatternKey] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string>('');

  // Extract all security events (suspicious attempts and auth successes)
  const securityEvents = useMemo(() => {
    return activityLogs.filter(
      (log) => log.type === 'suspicious_access' || log.type === 'auth_success'
    );
  }, [activityLogs]);

  const suspiciousLogs = useMemo(() => {
    return activityLogs.filter((log) => log.type === 'suspicious_access');
  }, [activityLogs]);

  const verifiedLogs = useMemo(() => {
    return activityLogs.filter((log) => log.type === 'auth_success');
  }, [activityLogs]);

  // Generate Recharts Bucket Data based on selected timeRange
  const chartData: TimeBucketData[] = useMemo(() => {
    const now = new Date();

    if (timeRange === '24h') {
      // 6 intervals of 4 hours
      const buckets: TimeBucketData[] = [];
      for (let i = 5; i >= 0; i--) {
        const bucketEnd = new Date(now.getTime() - i * 4 * 3600 * 1000);
        const bucketStart = new Date(now.getTime() - (i + 1) * 4 * 3600 * 1000);
        const hours = String(bucketEnd.getUTCHours()).padStart(2, '0') + ':00';
        const label = i === 0 ? 'Now' : `${hours} UTC`;

        const inBucket = securityEvents.filter((log) => {
          const logTime = new Date(log.timestamp).getTime();
          return logTime > bucketStart.getTime() && logTime <= bucketEnd.getTime();
        });

        const suspiciousInBucket = inBucket.filter((l) => l.type === 'suspicious_access');
        const verifiedInBucket = inBucket.filter((l) => l.type === 'auth_success');

        const passkeys = suspiciousInBucket
          .map((l) => l.metadata?.attemptedPasskey || '')
          .filter(Boolean);

        buckets.push({
          timeKey: bucketEnd.toISOString(),
          label,
          suspicious: suspiciousInBucket.length,
          verified: verifiedInBucket.length,
          total: inBucket.length,
          passkeys: Array.from(new Set(passkeys)),
        });
      }
      return buckets;
    }

    if (timeRange === '7d') {
      // Last 7 days bucketed by day
      const buckets: TimeBucketData[] = [];
      for (let i = 6; i >= 0; i--) {
        const targetDate = new Date(now);
        targetDate.setDate(targetDate.getDate() - i);
        targetDate.setUTCHours(0, 0, 0, 0);

        const nextDate = new Date(targetDate);
        nextDate.setDate(nextDate.getDate() + 1);

        const dayName =
          i === 0
            ? 'Today'
            : targetDate.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });

        const inBucket = securityEvents.filter((log) => {
          const logTime = new Date(log.timestamp).getTime();
          return logTime >= targetDate.getTime() && logTime < nextDate.getTime();
        });

        const suspiciousInBucket = inBucket.filter((l) => l.type === 'suspicious_access');
        const verifiedInBucket = inBucket.filter((l) => l.type === 'auth_success');

        const passkeys = suspiciousInBucket
          .map((l) => l.metadata?.attemptedPasskey || '')
          .filter(Boolean);

        buckets.push({
          timeKey: targetDate.toISOString(),
          label: dayName,
          suspicious: suspiciousInBucket.length,
          verified: verifiedInBucket.length,
          total: inBucket.length,
          passkeys: Array.from(new Set(passkeys)),
        });
      }
      return buckets;
    }

    // 30 days: 6 buckets of 5 days
    const buckets: TimeBucketData[] = [];
    for (let i = 5; i >= 0; i--) {
      const bucketEnd = new Date(now.getTime() - i * 5 * 24 * 3600 * 1000);
      const bucketStart = new Date(now.getTime() - (i + 1) * 5 * 24 * 3600 * 1000);
      const label =
        i === 0
          ? 'Recent 5d'
          : `${bucketStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${bucketEnd.getDate()}`;

      const inBucket = securityEvents.filter((log) => {
        const logTime = new Date(log.timestamp).getTime();
        return logTime > bucketStart.getTime() && logTime <= bucketEnd.getTime();
      });

      const suspiciousInBucket = inBucket.filter((l) => l.type === 'suspicious_access');
      const verifiedInBucket = inBucket.filter((l) => l.type === 'auth_success');

      const passkeys = suspiciousInBucket
        .map((l) => l.metadata?.attemptedPasskey || '')
        .filter(Boolean);

      buckets.push({
        timeKey: bucketEnd.toISOString(),
        label,
        suspicious: suspiciousInBucket.length,
        verified: verifiedInBucket.length,
        total: inBucket.length,
        passkeys: Array.from(new Set(passkeys)),
      });
    }
    return buckets;
  }, [securityEvents, timeRange]);

  // Aggregate and detect recurring failed login patterns
  const patternAnalysis: PatternAnalysis[] = useMemo(() => {
    const keyMap = new Map<
      string,
      { count: number; lastAttempt: string; clientInfo?: string; reason?: string }
    >();

    suspiciousLogs.forEach((log) => {
      const rawKey = log.metadata?.attemptedPasskey || 'unknown';
      const cleanKey = rawKey.toLowerCase().trim();
      const existing = keyMap.get(cleanKey);
      if (existing) {
        existing.count += 1;
        if (new Date(log.timestamp) > new Date(existing.lastAttempt)) {
          existing.lastAttempt = log.timestamp;
          existing.clientInfo = log.metadata?.clientInfo || existing.clientInfo;
        }
      } else {
        keyMap.set(cleanKey, {
          count: 1,
          lastAttempt: log.timestamp,
          clientInfo: log.metadata?.clientInfo,
          reason: log.metadata?.reason,
        });
      }
    });

    const results: PatternAnalysis[] = [];

    keyMap.forEach((val, key) => {
      let category: PatternAnalysis['category'] = 'Custom Probe';
      let severity: PatternAnalysis['severity'] = 'warning';

      const commonDict = ['admin', 'admin123', 'password', 'root', '123456', 'qwerty', 'secret', 'admin2026'];
      const targetedNames = ['tejas', 'tejasbhedre', 'owner', 'master', 'tejas2026'];
      const numericOnly = /^[0-9]+$/.test(key);

      if (commonDict.some((d) => key.includes(d))) {
        category = 'Dictionary Attack';
        severity = 'critical';
      } else if (targetedNames.some((t) => key.includes(t))) {
        category = 'Targeted Guess';
        severity = 'warning';
      } else if (numericOnly) {
        category = 'Numeric Brute-force';
        severity = 'critical';
      }

      results.push({
        passkey: key,
        count: val.count,
        lastAttempt: val.lastAttempt,
        category,
        severity,
        clientIp: val.clientInfo,
      });
    });

    // Sort by attempt count descending, then recent timestamp
    return results.sort((a, b) => b.count - a.count || new Date(b.lastAttempt).getTime() - new Date(a.lastAttempt).getTime());
  }, [suspiciousLogs]);

  // High-Risk Burst Detection: clusters within 5 minutes
  const burstAttackClusters = useMemo(() => {
    let bursts = 0;
    const sorted = [...suspiciousLogs].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    for (let i = 1; i < sorted.length; i++) {
      const diff = new Date(sorted[i].timestamp).getTime() - new Date(sorted[i - 1].timestamp).getTime();
      if (diff <= 5 * 60 * 1000) {
        bursts++;
      }
    }
    return bursts;
  }, [suspiciousLogs]);

  // Overall Threat Level Heuristic
  const threatLevel = useMemo(() => {
    if (suspiciousLogs.length === 0) return { label: 'LOW', color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' };
    if (burstAttackClusters > 2 || suspiciousLogs.length >= 8) {
      return { label: 'ELEVATED / BURST DETECTED', color: 'text-rose-400 bg-rose-500/20 border-rose-500/40 animate-pulse' };
    }
    if (suspiciousLogs.length >= 3) {
      return { label: 'MODERATE', color: 'text-amber-400 bg-amber-500/20 border-amber-500/30' };
    }
    return { label: 'GUARDED', color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30' };
  }, [suspiciousLogs, burstAttackClusters]);

  // Handler: Simulate Test Probe
  const handleSimulateProbe = () => {
    const testKeys = ['admin123', 'root_shell', 'password99', 'tejas_guess', '12345678'];
    const chosen = testKeys[Math.floor(Math.random() * testKeys.length)];
    playPopSound();
    logSuspiciousAttempt(chosen, 'Simulated Defense Drill Probe');
    if (onRefreshLogs) {
      onRefreshLogs();
    }
    setActionToast(`Simulated Probe Logged: Key "${chosen}" blocked by Defense Suite`);
    setTimeout(() => setActionToast(''), 3500);
  };

  // Handler: Export Security Report
  const handleExportSecurityReport = () => {
    const report = {
      reportDate: new Date().toISOString(),
      threatLevel: threatLevel.label,
      totalSuspiciousAttempts: suspiciousLogs.length,
      totalVerifiedLogins: verifiedLogs.length,
      burstAttackEvents: burstAttackClusters,
      patternsIdentified: patternAnalysis,
      eventLog: securityEvents,
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
    const anchor = document.createElement('a');
    anchor.setAttribute('href', dataStr);
    anchor.setAttribute('download', `barhiselect-security-incident-report-${Date.now()}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setActionToast('Exported Forensic Security Incident Report');
    setTimeout(() => setActionToast(''), 3000);
  };

  return (
    <div
      className={`rounded-3xl bg-gradient-to-br from-[#071324] via-[#091b30] to-[#040d1a] border border-amber-500/30 p-5 sm:p-7 shadow-2xl relative overflow-hidden font-sans space-y-6 ${className}`}
    >
      {/* Decorative cyber backdrop glow */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shadow-md">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white tracking-tight">
                  Security Event Summary & Intrusion Defense
                </h3>
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${threatLevel.color}`}
                >
                  {threatLevel.label}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Visualized frequency of suspicious owner portal passkey submissions & automated credential brute-force attacks.
              </p>
            </div>
          </div>
        </div>

        {/* Top Controls & Time Range Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Time range selector */}
          <div className="flex items-center bg-black/50 p-1 rounded-xl border border-white/10">
            {(['24h', '7d', '30d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => {
                  setTimeRange(range);
                  playPopSound();
                }}
                className={`px-3 py-1 text-xs font-mono font-bold rounded-lg transition-all cursor-pointer ${
                  timeRange === range
                    ? 'bg-rose-500 text-white shadow-sm font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          {/* Test Probe button */}
          <button
            onClick={handleSimulateProbe}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-rose-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            title="Simulate a test passkey failure to verify telemetry alarms"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Simulate Probe</span>
          </button>

          {/* Export Report button */}
          <button
            onClick={handleExportSecurityReport}
            className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            title="Download full JSON forensic report"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export Audit</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase">
            <span>Suspicious Probes</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <span className="text-2xl font-black font-mono text-rose-400 mt-1 tabular-nums">
            {suspiciousLogs.length}
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5">Blocked passkey attempts</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase">
            <span>Verified Logins</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-black font-mono text-emerald-300 mt-1 tabular-nums">
            {verifiedLogs.length}
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5">Authorized sessions</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase">
            <span>Unique Signatures</span>
            <Key className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-2xl font-black font-mono text-amber-300 mt-1 tabular-nums">
            {patternAnalysis.length}
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5">Distinct keys tried</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase">
            <span>Burst Clusters</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <span className="text-2xl font-black font-mono text-orange-400 mt-1 tabular-nums">
            {burstAttackClusters}
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5">&lt;5 min rapid attempts</span>
        </div>
      </div>

      {/* Recharts Bar Chart: Frequency of Suspicious Access Over Time */}
      <div className="p-4 sm:p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-400 animate-pulse" />
            <h4 className="font-bold text-xs sm:text-sm text-white">
              Suspicious Attempt Frequency Over Time ({timeRange.toUpperCase()})
            </h4>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-500" />
              <span>Blocked Probes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500" />
              <span>Verified Logins</span>
            </div>
          </div>
        </div>

        {/* The Recharts Container */}
        <div className="h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="securityRoseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#be123c" stopOpacity={0.45} />
                </linearGradient>
                <linearGradient id="securityEmeraldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#059669" stopOpacity={0.35} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#ffffff12" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                allowDecimals={false}
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as TimeBucketData;
                    return (
                      <div className="p-3 bg-[#050e1c] border border-amber-500/40 rounded-xl shadow-2xl text-xs space-y-1.5 font-sans min-w-[200px]">
                        <div className="font-mono font-bold text-amber-300 text-[11px] border-b border-white/10 pb-1">
                          Timeline Window: {label}
                        </div>
                        <div className="flex items-center justify-between font-mono">
                          <span className="text-rose-400 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            Blocked Probes:
                          </span>
                          <strong className="text-white text-sm">{data.suspicious}</strong>
                        </div>
                        <div className="flex items-center justify-between font-mono">
                          <span className="text-emerald-400 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Verified Logins:
                          </span>
                          <strong className="text-white text-sm">{data.verified}</strong>
                        </div>
                        {data.passkeys.length > 0 && (
                          <div className="pt-1 border-t border-white/10 text-[10px] text-slate-400">
                            <span className="block font-bold text-slate-300">Attempted Keys:</span>
                            <span className="font-mono text-rose-300 truncate block">
                              {data.passkeys.join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="suspicious"
                name="Suspicious Probes"
                fill="url(#securityRoseGradient)"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="verified"
                name="Verified Logins"
                fill="url(#securityEmeraldGradient)"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Forensic Intelligence: Failed Login Pattern Highlights */}
      <div className="space-y-3 relative z-10">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm text-white flex items-center gap-2">
            <Terminal className="w-4 h-4 text-amber-400" />
            <span>Detected Failed Login Patterns & Threat Signatures</span>
          </h4>
          <span className="text-xs text-slate-400 font-mono">
            {patternAnalysis.length} Signatures Identified
          </span>
        </div>

        {patternAnalysis.length === 0 ? (
          <div className="p-6 rounded-2xl bg-black/30 border border-white/10 text-center space-y-1">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
            <p className="text-xs font-bold text-slate-200">Zero Suspicious Login Patterns</p>
            <p className="text-[11px] text-slate-500">
              No unauthorized passkey submissions have been logged. Covert gateway is pristine.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {patternAnalysis.slice(0, 6).map((item) => {
              const isSelected = selectedPatternKey === item.passkey;
              return (
                <div
                  key={item.passkey}
                  onClick={() => setSelectedPatternKey(isSelected ? null : item.passkey)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-rose-950/40 border-rose-400 ring-1 ring-rose-400'
                      : 'bg-black/40 border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400">
                        {item.category}
                      </span>
                      <div className="mt-1.5 flex items-baseline gap-1.5">
                        <code className="text-sm font-mono font-bold text-rose-300 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                          "{item.passkey}"
                        </code>
                        <span className="text-[11px] font-mono text-slate-400">
                          ({item.count} attempt{item.count > 1 ? 's' : ''})
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                        item.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {item.severity}
                    </span>
                  </div>

                  {item.clientIp && (
                    <p className="text-[10px] text-slate-500 font-mono truncate mt-2">
                      Origin: {item.clientIp}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-2 mt-2 border-t border-white/5">
                    <span>Last: {new Date(item.lastAttempt).toLocaleTimeString()}</span>
                    <span className="text-teal-400 font-bold">100% Intercepted</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Defense Shield Status Strip */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-300">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Covert Rate Limiting: <strong className="text-white">Active (3s Tarpit Delay)</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Zero Account Enumeration: <strong className="text-white">Enforced</strong>
            </span>
          </div>
        </div>

        <div className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 self-start sm:self-auto flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Admin Boundary Shielded</span>
        </div>
      </div>

      {actionToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 border border-rose-500/50 text-rose-300 text-xs font-bold shadow-2xl flex items-center gap-2 backdrop-blur-md animate-fadeIn">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <span>{actionToast}</span>
        </div>
      )}
    </div>
  );
};
