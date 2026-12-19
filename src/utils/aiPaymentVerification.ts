/**
 * Payment Verification (REMOVED)
 * The app is static and free to use: no receipt upload, no AI analysis,
 * no fake verification. analyzePaymentScreenshot is kept only so existing
 * components keep compiling; it now approves access unconditionally.
 */

export interface AIVerificationResult {
  isAuthentic: boolean;
  status: 'SUCCESS' | 'PENDING' | 'FAILED' | 'SUSPICIOUS' | 'EXPIRED' | 'UNKNOWN';
  transactionId: string;
  amountPaid: number;
  matchesExpectedAmount: boolean;
  payeeNameOrVpa: string;
  confidenceScore: number;
  reasoning: string;
  paymentAppDetected: string;
  transactionTime?: string;
  timingGapMinutes?: number;
  isWithin10Minutes: boolean;
}

/**
 * Legacy entry point kept for interface compatibility.
 * Payment verification has been removed; access is always granted.
 */
export async function analyzePaymentScreenshot(
  _imageBase64: string,
  expectedAmount: number,
  expectedPayee: string,
  _sessionStartEpochMs: number = Date.now()
): Promise<AIVerificationResult> {
  return {
    isAuthentic: true,
    status: 'SUCCESS',
    transactionId: 'N/A',
    amountPaid: expectedAmount,
    matchesExpectedAmount: true,
    payeeNameOrVpa: expectedPayee,
    confidenceScore: 100,
    reasoning: 'Payment verification has been removed. Access is free.',
    paymentAppDetected: 'None',
    isWithin10Minutes: true,
    timingGapMinutes: 0
  };
}
