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
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-[#FAF9F5] border-l-[3px] border-black h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b-[2.5px] border-black flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#FFE600] border-2 border-black rounded-lg shadow-[2px_2px_0px_#000]">
              <ShoppingBag className="w-5 h-5 text-black" />
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-black text-black">
              Shopping Cart ({items.length})
            </h3>
          </div>

          <button
            onClick={() => setIsCartOpen(false)}
            className="w-8 h-8 rounded-lg border-2 border-black bg-white hover:bg-neutral-100 shadow-[2px_2px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-black stroke-[2.5]" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3 text-black">
              <div className="w-16 h-16 bg-white border-2 border-black rounded-2xl shadow-[4px_4px_0px_#000] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8 text-black" />
              </div>
              <p className="font-serif font-black text-black text-xl">Your Cart is Empty</p>
              <p className="text-xs sm:text-sm text-neutral-600 font-semibold">Browse the catalog to add assets or toolkits.</p>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={`cart-item-${item.id}-${idx}`}
                className="p-4 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="truncate pr-2">
                    <span className="text-[10px] uppercase font-black text-neutral-500 block">
                      {item.category}
                    </span>
                    <h4 className="font-serif text-base sm:text-lg font-bold text-black mt-0.5 truncate">
                      {item.name}
                    </h4>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-1.5 text-neutral-400 hover:text-black border border-transparent hover:border-black hover:bg-red-50 rounded transition-colors shrink-0 cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-neutral-200 text-xs">
                  <span className="text-[11px] font-bold text-neutral-600">{item.fileSizeOrTokens}</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-serif text-lg sm:text-xl font-black text-black">₹{item.price}</span>
                    <span className="text-xs text-neutral-400 line-through font-bold">₹{item.originalPrice}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer & Checkout Action */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t-[2.5px] border-black space-y-4 shrink-0">
            <div className="flex justify-between items-baseline">
              <span className="text-sm font-black text-black uppercase tracking-wider">Total</span>
              <span className="font-serif text-2xl sm:text-3xl font-black text-black">₹{totalPrice}</span>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                onOpenCheckout();
              }}
              className="neo-btn-primary w-full py-4 bg-[#FFE600] text-black font-black text-base rounded-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-5 h-5 stroke-[2.5]" />
            </button>

            <button
              onClick={clearCart}
              className="w-full text-center text-xs font-bold text-neutral-500 hover:text-black hover:underline cursor-pointer"
            >
              Clear Cart
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
