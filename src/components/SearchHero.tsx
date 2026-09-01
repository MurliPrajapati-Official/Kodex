import React, { useState, useRef, useEffect } from 'react';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { useAnalytics } from '../context/AnalyticsContext';

interface SearchHeroProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const SearchHero: React.FC<SearchHeroProps> = ({
  searchQuery,
  setSearchQuery,
  products,
  onSelectProduct
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { logEvent } = useAnalytics();

  // Filter recommendations matching search query
  const matchingSuggestions = searchQuery.trim() === ''
    ? []
    : products.filter(p => {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (q.includes('asset') || q.includes('website') || q.includes('tool') || q.includes('resource'))
        );
      }).slice(0, 4);

  const handleSelectQuery = (query: string) => {
    setSearchQuery(query);
    setIsFocused(false);
    logEvent('search_query', `Search selected: "${query}"`);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.length > 2) {
      logEvent('search_query', `Typed query: "${val}"`);
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const categories = [
    { label: 'All Assets', value: '' },
    { label: 'Website Assets', value: 'asset' },
    { label: 'Resource Databases', value: 'resource' },
    { label: 'UI & Design', value: 'ui' },
    { label: 'Templates', value: 'template' },
  ];

  return (
    <div className="relative overflow-hidden pt-14 sm:pt-20 pb-14 sm:pb-20 border-b border-neutral-300">
      {/* Ambient Unsplash Background Artwork for Atmospheric Depth */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <img
          src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2160&auto=format&fit=crop"
          alt="Ambient abstract architectural background"
          className="w-full h-full object-cover object-center opacity-10 filter blur-xs"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF9F5]/70 via-[#FAF9F5]/90 to-[#FAF9F5]"></div>
      </div>

      <div className="relative z-10 max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Title & Subtitle */}
        <div className="max-w-4xl mb-7 sm:mb-10 space-y-3.5">
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-neutral-950 leading-[1.12]">
            Engineered Digital Assets & Developer Toolkits.
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-neutral-600 font-normal leading-relaxed max-w-2xl">
            Instant digital access to curated master resource directories, prompt vaults, architecture blueprints, and production-ready toolkits.
          </p>
        </div>

        {/* Large Prominent Search Bar */}
        <div className="relative max-w-3xl" ref={dropdownRef}>
          <div
            className={`relative flex items-center bg-white border-[2.5px] border-black transition-all rounded-xl ${
              isFocused ? 'shadow-[6px_6px_0px_#000]' : 'shadow-[4px_4px_0px_#000] hover:shadow-[5px_5px_0px_#000]'
            }`}
          >
            <div className="pl-4 pr-2 text-black">
              <Search className="w-5 h-5 sm:w-6 sm:h-6 text-black stroke-[2.5]" />
            </div>

            <input
              id="main-product-search-input"
              type="text"
              value={searchQuery}
              onChange={handleInputChange}
              onFocus={() => setIsFocused(true)}
              placeholder="Search resource databases, AI prompts, architecture blueprints..."
              className="w-full py-3.5 sm:py-4 text-base sm:text-lg bg-transparent text-black placeholder:text-neutral-500 focus:outline-none font-bold"
              autoComplete="off"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1.5 mr-2.5 text-black hover:bg-neutral-100 rounded-md transition-colors"
                title="Clear Search"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </button>
            )}
          </div>

          {/* Predictive Search Suggestions Dropdown */}
          {isFocused && matchingSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border-[2.5px] border-black rounded-xl shadow-[6px_6px_0px_#000] z-30 overflow-hidden divide-y-2 divide-black animate-in fade-in duration-100">
              <div className="px-4 py-2 bg-[#FFE600] text-[11px] font-black text-black uppercase tracking-wider">
                Matching Digital Assets
              </div>
              {matchingSuggestions.map((item, sIdx) => (
                <div
                  key={`search-sugg-${item.id}-${sIdx}`}
                  onClick={() => {
                    onSelectProduct(item);
                    setIsFocused(false);
                  }}
                  className="px-4 py-3 hover:bg-[#FFE600]/20 cursor-pointer flex items-center justify-between group transition-colors"
                >
                  <div className="space-y-0.5 truncate pr-3">
                    <p className="font-bold text-black text-sm sm:text-base group-hover:underline truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-600 truncate">
                      {item.tagline}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-black text-sm sm:text-base text-black bg-[#FFE600] px-2 py-0.5 rounded border border-black">
                      ₹{item.price}
                    </span>
                    <ArrowRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 mt-5 sm:mt-6">
          <span className="text-xs sm:text-sm font-black text-black mr-1">
            Filter:
          </span>
          {categories.map((cat) => {
            const isActive = searchQuery.toLowerCase() === cat.value.toLowerCase();
            return (
              <button
                key={cat.label}
                onClick={() => handleSelectQuery(cat.value)}
                className={`px-4 py-1.5 text-xs sm:text-sm font-extrabold rounded-lg transition-all border-2 border-black cursor-pointer ${
                  isActive
                    ? 'bg-[#FFE600] text-black shadow-[3px_3px_0px_#000]'
                    : 'bg-white text-black shadow-[2px_2px_0px_#000] hover:bg-neutral-100 active:translate-x-[1px] active:translate-y-[1px]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
};
