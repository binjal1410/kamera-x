import React from 'react';
import { Sparkles, Shield, Wifi, WifiOff, Lock, Unlock, RefreshCw, AlertCircle } from 'lucide-react';

interface DemoPanelProps {
  hasPermission: boolean;
  setHasPermission: (v: boolean) => void;
  isPremium: boolean;
  setIsPremium: (v: boolean) => void;
  isOnline: boolean;
  setIsOnline: (v: boolean) => void;
  triggerError: () => void;
  resetApp: () => void;
}

export default function DemoPanel({
  hasPermission,
  setHasPermission,
  isPremium,
  setIsPremium,
  isOnline,
  setIsOnline,
  triggerError,
  resetApp,
}: DemoPanelProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div id="demo-tester-panel" className="fixed top-4 right-4 z-50 font-sans">
      {/* Floating Toggle Button */}
      <button
        id="btn-toggle-demo-panel"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-surface-card border-2 border-border-subtle hover:border-accent-primary text-text-primary rounded-pill shadow-low transition-all hover:scale-105 active:scale-95 cursor-pointer text-xs font-semibold"
      >
        <Sparkles className="w-3.5 h-3.5 text-accent-warm animate-pulse" />
        <span>Simulator Control</span>
        <span className="w-2 h-2 rounded-circle bg-status-success animate-ping inline-block" />
      </button>

      {/* Control Card */}
      {isOpen && (
        <div
          id="demo-panel-card"
          className="absolute right-0 mt-2 w-80 bg-surface-card border-2 border-border-subtle rounded-lg shadow-high p-4 text-left transition-all duration-200"
        >
          <div className="flex items-center justify-between border-b pb-2 mb-3 border-border-subtle">
            <h4 className="text-sm font-bold text-text-primary flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-accent-warm" />
              <span>Kamera X State Simulator</span>
            </h4>
            <button
              id="btn-close-demo-panel"
              onClick={() => setIsOpen(false)}
              className="text-text-muted hover:text-text-primary text-xs"
            >
              ✕
            </button>
          </div>

          <p className="text-[11px] text-text-muted mb-4 leading-relaxed">
            Gunakan panel ini untuk mensimulasikan skenario tepi (edge cases) dan status aplikasi secara instan demi validasi visual.
          </p>

          <div className="space-y-3">
            {/* Permission Toggle */}
            <div className="flex items-center justify-between p-2 rounded-md bg-bg-primary/50 border border-border-subtle/40">
              <span className="text-xs font-medium text-text-primary flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-accent-primary" />
                Izin Kamera (Access)
              </span>
              <button
                id="btn-toggle-permission"
                onClick={() => setHasPermission(!hasPermission)}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-pill transition-colors cursor-pointer ${
                  hasPermission
                    ? 'bg-status-success/15 text-status-success hover:bg-status-success/25'
                    : 'bg-status-error/15 text-status-error hover:bg-status-error/25'
                }`}
              >
                {hasPermission ? 'GRANTED' : 'DENIED'}
              </button>
            </div>

            {/* Premium Toggle */}
            <div className="flex items-center justify-between p-2 rounded-md bg-bg-primary/50 border border-border-subtle/40">
              <span className="text-xs font-medium text-text-primary flex items-center gap-2">
                {isPremium ? (
                  <Unlock className="w-3.5 h-3.5 text-accent-warm" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-text-muted" />
                )}
                Akses Premium (Subscription)
              </span>
              <button
                id="btn-toggle-premium"
                onClick={() => setIsPremium(!isPremium)}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-pill transition-colors cursor-pointer ${
                  isPremium
                    ? 'bg-accent-warm/15 text-accent-warm hover:bg-accent-warm/25'
                    : 'bg-text-muted/15 text-text-muted hover:bg-text-muted/25'
                }`}
              >
                {isPremium ? 'SUBSCRIBED' : 'FREE USER'}
              </button>
            </div>

            {/* Network Toggle */}
            <div className="flex items-center justify-between p-2 rounded-md bg-bg-primary/50 border border-border-subtle/40">
              <span className="text-xs font-medium text-text-primary flex items-center gap-2">
                {isOnline ? (
                  <Wifi className="w-3.5 h-3.5 text-status-success" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5 text-status-error" />
                )}
                Koneksi Internet
              </span>
              <button
                id="btn-toggle-online"
                onClick={() => setIsOnline(!isOnline)}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-pill transition-colors cursor-pointer ${
                  isOnline
                    ? 'bg-status-success/15 text-status-success hover:bg-status-success/25'
                    : 'bg-status-error/15 text-status-error hover:bg-status-error/25'
                }`}
              >
                {isOnline ? 'ONLINE' : 'OFFLINE'}
              </button>
            </div>

            {/* Utility buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-subtle mt-2">
              <button
                id="btn-trigger-error"
                onClick={triggerError}
                className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-status-error/10 hover:bg-status-error/15 text-status-error text-[10px] font-bold rounded-md border border-status-error/20 transition-colors cursor-pointer"
              >
                <AlertCircle className="w-3 h-3" />
                Mock API Error
              </button>
              <button
                id="btn-reset-app"
                onClick={resetApp}
                className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-accent-primary/15 hover:bg-accent-primary/25 text-text-primary text-[10px] font-bold rounded-md border border-accent-primary/25 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
