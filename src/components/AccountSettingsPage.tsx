import React, { useState } from 'react';
import { Product, OrderRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useAnalytics } from '../context/AnalyticsContext';
import { RESOURCE_PILLARS } from '../data/products';
import { generateAndDownloadInvoice } from '../utils/invoice';
import {
  User,
  PackageCheck,
  Lock,
  Settings,
  ArrowLeft,
  Download,
  Copy,
  Check,
  ExternalLink,
  Calendar,
  ShoppingBag,
  Bell,
  Save,
  CheckCircle2,
  Trash2,
  FileText,
  Globe,
  Sparkles,
  Bookmark,
  UserX
} from 'lucide-react';

export type AccountTab = 'orders' | 'vault' | 'profile' | 'preferences';

interface AccountSettingsPageProps {
  products: Product[];
  activeTab: AccountTab;
  onTabChange: (tab: AccountTab) => void;
  onBackToCatalog: () => void;
  onNavigateToLegal: (tab: 'privacy' | 'terms') => void;
}

export const AccountSettingsPage: React.FC<AccountSettingsPageProps> = ({
  products,
  activeTab,
  onTabChange,
  onBackToCatalog,
  onNavigateToLegal
}) => {
  const { user, isAuthenticated, loginWithGoogle, logout, updateProfile, openAuthModal, deleteAccountAndEraseData } = useAuth();
  const { orders } = useCart();
  const { clearTelemetryData } = useAnalytics();

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [downloadReceipts, setDownloadReceipts] = useState(true);
  const [profileSaved, setProfileSaved] = useState(false);

  // Copy state for prompts
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [sessionCleared, setSessionCleared] = useState(false);

  // Sync profile when user changes
  React.useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      updateProfile({ name: name.trim(), email: email.trim() });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    }
  };

  const handleCopyPrompt = (id: string, text?: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2000);
  };

  const handleClearSession = () => {
    clearTelemetryData();
    setSessionCleared(true);
    setTimeout(() => setSessionCleared(false), 3000);
  };

  // Compile user purchases
  const purchasedIds = user?.purchasedProductIds || [];
  const ownedProducts = products.filter(p => purchasedIds.includes(p.id));

  // Synthesize orders with product records
  const synthesizedOrders: Array<{ order?: OrderRecord; product: Product }> = [];
  orders.forEach((order) => {
    const product = products.find(p => p.id === order.productId);
    if (product) {
      synthesizedOrders.push({ order, product });
    }
  });
  purchasedIds.forEach((pid) => {
    if (!synthesizedOrders.some(item => item.product.id === pid)) {
      const product = products.find(p => p.id === pid);
      if (product) {
        synthesizedOrders.push({ product });
      }
    }
  });

  // If not logged in, show dedicated sign-in screen
  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <button
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-neutral-600 hover:text-neutral-950 mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Store Catalog</span>
        </button>

        <div className="bg-white border-2 border-neutral-900 rounded-2xl p-6 sm:p-10 text-center space-y-5 shadow-lg">
          <div className="w-14 h-14 rounded-full bg-neutral-100 border border-neutral-300 text-neutral-900 flex items-center justify-center mx-auto">
            <User className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950">
              Customer Account & Orders
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Sign in with your Google account to access your purchase history, download unlocked prompts and templates, and manage account preferences.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={async () => {
                try {
                  await loginWithGoogle();
                } catch {
                  openAuthModal('Sign in to access your purchase history and download keys.');
                }
              }}
              className="inline-flex items-center gap-2.5 bg-neutral-900 hover:bg-black text-white px-6 py-3.5 text-sm sm:text-base font-bold rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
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
              <span>Sign in with Google</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AccountTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: 'orders', label: 'My Orders & Invoices', shortLabel: 'Orders', icon: PackageCheck, count: synthesizedOrders.length },
    { id: 'vault', label: 'Digital Vault (Downloads)', shortLabel: 'Vault', icon: Lock, count: ownedProducts.length },
    { id: 'profile', label: 'Profile Information', shortLabel: 'Profile', icon: User },
    { id: 'preferences', label: 'Account Preferences', shortLabel: 'Preferences', icon: Settings }
  ];

  return (
    <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-neutral-300">
        <div>
          <button
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-neutral-600 hover:text-neutral-950 mb-1 group transition-colors"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Store Catalog</span>
          </button>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-neutral-950">
            Account & Deliverables
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div>
            <p className="font-bold text-neutral-950 text-sm sm:text-base leading-tight">{user.name}</p>
            <p className="text-xs sm:text-sm text-neutral-600">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Horizontal Tab Scroller */}
      <div className="lg:hidden pt-4 pb-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all shrink-0 ${
                  isActive
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-300'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-neutral-600'}`} />
                <span>{tab.shortLabel}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-neutral-200 text-neutral-800'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 pt-4 sm:pt-6">
        
        {/* Left Tab Navigation Sidebar (Desktop only) */}
        <aside className="hidden lg:block lg:col-span-3 space-y-3">
          <div className="bg-white border border-neutral-300 rounded-xl p-1.5 space-y-1 shadow-xs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all text-left ${
                    isActive
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-neutral-600'}`} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.count !== undefined && (
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-neutral-200 text-neutral-800'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Account Info Card */}
          <div className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs space-y-1.5 text-neutral-700">
            <p className="font-bold text-neutral-900">Signed In Account</p>
            <p className="text-neutral-600 leading-normal truncate">
              {user.email}
            </p>
            <button
              onClick={logout}
              className="font-bold text-red-600 hover:underline block pt-0.5"
            >
              Sign out
            </button>
          </div>
        </aside>

        {/* Right Content Area - Compact, High-Density Cards */}
        <main className="lg:col-span-9 bg-white border border-neutral-300 rounded-xl p-4 sm:p-6 lg:p-7 shadow-xs">
          
          {/* ================================================================= */}
          {/* TAB 1: MY ORDERS & INVOICES */}
          {/* ================================================================= */}
          {activeTab === 'orders' && (
            <div className="space-y-4 sm:space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-200 gap-1">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-neutral-950">
                    Order History & Invoices
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-600">
                    Verified receipts, tax invoices, and direct digital deliverables.
                  </p>
                </div>
                <span className="text-xs font-semibold text-neutral-500">
                  {synthesizedOrders.length} {synthesizedOrders.length === 1 ? 'Order' : 'Orders'}
                </span>
              </div>

              {synthesizedOrders.length === 0 ? (
                <div className="py-10 text-center space-y-3 border border-dashed border-neutral-300 rounded-xl p-6 bg-neutral-50">
                  <div className="w-12 h-12 rounded-full bg-neutral-200 text-neutral-700 flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl font-bold text-neutral-950">
                      No Orders Yet
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-600 max-w-sm mx-auto">
                      When you acquire toolkits or templates, your invoices and direct access links will appear here.
                    </p>
                  </div>
                  <div className="pt-1">
                    <button
                      onClick={onBackToCatalog}
                      className="px-5 py-2.5 bg-neutral-950 hover:bg-black text-white font-bold text-xs sm:text-sm rounded-lg transition-colors"
                    >
                      Browse Catalog
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  {synthesizedOrders.map(({ order, product }, idx) => {
                    const isPromptCopied = copiedPromptId === product.id;
                    const itemKey = order?.orderId ? `order-rec-${order.orderId}` : `order-synth-${product.id}-${idx}`;

                    return (
                      <div
                        key={itemKey}
                        className="p-3.5 sm:p-4 bg-neutral-50/70 border border-neutral-300 hover:border-neutral-400 rounded-xl space-y-3 transition-colors"
                      >
                        {/* Header info */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-2.5 border-b border-neutral-200">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] uppercase font-bold text-neutral-500 tracking-wider">
                                {product.category}
                              </span>
                              <span className="text-neutral-300">•</span>
                              <span className="text-[11px] text-neutral-500 font-mono">
                                SKU: {product.sku}
                              </span>
                              {order?.transactionId && (
                                <>
                                  <span className="text-neutral-300">•</span>
                                  <span className="text-[11px] text-neutral-700 font-mono font-bold">
                                    Ref: {order.transactionId}
                                  </span>
                                </>
                              )}
                            </div>
                            <h3 className="font-serif text-lg sm:text-xl font-bold text-neutral-950 mt-0.5">
                              {product.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-neutral-600 font-normal">
                              {product.tagline}
                            </p>
                          </div>

                          <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-1.5 pt-1 sm:pt-0">
                            <span className="font-serif text-xl sm:text-2xl font-bold text-neutral-950">
                              {order ? (order.pricePaid === 0 ? '₹0 (Free Grant)' : `₹${order.pricePaid}`) : `₹${product.price}`}
                            </span>
                            <span className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded border inline-block ${
                              order?.pricePaid === 0
                                ? 'text-blue-900 bg-blue-100 border-blue-300'
                                : 'text-emerald-800 bg-emerald-100 border-emerald-300'
                            }`}>
                              {order?.pricePaid === 0 ? 'Community Grant' : 'Paid & Confirmed'}
                            </span>
                          </div>
                        </div>

                        {/* Order Deliverable Actions & Invoice */}
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => generateAndDownloadInvoice(order || {}, product, user?.name, user?.email)}
                            className="px-3.5 py-2 bg-neutral-950 hover:bg-black text-white font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-2xs active:scale-[0.98] cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Download Invoice</span>
                          </button>

                          {product.fullPayload.downloadLink && (
                            <a
                              href={product.fullPayload.downloadLink}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3.5 py-2 border border-neutral-300 hover:border-neutral-900 text-neutral-900 bg-white font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Open Master Resources (Google Docs)</span>
                            </a>
                          )}

                          {product.fullPayload.rawPrompt && (
                            <button
                              type="button"
                              onClick={() => handleCopyPrompt(product.id, product.fullPayload.rawPrompt)}
                              className="px-3 py-2 border border-neutral-200 hover:border-neutral-400 text-neutral-700 bg-neutral-100 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              {isPromptCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{isPromptCopied ? 'Copied Prompt' : 'Copy Full Prompt'}</span>
                            </button>
                          )}

                          {product.fullPayload.githubRepoUrl && (
                            <a
                              href={product.fullPayload.githubRepoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-2 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-bold text-xs rounded-lg flex items-center gap-1 bg-white transition-colors cursor-pointer"
                            >
                              <span>GitHub</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        {order && (
                          <div className="text-[11px] text-neutral-500 pt-1.5 border-t border-neutral-200/80 flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-neutral-400 shrink-0" />
                            <span className="truncate">#{order.orderId} • {order.purchaseDate} via {order.paymentMethod}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: DIGITAL VAULT & DOWNLOADS */}
          {/* ================================================================= */}
          {activeTab === 'vault' && (
            <div className="space-y-4 sm:space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-200 gap-1">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-neutral-950">
                    My Digital Vault
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-600">
                    Direct access to system prompts, source code archives, and repository invites.
                  </p>
                </div>
                <span className="text-xs font-semibold text-neutral-500">
                  {ownedProducts.length} {ownedProducts.length === 1 ? 'Asset' : 'Assets'} Unlocked
                </span>
              </div>

              {ownedProducts.length === 0 ? (
                <div className="py-10 text-center space-y-3 border border-dashed border-neutral-300 rounded-xl p-6 bg-neutral-50">
                  <div className="w-12 h-12 rounded-full bg-neutral-200 text-neutral-700 flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl font-bold text-neutral-950">
                      Vault is Empty
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-600 max-w-sm mx-auto">
                      Explore our catalog to unlock verified prompts, website templates, or engineering repositories.
                    </p>
                  </div>
                  <div className="pt-1">
                    <button
                      onClick={onBackToCatalog}
                      className="px-5 py-2.5 bg-neutral-950 hover:bg-black text-white font-bold text-xs sm:text-sm rounded-lg transition-colors"
                    >
                      Explore Catalog
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {ownedProducts.map((product, pIdx) => {
                    const isCopied = copiedPromptId === product.id;

                    return (
                      <div
                        key={`owned-vault-${product.id}-${pIdx}`}
                        className="p-4 sm:p-5 bg-neutral-50/70 border border-neutral-300 rounded-xl space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 pb-2 border-b border-neutral-200">
                          <div>
                            <span className="text-[11px] uppercase font-bold text-neutral-500 block">
                              {product.category}
                            </span>
                            <h3 className="font-serif text-lg sm:text-xl font-bold text-neutral-950">
                              {product.name}
                            </h3>
                          </div>
                          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300 self-start sm:self-auto">
                            Licensed & Ready
                          </span>
                        </div>

                        {/* Compact Raw Prompt Payload */}
                        {product.fullPayload.rawPrompt && (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] uppercase font-bold text-neutral-600">Prompt Payload</span>
                              <button
                                onClick={() => handleCopyPrompt(product.id, product.fullPayload.rawPrompt)}
                                className="text-xs font-bold text-neutral-900 hover:underline flex items-center gap-1"
                              >
                                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{isCopied ? 'Copied!' : 'Copy Prompt'}</span>
                              </button>
                            </div>
                            <pre className="p-3 bg-neutral-900 text-neutral-100 rounded-lg text-xs leading-relaxed whitespace-pre-wrap max-h-36 sm:max-h-44 overflow-y-auto font-mono">
                              {product.fullPayload.rawPrompt}
                            </pre>
                          </div>
                        )}

                        {/* Deliverables Download Links & Direct Web Redirect */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {product.fullPayload.downloadLink && (
                            <a
                              id={`vault-access-doc-btn-${product.id}`}
                              href={product.fullPayload.downloadLink}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full sm:w-auto px-4 py-3 bg-neutral-950 hover:bg-black text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98] group"
                            >
                              <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" />
                              <span>Open Master Resources Document (Google Docs)</span>
                            </a>
                          )}

                          {product.fullPayload.githubRepoUrl && (
                            <a
                              href={product.fullPayload.githubRepoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3.5 py-2.5 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-bold text-xs sm:text-sm rounded-xl flex items-center gap-1.5 bg-white transition-colors"
                            >
                              <span>GitHub Repository</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        {/* Unlocked Curated Web & UI Architecture Resource Hub */}
                        <div className="mt-4 pt-3 border-t border-neutral-200 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <Bookmark className="w-4 h-4 text-neutral-900" />
                              <h4 className="font-bold text-xs sm:text-sm text-neutral-950 uppercase tracking-wide">
                                Curated Web Design, UI & Dev Resources Hub
                              </h4>
                            </div>
                            <span className="text-[10px] sm:text-xs font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                              Unlocked with Asset
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-64 sm:max-h-80 overflow-y-auto pr-1">
                            {RESOURCE_PILLARS.map((pillar, gIdx) => (
                              <div key={gIdx} className="p-2.5 bg-white border border-neutral-200 rounded-lg space-y-1.5">
                                <span className="text-[11px] font-bold text-neutral-900 uppercase tracking-wider block border-b border-neutral-100 pb-1">
                                  Pillar {pillar.pillarNumber}: {pillar.category}
                                </span>
                                <div className="space-y-1.5">
                                  {pillar.unlockedItems.map((item, iIdx) => (
                                    <a
                                      key={iIdx}
                                      href={item.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="block p-1.5 hover:bg-neutral-50 rounded border border-transparent hover:border-neutral-300 transition-colors group"
                                    >
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="text-xs font-bold text-neutral-900 group-hover:underline flex items-center gap-1">
                                          {item.name}
                                          <ExternalLink className="w-2.5 h-2.5 text-neutral-500" />
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-neutral-600 line-clamp-2 leading-tight mt-0.5">
                                        {item.description}
                                      </p>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: PROFILE INFORMATION */}
          {/* ================================================================= */}
          {activeTab === 'profile' && (
            <div className="space-y-5">
              <div className="pb-3 border-b border-neutral-200">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-neutral-950">
                  Profile Information
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Manage your customer identity and receipt delivery email address.
                </p>
              </div>

              {/* Status block */}
              <div className="p-3.5 sm:p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <h3 className="font-bold text-lg sm:text-xl text-neutral-950">{user.name}</h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded border border-emerald-300 self-start sm:self-auto">
                    <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                    Google Account Connected
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600">{user.email}</p>
              </div>

              {/* Edit form */}
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div>
                  <label className="block font-bold text-neutral-900 text-xs uppercase tracking-wide mb-1">
                    Customer Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950 text-neutral-900 text-sm font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-900 text-xs uppercase tracking-wide mb-1">
                    Invoice & Receipt Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-950 text-neutral-900 text-sm font-medium"
                    required
                  />
                  <p className="text-[11px] text-neutral-500 mt-1">
                    All digital order receipts, PDF tax invoices, and direct access links are delivered to this address.
                  </p>
                </div>

                {profileSaved && (
                  <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-lg flex items-center gap-2 font-bold text-xs sm:text-sm">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Profile settings successfully saved!</span>
                  </div>
                )}

                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-neutral-900 hover:bg-black text-white font-bold text-xs sm:text-sm rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Profile</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 4: ACCOUNT PREFERENCES */}
          {/* ================================================================= */}
          {activeTab === 'preferences' && (
            <div className="space-y-4 sm:space-y-5">
              <div className="pb-3 border-b border-neutral-200">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-neutral-950">
                  Account Preferences
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Notification settings and local data session controls.
                </p>
              </div>

              {/* Email notifications */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-3">
                <h3 className="font-bold text-neutral-950 text-sm sm:text-base flex items-center gap-2">
                  <Bell className="w-4 h-4 text-neutral-700" />
                  <span>Email Delivery Preferences</span>
                </h3>

                <div className="space-y-2.5">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded text-neutral-900 border-neutral-300 focus:ring-0"
                    />
                    <div>
                      <span className="text-xs sm:text-sm font-semibold text-neutral-900 block">
                        Template & Prompt Updates
                      </span>
                      <span className="text-xs text-neutral-600">
                        Receive quarterly notifications when templates receive major framework updates.
                      </span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={downloadReceipts}
                      onChange={(e) => setDownloadReceipts(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded text-neutral-900 border-neutral-300 focus:ring-0"
                    />
                    <div>
                      <span className="text-xs sm:text-sm font-semibold text-neutral-900 block">
                        Automated Invoices
                      </span>
                      <span className="text-xs text-neutral-600">
                        Automatically attach a commercial invoice to every order confirmation email.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Privacy Policy & Terms Link Box */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2.5">
                <h3 className="font-bold text-neutral-950 text-sm sm:text-base flex items-center gap-2">
                  <FileText className="w-4 h-4 text-neutral-700" />
                  <span>Privacy Policy & Licensing Terms</span>
                </h3>
                <p className="text-xs text-neutral-600">
                  Read our full privacy policy, user data controls, DPDP / GDPR disclosures, and commercial licensing terms.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    onClick={() => onNavigateToLegal('privacy')}
                    className="px-3.5 py-1.5 bg-neutral-900 hover:bg-black text-white font-bold text-xs rounded-md transition-colors"
                  >
                    View Privacy Policy
                  </button>
                  <button
                    onClick={() => onNavigateToLegal('terms')}
                    className="px-3.5 py-1.5 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-bold text-xs rounded-md transition-colors bg-white"
                  >
                    View Terms & Licensing
                  </button>
                </div>
              </div>

              {/* Clear Local Cache */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm sm:text-base">
                  <Trash2 className="w-4 h-4 text-neutral-700" />
                  <span>Clear Local Session Cache</span>
                </div>
                <p className="text-xs text-neutral-600 leading-normal">
                  Erase your temporary local browsing cache and session state from this device.
                </p>
                <div className="pt-0.5">
                  <button
                    onClick={handleClearSession}
                    className="px-3.5 py-1.5 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-bold text-xs rounded-md transition-colors bg-white cursor-pointer"
                  >
                    Clear Local Cache
                  </button>
                </div>
                {sessionCleared && (
                  <p className="text-xs font-bold text-emerald-700">
                    ✓ Local session cache cleared successfully.
                  </p>
                )}
              </div>

              {/* Permanent Account & Database Data Deletion */}
              <div className="p-4 bg-red-50/70 border border-red-200 rounded-xl space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-red-950 text-sm sm:text-base">
                  <UserX className="w-4 h-4 text-red-700" />
                  <span>Right to Erasure • Delete Account & Database Records</span>
                </div>
                <p className="text-xs text-red-800/90 leading-normal">
                  In compliance with DPDP Act 2023 (Sec. 12) and GDPR (Art. 17), you can permanently delete your user profile (<code className="font-mono text-red-950 bg-red-100 px-1 py-0.5 rounded">{user?.email}</code>) and all personal data from the Google Cloud Firestore database.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Are you sure you want to permanently delete your account and erase all your personal data from the database? This action cannot be undone.')) {
                        deleteAccountAndEraseData();
                        onBackToCatalog();
                      }
                    }}
                    className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <UserX className="w-3.5 h-3.5" />
                    <span>Permanently Erase My Data from Database</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </main>

      </div>

    </div>
  );
};
