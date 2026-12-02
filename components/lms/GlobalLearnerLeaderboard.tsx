import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Crown,
  Globe,
  Medal,
  MessageSquare,
  Search,
  Trophy,
  Users,
  Zap
} from 'lucide-react';
import { UserCourseProgress } from '../../types';
import { useLMS } from '../../contexts/LMSContext';
import { useUserActivity } from '../../contexts/UserActivityContext';

export type LeaderboardScope = 'global' | 'tribe';
export type LeaderboardSortKey = 'xp' | 'completions' | 'discussions';

interface GlobalLearnerLeaderboardProps {
  progress: UserCourseProgress[];
  userId: string;
  userName: string;
  userRole: string;
  onNavigateTab?: (tab: 'courses' | 'discussions') => void;
}

interface LearnerRecord {
  id: string;
  name: string;
  role: string;
  tribeName: string;
  location: string;
  isMyTribe: boolean;
  isCurrentUser?: boolean;
  avatarInitials: string;
  xp: number;
  courseCompletions: number;
  discussionContributions: number;
  solvedAnswers: number;
  streakDays: number;
}

interface SeedLearner {
  id: string;
  name: string;
  role: string;
  tribeName: string;
  location: string;
  isMyTribe: boolean;
  baseXp: number;
  baseCompletions: number;
  baseDiscussions: number;
  baseSolved: number;
  streakDays: number;
}

const MY_TRIBE_NAME = 'Merusaka Hospitality';

