import React from 'react';
import { LayoutDashboard, Users, FileText, Settings } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const BottomNav = () => {
  const { state, dispatch } = useAppContext();
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profiles', label: 'Profiles', icon: Users },
    { id: 'bills', label: 'Bills', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] flex justify-between z-40 border-t border-gray-100">
      <div className="max-w-xl mx-auto w-full flex justify-between">
        {tabs.map((tab) => {
          const isActive = state.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id })}
              className={`flex-1 flex flex-col items-center justify-center transition-colors relative ${
                isActive ? 'text-primary' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {isActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-primary rounded-b-full"></div>
              )}
              <tab.icon className={`w-5 h-5 mb-1 mt-1 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              <span className={`text-[10px] ${isActive ? 'font-semibold' : 'font-medium'}`}>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
