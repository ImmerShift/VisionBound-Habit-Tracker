
import React from 'react';
import { CheckCircle, Users, Layers, Menu } from 'lucide-react';

interface BottomNavProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onMenuClick: () => void;
  showRewards?: boolean; // Prop kept for API compatibility but unused in render to enforce 4 items
}

const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onTabChange, onMenuClick }) => {
  
  // FIXED Navigation Items - Always 4 for consistency
  const navItems = [
    { id: 'focus', label: 'Focus', icon: CheckCircle },
    { id: 'tribe', label: 'Tribe', icon: Users },
    { id: 'deck', label: 'Library', icon: Layers },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 pb-safe z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`
                flex flex-1 flex-col items-center gap-1 p-2 transition-all duration-300 relative
                ${isActive ? 'text-[#192f61]' : 'text-slate-400 active:text-slate-600'}
              `}
            >
              <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-indigo-50' : ''}`}>
                  <Icon 
                    size={24} 
                    strokeWidth={isActive ? 2.5 : 2}
                    className={isActive ? 'fill-indigo-100' : ''} 
                  />
              </div>
              <span className={`text-[10px] font-bold tracking-tight ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                {item.label}
              </span>
            </button>
          );
        })}

        {/* Menu Button (Always 4th) */}
        <button
            onClick={onMenuClick}
            className="flex flex-1 flex-col items-center gap-1 p-2 text-slate-400 active:text-slate-600"
        >
            <div className="p-1">
                <Menu size={24} strokeWidth={2} />
            </div>
            <span className="text-[10px] font-bold tracking-tight opacity-70">
                Menu
            </span>
        </button>
      </div>
    </nav>
  );
};

export default BottomNav;
