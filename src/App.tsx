import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { AnalyticsProvider } from './context/AnalyticsContext';
import { CartProvider, useCart } from './context/CartContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { DIGITAL_PRODUCTS } from './data/products';

import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CheckoutModal } from './components/CheckoutModal';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';

import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';
import { AccountPage } from './pages/AccountPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SEOHead } from './components/SEOHead';

const StorefrontInner: React.FC = () => {
  const { route, navigateToCatalog, navigateToAccount, navigateToLegal } = useRouter();
  const { isCheckoutOpen, checkoutProduct, openCheckout, closeCheckout } = useCart();

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-neutral-900 flex flex-col selection:bg-neutral-900 selection:text-white">
      {/* Dynamic SEO Head Manager for Open Graph, Canonical, and Product Sitelinks */}
      <SEOHead />

      {/* 1. Global Header with navigation */}
      <Header
        currentView={route.type === 'product' ? 'catalog' : (route.type as any)}
        onNavigateToCatalog={navigateToCatalog}
        onNavigateToAccount={(tab) => navigateToAccount(tab)}
        onNavigateToLegal={(tab) => navigateToLegal(tab)}
      />

      {/* 2. Dedicated Individual Pages (Catalog, Product Preview, Account/Settings, Legal) */}
      <main className="flex-1">
        {route.type === 'catalog' && <CatalogPage products={DIGITAL_PRODUCTS} />}
        {route.type === 'product' && <ProductPage products={DIGITAL_PRODUCTS} />}
        {route.type === 'account' && <AccountPage products={DIGITAL_PRODUCTS} />}
        {route.type === 'legal' && <LegalPage />}
        {route.type === '404' && <NotFoundPage />}
      </main>

      {/* 3. Global Footer */}
      <Footer
        onNavigateToLegal={(tab) => navigateToLegal(tab)}
        onNavigateToAccount={(tab) => navigateToAccount(tab)}
        onNavigateToCatalog={navigateToCatalog}
      />

      {/* Checkout Modal, Cart Drawer & Auth Modal */}
      <CheckoutModal
        product={checkoutProduct}
        isOpen={isCheckoutOpen}
        onClose={closeCheckout}
        onOpenLibrary={() => navigateToAccount('vault')}
      />

      <CartDrawer onOpenCheckout={() => openCheckout(null)} />

      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <AnalyticsProvider>
      <AuthProvider>
        <CartProvider>
          <RouterProvider>
            <StorefrontInner />
          </RouterProvider>
        </CartProvider>
      </AuthProvider>
    </AnalyticsProvider>
  );
}
