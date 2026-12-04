import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { StreakState, UserCourseProgress, CoachingSlot, FeedPostData } from '../types';
import { usePersistentState } from '../helpers/usePersistentState';

interface UserActivityContextType {
  streakState: StreakState;
  userXP: number;
  courseProgress: UserCourseProgress[];
  coachingSlots: CoachingSlot[];
  serviceAssessmentDone: boolean;
  leadershipAssessmentDone: boolean;
  avatarImage: string | null;
  focusArea: string | null;
  feedPosts: FeedPostData[];
  updateStreak: (newState: StreakState) => void;
  addXP: (amount: number) => void;
  updateCourseProgress: (courseId: string, lessonId: string) => void;
  bookSlot: (slotId: string, userName: string, companyName: string) => void;
  setCoachingSlots: React.Dispatch<React.SetStateAction<CoachingSlot[]>>;
  setServiceAssessmentDone: (status: boolean) => void;
  setLeadershipAssessmentDone: (status: boolean) => void;
  setAvatarImage: (image: string | null) => void;
  setFocusArea: (area: string | null) => void;
  setFeedPosts: React.Dispatch<React.SetStateAction<FeedPostData[]>>;
}

const UserActivityContext = createContext<UserActivityContextType | undefined>(undefined);

// Initial Mock Posts
const INITIAL_POSTS: FeedPostData[] = [
  { 
    id: 999,
    type: 'milestone',
    user: 'Sarah Jenkins',
    role: 'Front Desk',
    avatar: 'SJ',
    actionText: 'Sarah has consistently logged habits for 7 days in a row. Way to go!',
    milestoneTitle: '🔥 7-Day Streak!',
    milestoneIcon: 'fire',
    likes: 24,
    comments: 5,
    timestamp: 'Just now',
    likedByMe: false
  },
  { 
    id: 101, 
    type: 'habit',
    user: 'Sarah Jenkins', 
    role: 'Front Desk', 
    avatar: 'SJ', 
    cardId: 1, 
    cardColor: 'bg-[#192f61]', 
    actionText: 'I made a point to greet the tour group before they even reached the lobby doors!', 
    likes: 12, 
    comments: 2, 
    timestamp: '2 hrs ago',
    likedByMe: false,
    commentsList: []
  },
  { 
    id: 102, 
    type: 'manual',
    user: 'David Chen', 
    role: 'Housekeeping', 
    avatar: 'DC', 
    actionText: 'Just finished the deep clean of the lobby chandelier. It is shining bright for our weekend guests! ✨',
    imageUrl: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    likes: 45, 
    comments: 8, 
    timestamp: '5 hrs ago',
    likedByMe: true,
    commentsList: []
  }
];

