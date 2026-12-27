import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [showBackOnline, setShowBackOnline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowBackOnline(true);
      window.setTimeout(() => setShowBackOnline(false), 2600);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setShowBackOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showBackOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] pointer-events-none px-3 w-full max-w-xs flex justify-center"
    >
      {!isOnline ? (
        <div className="px-4 py-2 rounded-2xl bg-amber-950 text-amber-50 border-2 border-amber-400 shadow-lg flex items-center gap-2 text-xs font-extrabold whitespace-nowrap">
          <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
          <span>Offline Mode · Saved games work!</span>
        </div>
      ) : (
        <div className="px-4 py-2 rounded-2xl bg-emerald-700 text-white border-2 border-emerald-300 shadow-lg flex items-center gap-2 text-xs font-extrabold whitespace-nowrap">
          <Wifi className="w-4 h-4 text-emerald-200 shrink-0" />
          <span>Back online!</span>
        </div>
      )}
    </div>
  );
};
