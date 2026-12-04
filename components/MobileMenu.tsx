
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, User, LogOut, BarChart3, ShoppingBag, 
  Compass, ChevronRight, Gift, Bell, GraduationCap 
} from 'lucide-react';
import { AppMode } from '../types';
import { getInitials } from '../contexts/AuthContext';
import { useDialog } from '../helpers/useDialog';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onLogout: () => void;
  appMode?: AppMode;
  onModeToggle?: () => void;
  avatarImage?: string | null;
  isManager: boolean;
  showRewards?: boolean; // New Prop
}

const MobileMenu: React.FC<MobileMenuProps> = ({ 
  isOpen, 
  onClose, 
  user, 
  onLogout,
  appMode,
  onModeToggle,
  avatarImage,
  isManager,
  showRewards
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isLeadership = appMode === 'leadership';
  const dialogRef = useDialog(isOpen, onClose);

  // Build Menu Items
  const menuItems = [
    { id: 'profile', label: 'My Profile', icon: User, path: '/profile' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/notifications' },
    { id: 'academy', label: 'Academy', icon: GraduationCap, path: '/academy' },
  ];

  // Manager Center always at top if manager
  if (isManager) {
      menuItems.unshift({ id: 'manager', label: 'Command Center', icon: BarChart3, path: '/manager' });
  }

  // Superadmin Center always at top if superadmin
  if (user?.role === 'superadmin') {
      menuItems.unshift({ id: 'superadmin', label: 'System Admin', icon: Compass, path: '/admin' });
  }

  // Add Rewards if active
  if (showRewards) {
      menuItems.push({ id: 'rewards', label: 'Rewards Shop', icon: Gift, path: '/rewards' });
  }

  // VisionBound Store (External materials)
  menuItems.push({ id: 'store', label: 'VisionBound Store', icon: ShoppingBag, path: '/store' });

  if (isManager) {
      menuItems.push({ id: 'instructor', label: 'Course Builder', icon: GraduationCap, path: '/instructor' });
  }

  const handleNav = (path: string) => {
      navigate(path);
      onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div key="mobile-menu-container">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] lg:hidden"
          />

          {/* Drawer */}
          <motion.div
            ref={dialogRef}
            role="dialog" aria-modal="true" tabIndex={-1}
            aria-label="Menu"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="focus:outline-none fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-[100] overflow-hidden lg:hidden flex flex-col max-h-[calc(100dvh-4rem)]"
          >
            {/* Handle Bar */}
            <div className="flex justify-center pt-3 pb-1" onClick={onClose}>
                <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
            </div>

            {/* Profile Header */}
            <div className="p-6 border-b border-slate-100 flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden border-2 border-white shadow-md">
                    {avatarImage ? (
                        <img src={avatarImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-xl font-bold text-slate-600">{getInitials(user.name)}</span>
                    )}
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-lg text-slate-800 leading-tight">{user.name}</h3>
                    <p className="text-xs text-slate-500">{user.role}</p>
                </div>
                <button 
                    type="button"
                    onClick={onClose}
                    aria-label="Close menu"
                    className="p-2 bg-slate-50 text-slate-500 rounded-full hover:bg-slate-100"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-2 overflow-y-auto pb-20">
                
                {/* Mode Switcher */}
                {onModeToggle && (
                    <button 
                        onClick={() => { onModeToggle(); onClose(); }}
                        className={`
                            w-full flex items-center justify-between p-4 rounded-xl mb-4 border shadow-sm
                            ${appMode === 'leadership' 
                                ? 'bg-amber-50 border-amber-200 text-amber-900' 
                                : 'bg-indigo-50 border-indigo-200 text-indigo-900'
                            }
                        `}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${appMode === 'leadership' ? 'bg-amber-100' : 'bg-indigo-100'}`}>
                                <Compass size={20} className={appMode === 'leadership' ? 'text-amber-600' : 'text-indigo-600'} />
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-sm">
                                    {appMode === 'leadership' ? 'Leadership Mode' : 'Service Mode'}
                                </p>
                                <p className="text-[10px] opacity-70">Tap to switch context</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="opacity-50" />
                    </button>
                )}

                {/* Navigation Items */}
                <div className="space-y-1">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <button
                                key={item.id}
                                onClick={() => handleNav(item.path)}
                                aria-current={isActive ? 'page' : undefined}
                                className={`w-full flex items-center gap-4 p-4 rounded-xl transition-colors ${isActive ? 'bg-indigo-50 text-[#192f61]' : 'hover:bg-slate-50 text-slate-700'}`}
                            >
                                <item.icon size={20} className={isActive ? 'text-[#192f61]' : 'text-slate-400'} />
                                <span className="font-bold text-sm">{item.label}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="h-px bg-slate-100 my-2" />

                {/* Logout (settings live on My Profile) */}
                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-red-50 transition-colors text-red-500"
                >
                    <LogOut size={20} />
                    <span className="font-bold text-sm">Sign Out</span>
                </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MobileMenu;
