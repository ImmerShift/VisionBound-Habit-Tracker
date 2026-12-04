
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Megaphone, ArrowRight } from 'lucide-react';
import { Announcement } from '../types';

interface AnnouncementBannerProps {
  announcements: Announcement[];
  onMarkAsRead?: (id: string) => void;
}

const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({ announcements, onMarkAsRead }) => {
  const [visible, setVisible] = useState(true);
  const [activeAnnouncement, setActiveAnnouncement] = useState<Announcement | null>(null);

  // Filter logic handled in App.tsx, here we just pick the latest one
  useEffect(() => {
    if (announcements.length > 0) {
      // Sort by newest first
      const sorted = [...announcements].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setActiveAnnouncement(sorted[0]);
      setVisible(true);
    } else {
      setActiveAnnouncement(null);
    }
  }, [announcements]);

  const handleDismiss = () => {
      setVisible(false);
      // Short delay to allow animation to start before state update potentially removes it from DOM
      setTimeout(() => {
          if (activeAnnouncement && onMarkAsRead) {
              onMarkAsRead(activeAnnouncement.id);
          }
      }, 300);
  };

  const handleActionClick = () => {
      if (activeAnnouncement && onMarkAsRead) {
          onMarkAsRead(activeAnnouncement.id);
      }
  };

  if (!activeAnnouncement || !visible) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] animate-gradient-x text-white z-50 shadow-md"
        >
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
            
            {/* Icon & Label */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                <Megaphone size={16} className="text-white animate-bounce-slow" />
              </div>
              <span className="text-xs font-bold bg-white/10 px-2 py-0.5 rounded border border-white/20 uppercase tracking-wider hidden sm:inline-block">
                {activeAnnouncement.level === 'platform' ? 'System Update' : 'Team Alert'}
              </span>
            </div>

            {/* Scrolling Marquee / Message */}
            <div className="flex-1 overflow-hidden relative min-w-0">
               <div className="w-full truncate font-medium text-sm text-center sm:text-left">
                  <span className="font-bold opacity-80 mr-2">{activeAnnouncement.authorName}:</span>
                  {activeAnnouncement.message}
               </div>
            </div>

            {/* Action & Dismiss */}
            <div className="flex items-center gap-3 flex-shrink-0">
              {activeAnnouncement.ctaLink && (
                <a 
                  href={activeAnnouncement.ctaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleActionClick}
                  className="hidden sm:flex items-center gap-1 bg-white text-indigo-700 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-indigo-50 transition-colors shadow-sm"
                >
                  {activeAnnouncement.ctaLabel || 'View Now'}
                  <ArrowRight size={12} />
                </a>
              )}
              
              <button 
                onClick={handleDismiss}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
                title="Dismiss"
               aria-label="Dismiss">
                <X size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AnnouncementBanner;
