import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, AlertCircle } from 'lucide-react';
import { checkRateLimit } from '../utils/rateLimiter';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, loginWithGoogle, loginDirectly, isLoading } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showEmailOption, setShowEmailOption] = useState(false);
  const [inputEmail, setInputEmail] = useState('');
  const [inputName, setInputName] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSignIn = async () => {
    setErrorMsg(null);
    const rate = checkRateLimit('auth_attempt');
    if (!rate.allowed) {
      setErrorMsg(`Too many sign-in attempts. Please wait ${rate.retryAfterSeconds}s.`);
      return;
    }

    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      const code = err?.code;
      if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('Sign-in popup was closed. Please try again or use direct email below.');
      } else {
        setErrorMsg('Google sign-in is taking a moment. You can also sign in directly below.');
      }
      setShowEmailOption(true);
    }
  };

  const handleDirectLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputEmail.trim()) return;
    setErrorMsg(null);

    const rate = checkRateLimit('auth_attempt');
    if (!rate.allowed) {
      setErrorMsg(`Too many sign-in attempts. Please wait ${rate.retryAfterSeconds}s.`);
      return;
    }

    try {
      await loginDirectly(inputEmail.trim(), inputName.trim());
    } catch (err: any) {
      setErrorMsg(err?.message || 'Sign in failed. Please check your email and try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white border-[3px] border-black rounded-2xl max-w-md w-full shadow-[6px_6px_0px_#000] overflow-hidden my-auto animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-5 border-b-[2.5px] border-black flex items-center justify-between bg-[#FFFDF8]">
          <h3 className="font-serif text-xl sm:text-2xl font-black text-black tracking-tight">
            Sign In to Continue
          </h3>

          <button
            type="button"
            onClick={closeAuthModal}
            className="w-8 h-8 rounded-lg border-2 border-black bg-white hover:bg-neutral-100 shadow-[2px_2px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#000] flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4 text-black stroke-[2.5]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 bg-[#FAF9F5]">
          
          {/* Simple Clean Notice */}
          <div className="p-3.5 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000]">
            <p className="text-xs sm:text-sm text-black font-semibold leading-relaxed">
              Sign in with your Google account to complete your purchase and save your digital deliverables to your account.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-100 border-2 border-black rounded-xl text-xs font-bold text-red-950 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Primary Action Button: Neo-Brutalist Google Sign-In */}
          <button
            type="button"
            onClick={handleSignIn}
            disabled={isLoading}
            className="w-full py-4 px-5 bg-[#FFE600] hover:bg-[#FFF04D] text-black font-black text-base rounded-xl border-[2.5px] border-black shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1.5px_1.5px_0px_#000] flex items-center justify-center gap-3 transition-all cursor-pointer disabled:opacity-60"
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
            <span>{isLoading ? 'Connecting...' : 'Sign in with Google'}</span>
          </button>

          {/* Quick Email Alternative (Clean & Collapsible) */}
          <div className="pt-2 text-center">
            {!showEmailOption ? (
              <button
                type="button"
                onClick={() => setShowEmailOption(true)}
                className="text-xs font-bold text-neutral-600 hover:text-black hover:underline cursor-pointer"
              >
                Or sign in with email address →
              </button>
            ) : (
              <form onSubmit={handleDirectLogin} className="space-y-3 text-left pt-2">
                <div>
                  <input
                    type="email"
                    value={inputEmail}
                    onChange={(e) => setInputEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full px-3.5 py-2.5 bg-white border-2 border-black rounded-lg text-xs font-medium text-black placeholder:text-neutral-500 shadow-[2px_2px_0px_#000] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={inputName}
                    onChange={(e) => setInputName(e.target.value)}
                    placeholder="Your name (optional)"
                    className="w-full px-3.5 py-2.5 bg-white border-2 border-black rounded-lg text-xs font-medium text-black placeholder:text-neutral-500 shadow-[2px_2px_0px_#000] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg border-2 border-black shadow-[2px_2px_0px_#000] cursor-pointer"
                >
                  Continue with Email
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
