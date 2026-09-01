import React from 'react';
import { X, Activity, BarChart2, ShieldCheck, Users, ShoppingCart, ShoppingBag, CheckCircle, RefreshCw, Trash2 } from 'lucide-react';
import { useAnalytics } from '../context/AnalyticsContext';

export const AnalyticsDrawer: React.FC = () => {
  const {
    events,
    activeVisitors,
    totalPageViews,
    cartAdditionsCount,
    cartAbandonmentCount,
    completedCheckoutsCount,
    showAnalyticsDrawer,
    setShowAnalyticsDrawer,
    clearTelemetryData
  } = useAnalytics();

  if (!showAnalyticsDrawer) return null;

  const conversionRate = cartAdditionsCount > 0
    ? ((completedCheckoutsCount / cartAdditionsCount) * 100).toFixed(1)
    : '0';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-[#FBFBF9] border-l border-neutral-300 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-neutral-950 text-white rounded-xs">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-neutral-950">
                Google Analytics & Funnel Telemetry
              </h3>
              <span className="font-mono text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                DPDP Act (India) Clean Telemetry Stream
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowAnalyticsDrawer(false)}
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-xs transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Telemetry Metrics Grid */}
        <div className="p-5 border-b border-neutral-200 bg-white grid grid-cols-2 gap-3 font-mono text-xs">
          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xs">
            <div className="flex items-center justify-between text-neutral-500">
              <span>Active Concurrents</span>
              <Users className="w-3.5 h-3.5 text-neutral-600" />
            </div>
            <div className="text-2xl font-bold text-neutral-950 mt-1 font-display">
              {activeVisitors}
            </div>
            <span className="text-[10px] text-emerald-700">Live GCP Cloud Run users</span>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xs">
            <div className="flex items-center justify-between text-neutral-500">
              <span>Total Catalog Views</span>
              <BarChart2 className="w-3.5 h-3.5 text-neutral-600" />
            </div>
            <div className="text-2xl font-bold text-neutral-950 mt-1 font-display">
              {totalPageViews}
            </div>
            <span className="text-[10px] text-neutral-500">Indexed sessions</span>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xs">
            <div className="flex items-center justify-between text-neutral-500">
              <span>Cart Additions</span>
              <ShoppingCart className="w-3.5 h-3.5 text-neutral-600" />
            </div>
            <div className="text-2xl font-bold text-neutral-950 mt-1 font-display">
              {cartAdditionsCount}
            </div>
            <span className="text-[10px] text-neutral-500">Added to bag</span>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xs">
            <div className="flex items-center justify-between text-neutral-500">
              <span>Checkouts Done</span>
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-800 mt-1 font-display">
              {completedCheckoutsCount}
            </div>
            <span className="text-[10px] text-emerald-700">{conversionRate}% conversion</span>
          </div>
        </div>

        {/* DPDP Legal Guarantee Statement */}
        <div className="px-5 py-3 bg-neutral-100 border-b border-neutral-200 font-mono text-[11px] text-neutral-700 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <p>
            <strong>DPDP Privacy Guarantee:</strong> These telemetry metrics track shopping funnel performance (visits, items added to cart, abandoned checkouts) and are strictly NOT sold to third parties.
          </p>
        </div>

        {/* Live Event Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <div className="flex items-center justify-between font-mono text-xs text-neutral-500 pb-1">
            <span className="uppercase font-semibold tracking-wider">Live Event Feed:</span>
            <span>{events.length} Events Logged</span>
          </div>

          <div className="space-y-2">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-3 bg-white border border-neutral-200 rounded-xs font-mono text-xs space-y-1 shadow-2xs"
              >
                <div className="flex items-center justify-between text-neutral-400 text-[11px]">
                  <span className="uppercase font-bold text-neutral-800 bg-neutral-100 px-1.5 py-0.2 rounded-xs">
                    {ev.type.replace('_', ' ')}
                  </span>
                  <span>{ev.timestamp}</span>
                </div>
                <p className="text-neutral-900 font-medium">
                  {ev.details}
                </p>
                {ev.ipLocation && (
                  <div className="text-[10px] text-neutral-500">
                    Origin: {ev.ipLocation} (Anonymized via DPDP guidelines)
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 bg-white border-t border-neutral-200 flex items-center justify-between font-mono text-xs">
          <button
            onClick={clearTelemetryData}
            className="flex items-center gap-1.5 text-red-600 hover:text-red-800 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>DPDP Erasure (Clear Logs)</span>
          </button>

          <button
            onClick={() => setShowAnalyticsDrawer(false)}
            className="px-4 py-2 bg-neutral-900 hover:bg-black text-white rounded-xs font-semibold"
          >
            Close Panel
          </button>
        </div>

      </div>
    </div>
  );
};
