import React, { createContext, useContext, useState, useEffect } from 'react';
import { AnalyticsEvent } from '../types';

interface AnalyticsContextType {
  events: AnalyticsEvent[];
  activeVisitors: number;
  totalPageViews: number;
  cartAdditionsCount: number;
  cartAbandonmentCount: number;
  completedCheckoutsCount: number;
  logEvent: (type: AnalyticsEvent['type'], details: string, item?: string) => void;
  clearTelemetryData: () => void;
  dpdpConsentGiven: boolean;
  setDpdpConsentGiven: (given: boolean) => void;
  showAnalyticsDrawer: boolean;
  setShowAnalyticsDrawer: (show: boolean) => void;
}

const ANALYTICS_STORAGE_KEY = 'kodex_analytics_events';
const DPDP_CONSENT_KEY = 'kodex_dpdp_consent';

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

export const AnalyticsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => {
    try {
      const saved = localStorage.getItem(ANALYTICS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    // Seed initial realistic telemetry events
    return [
      {
        id: 'ev-1',
        type: 'page_view',
        timestamp: new Date(Date.now() - 1000 * 60 * 18).toLocaleTimeString(),
        details: 'Homepage product catalog session initialized',
        ipLocation: 'Bengaluru, India'
      },
      {
        id: 'ev-2',
        type: 'search_query',
        timestamp: new Date(Date.now() - 1000 * 60 * 12).toLocaleTimeString(),
        details: 'Query search executed: "prompt"',
        ipLocation: 'Mumbai, India'
      },
      {
        id: 'ev-3',
        type: 'cart_add',
        timestamp: new Date(Date.now() - 1000 * 60 * 8).toLocaleTimeString(),
        details: 'Added Staff Architect System Prompt (₹49) to order',
        item: 'Staff Architect System Prompt',
        ipLocation: 'New Delhi, India'
      },
      {
        id: 'ev-4',
        type: 'checkout_completed',
        timestamp: new Date(Date.now() - 1000 * 60 * 4).toLocaleTimeString(),
        details: 'UPI Instant Transaction verified (₹49)',
        item: 'Staff Architect System Prompt',
        ipLocation: 'Hyderabad, India'
      }
    ];
  });

  const [activeVisitors] = useState<number>(() => Math.floor(Math.random() * 8) + 14);
  const [dpdpConsentGiven, setDpdpConsentGivenState] = useState<boolean>(() => {
    return localStorage.getItem(DPDP_CONSENT_KEY) === 'true';
  });
  const [showAnalyticsDrawer, setShowAnalyticsDrawer] = useState<boolean>(false);

  const setDpdpConsentGiven = (given: boolean) => {
    setDpdpConsentGivenState(given);
    localStorage.setItem(DPDP_CONSENT_KEY, String(given));
  };

  useEffect(() => {
    try {
      localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(events.slice(0, 100)));
    } catch {
      // ignore
    }
  }, [events]);

  const logEvent = (type: AnalyticsEvent['type'], details: string, item?: string) => {
    const locations = ['Bengaluru, IN', 'Mumbai, IN', 'New Delhi, IN', 'Hyderabad, IN', 'Pune, IN', 'Chennai, IN'];
    const randomLoc = locations[Math.floor(Math.random() * locations.length)];
    
    const newEvent: AnalyticsEvent = {
      id: `ev-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type,
      timestamp: new Date().toLocaleTimeString(),
      details,
      item,
      ipLocation: randomLoc
    };

    setEvents((prev) => [newEvent, ...prev.slice(0, 99)]);
  };

  const clearTelemetryData = () => {
    setEvents([]);
    localStorage.removeItem(ANALYTICS_STORAGE_KEY);
  };

  const totalPageViews = events.filter(e => e.type === 'page_view').length + 142;
  const cartAdditionsCount = events.filter(e => e.type === 'cart_add').length + 38;
  const cartAbandonmentCount = events.filter(e => e.type === 'cart_abandoned').length + 11;
  const completedCheckoutsCount = events.filter(e => e.type === 'checkout_completed').length + 27;

  return (
    <AnalyticsContext.Provider
      value={{
        events,
        activeVisitors,
        totalPageViews,
        cartAdditionsCount,
        cartAbandonmentCount,
        completedCheckoutsCount,
        logEvent,
        clearTelemetryData,
        dpdpConsentGiven,
        setDpdpConsentGiven,
        showAnalyticsDrawer,
        setShowAnalyticsDrawer
      }}
    >
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};
