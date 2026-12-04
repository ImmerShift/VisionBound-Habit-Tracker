
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LifeBuoy } from 'lucide-react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import EmergencyModal from './EmergencyModal';
import MobileMenu from './MobileMenu';
import AnnouncementBanner from './AnnouncementBanner';
import { LighthouseIcon } from './LighthouseIcon';
import { ShopConfig, CardData, AppMode, Announcement } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useUserActivity } from '../contexts/UserActivityContext';
import { useStore } from '../contexts/StoreContext';
import { useNotifications } from '../contexts/NotificationContext';

const MotionButton = motion.button as any;

interface AppLayoutProps {
  children: React.ReactNode;
  getHeaderTitle: () => string;
  onApplyPrinciple?: (card: CardData, situation: string, script: string) => void;
  appMode: AppMode;
  onModeToggle: () => void;
}

const AppLayout: React.FC<AppLayoutProps> = ({ 
  children, 
  getHeaderTitle,
  onApplyPrinciple,
  appMode,
  onModeToggle,
}) => {
  const { user, logout } = useAuth();
  const { avatarImage } = useUserActivity();
  const { shopConfig } = useStore();
  const { notifications, announcements, markAnnouncementRead } = useNotifications();
  
  const location = useLocation();
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  // User for Menu
  const userObj = { name: user?.name || 'User', role: user?.role || 'client' }; 
  const isManager = user?.role === 'manager' || user?.role === 'superadmin'; 
  
  const showRewards = shopConfig?.isActive || isManager;

  // Filter announcements for current user
  const activeAnnouncements = announcements.filter(a => {
      if (!user) return false;
      const isPlatform = a.level === 'platform';
      const isCompany = a.level === 'company' && a.companyId === user.companyId;
      const isExpired = new Date(a.expiresAt) < new Date();
      // Only show if user hasn't seen it yet
      const hasRead = a.readReceipts.some(r => r.userId === user.id);
      
      return (isPlatform || isCompany) && !isExpired && !hasRead;
  });

  const handleMarkAnnouncementRead = (id: string) => {
      markAnnouncementRead(id, user);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative flex-col">
      
      {/* Announcement Banner (Top of Everything) */}
      <AnnouncementBanner announcements={activeAnnouncements} onMarkAsRead={handleMarkAnnouncementRead} />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar - Fixed Left (Hidden on Mobile/Tablet) */}
        <div className="hidden lg:block h-full">
            <Sidebar 
                user={userObj} 
                shopConfig={shopConfig}
                onLogout={logout}
                appMode={appMode}
                onModeToggle={onModeToggle}
                avatarImage={avatarImage}
                unreadNotificationsCount={unreadNotificationsCount}
            />
        </div>

        {/* Main Content Area - Scrollable */}
        <div className="flex-1 min-w-0 flex flex-col h-full lg:ml-64 transition-all duration-300 relative">
            
            {/* Mobile/Tablet Header (Sticky) */}
            <header className="lg:hidden bg-white/90 backdrop-blur-md sticky top-0 z-30 px-4 pt-safe-top pb-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0 shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg text-white shadow-sm bg-[#192f61]">
                        <LighthouseIcon size={18} />
                    </div>
                    <span className="font-bold text-[#192f61] tracking-tight text-sm">VisionBound</span>
                </div>
                <h1 className="text-xs font-bold text-slate-600 uppercase tracking-wide bg-slate-100 px-2 py-1 rounded-md">
                    {getHeaderTitle()}
                </h1>
            </header>

            {/* Scrollable Container - Smart Padding Logic */}
            <main 
            className={`
                flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth pb-24
                ${location.pathname === '/library' ? 'p-0' : 'px-4 py-6 lg:p-10'} 
            `}
            >
                <div className={`mx-auto w-full ${location.pathname === '/library' ? 'max-w-7xl' : 'max-w-6xl'}`}>
                {children}
                {/* Spacer for bottom scroll */}
                <div className="h-28 lg:h-20" /> 
                </div>
            </main>

            {/* Mobile/Tablet Bottom Nav (Absolute Bottom) */}
            <div className="lg:hidden absolute bottom-0 left-0 right-0 z-50">
                <BottomNav 
                    onMenuClick={() => setIsMobileMenuOpen(true)}
                    showRewards={showRewards}
                />
            </div>
        </div>
      </div>

      {/* FLOATING ACTION BUTTON (FAB) - Quick Assist */}
      <div className="fixed bottom-20 right-4 z-[60] lg:right-8 lg:bottom-8">
        <MotionButton
            type="button"
            aria-label="Quick Assist"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsEmergencyOpen(true)}
            className="group relative w-12 h-12 lg:w-14 lg:h-14 rounded-full text-white shadow-lg flex items-center justify-center transition-all bg-[#192f61] shadow-[#192f61]/30 hover:bg-[#122247]"
        >
            {/* Pulse Ring */}
            <div className="absolute inset-0 rounded-full border-2 border-white/30 motion-safe:animate-ping opacity-75" />
            
            <LifeBuoy size={22} className="relative z-10 lg:w-6 lg:h-6" strokeWidth={2.5} />
            
            {/* Tooltip */}
            <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-[#192f61] text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none hidden lg:block">
                Quick Assist
            </div>
        </MotionButton>
      </div>

      {/* Emergency Modal Overlay */}
      <EmergencyModal 
        isOpen={isEmergencyOpen} 
        onClose={() => setIsEmergencyOpen(false)} 
        onApplyPrinciple={onApplyPrinciple}
      />

      {/* Mobile Menu Drawer */}
      <MobileMenu 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        user={userObj}
        onLogout={logout}
        appMode={appMode}
        onModeToggle={onModeToggle}
        avatarImage={avatarImage}
        isManager={isManager}
        showRewards={showRewards}
      />
    </div>
  );
};

export default AppLayout;
