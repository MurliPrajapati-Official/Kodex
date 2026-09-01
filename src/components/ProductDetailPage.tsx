import React, { useState } from 'react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useAnalytics } from '../context/AnalyticsContext';
import {
  ArrowLeft,
  ShoppingBag,
  ExternalLink,
  Lock,
  CheckCircle2,
  Star,
  ShieldCheck,
  Zap,
  Bookmark,
  Sparkles,
  BookOpen,
  Share2,
  Check,
  Clock,
  Globe,
  FileSpreadsheet,
  AlertCircle,
  HelpCircle
} from 'lucide-react';

interface ProductDetailPageProps {
  product: Product;
  onBackToCatalog: () => void;
  onOpenVault: () => void;
  onNavigateToLegal?: (tab: 'privacy' | 'terms') => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onBackToCatalog,
  onOpenVault,
  onNavigateToLegal
}) => {
  const { isProductOwned, isAuthenticated } = useAuth();
  const { addToCart, isInCart, openCheckout } = useCart();
  const { logEvent } = useAnalytics();

  const [copiedLink, setCopiedLink] = useState(false);

  const isOwned = isProductOwned(product.id);
  const inCart = isInCart(product.id);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="bg-[#FAF9F5] min-h-screen pb-20">
      
      {/* 1. Breadcrumb & Navigation Header */}
      <div className="border-b border-neutral-200 bg-white/70 backdrop-blur-xs sticky top-15 sm:top-18 lg:top-20 z-30">
        <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 truncate">
            <button
              onClick={onBackToCatalog}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs sm:text-sm font-bold text-neutral-700 hover:text-neutral-950 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </button>

            <span className="text-neutral-300 hidden sm:inline">/</span>

            <span className="text-xs sm:text-sm font-medium text-neutral-500 truncate hidden sm:inline">
              Digital Assets
            </span>

            <span className="text-neutral-300 hidden md:inline">/</span>

            <span className="text-xs sm:text-sm font-semibold text-neutral-900 truncate hidden md:inline">
              {product.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-950 bg-white border border-neutral-300 hover:border-neutral-400 rounded-lg transition-colors shadow-2xs"
              title="Share product link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main Product Hero Section */}
      <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* Left Column: Product Showcase & Sales Arguments (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Main Product Title & Tagline */}
            <div className="space-y-3">
              {isOwned && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-full text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Purchased & In Vault</span>
                </div>
              )}
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-950 leading-tight tracking-tight">
                {product.name}
              </h1>
              <p className="text-base sm:text-lg text-neutral-700 leading-relaxed font-normal">
                {product.tagline}
              </p>
            </div>

            {/* Social Proof & Ratings */}
            <div className="flex flex-wrap items-center gap-3 py-2.5 border-y border-neutral-200 text-xs sm:text-sm">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="font-bold text-neutral-900 ml-1">4.9 / 5.0</span>
              </div>
              <span className="text-neutral-300">•</span>
              <span className="text-neutral-600 font-medium">620+ Verified Reviews</span>
              <span className="text-neutral-300">•</span>
              <span className="text-neutral-900 font-semibold">2,400+ Downloads</span>
            </div>

            {/* Unified Editorial Overview & Highlights */}
            <div className="bg-white border-[2.5px] border-black rounded-2xl p-6 sm:p-10 shadow-[5px_5px_0px_#000] space-y-8">
              
              {/* Product Description */}
              <div className="space-y-3">
                <h3 className="font-serif text-2xl font-black text-black">
                  Overview & Curation Philosophy
                </h3>
                <p className="text-sm sm:text-base text-neutral-800 leading-relaxed font-medium">
                  {product.description}
                </p>
              </div>

              {/* Core Deliverables */}
              <div className="space-y-4 pt-4 border-t-2 border-black">
                <h4 className="font-serif text-xl font-black text-black">
                  Included Deliverables & Access
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.deliverables.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-black font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-black shrink-0 mt-0.5 stroke-[2.5]" />
                      <span className="leading-snug">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick FAQ & Access Info */}
              <div className="space-y-4 pt-4 border-t-2 border-black">
                <h4 className="font-serif text-xl font-black text-black flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-black stroke-[2.5]" />
                  <span>Immediate Access & Licensing FAQs</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="space-y-1 p-3 bg-neutral-50 border border-black rounded-lg shadow-[1.5px_1.5px_0px_#000]">
                    <p className="font-black text-black">How do I access the files?</p>
                    <p className="text-neutral-700 leading-relaxed font-medium">
                      Instant live Google Docs master link upon checkout, with lifetime updates and sync in your KODEX account vault.
                    </p>
                  </div>
                  <div className="space-y-1 p-3 bg-neutral-50 border border-black rounded-lg shadow-[1.5px_1.5px_0px_#000]">
                    <p className="font-black text-black">Commercial usage rights?</p>
                    <p className="text-neutral-700 leading-relaxed font-medium">
                      Yes! Includes a single-seat commercial license for unlimited personal, client, and client-agency production work.
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Sticky Purchase Box (5 Cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            
            <div className="bg-white border-[2.5px] border-black rounded-2xl p-6 shadow-[6px_6px_0px_#000] space-y-5">
              
              {/* Price & Offer Header */}
              <div className="border-b-2 border-black pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase font-black tracking-wider text-neutral-500">
                    Lifetime Master Access
                  </span>
                  <span className="px-2.5 py-0.5 bg-[#FDA4AF] text-black text-xs font-black rounded border-1.5 border-black shadow-[1.5px_1.5px_0px_#000]">
                    {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                  </span>
                </div>

                <div className="flex items-baseline gap-3 mt-2">
                  <span className="font-serif text-4xl sm:text-5xl font-black text-black">
                    ₹{product.price}
                  </span>
                  <span className="text-lg text-neutral-400 line-through font-bold">
                    ₹{product.originalPrice}
                  </span>
                  <span className="text-xs font-black text-black bg-[#FFE600] px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_#000]">
                    One-time
                  </span>
                </div>
              </div>

              {/* Ownership State or Purchase Actions */}
              {isOwned ? (
                <div className="space-y-3 pt-1">
                  <div className="p-3.5 bg-[#86EFAC] border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] space-y-1">
                    <div className="flex items-center gap-1.5 text-black font-black text-sm">
                      <CheckCircle2 className="w-4 h-4 text-black stroke-[3]" />
                      <span>Product Unlocked & Activated</span>
                    </div>
                    <p className="text-xs text-black font-semibold">
                      You own this master asset. Direct Google Docs access is unlocked.
                    </p>
                  </div>

                  <a
                    id="pdp-direct-access-doc-btn"
                    href={product.fullPayload.downloadLink || 'https://docs.google.com/document/d/11SISqtCZLW36a-0J7-CtQOCUL6DybSUrDl002R9N1_Q/edit?usp=drive_link'}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-4 px-4 bg-[#FFE600] border-2 border-black shadow-[3px_3px_0px_#000] active:shadow-none transition-all text-black font-black text-sm rounded-xl flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4 stroke-[2.5]" />
                    <span>Open Master Document (Google Docs)</span>
                  </a>

                  <button
                    onClick={onOpenVault}
                    className="w-full py-3 px-4 bg-white border-2 border-black text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-[2px_2px_0px_#000] active:shadow-none transition-all"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>View in Account Vault</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <button
                    id="pdp-buy-now-btn"
                    onClick={() => {
                      logEvent('checkout_started', `Direct buy initiated from PDP: ${product.name}`);
                      openCheckout(product);
                    }}
                    className="w-full py-4 px-6 bg-[#FFE600] border-2 border-black shadow-[4px_4px_0px_#000] active:shadow-none transition-all text-black font-black text-base rounded-xl flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4 fill-black text-black" />
                    <span>Buy Now — ₹{product.price}</span>
                  </button>

                  <button
                    id="pdp-add-to-cart-btn"
                    onClick={() => {
                      addToCart(product);
                      logEvent('cart_add', `Added to cart from PDP: ${product.name}`);
                    }}
                    disabled={inCart}
                    className={`w-full py-3 px-4 font-bold text-xs rounded-xl border-2 border-black flex items-center justify-center gap-2 transition-all ${
                      inCart
                        ? 'bg-neutral-200 text-neutral-500 border-neutral-400 cursor-default shadow-none'
                        : 'bg-white text-black shadow-[2px_2px_0px_#000] active:shadow-none'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{inCart ? 'Item in Cart (Ready for Checkout)' : 'Add to Cart'}</span>
                  </button>

                  <div className="text-[11px] text-center text-neutral-600 pt-1 font-semibold flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-black" />
                    <span>Instant Google Docs Delivery & Full Commercial Use</span>
                  </div>
                </div>
              )}

              {/* Summary Checklist */}
              <div className="border-t-2 border-black pt-4 space-y-2 text-xs text-neutral-800 font-bold">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Delivery Format:</span>
                  <span className="text-black font-black">Live Google Doc + Vault</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">License:</span>
                  <span className="text-black font-black">Personal & Commercial</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Updates:</span>
                  <span className="text-black font-black">Lifetime Free Updates</span>
                </div>
              </div>

            </div>

            {/* Trust & Guarantee Box */}
            <div className="p-4 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] space-y-1.5 text-xs text-black">
              <div className="flex items-center gap-1.5 font-black text-black">
                <ShieldCheck className="w-4 h-4 text-black stroke-[2.5]" />
                <span>KODEX Purchase Guarantee</span>
              </div>
              <p className="text-[11px] text-neutral-700 leading-relaxed font-medium">
                Direct access links are verified and protected. All customer data is handled under statutory privacy regulations with complete deletion rights.
              </p>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};
