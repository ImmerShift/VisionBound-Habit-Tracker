import React, { createContext, useContext, useState, useCallback, useMemo, useEffect, ReactNode } from 'react';
import { AppNotification, Announcement, FeedbackTicket, AnnouncementReadReceipt } from '../types';
import { checkStreakRisk, checkInactivity } from '../services/NotificationLogic';
import { useAuth } from './AuthContext';
import { useUserActivity } from './UserActivityContext';

interface NotificationContextType {
  notifications: AppNotification[];
  announcements: Announcement[];
  feedbackTickets: FeedbackTicket[];
  triggerNotification: (notification: AppNotification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  broadcastAnnouncement: (announcement: Announcement) => void;
  markAnnouncementRead: (id: string, user: any) => void;
  resolveTicket: (id: string) => void;
  setFeedbackTickets: React.Dispatch<React.SetStateAction<FeedbackTicket[]>>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    userId: 'current',
    title: 'Welcome to VisionBound!',
    message: 'We are excited to have you on board. Check your profile to get started.',
    type: 'info',
    isRead: false,
    createdAt: new Date(Date.now() - 100000000).toISOString(),
    icon: 'heart'
  },
  {
    id: 'n2',
    userId: 'current',
    title: "Your 'Listen First' habit is trending!",
    message: 'Your recent log has received 5 high fives from the tribe.',
    type: 'success',
    isRead: false,
    link: 'tribe',
    createdAt: new Date(Date.now() - 50000000).toISOString(),
    icon: 'heart'
  },
  {
    id: 'n3',
    userId: 'current',
    title: 'New Course: The L.A.S.T. Framework',
    message: 'Master service recovery with our latest module in the Academy.',
    type: 'info',
    link: 'academy',
    isRead: true,
    createdAt: new Date(Date.now() - 20000000).toISOString(),
    icon: 'book'
  }
];

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
    {
        id: 'ann-1',
        level: 'platform',
        authorName: 'VisionBound HQ',
        message: 'System Maintenance scheduled for Sunday at 2 AM EST.',
        expiresAt: new Date(Date.now() + 86400000 * 7).toISOString(),
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        readReceipts: []
    }
];

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const { streakState } = useUserActivity();
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [feedbackTickets, setFeedbackTickets] = useState<FeedbackTicket[]>([]);

  // --- THE WATCHTOWER: AUTO-GENERATED NOTIFICATIONS ---
  useEffect(() => {
    if (isAuthenticated && user) {
       // 1. Check Streak Risk
       const streakRisk = checkStreakRisk(streakState.lastLogDate);
       if (streakRisk) {
           setNotifications(prev => {
               const exists = prev.some(n => n.id === streakRisk.id);
               if (!exists) return [streakRisk, ...prev];
               return prev;
           });
       }

       // 2. Check Inactivity
       const inactivityAlert = checkInactivity(streakState.lastLogDate);
       if (inactivityAlert) {
           setNotifications(prev => {
               const exists = prev.some(n => n.id === inactivityAlert.id);
               if (!exists) return [inactivityAlert, ...prev];
               return prev;
           });
       }
    }
  }, [streakState.lastLogDate, isAuthenticated, user]);

  const triggerNotification = useCallback((notification: AppNotification) => {
    setNotifications(prev => [notification, ...prev]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  }, []);

  const broadcastAnnouncement = useCallback((announcement: Announcement) => {
    setAnnouncements(prev => [announcement, ...prev]);
  }, []);

  const markAnnouncementRead = useCallback((id: string, user: any) => {
    if (!user) return;
    setAnnouncements(prev => prev.map(announcement => {
      if (announcement.id === id) {
        if (announcement.readReceipts.some(r => r.userId === user.id)) {
          return announcement;
        }
        const receipt: AnnouncementReadReceipt = {
          announcementId: id,
          userId: user.id,
          userName: user.name,
          userDepartment: 'Management',
          readAt: new Date().toISOString()
        };
        return { ...announcement, readReceipts: [...announcement.readReceipts, receipt] };
      }
      return announcement;
    }));
  }, []);

  const resolveTicket = useCallback((id: string) => {
    setFeedbackTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'resolved' } : t));
  }, []);

  const value = useMemo(() => ({
    notifications,
    announcements,
    feedbackTickets,
    triggerNotification,
    markAsRead,
    markAllAsRead,
    broadcastAnnouncement,
    markAnnouncementRead,
    resolveTicket,
    setFeedbackTickets
  }), [notifications, announcements, feedbackTickets, triggerNotification, markAsRead, markAllAsRead, broadcastAnnouncement, markAnnouncementRead, resolveTicket]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