const SEED_LEARNERS: SeedLearner[] = [
  // My Tribe (aligned with TribeFeedView & LMS cohorts)
  {
    id: 'tribe-arief',
    name: 'Arief Budiman',
    role: 'General Manager',
    tribeName: MY_TRIBE_NAME,
    location: 'Bali, ID',
    isMyTribe: true,
    baseXp: 3680,
    baseCompletions: 5,
    baseDiscussions: 19,
    baseSolved: 6,
    streakDays: 21
  },
  {
    id: 'tribe-maria',
    name: 'Maria Gonzalez',
    role: 'F&B Supervisor',
    tribeName: MY_TRIBE_NAME,
    location: 'Bali, ID',
    isMyTribe: true,
    baseXp: 3140,
    baseCompletions: 4,
    baseDiscussions: 14,
    baseSolved: 3,
    streakDays: 14
  },
  {
    id: 'tribe-david',
    name: 'David Chen',
    role: 'Guest Relations',
    tribeName: MY_TRIBE_NAME,
    location: 'Bali, ID',
    isMyTribe: true,
    baseXp: 2890,
    baseCompletions: 3,
    baseDiscussions: 16,
    baseSolved: 4,
    streakDays: 11
  },
  {
    id: 'tribe-priya',
    name: 'Priya Nair',
    role: 'Rooms Division Lead',
    tribeName: MY_TRIBE_NAME,
    location: 'Bali, ID',
    isMyTribe: true,
    baseXp: 2740,
    baseCompletions: 4,
    baseDiscussions: 11,
    baseSolved: 2,
    streakDays: 9
  },
  {
    id: 'tribe-sarah',
    name: 'Sarah Jenkins',
    role: 'Director of Guest Experience',
    tribeName: MY_TRIBE_NAME,
    location: 'Bali, ID',
    isMyTribe: true,
    baseXp: 2610,
    baseCompletions: 4,
    baseDiscussions: 21,
    baseSolved: 9,
    streakDays: 16
  },
  {
    id: 'tribe-liam',
    name: "Liam O'Connor",
    role: 'Concierge',
    tribeName: MY_TRIBE_NAME,
    location: 'Bali, ID',
    isMyTribe: true,
    baseXp: 2180,
    baseCompletions: 2,
    baseDiscussions: 9,
    baseSolved: 1,
    streakDays: 6
  },
  {
    id: 'tribe-putri',
    name: 'Putri Ayu',
    role: 'Guest Relations',
    tribeName: MY_TRIBE_NAME,
    location: 'Bali, ID',
    isMyTribe: true,
    baseXp: 1940,
    baseCompletions: 2,
    baseDiscussions: 7,
    baseSolved: 1,
    streakDays: 5
  },

  // Global Network Learners
  {
    id: 'global-kenji',
    name: 'Kenji Takahashi',
    role: 'Operations Director',
    tribeName: 'Kyoto Grand Pavilion',
    location: 'Kyoto, JP',
    isMyTribe: false,
    baseXp: 4120,
    baseCompletions: 5,
    baseDiscussions: 24,
    baseSolved: 8,
    streakDays: 29
  },
  {
    id: 'global-elena',
    name: 'Elena Alverez',
    role: 'Service Excellence Lead',
    tribeName: 'Solara Resort',
    location: 'Madrid, ES',
    isMyTribe: false,
    baseXp: 3890,
    baseCompletions: 5,
    baseDiscussions: 22,
    baseSolved: 7,
    streakDays: 24
  },
  {
    id: 'global-nadia',
    name: 'Nadia Al-Mansoor',
    role: 'Executive Concierge',
    tribeName: 'Oasis Palms',
    location: 'Dubai, AE',
    isMyTribe: false,
    baseXp: 3420,
    baseCompletions: 4,
    baseDiscussions: 18,
    baseSolved: 5,
    streakDays: 18
  },
  {
    id: 'global-soren',
    name: 'Soren Lindqvist',
    role: 'Front Office Manager',
    tribeName: 'Nordic Harbor',
    location: 'Oslo, NO',
    isMyTribe: false,
    baseXp: 3010,
    baseCompletions: 4,
    baseDiscussions: 13,
    baseSolved: 3,
    streakDays: 12
  },
  {
    id: 'global-amara',
    name: 'Amara Okafor',
    role: 'Hospitality Coach',
    tribeName: 'Meridian Suites',
    location: 'Lagos, NG',
    isMyTribe: false,
    baseXp: 2810,
    baseCompletions: 3,
    baseDiscussions: 17,
    baseSolved: 5,
    streakDays: 15
  },
  {
    id: 'global-chloe',
    name: 'Chloe Beaumont',
    role: 'Guest Experience Lead',
    tribeName: 'Maison Lumiere',
    location: 'Paris, FR',
    isMyTribe: false,
    baseXp: 2560,
    baseCompletions: 3,
    baseDiscussions: 12,
    baseSolved: 2,
    streakDays: 10
  },
  {
    id: 'global-mateo',
    name: 'Mateo Silva',
    role: 'Shift Supervisor',
    tribeName: 'Altura Lodge',
    location: 'Santiago, CL',
    isMyTribe: false,
    baseXp: 2290,
    baseCompletions: 2,
    baseDiscussions: 10,
    baseSolved: 2,
    streakDays: 8
  },
  {
    id: 'global-hana',
    name: 'Hana Park',
    role: 'Learning Coordinator',
    tribeName: 'Seoul Horizon',
    location: 'Seoul, KR',
    isMyTribe: false,
    baseXp: 2050,
    baseCompletions: 2,
    baseDiscussions: 15,
    baseSolved: 4,
    streakDays: 7
  }
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'VB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatRoleLabel(role: string): string {
  if (!role) return 'Learner';
  if (role === 'employee') return 'Team Member';
  if (role === 'manager') return 'Manager';
  if (role === 'superadmin') return 'Academy Admin';
  return role;
}

