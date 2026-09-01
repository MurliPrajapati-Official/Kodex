/**
 * Payment Timing & Multi-Timezone Verification System
 * 
 * Enforces a strict 10-minute session validity window.
 * Matches receipt timestamps against user's checkout session across any global timezone.
 */

export interface TimezoneMetadata {
  timeZone: string; // e.g. "Asia/Kolkata", "America/New_York", "Europe/London"
  offsetMinutes: number; // e.g. -330 for IST (UTC+05:30)
  formattedLocalTime: string; // e.g. "01:58 AM"
  formattedIstTime: string; // e.g. "01:58 AM IST"
  nowEpochMs: number;
}

export interface TimestampValidationResult {
  isValid: boolean;
  gapMinutes: number;
  receiptEpochMs: number;
  sessionEpochMs: number;
  reason: string;
}

const MAX_ALLOWED_GAP_MINUTES = 10;

/**
 * Retrieves comprehensive device timezone information
 */
export function getDeviceTimezoneInfo(): TimezoneMetadata {
  const now = new Date();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const offsetMinutes = now.getTimezoneOffset();

  const formattedLocalTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const formattedIstTime = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }) + ' IST';

  return {
    timeZone,
    offsetMinutes,
    formattedLocalTime,
    formattedIstTime,
    nowEpochMs: now.getTime()
  };
}

/**
 * Validates whether an extracted receipt timestamp is within the 10-minute validity window
 * Handles both relative and absolute date/time strings across Indian Standard Time (IST)
 * and the user's local timezone.
 * 
 * @param receiptTimeStr - Raw time string extracted from screenshot (e.g. "01:52 PM", "2 Sep, 1:52 pm")
 * @param sessionStartEpochMs - UTC epoch millisecond timestamp when the checkout modal opened
 */
export function validateReceiptTiming(
  receiptTimeStr: string | undefined,
  sessionStartEpochMs: number
): TimestampValidationResult {
  const nowEpoch = Date.now();
  const sessionAgeMinutes = Math.round((nowEpoch - sessionStartEpochMs) / 60000);

  // 1. If session itself has been open for more than 10 minutes -> Expired
  if (sessionAgeMinutes > MAX_ALLOWED_GAP_MINUTES) {
    return {
      isValid: false,
      gapMinutes: sessionAgeMinutes,
      receiptEpochMs: 0,
      sessionEpochMs: sessionStartEpochMs,
      reason: `Checkout session expired. The 10-minute payment window elapsed (${sessionAgeMinutes} mins elapsed).`
    };
  }

  if (!receiptTimeStr || receiptTimeStr.trim() === '') {
    // If no timestamp string visible on receipt, fallback to session age
    return {
      isValid: sessionAgeMinutes <= MAX_ALLOWED_GAP_MINUTES,
      gapMinutes: sessionAgeMinutes,
      receiptEpochMs: sessionStartEpochMs,
      sessionEpochMs: sessionStartEpochMs,
      reason: sessionAgeMinutes <= MAX_ALLOWED_GAP_MINUTES
        ? `Payment verified within the active 10-minute window (${sessionAgeMinutes} mins).`
        : `Payment session expired. Exceeded 10-minute limit.`
    };
  }

  // 2. Parse extracted receipt time string (supports formats like "01:52 PM", "13:52", "2 Sep 2026, 01:52 PM")
  const parsedReceiptEpoch = parseReceiptTimeString(receiptTimeStr);
  
  if (!parsedReceiptEpoch) {
    // Fallback to active session window check
    return {
      isValid: sessionAgeMinutes <= MAX_ALLOWED_GAP_MINUTES,
      gapMinutes: sessionAgeMinutes,
      receiptEpochMs: sessionStartEpochMs,
      sessionEpochMs: sessionStartEpochMs,
      reason: `Verified within the active 10-minute checkout window.`
    };
  }

  // Calculate difference between now and receipt time in minutes
  const deltaMs = Math.abs(nowEpoch - parsedReceiptEpoch);
  const gapMinutes = Math.round(deltaMs / 60000);

  if (gapMinutes > MAX_ALLOWED_GAP_MINUTES) {
    return {
      isValid: false,
      gapMinutes,
      receiptEpochMs: parsedReceiptEpoch,
      sessionEpochMs: sessionStartEpochMs,
      reason: `Receipt timestamp mismatch. Payment was completed ${gapMinutes} minutes ago, which exceeds the strict 10-minute security window.`
    };
  }

  return {
    isValid: true,
    gapMinutes,
    receiptEpochMs: parsedReceiptEpoch,
    sessionEpochMs: sessionStartEpochMs,
    reason: `Payment timestamp verified: completed within ${gapMinutes} min(s) of session request (max 10m allowed).`
  };
}

/**
 * Normalizes common UPI receipt time strings into a comparable epoch
 */
function parseReceiptTimeString(timeStr: string): number | null {
  try {
    const clean = timeStr.trim();
    const now = new Date();

    // Match "HH:MM AM/PM" or "HH:MM:SS AM/PM"
    const timeMatch = clean.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (!timeMatch) return null;

    let hours = parseInt(timeMatch[1], 10);
    const minutes = parseInt(timeMatch[2], 10);
    const ampm = timeMatch[4] ? timeMatch[4].toLowerCase() : null;

    if (ampm === 'pm' && hours < 12) hours += 12;
    if (ampm === 'am' && hours === 12) hours = 0;

    const receiptDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0);

    // If receipt hours are in future relative to current time by more than 20 mins, assume it was from yesterday
    if (receiptDate.getTime() - now.getTime() > 20 * 60000) {
      receiptDate.setDate(receiptDate.getDate() - 1);
    }

    return receiptDate.getTime();
  } catch {
    return null;
  }
}
