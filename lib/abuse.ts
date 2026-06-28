const RATE_LIMITS = {
  listings: { max: 5, windowMs: 60 * 60 * 1000 },
  messages: { max: 20, windowMs: 60 * 1000 },
  accountActions: { max: 3, windowMs: 24 * 60 * 60 * 1000 },
};

type RateLimitAction = keyof typeof RATE_LIMITS;

type AbuseWindow = {
  count: number;
  firstSeen: number;
};

const abuseStore = new Map<string, AbuseWindow[]>();

const getActionWindows = (key: string) => {
  const windows = abuseStore.get(key) ?? [];
  const now = Date.now();
  const action = key.split(":")[0] as RateLimitAction;
  const rateLimit = RATE_LIMITS[action];
  if (!rateLimit) {
    return windows;
  }

  const active = windows.filter((entry) => now - entry.firstSeen < rateLimit.windowMs);
  if (active.length !== windows.length) {
    abuseStore.set(key, active);
  }
  return active;
};

const recordAction = (key: string) => {
  const windows = getActionWindows(key);
  const now = Date.now();
  const action = key.split(":")[0] as RateLimitAction;
  const rateLimit = RATE_LIMITS[action];
  const last = windows[windows.length - 1];
  if (rateLimit && last && now - last.firstSeen < rateLimit.windowMs) {
    windows[windows.length - 1] = { ...last, count: last.count + 1 };
  } else {
    windows.push({ count: 1, firstSeen: now });
  }
  abuseStore.set(key, windows);
};

export const checkRateLimit = (action: RateLimitAction, identifier: string) => {
  const windows = getActionWindows(`${action}:${identifier}`);
  const now = Date.now();
  const active = windows.filter((entry) => now - entry.firstSeen < RATE_LIMITS[action].windowMs);
  if (active.length === 0) {
    return { allowed: true, remaining: RATE_LIMITS[action].max };
  }

  const total = active.reduce((sum, entry) => sum + entry.count, 0);
  const remaining = Math.max(0, RATE_LIMITS[action].max - total);
  if (total >= RATE_LIMITS[action].max) {
    return { allowed: false, remaining, retryAfterMs: RATE_LIMITS[action].windowMs };
  }

  return { allowed: true, remaining };
};

export const consumeRateLimit = (action: RateLimitAction, identifier: string) => {
  const result = checkRateLimit(action, identifier);
  if (!result.allowed) {
    return result;
  }
  recordAction(`${action}:${identifier}`);
  return result;
};

export const applyTrustScore = (trustScore: number, delta: number) => Math.max(0, Math.min(100, trustScore + delta));

export const analyzeSpamSignals = (payload: { text?: string; repeated?: boolean; rapid?: boolean }) => {
  const signals = [] as string[];
  if (payload.text && payload.text.length > 280) signals.push("long_text");
  if (payload.repeated) signals.push("repeated_content");
  if (payload.rapid) signals.push("rapid_actions");
  return signals;
};
