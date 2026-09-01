import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type RouteType = 'catalog' | 'product' | 'account' | 'legal' | '404';

export interface RouteState {
  type: RouteType;
  productId?: string;
  tab?: string;
  rawPath: string;
}

interface RouterContextType {
  route: RouteState;
  navigate: (path: string) => void;
  navigateToProduct: (productId: string) => void;
  navigateToAccount: (tab?: string) => void;
  navigateToLegal: (tab?: 'privacy' | 'terms') => void;
  navigateToCatalog: () => void;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

const parseRoute = (pathStr: string): RouteState => {
  // Strip hash prefix if hash routing is used (e.g., #/product/xyz)
  let clean = pathStr.startsWith('#') ? pathStr.slice(1) : pathStr;
  if (!clean.startsWith('/')) clean = '/' + clean;

  const [pathname, searchStr] = clean.split('?');
  const searchParams = new URLSearchParams(searchStr || '');
  const tabParam = searchParams.get('tab') || undefined;

  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0 || segments[0] === 'catalog') {
    return { type: 'catalog', rawPath: clean };
  }

  if (segments[0] === 'product') {
    return {
      type: 'product',
      productId: segments[1] || undefined,
      rawPath: clean
    };
  }

  if (segments[0] === 'account' || segments[0] === 'settings') {
    const tab = segments[1] || tabParam || 'orders';
    return {
      type: 'account',
      tab,
      rawPath: clean
    };
  }

  if (segments[0] === 'legal' || segments[0] === 'privacy' || segments[0] === 'terms') {
    let tab = tabParam || 'privacy';
    if (segments[0] === 'terms') tab = 'terms';
    if (segments[0] === 'privacy') tab = 'privacy';
    if (segments[1]) tab = segments[1];
    return {
      type: 'legal',
      tab,
      rawPath: clean
    };
  }

  // Route does not exist -> 404 Not Found
  return { type: '404', rawPath: clean };
};

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const getInitialPath = () => {
    if (typeof window === 'undefined') return '/';
    // Support hash router fallback if pathname is root but hash is present
    if (window.location.hash && window.location.hash.startsWith('#/')) {
      return window.location.hash.slice(1);
    }
    return window.location.pathname + window.location.search;
  };

  const [route, setRoute] = useState<RouteState>(() => parseRoute(getInitialPath()));

  // Sync route on browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.hash && window.location.hash.startsWith('#/')
        ? window.location.hash.slice(1)
        : window.location.pathname + window.location.search;
      setRoute(parseRoute(path));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const navigate = useCallback((targetPath: string) => {
    let clean = targetPath;
    if (!clean.startsWith('/')) clean = '/' + clean;

    try {
      window.history.pushState({}, '', clean);
    } catch {
      // Fallback to hash routing if pushState fails (e.g. strict origin restrictions)
      window.location.hash = '#' + clean;
    }

    setRoute(parseRoute(clean));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToProduct = useCallback((productId: string) => {
    navigate(`/product/${productId}`);
  }, [navigate]);

  const navigateToAccount = useCallback((tab?: string) => {
    navigate(tab ? `/account?tab=${tab}` : '/account');
  }, [navigate]);

  const navigateToLegal = useCallback((tab: 'privacy' | 'terms' = 'privacy') => {
    navigate(`/legal?tab=${tab}`);
  }, [navigate]);

  const navigateToCatalog = useCallback(() => {
    navigate('/');
  }, [navigate]);

  return (
    <RouterContext.Provider
      value={{
        route,
        navigate,
        navigateToProduct,
        navigateToAccount,
        navigateToLegal,
        navigateToCatalog
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export const useRouter = () => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
};
