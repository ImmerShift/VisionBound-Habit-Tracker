
import { AppNotification } from '../types';

export const checkStreakRisk = (lastLogDate: string | null): AppNotification | null => {
  if (!lastLogDate) return null;
  
  const last = new Date(lastLogDate);
  const now = new Date();
  
  // Reset hours to compare calendar days roughly or check raw time diff
  // Standard logic: Risk if > 24h since last log
  const diffHours = (now.getTime() - last.getTime()) / (1000 * 60 * 60);

  // If between 24 and 48 hours, streak is at risk of breaking
  if (diffHours > 24 && diffHours < 48) {
    // Calculate hours remaining until 48h mark
    const hoursLeft = Math.round(48 - diffHours);
    
    return {
      id: `risk-${now.getDate()}`, // Unique per day
      userId: 'current',
      title: 'Streak at Risk!',
      message: `Danger: Your streak expires in ${hoursLeft} hours! Log a habit now.`,
      type: 'warning',
      isRead: false,
      createdAt: now.toISOString(),
      link: 'focus',
      icon: 'zap'
    };
  }
  return null;
};

export const checkInactivity = (lastLogDate: string | null): AppNotification | null => {
  if (!lastLogDate) return null; // Can't check inactivity without a baseline

  const last = new Date(lastLogDate);
  const now = new Date();
  const diffDays = (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);

  if (diffDays > 3) {
    return {
      id: `miss-${Math.floor(diffDays)}`, // Unique per day bucket
      userId: 'current',
      title: 'We miss you!',
      message: 'Come back to see the latest Tribe updates and get back on track.',
      type: 'info',
      isRead: false,
      createdAt: now.toISOString(),
      link: 'tribe',
      icon: 'heart'
    };
  }
  return null;
};

export const generateSocialAlert = (actorName: string, action: 'like' | 'comment'): AppNotification => {
  return {
    id: `social-${Date.now()}`,
    userId: 'current',
    title: 'New Tribe Activity',
    message: `${actorName} ${action === 'like' ? 'liked' : 'commented on'} your post!`,
    type: 'success',
    isRead: false,
    createdAt: new Date().toISOString(),
    link: 'tribe',
    icon: 'heart'
  };
};

export const generateLessonCompleteAlert = (lessonTitle: string): AppNotification => {
    return {
        id: `lms-${Date.now()}`,
        userId: 'current',
        title: 'Module Completed',
        message: `You just completed "${lessonTitle}"! Great job.`,
        type: 'success', 
        isRead: false,
        createdAt: new Date().toISOString(),
        link: 'academy',
        icon: 'book'
    };
};
