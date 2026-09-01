import React from 'react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useAnalytics } from '../context/AnalyticsContext';
import { ArrowUpRight, Check, ShoppingBag, Lock, Sparkles, Layers, ExternalLink, Zap } from 'lucide-react';

interface ProductCatalogProps {
  products: Product[];
  searchQuery: string;
  onSelectProduct: (product: Product) => void;
  onOpenLibrary: () => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  searchQuery,
  onSelectProduct,
  onOpenLibrary
}) => {
  const { isProductOwned } = useAuth();
  const { addToCart, isInCart, openCheckout } = useCart();
  const { logEvent } = useAnalytics();

  // Filter products based on search query
  const filteredProducts = products.filter(product => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();

    return (
      product.name.toLowerCase().includes(query) ||
      product.tagline.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.compatibility.toLowerCase().includes(query)
    );
  });

  return (
    <section id="catalog-section" className="py-8 sm:py-12 bg-[#FAF9F5]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Clean Catalog Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between pb-4 sm:pb-5 border-b-2 border-neutral-900 gap-2 sm:gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-neutral-950 tracking-tight">
              Featured Digital Assets & Toolkits
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mt-0.5">
              Select any digital product to explore its specifications, feature breakdown, and instant access license.
            </p>
          </div>

          <div className="text-xs sm:text-sm font-semibold text-neutral-700">
            Showing {filteredProducts.length} digital asset{filteredProducts.length === 1 ? '' : 's'}
          </div>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="py-12 sm:py-16 text-center bg-white border border-dashed border-neutral-300 rounded-xl p-6 sm:p-8">
            <p className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900">
              No digital assets found for "{searchQuery}"
            </p>
            <p className="text-sm sm:text-base text-neutral-600 mt-1.5">
              Try searching for "resource", "prompt", "architecture", or "ui".
            </p>
          </div>
        )}

        {/* High-Legibility Shop Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product, idx) => {
            const isOwned = isProductOwned(product.id);
            const inCart = isInCart(product.id);

            return (
              <div
                key={`prod-card-${product.id}-${idx}`}
                id={`product-card-${product.id}`}
                className="bg-white border-2 border-neutral-300 hover:border-neutral-900 rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 shadow-xs hover:shadow-lg group"
              >
                {/* Top: Category Badge & Ownership status */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-100 border border-neutral-200 rounded-lg text-xs font-bold text-neutral-800 uppercase tracking-wide">
                      <Layers className="w-3.5 h-3.5 text-neutral-900" />
                      <span>{product.badge || 'Digital Asset'}</span>
                    </span>

                    {isOwned && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>Purchased</span>
                      </span>
                    )}
                  </div>

                  {/* Product Title - Clear Serif with navigation click */}
                  <h3
                    onClick={() => {
                      logEvent('page_view', `Clicked product card: ${product.name}`);
                      onSelectProduct(product);
                    }}
                    className="font-serif text-xl sm:text-2xl font-bold text-neutral-950 group-hover:text-black leading-snug cursor-pointer hover:underline mb-2"
                  >
                    {product.name}
                  </h3>

                  {/* Tagline / Subtitle */}
                  <p className="text-sm text-neutral-600 leading-relaxed mb-4 line-clamp-2">
                    {product.tagline}
                  </p>

                  {/* Key Highlights Teaser Box */}
                  <div className="space-y-1.5 mb-5 bg-[#FAF9F5] p-3 rounded-xl border border-neutral-200">
                    <span className="text-[11px] font-bold text-neutral-900 uppercase tracking-wider block">
                      Asset Specifications:
                    </span>
                    <p className="text-xs text-neutral-600 font-medium leading-snug">
                      {product.fileSizeOrTokens}
                    </p>
                  </div>

                  {/* Delivery Format badge */}
                  <div className="text-xs font-medium text-neutral-700 mb-4 flex items-center gap-1.5">
                    <span className="font-bold text-neutral-950">Delivery:</span>
                    <span className="truncate">{product.compatibility.split('•')[0] || 'Instant Cloud Vault Access'}</span>
                  </div>
                </div>

                {/* Bottom: Price and Purchase Actions */}
                <div className="pt-4 border-t border-neutral-200 mt-auto space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-neutral-500 block">Price</span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif text-2xl sm:text-3xl font-extrabold text-neutral-950">
                          ₹{product.price}
                        </span>
                        <span className="text-sm text-neutral-400 line-through">
                          ₹{product.originalPrice}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectProduct(product)}
                      className="px-3 py-1.5 text-xs font-bold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <span>View Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Action Buttons */}
                  {isOwned ? (
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={product.fullPayload.downloadLink || 'https://docs.google.com/document/d/11SISqtCZLW36a-0J7-CtQOCUL6DybSUrDl002R9N1_Q/edit?usp=drive_link'}
                        target="_blank"
                        rel="noreferrer"
                        className="py-3 bg-neutral-950 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Asset</span>
                      </a>
                      <button
                        onClick={onOpenLibrary}
                        className="py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-neutral-300"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Vault</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          addToCart(product);
                          logEvent('cart_add', `Added to cart: ${product.name}`);
                        }}
                        disabled={inCart}
                        className={`py-3 px-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1 transition-all ${
                          inCart
                            ? 'bg-neutral-100 text-neutral-500 border-neutral-300 cursor-default'
                            : 'bg-white hover:bg-neutral-100 text-neutral-950 border-neutral-900'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{inCart ? 'In Cart' : 'Add to Cart'}</span>
                      </button>

                      <button
                        onClick={() => {
                          logEvent('checkout_started', `Direct buy for ${product.name}`);
                          openCheckout(product);
                        }}
                        className="py-3 px-2 bg-neutral-950 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-all shadow-xs active:scale-[0.98]"
                      >
                        <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>Buy Now</span>
                      </button>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
