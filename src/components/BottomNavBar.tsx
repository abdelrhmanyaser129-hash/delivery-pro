/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutDashboard, Truck, BarChart3, Settings } from 'lucide-react';

interface BottomNavBarProps {
  activeTab: 'home' | 'shipments' | 'reports' | 'settings';
  setActiveTab: (tab: 'home' | 'shipments' | 'reports' | 'settings') => void;
}

export default function BottomNavBar({ activeTab, setActiveTab }: BottomNavBarProps) {
  const tabs = [
    { id: 'home' as const, label: 'الرئيسية', Icon: LayoutDashboard },
    { id: 'shipments' as const, label: 'الشحنات', Icon: Truck },
    { id: 'reports' as const, label: 'التقارير', Icon: BarChart3 },
    { id: 'settings' as const, label: 'الإعدادات', Icon: Settings },
  ];

  return (
    <nav 
      id="bottom-navigation-bar"
      className="fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-slate-200 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] flex justify-around items-center px-4 pb-2 z-50 md:max-w-2xl md:mx-auto md:rounded-t-2xl"
    >
      {tabs.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            id={`nav-tab-${id}`}
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center justify-center py-2 px-3 min-w-[70px] rounded-2xl transition-all duration-200 ${
              isActive 
                ? 'bg-[#2563eb]/10 text-[#004ac6] scale-105 font-semibold' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon 
              id={`nav-icon-${id}`}
              className={`w-6 h-6 mb-1 transition-transform duration-200 ${isActive ? 'scale-110 stroke-[2.5px]' : 'stroke-[2px]'}`} 
            />
            <span className="text-[12px] tracking-wide font-medium">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
