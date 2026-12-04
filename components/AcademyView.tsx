import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Download,
  ExternalLink,
  FileText,
  GitBranch,
  GraduationCap,
  HelpCircle,
  MessageSquare,
  Paperclip,
  Play,
  Search,
  Send,
  ShieldCheck,
  Star,
  ThumbsUp,
  Trophy,
  Upload,
  Users,
  Video,
  X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { AppNotification, AssignmentAttachment, Course, UserCourseProgress } from '../types';
import { CARDS } from '../constants';
import { generateLessonCompleteAlert } from '../services/NotificationLogic';
import { useAuth } from '../contexts/AuthContext';
import { useLMS } from '../contexts/LMSContext';
import CertificateGenerator from './CertificateGenerator';
import QuizRunner from './lms/QuizRunner';
import { BatchesTab, CertificatesTab, MentorshipTab, ProgramsTab } from './lms/AcademyCommunityTabs';
import AcademyAnalyticsDashboard from './lms/AcademyAnalyticsDashboard';
import AcademyQuizStudio from './lms/AcademyQuizStudio';
import CourseDiscussionBoard, { DiscussionsHubTab } from './lms/CourseDiscussionBoard';
import GlobalLearnerLeaderboard from './lms/GlobalLearnerLeaderboard';

const MotionDiv = motion.div as any;

type AcademyHubTab =
  | 'courses'
  | 'discussions'
  | 'leaderboard'
  | 'progress'
  | 'quizzes'
  | 'programs'
  | 'batches'
  | 'mentorship'
  | 'certificates';

interface AcademyViewProps {
  courses?: Course[];
  progress: UserCourseProgress[];
  onLessonComplete: (courseId: string, lessonId: string) => void;
  onNavigateToHabit?: (cardId: string) => void;
  onNotify?: (notification: AppNotification) => void;
}

