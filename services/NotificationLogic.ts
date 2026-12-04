
import type { AppNotification } from '../types';
import { getYesterdayString } from '../helpers/StreakLogic.ts';

// Same rule as the streak itself (the user's local calendar days): last logged yesterday
// and not yet today means the streak breaks at local midnight tonight.
export const checkStreakRisk = (lastLogDate: string | null, now = new Date()): AppNotification | null => {
  if (lastLogDate === getYesterdayString(now)) {
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const hoursLeft = Math.ceil((midnight.getTime() - now.getTime()) / 3_600_000);

    return {
      id: `risk-${now.getDate()}`, // Unique per day
      userId: 'current',
      title: 'Streak at Risk!',
      message: `Danger: Your streak expires in ${hoursLeft} hour${hoursLeft === 1 ? '' : 's'}! Log a habit now.`,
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

  const last = new Date(`${lastLogDate}T00:00`); // local midnight; a bare date would be read as UTC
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
