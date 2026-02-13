
export enum CardCategory {
  Foundation = 'Foundation',
  Interaction = 'Interaction',
  Team = 'Team', // Mapped to Empathy/Culture in new schema if needed, or kept for backward compat
  Gratitude = 'Gratitude',
  Culture = 'Culture',
  SelfCare = 'Self-Care',
  Empathy = 'Empathy' // Added Empathy
}

export enum BucketType {
  NeedsWork = 'NEEDS_WORK',
  Neutral = 'NEUTRAL',
  Mastered = 'MASTERED'
}

export type AppMode = 'service' | 'leadership';

export interface CardData {
  id: number | string;
  category: string;
  color: string;
  
  // Universal Schema
  title: string;
  description: string;
  prompt: string;
  icon?: any; // Lucide Icon Component
  status?: 'active' | 'pool' | 'mastered'; // Added status field

  // Legacy/Backwards Compatibility (Optional)
  number?: string; 
  text?: string; 
  quote?: string;
  author?: string; 
}

export interface AssessmentState {
  needsWork: CardData[];
  neutral: CardData[];
  mastered: CardData[];
}

export interface AssessmentHistoryEntry {
  id: string;
  date: number;
  mode: AppMode;
  counts: {
    needsWork: number;
    neutral: number;
    mastered: number;
  };
}

export interface ActiveHabit extends CardData {
  streak: number; // 0-21 (Individual habit streak)
  todayLogged: boolean;
  lastLogged?: Date;
}

export type PostType = 'habit' | 'manual' | 'milestone';

export interface Comment {
  id: number;
  user: string;
  role: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
  replies?: Comment[];
}

export interface FeedPostData {
  id: number;
  type: PostType;
  user: string;
  role: string;
  avatar: string; // Initials
  
  // Content
  actionText: string;
  imageUrl?: string;
  
  // For Habit Logs
  cardId?: number | string;
  cardColor?: string;

  // For Milestones
  milestoneTitle?: string;
  milestoneIcon?: 'fire' | 'trophy' | 'star';
  
  // Social
  likes: number;
  comments: number; // Keep for display count
  commentsList?: Comment[]; // Actual data
  timestamp: string;
  likedByMe: boolean;
}

export interface TribeMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  isOnline: boolean;
  level: number;
}

export interface StreakState {
  current: number;
  longest: number;
  lastLogDate: string | null; // YYYY-MM-DD
  milestonesHit: number[];
}

export interface UserStats {
  name: string;
  role: string;
  company: string;
  email: string;
  visionScore: number;
  streak: StreakState; // Updated to complex object
  cardsMastered: number;
  cardsNeedsWork: number;
  cardsNeutral: number;
  masteredList: (number | string)[]; // IDs of mastered cards
  subscription: {
    plan: string;
    payer: string;
    status: 'active' | 'expired';
    renewalDate: string;
  };
}

export interface Reward {
  id: number;
  title: string;
  cost: number;
  type: 'real' | 'digital';
  icon: string;
  imageUrl?: string; // New: Support for real photos
}

export interface ShopConfig {
  isActive: boolean;
  companyName: string;
  adminEmails?: string[]; // Changed to array for multiple emails
}

export interface JournalLog {
  id: string;
  userName: string;
  userRole: string;
  userAvatar: string;
  cardId: string | number;
  cardTitle: string;
  cardCategory: string;
  entryText: string;
  timestamp: string; // ISO String or readable string
  status: 'reviewed' | 'pending';
  
  // New interactions
  likes?: number;
  isLiked?: boolean;
  managerComments?: string[]; // Simple array of comment strings for now
  isSharedToFeed?: boolean;
}