const AcademyView: React.FC<AcademyViewProps> = ({
  progress = [],
  onLessonComplete,
  onNavigateToHabit,
  onNotify
}) => {
  const { user } = useAuth();
  const {
    courses,
    programs,
    enrolledCourseIds,
    submissions,
    quizAttempts,
    discussions,
    reviews,
    certificates,
    enrollInCourse,
    recordQuizAttempt,
    submitAssignment,
    postLessonDiscussion,
    replyToLessonDiscussion,
    toggleDiscussionUpvote,
    toggleInstructorAnswer,
    addCourseReview,
    ensureCertificateIssued,
    updateCertificateTemplate,
    logLearningTime
  } = useLMS();

  const userId = user?.id || 'current';
  const userName = user?.name || 'VisionBound Learner';
  const userEmail = user?.email || 'learner@visionbound.app';
  const userRole = user?.role || 'employee';
  const isInstructor = userRole === 'manager' || userRole === 'superadmin';

  // Navigation state
  const [hubTab, setHubTab] = useState<AcademyHubTab>('courses');
  const [viewMode, setViewMode] = useState<'hub' | 'overview' | 'player'>('hub');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [overviewTab, setOverviewTab] = useState<'curriculum' | 'discussion'>('curriculum');
  const [playerSubTab, setPlayerSubTab] = useState<'overview' | 'discussions'>('overview');

  // Catalog Filters
  const [catalogScope, setCatalogScope] = useState<'all' | 'enrolled'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');

  // Resilient cover fallback tracking
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Toast state
  const [toast, setToast] = useState<{ title: string; subtitle?: string } | null>(null);

  // Assignment form state
  const [assignmentText, setAssignmentText] = useState('');
  const [assignmentFile, setAssignmentFile] = useState<AssignmentAttachment | undefined>(undefined);
  const [fileError, setFileError] = useState<string | null>(null);

  // Discussion state
  const [newCommentText, setNewCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Course Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const showToast = (title: string, subtitle?: string) => {
    setToast({ title, subtitle });
    window.setTimeout(() => setToast(null), 3200);
  };

  const activeCourse = courses.find((c) => c.id === activeCourseId);
  const userProgress = progress.find((p) => p.courseId === activeCourseId);
  const flatLessons = useMemo(
    () => (activeCourse ? activeCourse.modules.flatMap((m) => m.lessons) : []),
    [activeCourse]
  );
  const activeLesson = flatLessons.find((l) => l.id === activeLessonId);
  const activeLessonIndex = flatLessons.findIndex((l) => l.id === activeLessonId);

  const isLessonCompleted = (lessonId: string) =>
    userProgress?.completedLessonIds?.includes(lessonId) || false;

  const getCoursePercent = (course: Course) => {
    const total = course.modules.flatMap((m) => m.lessons).length;
    if (total === 0) return 0;
    const done = progress.find((p) => p.courseId === course.id)?.completedLessonIds.length || 0;
    return Math.min(100, Math.round((done / total) * 100));
  };

  // Auto-issue certificates whenever any course or learning program (course path) hits 100%
  const activeCoursePercent = activeCourse ? getCoursePercent(activeCourse) : 0;
  useEffect(() => {
    courses.forEach((course) => {
      const total = course.modules.flatMap((m) => m.lessons).length;
      if (total === 0) return;
      const done = progress.find((p) => p.courseId === course.id)?.completedLessonIds.length || 0;
      if (done >= total) {
        ensureCertificateIssued({
          userId,
          userName,
          targetType: 'course',
          targetId: course.id,
          targetTitle: course.title,
          instructorName: course.instructorName || 'VisionBound Faculty'
        });
      }
    });

    programs.forEach((prog) => {
      const linked = prog.courseIds
        .map((cid) => courses.find((c) => c.id === cid))
        .filter((c): c is Course => Boolean(c));
      if (linked.length === 0) return;
      const allCompleted = linked.every((course) => {
        const total = course.modules.flatMap((m) => m.lessons).length;
        if (total === 0) return false;
        const done = progress.find((p) => p.courseId === course.id)?.completedLessonIds.length || 0;
        return done >= total;
      });
      if (allCompleted) {
        ensureCertificateIssued({
          userId,
          userName,
          targetType: 'program',
          targetId: prog.id,
          targetTitle: prog.title,
          instructorName: 'VisionBound Faculty'
        });
      }
    });
  }, [courses, programs, progress, ensureCertificateIssued, userId, userName]);

  const activeCourseCertificate = activeCourse
    ? certificates.find(
        (c) =>
          c.targetType === 'course' &&
          c.targetId === activeCourse.id &&
          (c.userId === userId || c.userName === userName)
      )
    : undefined;

  const handleOpenCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    setOverviewTab('curriculum');
    setViewMode('overview');
    window.scrollTo({ top: 0 });
  };

  const handleStartOrResumeCourse = (specificLessonId?: string) => {
    if (!activeCourse) return;
    enrollInCourse(activeCourse.id);

    let lessonToStart = specificLessonId || flatLessons[0]?.id;
    if (!specificLessonId && userProgress && userProgress.completedLessonIds.length > 0) {
      const nextUnfinished = flatLessons.find((l) => !userProgress.completedLessonIds.includes(l.id));
      if (nextUnfinished) lessonToStart = nextUnfinished.id;
    }

    if (lessonToStart) {
      setActiveLessonId(lessonToStart);
      setViewMode('player');
      setPlayerSubTab('overview');
      setAssignmentText('');
      setAssignmentFile(undefined);
      setFileError(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePlayLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setAssignmentText('');
    setAssignmentFile(undefined);
    setFileError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleComplete = (courseId: string, lessonId: string) => {
    const alreadyDone = isLessonCompleted(lessonId);
    onLessonComplete(courseId, lessonId);

    const lessonObj = flatLessons.find((l) => l.id === lessonId);
    if (!alreadyDone && lessonObj) {
      const parsedMinutes = parseInt(lessonObj.duration.replace(/[^0-9]/g, ''), 10);
      const minutes = Number.isFinite(parsedMinutes) && parsedMinutes > 0 ? parsedMinutes : 15;
      const activityType =
        lessonObj.type === 'text'
          ? 'reading'
          : lessonObj.type === 'video' ||
              lessonObj.type === 'quiz' ||
              lessonObj.type === 'assignment' ||
              lessonObj.type === 'live'
            ? lessonObj.type
            : 'video';
      logLearningTime({
        date: new Date().toISOString().split('T')[0],
        courseId,
        lessonId,
        minutes,
        activityType
      });
    }

    if (lessonObj?.associatedCardId) {
      const card = CARDS.find((c) => String(c.id) === String(lessonObj.associatedCardId));
      if (card) {
        showToast('Habit Bridge Unlocked', card.title || card.text || '');
      }
    } else if (lessonObj) {
      showToast('Lesson Completed', lessonObj.title);
    }

    if (onNotify && lessonObj) {
      onNotify(generateLessonCompleteAlert(lessonObj.title));
    }
  };

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setFileError('File exceeds 1.5 MB limit. Please upload a smaller PDF, document, or image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAssignmentFile({
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined
      });
    };
    reader.readAsDataURL(file);
  };

  const getAssociatedCard = (cardId?: string | number) =>
    CARDS.find((c) => String(c.id) === String(cardId));

  const renderIconForType = (type: string, size = 15) => {
    switch (type) {
      case 'video':
        return <Play size={size} />;
      case 'text':
        return <FileText size={size} />;
      case 'quiz':
        return <HelpCircle size={size} />;
      case 'live':
        return <Video size={size} />;
      case 'assignment':
        return <Upload size={size} />;
      default:
        return <Play size={size} />;
    }
  };

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(courses.map((c) => c.category || 'General')))],
    [courses]
  );

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      if (catalogScope === 'enrolled' && !enrolledCourseIds.includes(course.id)) return false;
      if (categoryFilter !== 'All' && (course.category || 'General') !== categoryFilter) return false;
      if (levelFilter !== 'All' && course.level !== levelFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${course.title} ${course.shortDescription || ''} ${course.category || ''} ${course.instructorName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, catalogScope, enrolledCourseIds, categoryFilter, levelFilter, searchQuery]);

  const lessonDiscussions = useMemo(() => {
    if (!activeCourse || !activeLesson) return [];
    return discussions.filter((d) => d.courseId === activeCourse.id && d.lessonId === activeLesson.id);
  }, [discussions, activeCourse, activeLesson]);

  const courseDiscussionsCount = useMemo(() => {
    if (!activeCourse) return 0;
    return discussions.filter((d) => d.courseId === activeCourse.id).length;
  }, [discussions, activeCourse]);

  const courseReviews = useMemo(() => {
    if (!activeCourse) return [];
    return reviews.filter((r) => r.courseId === activeCourse.id);
  }, [reviews, activeCourse]);

  const myCertCount = certificates.filter((c) => c.userId === userId || c.userName === userName).length;

  return (
    <div className="min-h-full pb-20 relative max-w-7xl mx-auto">
      {/* TOAST */}
      <AnimatePresence>
        {toast && (
          <MotionDiv
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            className="fixed top-6 left-0 right-0 mx-auto w-fit z-[100] px-4"
          >
            <div className="bg-[#192f61] text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 border border-indigo-400/40">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-bold leading-tight">{toast.title}</p>
                {toast.subtitle && <p className="text-xs text-indigo-100 mt-0.5">{toast.subtitle}</p>}
              </div>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>

      {/* ==================== HUB MODE (UNIFIED TABS) ==================== */}
      {viewMode === 'hub' && (
        <div className="space-y-6">
          {/* Header & Tab Strip */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-[#192f61] rounded-xl flex items-center justify-center text-white shrink-0">
                  <GraduationCap size={22} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">VisionBound Academy</h1>
                  <p className="text-sm text-slate-500">
                    Courses, certification tracks, live cohorts, mentorship, and verified credentials.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5 text-xs text-slate-500 font-mono tabular-nums">
                <div>
                  <span className="block text-slate-400 font-sans">Enrolled</span>
                  <span className="text-base font-bold text-slate-900">{enrolledCourseIds.length}</span>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div>
                  <span className="block text-slate-400 font-sans">Programs</span>
                  <span className="text-base font-bold text-slate-900">{programs.length}</span>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div>
                  <span className="block text-slate-400 font-sans">Certificates</span>
                  <span className="text-base font-bold text-slate-900">{myCertCount}</span>
                </div>
              </div>
            </div>

            {/* Unified Student Navigation Tabs */}
            <div className="flex items-center gap-1 pt-4 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'courses', label: 'Courses', icon: BookOpen },
                  { id: 'programs', label: 'Learning Path', icon: GitBranch },
                  { id: 'discussions', label: 'Discussions', icon: MessageSquare },
                  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
                  { id: 'progress', label: 'Progress', icon: BarChart3 },
                  { id: 'quizzes', label: 'Quiz Studio', icon: HelpCircle },
                  { id: 'batches', label: 'Batches', icon: Users },
                  { id: 'mentorship', label: 'Mentorship', icon: Calendar },
                  { id: 'certificates', label: 'Certificates', icon: Award }
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = hubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHubTab(tab.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#192f61] text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB 1: COURSES CATALOG */}
          {hubTab === 'courses' && (
            <div className="space-y-6">
              {/* Search & Filter Toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setCatalogScope('all')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        catalogScope === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      Explore All ({courses.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatalogScope('enrolled')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        catalogScope === 'enrolled' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      My Learning ({enrolledCourseIds.length})
                    </button>
                  </div>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Filter by category"
                    className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#192f61]"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'All' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>

                  <select
                    value={levelFilter}
                    onChange={(e) => setLevelFilter(e.target.value)}
                    aria-label="Filter by level"
                    className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#192f61]"
                  >
                    <option value="All">All Levels</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div className="relative w-full lg:w-80">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search courses or instructors..."
                    className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]/20 focus:border-[#192f61]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                     aria-label="Clear search">
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Course Grid */}
              {filteredCourses.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
                  <BookOpen size={28} className="mx-auto text-slate-300 mb-3" />
                  <h3 className="font-bold text-slate-800">No Matching Courses</h3>
                  <p className="text-sm text-slate-500 mt-1">Try adjusting your search query or filters.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogScope('all');
                      setCategoryFilter('All');
                      setLevelFilter('All');
                      setSearchQuery('');
                    }}
                    className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCourses.map((course) => {
                    const percent = getCoursePercent(course);
                    const totalLessons = course.modules.flatMap((m) => m.lessons).length;
                    const isEnrolled = enrolledCourseIds.includes(course.id);

                    return (
                      <div
                        key={course.id}
                        onClick={() => handleOpenCourse(course.id)}
                        className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-slate-300 transition-all group cursor-pointer flex flex-col"
                      >
                        <div className="aspect-[16/9] overflow-hidden relative bg-[#192f61]">
                          {!brokenImages[course.id] && course.thumbnailUrl ? (
                            <img
                              src={course.thumbnailUrl}
                              alt={course.title}
                              referrerPolicy="no-referrer"
                              onError={() => setBrokenImages((prev) => ({ ...prev, [course.id]: true }))}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#192f61] to-indigo-900 text-white">
                              <GraduationCap size={28} className="opacity-80 mb-2" />
                              <span className="text-sm font-bold line-clamp-2">{course.title}</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/95 font-medium">
                            <span>{course.category || 'Academy'}</span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                              <Star size={12} className="fill-amber-400 text-amber-400" />
                              {course.rating || '4.8'}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                          <p className="text-xs text-slate-500 mb-1.5">
                            {course.level} · {course.totalDuration} · {totalLessons} lessons
                          </p>
                          <h3 className="font-bold text-base text-slate-900 leading-snug mb-1.5 group-hover:text-[#192f61] transition-colors">
                            {course.title}
                          </h3>
                          <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">
                            {course.shortDescription || course.description}
                          </p>

                          <div className="pt-3 border-t border-slate-100">
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="text-slate-500">
                                {course.instructorName || 'VisionBound Faculty'}
                              </span>
                              <span className="font-mono tabular-nums font-semibold text-slate-800">
                                {isEnrolled ? `${percent}% complete` : `${course.enrolledCount || 0} enrolled`}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  percent === 100 ? 'bg-emerald-500' : 'bg-[#192f61]'
                                }`}
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {hubTab === 'progress' && (
            <AcademyAnalyticsDashboard
              progress={progress}
              userId={userId}
              userName={userName}
              onOpenCourse={handleOpenCourse}
              onNotifySaved={showToast}
            />
          )}

          {hubTab === 'quizzes' && (
            <AcademyQuizStudio
              userId={userId}
              userName={userName}
              onShowToast={showToast}
            />
          )}

          {hubTab === 'programs' && (
            <ProgramsTab
              userId={userId}
              userName={userName}
              userEmail={userEmail}
              userRole={userRole}
              progress={progress}
              onOpenCourse={handleOpenCourse}
              onShowToast={showToast}
            />
          )}

          {hubTab === 'discussions' && (
            <DiscussionsHubTab
              userName={userName}
              userRole={userRole}
              isInstructor={isInstructor}
              onOpenCourse={handleOpenCourse}
              onShowToast={showToast}
            />
          )}

          {hubTab === 'leaderboard' && (
            <GlobalLearnerLeaderboard
              progress={progress}
              userId={userId}
              userName={userName}
              userRole={userRole}
              onNavigateTab={(tab) => setHubTab(tab)}
            />
          )}

          {hubTab === 'batches' && (
            <BatchesTab
              userId={userId}
              userName={userName}
              userEmail={userEmail}
              userRole={userRole}
              progress={progress}
              onOpenCourse={handleOpenCourse}
              onShowToast={showToast}
            />
          )}

          {hubTab === 'mentorship' && (
            <MentorshipTab
              userId={userId}
              userName={userName}
              userEmail={userEmail}
              userRole={userRole}
              progress={progress}
              onOpenCourse={handleOpenCourse}
              onShowToast={showToast}
            />
          )}

          {hubTab === 'certificates' && (
            <CertificatesTab
              userId={userId}
              userName={userName}
              userEmail={userEmail}
              userRole={userRole}
              progress={progress}
              onOpenCourse={handleOpenCourse}
              onShowToast={showToast}
            />
          )}
        </div>
      )}

      {/* ==================== COURSE OVERVIEW MODE ==================== */}
      {viewMode === 'overview' && activeCourse && (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setViewMode('hub')}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#192f61] font-semibold text-sm transition-colors"
          >
            <ChevronLeft size={16} />
            <span>Back to Academy</span>
          </button>

          <div className="bg-white rounded-2xl overflow-hidden border border-slate-200">
            {/* Hero Cover */}
            <div className="h-64 md:h-80 relative bg-[#192f61]">
              {!brokenImages[activeCourse.id] && activeCourse.thumbnailUrl && (
                <img
                  src={activeCourse.thumbnailUrl}
                  alt={activeCourse.title}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [activeCourse.id]: true }))}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f1f42] via-[#0f1f42]/75 to-[#0f1f42]/30" />

              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 text-white">
                <p className="text-xs text-indigo-200 font-medium mb-2 flex flex-wrap items-center gap-2">
                  <span>{activeCourse.category || 'VisionBound Course'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeCourse.level}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Star size={12} className="fill-amber-400 text-amber-400" />
                    {activeCourse.rating || '4.8'} ({courseReviews.length} reviews)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeCourse.enrolledCount || 0} enrolled</span>
                </p>

                <h1 className="text-2xl md:text-4xl font-bold mb-5 leading-tight max-w-3xl text-balance">
                  {activeCourse.title}
                </h1>

                <div className="flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => handleStartOrResumeCourse()}
                    className="bg-white text-[#192f61] px-6 py-3 rounded-xl text-sm font-bold hover:bg-indigo-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Play size={15} className="fill-[#192f61]" />
                    <span>
                      {activeCoursePercent > 0
                        ? `Continue Learning (${activeCoursePercent}%)`
                        : enrolledCourseIds.includes(activeCourse.id)
                        ? 'Start Course'
                        : 'Enroll & Start Learning'}
                    </span>
                  </button>

                  {activeCourse.instructorName && (
                    <div className="text-xs text-slate-200">
                      <span className="block text-slate-400">Instructor</span>
                      <span className="font-semibold text-white">
                        {activeCourse.instructorName}
                        {activeCourse.instructorRole ? ` · ${activeCourse.instructorRole}` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 md:p-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-8">
                {/* Auto-issued Verifiable Certificate */}
                {activeCoursePercent === 100 && activeCourseCertificate && (
                  <CertificateGenerator
                    certificate={activeCourseCertificate}
                    onChangeTemplate={(tpl) => updateCertificateTemplate(activeCourseCertificate.id, tpl)}
                  />
                )}

                {/* Overview Section Switcher: Curriculum vs Course Discussion */}
                <div className="flex items-center gap-1 border-b border-slate-200">
                  <button
                    type="button"
                    onClick={() => setOverviewTab('curriculum')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
                      overviewTab === 'curriculum'
                        ? 'border-[#192f61] text-[#192f61]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <BookOpen size={15} />
                    <span>Curriculum &amp; Reviews</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverviewTab('discussion')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
                      overviewTab === 'discussion'
                        ? 'border-[#192f61] text-[#192f61]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <MessageSquare size={15} />
                    <span>Course Discussion</span>
                    <span className="font-mono tabular-nums text-xs text-slate-400">
                      ({courseDiscussionsCount})
                    </span>
                  </button>
                </div>

                {overviewTab === 'discussion' ? (
                  <CourseDiscussionBoard
                    course={activeCourse}
                    userName={userName}
                    userRole={userRole}
                    isInstructor={isInstructor}
                    onOpenLesson={(_, lessonId) => handleStartOrResumeCourse(lessonId)}
                    onShowToast={showToast}
                  />
                ) : (
                  <>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 mb-3">About this Course</h2>
                      <div className="prose prose-sm prose-slate prose-indigo max-w-none">
                        <ReactMarkdown>{activeCourse.description}</ReactMarkdown>
                      </div>
                    </div>

                {/* Syllabus */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900">Course Curriculum</h2>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {activeCourse.modules.length} chapters · {flatLessons.length} lessons
                    </span>
                  </div>

                  <div className="space-y-4">
                    {activeCourse.modules.map((mod, idx) => (
                      <div key={mod.id} className="border border-slate-200 rounded-xl overflow-hidden">
                        <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex justify-between items-center">
                          <div>
                            <p className="text-xs text-slate-500 font-medium">Chapter {idx + 1}</p>
                            <h3 className="font-bold text-slate-900 text-sm">{mod.title}</h3>
                          </div>
                          <span className="text-xs text-slate-500 font-mono tabular-nums">
                            {mod.lessons.length} lessons
                          </span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {mod.lessons.map((lesson) => {
                            const done = isLessonCompleted(lesson.id);
                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => handleStartOrResumeCourse(lesson.id)}
                                className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className={done ? 'text-emerald-600' : 'text-slate-400'}>
                                    {done ? <CheckCircle2 size={16} /> : renderIconForType(lesson.type, 15)}
                                  </span>
                                  <span className="font-medium text-slate-800 text-sm truncate">
                                    {lesson.title}
                                  </span>
                                </div>
                                <span className="text-xs text-slate-400 font-mono tabular-nums shrink-0 ml-3">
                                  {lesson.duration}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Course Reviews & Ratings */}
                <div className="pt-6 border-t border-slate-200 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900">Learner Reviews</h2>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {activeCourse.rating || '4.8'} average · {courseReviews.length} total
                    </span>
                  </div>

                  {/* Submit Review Form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!reviewComment.trim()) return;
                      addCourseReview({
                        courseId: activeCourse.id,
                        userId,
                        userName,
                        userRole,
                        rating: reviewRating,
                        comment: reviewComment.trim()
                      });
                      setReviewComment('');
                      setReviewRating(5);
                      showToast('Review Published', 'Thank you for rating this course.');
                    }}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Rate this course</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-0.5"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              size={18}
                              className={
                                star <= reviewRating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 hover:text-amber-300'
                              }
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share how these lessons helped on the floor or with your team..."
                      className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]/20 focus:border-[#192f61]"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!reviewComment.trim()}
                        className="bg-[#192f61] text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-[#122247] disabled:opacity-45"
                      >
                        Submit Review
                      </button>
                    </div>
                  </form>

                  {/* Review List */}
                  <div className="space-y-3">
                    {courseReviews.map((rev) => (
                      <div key={rev.id} className="p-4 border border-slate-200 rounded-xl bg-white">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div>
                            <span className="font-semibold text-slate-900 text-sm">{rev.userName}</span>
                            {rev.userRole && (
                              <span className="text-xs text-slate-500 ml-2 capitalize">· {rev.userRole}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} size={13} className="fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
                  </>
                )}
              </div>

              {/* Right Column: Summary & Progress */}
              <div className="lg:col-span-1 space-y-5">
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm">Your Progress</h3>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5 font-mono tabular-nums">
                      <span className="text-slate-500">
                        {userProgress?.completedLessonIds.length || 0} of {flatLessons.length} lessons
                      </span>
                      <span className="font-bold text-slate-900">{activeCoursePercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          activeCoursePercent === 100 ? 'bg-emerald-500' : 'bg-[#192f61]'
                        }`}
                        style={{ width: `${activeCoursePercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 space-y-2.5 text-sm text-slate-600">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Total Duration</span>
                      <span className="font-semibold text-slate-800">{activeCourse.totalDuration}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Assessments</span>
                      <span className="font-semibold text-slate-800">
                        Quizzes & Assignments
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Discussions</span>
                      <button
                        type="button"
                        onClick={() => setOverviewTab('discussion')}
                        className="font-semibold text-[#192f61] hover:underline font-mono tabular-nums"
                      >
                        {courseDiscussionsCount} {courseDiscussionsCount === 1 ? 'thread' : 'threads'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Credential</span>
                      <span className="font-semibold text-slate-800">Verifiable PDF</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== LESSON PLAYER MODE ==================== */}
      {viewMode === 'player' && activeCourse && activeLesson && (
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: Primary Learning Stage */}
          <div className="flex-1 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
            {/* Top Lesson Breadcrumb Bar */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setViewMode('overview')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#192f61] whitespace-nowrap shrink-0"
              >
                <ChevronLeft size={15} />
                <span className="truncate max-w-[200px] sm:max-w-xs">{activeCourse.title}</span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={activeLessonIndex <= 0}
                  onClick={() => activeLessonIndex > 0 && handlePlayLesson(flatLessons[activeLessonIndex - 1].id)}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  title="Previous lesson"
                >
                  <ArrowLeft size={14} />
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {activeLessonIndex + 1}/{flatLessons.length}
                </span>
                <button
                  type="button"
                  disabled={activeLessonIndex < 0 || activeLessonIndex >= flatLessons.length - 1}
                  onClick={() =>
                    activeLessonIndex < flatLessons.length - 1 &&
                    handlePlayLesson(flatLessons[activeLessonIndex + 1].id)
                  }
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  title="Next lesson"
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* Lesson Content by Type */}
            {activeLesson.type === 'video' && (
              <div className="w-full aspect-video bg-slate-950 relative">
                {activeLesson.videoUrl ? (
                  <iframe
                    className="w-full h-full"
                    src={activeLesson.videoUrl}
                    title={activeLesson.title}
                    frameBorder="0"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                    No video URL configured for this lesson.
                  </div>
                )}
              </div>
            )}

            {activeLesson.type === 'text' && (
              <div className="w-full p-6 md:p-10 bg-white prose prose-slate prose-indigo max-w-none border-b border-slate-100">
                <ReactMarkdown>{activeLesson.textContent || 'No content provided.'}</ReactMarkdown>
              </div>
            )}

            {activeLesson.type === 'quiz' && (
              <QuizRunner
                courseId={activeCourse.id}
                lessonId={activeLesson.id}
                userId={userId}
                userName={userName}
                questions={activeLesson.quiz || []}
                config={activeLesson.quizConfig}
                pastAttempts={quizAttempts.filter(
                  (a) => a.courseId === activeCourse.id && a.lessonId === activeLesson.id && a.userId === userId
                )}
                onRecordAttempt={recordQuizAttempt}
                onPass={() => handleComplete(activeCourse.id, activeLesson.id)}
              />
            )}

            {activeLesson.type === 'assignment' && (
              <div className="w-full p-6 md:p-10 bg-white border-b border-slate-100">
                <div className="max-w-3xl mx-auto">
                  <div className="pb-5 mb-6 border-b border-slate-100">
                    <p className="text-xs font-semibold text-indigo-700 mb-1">Written & File Assignment</p>
                    <h2 className="text-xl font-bold text-slate-900">{activeLesson.title}</h2>
                  </div>

                  <div className="prose prose-sm prose-slate prose-indigo max-w-none mb-8">
                    <ReactMarkdown>{activeLesson.assignmentPrompt || 'Submit your written response below.'}</ReactMarkdown>
                  </div>

                  {(() => {
                    const submission = submissions.find(
                      (s) =>
                        s.courseId === activeCourse.id &&
                        s.lessonId === activeLesson.id &&
                        (s.userId === userId || s.userName === userName)
                    );

                    if (submission) {
                      return (
                        <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-slate-900 text-sm">Your Submission</h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                Submitted {new Date(submission.submittedAt).toLocaleString()}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-bold ${
                                submission.status === 'graded' ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {submission.status === 'graded' ? 'Graded' : 'Pending Review'}
                            </span>
                          </div>

                          <div className="bg-white p-4 rounded-lg border border-slate-200 whitespace-pre-wrap text-sm text-slate-700">
                            {submission.content}
                          </div>

                          {submission.attachment && (
                            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-lg border border-slate-200 text-xs">
                              <div className="flex items-center gap-2 min-w-0">
                                <Paperclip size={14} className="text-slate-400 shrink-0" />
                                <span className="font-semibold text-slate-800 truncate">{submission.attachment.name}</span>
                                <span className="text-slate-400 font-mono tabular-nums shrink-0">
                                  ({Math.max(1, Math.round(submission.attachment.size / 1024))} KB)
                                </span>
                              </div>
                              {submission.attachment.dataUrl && (
                                <a
                                  href={submission.attachment.dataUrl}
                                  download={submission.attachment.name}
                                  className="text-indigo-600 font-semibold inline-flex items-center gap-1 hover:underline shrink-0 ml-3"
                                >
                                  <Download size={13} />
                                  <span>Download</span>
                                </a>
                              )}
                            </div>
                          )}

                          {submission.status === 'graded' && (
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
                              <div className="flex items-center justify-between">
                                <h4 className="font-bold text-emerald-950 text-sm inline-flex items-center gap-1.5">
                                  <CheckCircle2 size={16} className="text-emerald-600" />
                                  <span>Evaluator Feedback</span>
                                </h4>
                                <span className="font-mono tabular-nums font-bold text-emerald-800 text-lg">
                                  {submission.grade}/100
                                </span>
                              </div>
                              {submission.rubricScores && (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums pt-1">
                                  <div className="bg-white/80 rounded-lg px-3 py-2 border border-emerald-200/70">
                                    <span className="block text-[10px] text-slate-500 font-sans">Empathy</span>
                                    <span className="font-bold text-slate-800">{submission.rubricScores.empathy}/25</span>
                                  </div>
                                  <div className="bg-white/80 rounded-lg px-3 py-2 border border-emerald-200/70">
                                    <span className="block text-[10px] text-slate-500 font-sans">Framework</span>
                                    <span className="font-bold text-slate-800">{submission.rubricScores.framework}/25</span>
                                  </div>
                                  <div className="bg-white/80 rounded-lg px-3 py-2 border border-emerald-200/70">
                                    <span className="block text-[10px] text-slate-500 font-sans">Actionability</span>
                                    <span className="font-bold text-slate-800">{submission.rubricScores.actionability}/25</span>
                                  </div>
                                  <div className="bg-white/80 rounded-lg px-3 py-2 border border-emerald-200/70">
                                    <span className="block text-[10px] text-slate-500 font-sans">Clarity</span>
                                    <span className="font-bold text-slate-800">{submission.rubricScores.clarity}/25</span>
                                  </div>
                                </div>
                              )}
                              <p className="text-sm text-emerald-900 whitespace-pre-wrap">{submission.feedback}</p>
                            </div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!assignmentText.trim() && !assignmentFile) return;
                          submitAssignment({
                            id: `sub-${Date.now()}`,
                            courseId: activeCourse.id,
                            lessonId: activeLesson.id,
                            userId,
                            userName,
                            content: assignmentText.trim() || '(See attached document)',
                            attachment: assignmentFile,
                            status: 'pending',
                            submittedAt: new Date().toISOString()
                          });
                          handleComplete(activeCourse.id, activeLesson.id);
                          setAssignmentText('');
                          setAssignmentFile(undefined);
                          showToast('Assignment Submitted', 'Sent to the Evaluator Dashboard for review.');
                        }}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Written Response
                          </label>
                          <textarea
                            rows={6}
                            value={assignmentText}
                            onChange={(e) => setAssignmentText(e.target.value)}
                            placeholder="Write your assignment response here..."
                            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]/20 focus:border-[#192f61]"
                          />
                        </div>

                        {activeLesson.allowFileUpload !== false && (
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                              Supporting Document (Optional · PDF, DOCX, TXT, Image · Max 1.5 MB)
                            </label>
                            <div className="flex flex-wrap items-center gap-3">
                              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                                <Paperclip size={14} />
                                <span>{assignmentFile ? 'Replace File' : 'Attach File'}</span>
                                <input
                                  type="file"
                                  accept=".pdf,.doc,.docx,.txt,.md,.png,.jpg,.jpeg"
                                  onChange={handleAttachmentChange}
                                  className="hidden"
                                />
                              </label>
                              {assignmentFile && (
                                <div className="inline-flex items-center gap-2 text-xs text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                                  <span className="font-medium truncate max-w-[200px]">{assignmentFile.name}</span>
                                  <span className="text-slate-400 font-mono">
                                    {Math.max(1, Math.round(assignmentFile.size / 1024))} KB
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setAssignmentFile(undefined)}
                                    className="text-slate-500 hover:text-red-600"
                                   aria-label="Remove file">
                                    <X size={13} />
                                  </button>
                                </div>
                              )}
                            </div>
                            {fileError && <p className="text-xs text-red-600 mt-1.5">{fileError}</p>}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={!assignmentText.trim() && !assignmentFile}
                          className="bg-[#192f61] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#122247] transition-colors inline-flex items-center gap-2 disabled:opacity-45"
                        >
                          <Upload size={15} />
                          <span>Submit Assignment</span>
                        </button>
                      </form>
                    );
                  })()}
                </div>
              </div>
            )}

            {activeLesson.type === 'live' && (
              <div className="w-full p-8 md:p-14 bg-[#0f1f42] text-white flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mb-5">
                  <Video size={30} className="text-white" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200 mb-2">
                  Live Cohort Class
                </p>
                <h2 className="text-2xl md:text-3xl font-bold mb-2">{activeLesson.title}</h2>
                {activeLesson.liveDate && (
                  <p className="text-slate-300 text-sm font-mono tabular-nums mb-7">
                    Scheduled: {new Date(activeLesson.liveDate).toLocaleString()} · {activeLesson.duration}
                  </p>
                )}
                <a
                  href={activeLesson.liveMeetingUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!activeLesson.liveMeetingUrl) e.preventDefault();
                  }}
                  className={`px-7 py-3.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition-colors ${
                    activeLesson.liveMeetingUrl
                      ? 'bg-white text-[#192f61] hover:bg-indigo-50'
                      : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>{activeLesson.liveMeetingUrl ? 'Join Live Meeting' : 'Meeting Link Pending'}</span>
                  <ExternalLink size={15} />
                </a>
              </div>
            )}

            {/* Player Sub-Tabs: Lesson Summary & Live Discussions */}
            <div className="flex-1 flex flex-col">
              <div className="flex border-b border-slate-200 px-6">
                <button
                  type="button"
                  onClick={() => setPlayerSubTab('overview')}
                  className={`px-4 py-3.5 font-semibold text-sm border-b-2 transition-colors ${
                    playerSubTab === 'overview'
                      ? 'border-[#192f61] text-[#192f61]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Lesson Overview
                </button>
                <button
                  type="button"
                  onClick={() => setPlayerSubTab('discussions')}
                  className={`px-4 py-3.5 font-semibold text-sm border-b-2 transition-colors inline-flex items-center gap-2 ${
                    playerSubTab === 'discussions'
                      ? 'border-[#192f61] text-[#192f61]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <MessageSquare size={15} />
                  <span>Discussions ({lessonDiscussions.length})</span>
                </button>
              </div>

              <div className="p-6 md:p-8 flex-1">
                {playerSubTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">{activeLesson.title}</h2>
                        <p className="text-xs text-slate-500 mt-1">
                          {activeCourse.title} · {activeLesson.duration}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleComplete(activeCourse.id, activeLesson.id)}
                        disabled={isLessonCompleted(activeLesson.id)}
                        className={`px-5 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                          isLessonCompleted(activeLesson.id)
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                            : 'bg-[#192f61] text-white hover:bg-[#122247]'
                        }`}
                      >
                        {isLessonCompleted(activeLesson.id) ? (
                          <>
                            <CheckCircle2 size={16} />
                            <span>Completed</span>
                          </>
                        ) : (
                          <>
                            <span>Mark Complete</span>
                            <ArrowRight size={15} />
                          </>
                        )}
                      </button>
                    </div>

                    {/* Habit Bridge */}
                    {getAssociatedCard(activeLesson.associatedCardId) && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div
                          className={`w-14 h-16 rounded-lg ${
                            getAssociatedCard(activeLesson.associatedCardId)?.color || 'bg-[#192f61]'
                          } flex items-center justify-center text-white font-bold text-sm shrink-0`}
                        >
                          {getAssociatedCard(activeLesson.associatedCardId)?.number ||
                            getAssociatedCard(activeLesson.associatedCardId)?.id}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-indigo-700 inline-flex items-center gap-1">
                            <ShieldCheck size={13} />
                            <span>VisionBound Habit Bridge</span>
                          </p>
                          <h3 className="font-bold text-slate-900 text-sm mt-0.5">
                            {getAssociatedCard(activeLesson.associatedCardId)?.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            Practice this linked habit card in your daily check-ins to reinforce the lesson.
                          </p>
                        </div>
                        {onNavigateToHabit && (
                          <button
                            type="button"
                            onClick={() => onNavigateToHabit(String(activeLesson.associatedCardId))}
                            className="text-xs font-semibold text-slate-800 bg-white border border-slate-200 px-3.5 py-2 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
                          >
                            View Habit Card
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {playerSubTab === 'discussions' && (
                  <div className="space-y-6">
                    {/* New Question Composer */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newCommentText.trim()) return;
                        postLessonDiscussion({
                          courseId: activeCourse.id,
                          lessonId: activeLesson.id,
                          postType: 'question',
                          authorName: userName,
                          authorRole: userRole,
                          text: newCommentText.trim()
                        });
                        setNewCommentText('');
                        showToast('Question Posted', 'Visible to peers and instructors.');
                      }}
                      className="space-y-2.5"
                    >
                      <textarea
                        rows={3}
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        placeholder="Ask a question about this lesson or share how you applied it..."
                        className="w-full border border-slate-200 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]/20 focus:border-[#192f61] resize-none"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={!newCommentText.trim()}
                          className="bg-[#192f61] text-white px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#122247] disabled:opacity-45"
                        >
                          <Send size={13} />
                          <span>Post to Discussion</span>
                        </button>
                      </div>
                    </form>

                    {/* Threaded Discussion Feed */}
                    <div className="border-t border-slate-100 pt-5 space-y-5">
                      {lessonDiscussions.length === 0 ? (
                        <p className="text-sm text-slate-500 text-center py-6">
                          No questions on this lesson yet. Start the discussion above.
                        </p>
                      ) : (
                        lessonDiscussions.map((disc) => (
                          <div key={disc.id} className="space-y-3 pb-5 border-b border-slate-100 last:border-b-0">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                                {disc.authorName.slice(0, 2).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="font-bold text-slate-900">{disc.authorName}</span>
                                  <span className="text-slate-400 capitalize">· {disc.authorRole}</span>
                                  <span className="text-slate-400">· {new Date(disc.createdAt).toLocaleDateString()}</span>
                                  {disc.isInstructorAnswer && (
                                    <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                                      <CheckCircle2 size={12} />
                                      Answered
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{disc.text}</p>

                                <div className="flex items-center gap-4 mt-2.5 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => toggleDiscussionUpvote(disc.id)}
                                    className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                                      disc.upvotedByMe ? 'text-[#192f61]' : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                  >
                                    <ThumbsUp size={13} />
                                    <span className="font-mono tabular-nums">{disc.upvotes}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setReplyingToId(replyingToId === disc.id ? null : disc.id)}
                                    className="font-semibold text-slate-500 hover:text-[#192f61]"
                                  >
                                    Reply ({disc.replies.length})
                                  </button>
                                  {isInstructor && (
                                    <button
                                      type="button"
                                      onClick={() => toggleInstructorAnswer(disc.id)}
                                      className="font-semibold text-emerald-700 hover:underline"
                                    >
                                      {disc.isInstructorAnswer ? 'Unmark Answered' : 'Mark Answered'}
                                    </button>
                                  )}
                                </div>

                                {/* Replies */}
                                {disc.replies.length > 0 && (
                                  <div className="mt-3 pl-4 border-l border-slate-200 space-y-3">
                                    {disc.replies.map((rep) => (
                                      <div key={rep.id} className="bg-slate-50 rounded-xl p-3.5">
                                        <div className="flex items-center gap-2 text-xs mb-1">
                                          <span className="font-bold text-slate-900">{rep.authorName}</span>
                                          <span className={rep.isInstructor ? 'text-indigo-700 font-semibold' : 'text-slate-400'}>
                                            · {rep.isInstructor ? 'Instructor' : rep.authorRole}
                                          </span>
                                        </div>
                                        <p className="text-sm text-slate-700 leading-relaxed">{rep.text}</p>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Inline Reply Form */}
                                {replyingToId === disc.id && (
                                  <form
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      if (!replyText.trim()) return;
                                      replyToLessonDiscussion(disc.id, userName, userRole, replyText.trim(), isInstructor);
                                      setReplyText('');
                                      setReplyingToId(null);
                                    }}
                                    className="mt-3 flex gap-2"
                                  >
                                    <input
                                      type="text"
                                      value={replyText}
                                      onChange={(e) => setReplyText(e.target.value)}
                                      placeholder="Write a reply..."
                                      className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#192f61]"
                                    />
                                    <button
                                      type="submit"
                                      disabled={!replyText.trim()}
                                      className="bg-[#192f61] text-white px-3.5 py-2 rounded-lg text-xs font-semibold disabled:opacity-45"
                                    >
                                      Reply
                                    </button>
                                  </form>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Course Curriculum Sidebar */}
          <div className="w-full lg:w-80 shrink-0 bg-white rounded-2xl border border-slate-200 flex flex-col max-h-[calc(100vh-140px)] lg:sticky lg:top-6">
            <div className="p-4 border-b border-slate-200">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-700">Course Progress</span>
                <span className="font-mono tabular-nums font-bold text-slate-900">{activeCoursePercent}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    activeCoursePercent === 100 ? 'bg-emerald-500' : 'bg-[#192f61]'
                  }`}
                  style={{ width: `${activeCoursePercent}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {activeCourse.modules.map((module, mIdx) => (
                <div key={module.id}>
                  <p className="px-2.5 py-1.5 text-xs font-semibold text-slate-500">
                    {mIdx + 1}. {module.title}
                  </p>
                  <div className="space-y-1">
                    {module.lessons.map((lesson) => {
                      const isActive = activeLessonId === lesson.id;
                      const isComplete = isLessonCompleted(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => handlePlayLesson(lesson.id)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                            isActive
                              ? 'bg-[#192f61]/10 text-[#192f61]'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="shrink-0">
                            {isComplete ? (
                              <CheckCircle2 size={15} className="text-emerald-600" />
                            ) : (
                              <span className={isActive ? 'text-[#192f61]' : 'text-slate-400'}>
                                {renderIconForType(lesson.type, 14)}
                              </span>
                            )}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs truncate ${isActive ? 'font-bold' : 'font-medium'}`}>
                              {lesson.title}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono tabular-nums">{lesson.duration}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AcademyView;
