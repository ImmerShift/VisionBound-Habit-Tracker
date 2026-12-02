import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { ArrowRight, Clock, Plus, X } from 'lucide-react';
import { LearningActivityType, UserCourseProgress } from '../../types';
import { useLMS } from '../../contexts/LMSContext';

interface AcademyAnalyticsDashboardProps {
  progress: UserCourseProgress[];
  userId: string;
  userName: string;
  onOpenCourse: (courseId: string) => void;
  onNotifySaved?: (title: string, subtitle?: string) => void;
}

type TimeRangeDays = 7 | 14 | 30;
type TimeChartMode = 'trend' | 'modality';

const ACTIVITY_META: Record<LearningActivityType, { label: string; color: string }> = {
  video: { label: 'Video Lessons', color: '#192f61' },
  reading: { label: 'Readings', color: '#3b82f6' },
  quiz: { label: 'Quizzes', color: '#16a34a' },
  assignment: { label: 'Assignments', color: '#d97706' },
  live: { label: 'Live Classes', color: '#6366f1' }
};

const ACTIVITY_KEYS: LearningActivityType[] = ['video', 'reading', 'quiz', 'assignment', 'live'];

function formatDurationMinutes(totalMinutes: number): string {
  const rounded = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function shortenCourseTitle(title: string, maxLen = 22): string {
  if (title.length <= maxLen) return title;
  return `${title.slice(0, maxLen - 1).trim()}…`;
}

export const AcademyAnalyticsDashboard: React.FC<AcademyAnalyticsDashboardProps> = ({
  progress,
  userId,
  userName,
  onOpenCourse,
  onNotifySaved
}) => {
  const { courses, enrolledCourseIds, quizAttempts, certificates, learningLogs, logLearningTime } = useLMS();

  const [timeRange, setTimeRange] = useState<TimeRangeDays>(14);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');
  const [timeChartMode, setTimeChartMode] = useState<TimeChartMode>('trend');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(30);
  const [completionScope, setCompletionScope] = useState<'all' | 'active'>('all');

  // Inline study session logger
  const [showLogForm, setShowLogForm] = useState(false);
  const [logCourseId, setLogCourseId] = useState<string>(courses[0]?.id || 'c-001');
  const [logActivityType, setLogActivityType] = useState<LearningActivityType>('video');
  const [logMinutes, setLogMinutes] = useState<number>(25);
  const [logDate, setLogDate] = useState<string>(() => new Date().toISOString().split('T')[0]);

  // Build ordered date buckets for the chosen range
  const dateWindow = useMemo(() => {
    const dates: string[] = [];
    const today = new Date();
    for (let i = timeRange - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, [timeRange]);

  const dateSet = useMemo(() => new Set(dateWindow), [dateWindow]);

  // Filter learning logs by selected timeframe & course
  const filteredLogs = useMemo(() => {
    return learningLogs.filter((entry) => {
      if (!dateSet.has(entry.date)) return false;
      if (selectedCourseId !== 'all' && entry.courseId !== selectedCourseId) return false;
      return true;
    });
  }, [learningLogs, dateSet, selectedCourseId]);

  // Daily time spent series for Recharts Area / Stacked Bar chart
  const dailyTimeSeries = useMemo(() => {
    const map = new Map<
      string,
      {
        date: string;
        label: string;
        total: number;
        video: number;
        reading: number;
        quiz: number;
        assignment: number;
        live: number;
      }
    >();

    dateWindow.forEach((iso) => {
      map.set(iso, {
        date: iso,
        label: formatShortDate(iso),
        total: 0,
        video: 0,
        reading: 0,
        quiz: 0,
        assignment: 0,
        live: 0
      });
    });

    filteredLogs.forEach((entry) => {
      const bucket = map.get(entry.date);
      if (!bucket) return;
      bucket.total += entry.minutes;
      bucket[entry.activityType] += entry.minutes;
    });

    return Array.from(map.values());
  }, [dateWindow, filteredLogs]);

  // Course completion metrics for horizontal BarChart + Progress Ledger
  const courseMetrics = useMemo(() => {
    return courses.map((course) => {
      const totalLessons = course.modules.flatMap((m) => m.lessons).length;
      const doneLessons = progress.find((p) => p.courseId === course.id)?.completedLessonIds.length || 0;
      const completionRate = totalLessons > 0 ? Math.min(100, Math.round((doneLessons / totalLessons) * 100)) : 0;

      const minutesInRange = learningLogs
        .filter((l) => l.courseId === course.id && dateSet.has(l.date))
        .reduce((acc, l) => acc + l.minutes, 0);

      const totalMinutesAllTime = learningLogs
        .filter((l) => l.courseId === course.id)
        .reduce((acc, l) => acc + l.minutes, 0);

      const courseAttempts = quizAttempts.filter((a) => a.courseId === course.id);
      const latestQuizScore = courseAttempts.length > 0 ? courseAttempts[0].scorePercent : null;

      return {
        courseId: course.id,
        title: course.title,
        shortTitle: shortenCourseTitle(course.title, 24),
        category: course.category || 'Academy',
        level: course.level,
        totalLessons,
        doneLessons,
        completionRate,
        minutesInRange,
        totalMinutesAllTime,
        latestQuizScore,
        isEnrolled: enrolledCourseIds.includes(course.id) || doneLessons > 0
      };
    });
  }, [courses, progress, learningLogs, dateSet, quizAttempts, enrolledCourseIds]);

  const completionChartData = useMemo(() => {
    const base =
      completionScope === 'active'
        ? courseMetrics.filter((c) => c.isEnrolled || c.doneLessons > 0)
        : courseMetrics;
    return base.length > 0 ? base : courseMetrics;
  }, [courseMetrics, completionScope]);

  // Modality breakdown for Donut PieChart
  const modalityData = useMemo(() => {
    const totals: Record<LearningActivityType, number> = {
      video: 0,
      reading: 0,
      quiz: 0,
      assignment: 0,
      live: 0
    };
    filteredLogs.forEach((l) => {
      totals[l.activityType] += l.minutes;
    });
    const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);
    return ACTIVITY_KEYS.map((key) => ({
      key,
      name: ACTIVITY_META[key].label,
      color: ACTIVITY_META[key].color,
      minutes: totals[key],
      share: grandTotal > 0 ? Math.round((totals[key] / grandTotal) * 100) : 0
    })).filter((item) => item.minutes > 0);
  }, [filteredLogs]);

  // Executive KPI summaries
  const kpiSummary = useMemo(() => {
    const scopedCourses =
      selectedCourseId === 'all'
        ? courseMetrics
        : courseMetrics.filter((c) => c.courseId === selectedCourseId);

    const totalLessons = scopedCourses.reduce((acc, c) => acc + c.totalLessons, 0);
    const doneLessons = scopedCourses.reduce((acc, c) => acc + c.doneLessons, 0);
    const overallCompletion = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;

    const totalMinutes = filteredLogs.reduce((acc, l) => acc + l.minutes, 0);
    const avgDailyMinutes = Math.round(totalMinutes / Math.max(1, timeRange));
    const activeDays = dailyTimeSeries.filter((d) => d.total > 0).length;
    const goalMetDays = dailyTimeSeries.filter((d) => d.total >= dailyGoalMinutes).length;

    const scopedAttempts =
      selectedCourseId === 'all'
        ? quizAttempts
        : quizAttempts.filter((a) => a.courseId === selectedCourseId);
    const avgQuizScore =
      scopedAttempts.length > 0
        ? Math.round(scopedAttempts.reduce((acc, a) => acc + a.scorePercent, 0) / scopedAttempts.length)
        : null;
    const passedQuizzes = scopedAttempts.filter((a) => a.passed).length;

    const completedCoursesCount = courseMetrics.filter((c) => c.completionRate === 100).length;
    const earnedCertificatesCount = certificates.filter(
      (c) => c.userId === userId || c.userName === userName
    ).length;

    return {
      totalLessons,
      doneLessons,
      overallCompletion,
      totalMinutes,
      avgDailyMinutes,
      activeDays,
      goalMetDays,
      avgQuizScore,
      passedQuizzes,
      totalQuizAttempts: scopedAttempts.length,
      completedCoursesCount,
      earnedCertificatesCount
    };
  }, [
    courseMetrics,
    selectedCourseId,
    filteredLogs,
    timeRange,
    dailyTimeSeries,
    dailyGoalMinutes,
    quizAttempts,
    certificates,
    userId,
    userName
  ]);

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeMinutes = Math.max(5, Math.min(240, Number(logMinutes) || 15));
    logLearningTime({
      date: logDate,
      courseId: logCourseId,
      minutes: safeMinutes,
      activityType: logActivityType
    });
    const courseName = courses.find((c) => c.id === logCourseId)?.title || 'Academy Course';
    if (onNotifySaved) {
      onNotifySaved('Study Session Logged', `${safeMinutes} min recorded for ${courseName}`);
    }
    setShowLogForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Control Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {([7, 14, 30] as TimeRangeDays[]).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setTimeRange(days)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  timeRange === days
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Last {days} Days
              </button>
            ))}
          </div>

          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            aria-label="Filter metrics by course"
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#192f61]"
          >
            <option value="all">All Courses ({courses.length})</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowLogForm((prev) => !prev)}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#192f61] text-white hover:bg-[#13244c] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          {showLogForm ? <X size={14} /> : <Plus size={14} />}
          <span>{showLogForm ? 'Close Logger' : 'Log Study Time'}</span>
        </button>
      </div>

      {/* Inline Study Session Logger */}
      {showLogForm && (
        <form
          onSubmit={handleLogSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-end gap-4"
        >
          <div className="flex-1 min-w-0">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Course</label>
            <select
              value={logCourseId}
              onChange={(e) => setLogCourseId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#192f61]"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full lg:w-44">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Activity Type</label>
            <select
              value={logActivityType}
              onChange={(e) => setLogActivityType(e.target.value as LearningActivityType)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#192f61]"
            >
              {ACTIVITY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {ACTIVITY_META[key].label}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full lg:w-32">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Minutes</label>
            <input
              type="number"
              min={5}
              max={240}
              step={5}
              value={logMinutes}
              onChange={(e) => setLogMinutes(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums text-slate-800 outline-none focus:border-[#192f61]"
            />
          </div>

          <div className="w-full lg:w-40">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Date</label>
            <input
              type="date"
              value={logDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setLogDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums text-slate-800 outline-none focus:border-[#192f61]"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-[#192f61] text-white rounded-lg text-sm font-semibold hover:bg-[#13244c] transition-colors whitespace-nowrap shrink-0"
          >
            Save Entry
          </button>
        </form>
      )}

      {/* Row 1: 4-Column Executive KPI Strip (Single Elevation, Hairline Dividers) */}
      <div className="bg-white border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Course Completion Rate</p>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {kpiSummary.overallCompletion}%
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {kpiSummary.doneLessons} of {kpiSummary.totalLessons} lessons completed
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Time Spent Learning</p>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {formatDurationMinutes(kpiSummary.totalMinutes)}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {kpiSummary.avgDailyMinutes}m daily avg · {kpiSummary.activeDays} active days
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Quiz Mastery Average</p>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {kpiSummary.avgQuizScore !== null ? `${kpiSummary.avgQuizScore}%` : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {kpiSummary.totalQuizAttempts > 0
              ? `${kpiSummary.passedQuizzes} of ${kpiSummary.totalQuizAttempts} assessments passed`
              : 'No quiz attempts recorded'}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Daily Goal Consistency</p>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {kpiSummary.goalMetDays}
            <span className="text-base font-medium text-slate-400"> / {timeRange}d</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {kpiSummary.completedCoursesCount} courses finished · {kpiSummary.earnedCertificatesCount} credentials
          </p>
        </div>
      </div>

      {/* Row 2: Primary Charts — Time Spent Learning (Focal Anchor) + Course Completion Rates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Time Spent Learning Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Time Spent Learning</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily minutes logged over the last {timeRange} days · Target {dailyGoalMinutes}m/day
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setTimeChartMode('trend')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    timeChartMode === 'trend' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Daily Trend
                </button>
                <button
                  type="button"
                  onClick={() => setTimeChartMode('modality')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    timeChartMode === 'modality' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  By Activity
                </button>
              </div>

              <select
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                aria-label="Daily study goal in minutes"
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-mono tabular-nums font-semibold text-slate-700 outline-none focus:border-[#192f61]"
              >
                <option value={15}>Goal 15m</option>
                <option value={30}>Goal 30m</option>
                <option value={45}>Goal 45m</option>
                <option value={60}>Goal 60m</option>
              </select>
            </div>
          </div>

          <div className="w-full h-[280px] flex-1">
            <ResponsiveContainer width="100%" height="100%">
              {timeChartMode === 'trend' ? (
                <AreaChart data={dailyTimeSeries} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="vbStudyMinutesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#192f61" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#192f61" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                    interval={timeRange === 30 ? 4 : timeRange === 14 ? 1 : 0}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v}m`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const row = payload[0].payload;
                      const met = row.total >= dailyGoalMinutes;
                      return (
                        <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-sm text-xs">
                          <p className="font-semibold text-slate-900">{row.label}</p>
                          <p className="font-mono tabular-nums text-sm font-bold text-[#192f61] mt-0.5">
                            {row.total} min logged
                          </p>
                          <p className={`mt-0.5 ${met ? 'text-emerald-700' : 'text-slate-500'}`}>
                            {met
                              ? `Daily goal met (${dailyGoalMinutes}m)`
                              : `${Math.max(0, dailyGoalMinutes - row.total)}m below daily goal`}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <ReferenceLine
                    y={dailyGoalMinutes}
                    stroke="#d97706"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#192f61"
                    strokeWidth={2.2}
                    fill="url(#vbStudyMinutesFill)"
                    activeDot={{ r: 5, fill: '#192f61', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              ) : (
                <BarChart data={dailyTimeSeries} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                    interval={timeRange === 30 ? 4 : timeRange === 14 ? 1 : 0}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v}m`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const row = payload[0].payload;
                      return (
                        <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-sm text-xs space-y-1">
                          <p className="font-semibold text-slate-900 border-b border-slate-100 pb-1">
                            {row.label} · <span className="font-mono tabular-nums">{row.total}m total</span>
                          </p>
                          {ACTIVITY_KEYS.filter((k) => row[k] > 0).map((k) => (
                            <div key={k} className="flex items-center justify-between gap-4">
                              <span className="text-slate-600 flex items-center gap-1.5">
                                <span
                                  className="w-2 h-2 rounded-sm inline-block"
                                  style={{ backgroundColor: ACTIVITY_META[k].color }}
                                />
                                {ACTIVITY_META[k].label}
                              </span>
                              <span className="font-mono tabular-nums font-semibold text-slate-900">
                                {row[k]}m
                              </span>
                            </div>
                          ))}
                          {row.total === 0 && <p className="text-slate-400">No study minutes recorded</p>}
                        </div>
                      );
                    }}
                  />
                  <ReferenceLine
                    y={dailyGoalMinutes}
                    stroke="#d97706"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                  {ACTIVITY_KEYS.map((key, idx) => (
                    <Bar
                      key={key}
                      dataKey={key}
                      stackId="study"
                      fill={ACTIVITY_META[key].color}
                      radius={idx === ACTIVITY_KEYS.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                    />
                  ))}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Clean Inline Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 border-t border-slate-100 text-xs text-slate-500">
            {timeChartMode === 'trend' ? (
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#192f61] inline-block" />
                  Minutes Learned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 border-t border-dashed border-amber-600 inline-block" />
                  Daily Goal ({dailyGoalMinutes}m)
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {ACTIVITY_KEYS.map((key) => (
                  <span key={key} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block"
                      style={{ backgroundColor: ACTIVITY_META[key].color }}
                    />
                    {ACTIVITY_META[key].label}
                  </span>
                ))}
              </div>
            )}
            <span className="font-mono tabular-nums text-slate-600">
              Peak: {Math.max(0, ...dailyTimeSeries.map((d) => d.total))}m / day
            </span>
          </div>
        </div>

        {/* Course Completion Rates Horizontal BarChart */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Course Completion Rates</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any course bar to open curriculum
              </p>
            </div>

            <div className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => setCompletionScope('all')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  completionScope === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setCompletionScope('active')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  completionScope === 'active' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Active
              </button>
            </div>
          </div>

          <div className="w-full h-[280px] flex-1">
            {completionChartData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-sm">
                <p>No courses available to display.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={completionChartData}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 6, bottom: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortTitle"
                    width={132}
                    tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0].payload;
                      return (
                        <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-sm text-xs max-w-[240px]">
                          <p className="font-bold text-slate-900 leading-snug">{item.title}</p>
                          <p className="text-slate-500 mt-0.5">
                            {item.category} · {item.level}
                          </p>
                          <div className="flex items-center justify-between gap-4 mt-2 pt-1.5 border-t border-slate-100 font-mono tabular-nums">
                            <span className="text-slate-600">
                              {item.doneLessons}/{item.totalLessons} lessons
                            </span>
                            <span
                              className={`font-bold ${
                                item.completionRate === 100 ? 'text-emerald-700' : 'text-[#192f61]'
                              }`}
                            >
                              {item.completionRate}%
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="completionRate"
                    barSize={24}
                    radius={[0, 6, 6, 0]}
                    background={{ fill: '#f1f5f9', radius: 6 }}
                    className="cursor-pointer"
                    onClick={(_data, index) => {
                      const target = completionChartData[index];
                      if (target) {
                        onOpenCourse(target.courseId);
                      }
                    }}
                  >
                    {completionChartData.map((entry) => (
                      <Cell
                        key={entry.courseId}
                        fill={
                          entry.completionRate === 100
                            ? '#16a34a'
                            : entry.completionRate > 0
                              ? '#192f61'
                              : '#cbd5e1'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100 text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                Completed (100%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#192f61] inline-block" />
                In Progress
              </span>
            </div>
            <span className="font-mono tabular-nums text-slate-600">
              {kpiSummary.completedCoursesCount}/{courses.length} done
            </span>
          </div>
        </div>
      </div>

      {/* Row 3: Study Breakdown Donut + Course Progress Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Time Breakdown by Learning Modality */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Time by Learning Modality</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution of study effort over the last {timeRange} days
            </p>
          </div>

          {modalityData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <Clock size={26} className="text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No study sessions in this range</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Complete a lesson or log a study session to see your learning modality mix.
              </p>
              <button
                type="button"
                onClick={() => setShowLogForm(true)}
                className="mt-4 px-3.5 py-2 rounded-lg bg-[#192f61] text-white text-xs font-semibold hover:bg-[#13244c] transition-colors"
              >
                Log First Session
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6 flex-1">
              <div className="w-48 h-48 relative shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={modalityData}
                      dataKey="minutes"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {modalityData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || payload.length === 0) return null;
                        const item = payload[0].payload;
                        return (
                          <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-sm text-xs">
                            <p className="font-semibold text-slate-900">{item.name}</p>
                            <p className="font-mono tabular-nums text-slate-600 mt-0.5">
                              {formatDurationMinutes(item.minutes)} ({item.share}%)
                            </p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                    {formatDurationMinutes(kpiSummary.totalMinutes)}
                  </span>
                  <span className="text-[11px] text-slate-400">Total Time</span>
                </div>
              </div>

              <div className="w-full flex-1 divide-y divide-slate-100">
                {modalityData.map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-2.5 text-xs">
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-900 font-semibold">
                      {formatDurationMinutes(item.minutes)}
                      <span className="text-slate-400 font-normal ml-1.5">({item.share}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* High-Density Course Progress Ledger */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Course Progress Breakdown</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lesson completion, logged study time, and latest quiz score per course
              </p>
            </div>
          </div>

          <div className="overflow-x-auto -mx-2 px-2 flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 font-semibold">
                  <th className="py-2.5 pr-3">Course</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Lessons</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Time ({timeRange}d)</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Quiz</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Completion</th>
                  <th className="py-2.5 pl-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {courseMetrics.map((row) => (
                  <tr key={row.courseId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 pr-3 min-w-[180px]">
                      <p className="font-semibold text-slate-900 leading-snug">{row.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {row.category} · {row.level}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                      {row.doneLessons} / {row.totalLessons}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                      {formatDurationMinutes(row.minutesInRange)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs whitespace-nowrap">
                      {row.latestQuizScore !== null ? (
                        <span
                          className={
                            row.latestQuizScore >= 70
                              ? 'text-emerald-700 font-semibold'
                              : 'text-amber-700 font-semibold'
                          }
                        >
                          {row.latestQuizScore}%
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2 justify-end">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              row.completionRate === 100 ? 'bg-emerald-600' : 'bg-[#192f61]'
                            }`}
                            style={{ width: `${row.completionRate}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-900 w-9 text-right">
                          {row.completionRate}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenCourse(row.courseId)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#192f61] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>
                          {row.completionRate === 100
                            ? 'Review'
                            : row.doneLessons > 0
                              ? 'Continue'
                              : 'Start'}
                        </span>
                        <ArrowRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AcademyAnalyticsDashboard;
