import React, { useState } from 'react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useAnalytics } from '../context/AnalyticsContext';
import { X, Check, Copy, ArrowUpRight, ShieldCheck, Lock, CheckCircle2, ShoppingBag } from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenLibrary: () => void;
  onOpenTerms: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onOpenLibrary,
  onOpenTerms
}) => {
  if (!product) return null;

  const { isProductOwned } = useAuth();
  const { addToCart, isInCart, openCheckout } = useCart();
  const { logEvent } = useAnalytics();
  const [copied, setCopied] = useState(false);

  const isOwned = isProductOwned(product.id);
  const inCart = isInCart(product.id);

  const handleCopyPrompt = () => {
    const textToCopy = isOwned && product.fullPayload.rawPrompt
      ? product.fullPayload.rawPrompt
      : product.previewContent.sampleText || product.previewContent.codeSnippet || product.name;
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    logEvent('page_view', `Copied text from detail modal for ${product.id}`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div className="bg-white border-2 border-neutral-900 rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase px-2.5 py-0.5 bg-neutral-900 text-white rounded">
              {product.category}
            </span>
            <span className="text-xs font-semibold text-neutral-600">
              SKU: {product.sku}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-500 hover:text-neutral-950 hover:bg-neutral-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          
          {/* Main Title & Description */}
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 leading-snug">
              {product.name}
            </h2>
            <p className="text-base sm:text-lg text-neutral-700 font-medium">
              {product.tagline}
            </p>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Pricing & Guarantee Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 sm:p-4 bg-neutral-50 rounded-xl border border-neutral-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Price</span>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-3xl sm:text-4xl font-extrabold text-neutral-950">₹{product.price}</span>
                <span className="text-base text-neutral-400 line-through">₹{product.originalPrice}</span>
              </div>
              <span className="text-xs font-semibold text-emerald-800 block mt-0.5">One-time payment • Lifetime access</span>
            </div>

            <div className="border-t sm:border-t-0 border-neutral-200 pt-2 sm:pt-0">
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Delivery & License</span>
              <p className="text-xs sm:text-sm font-semibold text-neutral-900 mt-0.5">{product.fileSizeOrTokens}</p>
              <p className="text-xs text-neutral-600">{product.compatibility}</p>
            </div>
          </div>

          {/* Deliverables Checklist */}
          <div className="space-y-2">
            <h3 className="font-serif text-base sm:text-lg font-bold text-neutral-900">
              What You Receive Immediately:
            </h3>
            <div className="space-y-1.5">
              {product.deliverables.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs sm:text-sm font-medium text-neutral-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Sample Preview Text */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base sm:text-lg font-bold text-neutral-900">
                Sample Content Preview:
              </h3>
              <button
                onClick={handleCopyPrompt}
                className="flex items-center gap-1 text-xs font-bold text-neutral-900 hover:underline"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Sample'}</span>
              </button>
            </div>

            <div className="bg-neutral-900 text-neutral-100 p-3.5 sm:p-4 rounded-xl text-xs sm:text-sm leading-relaxed overflow-x-auto">
              <p className="whitespace-pre-wrap font-mono">
                {product.previewContent.sampleText || product.previewContent.codeSnippet}
              </p>
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="p-3.5 sm:p-4 bg-neutral-50 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-neutral-500 font-medium hidden sm:block">
            Instant digital delivery to your account upon purchase.
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {isOwned ? (
              <button
                onClick={() => {
                  onClose();
                  onOpenLibrary();
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>Open in My Vault</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    addToCart(product);
                    onClose();
                  }}
                  disabled={inCart}
                  className="flex-1 sm:flex-none px-4 py-2.5 border border-neutral-900 bg-white hover:bg-neutral-100 text-neutral-950 text-xs sm:text-sm font-bold rounded-lg transition-colors truncate"
                >
                  {inCart ? 'In Cart' : 'Add to Cart'}
                </button>

                <button
                  onClick={() => {
                    onClose();
                    openCheckout(product);
                  }}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-neutral-950 hover:bg-black text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>Buy Now (₹{product.price})</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
