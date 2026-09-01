import React, { useState, useEffect } from 'react';
import { ArrowLeft, Compass, Sparkles } from 'lucide-react';
import { useRouter } from '../context/RouterContext';

interface NotFoundPageProps {
  missingItem?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ missingItem }) => {
  const { navigateToCatalog, route } = useRouter();
  const [countdown, setCountdown] = useState(6);
  const [isAutoRedirectPaused, setIsAutoRedirectPaused] = useState(false);

  useEffect(() => {
    if (isAutoRedirectPaused) return;

    if (countdown <= 0) {
      navigateToCatalog();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, isAutoRedirectPaused, navigateToCatalog]);

  return (
    <div className="relative min-h-[75vh] flex items-center justify-center overflow-hidden py-16 sm:py-24 bg-[#FAF9F5]">
      {/* Ambient Unsplash Background Artwork */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <img
          src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2160&auto=format&fit=crop"
          alt="Ambient texture"
          className="w-full h-full object-cover object-center opacity-10 filter blur-xs"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF9F5]/70 via-[#FAF9F5]/90 to-[#FAF9F5]"></div>
      </div>

      <div className="relative z-10 max-w-xl w-full mx-auto px-4 sm:px-6 text-center space-y-6">
        
        {/* Visual 404 Header */}
        <div className="space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-white border-2 border-neutral-900 shadow-lg flex items-center justify-center mx-auto text-neutral-900">
            <Compass className="w-8 h-8 animate-spin-slow" />
          </div>

          <h1 className="font-serif text-6xl sm:text-8xl font-black text-neutral-950 tracking-tight">
            404
          </h1>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900">
            Page Not Found
          </h2>

          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-md mx-auto">
            {missingItem
              ? `The digital asset "${missingItem}" does not exist or may have been unlisted.`
              : `The path "${route.rawPath}" does not exist on this server or has been relocated.`}
          </p>
        </div>

        {/* Automatic Redirect Banner */}
        <div className="p-4 bg-white border border-neutral-300 rounded-2xl shadow-xs max-w-md mx-auto space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-neutral-700">
            <span>Automatic Redirection</span>
            <span className="font-mono text-neutral-950 font-bold">
              {isAutoRedirectPaused ? 'Paused' : `${countdown}s`}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-neutral-950 h-full transition-all duration-1000 ease-linear"
              style={{ width: `${Math.max(0, ((6 - countdown) / 6) * 100)}%` }}
            ></div>
          </div>

          <p className="text-[11px] text-neutral-500 text-left pt-1">
            {isAutoRedirectPaused ? (
              <span>Redirection paused. Click below to return anytime.</span>
            ) : (
              <span>
                Redirecting to store catalog in {countdown} seconds.{' '}
                <button
                  onClick={() => setIsAutoRedirectPaused(true)}
                  className="font-bold underline text-neutral-900 hover:text-black cursor-pointer ml-1"
                >
                  Stay here
                </button>
              </span>
            )}
          </p>
        </div>

        {/* Immediate Return Action */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={navigateToCatalog}
            className="w-full sm:w-auto px-7 py-3.5 bg-neutral-950 hover:bg-black text-white font-bold text-sm rounded-xl transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Store Catalog</span>
          </button>
        </div>

      </div>
    </div>
  );
};