export const GlobalLearnerLeaderboard: React.FC<GlobalLearnerLeaderboardProps> = ({
  progress,
  userId,
  userName,
  userRole,
  onNavigateTab
}) => {
  const { courses, discussions, quizAttempts } = useLMS();
  const { userXP, streakState } = useUserActivity();

  const [scope, setScope] = useState<LeaderboardScope>('global');
  const [sortKey, setSortKey] = useState<LeaderboardSortKey>('xp');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');

  const currentUserRowRef = useRef<HTMLTableRowElement | null>(null);

  // Count real live discussion activity per author name from LMSContext
  const liveDiscussionStatsByName = useMemo(() => {
    const map = new Map<string, { posts: number; replies: number; solved: number; upvotes: number }>();
    const bump = (
      rawName: string,
      delta: Partial<{ posts: number; replies: number; solved: number; upvotes: number }>
    ) => {
      const key = rawName.trim().toLowerCase();
      const prev = map.get(key) || { posts: 0, replies: 0, solved: 0, upvotes: 0 };
      map.set(key, {
        posts: prev.posts + (delta.posts || 0),
        replies: prev.replies + (delta.replies || 0),
        solved: prev.solved + (delta.solved || 0),
        upvotes: prev.upvotes + (delta.upvotes || 0)
      });
    };

    discussions.forEach((thread) => {
      bump(thread.authorName, {
        posts: 1,
        solved: thread.isInstructorAnswer ? 1 : 0,
        upvotes: thread.upvotes
      });
      thread.replies.forEach((reply) => {
        bump(reply.authorName, { replies: 1 });
      });
    });

    return map;
  }, [discussions]);

  // Compute current learner's live Academy metrics
  const currentUserMetrics = useMemo(() => {
    const completedCoursesCount = courses.reduce((count, course) => {
      const totalLessons = course.modules.flatMap((m) => m.lessons).length;
      if (totalLessons === 0) return count;
      const done = progress.find((p) => p.courseId === course.id)?.completedLessonIds.length || 0;
      return done >= totalLessons ? count + 1 : count;
    }, 0);

    const passedQuizzesCount = quizAttempts.filter(
      (q) => q.passed && (q.userId === userId || q.userName === userName)
    ).length;

    const myDisc = liveDiscussionStatsByName.get(userName.trim().toLowerCase()) || {
      posts: 0,
      replies: 0,
      solved: 0,
      upvotes: 0
    };
    const totalDiscussionContributions = myDisc.posts + myDisc.replies;

    // Live XP integrates UserActivityContext XP + Academy completion, quiz & discussion contributions
    const computedXp =
      userXP +
      completedCoursesCount * 150 +
      passedQuizzesCount * 40 +
      totalDiscussionContributions * 35;

    return {
      xp: computedXp,
      courseCompletions: completedCoursesCount,
      discussionContributions: totalDiscussionContributions,
      solvedAnswers: myDisc.solved,
      streakDays: Math.max(streakState.current, 1)
    };
  }, [courses, progress, quizAttempts, userId, userName, liveDiscussionStatsByName, userXP, streakState.current]);

  // Build unified roster (current learner + peers with live discussion counts)
  const allLearners = useMemo<LearnerRecord[]>(() => {
    const normalizedMe = userName.trim().toLowerCase();

    const peers: LearnerRecord[] = SEED_LEARNERS.filter(
      (seed) => seed.name.trim().toLowerCase() !== normalizedMe
    ).map((seed) => {
      const liveDisc = liveDiscussionStatsByName.get(seed.name.trim().toLowerCase());
      const extraActivity = liveDisc ? liveDisc.posts + liveDisc.replies : 0;
      return {
        id: seed.id,
        name: seed.name,
        role: seed.role,
        tribeName: seed.tribeName,
        location: seed.location,
        isMyTribe: seed.isMyTribe,
        avatarInitials: getInitials(seed.name),
        xp: seed.baseXp + extraActivity * 20,
        courseCompletions: seed.baseCompletions,
        discussionContributions: seed.baseDiscussions + extraActivity,
        solvedAnswers: seed.baseSolved + (liveDisc?.solved || 0),
        streakDays: seed.streakDays
      };
    });

    const currentUserRecord: LearnerRecord = {
      id: userId || 'current',
      name: userName,
      role: formatRoleLabel(userRole),
      tribeName: MY_TRIBE_NAME,
      location: 'Bali, ID',
      isMyTribe: true,
      isCurrentUser: true,
      avatarInitials: getInitials(userName),
      xp: currentUserMetrics.xp,
      courseCompletions: currentUserMetrics.courseCompletions,
      discussionContributions: currentUserMetrics.discussionContributions,
      solvedAnswers: currentUserMetrics.solvedAnswers,
      streakDays: currentUserMetrics.streakDays
    };

    return [...peers, currentUserRecord];
  }, [userId, userName, userRole, currentUserMetrics, liveDiscussionStatsByName]);

  const scopeCounts = useMemo(
    () => ({
      global: allLearners.length,
      tribe: allLearners.filter((l) => l.isMyTribe).length
    }),
    [allLearners]
  );

  // Scoped & ranked list (before search filtering so rank numbers stay true to the scope)
  const rankedInScope = useMemo(() => {
    const scoped =
      scope === 'tribe' ? allLearners.filter((l) => l.isMyTribe) : [...allLearners];

    const sorted = [...scoped].sort((a, b) => {
      const primaryA =
        sortKey === 'xp'
          ? a.xp
          : sortKey === 'completions'
            ? a.courseCompletions
            : a.discussionContributions;
      const primaryB =
        sortKey === 'xp'
          ? b.xp
          : sortKey === 'completions'
            ? b.courseCompletions
            : b.discussionContributions;

      if (primaryA !== primaryB) {
        return sortDir === 'desc' ? primaryB - primaryA : primaryA - primaryB;
      }
      // Deterministic tie-breakers: XP -> courseCompletions -> discussionContributions -> name
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (b.courseCompletions !== a.courseCompletions) return b.courseCompletions - a.courseCompletions;
      if (b.discussionContributions !== a.discussionContributions) {
        return b.discussionContributions - a.discussionContributions;
      }
      return a.name.localeCompare(b.name);
    });

    return sorted.map((learner, index) => ({
      ...learner,
      rank: index + 1
    }));
  }, [allLearners, scope, sortKey, sortDir]);

  // Top 3 podium always reflects highest descending performers for the active metric & scope
  const topThree = useMemo(() => {
    const scoped =
      scope === 'tribe' ? allLearners.filter((l) => l.isMyTribe) : [...allLearners];
    return [...scoped]
      .sort((a, b) => {
        const valA =
          sortKey === 'xp'
            ? a.xp
            : sortKey === 'completions'
              ? a.courseCompletions
              : a.discussionContributions;
        const valB =
          sortKey === 'xp'
            ? b.xp
            : sortKey === 'completions'
              ? b.courseCompletions
              : b.discussionContributions;
        if (valB !== valA) return valB - valA;
        return b.xp - a.xp;
      })
      .slice(0, 3);
  }, [allLearners, scope, sortKey]);

  // Current user's true descending rank in the active scope & sort metric
  const myStanding = useMemo(() => {
    const descending = [...(scope === 'tribe' ? allLearners.filter((l) => l.isMyTribe) : allLearners)].sort(
      (a, b) => {
        const valA =
          sortKey === 'xp'
            ? a.xp
            : sortKey === 'completions'
              ? a.courseCompletions
              : a.discussionContributions;
        const valB =
          sortKey === 'xp'
            ? b.xp
            : sortKey === 'completions'
              ? b.courseCompletions
              : b.discussionContributions;
        if (valB !== valA) return valB - valA;
        return b.xp - a.xp;
      }
    );

    const idx = descending.findIndex((l) => l.isCurrentUser);
    const me = idx >= 0 ? descending[idx] : undefined;
    const ahead = idx > 0 ? descending[idx - 1] : undefined;

    let gapLabel = 'Top of this leaderboard';
    if (me && ahead) {
      if (sortKey === 'xp') {
        const diff = Math.max(1, ahead.xp - me.xp + 1);
        gapLabel = `${diff.toLocaleString()} XP to reach #${idx}`;
      } else if (sortKey === 'completions') {
        const diff = Math.max(1, ahead.courseCompletions - me.courseCompletions);
        gapLabel = `${diff} more ${diff === 1 ? 'course' : 'courses'} to match #${idx}`;
      } else {
        const diff = Math.max(1, ahead.discussionContributions - me.discussionContributions);
        gapLabel = `${diff} more ${diff === 1 ? 'contribution' : 'contributions'} to match #${idx}`;
      }
    }

    return {
      rank: idx >= 0 ? idx + 1 : descending.length,
      total: descending.length,
      learner: me,
      gapLabel
    };
  }, [allLearners, scope, sortKey]);

  // Apply search query to the ranked table rows
  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rankedInScope;
    return rankedInScope.filter((row) =>
      `${row.name} ${row.role} ${row.tribeName} ${row.location}`.toLowerCase().includes(q)
    );
  }, [rankedInScope, searchQuery]);

  const handleSortClick = (key: LeaderboardSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const handleJumpToMe = () => {
    setSearchQuery('');
    window.requestAnimationFrame(() => {
      currentUserRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const activeMetricLabel =
    sortKey === 'xp'
      ? 'Total XP'
      : sortKey === 'completions'
        ? 'Course Completions'
        : 'Discussion Contributions';

  return (
    <div className="space-y-6">
      {/* Header & Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight text-balance">
              Global Learner Leaderboard
            </h2>
            <p className="text-sm text-slate-500">
              {scope === 'global'
                ? 'Top VisionBound Academy learners across all partner properties ranked by XP, completed courses, and peer discussions.'
                : `Live standings for ${MY_TRIBE_NAME} — track progress alongside your immediate team.`}
            </p>
          </div>

          {/* Primary Scope Toggle: Global vs My Tribe */}
          <div
            role="tablist"
            aria-label="Leaderboard scope"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'global'}
              onClick={() => setScope('global')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                scope === 'global'
                  ? 'bg-[#192f61] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe size={14} />
              <span>Global</span>
              <span
                className={`font-mono tabular-nums ${
                  scope === 'global' ? 'text-indigo-200' : 'text-slate-400'
                }`}
              >
                {scopeCounts.global}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'tribe'}
              onClick={() => setScope('tribe')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                scope === 'tribe'
                  ? 'bg-[#192f61] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users size={14} />
              <span>My Tribe</span>
              <span
                className={`font-mono tabular-nums ${
                  scope === 'tribe' ? 'text-indigo-200' : 'text-slate-400'
                }`}
              >
                {scopeCounts.tribe}
              </span>
            </button>
          </div>
        </div>

        {/* Ranking Dimension Switcher & Search */}
        <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-400 mr-1">Rank by:</span>
            {(
              [
                { id: 'xp', label: 'Total XP', icon: Zap },
                { id: 'completions', label: 'Course Completions', icon: BookOpen },
                { id: 'discussions', label: 'Discussions', icon: MessageSquare }
              ] as const
            ).map((metric) => {
              const Icon = metric.icon;
              const active = sortKey === metric.id;
              return (
                <button
                  key={metric.id}
                  type="button"
                  onClick={() => {
                    setSortKey(metric.id);
                    setSortDir('desc');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                  }`}
                >
                  <Icon size={13} />
                  <span>{metric.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find learner, role, or tribe..."
              aria-label="Search leaderboard learners"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#192f61]"
            />
          </div>
        </div>
      </div>

      {/* Top 3 Podium Spotlight */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topThree.map((learner, index) => {
          const rank = index + 1;
          const isFirst = rank === 1;
          return (
            <div
              key={learner.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-colors ${
                isFirst
                  ? 'bg-[#192f61] text-white border-[#192f61]'
                  : 'bg-white text-slate-900 border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold font-mono tabular-nums ${
                      isFirst ? 'text-amber-300' : rank === 2 ? 'text-slate-500' : 'text-amber-700'
                    }`}
                  >
                    {isFirst ? (
                      <Crown size={15} className="shrink-0" />
                    ) : (
                      <Medal size={15} className="shrink-0" />
                    )}
                    <span>Rank #{rank}</span>
                  </span>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isFirst ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    {learner.streakDays}d streak
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                      isFirst
                        ? 'bg-white/15 text-white border border-white/25'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {learner.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-base font-bold truncate ${
                        isFirst ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {learner.name}
                      {learner.isCurrentUser ? ' (You)' : ''}
                    </h3>
                    <p
                      className={`text-xs truncate mt-0.5 ${
                        isFirst ? 'text-indigo-200' : 'text-slate-500'
                      }`}
                    >
                      {learner.role} · {learner.tribeName}
                    </p>
                  </div>
                </div>
              </div>

              <div
                className={`mt-5 pt-4 border-t grid grid-cols-3 gap-2 font-mono tabular-nums ${
                  isFirst ? 'border-white/15' : 'border-slate-100'
                }`}
              >
                <div>
                  <span
                    className={`block text-[11px] font-sans ${
                      isFirst ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    XP
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      sortKey === 'xp'
                        ? isFirst
                          ? 'text-amber-300'
                          : 'text-[#192f61]'
                        : isFirst
                          ? 'text-white'
                          : 'text-slate-900'
                    }`}
                  >
                    {learner.xp.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span
                    className={`block text-[11px] font-sans ${
                      isFirst ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    Courses
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      sortKey === 'completions'
                        ? isFirst
                          ? 'text-amber-300'
                          : 'text-[#192f61]'
                        : isFirst
                          ? 'text-white'
                          : 'text-slate-900'
                    }`}
                  >
                    {learner.courseCompletions}
                  </span>
                </div>
                <div>
                  <span
                    className={`block text-[11px] font-sans ${
                      isFirst ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    Discussions
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      sortKey === 'discussions'
                        ? isFirst
                          ? 'text-amber-300'
                          : 'text-[#192f61]'
                        : isFirst
                          ? 'text-white'
                          : 'text-slate-900'
                    }`}
                  >
                    {learner.discussionContributions}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Your Standing Strip */}
      {myStanding.learner && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div>
              <span className="block text-xs text-slate-500">
                Your {scope === 'global' ? 'Global' : 'Tribe'} Standing ({activeMetricLabel})
              </span>
              <p className="text-base font-bold text-slate-900 mt-0.5">
                <span className="font-mono tabular-nums text-[#192f61]">
                  #{myStanding.rank}
                </span>{' '}
                <span className="text-sm font-normal text-slate-500 font-mono tabular-nums">
                  of {myStanding.total}
                </span>
                <span aria-hidden="true" className="mx-2 text-slate-300">
                  ·
                </span>
                <span className="text-xs font-medium text-slate-600">{myStanding.gapLabel}</span>
              </p>
            </div>

            <div className="hidden sm:block w-px h-8 bg-slate-200" />

            <div className="flex items-center gap-5 text-xs font-mono tabular-nums">
              <div>
                <span className="block text-slate-400 font-sans">XP</span>
                <span className="font-bold text-slate-900">
                  {myStanding.learner.xp.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="block text-slate-400 font-sans">Completed</span>
                <span className="font-bold text-slate-900">
                  {myStanding.learner.courseCompletions}
                </span>
              </div>
              <div>
                <span className="block text-slate-400 font-sans">Contributions</span>
                <span className="font-bold text-slate-900">
                  {myStanding.learner.discussionContributions}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleJumpToMe}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:text-[#192f61] hover:border-slate-300 transition-colors whitespace-nowrap shrink-0"
            >
              Locate My Row
            </button>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() =>
                  onNavigateTab(sortKey === 'discussions' ? 'discussions' : 'courses')
                }
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#192f61] text-white hover:bg-[#122247] transition-colors whitespace-nowrap shrink-0"
              >
                {sortKey === 'discussions' ? 'Contribute to Discussions' : 'Complete a Course'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Full Rankings Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy size={16} className="text-[#192f61]" />
            <h3 className="text-sm font-bold text-slate-900">
              {scope === 'global' ? 'Global Academy Standings' : `${MY_TRIBE_NAME} Standings`}
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            Showing {filteredRows.length} of {rankedInScope.length} learners
          </span>
        </div>

        {filteredRows.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">No learners match "{searchQuery}"</p>
            <p className="text-xs text-slate-500">
              Try a different name, role, or switch between Global and My Tribe views.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-2 inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#192f61] bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-6 pr-3 w-16">Rank</th>
                  <th className="py-3 px-3">Learner</th>
                  <th className="py-3 px-3 hidden md:table-cell">Tribe / Property</th>
                  <th className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSortClick('xp')}
                      className={`inline-flex items-center gap-1 hover:text-slate-900 transition-colors whitespace-nowrap ${
                        sortKey === 'xp' ? 'text-[#192f61] font-bold' : ''
                      }`}
                    >
                      <span>XP</span>
                      {sortKey === 'xp' &&
                        (sortDir === 'desc' ? <ArrowDown size={12} /> : <ArrowUp size={12} />)}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSortClick('completions')}
                      className={`inline-flex items-center gap-1 hover:text-slate-900 transition-colors whitespace-nowrap ${
                        sortKey === 'completions' ? 'text-[#192f61] font-bold' : ''
                      }`}
                    >
                      <span>Courses</span>
                      {sortKey === 'completions' &&
                        (sortDir === 'desc' ? <ArrowDown size={12} /> : <ArrowUp size={12} />)}
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-6 text-right">
                    <button
                      type="button"
                      onClick={() => handleSortClick('discussions')}
                      className={`inline-flex items-center gap-1 hover:text-slate-900 transition-colors whitespace-nowrap ${
                        sortKey === 'discussions' ? 'text-[#192f61] font-bold' : ''
                      }`}
                    >
                      <span>Discussions</span>
                      {sortKey === 'discussions' &&
                        (sortDir === 'desc' ? <ArrowDown size={12} /> : <ArrowUp size={12} />)}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    ref={row.isCurrentUser ? currentUserRowRef : undefined}
                    className={`transition-colors ${
                      row.isCurrentUser
                        ? 'bg-indigo-50/60 hover:bg-indigo-50'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3.5 pl-6 pr-3 font-mono tabular-nums font-bold text-slate-700 whitespace-nowrap">
                      {row.rank === 1 ? (
                        <span className="inline-flex items-center gap-1 text-amber-600">
                          <Crown size={14} />
                          <span>#1</span>
                        </span>
                      ) : row.rank === 2 ? (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Medal size={14} />
                          <span>#2</span>
                        </span>
                      ) : row.rank === 3 ? (
                        <span className="inline-flex items-center gap-1 text-amber-700">
                          <Award size={14} />
                          <span>#3</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">#{row.rank}</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                            row.isCurrentUser
                              ? 'bg-[#192f61] text-white'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {row.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {row.name}
                            {row.isCurrentUser && (
                              <span className="text-xs font-semibold text-[#192f61] ml-1.5">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {row.role}
                            <span className="md:hidden"> · {row.tribeName}</span>
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 hidden md:table-cell text-xs text-slate-600 whitespace-nowrap">
                      <span>{row.tribeName}</span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-400">{row.location}</span>
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      <span
                        className={
                          sortKey === 'xp'
                            ? 'font-bold text-[#192f61]'
                            : 'font-semibold text-slate-800'
                        }
                      >
                        {row.xp.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-400 ml-1">XP</span>
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      <span
                        className={
                          sortKey === 'completions'
                            ? 'font-bold text-[#192f61]'
                            : 'font-semibold text-slate-800'
                        }
                      >
                        {row.courseCompletions}
                      </span>
                      <span className="text-xs text-slate-400 ml-1">/ {courses.length}</span>
                    </td>

                    <td className="py-3.5 pl-3 pr-6 text-right font-mono tabular-nums whitespace-nowrap">
                      <span
                        className={
                          sortKey === 'discussions'
                            ? 'font-bold text-[#192f61]'
                            : 'font-semibold text-slate-800'
                        }
                      >
                        {row.discussionContributions}
                      </span>
                      {row.solvedAnswers > 0 && (
                        <span className="text-xs text-emerald-700 ml-1.5">
                          · {row.solvedAnswers} solved
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transparent Scoring Footnote */}
      <p className="text-xs text-slate-500 px-1">
        Standings update live from your Academy activity: earned VisionBound XP, completed courses (+150 XP each), passed quizzes (+40 XP each), and course discussion threads or replies (+35 XP each).
      </p>
    </div>
  );
};

export default GlobalLearnerLeaderboard;
