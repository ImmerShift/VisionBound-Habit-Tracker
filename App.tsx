
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DailyFocusView from './DailyFocusView';
import TribeFeedView from './TribeFeedView';
import ProfileView from './ProfileView';
import ManagerDashboard from './components/ManagerDashboard';
import RewardsShopView from './components/RewardsShopView';
import VisionBoundStoreView from './components/VisionBoundStoreView';
import AuthView from './components/AuthView';
import AppLayout from './components/AppLayout';
import StreakCelebration from './components/StreakCelebration';
import CardLibraryView from './components/CardLibraryView';
import { AssessmentHistoryEntry, ShopConfig, Reward, StreakState, CardData, AppMode, ActiveHabit, JournalLog, FeedPostData } from './types';
import { calculateStreakUpdate, getMilestoneMessage } from './helpers/StreakLogic';

// Initial Mock Logs (moved from ManagerDashboard)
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

// Initial Mock Posts (Lifted from TribeFeedView for persistence)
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
    commentsList: [
        {
            id: 201,
            user: 'Maria Gonzalez',
            role: 'F&B Manager',
            avatar: 'MG',
            text: 'This is exactly what we discussed in the morning briefing. Great execution!',
            timestamp: '1 hr ago',
            likes: 4,
            replies: [ 
              {
                id: 301,
                user: 'Sarah Jenkins',
                role: 'Front Desk',
                avatar: 'SJ',
                text: 'Thanks Maria! The guest was really surprised.',
                timestamp: '45 mins ago',
                likes: 1
              }
            ]
        }
    ]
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

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const [currentTab, setCurrentTab] = useState('focus');
  const [appMode, setAppMode] = useState<AppMode>('service'); // 'service' or 'leadership'
  
  // --- PERSISTENT HABIT STATE (Split by Mode) ---
  const [serviceHabits, setServiceHabits] = useState<ActiveHabit[]>([]);
  const [serviceAssessmentDone, setServiceAssessmentDone] = useState(false);
  const [leadershipHabits, setLeadershipHabits] = useState<ActiveHabit[]>([]);
  const [leadershipAssessmentDone, setLeadershipAssessmentDone] = useState(false);

  // --- USER DATA PERSISTENCE ---
  const [avatarImage, setAvatarImage] = useState<string | null>(null);

  // --- GLOBAL JOURNAL DATA ---
  const [journalLogs, setJournalLogs] = useState<JournalLog[]>(INITIAL_LOGS);

  // --- GLOBAL FEED DATA ---
  const [feedPosts, setFeedPosts] = useState<FeedPostData[]>(INITIAL_POSTS);

  // --- JOURNAL INTENT STATE (AI Handoff) ---
  const [journalIntent, setJournalIntent] = useState<{
    card: CardData;
    situation: string;
    script: string;
  } | null>(null);

  // --- STREAK STATE ---
  const [streakState, setStreakState] = useState<StreakState>({
    current: 0,
    longest: 0,
    lastLogDate: null,
    milestonesHit: []
  });
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationStreak, setCelebrationStreak] = useState(0);

  // --- SHARE DATA (For passing to TribeFeed) ---
  const [sharedMilestone, setSharedMilestone] = useState<{milestoneTitle: string, description: string, icon: string} | null>(null);
  const [sharedPostFromManager, setSharedPostFromManager] = useState<FeedPostData | null>(null);

  // --- FOCUS AREA (Optional - from legacy or future settings) ---
  const [focusArea, setFocusArea] = useState<string | null>(null);

  // --- REWARDS SHOP STATE ---
  const [userXP, setUserXP] = useState(2450);
  const [shopConfig, setShopConfig] = useState<ShopConfig>({
    isActive: true,
    companyName: 'Merusaka',
    adminEmails: ['hr.manager@merusaka.com']
  });
  const [rewardsInventory, setRewardsInventory] = useState<Reward[]>([
    { id: 1, title: 'Free Coffee', cost: 500, type: 'real', icon: 'coffee' },
    { id: 2, title: 'Golden Theme', cost: 1000, type: 'digital', icon: 'crown' },
    { id: 3, title: 'VIP Parking Spot', cost: 5000, type: 'real', icon: 'car' },
    { id: 4, title: 'Extra Day Off', cost: 10000, type: 'real', icon: 'clock' }
  ]);

  // MOCK USER with Manager Role
  const user = {
      name: 'Enos Jonathan',
      role: 'manager' // Change to 'employee' to test employee view
  };

  // Check for existing session and history on mount
  useEffect(() => {
    const storedAuth = localStorage.getItem('visionbound_auth');
    if (storedAuth) {
      setIsAuthenticated(true);
    }
    
    // Load Avatar
    const storedAvatar = localStorage.getItem('visionbound_avatar');
    if (storedAvatar) setAvatarImage(storedAvatar);

    const storedFocusArea = localStorage.getItem('visionbound_focus_area');
    if (storedFocusArea) setFocusArea(storedFocusArea);
  }, []);

  const handleUpdateAvatar = (newAvatar: string) => {
      setAvatarImage(newAvatar);
      localStorage.setItem('visionbound_avatar', newAvatar);
  };

  const handleLogin = () => {
    localStorage.setItem('visionbound_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('visionbound_auth');
    setIsAuthenticated(false);
  };

  const handleRedeemReward = (amount: number) => {
    setUserXP(prev => Math.max(0, prev - amount));
  };

  const handleHabitLog = (logData?: any) => {
    // Clear intent if it existed
    setJournalIntent(null);

    // If we have actual log data from the modal, add it to our global logs
    if (logData) {
        const newLog: JournalLog = {
            id: Date.now().toString(),
            userName: user.name,
            userRole: user.role,
            userAvatar: 'EJ', // Initials or avatar image if we had it mapped
            cardId: logData.card.id,
            cardTitle: logData.card.title || logData.card.text,
            cardCategory: logData.card.category,
            entryText: logData.text,
            timestamp: new Date().toISOString(),
            status: 'pending',
            likes: 0,
            managerComments: []
        };
        setJournalLogs(prev => [newLog, ...prev]);
    }

    const { newState, milestoneReached, justIncremented } = calculateStreakUpdate(streakState);
    setStreakState(newState);

    if (justIncremented) {
      // Award XP for logging a habit
      setUserXP(prev => prev + 50);
    }

    if (milestoneReached) {
      setCelebrationStreak(milestoneReached);
      setShowCelebration(true);
      // Award bonus XP for milestone
      setUserXP(prev => prev + 200);
    }
  };

  const handleShareStreak = () => {
    const milestoneTitle = `${celebrationStreak}-Day Streak`;
    const description = getMilestoneMessage(celebrationStreak);
    
    setSharedMilestone({
      milestoneTitle,
      description,
      icon: 'fire'
    });
    
    setShowCelebration(false);
    setCurrentTab('tribe');
  };

  // --- MANAGER SHARE LOGIC ---
  const handleShareLogToFeed = (log: JournalLog) => {
      // Convert JournalLog to FeedPostData
      const newPost: FeedPostData = {
          id: Date.now(),
          type: 'habit',
          user: log.userName,
          role: log.userRole,
          avatar: log.userAvatar,
          cardId: log.cardId,
          cardColor: 'bg-[#192f61]', // Default color, ideally passed from log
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

  // --- AI HANDOFF HANDLER ---
  const handleApplyPrinciple = (card: CardData, situation: string, script: string) => {
      setJournalIntent({ card, situation, script });
      setCurrentTab('focus');
  };

  const handleModeToggle = () => {
      setAppMode(prev => prev === 'service' ? 'leadership' : 'service');
  };

  // Helper to get current mode's state props
  const getCurrentModeProps = () => {
      if (appMode === 'service') {
          return {
              activeHabits: serviceHabits,
              onUpdateHabits: setServiceHabits,
              hasCompletedAssessment: serviceAssessmentDone,
              onUpdateAssessmentStatus: setServiceAssessmentDone
          };
      } else {
          return {
              activeHabits: leadershipHabits,
              onUpdateHabits: setLeadershipHabits,
              hasCompletedAssessment: leadershipAssessmentDone,
              onUpdateAssessmentStatus: setLeadershipAssessmentDone
          };
      }
  };

  const getHeaderTitle = () => {
    switch (currentTab) {
      case 'manager': return 'Command Center';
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
    switch (currentTab) {
      case 'manager': return (
        <ManagerDashboard 
            rewardsInventory={rewardsInventory}
            onUpdateInventory={setRewardsInventory}
            shopConfig={shopConfig}
            onUpdateShopConfig={setShopConfig}
            logs={journalLogs}
            onUpdateLogs={setJournalLogs}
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
      case 'store': return (
        <VisionBoundStoreView />
      );
      case 'focus': 
        const modeProps = getCurrentModeProps();
        return (
          <DailyFocusView 
            appMode={appMode}
            onLogSuccess={handleHabitLog}
            journalIntent={journalIntent}
            focusArea={focusArea}
            // Pass the correct persistent state based on current mode
            activeHabits={modeProps.activeHabits}
            onUpdateHabits={modeProps.onUpdateHabits}
            hasCompletedAssessment={modeProps.hasCompletedAssessment}
            onUpdateAssessmentStatus={modeProps.onUpdateAssessmentStatus}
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
        />
      );
      default: 
        const defaultProps = getCurrentModeProps();
        return (
            <DailyFocusView 
                appMode={appMode} 
                activeHabits={defaultProps.activeHabits} 
                onUpdateHabits={defaultProps.onUpdateHabits} 
                hasCompletedAssessment={defaultProps.hasCompletedAssessment} 
                onUpdateAssessmentStatus={defaultProps.onUpdateAssessmentStatus} 
            />
        );
    }
  };

  return (
    <AnimatePresence mode="wait">
        {!isAuthenticated ? (
            <motion.div 
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-screen"
            >
            <AuthView onLogin={handleLogin} />
            </motion.div>
        ) : (
            <motion.div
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
            </motion.div>
        )}
    </AnimatePresence>
  );
};

export default App;
