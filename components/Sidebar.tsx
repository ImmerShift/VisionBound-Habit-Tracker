
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle, Users, User, Layers, LogOut, BarChart3, Gift, Compass, ShoppingBag, GraduationCap, Bell } from 'lucide-react';
import { LighthouseIcon } from './LighthouseIcon';
import { getInitials } from '../contexts/AuthContext';
import { ShopConfig, AppMode } from '../types';

interface SidebarProps {
  user: any; // Mock user object
  shopConfig?: ShopConfig;
  onLogout: () => void;
  appMode?: AppMode;
  onModeToggle?: () => void;
  avatarImage?: string | null;
  unreadNotificationsCount?: number;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  user, 
  shopConfig, 
  onLogout, 
  appMode, 
  onModeToggle, 
  avatarImage,
  unreadNotificationsCount = 0
}) => {
  const location = useLocation();
  const isManager = user?.role === 'manager' || user?.role === 'admin' || user?.role === 'superadmin';
  const isLeadership = appMode === 'leadership';
  
  // Theme Configuration
  const theme = {
      container: isLeadership ? 'bg-amber-600' : 'bg-[#192f61]',
      footer: isLeadership ? 'bg-amber-700' : 'bg-[#122247]',
      footerBorder: isLeadership ? 'border-amber-600' : 'border-indigo-900/50',
      activeItem: isLeadership ? 'text-amber-700' : 'text-[#192f61]',
      inactiveItemText: isLeadership ? 'text-amber-100 hover:bg-white/10 hover:text-white' : 'text-indigo-100 hover:bg-white/10 hover:text-white',
      inactiveItemIcon: isLeadership ? 'text-amber-200 group-hover:text-white' : 'text-indigo-300 group-hover:text-white',
      subText: isLeadership ? 'text-amber-200' : 'text-indigo-200',
      profileSubText: isLeadership ? 'text-amber-200' : 'text-indigo-300',
      signOut: isLeadership ? 'text-amber-200 hover:text-white' : 'text-indigo-300 hover:text-white'
  };
  
  // Default items
  const navItems = [
    { id: 'focus', label: 'Daily Focus', icon: CheckCircle, path: '/' },
    { id: 'tribe', label: 'Tribe Feed', icon: Users, path: '/tribe' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/notifications' }, // Added Notifications
    { id: 'academy', label: 'Academy', icon: GraduationCap, path: '/academy' },
  ];

  const showRewards = isManager || (shopConfig?.isActive);

  if (showRewards) {
      navItems.push({ id: 'rewards', label: 'Rewards', icon: Gift, path: '/rewards' });
  }

  // Add deck and STORE (Profile removed from main nav)
  navItems.push(
      { id: 'deck', label: 'Card Library', icon: Layers, path: '/library' },
      { id: 'store', label: 'VisionBound Store', icon: ShoppingBag, path: '/store' } // Separate Store Item
  );

  // Add Manager Dashboard if role matches (at the top)
  if (isManager) {
      navItems.unshift({ id: 'manager', label: 'Command Center', icon: BarChart3, path: '/manager' });
      navItems.push({ id: 'instructor', label: 'Course Builder', icon: GraduationCap, path: '/instructor' });
  }

  // Add Superadmin Dashboard if role matches
  if (user?.role === 'superadmin') {
      navItems.unshift({ id: 'superadmin', label: 'System Admin', icon: Compass, path: '/admin' });
  }

  return (
    <aside className={`fixed top-0 left-0 z-40 w-64 h-screen text-white transition-colors duration-300 ${theme.container}`}>
      <div className="h-full flex flex-col">
        
        {/* Header / Logo */}
        <div className="px-6 py-8 flex-1 overflow-y-auto min-h-0">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-white/10 p-2 rounded-xl backdrop-blur-sm">
               <LighthouseIcon size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">VisionBound</h1>
              <p className={`text-xs ${theme.subText}`}>Transformation Platform</p>
            </div>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group relative
                    ${isActive 
                      ? `bg-white ${theme.activeItem} font-bold shadow-lg` 
                      : `${theme.inactiveItemText}`
                    }
                  `}
                >
                  <Icon 
                    size={20} 
                    className={isActive ? theme.activeItem : theme.inactiveItemIcon} 
                  />
                  <span className="text-sm tracking-wide">{item.label}</span>
                  
                  {/* Notification Badge */}
                  {item.id === 'notifications' && unreadNotificationsCount > 0 && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                          {unreadNotificationsCount}
                      </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer / User Profile & Mode Switch */}
        <div className={`px-6 py-6 border-t shrink-0 transition-colors duration-300 ${theme.footer} ${theme.footerBorder}`}>
            
            {/* Mode Switcher */}
            {onModeToggle && (
                <button 
                    onClick={onModeToggle}
                    className={`
                        w-full flex items-center justify-between p-3 rounded-lg mb-4 text-xs font-bold transition-all border
                        ${isLeadership 
                            ? 'bg-amber-800 border-amber-600 text-white shadow-inner' 
                            : 'bg-[#192f61] border-indigo-700 text-indigo-300 hover:text-white'
                        }
                    `}
                >
                    <div className="flex items-center gap-2">
                        <Compass size={16} className={isLeadership ? 'text-yellow-300' : 'text-indigo-400'} />
                        <span>{isLeadership ? 'Leadership Mode' : 'Service Mode'}</span>
                    </div>
                </button>
            )}

          {/* Profile Section - Now Clickable for Navigation */}
          <Link 
            to="/profile"
            className={`flex items-center gap-3 mb-4 cursor-pointer p-2 -mx-2 rounded-xl transition-colors hover:bg-white/10 group ${location.pathname === '/profile' ? 'bg-white/10' : ''}`}
          >
             <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 overflow-hidden ${isLeadership ? 'bg-amber-500 border-amber-400' : 'bg-indigo-500 border-indigo-400'} group-hover:scale-105 transition-transform`}>
                {avatarImage ? (
                    <img src={avatarImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                    <span>{getInitials(user?.name)}</span>
                )}
             </div>
             <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{user?.name}</p>
                <div className="flex items-center gap-1">
                   <p className={`text-xs truncate ${theme.profileSubText}`}>My Profile</p>
                   {isManager && (
                       <span className="w-1.5 h-1.5 rounded-full bg-green-400" title="Manager Access" />
                   )}
                </div>
             </div>
          </Link>
          <button 
            onClick={onLogout}
            className={`w-full flex items-center justify-center gap-2 text-xs font-semibold py-2 rounded-lg hover:bg-white/5 transition-colors ${theme.signOut}`}
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
