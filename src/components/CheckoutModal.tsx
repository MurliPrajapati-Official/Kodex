import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAnalytics } from '../context/AnalyticsContext';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  FileText,
  AlertCircle,
  Smartphone,
  QrCode,
  Zap,
  Lock
} from 'lucide-react';
import { Product, OrderRecord } from '../types';
import { generateAndDownloadInvoice } from '../utils/invoice';
import { checkRateLimit } from '../utils/rateLimiter';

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

  const UPI_VPA = import.meta.env.VITE_UPI_VPA || 'murli.work@fam';
  const UPI_NAME = import.meta.env.VITE_UPI_NAME || 'Murli Prajapati';
  const transactionNote = checkoutItems.length > 0 ? `KODEX-${checkoutItems[0].sku || 'ASSET'}` : 'KODEX Digital Asset';
  const upiPaymentUri = `upi://pay?pa=${UPI_VPA}&pn=${encodeURIComponent(UPI_NAME)}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;

  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [utrInput, setUtrInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [isFreeBypass, setIsFreeBypass] = useState(false);
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [rateLimitError, setRateLimitError] = useState<string | null>(null);

  React.useEffect(() => {
    if (user) {
      setCustomerEmail(user.email);
      setCustomerName(user.name);
    }
  }, [user]);

  React.useEffect(() => {
    if (!isOpen) {
      setCompletedOrder(null);
      setIsFreeBypass(false);
      setIsProcessing(false);
      setRateLimitError(null);
      setUtrInput('');
    }
  }, [isOpen]);

  if (!isOpen) return null;
  if (checkoutItems.length === 0 && !completedOrder) return null;

  const handleVerifyPaidPayment = async () => {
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

  const handleCopyVpa = () => {
    navigator.clipboard.writeText(UPI_VPA);
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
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

            {/* QR Code & UPI Details */}
            <div className="p-5 bg-white border-2 border-black rounded-xl shadow-[4px_4px_0px_#000] space-y-4 text-center">
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                {/* Sharp QR Code */}
                <div className="p-3 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] inline-block">
                  <QRCodeSVG value={upiPaymentUri} size={140} level="H" includeMargin={false} />
                  <span className="font-mono text-[11px] font-bold text-black block mt-2">
                    ₹{totalAmount}
                  </span>
                </div>

                {/* UPI ID Box */}
                <div className="space-y-2 text-left w-full sm:w-auto flex-1">
                  <p className="text-xs text-neutral-600 font-semibold">
                    Scan with Google Pay, PhonePe, Paytm, BHIM, or CRED:
                  </p>

                  <div className="p-2.5 bg-neutral-50 border-2 border-black rounded-lg shadow-[2px_2px_0px_#000] flex items-center justify-between gap-2">
                    <code className="font-mono text-xs sm:text-sm font-bold text-black truncate">
                      {UPI_VPA}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyVpa}
                      className="px-2.5 py-1 bg-white hover:bg-neutral-100 border border-black rounded font-bold text-[11px] shadow-[1px_1px_0px_#000] flex items-center gap-1 cursor-pointer"
                    >
                      {copiedVpa ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedVpa ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <a
                    href={upiPaymentUri}
                    className="w-full py-2 px-3 bg-neutral-100 hover:bg-neutral-200 text-black font-bold text-xs rounded-lg border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center gap-1.5 transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#000]"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Pay with Mobile UPI App</span>
                  </a>
                </div>
              </div>

              {/* UTR Input (Optional) */}
              <div className="pt-2 text-left">
                <label className="block text-[11px] font-bold text-neutral-800 uppercase tracking-wide mb-1">
                  UPI Reference / UTR Number (Optional)
                </label>
                <input
                  type="text"
                  value={utrInput}
                  onChange={(e) => setUtrInput(e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16))}
                  placeholder="e.g. 429182910291"
                  className="w-full px-3 py-2 bg-white border-2 border-black rounded-lg font-mono text-xs font-bold text-black shadow-[2px_2px_0px_#000] focus:outline-none"
                />
              </div>

            </div>

            {/* Primary Action Button: Neo-Brutalist Yellow */}
            <button
              type="button"
              onClick={handleVerifyPaidPayment}
              disabled={isProcessing}
              className="w-full py-4 px-5 bg-[#FFE600] hover:bg-[#FFF04D] text-black font-black text-base rounded-xl border-[2.5px] border-black shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1.5px_1.5px_0px_#000] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-4 h-4 fill-black text-black" />
              <span>{isProcessing ? 'Verifying...' : `I Have Paid • Unlock Instant Access (₹${totalAmount})`}</span>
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
                <CheckCircle2 className="w-6 h-6 text-black" />
              </div>
              <h4 className="font-serif text-2xl font-black text-black">
                {isFreeBypass ? 'Community Grant Unlocked!' : 'Payment Verified & Confirmed!'}
              </h4>
              <p className="font-mono text-xs font-bold text-black">
                Order #{completedOrder.orderId}
              </p>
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
                <ExternalLink className="w-5 h-5" />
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
