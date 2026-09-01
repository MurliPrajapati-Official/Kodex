import React from 'react';
import { Shield, Scale, Lock, PackageCheck, User, Settings, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AccountTab } from './AccountSettingsPage';

interface FooterProps {
  onNavigateToLegal: (tab: 'privacy' | 'terms') => void;
  onNavigateToAccount: (tab: AccountTab) => void;
  onNavigateToCatalog: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateToLegal,
  onNavigateToAccount,
  onNavigateToCatalog
}) => {
  const { isAuthenticated, loginWithGoogle, openAuthModal } = useAuth();

  return (
    <footer className="border-t border-neutral-300 bg-[#F4F3EE] pt-14 pb-12 text-base text-neutral-700">
      <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-neutral-300">
          
          {/* Brand Col */}
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-baseline gap-3">
              <button
                onClick={onNavigateToCatalog}
                className="font-serif text-3xl font-bold tracking-tight text-neutral-950 hover:text-black transition-colors text-left"
              >
                KODEX
              </button>
              <span className="text-base text-neutral-600 font-medium">
                Prompt & Asset Store
              </span>
            </div>
            <p className="text-neutral-700 text-base sm:text-lg leading-relaxed max-w-md">
              A minimalist digital store for verified ChatGPT system prompts, website templates, and engineering assets with instant browser delivery.
            </p>
          </div>

          {/* Legal & Policies */}
          <div className="md:col-span-3 space-y-3">
            <div className="font-bold text-neutral-950 uppercase tracking-wider text-sm">
              Legal & Compliance
            </div>
            <ul className="space-y-2.5">
              <li>
                <button
                  onClick={() => onNavigateToLegal('privacy')}
                  className="text-base text-neutral-700 hover:text-neutral-950 hover:underline flex items-center gap-2"
                >
                  <Shield className="w-4 h-4 text-neutral-600" />
                  <span>Privacy Policy & Data Rights</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateToLegal('terms')}
                  className="text-base text-neutral-700 hover:text-neutral-950 hover:underline flex items-center gap-2"
                >
                  <Scale className="w-4 h-4 text-neutral-600" />
                  <span>Terms of Sale & Licensing</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Account & Delivery */}
          <div className="md:col-span-3 space-y-3">
            <div className="font-bold text-neutral-950 uppercase tracking-wider text-sm">
              Customer Account
            </div>
            {isAuthenticated ? (
              <ul className="space-y-2.5">
                <li>
                  <button
                    onClick={() => onNavigateToAccount('orders')}
                    className="text-base text-neutral-700 hover:text-neutral-950 hover:underline flex items-center gap-2"
                  >
                    <PackageCheck className="w-4 h-4 text-neutral-500" />
                    <span>My Orders & Invoices</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigateToAccount('vault')}
                    className="text-base text-neutral-700 hover:text-neutral-950 hover:underline flex items-center gap-2"
                  >
                    <Lock className="w-4 h-4 text-neutral-500" />
                    <span>My Digital Vault</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigateToAccount('profile')}
                    className="text-base text-neutral-700 hover:text-neutral-950 hover:underline flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-neutral-500" />
                    <span>Profile Information</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigateToAccount('preferences')}
                    className="text-base text-neutral-700 hover:text-neutral-950 hover:underline flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4 text-neutral-500" />
                    <span>Account Preferences</span>
                  </button>
                </li>
              </ul>
            ) : (
              <div className="space-y-2">
                <p className="text-base text-neutral-600 leading-normal">
                  Access your orders, tax invoices, and profile settings.
                </p>
                <button
                  onClick={() => openAuthModal('Access your orders, tax invoices, and profile settings.')}
                  className="text-sm font-bold text-neutral-950 hover:underline inline-block pt-1 cursor-pointer"
                >
                  Sign in with Google →
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Sub-footer */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-neutral-600">
          <div>
            © {new Date().getFullYear()} KODEX. Single-seat commercial license. All rights reserved.
          </div>
          <div className="flex items-center gap-4 font-medium">
            <span>Prices in Indian Rupees (₹)</span>
            <span>•</span>
            <span>Digital Delivery</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
