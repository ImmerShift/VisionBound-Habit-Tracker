
export interface StoreItem {
  id: string; // UUID format
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: 'physical' | 'digital' | 'service';
  inStock: boolean;
}

export interface GamificationConfig {
  pointsPerHabit: number;       // Default: 10
  pointsPerStreakBonus: number; // Default: 50
  pointsPerPerfectDay: number;  // Default: 100
  storeInflationRate: number;   // Default: 1.0 (Normal prices)
}

export type NotificationType = 'info' | 'success' | 'warning' | 'alert';

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string; // e.g. 'tribe' or 'academy'
  isRead: boolean;
  createdAt: string; // ISO Date
  icon?: string; // 'zap', 'heart', 'book'
}

export interface AnnouncementReadReceipt {
  announcementId: string;
  userId: string;
  userName: string;
  userDepartment: string;
  readAt: string; // ISO Date
}

export interface Announcement {
  id: string;
  level: 'platform' | 'company'; // 'platform' = from Superadmin, 'company' = from Manager
  companyId?: number; // Null if platform-level
  authorName: string;
  message: string;
  ctaLink?: string; // Optional link to a Course, Card, or External URL
  ctaLabel?: string; // e.g., 'Join Meeting' or 'View SOP'
  expiresAt: string; // ISO date to auto-hide the banner
  createdAt: string;
  readReceipts: AnnouncementReadReceipt[];
}

export interface FeedbackTicket {
  id: string;
  userId: string; // The user who reported it
  userEmail: string;
  targetId: string | number; // ID of the Card or Video
  targetTitle: string; // Title of the content
  issueType: 'broken_link' | 'typo' | 'disagreement' | 'suggestion';
  message: string;
  status: 'open' | 'resolved';
  createdAt: string; // ISO Date
}

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  department: string; // e.g., 'Front Office', 'F&B'
  role: 'manager' | 'employee';
  status: 'active' | 'pending'; // 'pending' means invite sent
  companyId: number; // Links to MOCK_CLIENTS
}

export interface CardData {
  id: string | number;
  number?: string;
  category: string;
  title: string;
  text?: string;
  prompt?: string;
  description?: string;
  quote: string;
  author: string;
  color: string;
  icon?: any;
  status?: string;
}

export enum BucketType {
  NeedsWork = 'needs_work',
  Neutral = 'neutral',
  Mastered = 'mastered'
}

export type AppMode = 'service' | 'leadership';

export interface ActiveHabit extends CardData {
  streak: number;
  todayLogged: boolean;
  lastLogDate?: string; // local YYYY-MM-DD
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
  timestamp: string;
  status: 'pending' | 'reviewed';
  syncStatus?: 'synced' | 'pending' | 'failed';
  likes?: number;
  isLiked?: boolean;
  managerComments?: string[];
  isSharedToFeed?: boolean;
}

export interface Comment {
  id: number;
  user: string;
  role?: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
  replies?: Comment[];
}

export interface FeedPostData {
  id: number;
  type: 'habit' | 'manual' | 'milestone';
  user: string;
  role: string;
  avatar: string;
  timestamp: string;
  actionText?: string;
  cardId?: string | number;
  cardColor?: string;
  imageUrl?: string;
  likes: number;
  likedByMe: boolean;
  comments: number;
  commentsList?: Comment[];
  milestoneTitle?: string;
  milestoneIcon?: string;
  syncStatus?: 'synced' | 'pending' | 'failed';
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
  lastLogDate: string | null;
  milestonesHit: number[];
}

export interface UserStats {
  name: string;
  role: string;
  company: string;
  email: string;
  visionScore: number;
  streak: StreakState;
  cardsMastered: number;
  cardsNeedsWork: number;
  cardsNeutral: number;
  masteredList: string[]; // Card IDs
  subscription: {
    plan: string;
    payer: string;
    status: string;
    renewalDate: string;
  };
}

export interface ShopConfig {
  isActive: boolean;
  companyName: string;
  adminEmails: string[];
}

export interface Reward {
  id: number;
  title: string;
  cost: number;
  type: 'real' | 'digital';
  icon: string;
  imageUrl?: string;
}

export interface CoachingSlot {
  id: string;
  date: string;
  time: string;
  status: 'open' | 'booked' | 'closed';
  bookedBy?: string;
  bookedByCompany?: string;
}

export type QuizQuestionType = 'single' | 'multiple' | 'true_false' | 'open';

export interface QuizQuestion {
  id: string | number;
  type?: QuizQuestionType; // defaults to 'single' for backwards compatibility
  text: string;
  options: string[];
  correctIndex?: number; // single choice
  correctIndices?: number[]; // multiple choice
  sampleAnswer?: string; // open-ended reference keywords/rubric
  explanation?: string;
}

export interface QuizConfig {
  passingScore: number; // e.g., 70
  timeLimitMinutes?: number; // optional countdown timer
  maxAttempts?: number; // optional attempt cap
}

export interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'quiz' | 'text' | 'assignment' | 'live';
  duration: string;
  videoUrl?: string;
  textContent?: string;
  assignmentPrompt?: string;
  allowFileUpload?: boolean;
  liveMeetingUrl?: string;
  liveDate?: string;
  associatedCardId?: string;
  quiz?: QuizQuestion[];
  quizConfig?: QuizConfig;
}

export interface CohortStudent {
  id: string;
  name: string;
  email: string;
  role: string;
  joinedAt: string;
  progressPercent: number;
}

export interface BatchAnnouncement {
  id: string;
  authorName: string;
  title: string;
  message: string;
  createdAt: string;
  pinned?: boolean;
}

export interface BatchDiscussion {
  id: string;
  authorName: string;
  authorRole: string;
  message: string;
  createdAt: string;
}

export interface BatchLiveSession {
  id: string;
  title: string;
  dateTime: string;
  duration: string;
  meetingUrl: string;
  instructorName: string;
}

export interface Cohort {
  id: string;
  courseId: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  instructorName?: string;
  instructorIds: string[];
  studentIds: string[];
  students?: CohortStudent[];
  announcements?: BatchAnnouncement[];
  discussions?: BatchDiscussion[];
  liveSessions?: BatchLiveSession[];
}

export interface MentorshipSession {
  id: string;
  instructorId: string;
  instructorName: string;
  instructorRole?: string;
  studentId?: string;
  studentName?: string;
  topic?: string;
  date: string;
  time: string;
  durationMinutes?: number;
  meetingUrl: string;
  status: 'open' | 'scheduled' | 'completed' | 'cancelled';
}

export interface AssignmentAttachment {
  name: string;
  size: number;
  mimeType: string;
  dataUrl?: string;
}

export interface RubricScores {
  empathy: number;       // 0-25
  framework: number;     // 0-25
  actionability: number; // 0-25
  clarity: number;       // 0-25
}

export interface AssignmentSubmission {
  id: string;
  courseId: string;
  lessonId: string;
  userId: string;
  userName: string;
  content: string;
  attachment?: AssignmentAttachment;
  status: 'pending' | 'graded';
  grade?: number;
  rubricScores?: RubricScores;
  feedback?: string;
  submittedAt: string;
  gradedAt?: string;
}

export interface QuizAttempt {
  id: string;
  courseId: string;
  lessonId: string;
  userId: string;
  userName: string;
  scorePercent: number;
  passed: boolean;
  totalQuestions: number;
  correctCount: number;
  completedAt: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  category?: string;
  tags?: string[];
  thumbnailUrl: string;
  level: string;
  instructorName?: string;
  instructorRole?: string;
  instructorAvatar?: string;
  enrolledCount?: number;
  rating?: number;
  totalDuration: string;
  published?: boolean;
  prerequisiteCourseIds?: string[];
  modules: Module[];
}

export interface LearningProgram {
  id: string;
  title: string;
  description: string;
  level: string;
  estimatedDuration: string;
  courseIds: string[];
  enrolledUserIds: string[];
  badgeTitle?: string;
}

export interface LessonDiscussionReply {
  id: string;
  authorName: string;
  authorRole: string;
  isInstructor?: boolean;
  text: string;
  createdAt: string;
}

export type DiscussionPostType = 'question' | 'insight';

export interface LessonDiscussion {
  id: string;
  courseId: string;
  lessonId?: string;
  postType?: DiscussionPostType;
  title?: string;
  authorName: string;
  authorRole: string;
  text: string;
  createdAt: string;
  upvotes: number;
  upvotedByMe?: boolean;
  isInstructorAnswer?: boolean;
  replies: LessonDiscussionReply[];
}

export interface CourseReview {
  id: string;
  courseId: string;
  userId: string;
  userName: string;
  userRole?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export type CertificateTemplate = 'classic' | 'executive' | 'minimal';

export interface IssuedCertificate {
  id: string;
  verificationCode: string;
  userId: string;
  userName: string;
  targetType: 'course' | 'program';
  targetId: string;
  targetTitle: string;
  instructorName: string;
  issuedAt: string;
  template: CertificateTemplate;
}

export interface UserCourseProgress {
  courseId: string;
  isCompleted: boolean;
  completedLessonIds: string[];
  currentLessonId?: string;
  enrolledAt?: string;
}

export type LearningActivityType = 'video' | 'reading' | 'quiz' | 'assignment' | 'live';

export interface LearningActivityLog {
  id: string;
  date: string; // YYYY-MM-DD
  courseId: string;
  lessonId?: string;
  minutes: number;
  activityType: LearningActivityType;
}

export interface CustomQuiz {
  id: string;
  title: string;
  description: string;
  courseId: string;
  createdBy: string;
  createdAt: string;
  config: QuizConfig;
  questions: QuizQuestion[];
}


