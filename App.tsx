
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DailyFocusView from './DailyFocusView';
import TribeFeedView from './TribeFeedView';
import ProfileView from './ProfileView';
import ManagerDashboard from './components/ManagerDashboard';
import RewardsShopView from './components/RewardsShopView';
import VisionBoundStoreView from './components/VisionBoundStoreView';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import AuthView from './components/AuthView';
import AppLayout from './components/AppLayout';
import StreakCelebration from './components/StreakCelebration';
import CardLibraryView from './components/CardLibraryView';
import AcademyView from './components/AcademyView'; 
import InstructorDashboardView from './components/InstructorDashboardView';
import NotificationsView from './components/NotificationsView';
import { ShopConfig, Reward, StreakState, CardData, AppMode, JournalLog, FeedPostData, UserCourseProgress, CoachingSlot, StoreItem, GamificationConfig, FeedbackTicket, AppNotification, Announcement, AnnouncementReadReceipt } from './types';
import { calculateStreakUpdate, getMilestoneMessage } from './helpers/StreakLogic';
import { checkStreakRisk, checkInactivity, generateSocialAlert } from './services/NotificationLogic';
import { HabitProvider, useHabitContext } from './contexts/HabitContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { UserActivityProvider, useUserActivity } from './contexts/UserActivityContext';
import { StoreProvider, useStore } from './contexts/StoreContext';
import { NotificationProvider, useNotifications } from './contexts/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import { UNIVERSAL_CARDS as INITIAL_CARDS } from './data/cards';
import { COURSES } from './data/lmsContent'; 

const MotionDiv = motion.div as any;

// Initial Mock Logs
const INITIAL_LOGS: JournalLog[] = [
    {
        id: '101',
        userName: 'Sarah Jenkins',
        userRole: 'Front Desk',
        userAvatar: 'SJ',
        cardId: '04',
        cardTitle: 'Use the person\'s name twice',
        cardCategory: 'Foundation',
        entryText: 'I made a point to welcome Mr. Henderson back by name when he walked in. He seemed really pleased that I remembered him from last month.',
        timestamp: new Date().toISOString(),
        status: 'pending',
        likes: 0,
        managerComments: []
    },
    {
        id: '102',
        userName: 'David Chen',
        userRole: 'Housekeeping',
        userAvatar: 'DC',
        cardId: '13',
        cardTitle: 'Pick up trash or clean up',
        cardCategory: 'Interaction',
        entryText: 'Noticed some debris near the pool elevator. Even though I was off shift, I grabbed a bag and cleared it immediately.',
        timestamp: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        status: 'reviewed',
        likes: 2,
        managerComments: ['Great initiative David!']
    },
    {
        id: '103',
        userName: 'Maria Gonzalez',
        userRole: 'F&B Manager',
        userAvatar: 'MG',
        cardId: 'L-05',
        cardTitle: 'Listen to Understand',
        cardCategory: 'Engage the Team',
        entryText: 'One of my servers was upset about the schedule. Instead of explaining policy immediately, I just sat and listened for 5 minutes. It diffused the tension.',
        timestamp: '2023-10-24T14:00:00.000Z',
        status: 'reviewed',
        likes: 5,
        managerComments: []
    }
];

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

// Initial Store Items
const INITIAL_STORE_ITEMS: StoreItem[] = [
  { 
    id: 'prod_1', 
    name: 'VisionBound Hoodie', 
    description: 'Premium cotton blend hoodie with embroidered logo.', 
    price: 49.99, 
    imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80', 
    category: 'physical', 
    inStock: true 
  },
  { 
    id: 'prod_2', 
    name: 'Consultation Credit', 
    description: '1-hour strategy session with a VisionBound expert.', 
    price: 150.00, 
    imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80', 
    category: 'service', 
    inStock: true 
  }
];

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

