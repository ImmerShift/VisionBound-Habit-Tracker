
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LifeBuoy } from 'lucide-react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import EmergencyModal from './EmergencyModal';
import MobileMenu from './MobileMenu';
import AnnouncementBanner from './AnnouncementBanner';
import { LighthouseIcon } from './LighthouseIcon';
import { ShopConfig, CardData, AppMode, Announcement } from '../types';
import { useHabitContext } from '../contexts/HabitContext';

const MotionButton = motion.button as any;

interface AppLayoutProps {
  children: React.ReactNode;
  currentTab: string;
  onTabChange: (tab: string) => void;
  getHeaderTitle: () => string;
  onLogout: () => void;
  shopConfig?: ShopConfig;
  onApplyPrinciple?: (card: CardData, situation: string, script: string) => void;
  appMode?: AppMode;
  onModeToggle?: () => void;
  avatarImage?: string | null;
  unreadNotificationsCount?: number;
  announcements?: Announcement[];
  onMarkAnnouncementRead?: (id: string) => void;
  userRole?: string;
  userName?: string;
}

const AppLayout: React.FC<AppLayoutProps> = ({ 
  children, 
  currentTab, 
  onTabChange, 
  getHeaderTitle,
  onLogout,
  shopConfig,
  onApplyPrinciple,
  appMode,
  onModeToggle,
  avatarImage,
  unreadNotificationsCount = 0,
  announcements = [],
  onMarkAnnouncementRead,
  userRole = 'employee',
  userName = 'User'
}) => {
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isStressDetected, setIsStressDetected] = useState(false);

  // Access logs from Context to detect stress
  const { journalLogs } = useHabitContext();

  // Check recent logs for stress keywords
  useEffect(() => {
    if (journalLogs.length > 0) {
      const recentLog = journalLogs[0]; // Most recent
      const stressKeywords = ['angry', 'upset', 'fail', 'yell', 'rude', 'stress', 'quit', 'disaster'];
      const hasStress = stressKeywords.some(keyword => recentLog.entryText.toLowerCase().includes(keyword));
      setIsStressDetected(hasStress);
    }
  }, [journalLogs]);

  // User for Menu
  const user = { name: userName, role: userRole }; 
  const isManager = userRole === 'manager' || userRole === 'superadmin'; 
  
  const showRewards = shopConfig?.isActive || isManager;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative flex-col">
      
      {/* Announcement Banner (Top of Everything) */}
      <AnnouncementBanner announcements={announcements} onMarkAsRead={onMarkAnnouncementRead} />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar - Fixed Left (Hidden on Mobile/Tablet) */}
        <div className="hidden lg:block h-full">
            <Sidebar 
                currentTab={currentTab} 
                onTabChange={onTabChange} 
                user={user} 
                shopConfig={shopConfig}
                onLogout={onLogout}
                appMode={appMode}
                onModeToggle={onModeToggle}
                avatarImage={avatarImage}
                unreadNotificationsCount={unreadNotificationsCount}
            />
        </div>

        {/* Main Content Area - Scrollable */}
        <div className="flex-1 flex flex-col h-full lg:ml-64 transition-all duration-300 relative">
            
            {/* Mobile/Tablet Header (Sticky) */}
            <header className="lg:hidden bg-white/90 backdrop-blur-md sticky top-0 z-30 px-4 pt-safe-top pb-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0 shadow-sm">
                <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg text-white shadow-sm ${isStressDetected ? 'bg-orange-500 animate-pulse' : 'bg-[#192f61]'}`}>
                        <LighthouseIcon size={18} />
                    </div>
                    <span className="font-bold text-[#192f61] tracking-tight text-sm">VisionBound</span>
                </div>
                <h1 className="text-xs font-bold text-slate-500 uppercase tracking-wide bg-slate-100 px-2 py-1 rounded-md">
                    {getHeaderTitle()}
                </h1>
            </header>

            {/* Scrollable Container - Smart Padding Logic */}
            <main 
            className={`
                flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth
                ${currentTab === 'deck' ? 'p-0' : 'px-4 py-6 lg:p-10'} 
            `}
            >
                <div className={`mx-auto w-full ${currentTab === 'deck' ? 'max-w-7xl' : 'max-w-6xl'}`}>
                {children}
                {/* Spacer for bottom scroll */}
                <div className="h-28 lg:h-20" /> 
                </div>
            </main>

            {/* Mobile/Tablet Bottom Nav (Absolute Bottom) */}
            <div className="lg:hidden absolute bottom-0 left-0 right-0 z-50">
                <BottomNav 
                    currentTab={currentTab} 
                    onTabChange={onTabChange} 
                    onMenuClick={() => setIsMobileMenuOpen(true)}
                    showRewards={showRewards}
                />
            </div>
        </div>
      </div>

      {/* FLOATING ACTION BUTTON (FAB) - Emergency Mode */}
      <div className="fixed bottom-24 right-4 z-[60] lg:right-8 lg:bottom-8">
        <MotionButton
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={isStressDetected ? { scale: [1, 1.1, 1], boxShadow: "0 0 20px rgba(244, 63, 94, 0.6)" } : {}}
            transition={isStressDetected ? { repeat: Infinity, duration: 1.5 } : {}}
            onClick={() => setIsEmergencyOpen(true)}
            className={`group relative w-12 h-12 lg:w-14 lg:h-14 rounded-full text-white shadow-lg flex items-center justify-center transition-all ${isStressDetected ? 'bg-orange-500 shadow-orange-500/40' : 'bg-rose-600 shadow-rose-600/30 hover:bg-rose-700'}`}
        >
            {/* Pulse Ring */}
            <div className="absolute inset-0 rounded-full border-2 border-white/30 animate-ping opacity-75" />
            
            <LifeBuoy size={22} className="relative z-10 lg:w-6 lg:h-6" strokeWidth={2.5} />
            
            {/* Tooltip */}
            <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-rose-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none hidden lg:block">
                {isStressDetected ? 'Stress Detected - Get Help' : 'Quick Assist'}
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
        user={user}
        onNavigate={onTabChange}
        onLogout={onLogout}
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
