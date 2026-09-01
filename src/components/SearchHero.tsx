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
    : products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 4);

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
    { label: 'Resource Databases', value: 'resource' },
    { label: 'UI & Design', value: 'ui' },
    { label: 'AI Prompts', value: 'prompt' },
    { label: 'Cloud Architecture', value: 'architecture' },
  ];

  return (
    <div className="pt-6 sm:pt-10 pb-6 sm:pb-8 bg-[#FAF9F5] border-b border-neutral-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Title & Subtitle */}
        <div className="max-w-3xl mb-5 sm:mb-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-100 border border-neutral-300 rounded-full text-xs font-bold text-neutral-800">
            <Sparkles className="w-3.5 h-3.5 text-neutral-900" />
            <span>Digital Products & Engineering Assets Store</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-950 leading-[1.15]">
            Engineered Digital Assets & Developer Toolkits.
          </h1>
          <p className="text-sm sm:text-lg md:text-xl text-neutral-700 font-normal leading-relaxed">
            Instant digital access to curated master resource directories, prompt vaults, architecture blueprints, and production-ready digital assets.
          </p>
        </div>

        {/* Large Prominent Search Bar */}
        <div className="relative max-w-3xl" ref={dropdownRef}>
          <div
            className={`relative flex items-center bg-white border-2 transition-all rounded-lg shadow-xs ${
              isFocused ? 'border-neutral-950 ring-4 ring-neutral-900/10' : 'border-neutral-400 hover:border-neutral-700'
            }`}
          >
            <div className="pl-3 sm:pl-4 pr-2 text-neutral-600">
              <Search className="w-5 h-5 sm:w-6 sm:h-6 text-neutral-800" />
            </div>

            <input
              id="main-product-search-input"
              type="text"
              value={searchQuery}
              onChange={handleInputChange}
              onFocus={() => setIsFocused(true)}
              placeholder="Search resource databases, AI prompts, architecture blueprints, UI kits..."
              className="w-full py-3 sm:py-3.5 text-base sm:text-lg bg-transparent text-neutral-950 placeholder:text-neutral-500 focus:outline-none font-medium"
              autoComplete="off"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1.5 mr-2 text-neutral-500 hover:text-neutral-900 rounded-md transition-colors"
                title="Clear Search"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>

          {/* Predictive Search Suggestions Dropdown */}
          {isFocused && matchingSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-neutral-800 rounded-lg shadow-2xl z-30 overflow-hidden divide-y divide-neutral-200 animate-in fade-in duration-100">
              <div className="px-3 py-1.5 bg-neutral-100 text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                Matching Digital Assets
              </div>
              {matchingSuggestions.map((item, sIdx) => (
                <div
                  key={`search-sugg-${item.id}-${sIdx}`}
                  onClick={() => {
                    onSelectProduct(item);
                    setIsFocused(false);
                  }}
                  className="px-3.5 py-2.5 hover:bg-neutral-50 cursor-pointer flex items-center justify-between group transition-colors"
                >
                  <div className="space-y-0.5 truncate pr-2">
                    <p className="font-bold text-neutral-950 text-sm sm:text-base group-hover:text-black truncate">
                      {item.name}
                    </p>
                    <p className="text-xs sm:text-sm text-neutral-600 truncate">
                      {item.tagline}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-sm sm:text-base text-neutral-950">
                      ₹{item.price}
                    </span>
                    <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 mt-4 sm:mt-5">
          <span className="text-xs sm:text-sm font-semibold text-neutral-700 mr-0.5">
            Filter:
          </span>
          {categories.map((cat) => {
            const isActive = searchQuery.toLowerCase() === cat.value.toLowerCase();
            return (
              <button
                key={cat.label}
                onClick={() => handleSelectQuery(cat.value)}
                className={`px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm font-semibold rounded-full transition-all border ${
                  isActive
                    ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                    : 'bg-white text-neutral-800 border-neutral-300 hover:border-neutral-900 hover:bg-neutral-100'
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
