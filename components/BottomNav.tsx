
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle, Users, Layers, Menu } from 'lucide-react';

interface BottomNavProps {
  onMenuClick: () => void;
  showRewards?: boolean; // Prop kept for API compatibility but unused in render to enforce 4 items
}

const BottomNav: React.FC<BottomNavProps> = ({ onMenuClick }) => {
  const location = useLocation();
  
  // FIXED Navigation Items - Always 4 for consistency
  const navItems = [
    { id: 'focus', label: 'Focus', icon: CheckCircle, path: '/' },
    { id: 'tribe', label: 'Tribe', icon: Users, path: '/tribe' },
    { id: 'deck', label: 'Library', icon: Layers, path: '/library' },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 pb-safe z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.id}
              to={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={`
                flex flex-1 flex-col items-center gap-1 px-2 py-3 transition-all duration-300 relative
                ${isActive ? 'text-[#192f61]' : 'text-slate-500 active:text-slate-700'}
              `}
            >
              <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-indigo-50' : ''}`}>
                  <Icon 
                    size={24} 
                    strokeWidth={isActive ? 2.5 : 2}
                    className={isActive ? 'fill-indigo-100' : ''} 
                  />
              </div>
              <span className="text-xs font-bold tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Menu Button (Always 4th) */}
        <button
            type="button"
            onClick={onMenuClick}
            className="flex flex-1 flex-col items-center gap-1 px-2 py-3 text-slate-500 active:text-slate-700"
        >
            <div className="p-1">
                <Menu size={24} strokeWidth={2} />
            </div>
            <span className="text-xs font-bold tracking-tight">
                Menu
            </span>
        </button>
      </div>
    </nav>
  );
};

export default BottomNav;
