import React from 'react';
import { X, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

interface CartDrawerProps {
  onOpenCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onOpenCheckout }) => {
  const { items, removeFromCart, clearCart, isCartOpen, setIsCartOpen, totalPrice } = useCart();
  const { isProductOwned } = useAuth();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-sm flex justify-end animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-white border-l-2 border-neutral-900 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50 shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-neutral-900" />
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-neutral-950">
              Shopping Cart ({items.length})
            </h3>
          </div>

          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 text-neutral-500 hover:text-neutral-950 hover:bg-neutral-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-2 text-neutral-600">
              <ShoppingBag className="w-10 h-10 mx-auto text-neutral-400" />
              <p className="font-serif font-bold text-neutral-900 text-xl">Your Cart is Empty</p>
              <p className="text-xs sm:text-sm text-neutral-600">Browse the catalog to add system prompts or templates.</p>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={`cart-item-${item.id}-${idx}`}
                className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="truncate pr-2">
                    <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                      {item.category}
                    </span>
                    <h4 className="font-serif text-base sm:text-lg font-bold text-neutral-950 mt-0.5 truncate">
                      {item.name}
                    </h4>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-1 text-neutral-400 hover:text-red-600 transition-colors shrink-0"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-neutral-200 text-xs">
                  <span className="text-[11px] font-semibold text-neutral-600">{item.fileSizeOrTokens}</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-serif text-lg sm:text-xl font-bold text-neutral-950">₹{item.price}</span>
                    <span className="text-xs text-neutral-400 line-through">₹{item.originalPrice}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer & Checkout Action */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 bg-neutral-50 border-t border-neutral-200 space-y-3 shrink-0">
            <div className="flex justify-between items-baseline">
              <span className="text-sm font-semibold text-neutral-700">Total</span>
              <span className="font-serif text-2xl sm:text-3xl font-extrabold text-neutral-950">₹{totalPrice}</span>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                onOpenCheckout();
              }}
              className="w-full py-3 bg-neutral-950 hover:bg-black text-white font-bold text-sm sm:text-base rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs active:scale-[0.98]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={clearCart}
              className="w-full text-center text-xs font-semibold text-neutral-500 hover:text-red-600 hover:underline"
            >
              Clear Cart
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
