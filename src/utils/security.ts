import { SystemActivityLog } from '../types';
import { createActivityLog, getStoredActivityLogs } from './activityLogs';

export interface AccessSecurityAlert {
  id: string;
  type: 'gesture_10_tap' | 'invalid_secret' | 'suspicious_probe';
  title: string;
  message: string;
  ipAddress: string;
  timestamp: string;
  severity: 'critical' | 'warning' | 'info';
  details?: string;
  passkeyAttempted?: string;
}

const SECURITY_ALERT_EVENT = 'barhiselect:access_security_alert';
let cachedClientIp: string | null = null;

// Pool of realistic sample IP addresses for diversity in security simulations & auditing
const SIMULATED_ATTACK_IPS = [
  '185.220.101.42', // Tor Exit Node
  '194.26.29.112',  // Hosting Provider ASN
  '91.240.118.230',  // Automated Scanner Range
  '45.33.32.156',   // Headless Chromium Cluster
  '198.51.100.44',  // Datacenter Range
  '185.190.141.1',  // Proxy Node
  '157.240.22.35',  // Meta / Edge CDN
  '104.28.19.45',   // Cloudflare Worker Probe
  '162.247.74.200', // Exit Gateway
  '203.0.113.195',  // Regional Scanner
];

/**
 * Synchronously retrieves the last known client IP or an initial default.
 */
export const getCachedClientIp = (): string => {
  if (cachedClientIp) return cachedClientIp;
  try {
    const stored = sessionStorage.getItem('barhiselect_client_ip');
    if (stored) {
      cachedClientIp = stored;
      return stored;
    }
  } catch {}
  return '127.0.0.1';
};

/**
 * Resolves the real client IP address from the backend /api/security/client-ip route.
 */
export const detectClientIp = async (): Promise<string> => {
  if (cachedClientIp && cachedClientIp !== '127.0.0.1') {
    return cachedClientIp;
  }

  try {
    const res = await fetch('/api/security/client-ip', {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.ip) {
        cachedClientIp = data.ip;
        try {
          sessionStorage.setItem('barhiselect_client_ip', data.ip);
        } catch {}
        return data.ip;
      }
    }
  } catch {
    // If backend route is temporarily unreachable, fallback to cached
  }

  const fallback = cachedClientIp || '127.0.0.1';
  cachedClientIp = fallback;
  return fallback;
};

// Initiate background resolution on initial module evaluation
if (typeof window !== 'undefined') {
  detectClientIp().catch(() => {});
}

/**
 * Dispatches a real-time security alert event for toast components and dashboard widgets.
 */
export const dispatchAccessSecurityAlert = (alert: AccessSecurityAlert): void => {
  if (typeof window === 'undefined') return;
  try {
    const event = new CustomEvent(SECURITY_ALERT_EVENT, { detail: alert });
    window.dispatchEvent(event);
  } catch (err) {
    console.error('Failed to dispatch security alert event:', err);
  }
};

/**
 * Subscribes to real-time security alerts. Returns an unsubscribe function.
 */
export const subscribeToSecurityAlerts = (
  listener: (alert: AccessSecurityAlert) => void
): (() => void) => {
  if (typeof window === 'undefined') return () => {};

  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<AccessSecurityAlert>;
    if (customEvent.detail) {
      listener(customEvent.detail);
    }
  };

  window.addEventListener(SECURITY_ALERT_EVENT, handler);
  return () => {
    window.removeEventListener(SECURITY_ALERT_EVENT, handler);
  };
};

/**
 * Helper to reliably extract the IP address from any SystemActivityLog entry.
 */