export const UserActivityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [streakState, setStreakState] = usePersistentState<StreakState>('visionbound_streak', {
    current: 0,
    longest: 0,
    lastLogDate: null,
    milestonesHit: []
  });
  const [userXP, setUserXP] = usePersistentState('visionbound_xp', 2450);
  const [courseProgress, setCourseProgress] = useState<UserCourseProgress[]>(() => {
    const foundationSeed: UserCourseProgress = {
      courseId: 'c-004',
      isCompleted: true,
      completedLessonIds: ['l-5-1', 'l-5-2'],
      currentLessonId: 'l-5-2',
      enrolledAt: new Date(Date.now() - 86400000 * 24).toISOString()
    };
    try {
      const saved = localStorage.getItem('visionbound_course_progress_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasFoundation = parsed.some((p: UserCourseProgress) => p.courseId === 'c-004');
          return hasFoundation ? parsed : [foundationSeed, ...parsed];
        }
      }
    } catch {
      // ignore storage errors
    }
    return [
      foundationSeed,
      {
        courseId: 'c-001',
        isCompleted: false,
        completedLessonIds: ['l-1-1', 'l-1-2', 'l-1-3', 'l-2-1', 'l-2-2'],
        currentLessonId: 'l-2-2-a',
        enrolledAt: new Date(Date.now() - 86400000 * 20).toISOString()
      },
      {
        courseId: 'c-002',
        isCompleted: true,
        completedLessonIds: ['l-3-1', 'l-3-2'],
        currentLessonId: 'l-3-2',
        enrolledAt: new Date(Date.now() - 86400000 * 16).toISOString()
      },
      {
        courseId: 'c-003',
        isCompleted: false,
        completedLessonIds: ['l-4-1'],
        currentLessonId: 'l-4-2',
        enrolledAt: new Date(Date.now() - 86400000 * 12).toISOString()
      }
    ];
  });
  const [coachingSlots, setCoachingSlots] = useState<CoachingSlot[]>([
    { id: '1', date: new Date().toISOString().split('T')[0], time: '09:00 AM', status: 'open' },
    { id: '2', date: new Date().toISOString().split('T')[0], time: '10:00 AM', status: 'booked', bookedBy: 'Sarah Jenkins', bookedByCompany: 'Merusaka' },
    { id: '3', date: new Date().toISOString().split('T')[0], time: '02:00 PM', status: 'open' },
  ]);
  const [serviceAssessmentDone, setServiceAssessmentDone] = usePersistentState('visionbound_service_assessment_done', false);
  const [leadershipAssessmentDone, setLeadershipAssessmentDone] = usePersistentState('visionbound_leadership_assessment_done', false);
  const [avatarImage, setAvatarImage] = useState<string | null>(localStorage.getItem('visionbound_avatar'));
  const [focusArea, setFocusArea] = useState<string | null>(localStorage.getItem('visionbound_focus_area'));
  const [feedPosts, setFeedPosts] = useState<FeedPostData[]>(INITIAL_POSTS);

  const updateStreak = useCallback((newState: StreakState) => {
    setStreakState(newState);
  }, []);

  const addXP = useCallback((amount: number) => {
    setUserXP(prev => prev + amount);
  }, []);

  const updateCourseProgress = useCallback((courseId: string, lessonId: string) => {
    setCourseProgress(prev => {
      const existingProgress = prev.find(p => p.courseId === courseId);
      let next: UserCourseProgress[];
      if (existingProgress) {
        if (existingProgress.completedLessonIds.includes(lessonId)) return prev;
        next = prev.map(p => 
          p.courseId === courseId 
          ? { 
              ...p, 
              completedLessonIds: [...p.completedLessonIds, lessonId],
              currentLessonId: lessonId 
            } 
          : p
        );
      } else {
        next = [...prev, {
          courseId,
          isCompleted: false,
          completedLessonIds: [lessonId],
          currentLessonId: lessonId,
          enrolledAt: new Date().toISOString()
        }];
      }
      try {
        localStorage.setItem('visionbound_course_progress_v2', JSON.stringify(next));
      } catch {
        // ignore quota issues
      }
      return next;
    });
  }, []);

  const bookSlot = useCallback((slotId: string, userName: string, companyName: string) => {
    setCoachingSlots(prev => prev.map(slot => 
      slot.id === slotId 
      ? { ...slot, status: 'booked' as const, bookedBy: userName, bookedByCompany: companyName } 
      : slot
    ));
  }, []);

  const value = useMemo(() => ({
    streakState,
    userXP,
    courseProgress,
    coachingSlots,
    serviceAssessmentDone,
    leadershipAssessmentDone,
    avatarImage,
    focusArea,
    feedPosts,
    updateStreak,
    addXP,
    updateCourseProgress,
    bookSlot,
    setCoachingSlots,
    setServiceAssessmentDone,
    setLeadershipAssessmentDone,
    setAvatarImage,
    setFocusArea,
    setFeedPosts
  }), [streakState, userXP, courseProgress, coachingSlots, serviceAssessmentDone, leadershipAssessmentDone, avatarImage, focusArea, feedPosts, updateStreak, addXP, updateCourseProgress, bookSlot]);

  return (
    <UserActivityContext.Provider value={value}>
      {children}
    </UserActivityContext.Provider>
  );
};

export const useUserActivity = () => {
  const context = useContext(UserActivityContext);
  if (context === undefined) {
    throw new Error('useUserActivity must be used within a UserActivityProvider');
  }
  return context;
};
