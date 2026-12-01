import React from 'react';
import { Home, BarChart2, Gift, Settings } from 'lucide-react';
import { sounds } from '../utils/audio';

interface BottomNavBarProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ currentRoute, onNavigate }) => {
  const items = [
    { route: 'home', label: 'Home', icon: Home, activeColor: 'text-emerald-600 bg-emerald-50 border-emerald-300' },
    { route: 'progress', label: 'Progress', icon: BarChart2, activeColor: 'text-blue-600 bg-blue-50 border-blue-300' },
    { route: 'rewards', label: 'Rewards', icon: Gift, activeColor: 'text-amber-600 bg-amber-50 border-amber-300' },
    { route: 'settings', label: 'Settings', icon: Settings, activeColor: 'text-purple-600 bg-purple-50 border-purple-300' },
  ];

  return (
    <div className="sticky bottom-0 left-0 right-0 w-full bg-white/95 backdrop-blur-md border-t-2 border-slate-100 px-4 py-2 flex items-center justify-around z-30 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = currentRoute === item.route;
        return (
          <button
            key={item.route}
            onClick={() => {
              sounds.playPop();
              onNavigate(item.route);
            }}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all ${
              isActive ? `${item.activeColor} border-2 font-black shadow-sm scale-105` : 'text-slate-400 hover:text-slate-600 font-bold'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
            <span className="text-[10px] mt-0.5">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