export const extractIpFromLog = (log: SystemActivityLog): string => {
  if (log.metadata?.ipAddress) {
    return log.metadata.ipAddress;
  }
  if (log.metadata?.clientInfo) {
    const match = log.metadata.clientInfo.match(
      /(?:IP\s*|ip\s*|:\s*|from\s*)(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/i
    );
    if (match) return match[1];
  }
  return '127.0.0.1';
};

/**
 * Records a 10-Tap Logo Gesture detection, creates an activity log with IP & timestamp,
 * and fires the real-time toast alert.
 */
export const log10TapGestureSecurityEvent = async (
  customIp?: string
): Promise<{ log: SystemActivityLog; alert: AccessSecurityAlert }> => {
  const ip = customIp || (await detectClientIp()) || getCachedClientIp();
  const timestamp = new Date().toISOString();
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown Client';

  const log = createActivityLog({
    type: 'suspicious_access',
    title: '10-Tap Logo Gesture Detected',
    details: `10 consecutive taps detected on top-left BarhiSelect header logo from IP ${ip}. Covert owner authentication prompt challenged.`,
    severity: 'warning',
    timestamp,
    metadata: {
      ipAddress: ip,
      clientInfo: `Client IP ${ip} (${userAgent.slice(0, 60)})`,
      gestureType: '10_tap_logo',
      tapCount: 10,
      reason: 'Secret 10-Tap Logo Gesture Triggered',
    },
  });

  const alert: AccessSecurityAlert = {
    id: `alert-gesture-${Date.now()}`,
    type: 'gesture_10_tap',
    title: '10-Tap Logo Gesture Detected',
    message: `Secret 10-tap gesture detected from IP ${ip} at ${new Date(timestamp).toLocaleTimeString()}`,
    ipAddress: ip,
    timestamp,
    severity: 'warning',
    details: 'Covert Owner Gateway invoked via 10 consecutive taps on top-left brand logo.',
  };

  dispatchAccessSecurityAlert(alert);
  return { log, alert };
};

/**
 * Records an Invalid Secret Passkey Access detection, creates an activity log with IP & timestamp,
 * and fires the real-time toast alert.
 */
export const logInvalidSecretPasskeyEvent = async (
  attemptedPasskey: string,
  reason: string = 'Incorrect owner passkey entered',
  customIp?: string
): Promise<{ log: SystemActivityLog; alert: AccessSecurityAlert }> => {
  const ip = customIp || (await detectClientIp()) || getCachedClientIp();
  const timestamp = new Date().toISOString();
  const maskedKey = attemptedPasskey
    ? attemptedPasskey.length > 2
      ? `${attemptedPasskey.slice(0, 2)}***`
      : '***'
    : '[empty]';
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown Client';

  const log = createActivityLog({
    type: 'suspicious_access',
    title: 'Invalid Secret Passkey Access Flagged',
    details: `Unauthorized passkey attempted in Owner Portal: "${attemptedPasskey || '[empty]'}". Rejected by cryptographic comparator.`,
    severity: 'critical',
    timestamp,
    metadata: {
      ipAddress: ip,
      attemptedPasskey,
      clientInfo: `Client IP ${ip} (${userAgent.slice(0, 60)})`,
      reason,
    },
  });

  const alert: AccessSecurityAlert = {
    id: `alert-invalid-${Date.now()}`,
    type: 'invalid_secret',
    title: 'Invalid Secret Access Attempted',
    message: `Unauthorized passkey "${maskedKey}" rejected from IP ${ip} at ${new Date(timestamp).toLocaleTimeString()}`,
    ipAddress: ip,
    timestamp,
    severity: 'critical',
    details: reason,
    passkeyAttempted: attemptedPasskey,
  };

  dispatchAccessSecurityAlert(alert);
  return { log, alert };
};

/**
 * Simulates a security probe for live testing of the Access Security widget and alerts.
 */
export const simulateSecurityProbe = async (
  type: 'gesture_10_tap' | 'invalid_secret'
): Promise<{ log: SystemActivityLog; alert: AccessSecurityAlert }> => {
  const randomIp =
    SIMULATED_ATTACK_IPS[Math.floor(Math.random() * SIMULATED_ATTACK_IPS.length)];

  if (type === 'gesture_10_tap') {
    return log10TapGestureSecurityEvent(randomIp);
  } else {
    const testBadKeys = [
      'admin123',
      'password99',
      'root_shell',
      'tejas_guess',
      'secret2026',
      '12345678',
      'barhiselect_admin',
    ];
    const pickedKey = testBadKeys[Math.floor(Math.random() * testBadKeys.length)];
    return logInvalidSecretPasskeyEvent(
      pickedKey,
      'Automated dictionary/probe simulation',
      randomIp
    );
  }
};

export const SECURE_AFFILIATE_LINK_REL = 'noopener noreferrer nofollow';

export interface UrlSecurityCheckResult {
  isValid: boolean;
  sanitizedUrl: string;
  domain?: string;
  isHttps: boolean;
  warnings?: string[];
}

export const validateAndSanitizeAffiliateUrl = (url: string): UrlSecurityCheckResult => {
  if (!url || typeof url !== 'string') {
    return { isValid: false, sanitizedUrl: '', isHttps: false, warnings: ['Empty URL'] };
  }
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isHttp = parsed.protocol === 'http:';
    if (!isHttps && !isHttp) {
      return { isValid: false, sanitizedUrl: '', isHttps: false, warnings: ['Invalid protocol'] };
    }
    return {
      isValid: true,
      sanitizedUrl: parsed.toString(),
      domain: parsed.hostname.replace(/^www\./, ''),
      isHttps,
    };
  } catch {
    return { isValid: false, sanitizedUrl: trimmed, isHttps: false, warnings: ['Invalid URL format'] };
  }
};
