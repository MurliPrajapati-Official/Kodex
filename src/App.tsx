import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { AnalyticsProvider } from './context/AnalyticsContext';
import { CartProvider, useCart } from './context/CartContext';
import { DIGITAL_PRODUCTS } from './data/products';
import { Product } from './types';

import { Header } from './components/Header';
import { SearchHero } from './components/SearchHero';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CheckoutModal } from './components/CheckoutModal';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { AccountSettingsPage, AccountTab } from './components/AccountSettingsPage';
import { LegalPage, LegalTab } from './components/LegalPage';
import { Footer } from './components/Footer';

const StorefrontInner: React.FC = () => {
  const [currentView, setCurrentView] = useState<'catalog' | 'product' | 'account' | 'legal'>('catalog');
  const [accountTab, setAccountTab] = useState<AccountTab>('orders');
  const [legalTab, setLegalTab] = useState<LegalTab>('privacy');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(DIGITAL_PRODUCTS[0] || null);

  const { isCheckoutOpen, checkoutProduct, openCheckout, closeCheckout } = useCart();

  const handleNavigateToAccount = (tab: AccountTab = 'orders') => {
    setAccountTab(tab);
    setCurrentView('account');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToCatalog = () => {
    setCurrentView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToLegal = (tab: LegalTab = 'privacy') => {
    setLegalTab(tab);
    setCurrentView('legal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-neutral-900 flex flex-col selection:bg-neutral-900 selection:text-white">
      {/* 1. Top Header */}
      <Header
        currentView={currentView === 'product' ? 'catalog' : currentView}
        onNavigateToCatalog={handleNavigateToCatalog}
        onNavigateToAccount={handleNavigateToAccount}
        onNavigateToLegal={handleNavigateToLegal}
      />

      {/* 2. Main Page Views: Catalog / Dedicated Product Page / Account Vault / Legal Page */}
      <main className="flex-1">
        {currentView === 'catalog' && (
          <>
            {/* Search & Hero */}
            <SearchHero
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              products={DIGITAL_PRODUCTS}
              onSelectProduct={handleSelectProduct}
            />

            {/* Shop Catalog Grid */}
            <ProductCatalog
              products={DIGITAL_PRODUCTS}
              searchQuery={searchQuery}
              onSelectProduct={handleSelectProduct}
              onOpenLibrary={() => handleNavigateToAccount('vault')}
            />
          </>
        )}

        {/* Dedicated Product Page */}
        {currentView === 'product' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            onBackToCatalog={handleNavigateToCatalog}
            onOpenVault={() => handleNavigateToAccount('vault')}
            onNavigateToLegal={handleNavigateToLegal}
          />
        )}

        {currentView === 'account' && (
          <AccountSettingsPage
            products={DIGITAL_PRODUCTS}
            activeTab={accountTab}
            onTabChange={setAccountTab}
            onBackToCatalog={handleNavigateToCatalog}
            onNavigateToLegal={handleNavigateToLegal}
          />
        )}

        {currentView === 'legal' && (
          <LegalPage
            initialTab={legalTab}
            onBackToCatalog={handleNavigateToCatalog}
          />
        )}
      </main>

      {/* 3. Footer with direct links to legal & account pages */}
      <Footer
        onNavigateToLegal={handleNavigateToLegal}
        onNavigateToAccount={handleNavigateToAccount}
        onNavigateToCatalog={handleNavigateToCatalog}
      />

      {/* Checkout Modal, Cart Drawer & Mandatory Auth Modal */}
      <CheckoutModal
        product={checkoutProduct}
        isOpen={isCheckoutOpen}
        onClose={closeCheckout}
        onOpenLibrary={() => handleNavigateToAccount('vault')}
      />

      <CartDrawer
        onOpenCheckout={() => openCheckout(null)}
      />

      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <AnalyticsProvider>
      <AuthProvider>
        <CartProvider>
          <StorefrontInner />
        </CartProvider>
      </AuthProvider>
    </AnalyticsProvider>
  );
}
