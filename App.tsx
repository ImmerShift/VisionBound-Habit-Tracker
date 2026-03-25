
import React, { useState, useEffect } from 'react';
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
import NotificationsView from './components/NotificationsView';
import { ShopConfig, Reward, StreakState, CardData, AppMode, JournalLog, FeedPostData, UserCourseProgress, CoachingSlot, StoreItem, GamificationConfig, FeedbackTicket, AppNotification, Announcement, AnnouncementReadReceipt } from './types';
import { calculateStreakUpdate, getMilestoneMessage } from './helpers/StreakLogic';
import { checkStreakRisk, checkInactivity, generateSocialAlert } from './services/NotificationLogic';
import { HabitProvider, useHabitContext } from './contexts/HabitContext';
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

const AppContent: React.FC<{ 
    gameConfig: GamificationConfig, 
    onUpdateGameConfig: (config: GamificationConfig) => void 
}> = ({ gameConfig, onUpdateGameConfig }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentTab, setCurrentTab] = useState('focus');
  const [appMode, setAppMode] = useState<AppMode>('service');
  
  // Use Context hooks
  const { journalLogs, addJournalLog, serviceHabits, leadershipHabits } = useHabitContext();

  // Lifted State for CMS
  const [cards, setCards] = useState<CardData[]>(INITIAL_CARDS);
  const [rewardsInventory, setRewardsInventory] = useState<Reward[]>([
    { id: 1, title: 'Free Coffee', cost: 500, type: 'real', icon: 'coffee' },
    { id: 2, title: 'Golden Theme', cost: 1000, type: 'digital', icon: 'crown' },
    { id: 3, title: 'VIP Parking Spot', cost: 5000, type: 'real', icon: 'car' },
    { id: 4, title: 'Extra Day Off', cost: 10000, type: 'real', icon: 'clock' }
  ]);

  // STORE INVENTORY STATE
  const [storeItems, setStoreItems] = useState<StoreItem[]>(INITIAL_STORE_ITEMS);

  // LMS State
  const [courseProgress, setCourseProgress] = useState<UserCourseProgress[]>([]);

  // BOOKING ENGINE STATE
  const [coachingSlots, setCoachingSlots] = useState<CoachingSlot[]>([
      { id: '1', date: new Date().toISOString().split('T')[0], time: '09:00 AM', status: 'open' },
      { id: '2', date: new Date().toISOString().split('T')[0], time: '10:00 AM', status: 'booked', bookedBy: 'Sarah Jenkins', bookedByCompany: 'Merusaka' },
      { id: '3', date: new Date().toISOString().split('T')[0], time: '02:00 PM', status: 'open' },
  ]);

  // FEEDBACK TICKETS STATE
  const [feedbackTickets, setFeedbackTickets] = useState<FeedbackTicket[]>([]);

  // NOTIFICATIONS STATE
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  // ANNOUNCEMENTS STATE
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);

  // Local State for specific views (Assessment, User settings)
  const [serviceAssessmentDone, setServiceAssessmentDone] = useState(false);
  const [leadershipAssessmentDone, setLeadershipAssessmentDone] = useState(false);
  const [avatarImage, setAvatarImage] = useState<string | null>(null);
  const [feedPosts, setFeedPosts] = useState<FeedPostData[]>(INITIAL_POSTS);
  const [focusArea, setFocusArea] = useState<string | null>(null);

  // Journal Intent State
  const [journalIntent, setJournalIntent] = useState<{
    card: CardData;
    situation: string;
    script: string;
  } | null>(null);

  // Streak State
  const [streakState, setStreakState] = useState<StreakState>({
    current: 0,
    longest: 0,
    lastLogDate: null,
    milestonesHit: []
  });
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationStreak, setCelebrationStreak] = useState(0);

  // Share Data
  const [sharedMilestone, setSharedMilestone] = useState<{milestoneTitle: string, description: string, icon: string} | null>(null);
  const [sharedPostFromManager, setSharedPostFromManager] = useState<FeedPostData | null>(null);

  // Rewards Shop
  const [userXP, setUserXP] = useState(2450);
  const [shopConfig, setShopConfig] = useState<ShopConfig>({
    isActive: true,
    companyName: 'Merusaka',
    adminEmails: ['hr.manager@merusaka.com']
  });

  // DYNAMIC USER STATE
  const [user, setUser] = useState({ 
      id: 'usr-123',
      name: 'Enos Jonathan', 
      role: 'manager', 
      email: 'enos@merusaka.com',
      companyId: 1 // Merusaka Mock ID
  });

  // --- THE WATCHTOWER: AUTO-GENERATED NOTIFICATIONS ---
  useEffect(() => {
    if (isAuthenticated && user.role !== 'guest') {
       // 1. Check Streak Risk
       const streakRisk = checkStreakRisk(streakState.lastLogDate);
       if (streakRisk) {
           setNotifications(prev => {
               // De-dupe: Check if this risk alert (by ID which includes date) already exists
               const exists = prev.some(n => n.id === streakRisk.id);
               if (!exists) return [streakRisk, ...prev];
               return prev;
           });
       }

       // 2. Check Inactivity (Using lastLogDate as proxy for now)
       const inactivityAlert = checkInactivity(streakState.lastLogDate);
       if (inactivityAlert) {
           setNotifications(prev => {
               const exists = prev.some(n => n.id === inactivityAlert.id);
               if (!exists) return [inactivityAlert, ...prev];
               return prev;
           });
       }
    }
  }, [streakState.lastLogDate, isAuthenticated, user.role]);

  useEffect(() => {
    const storedAuth = localStorage.getItem('visionbound_auth');
    const storedRole = localStorage.getItem('visionbound_role');
    const storedEmail = localStorage.getItem('visionbound_email');
    const storedAvatar = localStorage.getItem('visionbound_avatar');
    const storedFocusArea = localStorage.getItem('visionbound_focus_area');

    if (storedAuth) setIsAuthenticated(true);
    if (storedRole) setUser(prev => ({ ...prev, role: storedRole }));
    if (storedEmail) setUser(prev => ({ ...prev, email: storedEmail }));
    if (storedAvatar) setAvatarImage(storedAvatar);
    if (storedFocusArea) setFocusArea(storedFocusArea);
  }, []);

  // Security Redirect: Protect Superadmin Route
  useEffect(() => {
    if (currentTab === 'superadmin' && user.role !== 'superadmin') {
      setCurrentTab('focus');
    }
  }, [currentTab, user.role]);

  const handleUpdateAvatar = (newAvatar: string) => {
      setAvatarImage(newAvatar);
      localStorage.setItem('visionbound_avatar', newAvatar);
  };

  const handleLogin = (name: string, role: string, email?: string) => {
    localStorage.setItem('visionbound_auth', 'true');
    localStorage.setItem('visionbound_role', role);
    if (email) localStorage.setItem('visionbound_email', email);
    
    setUser({ 
      id: `usr-${Date.now()}`, 
      name, 
      role, 
      email: email || 'user@visionbound.com', 
      companyId: role === 'superadmin' ? 0 : 1 
    });
    setIsAuthenticated(true);
    
    // Auto-route based on role
    if (role === 'superadmin') {
        setCurrentTab('superadmin');
    } else {
        setCurrentTab('focus');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('visionbound_auth');
    localStorage.removeItem('visionbound_role');
    localStorage.removeItem('visionbound_email');
    setIsAuthenticated(false);
    setUser({ id: '', name: 'User', role: 'guest', email: '', companyId: 0 }); // Reset
  };

  const handleRedeemReward = (amount: number) => {
    setUserXP(prev => Math.max(0, prev - amount));
  };

  // --- REPORT ISSUE HANDLER ---
  const handleReportIssue = (targetId: string | number, targetTitle: string, issueType: FeedbackTicket['issueType'], message: string) => {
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

  // --- RESOLVE TICKET HANDLER ---
  const handleResolveTicket = (ticketId: string) => {
      setFeedbackTickets(prev => prev.map(t => 
          t.id === ticketId ? { ...t, status: 'resolved' } : t
      ));
  };

  // --- NOTIFICATION HANDLERS ---
  const markNotificationRead = (id: string) => {
      setNotifications(prev => prev.map(n => 
          n.id === id ? { ...n, isRead: true } : n
      ));
  };

  const markAllNotificationsRead = () => {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleTriggerNotification = (notification: AppNotification) => {
      setNotifications(prev => [notification, ...prev]);
  };

  const handleSimulateSocialInteraction = () => {
      setTimeout(() => {
          const notification = generateSocialAlert('Kevin Miller', 'like');
          handleTriggerNotification(notification);
      }, 5000); // 5 second delay for realism
  };

  // --- ANNOUNCEMENT HANDLER ---
  const handleBroadcastAnnouncement = (announcement: Announcement) => {
      setAnnouncements(prev => [announcement, ...prev]);
  };

  const handleMarkAnnouncementRead = (id: string) => {
      setAnnouncements(prev => prev.map(announcement => {
          if (announcement.id === id) {
              // Avoid duplicate receipts
              if (announcement.readReceipts.some(r => r.userId === user.id)) {
                  return announcement;
              }
              const receipt: AnnouncementReadReceipt = {
                  announcementId: id,
                  userId: user.id,
                  userName: user.name,
                  userDepartment: 'Management', // Mock
                  readAt: new Date().toISOString()
              };
              return { ...announcement, readReceipts: [...announcement.readReceipts, receipt] };
          }
          return announcement;
      }));
  };

  // --- FILTER ANNOUNCEMENTS FOR CURRENT USER ---
  const activeAnnouncements = announcements.filter(a => {
      const isPlatform = a.level === 'platform';
      const isCompany = a.level === 'company' && a.companyId === user.companyId;
      const isExpired = new Date(a.expiresAt) < new Date();
      // Only show if user hasn't seen it yet
      const hasRead = a.readReceipts.some(r => r.userId === user.id);
      
      return (isPlatform || isCompany) && !isExpired && !hasRead;
  });

  const handleHabitLog = (logData?: any) => {
    setJournalIntent(null);

    // Apply Economy Logic: Add points for simply logging a habit
    setUserXP(prev => prev + gameConfig.pointsPerHabit);

    if (logData) {
        const newLog: JournalLog = {
            id: Date.now().toString(),
            userName: user.name,
            userRole: user.role,
            userAvatar: 'EJ',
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
    setStreakState(newState);

    // Apply Economy Logic: Add bonus points for streak increment
    if (justIncremented) {
        setUserXP(prev => prev + gameConfig.pointsPerStreakBonus);
    }

    if (milestoneReached) {
      setCelebrationStreak(milestoneReached);
      setShowCelebration(true);
      // Milestone bonus logic could also be dynamic if needed, staying static for now (200)
      setUserXP(prev => prev + 200);
    }
  };

  const handleShareStreak = () => {
    const milestoneTitle = `${celebrationStreak}-Day Streak`;
    const description = getMilestoneMessage(celebrationStreak);
    setSharedMilestone({ milestoneTitle, description, icon: 'fire' });
    setShowCelebration(false);
    setCurrentTab('tribe');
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
      setCurrentTab('tribe');
  };

  const handleApplyPrinciple = (card: CardData, situation: string, script: string) => {
      setJournalIntent({ card, situation, script });
      setCurrentTab('focus');
  };

  const handleModeToggle = () => {
      setAppMode(prev => prev === 'service' ? 'leadership' : 'service');
  };

  // --- LMS HANDLER ---
  const handleLessonComplete = (courseId: string, lessonId: string) => {
      setCourseProgress(prev => {
          const existingProgress = prev.find(p => p.courseId === courseId);
          if (existingProgress) {
              if (existingProgress.completedLessonIds.includes(lessonId)) return prev;
              
              return prev.map(p => 
                  p.courseId === courseId 
                  ? { 
                      ...p, 
                      completedLessonIds: [...p.completedLessonIds, lessonId],
                      currentLessonId: lessonId 
                    } 
                  : p
              );
          } else {
              return [...prev, {
                  courseId,
                  isCompleted: false,
                  completedLessonIds: [lessonId],
                  currentLessonId: lessonId
              }];
          }
      });
  };

  // --- BOOKING HANDLER ---
  const handleBookSlot = (slotId: string) => {
      setCoachingSlots(prev => prev.map(slot => 
          slot.id === slotId 
          ? { ...slot, status: 'booked' as const, bookedBy: user.name, bookedByCompany: shopConfig.companyName } 
          : slot
      ));
  };

  const getHeaderTitle = () => {
    switch (currentTab) {
      case 'manager': return 'Command Center';
      case 'superadmin': return 'System Admin';
      case 'rewards': return 'Employee Rewards';
      case 'store': return 'VisionBound Store';
      case 'focus': return appMode === 'leadership' ? 'Leadership Focus' : 'Daily Focus';
      case 'tribe': return 'Tribe Feed';
      case 'academy': return 'Academy'; 
      case 'profile': return 'My Profile';
      case 'deck': return 'Card Library';
      case 'notifications': return 'Notifications';
      default: return 'VisionBound';
    }
  };

  // Calculate unread count
  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  const renderContent = () => {
    // Role-based protection check within render
    if (currentTab === 'superadmin' && user.role !== 'superadmin') {
        return null; // Will redirect via useEffect
    }

    switch (currentTab) {
      case 'superadmin': return (
        <SuperAdminDashboard 
            cards={cards}
            onUpdateCards={setCards}
            slots={coachingSlots}
            onUpdateSlots={setCoachingSlots}
            storeItems={storeItems}
            onUpdateStoreItems={setStoreItems}
            gameConfig={gameConfig} // Pass config
            onUpdateGameConfig={onUpdateGameConfig} // Pass setter
            tickets={feedbackTickets}
            onResolveTicket={handleResolveTicket}
            onBroadcast={handleBroadcastAnnouncement}
            announcements={announcements}
            onLogout={handleLogout}
        />
      );
      case 'manager': return (
        <ManagerDashboard 
            rewardsInventory={rewardsInventory}
            onUpdateInventory={setRewardsInventory}
            shopConfig={shopConfig}
            onUpdateShopConfig={setShopConfig}
            logs={journalLogs}
            onUpdateLogs={() => {}} 
            onShareLog={handleShareLogToFeed}
            slots={coachingSlots}
            onBookSlot={handleBookSlot}
            onBroadcast={handleBroadcastAnnouncement}
            currentUser={{ name: user.name, companyId: user.companyId }}
            announcements={announcements}
            onLogout={handleLogout}
        />
      );
      case 'rewards': return (
        <RewardsShopView 
          userRole={user.role}
          config={shopConfig}
          onUpdateConfig={setShopConfig}
          inventory={rewardsInventory}
          onUpdateInventory={setRewardsInventory}
          xp={userXP}
          onRedeem={handleRedeemReward}
        />
      );
      case 'store': return (
        <VisionBoundStoreView 
            items={storeItems} 
            gameConfig={gameConfig} // Pass config for inflation
        />
      );
      case 'academy': return (
        <AcademyView 
            courses={COURSES} 
            progress={courseProgress} 
            onLessonComplete={handleLessonComplete}
            onNavigateToHabit={(cardId) => {
                // Future: Add navigation logic to specific card in Deck View or Focus View
                // For now, simpler to just acknowledge the unlock
            }}
            onNotify={handleTriggerNotification}
        />
      );
      case 'focus': 
        return (
          <DailyFocusView 
            appMode={appMode}
            onLogSuccess={handleHabitLog}
            journalIntent={journalIntent}
            focusArea={focusArea}
            hasCompletedAssessment={appMode === 'service' ? serviceAssessmentDone : leadershipAssessmentDone}
            onUpdateAssessmentStatus={appMode === 'service' ? setServiceAssessmentDone : setLeadershipAssessmentDone}
          />
        );
      case 'tribe': return (
        <TribeFeedView 
          initialShare={sharedMilestone}
          managerSharedPost={sharedPostFromManager}
          currentUserAvatar={avatarImage}
          posts={feedPosts}
          onUpdatePosts={setFeedPosts}
          onClearSharedPost={() => setSharedPostFromManager(null)}
          onSimulateInteraction={handleSimulateSocialInteraction}
        />
      );
      case 'profile': return (
        <ProfileView 
            avatarImage={avatarImage}
            onUpdateAvatar={handleUpdateAvatar}
            journalLogs={journalLogs}
        />
      );
      case 'deck': return (
        <CardLibraryView 
            appMode={appMode}
            activeHabits={appMode === 'service' ? serviceHabits : leadershipHabits}
            cards={cards}
            onReportIssue={handleReportIssue}
        />
      );
      case 'notifications': return (
        <NotificationsView 
            notifications={notifications}
            onMarkRead={markNotificationRead}
            onMarkAllRead={markAllNotificationsRead}
            onNavigate={setCurrentTab}
        />
      );
      default: return null;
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
            <AuthView onLogin={handleLogin} />
            </MotionDiv>
        ) : (
            <MotionDiv
                key="app"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full"
            >
                <AppLayout 
                    currentTab={currentTab} 
                    onTabChange={setCurrentTab}
                    getHeaderTitle={getHeaderTitle}
                    onLogout={handleLogout}
                    shopConfig={shopConfig}
                    onApplyPrinciple={handleApplyPrinciple}
                    appMode={appMode}
                    onModeToggle={handleModeToggle}
                    avatarImage={avatarImage}
                    unreadNotificationsCount={unreadNotificationsCount}
                    announcements={activeAnnouncements}
                    onMarkAnnouncementRead={handleMarkAnnouncementRead}
                    userRole={user.role}
                    userName={user.name}
                >
                {renderContent()}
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
  // Global Economy Config State
  const [gameConfig, setGameConfig] = useState<GamificationConfig>({
    pointsPerHabit: 10,
    pointsPerStreakBonus: 50,
    pointsPerPerfectDay: 100,
    storeInflationRate: 1.0,
  });

  return (
    <HabitProvider initialLogs={INITIAL_LOGS} config={gameConfig}>
      <AppContent gameConfig={gameConfig} onUpdateGameConfig={setGameConfig} />
    </HabitProvider>
  );
};

export default App;
