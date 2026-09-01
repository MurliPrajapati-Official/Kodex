import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAnalytics } from '../context/AnalyticsContext';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  CheckCircle2,
  ExternalLink,
  FileText,
  AlertCircle,
  Smartphone,
  QrCode,
  Zap,
  Lock,
  Upload,
  Sparkles,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Globe,
  RefreshCw
} from 'lucide-react';
import { Product, OrderRecord } from '../types';
import { generateAndDownloadInvoice } from '../utils/invoice';
import { checkRateLimit } from '../utils/rateLimiter';
import { analyzePaymentScreenshot, AIVerificationResult } from '../utils/aiPaymentVerification';
import { getDeviceTimezoneInfo, TimezoneMetadata } from '../utils/paymentTimingSystem';

interface CheckoutModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenLibrary?: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  product,
  isOpen,
  onClose,
  onOpenLibrary
}) => {
  const { items, clearCart, addOrder } = useCart();
  const { user, isAuthenticated, unlockProduct, openAuthModal } = useAuth();
  const { logEvent } = useAnalytics();

  const checkoutItems = product ? [product] : items;
  const totalAmount = checkoutItems.reduce((acc, curr) => acc + curr.price, 0);

  const UPI_VPA = import.meta.env.VITE_UPI_VPA || '9267941490@ybl';
  const UPI_NAME = import.meta.env.VITE_UPI_NAME || 'Murli Prajapati';
  const transactionNote = checkoutItems.length > 0 ? `KODEX-${checkoutItems[0].sku || 'ASSET'}` : 'KODEX Digital Asset';
  const upiPaymentUri = `upi://pay?pa=${UPI_VPA}&pn=${encodeURIComponent(UPI_NAME)}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;

  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [isFreeBypass, setIsFreeBypass] = useState(false);
  const [rateLimitError, setRateLimitError] = useState<string | null>(null);

  // AI Screenshot Verification States
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIVerificationResult | null>(null);

  // Strict 10-Minute Gap & Multi-Timezone Tracking
  const [sessionStartTime, setSessionStartTime] = useState<number>(Date.now());
  const [secondsRemaining, setSecondsRemaining] = useState<number>(600); // 10 minutes = 600 seconds
  const [isSessionExpired, setIsSessionExpired] = useState<boolean>(false);
  const [timezoneMeta, setTimezoneMeta] = useState<TimezoneMetadata>(getDeviceTimezoneInfo());

  const resetSessionTimer = () => {
    const now = Date.now();
    setSessionStartTime(now);
    setSecondsRemaining(600);
    setIsSessionExpired(false);
    setTimezoneMeta(getDeviceTimezoneInfo());
    setRateLimitError(null);
    setScreenshotPreview(null);
    setAiResult(null);
  };

  useEffect(() => {
    if (user) {
      setCustomerEmail(user.email);
      setCustomerName(user.name);
    }
  }, [user]);

  useEffect(() => {
    if (!isOpen) {
      setCompletedOrder(null);
      setIsFreeBypass(false);
      setIsProcessing(false);
      setRateLimitError(null);
      setScreenshotPreview(null);
      setAiResult(null);
      setIsAiAnalyzing(false);
      setIsSessionExpired(false);
    } else {
      resetSessionTimer();
    }
  }, [isOpen]);

  // Live 1-Second Countdown Timer (10-Minute Maximum Window)
  useEffect(() => {
    if (!isOpen || completedOrder || isSessionExpired) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsSessionExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, completedOrder, isSessionExpired]);

  const formatCountdown = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;
  if (checkoutItems.length === 0 && !completedOrder) return null;

  // Process uploaded screenshot with AI model and enforce 10-minute gap
  const processScreenshot = async (base64: string) => {
    setScreenshotPreview(base64);
    setIsAiAnalyzing(true);
    setAiResult(null);

    try {
      const result = await analyzePaymentScreenshot(base64, totalAmount, UPI_NAME, sessionStartTime);
      setAiResult(result);
      logEvent('search_query', `AI Verification: status=${result.status}, UTR=${result.transactionId}, 10mGap=${result.isWithin10Minutes}`);
    } catch (err) {
      console.error('AI Verification failed:', err);
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        processScreenshot(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Support pasting screenshot from clipboard (Ctrl+V)
  const handlePasteCapture = (e: React.ClipboardEvent) => {
    const clipboardItems = e.clipboardData?.items;
    if (!clipboardItems) return;
    for (let i = 0; i < clipboardItems.length; i++) {
      if (clipboardItems[i].type.startsWith('image/')) {
        const file = clipboardItems[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              processScreenshot(reader.result);
            }
          };
          reader.readAsDataURL(file);
          break;
        }
      }
    }
  };

  const handleVerifyPaidPayment = async () => {
    if (isSessionExpired) {
      setRateLimitError('Session expired. Please restart the 10-minute window.');
      return;
    }

    if (aiResult && !aiResult.isWithin10Minutes) {
      setRateLimitError('Payment timestamp is older than 10 minutes. Access revoked.');
      return;
    }

    if (aiResult && (!aiResult.matchesExpectedAmount || aiResult.amountPaid < totalAmount)) {
      setRateLimitError(`Amount mismatch: Required cost is ₹${totalAmount}, but receipt only shows ₹${aiResult.amountPaid}. Access revoked.`);
      return;
    }

    if (!isAuthenticated || !user) {
      openAuthModal('Sign in to complete your purchase.');
      return;
    }

    const rateCheck = checkRateLimit('checkout_verify');
    if (!rateCheck.allowed) {
      setRateLimitError(`Please wait ${rateCheck.retryAfterSeconds}s before retrying.`);
      return;
    }
    setRateLimitError(null);

    setIsProcessing(true);
    logEvent('checkout_completed', `Instant UPI purchase for ${checkoutItems.map(i => i.name).join(', ')}`);

    const primaryItem = checkoutItems[0];
    const generatedTxId = aiResult?.transactionId || `UPI-${Date.now().toString().slice(-8)}`;

    const newOrder: OrderRecord = {
      orderId: `ORD-${Date.now().toString().slice(-6)}`,
      userId: user.id,
      productId: primaryItem.id,
      productName: checkoutItems.length > 1 ? `${primaryItem.name} + ${checkoutItems.length - 1} more` : primaryItem.name,
      pricePaid: totalAmount,
      purchaseDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      paymentMethod: 'UPI (QR / App)',
      customerEmail: user.email,
      customerName: user.name,
      transactionId: generatedTxId,
      aiVerified: aiResult?.isAuthentic ?? false,
      aiConfidence: aiResult?.confidenceScore,
      aiNotes: aiResult?.reasoning,
      downloadUrl: primaryItem.fullPayload.downloadLink || '',
      rawPrompt: primaryItem.fullPayload.rawPrompt,
      githubRepoUrl: primaryItem.fullPayload.githubRepoUrl,
      createdAt: new Date().toISOString()
    };

    for (const item of checkoutItems) {
      await unlockProduct(item.id);
    }
    await addOrder(newOrder);

    if (!product) {
      clearCart();
    }

    setIsFreeBypass(false);
    setCompletedOrder(newOrder);
    setIsProcessing(false);
  };

  const handleBypassForFree = async () => {
    if (!isAuthenticated || !user) {
      openAuthModal('Sign in to claim community grant.');
      return;
    }

    const rateCheck = checkRateLimit('free_bypass');
    if (!rateCheck.allowed) {
      setRateLimitError(`Please wait ${rateCheck.retryAfterSeconds}s.`);
      return;
    }
    setRateLimitError(null);

    setIsProcessing(true);
    logEvent('free_bypass_claimed', `Free grant bypass for ${checkoutItems.map(i => i.name).join(', ')}`);

    const primaryItem = checkoutItems[0];
    const newOrder: OrderRecord = {
      orderId: `FREE-${Date.now().toString().slice(-6)}`,
      userId: user.id,
      productId: primaryItem.id,
      productName: checkoutItems.length > 1 ? `${primaryItem.name} + ${checkoutItems.length - 1} more` : primaryItem.name,
      pricePaid: 0,
      purchaseDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      paymentMethod: 'Community Grant (Free Bypass)',
      customerEmail: user.email,
      customerName: user.name,
      transactionId: 'COMMUNITY-GRANT',
      aiVerified: true,
      downloadUrl: primaryItem.fullPayload.downloadLink || '',
      rawPrompt: primaryItem.fullPayload.rawPrompt,
      githubRepoUrl: primaryItem.fullPayload.githubRepoUrl,
      createdAt: new Date().toISOString()
    };

    for (const item of checkoutItems) {
      await unlockProduct(item.id);
    }
    await addOrder(newOrder);

    if (!product) {
      clearCart();
    }

    setIsFreeBypass(true);
    setCompletedOrder(newOrder);
    setIsProcessing(false);
  };

  return (
    <div
      onPaste={handlePasteCapture}
      tabIndex={0}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150 outline-none"
    >
      <div className="bg-[#FFFDF8] border-[3px] border-black rounded-2xl max-w-lg w-full shadow-[8px_8px_0px_#000] overflow-hidden my-auto max-h-[95vh] flex flex-col animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b-[2.5px] border-black flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#FFE600] border-2 border-black rounded-lg shadow-[2px_2px_0px_#000]">
              <QrCode className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-black text-black">
                {completedOrder ? 'Order Confirmed!' : 'Quick UPI Checkout'}
              </h3>
              <p className="text-xs text-neutral-600 font-medium">
                {completedOrder ? 'Access unlocked immediately' : `Amount due: ₹${totalAmount}`}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border-2 border-black bg-white hover:bg-neutral-100 shadow-[2px_2px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#000] flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4 text-black stroke-[2.5]" />
          </button>
        </div>

        {/* Modal Content */}
        {!completedOrder ? (
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto bg-[#FAF9F5]">
            
            {/* Live 10-Minute Security Window & Timezone Indicator */}
            <div className="p-3 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-black">
                <Clock className={`w-4 h-4 ${isSessionExpired ? 'text-red-600' : 'text-amber-600'}`} />
                <span>
                  {isSessionExpired ? (
                    <span className="text-red-700 font-black">10-Minute Window Expired</span>
                  ) : (
                    <span>Valid for: <strong className="font-mono text-sm font-black text-black">{formatCountdown(secondsRemaining)}</strong></span>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded border border-black/30">
                <Globe className="w-3.5 h-3.5 text-black" />
                <span className="truncate max-w-[170px]" title={`${timezoneMeta.timeZone} (${timezoneMeta.formattedIstTime})`}>
                  {timezoneMeta.timeZone}
                </span>
              </div>
            </div>

            {/* Session Expired Alert */}
            {isSessionExpired && (
              <div className="p-4 bg-red-100 border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] space-y-2">
                <div className="flex items-center gap-2 font-black text-red-950 text-xs sm:text-sm">
                  <ShieldAlert className="w-5 h-5 text-red-700 shrink-0" />
                  <span>PAYMENT ACCESS REVOKED (10-Minute Limit Exceeded)</span>
                </div>
                <p className="text-xs text-red-900 font-medium leading-relaxed">
                  The strict 10-minute security window for this transaction has elapsed. For price locking and fraud prevention, payment screenshots must be verified within 10 minutes of session creation.
                </p>
                <button
                  type="button"
                  onClick={resetSessionTimer}
                  className="w-full py-2.5 bg-black hover:bg-neutral-800 text-white font-black text-xs rounded-lg border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Restart Fresh 10-Minute Session</span>
                </button>
              </div>
            )}

            {/* Timing Mismatch Alert from AI */}
            {aiResult && !aiResult.isWithin10Minutes && (
              <div className="p-3.5 bg-red-100 border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] space-y-1 text-red-950">
                <div className="flex items-center gap-1.5 font-black text-xs">
                  <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />
                  <span>ACCESS REVOKED: TIMING GAP EXCEEDS 10 MINUTES</span>
                </div>
                <p className="text-xs font-semibold">
                  {aiResult.reasoning}
                </p>
              </div>
            )}

            {/* Amount Underpayment / Mismatch Alert from AI */}
            {aiResult && (!aiResult.matchesExpectedAmount || aiResult.amountPaid < totalAmount) && (
              <div className="p-3.5 bg-red-100 border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] space-y-1 text-red-950">
                <div className="flex items-center gap-1.5 font-black text-xs">
                  <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />
                  <span>ACCESS REVOKED: UNDERPAYMENT MISMATCH</span>
                </div>
                <p className="text-xs font-semibold leading-relaxed">
                  Required product cost is <strong>₹{totalAmount}</strong>, but uploaded receipt shows only <strong>₹{aiResult.amountPaid}</strong>. Full payment is strictly required to unlock deliverables.
                </p>
              </div>
            )}

            {/* Simple Sign-In Notice if Guest */}
            {!isAuthenticated && (
              <div className="p-3 bg-[#FFE600] border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] flex items-center justify-between gap-3">
                <p className="text-xs font-bold text-black">
                  Sign in required to save your order to your vault.
                </p>
                <button
                  type="button"
                  onClick={() => openAuthModal('Sign in to save your order.')}
                  className="px-3 py-1 bg-black text-white font-extrabold text-xs rounded-lg border border-black shadow-[1.5px_1.5px_0px_#000] cursor-pointer shrink-0"
                >
                  Sign In
                </button>
              </div>
            )}

            {rateLimitError && (
              <div className="p-3 bg-red-100 border-2 border-black rounded-xl text-xs font-bold text-red-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                <span>{rateLimitError}</span>
              </div>
            )}

            {/* Product & Price Summary Card */}
            <div className="p-4 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] flex items-center justify-between gap-3">
              <div className="truncate">
                <span className="text-[10px] uppercase font-bold text-neutral-500 block">Item</span>
                <p className="font-serif text-base sm:text-lg font-bold text-black truncate">
                  {checkoutItems.length === 1 ? checkoutItems[0].name : `${checkoutItems[0].name} + ${checkoutItems.length - 1} more`}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] uppercase font-bold text-neutral-500 block">Total</span>
                <span className="font-serif text-2xl font-black text-black">
                  ₹{totalAmount}
                </span>
              </div>
            </div>

            {/* QR Code & Scan Container */}
            <div className="p-5 bg-white border-2 border-black rounded-xl shadow-[4px_4px_0px_#000] space-y-4 text-center">
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                {/* Sharp QR Code */}
                <div className="p-3 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] inline-block shrink-0">
                  <QRCodeSVG value={upiPaymentUri} size={150} level="H" includeMargin={false} />
                  <span className="font-mono text-[11px] font-bold text-black block mt-2">
                    Amount: ₹{totalAmount}
                  </span>
                </div>

                {/* Instructions and App Launch */}
                <div className="space-y-3 text-left w-full sm:w-auto flex-1">
                  <p className="text-xs sm:text-sm text-neutral-700 font-semibold leading-relaxed">
                    Scan with any UPI app — Google Pay, PhonePe, Paytm, BHIM, or CRED.
                  </p>

                  <a
                    href={upiPaymentUri}
                    className="w-full py-3 px-4 bg-neutral-100 hover:bg-neutral-200 text-black font-extrabold text-xs rounded-xl border-2 border-black shadow-[2.5px_2.5px_0px_#000] flex items-center justify-center gap-2 transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#000]"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Pay with Installed UPI App</span>
                  </a>
                </div>
              </div>

            </div>

            {/* AI Payment Screenshot Reviewer */}
            <div className="p-4 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] space-y-3 text-left">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-[#FFE600] border border-black rounded shadow-[1px_1px_0px_#000]">
                    <Sparkles className="w-3.5 h-3.5 text-black" />
                  </div>
                  <span className="text-xs font-black text-black uppercase tracking-wider">
                    AI Screenshot Verification
                  </span>
                </div>
                {aiResult?.isAuthentic && aiResult?.isWithin10Minutes && (
                  <span className="text-[10px] font-black text-black bg-[#86EFAC] px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_#000]">
                    ✓ Verified (&lt;10m Gap)
                  </span>
                )}
              </div>

              {!screenshotPreview ? (
                <label className="border-2 border-dashed border-black bg-neutral-50 hover:bg-[#FFE600]/10 rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all group">
                  <Upload className="w-5 h-5 text-black group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-black text-center">
                    Upload or paste payment screenshot (Ctrl+V)
                  </span>
                  <span className="text-[10px] font-medium text-neutral-500 text-center">
                    AI model reviews receipt image, extracts UTR & verifies 10-minute validity
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="space-y-3">
                  {/* Thumbnail & File Details */}
                  <div className="flex items-center justify-between p-2.5 bg-neutral-50 border-2 border-black rounded-lg">
                    <div className="flex items-center gap-2.5 truncate">
                      <img
                        src={screenshotPreview}
                        alt="Uploaded payment receipt"
                        className="w-10 h-10 object-cover rounded border border-black shadow-[1px_1px_0px_#000]"
                      />
                      <div className="truncate">
                        <p className="text-xs font-bold text-black truncate">Receipt Screenshot</p>
                        <p className="text-[10px] text-neutral-600 font-mono">
                          {isAiAnalyzing ? 'Analyzing pixels...' : (aiResult?.paymentAppDetected || 'Image Loaded')}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setScreenshotPreview(null);
                        setAiResult(null);
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50 border border-black rounded shadow-[1px_1px_0px_#000] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  {/* AI Scanning State */}
                  {isAiAnalyzing && (
                    <div className="p-3 bg-[#FFE600]/20 border-2 border-black rounded-lg space-y-1.5 animate-pulse">
                      <div className="flex items-center justify-between text-xs font-bold text-black">
                        <span className="flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>AI Model Scanning Screenshot...</span>
                        </span>
                        <span className="font-mono text-[10px] font-bold">Neural Vision</span>
                      </div>
                      <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden border border-black">
                        <div className="bg-black h-full w-2/3 animate-[pulse_1s_ease-in-out_infinite]"></div>
                      </div>
                    </div>
                  )}

                  {/* AI Verification Results Card */}
                  {!isAiAnalyzing && aiResult && (
                    <div
                      className={`p-3.5 border-2 border-black rounded-lg shadow-[2px_2px_0px_#000] space-y-2 ${
                        aiResult.isAuthentic && aiResult.isWithin10Minutes ? 'bg-[#86EFAC]/30' : 'bg-red-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-black text-black">
                          {aiResult.isAuthentic && aiResult.isWithin10Minutes ? (
                            <ShieldCheck className="w-4 h-4 text-emerald-800 stroke-[2.5]" />
                          ) : (
                            <ShieldAlert className="w-4 h-4 text-red-800 stroke-[2.5]" />
                          )}
                          <span>
                            {aiResult.isAuthentic && aiResult.isWithin10Minutes
                              ? 'Transaction Verified Real'
                              : 'Verification Flagged / Expired'}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono font-black text-black bg-white px-2 py-0.5 rounded border border-black">
                          {aiResult.confidenceScore}% Confidence
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-black/20">
                        <div>
                          <span className="text-neutral-600 font-bold block">Detected UTR / Ref:</span>
                          <span className="font-mono font-black text-black truncate block">
                            {aiResult.transactionId}
                          </span>
                        </div>
                        <div>
                          <span className="text-neutral-600 font-bold block">10-Minute Gap Check:</span>
                          <span className="font-black text-black">
                            {aiResult.isWithin10Minutes ? '✓ Pass (Under 10m)' : '✕ Failed (>10m)'}
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-neutral-800 font-medium leading-relaxed pt-1">
                        {aiResult.reasoning}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Primary Action Button: Neo-Brutalist Yellow */}
            <button
              type="button"
              onClick={handleVerifyPaidPayment}
              disabled={
                isProcessing ||
                isAiAnalyzing ||
                isSessionExpired ||
                (aiResult !== null && (!aiResult.isWithin10Minutes || !aiResult.matchesExpectedAmount || aiResult.amountPaid < totalAmount))
              }
              className="w-full py-4 px-5 text-black font-black text-base rounded-xl border-[2.5px] border-black shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1.5px_1.5px_0px_#000] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 bg-[#FFE600] hover:bg-[#FFF04D]"
            >
              <Zap className="w-4 h-4 fill-black text-black" />
              <span>
                {isProcessing
                  ? 'Verifying...'
                  : isSessionExpired
                  ? 'Session Expired (Click Refresh Above)'
                  : aiResult && (!aiResult.matchesExpectedAmount || aiResult.amountPaid < totalAmount)
                  ? `Underpaid: Paid ₹${aiResult.amountPaid} of ₹${totalAmount} (Access Revoked)`
                  : aiResult?.isAuthentic && aiResult?.isWithin10Minutes
                  ? `Complete Order • AI Verified (₹${totalAmount})`
                  : `I Have Paid • Unlock Instant Access (₹${totalAmount})`}
              </span>
            </button>

            {/* Discreet Free Bypass */}
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={handleBypassForFree}
                disabled={isProcessing}
                className="text-[11px] font-semibold text-neutral-500 hover:text-black hover:underline cursor-pointer"
              >
                Need free community grant access? Click here
              </button>
            </div>

          </div>
        ) : (
          /* Order Confirmed Success Screen */
          <div className="p-6 sm:p-8 space-y-6 text-center bg-[#FAF9F5] overflow-y-auto">
            
            <div className="p-4 bg-[#86EFAC] border-[2.5px] border-black rounded-2xl shadow-[4px_4px_0px_#000] space-y-1">
              <div className="w-10 h-10 rounded-full bg-white border-2 border-black flex items-center justify-center mx-auto mb-2 shadow-[2px_2px_0px_#000]">
                <CheckCircle2 className="w-6 h-6 text-black stroke-[2.5]" />
              </div>
              <h4 className="font-serif text-2xl font-black text-black">
                {isFreeBypass ? 'Community Grant Unlocked!' : 'Payment Verified & Confirmed!'}
              </h4>
              <p className="font-mono text-xs font-bold text-black">
                Order #{completedOrder.orderId}
              </p>
              {completedOrder.transactionId && (
                <p className="font-mono text-[11px] font-bold text-neutral-800 pt-0.5">
                  Ref / UTR: {completedOrder.transactionId} {completedOrder.aiVerified && '• AI Verified ✓'}
                </p>
              )}
            </div>

            <p className="text-sm text-neutral-700 font-medium">
              Your digital deliverable is ready. Open the live Google Docs database below:
            </p>

            {/* Actions: Open Live Document & Download Invoice */}
            <div className="space-y-3">
              <a
                href={completedOrder.downloadUrl || 'https://docs.google.com/document/d/11SISqtCZLW36a-0J7-CtQOCUL6DybSUrDl002R9N1_Q/edit?usp=drive_link'}
                target="_blank"
                rel="noreferrer"
                className="w-full py-4 px-5 bg-[#FFE600] hover:bg-[#FFF04D] text-black font-black text-base rounded-xl border-[2.5px] border-black shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1.5px_1.5px_0px_#000] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ExternalLink className="w-5 h-5 stroke-[2.5]" />
                <span>Open Master Document (Google Docs)</span>
              </a>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => generateAndDownloadInvoice(completedOrder, checkoutItems[0], customerName, customerEmail)}
                  className="py-3 px-4 bg-white hover:bg-neutral-100 text-black font-bold text-xs rounded-xl border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Download Tax Invoice (PDF)</span>
                </button>

                {onOpenLibrary && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenLibrary();
                    }}
                    className="py-3 px-4 bg-neutral-100 hover:bg-neutral-200 text-black font-bold text-xs rounded-xl border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>View in Account Vault</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
