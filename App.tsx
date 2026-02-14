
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
import { ShopConfig, Reward, StreakState, CardData, AppMode, JournalLog, FeedPostData } from './types';
import { calculateStreakUpdate, getMilestoneMessage } from './helpers/StreakLogic';
import { HabitProvider, useHabitContext } from './contexts/HabitContext';
import { UNIVERSAL_CARDS as INITIAL_CARDS } from './data/cards';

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

const AppContent: React.FC = () => {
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
  const [user, setUser] = useState({ name: 'Enos Jonathan', role: 'manager' });

  useEffect(() => {
    const storedAuth = localStorage.getItem('visionbound_auth');
    const storedRole = localStorage.getItem('visionbound_role');
    const storedAvatar = localStorage.getItem('visionbound_avatar');
    const storedFocusArea = localStorage.getItem('visionbound_focus_area');

    if (storedAuth) setIsAuthenticated(true);
    if (storedRole) setUser(prev => ({ ...prev, role: storedRole }));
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

  const handleLogin = (name: string, role: string) => {
    localStorage.setItem('visionbound_auth', 'true');
    localStorage.setItem('visionbound_role', role);
    setUser({ name, role });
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
    setIsAuthenticated(false);
    setUser({ name: 'User', role: 'guest' }); // Reset
  };

  const handleRedeemReward = (amount: number) => {
    setUserXP(prev => Math.max(0, prev - amount));
  };

  const handleHabitLog = (logData?: any) => {
    setJournalIntent(null);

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

    if (justIncremented) setUserXP(prev => prev + 50);

    if (milestoneReached) {
      setCelebrationStreak(milestoneReached);
      setShowCelebration(true);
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

  const getHeaderTitle = () => {
    switch (currentTab) {
      case 'manager': return 'Command Center';
      case 'superadmin': return 'System Admin';
      case 'rewards': return 'Employee Rewards';
      case 'store': return 'VisionBound Store';
      case 'focus': return appMode === 'leadership' ? 'Leadership Focus' : 'Daily Focus';
      case 'tribe': return 'Tribe Feed';
      case 'profile': return 'My Profile';
      case 'deck': return 'Card Library';
      default: return 'VisionBound';
    }
  };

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
      case 'store': return <VisionBoundStoreView />;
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
  return (
    <HabitProvider initialLogs={INITIAL_LOGS}>
      <AppContent />
    </HabitProvider>
  );
};

export default App;
