/**
 * Client-side Sliding Window Rate Limiter
 * Protects critical application actions (checkout, authentication, and API calls)
 * from abuse, rapid double-clicks, and brute-force attempts.
 */

interface RateLimitConfig {
  maxAttempts: number;
  windowMs: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const DEFAULT_CONFIGS: Record<string, RateLimitConfig> = {
  checkout_verify: { maxAttempts: 3, windowMs: 30000 }, // Max 3 payment verifications per 30 seconds
  free_bypass: { maxAttempts: 2, windowMs: 60000 },      // Max 2 free claims per 60 seconds
  auth_attempt: { maxAttempts: 5, windowMs: 60000 },     // Max 5 login attempts per 60 seconds
  default: { maxAttempts: 10, windowMs: 60000 }
};

const getStorageKey = (actionKey: string): string => `kodex_ratelimit_${actionKey}`;

export const checkRateLimit = (
  actionKey: string,
  customConfig?: Partial<RateLimitConfig>
): RateLimitResult => {
  const config: RateLimitConfig = {
    ...(DEFAULT_CONFIGS[actionKey] || DEFAULT_CONFIGS.default),
    ...customConfig
  };

  const now = Date.now();
  const storageKey = getStorageKey(actionKey);

  let timestamps: number[] = [];
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (raw) {
      timestamps = JSON.parse(raw);
    }
  } catch {
    timestamps = [];
  }

  // Filter timestamps within the current sliding window
  timestamps = timestamps.filter((t) => now - t < config.windowMs);

  if (timestamps.length >= config.maxAttempts) {
    const oldest = timestamps[0];
    const retryAfterMs = config.windowMs - (now - oldest);
    const retryAfterSeconds = Math.max(1, Math.ceil(retryAfterMs / 1000));

    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds
    };
  }

  // Record this attempt
  timestamps.push(now);
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(timestamps));
  } catch {
    // SessionStorage full or unavailable
  }

  return {
    allowed: true,
    remaining: config.maxAttempts - timestamps.length,
    retryAfterSeconds: 0
  };
};

export const resetRateLimit = (actionKey: string): void => {
  try {
    sessionStorage.removeItem(getStorageKey(actionKey));
  } catch {
    // Ignore error
  }
};
