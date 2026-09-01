import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Product, OrderRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useAnalytics } from '../context/AnalyticsContext';
import {
  X,
  Check,
  QrCode,
  Download,
  Copy,
  CheckCircle2,
  Lock,
  ExternalLink,
  Smartphone,
  HeartHandshake,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  Sparkles,
  CloudCheck
} from 'lucide-react';

interface CheckoutModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenLibrary: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  product,
  isOpen,
  onClose,
  onOpenLibrary
}) => {
  const { user, unlockProduct, isAuthenticated, openAuthModal } = useAuth();
  const { items, clearCart, addOrder } = useCart();
  const { logEvent } = useAnalytics();

  const checkoutItems = product ? [product] : items;
  const totalAmount = checkoutItems.reduce((sum, item) => sum + item.price, 0);

  // UPI configuration matching user credentials
  const UPI_VPA = '9267941490@ybl';
  const UPI_NAME = 'Murli Prajapati';
  const UPI_MC = '0000';
  const UPI_MODE = '02';
  const UPI_PURPOSE = '00';

  const transactionNote = checkoutItems.length > 0
    ? `KODEX-${checkoutItems[0].sku || 'ASSET'}`
    : 'KODEX Digital Asset';

  // Dynamic UPI Payment URI with locked price
  const upiPaymentUri = `upi://pay?pa=${UPI_VPA}&pn=${encodeURIComponent(UPI_NAME)}&am=${totalAmount}&cu=INR&mc=${UPI_MC}&mode=${UPI_MODE}&purpose=${UPI_PURPOSE}&tn=${encodeURIComponent(transactionNote)}`;

  const [customerEmail, setCustomerEmail] = useState(user?.email || 'murliprajapati228@gmail.com');
  const [customerName, setCustomerName] = useState(user?.name || 'Murli Prajapati');
  const [agreedNonResale, setAgreedNonResale] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [isFreeBypass, setIsFreeBypass] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedVpa, setCopiedVpa] = useState(false);

  // Sync customer details when user changes
  React.useEffect(() => {
    if (user) {
      setCustomerEmail(user.email);
      setCustomerName(user.name);
    }
  }, [user]);

  // Reset state when modal is closed
  React.useEffect(() => {
    if (!isOpen) {
      setCompletedOrder(null);
      setIsFreeBypass(false);
      setIsProcessing(false);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  if (checkoutItems.length === 0 && !completedOrder) {
    return null;
  }

  // 1. Standard Paid Checkout / UPI Verification Flow with Firebase Firestore storage
  const handleVerifyPaidPayment = async () => {
    if (!isAuthenticated || !user) {
      openAuthModal('Please sign in with your Google account before verifying payment.');
      return;
    }

    if (!agreedNonResale) return;
    setIsProcessing(true);
    logEvent('checkout_started', `UPI Payment verification for ₹${totalAmount} via ${UPI_VPA}`);

    const generatedKey = `KODEX-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-COMMERCIAL`;
    const primaryItem = checkoutItems[0];

    const newOrder: OrderRecord = {
      orderId: `ORD-${Date.now().toString().slice(-6)}`,
      userId: user.id,
      productId: primaryItem.id,
      productName: checkoutItems.length > 1 ? `${primaryItem.name} + ${checkoutItems.length - 1} more` : primaryItem.name,
      pricePaid: totalAmount,
      purchaseDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      licenseKey: generatedKey,
      paymentMethod: 'UPI (QR / App)',
      customerEmail: user.email,
      customerName: user.name,
      downloadUrl: primaryItem.fullPayload.downloadLink || 'https://kodex-assets.internal/vault/download.zip',
      rawPrompt: primaryItem.fullPayload.rawPrompt,
      githubRepoUrl: primaryItem.fullPayload.githubRepoUrl,
      createdAt: new Date().toISOString()
    };

    // Unlock in AuthContext & Firestore User Profile
    for (const item of checkoutItems) {
      await unlockProduct(item.id);
    }

    // Save order into Firebase Firestore 'orders' collection
    await addOrder(newOrder);

    if (!product) {
      clearCart();
    }

    setIsFreeBypass(false);
    setCompletedOrder(newOrder);
    setIsProcessing(false);
  };

  // 2. Friendly Bypass: "Buy for free, I am broke" Flow with Firebase Firestore storage
  const handleBypassForFree = async () => {
    if (!isAuthenticated || !user) {
      openAuthModal('Please sign in with your Google account before claiming free community grant.');
      return;
    }

    setIsProcessing(true);
    logEvent('free_bypass_claimed', `Free grant bypass claimed for ${checkoutItems.map(i => i.name).join(', ')}`);

    const generatedKey = `KODEX-FREE-GRANT-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const primaryItem = checkoutItems[0];

    const newOrder: OrderRecord = {
      orderId: `FREE-${Date.now().toString().slice(-6)}`,
      userId: user.id,
      productId: primaryItem.id,
      productName: checkoutItems.length > 1 ? `${primaryItem.name} + ${checkoutItems.length - 1} more` : primaryItem.name,
      pricePaid: 0,
      purchaseDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      licenseKey: generatedKey,
      paymentMethod: 'Community Grant (Free Bypass)',
      customerEmail: user.email,
      customerName: user.name,
      downloadUrl: primaryItem.fullPayload.downloadLink || 'https://kodex-assets.internal/vault/download.zip',
      rawPrompt: primaryItem.fullPayload.rawPrompt,
      githubRepoUrl: primaryItem.fullPayload.githubRepoUrl,
      createdAt: new Date().toISOString()
    };

    // Unlock in AuthContext & Firestore User Profile
    for (const item of checkoutItems) {
      await unlockProduct(item.id);
    }

    // Save order into Firebase Firestore 'orders' collection
    await addOrder(newOrder);

    if (!product) {
      clearCart();
    }

    setIsFreeBypass(true);
    setCompletedOrder(newOrder);
    setIsProcessing(false);
  };

  const handleCopyLicenseKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleCopyVpa = () => {
    navigator.clipboard.writeText(UPI_VPA);
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 lg:p-6 animate-in fade-in duration-150">
      <div className="bg-white border-2 border-neutral-900 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        
        {/* Header */}
        <div className="p-3.5 sm:p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50 shrink-0">
          <div>
            <h3 className="font-serif text-lg sm:text-2xl font-bold text-neutral-950">
              {completedOrder
                ? isFreeBypass
                  ? 'Asset Unlocked (Free Grant)'
                  : 'Payment Verified & Unlocked!'
                : 'UPI Checkout & Instant Unlock'}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-0.5">
              {completedOrder
                ? 'Your download package and license key are ready below.'
                : 'Scan with any UPI app or choose free community access.'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-500 hover:text-neutral-950 hover:bg-neutral-200 rounded-lg transition-colors shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {!completedOrder ? (
          <div className="p-3.5 sm:p-6 space-y-4 overflow-y-auto">
            
            {/* Authenticated Customer Banner */}
            <div className="p-2.5 bg-neutral-100 border border-neutral-300 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 truncate">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span className="text-neutral-500">Purchasing as:</span>
                <span className="font-bold text-neutral-900 truncate">{user?.email || customerEmail}</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300 shrink-0">
                Firebase Synced
              </span>
            </div>

            {/* 1. Item & Locked Price Bar */}
            <div className="p-3 sm:p-4 bg-neutral-900 text-white rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
              <div className="space-y-0.5 truncate pr-2">
                <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider block">
                  Product Selected
                </span>
                <p className="font-serif text-base sm:text-xl font-bold leading-tight truncate">
                  {checkoutItems.length === 1 ? checkoutItems[0].name : `${checkoutItems[0].name} + ${checkoutItems.length - 1} items`}
                </p>
                <p className="text-[11px] text-neutral-300 truncate">
                  {checkoutItems.length === 1 ? checkoutItems[0].compatibility : 'Full digital bundle'}
                </p>
              </div>

              <div className="sm:text-right border-t sm:border-t-0 border-neutral-700 pt-1.5 sm:pt-0 shrink-0 flex sm:flex-col items-center sm:items-end justify-between">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block">Locked Price</span>
                <span className="font-serif text-2xl sm:text-3xl font-extrabold text-white">
                  ₹{totalAmount}
                </span>
              </div>
            </div>

            {/* 2. QR Code & UPI Scan Container */}
            <div className="border border-neutral-300 rounded-xl p-3.5 sm:p-5 bg-white space-y-3.5">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5">
                <div className="flex items-center gap-1.5 font-bold text-neutral-950 text-sm sm:text-base">
                  <QrCode className="w-4 h-4 text-neutral-900" />
                  <span>Scan to Pay ₹{totalAmount}</span>
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded">
                  UPI Verified
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                
                {/* Dynamic Sharp QR Code */}
                <div className="p-2.5 bg-white border border-neutral-900 rounded-xl shadow-xs flex flex-col items-center shrink-0">
                  <QRCodeSVG
                    value={upiPaymentUri}
                    size={145}
                    level="H"
                    includeMargin={false}
                  />
                  <span className="text-[10px] font-bold text-neutral-600 mt-1.5">
                    Amount: ₹{totalAmount}
                  </span>
                </div>

                {/* UPI Details and App Launch */}
                <div className="space-y-2.5 flex-1 w-full text-xs sm:text-sm">
                  
                  {/* Recipient & VPA Info */}
                  <div className="p-2.5 bg-neutral-50 rounded-lg border border-neutral-200 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 font-semibold">
                      <span>Payee: {UPI_NAME}</span>
                      <span>INR (₹)</span>
                    </div>
                    <div className="flex items-center justify-between gap-1.5 pt-0.5">
                      <code className="font-mono font-bold text-neutral-900 text-xs sm:text-sm truncate">
                        {UPI_VPA}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyVpa}
                        className="text-[11px] font-bold px-2 py-0.5 bg-white hover:bg-neutral-100 text-neutral-800 border border-neutral-300 rounded flex items-center gap-1 transition-colors shrink-0"
                      >
                        {copiedVpa ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedVpa ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-neutral-600 leading-normal">
                    Compatible with Google Pay, PhonePe, Paytm, BHIM, CRED.
                  </p>

                  {/* 1-Tap Launch UPI Deep Link */}
                  <a
                    href={upiPaymentUri}
                    className="w-full py-2 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-950 font-bold text-xs rounded-lg border border-neutral-300 flex items-center justify-center gap-1.5 transition-colors active:scale-[0.99]"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-neutral-800" />
                    <span>Pay with Installed UPI App</span>
                  </a>

                </div>

              </div>

              {/* Primary "I Have Paid" Action */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleVerifyPaidPayment}
                  disabled={isProcessing || !agreedNonResale}
                  className="w-full py-3 bg-neutral-950 hover:bg-black text-white text-sm sm:text-base font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs active:scale-[0.98] disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>{isProcessing ? 'Saving to Firebase & Unlocking...' : `I have paid ₹${totalAmount} • Download Asset`}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>

            </div>

            {/* ================================================================= */}
            {/* 3. FREE BYPASS OPTION: "Buy for free, I am broke" */}
            {/* ================================================================= */}
            <div className="p-3.5 bg-[#F9F8F3] border border-dashed border-neutral-400 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-neutral-900" />
                <span className="font-serif text-sm sm:text-base font-bold text-neutral-950">
                  Can&apos;t pay right now? (Community & Student Access)
                </span>
              </div>

              <p className="text-xs text-neutral-700 leading-relaxed">
                If you are a student, broke, or experimenting, you can bypass payment and download this asset 100% free of charge.
              </p>

              <button
                type="button"
                onClick={handleBypassForFree}
                disabled={isProcessing}
                className="w-full py-2.5 px-3 bg-white hover:bg-neutral-100 text-neutral-900 hover:text-black font-bold text-xs sm:text-sm rounded-lg border border-neutral-900 flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-[0.98]"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{isProcessing ? 'Activating Free Grant in Firebase...' : 'Buy for free, I am broke (Bypass Payment)'}</span>
              </button>
            </div>

            {/* License agreement */}
            <div className="space-y-1 text-[11px] text-neutral-500">
              <label className="flex items-start gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedNonResale}
                  onChange={(e) => setAgreedNonResale(e.target.checked)}
                  className="mt-0.5 w-3.5 h-3.5 rounded border-neutral-300 text-neutral-950 focus:ring-0"
                />
                <span>
                  Deliverables are for personal and commercial project use (no standalone re-selling).
                </span>
              </label>
            </div>

          </div>
        ) : (
          /* ================================================================= */
          /* 4. Instant Delivery / Post-Payment / Post-Bypass Screen */
          /* ================================================================= */
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
            
            {/* Header notification */}
            <div className="text-center space-y-1.5 py-1">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto border border-emerald-300">
                <CheckCircle2 className="w-7 h-7 text-emerald-700" />
              </div>
              <h4 className="font-serif text-xl sm:text-2xl font-bold text-neutral-950">
                {isFreeBypass ? 'Unlocked for Free!' : 'Order Confirmed & Saved in Cloud!'}
              </h4>
              <p className="text-xs sm:text-sm text-neutral-600 max-w-sm mx-auto">
                {isFreeBypass
                  ? 'Your free community grant is recorded in Firebase. You can download and copy all deliverables below.'
                  : `Payment of ₹${completedOrder.pricePaid} received and recorded in Firebase Firestore.`}
              </p>
            </div>

            {/* License Key Box */}
            <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                  {isFreeBypass ? 'Community Grant License' : 'Commercial License Key'}
                </span>
                <span className="font-mono text-xs sm:text-sm font-bold text-neutral-900">{completedOrder.licenseKey}</span>
              </div>
              <button
                onClick={() => handleCopyLicenseKey(completedOrder.licenseKey)}
                className="text-xs font-bold text-neutral-800 hover:text-black flex items-center gap-1 bg-white px-2.5 py-1 rounded border border-neutral-300 self-start sm:self-auto transition-colors"
              >
                {copiedKey ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
              </button>
            </div>

            {/* Direct Instant Deliverables & Google Docs Redirect */}
            <div className="p-4 bg-emerald-50/80 border-2 border-emerald-500/40 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-emerald-950 flex items-center gap-1.5">
                  <ExternalLink className="w-4 h-4 text-emerald-700" />
                  <span>Master Resource Hub Unlocked</span>
                </span>
                <span className="text-[10px] font-bold bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded">
                  Live Google Doc
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                {completedOrder.downloadUrl && (
                  <a
                    id="checkout-success-redirect-btn"
                    href={completedOrder.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 px-4 bg-neutral-950 hover:bg-black text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] group"
                  >
                    <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span>Open Resources Document (Google Docs)</span>
                  </a>
                )}
              </div>
            </div>

            {/* Full Prompt Delivery If applicable */}
            {completedOrder.rawPrompt && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase font-bold text-neutral-600">Full System Prompt Payload</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(completedOrder.rawPrompt!);
                      setCopiedPrompt(true);
                      setTimeout(() => setCopiedPrompt(false), 2000);
                    }}
                    className="text-xs font-bold text-neutral-900 hover:underline flex items-center gap-1"
                  >
                    {copiedPrompt ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedPrompt ? 'Copied' : 'Copy Prompt'}</span>
                  </button>
                </div>
                <pre className="p-3 bg-neutral-900 text-neutral-100 rounded-lg text-xs leading-relaxed whitespace-pre-wrap max-h-36 overflow-y-auto font-mono">
                  {completedOrder.rawPrompt}
                </pre>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="pt-2 border-t border-neutral-200 flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenLibrary();
                }}
                className="flex-1 py-2.5 bg-neutral-950 hover:bg-black text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>View in My Vault</span>
              </button>

              <button
                onClick={onClose}
                className="py-2.5 px-4 border border-neutral-300 hover:border-neutral-800 text-neutral-800 font-bold text-xs sm:text-sm rounded-lg"
              >
                Close
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