// Initial Announcements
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

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { 
    streakState, 
    userXP, 
    updateStreak, 
    addXP, 
    avatarImage, 
    focusArea, 
    setAvatarImage, 
    setFocusArea,
    feedPosts,
    setFeedPosts,
    courseProgress,
    updateCourseProgress
  } = useUserActivity();
  const { gameConfig } = useStore();
  const { triggerNotification, setFeedbackTickets } = useNotifications();
  const [appMode, setAppMode] = useState<AppMode>('service');
  
  // Use Context hooks
  const { addJournalLog } = useHabitContext();

  // Journal Intent State
  const [journalIntent, setJournalIntent] = useState<{
    card: CardData;
    situation: string;
    script: string;
  } | null>(null);

  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationStreak, setCelebrationStreak] = useState(0);

  // Share Data
  const [sharedMilestone, setSharedMilestone] = useState<{milestoneTitle: string, description: string, icon: string} | null>(null);
  const [sharedPostFromManager, setSharedPostFromManager] = useState<FeedPostData | null>(null);

  // Assignment Submissions State
  const [assignmentSubmissions, setAssignmentSubmissions] = useState<import('./types').AssignmentSubmission[]>([]);

  // Security Redirect: Protect Superadmin Route
  useEffect(() => {
    if (isAuthenticated && user) {
      if (location.pathname === '/admin' && user.role !== 'superadmin') {
        navigate('/', { replace: true });
      }
      if (location.pathname === '/manager' && user.role !== 'manager' && user.role !== 'superadmin') {
        navigate('/', { replace: true });
      }
    }
  }, [location.pathname, user, isAuthenticated, navigate]);

  const handleUpdateAvatar = (newAvatar: string) => {
      setAvatarImage(newAvatar);
      localStorage.setItem('visionbound_avatar', newAvatar);
  };

  // --- REPORT ISSUE HANDLER ---
  const handleReportIssue = (targetId: string | number, targetTitle: string, issueType: FeedbackTicket['issueType'], message: string) => {
      if (!user) return;
      const newTicket: FeedbackTicket = {
          id: Date.now().toString(),
          userId: user.name, // In real app, this would be an ID
          userEmail: user.email,
          targetId,
          targetTitle,
          issueType,
          message,
          status: 'open',
          createdAt: new Date().toISOString()
      };
      
      setFeedbackTickets(prev => [newTicket, ...prev]);
      alert('Thank you! Your feedback has been sent to the content team.');
  };

  const handleSimulateSocialInteraction = () => {
      setTimeout(() => {
          const notification = generateSocialAlert('Kevin Miller', 'like');
          triggerNotification(notification);
      }, 5000); // 5 second delay for realism
  };

  const handleHabitLog = (logData?: any) => {
    if (!user) return;
    setJournalIntent(null);

    // Apply Economy Logic: Add points for simply logging a habit
    addXP(gameConfig.pointsPerHabit);

    if (logData) {
        const newLog: JournalLog = {
            id: Date.now().toString(),
            userName: user.name,
            userRole: user.role,
            userAvatar: avatarImage || 'EJ',
            cardId: logData.card.id,
            cardTitle: logData.card.title || logData.card.text,
            cardCategory: logData.card.category,
            entryText: logData.text,
            timestamp: new Date().toISOString(),
            status: 'pending',
            likes: 0,
            managerComments: []
        };
        addJournalLog(newLog); // Use Context function
    }

    const { newState, milestoneReached, justIncremented } = calculateStreakUpdate(streakState);
    updateStreak(newState);

    // Apply Economy Logic: Add bonus points for streak increment
    if (justIncremented) {
        addXP(gameConfig.pointsPerStreakBonus);
    }

    if (milestoneReached) {
      setCelebrationStreak(milestoneReached);
      setShowCelebration(true);
      // Milestone bonus logic could also be dynamic if needed, staying static for now (200)
      addXP(200);
    }
  };

  const handleShareStreak = () => {
    const milestoneTitle = `${celebrationStreak}-Day Streak`;
    const description = getMilestoneMessage(celebrationStreak);
    setSharedMilestone({ milestoneTitle, description, icon: 'fire' });
    setShowCelebration(false);
    navigate('/tribe');
  };

  const handleShareLogToFeed = (log: JournalLog) => {
      const newPost: FeedPostData = {
          id: Date.now(),
          type: 'habit',
          user: log.userName,
          role: log.userRole,
          avatar: log.userAvatar,
          cardId: log.cardId,
          cardColor: 'bg-[#192f61]',
          actionText: log.entryText,
          likes: 0,
          comments: 0,
          timestamp: 'Just now',
          likedByMe: false,
          commentsList: []
      };
      setSharedPostFromManager(newPost);
      navigate('/tribe');
  };

  const handleApplyPrinciple = (card: CardData, situation: string, script: string) => {
      setJournalIntent({ card, situation, script });
      navigate('/');
  };

  const handleModeToggle = () => {
      setAppMode(prev => prev === 'service' ? 'leadership' : 'service');
  };

  const getHeaderTitle = () => {
    switch (location.pathname) {
      case '/manager': return 'Command Center';
      case '/admin': return 'System Admin';
      case '/rewards': return 'Employee Rewards';
      case '/store': return 'VisionBound Store';
      case '/': return appMode === 'leadership' ? 'Leadership Focus' : 'Daily Focus';
      case '/tribe': return 'Tribe Feed';
      case '/academy': return 'Academy'; 
      case '/instructor': return 'Course Builder';
      case '/profile': return 'My Profile';
      case '/library': return 'Card Library';
      case '/notifications': return 'Notifications';
      default: return 'VisionBound';
    }
  };

  return (
    <AnimatePresence mode="wait">
        {!isAuthenticated ? (
            <MotionDiv 
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-screen"
            >
            <AuthView />
            </MotionDiv>
        ) : user && (
            <MotionDiv
                key="app"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full"
            >
                <AppLayout 
                    getHeaderTitle={getHeaderTitle}
                    onApplyPrinciple={handleApplyPrinciple}
                    appMode={appMode}
                    onModeToggle={handleModeToggle}
                >
                <Routes>
                    <Route path="/" element={
                        <ProtectedRoute>
                            <DailyFocusView 
                                appMode={appMode}
                                onLogSuccess={handleHabitLog}
                                journalIntent={journalIntent}
                                focusArea={focusArea}
                            />
                        </ProtectedRoute>
                    } />
                    <Route path="/tribe" element={
                        <ProtectedRoute>
                            <TribeFeedView 
                                initialShare={sharedMilestone}
                                managerSharedPost={sharedPostFromManager}
                                onClearSharedPost={() => setSharedPostFromManager(null)}
                                onSimulateInteraction={handleSimulateSocialInteraction}
                            />
                        </ProtectedRoute>
                    } />
                    <Route path="/library" element={
                        <ProtectedRoute>
                            <CardLibraryView 
                                appMode={appMode}
                            />
                        </ProtectedRoute>
                    } />
                    <Route path="/academy" element={
                        <ProtectedRoute>
                            <AcademyView 
                                courses={COURSES}
                                progress={courseProgress}
                                onLessonComplete={updateCourseProgress}
                                onNavigateToHabit={(cardId) => navigate('/library')}
                                onNotify={triggerNotification}
                                assignmentSubmissions={assignmentSubmissions}
                                onAssignmentSubmit={(submission) => setAssignmentSubmissions(prev => [...prev, submission])}
                            />
                        </ProtectedRoute>
                    } />
                    <Route path="/store" element={
                        <ProtectedRoute>
                            <VisionBoundStoreView />
                        </ProtectedRoute>
                    } />
                    <Route path="/rewards" element={
                        <ProtectedRoute>
                            <RewardsShopView />
                        </ProtectedRoute>
                    } />
                    <Route path="/profile" element={
                        <ProtectedRoute>
                            <ProfileView />
                        </ProtectedRoute>
                    } />
                    <Route path="/notifications" element={
                        <ProtectedRoute>
                            <NotificationsView 
                                onNavigate={(path) => navigate(path === 'focus' ? '/' : `/${path}`)}
                            />
                        </ProtectedRoute>
                    } />
                    <Route path="/manager" element={
                        <ProtectedRoute>
                            {user?.role === 'manager' || user?.role === 'superadmin' ? (
                                <ManagerDashboard 
                                    onShareLog={handleShareLogToFeed}
                                />
                            ) : <Navigate to="/" replace />}
                        </ProtectedRoute>
                    } />
                    <Route path="/admin" element={
                        <ProtectedRoute>
                            {user?.role === 'superadmin' ? (
                                <SuperAdminDashboard 
                                    onReportIssue={handleReportIssue}
                                />
                            ) : <Navigate to="/" replace />}
                        </ProtectedRoute>
                    } />
                    <Route path="/instructor" element={
                        <ProtectedRoute>
                            {user?.role === 'manager' || user?.role === 'superadmin' ? (
                                <InstructorDashboardView 
                                    initialCourses={COURSES} 
                                    submissions={assignmentSubmissions}
                                    onUpdateSubmission={(updatedSub) => setAssignmentSubmissions(prev => prev.map(sub => sub.id === updatedSub.id ? updatedSub : sub))}
                                />
                            ) : <Navigate to="/" replace />}
                        </ProtectedRoute>
                    } />
                </Routes>
                </AppLayout>

                <StreakCelebration 
                  isOpen={showCelebration}
                  streakDays={celebrationStreak}
                  onClose={() => setShowCelebration(false)}
                  onShare={handleShareStreak}
                />
            </MotionDiv>
        )}
    </AnimatePresence>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <UserActivityProvider>
          <StoreProvider>
            <NotificationProvider>
              <HabitProvider initialLogs={INITIAL_LOGS}>
                <AppContent />
              </HabitProvider>
            </NotificationProvider>
          </StoreProvider>
        </UserActivityProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
