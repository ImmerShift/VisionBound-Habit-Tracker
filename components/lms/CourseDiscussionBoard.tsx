import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  ThumbsUp
} from 'lucide-react';
import { Course, DiscussionPostType, LessonDiscussion } from '../../types';
import { useLMS } from '../../contexts/LMSContext';

type DiscussionFilter = 'all' | 'question' | 'insight' | 'solved';
type DiscussionSort = 'newest' | 'upvoted';

interface CourseDiscussionBoardProps {
  course: Course;
  userName: string;
  userRole: string;
  isInstructor: boolean;
  onOpenLesson?: (courseId: string, lessonId: string) => void;
  onShowToast?: (title: string, subtitle?: string) => void;
}

function formatRelativeTime(iso: string): string {
  const timestamp = new Date(iso).getTime();
  if (!Number.isFinite(timestamp)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 14) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const CourseDiscussionBoard: React.FC<CourseDiscussionBoardProps> = ({
  course,
  userName,
  userRole,
  isInstructor,
  onOpenLesson,
  onShowToast
}) => {
  const {
    discussions,
    lastDiscussionSyncAt,
    postLessonDiscussion,
    replyToLessonDiscussion,
    toggleDiscussionUpvote,
    toggleInstructorAnswer
  } = useLMS();

  // Composer state
  const [postType, setPostType] = useState<DiscussionPostType>('question');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');

  // Feed filter / sort / search state
  const [filter, setFilter] = useState<DiscussionFilter>('all');
  const [sortBy, setSortBy] = useState<DiscussionSort>('newest');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline reply state
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  // Brief cross-tab sync notification banner
  const [showSyncBanner, setShowSyncBanner] = useState(false);

  useEffect(() => {
    if (!lastDiscussionSyncAt) return;
    setShowSyncBanner(true);
    const timer = window.setTimeout(() => setShowSyncBanner(false), 4000);
    return () => window.clearTimeout(timer);
  }, [lastDiscussionSyncAt]);

  // Reset composer lesson selection when switching courses
  useEffect(() => {
    setSelectedLessonId('');
    setReplyingToId(null);
    setReplyDraft('');
  }, [course.id]);

  // Flatten lessons for optional linking and lookup
  const courseLessons = useMemo(
    () =>
      course.modules.flatMap((mod, modIdx) =>
        mod.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          moduleLabel: `Ch ${modIdx + 1}: ${mod.title}`
        }))
      ),
    [course]
  );

  const lessonMap = useMemo(() => {
    const map = new Map<string, { id: string; title: string; moduleLabel: string }>();
    courseLessons.forEach((l) => map.set(l.id, l));
    return map;
  }, [courseLessons]);

  const courseThreads = useMemo(
    () => discussions.filter((d) => d.courseId === course.id),
    [discussions, course.id]
  );

  const counts = useMemo(() => {
    let questions = 0;
    let insights = 0;
    let solved = 0;
    courseThreads.forEach((d) => {
      const resolvedType: DiscussionPostType = d.postType || 'question';
      if (resolvedType === 'question') questions += 1;
      else insights += 1;
      if (d.isInstructorAnswer) solved += 1;
    });
    return {
      all: courseThreads.length,
      question: questions,
      insight: insights,
      solved
    };
  }, [courseThreads]);

  const visibleThreads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = courseThreads.filter((d) => {
      const resolvedType: DiscussionPostType = d.postType || 'question';
      if (filter === 'question' && resolvedType !== 'question') return false;
      if (filter === 'insight' && resolvedType !== 'insight') return false;
      if (filter === 'solved' && !d.isInstructorAnswer) return false;
      if (query) {
        const hay = `${d.title || ''} ${d.text} ${d.authorName} ${d.replies.map((r) => r.text).join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'upvoted') {
        if (b.upvotes !== a.upvotes) return b.upvotes - a.upvotes;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [courseThreads, filter, sortBy, searchQuery]);

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanBody = body.trim();
    if (!cleanBody) return;

    postLessonDiscussion({
      courseId: course.id,
      lessonId: selectedLessonId || undefined,
      postType,
      title: title.trim() || undefined,
      authorName: userName,
      authorRole: userRole,
      text: cleanBody
    });

    setTitle('');
    setBody('');
    setSelectedLessonId('');
    if (filter !== 'all' && filter !== postType) {
      setFilter('all');
    }
    onShowToast?.(
      postType === 'question' ? 'Question Posted' : 'Insight Shared',
      `Published to ${course.title} discussion board.`
    );
  };

  const handleSubmitReply = (e: React.FormEvent, discussion: LessonDiscussion) => {
    e.preventDefault();
    const cleanReply = replyDraft.trim();
    if (!cleanReply) return;

    replyToLessonDiscussion(discussion.id, userName, userRole, cleanReply, isInstructor);
    setReplyDraft('');
    setReplyingToId(null);
    onShowToast?.('Reply Added', `Replied to ${discussion.authorName}'s thread.`);
  };

  const handleToggleSolved = (discussion: LessonDiscussion) => {
    toggleInstructorAnswer(discussion.id);
    onShowToast?.(
      discussion.isInstructorAnswer ? 'Marked Open' : 'Marked Solved',
      discussion.title || discussion.text.slice(0, 60)
    );
  };

  return (
    <div className="space-y-6">
      {/* Cross-Tab Sync Notice (appears only when another browser tab updates discussions) */}
      {showSyncBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 text-xs text-[#192f61]"
        >
          <span className="inline-flex items-center gap-2 font-semibold">
            <RefreshCw size={13} className="shrink-0" />
            <span>Synced new discussion activity from another open tab.</span>
          </span>
          <button
            type="button"
            onClick={() => setShowSyncBanner(false)}
            className="text-[#192f61] hover:underline font-semibold whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Composer Surface */}
      <form
        onSubmit={handleSubmitPost}
        className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Start a Discussion</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ask a practical question or share a field insight with peers taking {course.title}.
            </p>
          </div>

          {/* Post Type Segmented Control */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setPostType('question')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                postType === 'question'
                  ? 'bg-white text-[#192f61] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HelpCircle size={13} />
              <span>Question</span>
            </button>
            <button
              type="button"
              onClick={() => setPostType('insight')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                postType === 'insight'
                  ? 'bg-white text-[#192f61] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lightbulb size={13} />
              <span>Insight</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label htmlFor={`disc-title-${course.id}`} className="sr-only">
              Discussion title
            </label>
            <input
              id={`disc-title-${course.id}`}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                postType === 'question'
                  ? 'Headline your question (e.g., How to handle a hesitant client on call #2?)'
                  : 'Headline your insight (e.g., What worked during our Tuesday team huddle)'
              }
              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#192f61]/15 focus:border-[#192f61]"
            />
          </div>

          <div>
            <label htmlFor={`disc-lesson-${course.id}`} className="sr-only">
              Link to lesson
            </label>
            <select
              id={`disc-lesson-${course.id}`}
              value={selectedLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#192f61]/15 focus:border-[#192f61]"
            >
              <option value="">General Course Thread</option>
              {courseLessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  Lesson: {lesson.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor={`disc-body-${course.id}`} className="sr-only">
            Discussion details
          </label>
          <textarea
            id={`disc-body-${course.id}`}
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              postType === 'question'
                ? 'Share context, what you tried, and where you would like feedback...'
                : 'Share the tactic, outcome, or takeaway others in this course can apply...'
            }
            className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#192f61]/15 focus:border-[#192f61] resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500">
            Posting as <span className="font-semibold text-slate-800">{userName}</span> ·{' '}
            <span className="capitalize">{userRole}</span>
          </p>
          <button
            type="submit"
            disabled={!body.trim()}
            className="bg-[#192f61] text-white px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#122247] transition-colors disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <Send size={13} />
            <span>{postType === 'question' ? 'Post Question' : 'Share Insight'}</span>
          </button>
        </div>
      </form>

      {/* Filter, Search & Sort Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: 'All', count: counts.all },
              { id: 'question', label: 'Questions', count: counts.question },
              { id: 'insight', label: 'Insights', count: counts.insight },
              { id: 'solved', label: 'Solved', count: counts.solved }
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono tabular-nums text-slate-400">{item.count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-52">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search threads..."
              aria-label="Search discussion threads"
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#192f61]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as DiscussionSort)}
            aria-label="Sort discussions"
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#192f61] shrink-0"
          >
            <option value="newest">Newest</option>
            <option value="upvoted">Most Upvoted</option>
          </select>
        </div>
      </div>

      {/* Threaded Feed (Single-Elevation Hairline List) */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {visibleThreads.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <MessageSquare size={22} className="mx-auto text-slate-300" />
            <p className="text-sm font-semibold text-slate-800">No matching threads yet</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {courseThreads.length === 0
                ? 'Be the first to ask a question or share an insight for this course above.'
                : 'Try switching your filter or clearing the search term.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleThreads.map((disc) => {
              const resolvedType: DiscussionPostType = disc.postType || 'question';
              const linkedLesson = disc.lessonId ? lessonMap.get(disc.lessonId) : undefined;
              const canMarkSolved =
                resolvedType === 'question' && (isInstructor || disc.authorName === userName);
              const isReplying = replyingToId === disc.id;

              return (
                <article key={disc.id} className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex items-start gap-3.5">
                    {/* Author Initials Avatar */}
                    <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {disc.authorName.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      {/* Metadata Line (Zero static pills, middot separated) */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span className="font-bold text-slate-900">{disc.authorName}</span>
                        <span className="text-slate-400 capitalize">· {disc.authorRole}</span>
                        <span className="text-slate-400 font-mono tabular-nums">
                          · {formatRelativeTime(disc.createdAt)}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            resolvedType === 'question' ? 'text-[#192f61]' : 'text-amber-700'
                          }`}
                        >
                          {resolvedType === 'question' ? (
                            <HelpCircle size={12} />
                          ) : (
                            <Lightbulb size={12} />
                          )}
                          <span>{resolvedType === 'question' ? 'Question' : 'Insight'}</span>
                        </span>

                        {disc.isInstructorAnswer && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <CheckCircle2 size={12} />
                              <span>Solved</span>
                            </span>
                          </>
                        )}
                      </div>

                      {/* Optional Thread Title */}
                      {disc.title && (
                        <h4 className="text-base font-bold text-slate-900 leading-snug">
                          {disc.title}
                        </h4>
                      )}

                      {/* Thread Body */}
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {disc.text}
                      </p>

                      {/* Linked Lesson Reference (interactive jump if handler provided) */}
                      {linkedLesson && (
                        <div className="pt-0.5">
                          {onOpenLesson ? (
                            <button
                              type="button"
                              onClick={() => onOpenLesson(course.id, linkedLesson.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#192f61] hover:underline"
                            >
                              <BookOpen size={12} className="shrink-0" />
                              <span>Lesson: {linkedLesson.title}</span>
                              <ArrowRight size={11} className="shrink-0" />
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                              <BookOpen size={12} className="shrink-0" />
                              <span>Lesson: {linkedLesson.title}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Interactive Action Row */}
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() => toggleDiscussionUpvote(disc.id)}
                          aria-pressed={Boolean(disc.upvotedByMe)}
                          className={`inline-flex items-center gap-1.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            disc.upvotedByMe
                              ? 'text-[#192f61]'
                              : 'text-slate-500 hover:text-slate-900'
                          }`}
                        >
                          <ThumbsUp
                            size={13}
                            className={disc.upvotedByMe ? 'fill-[#192f61]/15' : undefined}
                          />
                          <span className="font-mono tabular-nums">{disc.upvotes}</span>
                          <span>{disc.upvotes === 1 ? 'Upvote' : 'Upvotes'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setReplyingToId(isReplying ? null : disc.id);
                            setReplyDraft('');
                          }}
                          className={`inline-flex items-center gap-1.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            isReplying ? 'text-[#192f61]' : 'text-slate-500 hover:text-[#192f61]'
                          }`}
                        >
                          <MessageSquare size={13} />
                          <span>
                            Reply{' '}
                            <span className="font-mono tabular-nums">({disc.replies.length})</span>
                          </span>
                        </button>

                        {canMarkSolved && (
                          <button
                            type="button"
                            onClick={() => handleToggleSolved(disc)}
                            className={`inline-flex items-center gap-1 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              disc.isInstructorAnswer
                                ? 'text-emerald-700 hover:text-emerald-800'
                                : 'text-slate-500 hover:text-emerald-700'
                            }`}
                          >
                            <CheckCircle2 size={13} />
                            <span>
                              {disc.isInstructorAnswer ? 'Unmark Solved' : 'Mark Solved'}
                            </span>
                          </button>
                        )}
                      </div>

                      {/* Nested Replies */}
                      {disc.replies.length > 0 && (
                        <div className="mt-3 pl-4 border-l border-slate-200 space-y-2.5">
                          {disc.replies.map((rep) => (
                            <div
                              key={rep.id}
                              className="bg-slate-50/90 rounded-xl px-4 py-3 space-y-1"
                            >
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                <span className="font-bold text-slate-900">{rep.authorName}</span>
                                <span
                                  className={
                                    rep.isInstructor
                                      ? 'font-semibold text-[#192f61]'
                                      : 'text-slate-400 capitalize'
                                  }
                                >
                                  · {rep.isInstructor ? 'Instructor' : rep.authorRole}
                                </span>
                                <span className="text-slate-400 font-mono tabular-nums">
                                  · {formatRelativeTime(rep.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                                {rep.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Inline Reply Composer */}
                      {isReplying && (
                        <form
                          onSubmit={(e) => handleSubmitReply(e, disc)}
                          className="mt-3 flex flex-col sm:flex-row gap-2"
                        >
                          <input
                            type="text"
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder={`Reply to ${disc.authorName}...`}
                            aria-label={`Reply to ${disc.authorName}`}
                            autoFocus
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#192f61]/15 focus:border-[#192f61]"
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="submit"
                              disabled={!replyDraft.trim()}
                              className="bg-[#192f61] text-white px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-[#122247] disabled:opacity-45 whitespace-nowrap"
                            >
                              Post Reply
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingToId(null);
                                setReplyDraft('');
                              }}
                              className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2 py-2 whitespace-nowrap"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

interface DiscussionsHubTabProps {
  userName: string;
  userRole: string;
  isInstructor: boolean;
  onOpenCourse: (courseId: string) => void;
  onShowToast?: (title: string, subtitle?: string) => void;
}

export const DiscussionsHubTab: React.FC<DiscussionsHubTabProps> = ({
  userName,
  userRole,
  isInstructor,
  onOpenCourse,
  onShowToast
}) => {
  const { courses, discussions } = useLMS();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(() => courses[0]?.id || '');

  useEffect(() => {
    if (!courses.some((c) => c.id === selectedCourseId) && courses.length > 0) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const statsByCourse = useMemo(() => {
    const map = new Map<string, { total: number; openQuestions: number; insights: number }>();
    courses.forEach((c) => map.set(c.id, { total: 0, openQuestions: 0, insights: 0 }));
    discussions.forEach((d) => {
      const entry = map.get(d.courseId);
      if (!entry) return;
      entry.total += 1;
      const resolvedType: DiscussionPostType = d.postType || 'question';
      if (resolvedType === 'question' && !d.isInstructorAnswer) {
        entry.openQuestions += 1;
      } else if (resolvedType === 'insight') {
        entry.insights += 1;
      }
    });
    return map;
  }, [courses, discussions]);

  if (!activeCourse) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
        <p className="text-sm text-slate-500">No courses available yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Course Rail */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Course Boards</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a course to join Q&amp;A and share insights.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-slate-500">
            {discussions.length} posts
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {courses.map((course) => {
            const stats = statsByCourse.get(course.id) || {
              total: 0,
              openQuestions: 0,
              insights: 0
            };
            const selected = course.id === activeCourse.id;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => setSelectedCourseId(course.id)}
                className={`w-full text-left px-5 py-3.5 transition-colors flex items-start justify-between gap-3 ${
                  selected ? 'bg-slate-50' : 'bg-white hover:bg-slate-50/60'
                }`}
              >
                <div className="min-w-0">
                  <p
                    className={`text-sm font-bold leading-snug truncate ${
                      selected ? 'text-[#192f61]' : 'text-slate-900'
                    }`}
                  >
                    {course.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    {stats.total} {stats.total === 1 ? 'thread' : 'threads'} · {stats.openQuestions}{' '}
                    open
                  </p>
                </div>
                {selected && (
                  <span className="text-xs font-semibold text-[#192f61] shrink-0 mt-0.5">
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right Active Course Board */}
      <section className="lg:col-span-8 space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">
              {activeCourse.category || 'Course Board'} · {activeCourse.level}
            </p>
            <h2 className="text-lg font-bold text-slate-900 truncate mt-0.5">
              {activeCourse.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenCourse(activeCourse.id)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#192f61] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Open Course Overview</span>
            <ArrowRight size={13} />
          </button>
        </div>

        <CourseDiscussionBoard
          course={activeCourse}
          userName={userName}
          userRole={userRole}
          isInstructor={isInstructor}
          onShowToast={onShowToast}
        />
      </section>
    </div>
  );
};

export default CourseDiscussionBoard;
