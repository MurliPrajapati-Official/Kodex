import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Lock,
  User,
  LogOut,
  Settings,
  ChevronDown,
  ChevronRight,
  PackageCheck,
  Store,
  Menu,
  X,
  Shield,
  Sparkles,
  SlidersHorizontal
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { AccountTab } from './AccountSettingsPage';

interface HeaderProps {
  currentView: 'catalog' | 'account' | 'legal';
  onNavigateToCatalog: () => void;
  onNavigateToAccount: (tab: AccountTab) => void;
  onNavigateToLegal?: (tab: 'privacy' | 'terms') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigateToCatalog,
  onNavigateToAccount,
  onNavigateToLegal
}) => {
  const { user, isAuthenticated, loginWithGoogle, logout, openAuthModal } = useAuth();
  const { items, setIsCartOpen } = useCart();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Close mobile drawer on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setShowUserMenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Prevent background scrolling when mobile slider is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      console.warn('Sign-in error in header:', err);
      openAuthModal('Sign in to access your digital vault, cart, and account settings.');
    } finally {
      setIsLoggingIn(false);
      setIsMobileMenuOpen(false);
    }
  };

  const handleMobileNav = (action: () => void) => {
    action();
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-md border-b-[2.5px] border-black">
        <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 sm:h-18 lg:h-20 gap-2">
            
            {/* Brand Logo */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                onClick={onNavigateToCatalog}
                className="flex items-center gap-2.5 sm:gap-3 text-left focus:outline-none group cursor-pointer"
              >
                {/* Themed Neo-Brutalist Logo Icon */}
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFE600] border-2 border-black shadow-[2.5px_2.5px_0px_#000] flex items-center justify-center shrink-0 group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] group-hover:shadow-[3.5px_3.5px_0px_#000] transition-all">
                  <span className="font-serif font-black text-xl sm:text-2xl text-black select-none leading-none">K</span>
                </div>

                <div className="flex items-baseline gap-2 sm:gap-3">
                  <span className="font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-black group-hover:text-neutral-800 transition-colors">
                    KODEX
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-neutral-600 hidden md:inline-block border-l-2 border-black pl-3">
                    Website Assets & Toolkits
                  </span>
                </div>
              </button>
            </div>

            {/* Desktop Center Navigation */}
            {currentView !== 'catalog' && (
              <button
                onClick={onNavigateToCatalog}
                className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-black border-2 border-black rounded-lg bg-white shadow-[2px_2px_0px_#000] hover:shadow-[3px_3px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer"
              >
                <Store className="w-4 h-4" />
                <span>Store Catalog</span>
              </button>
            )}

            {/* Desktop Controls (Hidden on mobile < md) */}
            <div className="hidden md:flex items-center gap-2 sm:gap-3">
              
              {/* When NOT logged in: Show Google Sign-In Button */}
              {!isAuthenticated ? (
                <button
                  id="google-login-header-btn"
                  onClick={handleGoogleLogin}
                  disabled={isLoggingIn}
                  className="neo-btn-primary flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-black rounded-xl shrink-0"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  <span>{isLoggingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                </button>
              ) : (
                /* When Logged in: Vault button and User Dropdown */
                <div className="flex items-center gap-2">
                  
                  {/* Vault button */}
                  <button
                    id="header-vault-btn"
                    onClick={() => onNavigateToAccount('vault')}
                    className={`neo-btn flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-colors shrink-0 ${
                      currentView === 'account'
                        ? 'bg-black text-white'
                        : 'bg-white text-black'
                    }`}
                    title="My Digital Vault"
                  >
                    <Lock className={`w-3.5 h-3.5 ${currentView === 'account' ? 'text-white' : 'text-black'}`} />
                    <span>Vault</span>
                    {user && user.purchasedProductIds.length > 0 && (
                      <span
                        className={`text-xs font-black px-1.5 py-0.2 rounded-full border border-black ${
                          currentView === 'account'
                            ? 'bg-white text-black'
                            : 'bg-[#FFE600] text-black'
                        }`}
                      >
                        {user.purchasedProductIds.length}
                      </span>
                    )}
                  </button>

                  {/* User Dropdown */}
                  <div className="relative">
                    <button
                      id="user-profile-trigger"
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="neo-btn flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white text-black text-xs sm:text-sm font-bold max-w-[160px]"
                    >
                      <span className="font-bold text-black truncate">
                        {user.name}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-black shrink-0" />
                    </button>

                    {/* Dropdown Menu */}
                    {showUserMenu && (
                      <div className="absolute right-0 mt-2 w-64 sm:w-72 bg-white border-[2.5px] border-black rounded-xl shadow-[5px_5px_0px_#000] z-50 py-1.5 divide-y-2 divide-black animate-in fade-in duration-100">
                        <div className="px-4 py-3 bg-[#FFE600]/30">
                          <p className="font-serif font-black text-black text-sm truncate">{user.name}</p>
                          <p className="text-xs text-neutral-700 font-medium truncate">{user.email}</p>
                        </div>

                        <div className="py-1">
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              onNavigateToAccount('orders');
                            }}
                            className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-bold text-black hover:bg-[#FFE600]/20 flex items-center justify-between transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <ShoppingBag className="w-4 h-4 text-black" />
                              <span>Order Receipts</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                          </button>

                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              onNavigateToAccount('vault');
                            }}
                            className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-bold text-black hover:bg-[#FFE600]/20 flex items-center justify-between transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <Lock className="w-4 h-4 text-black" />
                              <span>My Digital Vault</span>
                            </span>
                          </button>

                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              onNavigateToAccount('profile');
                            }}
                            className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-bold text-black hover:bg-[#FFE600]/20 flex items-center gap-2 transition-colors"
                          >
                            <User className="w-4 h-4 text-black" />
                            <span>Profile Settings</span>
                          </button>

                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              onNavigateToAccount('preferences');
                            }}
                            className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-bold text-black hover:bg-[#FFE600]/20 flex items-center gap-2 transition-colors"
                          >
                            <Settings className="w-4 h-4 text-black" />
                            <span>Account Preferences</span>
                          </button>
                        </div>

                        <div className="py-1">
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              logout();
                            }}
                            className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                          >
                            <LogOut className="w-4 h-4 text-red-600" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* Shopping Cart Button */}
              <button
                id="header-cart-btn"
                onClick={() => setIsCartOpen(true)}
                className="neo-btn flex items-center gap-2 bg-white text-black px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold shrink-0"
                title="Shopping Cart"
              >
                <ShoppingBag className="w-4 h-4 text-black" />
                <span>Cart</span>
                <span className="bg-[#FFE600] text-black text-xs font-black px-2 py-0.5 rounded-full border border-black">
                  {items.length}
                </span>
              </button>

            </div>

            {/* Mobile Header Controls */}
            <div className="flex md:hidden items-center gap-2">
              
              {/* Mobile Cart Button */}
              <button
                id="header-cart-btn-mobile"
                onClick={() => setIsCartOpen(true)}
                className="neo-btn flex items-center gap-1.5 bg-white text-black px-3 py-1.5 rounded-lg text-xs font-bold"
                title="Shopping Cart"
                aria-label="Shopping Cart"
              >
                <ShoppingBag className="w-4 h-4 text-black" />
                {items.length > 0 && (
                  <span className="bg-[#FFE600] text-black text-[10px] font-black px-1.5 py-0.2 rounded-full border border-black">
                    {items.length}
                  </span>
                )}
              </button>

              {/* Mobile Hamburger Button */}
              <button
                id="header-mobile-menu-trigger"
                onClick={() => setIsMobileMenuOpen(true)}
                className="neo-btn p-2 rounded-lg bg-white text-black hover:bg-neutral-100 cursor-pointer"
                aria-label="Open Navigation Menu"
              >
                <Menu className="w-5 h-5 text-black stroke-[2.5]" />
              </button>

            </div>

          </div>
        </div>

        {/* Mobile Horizontal Quick Slider Pill Bar (Allows quick 1-touch horizontal sliding on mobile) */}
        <div className="md:hidden border-t border-neutral-200/80 bg-[#F4F3EE] px-3 py-1.5 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 w-max">
            <button
              onClick={() => onNavigateToCatalog()}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all whitespace-nowrap flex items-center gap-1 ${
                currentView === 'catalog'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white text-neutral-800 border border-neutral-300'
              }`}
            >
              <Store className="w-3 h-3" />
              <span>Catalog</span>
            </button>

            {isAuthenticated ? (
              <>
                <button
                  onClick={() => onNavigateToAccount('vault')}
                  className={`px-3 py-1 text-xs font-bold rounded-full transition-all whitespace-nowrap flex items-center gap-1 ${
                    currentView === 'account'
                      ? 'bg-neutral-950 text-white'
                      : 'bg-white text-neutral-800 border border-neutral-300'
                  }`}
                >
                  <Lock className="w-3 h-3" />
                  <span>My Vault ({user.purchasedProductIds.length})</span>
                </button>

                <button
                  onClick={() => onNavigateToAccount('orders')}
                  className="px-3 py-1 text-xs font-bold rounded-full bg-white text-neutral-800 border border-neutral-300 whitespace-nowrap flex items-center gap-1"
                >
                  <PackageCheck className="w-3 h-3" />
                  <span>Orders</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="px-3 py-1 text-xs font-bold rounded-full bg-white text-neutral-800 border border-neutral-300 whitespace-nowrap flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>{isLoggingIn ? 'Signing in...' : 'Sign In with Google'}</span>
              </button>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className="px-3 py-1 text-xs font-bold rounded-full bg-white text-neutral-800 border border-neutral-300 whitespace-nowrap flex items-center gap-1"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>Cart ({items.length})</span>
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MOBILE NAVIGATION SLIDER / DRAWER (Smooth Slide-In From Right) */}
      {/* ========================================================================= */}
      {isMobileMenuOpen && (
        <div
          id="mobile-navigation-slider-backdrop"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            id="mobile-navigation-slider-panel"
            className="w-full max-w-xs sm:max-w-sm bg-white border-l-2 border-neutral-900 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Slider Header */}
            <div className="p-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50 shrink-0">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-neutral-900" />
                <span className="font-serif text-lg font-bold text-neutral-950">Navigation Menu</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-neutral-500 hover:text-neutral-950 hover:bg-neutral-200 rounded-lg transition-colors"
                aria-label="Close Slider Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Slider Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              
              {/* Account / User Section */}
              {isAuthenticated ? (
                <div className="p-3.5 bg-neutral-900 text-white rounded-xl space-y-1 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Logged In Account
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                      Active
                    </span>
                  </div>
                  <p className="font-serif text-base font-bold truncate">{user.name}</p>
                  <p className="text-xs text-neutral-300 truncate">{user.email}</p>
                </div>
              ) : (
                <div className="p-3.5 bg-[#FAF9F5] border border-neutral-300 rounded-xl space-y-2.5">
                  <div>
                    <p className="font-serif text-sm font-bold text-neutral-950">Unlock Instant Access</p>
                    <p className="text-xs text-neutral-600">Sign in to access your orders, invoices, and saved toolkits.</p>
                  </div>
                  <button
                    onClick={handleGoogleLogin}
                    disabled={isLoggingIn}
                    className="w-full flex items-center justify-center gap-2 bg-neutral-950 hover:bg-black text-white py-2.5 px-3 rounded-lg text-xs font-bold transition-all shadow-xs"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                      />
                    </svg>
                    <span>{isLoggingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                  </button>
                </div>
              )}

              {/* Navigation Links in Slider */}
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 px-1 block mb-1">
                  Explore & Assets
                </span>

                <button
                  onClick={() => handleMobileNav(onNavigateToCatalog)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold transition-colors ${
                    currentView === 'catalog'
                      ? 'bg-neutral-950 text-white'
                      : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-900 border border-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Store className="w-4 h-4" />
                    <span>Store Catalog</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>

                <button
                  onClick={() => handleMobileNav(() => onNavigateToAccount('vault'))}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold transition-colors ${
                    currentView === 'account'
                      ? 'bg-neutral-950 text-white'
                      : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-900 border border-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4" />
                    <span>My Digital Vault</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isAuthenticated && user.purchasedProductIds.length > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                        {user.purchasedProductIds.length} unlocked
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 opacity-70" />
                  </div>
                </button>

                <button
                  onClick={() => handleMobileNav(() => onNavigateToAccount('orders'))}
                  className="w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold bg-neutral-50 hover:bg-neutral-100 text-neutral-900 border border-neutral-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <PackageCheck className="w-4 h-4" />
                    <span>Orders & Invoices</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>

                <button
                  onClick={() => handleMobileNav(() => onNavigateToAccount('profile'))}
                  className="w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold bg-neutral-50 hover:bg-neutral-100 text-neutral-900 border border-neutral-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4" />
                    <span>Profile Settings</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>

                <button
                  onClick={() => handleMobileNav(() => onNavigateToAccount('preferences'))}
                  className="w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold bg-neutral-50 hover:bg-neutral-100 text-neutral-900 border border-neutral-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Settings className="w-4 h-4" />
                    <span>Account Preferences</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>

                {onNavigateToLegal && (
                  <button
                    onClick={() => handleMobileNav(() => onNavigateToLegal('privacy'))}
                    className="w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold bg-neutral-50 hover:bg-neutral-100 text-neutral-900 border border-neutral-200 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Shield className="w-4 h-4" />
                      <span>Privacy & Licensing</span>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-70" />
                  </button>
                )}
              </div>

              {/* Shopping Cart Trigger in Slider */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="w-full flex items-center justify-between p-3.5 bg-[#FAF9F5] border border-neutral-300 rounded-xl text-xs font-bold text-neutral-950 transition-all hover:border-neutral-900"
                >
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-4 h-4 text-neutral-900" />
                    <span>Open Shopping Cart</span>
                  </div>
                  <span className="bg-neutral-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {items.length} items
                  </span>
                </button>
              </div>

            </div>

            {/* Slider Footer */}
            {isAuthenticated && (
              <div className="p-4 bg-neutral-50 border-t border-neutral-200 shrink-0">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center justify-center gap-2 p-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg border border-red-200 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
};

