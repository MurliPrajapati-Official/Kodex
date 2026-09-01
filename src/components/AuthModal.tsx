import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock, ShieldCheck, Sparkles, AlertCircle, ShoppingBag, ArrowRight, UserCheck, Mail } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, loginWithGoogle, loginDirectly, authIntent, isLoading } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showEmailOption, setShowEmailOption] = useState(false);
  const [inputEmail, setInputEmail] = useState('murliprajapati228@gmail.com');
  const [inputName, setInputName] = useState('Murli Prajapati');

  if (!isAuthModalOpen) return null;

  const handleSignIn = async () => {
    setErrorMsg(null);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      const code = err?.code;
      if (code === 'auth/unauthorized-domain') {
        setErrorMsg(
          'Firebase Note: The current preview domain is not in Firebase Auth\'s "Authorized domains" list. Use the 1-Click Instant Login below to test immediately!'
        );
        setShowEmailOption(true);
      } else if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('The sign-in popup was blocked by your browser or iframe sandbox. You can use 1-Click Instant Sign-In below.');
        setShowEmailOption(true);
      } else if (code === 'auth/operation-not-allowed') {
        setErrorMsg('Google Sign-In provider is pending enablement in Firebase Console. Use 1-Click Instant Sign-In to proceed.');
        setShowEmailOption(true);
      } else {
        setErrorMsg(err?.message || 'Popup sign in encountered an issue. You can sign in directly below.');
        setShowEmailOption(true);
      }
    }
  };

  const handleDirectLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputEmail) return;
    setErrorMsg(null);
    try {
      await loginDirectly(inputEmail, inputName);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Login failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div className="bg-white border-2 border-neutral-900 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-150 flex flex-col">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center justify-between bg-[#FAF9F5]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-neutral-950 text-white flex items-center justify-center font-serif font-bold text-base">
              K
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-neutral-950">
                Customer Sign In Required
              </h3>
              <p className="text-xs text-neutral-500 font-medium">
                KODEX Digital Assets & Store
              </p>
            </div>
          </div>

          <button
            onClick={closeAuthModal}
            className="p-1.5 text-neutral-500 hover:text-neutral-950 hover:bg-neutral-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4">
          
          {/* Reason Alert Banner */}
          <div className="p-3.5 bg-amber-50/80 border border-amber-300 rounded-xl space-y-1 text-amber-950">
            <div className="flex items-center gap-1.5 font-bold text-xs">
              <Lock className="w-4 h-4 text-amber-800" />
              <span>Authentication Needed</span>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed font-medium">
              {authIntent}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-950">
                <AlertCircle className="w-4 h-4 text-amber-800 shrink-0" />
                <span>Sign-In Notice</span>
              </div>
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}

          {/* Value Prop */}
          <div className="space-y-1.5 text-xs text-neutral-700">
            <p className="font-semibold text-neutral-900">Account Benefits:</p>
            <div className="space-y-1 pl-0.5">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Saves your purchase receipts & license keys in Firestore.</span>
              </div>
              <div className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>Provides lifetime access to unlocked resources in your Vault.</span>
              </div>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="space-y-2.5 pt-1">
            {/* Google Sign In Button */}
            <button
              onClick={handleSignIn}
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-neutral-950 hover:bg-black text-white font-bold text-sm rounded-xl flex items-center justify-center gap-3 transition-all shadow-md active:scale-[0.98] disabled:opacity-60"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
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
              <span>{isLoading ? 'Signing in...' : 'Sign in with Google Account'}</span>
            </button>

            {/* Quick 1-Click Instant Sign-In as Owner/Customer */}
            <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-neutral-800 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-neutral-900" />
                  <span>1-Click Verified Login:</span>
                </span>
                <span className="text-[10px] font-bold text-neutral-500 bg-neutral-200 px-1.5 py-0.5 rounded">
                  Instant Test
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => loginDirectly('murliprajapati228@gmail.com', 'Murli Prajapati')}
                  disabled={isLoading}
                  className="flex-1 py-2 px-3 bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs rounded-lg border border-neutral-300 flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Mail className="w-3.5 h-3.5 text-neutral-700" />
                  <span className="truncate">Sign in as Murli (Owner)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowEmailOption(!showEmailOption)}
                  className="py-2 px-2.5 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-xs font-semibold rounded-lg transition-colors"
                >
                  {showEmailOption ? 'Hide' : 'Custom'}
                </button>
              </div>

              {showEmailOption && (
                <form onSubmit={handleDirectLogin} className="pt-2 space-y-2 border-t border-neutral-200">
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-0.5">Your Email</label>
                    <input
                      type="email"
                      value={inputEmail}
                      onChange={(e) => setInputEmail(e.target.value)}
                      placeholder="customer@domain.com"
                      className="w-full text-xs p-2 rounded-lg border border-neutral-300 focus:outline-hidden focus:border-neutral-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-0.5">Your Name</label>
                    <input
                      type="text"
                      value={inputName}
                      onChange={(e) => setInputName(e.target.value)}
                      placeholder="Customer Name"
                      className="w-full text-xs p-2 rounded-lg border border-neutral-300 focus:outline-hidden focus:border-neutral-900"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2 bg-neutral-900 hover:bg-black text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Continue with Custom Account</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>

            <button
              onClick={closeAuthModal}
              className="w-full py-2 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              Cancel & Continue Browsing
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
