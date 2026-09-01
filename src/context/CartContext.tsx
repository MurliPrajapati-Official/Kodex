import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, OrderRecord } from '../types';
import { useAnalytics } from './AnalyticsContext';
import { useAuth } from './AuthContext';
import { db, doc, setDoc, collection, query, where, onSnapshot } from '../lib/firebase';

interface CartContextType {
  items: Product[];
  addToCart: (product: Product) => boolean;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  totalPrice: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  checkoutProduct: Product | null;
  openCheckout: (product?: Product | null) => boolean;
  closeCheckout: () => void;
  orders: OrderRecord[];
  addOrder: (order: OrderRecord) => Promise<void>;
  isLoadingOrders: boolean;
}

const ORDERS_STORAGE_KEY = 'kodex_customer_orders';

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const { logEvent } = useAnalytics();
  const { user, isAuthenticated, openAuthModal } = useAuth();

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync orders from Firebase Firestore for the authenticated user
  useEffect(() => {
    if (!user || !user.id) {
      return;
    }

    setIsLoadingOrders(true);
    // Query orders created by this user
    const ordersRef = collection(db, 'orders');
    const q = query(ordersRef, where('userId', '==', user.id));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dbOrders: OrderRecord[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as OrderRecord;
        dbOrders.push(data);
      });

      // Sort newest first
      dbOrders.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });

      if (dbOrders.length > 0) {
        setOrders(dbOrders);
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(dbOrders));
      }
      setIsLoadingOrders(false);
    }, (error) => {
      console.warn('Firestore orders listener error:', error);
      setIsLoadingOrders(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Enforce mandatory login on Add to Cart
  const addToCart = (product: Product): boolean => {
    if (!isAuthenticated || !user) {
      openAuthModal(`Please log in with your Google account to add "${product.name}" to your cart.`);
      return false;
    }

    if (!items.some(i => i.id === product.id)) {
      setItems(prev => [...prev, product]);
      logEvent('cart_add', `Added ${product.name} (₹${product.price}) to cart`, product.name);
      setIsCartOpen(true);
    }
    return true;
  };

  const removeFromCart = (productId: string) => {
    const itemToRemove = items.find(i => i.id === productId);
    setItems(prev => prev.filter(i => i.id !== productId));
    if (itemToRemove) {
      logEvent('cart_remove', `Removed ${itemToRemove.name} from cart`, itemToRemove.name);
    }
  };

  const clearCart = () => {
    if (items.length > 0) {
      logEvent('cart_abandoned', `Cart cleared/abandoned with ${items.length} items`);
    }
    setItems([]);
  };

  const isInCart = (productId: string) => {
    return items.some(i => i.id === productId);
  };

  // Enforce mandatory login on Checkout
  const openCheckout = (product?: Product | null): boolean => {
    if (!isAuthenticated || !user) {
      const targetName = product ? `"${product.name}"` : 'your items';
      openAuthModal(`Please sign in with your Google account to complete your purchase of ${targetName}.`);
      return false;
    }

    if (product) {
      setCheckoutProduct(product);
    } else {
      setCheckoutProduct(null);
    }
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
    return true;
  };

  const closeCheckout = () => {
    setIsCheckoutOpen(false);
    setCheckoutProduct(null);
  };

  // Store completed orders into Firebase Firestore & local state
  const addOrder = async (order: OrderRecord) => {
    const fullOrder: OrderRecord = {
      ...order,
      userId: user?.id || order.userId || 'anonymous',
      customerEmail: user?.email || order.customerEmail,
      customerName: user?.name || order.customerName || 'Verified Customer',
      createdAt: order.createdAt || new Date().toISOString()
    };

    // Update local state immediately
    setOrders(prev => {
      const filtered = prev.filter(o => o.orderId !== fullOrder.orderId);
      const updated = [fullOrder, ...filtered];
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    logEvent('checkout_completed', `Payment success: ₹${order.pricePaid} for ${order.productName}`, order.productName);

    // Persist to Firebase Firestore 'orders' collection
    try {
      const orderDocRef = doc(db, 'orders', fullOrder.orderId);
      await setDoc(orderDocRef, fullOrder);
    } catch (err) {
      console.warn('Failed to save order to Firebase Firestore:', err);
    }
  };

  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        totalPrice,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        checkoutProduct,
        openCheckout,
        closeCheckout,
        orders,
        addOrder,
        isLoadingOrders
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
