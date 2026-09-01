import React from 'react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useAnalytics } from '../context/AnalyticsContext';
import { ArrowUpRight, Check, ShoppingBag, ExternalLink, Zap, Layers } from 'lucide-react';

interface ProductCatalogProps {
  products: Product[];
  searchQuery: string;
  onSelectProduct: (product: Product) => void;
  onOpenLibrary: () => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  searchQuery,
  onSelectProduct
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
    <section id="catalog-section" className="py-12 sm:py-16 bg-[#FAF9F5]">
      <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Catalog Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between pb-5 border-b border-neutral-300 gap-2 mb-8 sm:mb-10">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-neutral-950 tracking-tight">
              Curated Digital Products & Toolkits
            </h2>
          </div>

          <div className="text-xs sm:text-sm font-medium text-neutral-500">
            {filteredProducts.length} digital asset{filteredProducts.length === 1 ? '' : 's'} available
          </div>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="py-16 text-center bg-white border border-neutral-300 rounded-2xl p-8 max-w-xl mx-auto">
            <p className="font-serif text-xl sm:text-2xl font-bold text-neutral-900">
              No digital assets found for &quot;{searchQuery}&quot;
            </p>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1.5">
              Try searching for &quot;resource&quot;, &quot;ui&quot;, &quot;templates&quot;, or &quot;prompt&quot;.
            </p>
          </div>
        )}

        {/* Proportional, Standard Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => {
            const isOwned = isProductOwned(product.id);
            const inCart = isInCart(product.id);
            const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

            return (
              <div
                key={product.id}
                id={`product-card-${product.id}`}
                className="bg-white border-[2.5px] border-black rounded-2xl p-6 flex flex-col justify-between shadow-[4px_4px_0px_#000] hover:shadow-[7px_7px_0px_#000] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all duration-150 group space-y-5"
              >
                {/* Top: Category Pill & Status */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFE600] border-2 border-black rounded-lg text-xs font-black text-black uppercase tracking-wide shadow-[2px_2px_0px_#000]">
                      <Layers className="w-3.5 h-3.5 text-black stroke-[2.5]" />
                      <span>{product.badge || 'Digital Asset'}</span>
                    </span>

                    {isOwned && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#86EFAC] text-black border-2 border-black rounded-md text-xs font-black shadow-[2px_2px_0px_#000] shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Purchased</span>
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3
                    onClick={() => {
                      logEvent('page_view', `Clicked product: ${product.name}`);
                      onSelectProduct(product);
                    }}
                    className="font-serif text-xl sm:text-2xl font-black text-black group-hover:underline leading-snug cursor-pointer pt-1"
                  >
                    {product.name}
                  </h3>

                  {/* Tagline */}
                  <p className="text-xs sm:text-sm text-neutral-700 line-clamp-3 leading-relaxed font-medium">
                    {product.tagline}
                  </p>
                </div>

                {/* Bottom: Price and Actions */}
                <div className="pt-4 border-t-2 border-black space-y-3.5 mt-auto">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-black text-neutral-500 block mb-0.5">
                        Instant Access
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif text-2xl sm:text-3xl font-black text-black">
                          ₹{product.price}
                        </span>
                        <span className="text-sm text-neutral-400 line-through font-bold">
                          ₹{product.originalPrice}
                        </span>
                        <span className="text-xs font-black text-black bg-[#FDA4AF] border-2 border-black px-2 py-0.5 rounded shadow-[1.5px_1.5px_0px_#000]">
                          {discountPercent}% OFF
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-xs font-black text-black hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Explore</span>
                      <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>

                  {/* Action Buttons */}
                  {isOwned ? (
                    <a
                      href={product.fullPayload.downloadLink || 'https://docs.google.com/document/d/11SISqtCZLW36a-0J7-CtQOCUL6DybSUrDl002R9N1_Q/edit?usp=drive_link'}
                      target="_blank"
                      rel="noreferrer"
                      className="neo-btn-primary w-full py-3 bg-[#FFE600] text-black font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
                    >
                      <ExternalLink className="w-4 h-4 stroke-[2.5]" />
                      <span>Open Master Document</span>
                    </a>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(product);
                          logEvent('cart_add', `Added to cart: ${product.name}`);
                        }}
                        disabled={inCart}
                        className={`neo-btn py-2.5 px-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer ${
                          inCart
                            ? 'bg-neutral-200 text-neutral-500 border-2 border-neutral-400 cursor-default shadow-none'
                            : 'bg-white text-black'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{inCart ? 'In Cart' : 'Add to Cart'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          logEvent('checkout_started', `Catalog buy: ${product.name}`);
                          openCheckout(product);
                        }}
                        className="neo-btn-primary py-2.5 px-2 text-xs font-black rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-black text-black" />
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
