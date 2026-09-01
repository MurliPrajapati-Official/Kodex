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
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* Left Column: Product Showcase & Sales Arguments (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Badges & Meta */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-neutral-950 text-white rounded-full text-xs font-bold uppercase tracking-wider">
                {product.badge || 'Digital Product'}
              </span>
              <span className="px-3 py-1 bg-neutral-100 border border-neutral-300 rounded-full text-xs font-bold text-neutral-800">
                {product.fileSizeOrTokens}
              </span>
              {isOwned ? (
                <span className="px-3 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-full text-xs font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Licensed & Unlocked</span>
                </span>
              ) : (
                <span className="px-3 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Instant Cloud Delivery</span>
                </span>
              )}
            </div>

            {/* Main Product Title & Tagline */}
            <div className="space-y-2">
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-neutral-950 leading-tight tracking-tight">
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

            {/* High-Impact Value Proposition Box */}
            <div className="bg-white border-2 border-neutral-300 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-neutral-950">
                Why Buy This Digital Asset?
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-[#FAF9F5] border border-neutral-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-neutral-950">
                    <Clock className="w-4 h-4 text-neutral-800" />
                    <span>Saves 100+ Hours</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-snug">
                    Skip countless hours scouring obscure repositories, forums, and outdated blog posts.
                  </p>
                </div>

                <div className="p-3 bg-[#FAF9F5] border border-neutral-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-neutral-950">
                    <ShieldCheck className="w-4 h-4 text-neutral-800" />
                    <span>Zero Generic Fluff</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-snug">
                    Every resource is hand-vetted for production readiness, responsiveness, and top-tier aesthetics.
                  </p>
                </div>

                <div className="p-3 bg-[#FAF9F5] border border-neutral-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-neutral-950">
                    <FileSpreadsheet className="w-4 h-4 text-neutral-800" />
                    <span>Live Google Docs Access</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-snug">
                    Direct access provided immediately at checkout and permanently synced in your account vault.
                  </p>
                </div>

                <div className="p-3 bg-[#FAF9F5] border border-neutral-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-neutral-950">
                    <Zap className="w-4 h-4 text-neutral-800" />
                    <span>Lifetime Document Updates</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-snug">
                    Continuous document updates as new cutting-edge tools and frameworks emerge.
                  </p>
                </div>
              </div>
            </div>

            {/* Product Overview & Description */}
            <div className="bg-white border-2 border-neutral-300 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-neutral-900" />
                  <h3 className="font-serif text-lg font-bold text-neutral-950">
                    Product Description & Overview
                  </h3>
                </div>
                <span className="text-xs font-semibold text-neutral-500">
                  Full Overview
                </span>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm text-neutral-700 leading-relaxed">
                <p>
                  {product.description}
                </p>

                <div className="p-3.5 bg-[#FAF9F5] border border-neutral-200 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-neutral-950 uppercase tracking-wide block">
                    What&apos;s Included In This Directory:
                  </span>
                  <p className="text-xs text-neutral-600 leading-normal">
                    This directory brings together 32+ hand-vetted web development and UI/UX resources across copy-paste UI component libraries, 3D interactive inspiration galleries, high-performance animation engines, full website and dashboard templates, modern design systems, automated color palette extractors, studio graphics, and commercial typography specimens.
                  </p>
                </div>

                {isOwned && (
                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Document Unlocked</span>
                    </span>
                    <a
                      href={product.fullPayload.downloadLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-neutral-950 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Open Master Google Doc</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Deliverables List */}
            <div className="bg-white border-2 border-neutral-300 rounded-2xl p-5 sm:p-6 space-y-3">
              <h3 className="font-serif text-lg font-bold text-neutral-950">
                Included Deliverables & Licensing
              </h3>

              <ul className="space-y-2 text-xs sm:text-sm text-neutral-700">
                {product.deliverables.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* FAQ Section */}
            <div className="bg-white border border-neutral-300 rounded-2xl p-5 sm:p-6 space-y-3">
              <h3 className="font-serif text-lg font-bold text-neutral-950 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-neutral-800" />
                <span>Frequently Asked Questions</span>
              </h3>

              <div className="space-y-3 divide-y divide-neutral-100 text-xs sm:text-sm">
                <div className="pt-2 space-y-1">
                  <p className="font-bold text-neutral-900">How do I access the files after purchase?</p>
                  <p className="text-neutral-600">
                    Immediately upon successful checkout, you receive the direct live Google Docs master document link and the item is permanently stored in your account Digital Vault.
                  </p>
                </div>

                <div className="pt-3 space-y-1">
                  <p className="font-bold text-neutral-900">Can I use this for client and commercial projects?</p>
                  <p className="text-neutral-600">
                    Yes! All toolkits come with a commercial use license allowing unlimited personal, client, and production agency projects.
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Sticky Purchase Action Box (5 Cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 space-y-4">
            
            <div className="bg-white border-2 border-neutral-900 rounded-2xl p-5 sm:p-7 shadow-lg space-y-5">
              
              {/* Pricing row */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Digital Product License
                  </span>
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-xs font-bold rounded-md">
                    70% OFF Limited Offer
                  </span>
                </div>

                <div className="flex items-baseline gap-3 mt-2">
                  <span className="font-serif text-4xl sm:text-5xl font-extrabold text-neutral-950">
                    ₹{product.price}
                  </span>
                  <span className="text-lg text-neutral-400 line-through">
                    ₹{product.originalPrice}
                  </span>
                  <span className="text-xs font-bold text-neutral-700 bg-neutral-100 px-2 py-1 rounded">
                    One-time payment
                  </span>
                </div>
              </div>

              {/* Ownership State or Purchase Actions */}
              {isOwned ? (
                <div className="space-y-3 pt-2">
                  <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Product Unlocked & Activated</span>
                    </div>
                    <p className="text-xs text-emerald-800">
                      You own this product. Direct document redirect and vault synchronization active.
                    </p>
                  </div>

                  <a
                    id="pdp-direct-access-doc-btn"
                    href={product.fullPayload.downloadLink || 'https://docs.google.com/document/d/11SISqtCZLW36a-0J7-CtQOCUL6DybSUrDl002R9N1_Q/edit?usp=drive_link'}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 px-4 bg-neutral-950 hover:bg-black text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] group"
                  >
                    <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span>Open Master Resources Document (Google Docs)</span>
                  </a>

                  <button
                    onClick={onOpenVault}
                    className="w-full py-3 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors border border-neutral-300"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>View in Account Vault</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-2">
                  <button
                    id="pdp-buy-now-btn"
                    onClick={() => {
                      logEvent('checkout_started', `Direct buy initiated from PDP: ${product.name}`);
                      openCheckout(product);
                    }}
                    className="w-full py-4 px-6 bg-neutral-950 hover:bg-black text-white font-bold text-base rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] group"
                  >
                    <Zap className="w-4 h-4 fill-amber-400 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span>Buy Now — ₹{product.price}</span>
                  </button>

                  <button
                    id="pdp-add-to-cart-btn"
                    onClick={() => {
                      addToCart(product);
                      logEvent('cart_add', `Added to cart from PDP: ${product.name}`);
                    }}
                    disabled={inCart}
                    className={`w-full py-3 px-4 font-bold text-xs rounded-xl border flex items-center justify-center gap-2 transition-all ${
                      inCart
                        ? 'bg-neutral-100 text-neutral-500 border-neutral-300 cursor-default'
                        : 'bg-white hover:bg-neutral-100 text-neutral-950 border-neutral-900'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{inCart ? 'Item in Cart (Ready for Checkout)' : 'Add to Cart'}</span>
                  </button>

                  <div className="text-[11px] text-center text-neutral-500 pt-1 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Instant Google Docs Delivery & DPDP 2023 Compliant</span>
                  </div>
                </div>
              )}

              {/* Summary Checklist */}
              <div className="border-t border-neutral-200 pt-4 space-y-2 text-xs text-neutral-700">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Delivery Format:</span>
                  <span className="font-semibold text-neutral-900">Live Google Doc + Vault</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">License:</span>
                  <span className="font-semibold text-neutral-900">Personal & Commercial</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Updates:</span>
                  <span className="font-semibold text-emerald-700">Lifetime Free Updates</span>
                </div>
              </div>

            </div>

            {/* Trust & Guarantee Box */}
            <div className="p-4 bg-neutral-100 border border-neutral-200 rounded-xl space-y-2 text-xs text-neutral-700">
              <div className="flex items-center gap-1.5 font-bold text-neutral-950">
                <ShieldCheck className="w-4 h-4 text-neutral-900" />
                <span>KODEX Purchase Guarantee</span>
              </div>
              <p className="text-[11px] text-neutral-600 leading-relaxed">
                Direct access links are verified and protected. All customer data is handled under DPDP 2023 guidelines with explicit consent controls.
              </p>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};
