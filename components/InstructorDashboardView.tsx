import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Edit2,
  FileText,
  GraduationCap,
  HelpCircle,
  Paperclip,
  Play,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
  Users,
  Video,
  X
} from 'lucide-react';
import { AssignmentSubmission, Course, Lesson, Module, RubricScores } from '../types';
import { useLMS } from '../contexts/LMSContext';
import { useAuth } from '../contexts/AuthContext';
import { COURSE_IMAGES } from '../data/lmsContent';
import QuizBuilder from './lms/QuizBuilder';
import {
  BatchesManagerTab,
  LMSStatisticsTab,
  MentorshipManagerTab,
  ProgramsManagerTab
} from './lms/InstructorOpsTabs';

type InstructorTab = 'courses' | 'programs' | 'batches' | 'evaluator' | 'mentorship' | 'statistics';

interface InstructorDashboardViewProps {
  initialCourses?: Course[];
  onSaveCourses?: (courses: Course[]) => void;
  submissions?: AssignmentSubmission[];
  onUpdateSubmission?: (submission: AssignmentSubmission) => void;
}

const DEFAULT_RUBRIC: RubricScores = {
  empathy: 22,
  framework: 21,
  actionability: 20,
  clarity: 22
};

const InstructorDashboardView: React.FC<InstructorDashboardViewProps> = () => {
  const { user } = useAuth();
  const { courses, submissions, saveCourse, deleteCourse, gradeAssignment } = useLMS();

  const instructorName = user?.name || 'Sarah Jenkins';

  const [activeTab, setActiveTab] = useState<InstructorTab>('courses');
  const [draftCourse, setDraftCourse] = useState<Course | null>(null);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Evaluator State
  const [evaluatingSubmission, setEvaluatingSubmission] = useState<AssignmentSubmission | null>(null);
  const [rubric, setRubric] = useState<RubricScores>(DEFAULT_RUBRIC);
  const [gradeInput, setGradeInput] = useState<string>('85');
  const [feedbackInput, setFeedbackInput] = useState<string>('');
  const [evalFilter, setEvalFilter] = useState<'all' | 'pending' | 'graded'>('all');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2800);
  };

  /* -------------------- COURSE EDITOR HELPERS -------------------- */
  const handleCreateCourse = () => {
    const newCourse: Course = {
      id: `c-${Date.now()}`,
      title: 'Untitled Course',
      category: 'Service Excellence',
      shortDescription: '',
      description: '',
      thumbnailUrl: COURSE_IMAGES.serviceRecovery,
      level: 'Beginner',
      instructorName,
      instructorRole: 'Lead Instructor',
      enrolledCount: 0,
      rating: 5.0,
      totalDuration: '30 min',
      published: true,
      modules: [
        {
          id: `m-${Date.now()}`,
          title: 'Chapter 1: Foundations',
          description: '',
          lessons: []
        }
      ]
    };
    setDraftCourse(newCourse);
    setExpandedModules({ [newCourse.modules[0].id]: true });
  };

  const handleOpenCourseEditor = (course: Course) => {
    // Deep clone so edits are atomic until Save & Publish
    const clone: Course = JSON.parse(JSON.stringify(course));
    setDraftCourse(clone);
    const expanded: Record<string, boolean> = {};
    clone.modules.forEach((m) => {
      expanded[m.id] = true;
    });
    setExpandedModules(expanded);
  };

  const updateDraft = (updates: Partial<Course>) => {
    setDraftCourse((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const handleAddModule = () => {
    if (!draftCourse) return;
    const newMod: Module = {
      id: `m-${Date.now()}`,
      title: `Chapter ${draftCourse.modules.length + 1}`,
      description: '',
      lessons: []
    };
    updateDraft({ modules: [...draftCourse.modules, newMod] });
    setExpandedModules((prev) => ({ ...prev, [newMod.id]: true }));
  };

  const handleMoveModule = (idx: number, direction: -1 | 1) => {
    if (!draftCourse) return;
    const target = idx + direction;
    if (target < 0 || target >= draftCourse.modules.length) return;
    const next = [...draftCourse.modules];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateDraft({ modules: next });
  };

  const handleAddLesson = (moduleId: string, type: Lesson['type']) => {
    if (!draftCourse) return;
    const newLesson: Lesson = {
      id: `l-${Date.now()}`,
      title:
        type === 'quiz'
          ? 'New Knowledge Check'
          : type === 'assignment'
          ? 'New Written Assignment'
          : type === 'live'
          ? 'New Live Class'
          : 'New Lesson',
      type,
      duration: type === 'live' ? '45 min' : '5 min',
      textContent: type === 'text' ? '### Lesson Overview\n\nWrite your lesson content here...' : undefined,
      assignmentPrompt: type === 'assignment' ? 'Describe the assignment expectations clearly...' : undefined,
      allowFileUpload: type === 'assignment' ? true : undefined,
      quiz: type === 'quiz' ? [] : undefined,
      quizConfig: type === 'quiz' ? { passingScore: 70 } : undefined
    };

    updateDraft({
      modules: draftCourse.modules.map((m) =>
        m.id === moduleId ? { ...m, lessons: [...m.lessons, newLesson] } : m
      )
    });
    setExpandedModules((prev) => ({ ...prev, [moduleId]: true }));
  };

  const handleUpdateLesson = (moduleId: string, lessonId: string, patch: Partial<Lesson>) => {
    if (!draftCourse) return;
    updateDraft({
      modules: draftCourse.modules.map((m) =>
        m.id === moduleId
          ? { ...m, lessons: m.lessons.map((l) => (l.id === lessonId ? { ...l, ...patch } : l)) }
          : m
      )
    });
  };

  const handleMoveLesson = (moduleId: string, idx: number, direction: -1 | 1) => {
    if (!draftCourse) return;
    updateDraft({
      modules: draftCourse.modules.map((m) => {
        if (m.id !== moduleId) return m;
        const target = idx + direction;
        if (target < 0 || target >= m.lessons.length) return m;
        const next = [...m.lessons];
        [next[idx], next[target]] = [next[target], next[idx]];
        return { ...m, lessons: next };
      })
    });
  };

  const handleDeleteLesson = (moduleId: string, lessonId: string) => {
    if (!draftCourse) return;
    updateDraft({
      modules: draftCourse.modules.map((m) =>
        m.id === moduleId ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) } : m
      )
    });
  };

  const handleSaveCourse = () => {
    if (!draftCourse) return;
    saveCourse(draftCourse);
    setDraftCourse(null);
    showToast(`"${draftCourse.title}" saved and synced live to Academy.`);
  };

  /* -------------------- RUBRIC EVALUATOR HELPERS -------------------- */
  const handleSelectSubmission = (sub: AssignmentSubmission) => {
    setEvaluatingSubmission(sub);
    const nextRubric = sub.rubricScores || DEFAULT_RUBRIC;
    setRubric(nextRubric);
    const total = sub.grade ?? nextRubric.empathy + nextRubric.framework + nextRubric.actionability + nextRubric.clarity;
    setGradeInput(String(total));
    setFeedbackInput(sub.feedback || '');
  };

  const updateRubricCriterion = (key: keyof RubricScores, val: number) => {
    const next = { ...rubric, [key]: val };
    setRubric(next);
    setGradeInput(String(next.empathy + next.framework + next.actionability + next.clarity));
  };

  const composeRubricFeedback = () => {
    const total = rubric.empathy + rubric.framework + rubric.actionability + rubric.clarity;
    const strengths: string[] = [];
    const improvements: string[] = [];

    if (rubric.empathy >= 20) strengths.push('Strong empathetic ownership and calm guest-first tone.');
    else improvements.push('Lead with a warmer, more direct acknowledgment of the guest\'s feelings.');

    if (rubric.framework >= 20) strengths.push('Accurate application of the core VisionBound protocol.');
    else improvements.push('Make sure each step of the framework is visibly addressed in sequence.');

    if (rubric.actionability >= 20) strengths.push('Clear, realistic recovery steps with concrete timelines.');
    else improvements.push('Include specific timeframes and follow-up commitments for the resolution.');

    if (rubric.clarity >= 20) strengths.push('Concise, confident phrasing ready for real floor use.');
    else improvements.push('Tighten wording so it sounds natural during a live conversation.');

    const text = [
      `Rubric Score Summary (${total}/100):`,
      strengths.length ? `\nStrengths:\n- ${strengths.join('\n- ')}` : '',
      improvements.length ? `\nNext Focus:\n- ${improvements.join('\n- ')}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    setGradeInput(String(total));
    setFeedbackInput(text);
  };

  const renderLessonIcon = (type: Lesson['type'], size = 15) => {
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
        return <Edit2 size={size} />;
    }
  };

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  const filteredSubmissions = submissions.filter((s) =>
    evalFilter === 'all' ? true : s.status === evalFilter
  );

  return (
    <div className="min-h-full pb-20 max-w-6xl mx-auto space-y-6">
      {/* Toast Banner */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 bg-[#192f61] text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-semibold">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Portal Header & Navigation Tabs (Hidden while inside Course Editor) */}
      {!draftCourse && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Instructor Command Portal</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Author courses, quizzes, programs, cohorts, mentorship slots, and evaluate submissions.
              </p>
            </div>
            <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
              {courses.length} courses · {pendingCount} pending reviews
            </span>
          </div>

          <div className="flex items-center gap-1 pt-4 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'courses', label: 'Courses', icon: BookOpen },
                { id: 'programs', label: 'Programs', icon: GraduationCap },
                { id: 'batches', label: 'Batches', icon: Users },
                { id: 'evaluator', label: pendingCount > 0 ? `Evaluator (${pendingCount})` : 'Evaluator', icon: CheckCircle2 },
                { id: 'mentorship', label: 'Mentorship', icon: Calendar },
                { id: 'statistics', label: 'Statistics', icon: BarChart3 }
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-[#192f61] text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 1: COURSES BUILDER ==================== */}
      {activeTab === 'courses' && !draftCourse && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Course Catalog & Authoring</h2>
              <p className="text-sm text-slate-500">
                3-level hierarchy (Course → Chapter → Lesson) synced live with Student Academy.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateCourse}
              className="bg-[#192f61] text-white px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#122247] whitespace-nowrap shrink-0"
            >
              <Plus size={16} />
              <span>New Course</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const lessonCount = course.modules.flatMap((m) => m.lessons).length;
              return (
                <div key={course.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 flex flex-col">
                  <div className="aspect-[16/9] bg-[#192f61] relative">
                    {course.thumbnailUrl && (
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-slate-500 mb-1">
                      {course.category || 'Academy'} · {course.modules.length} chapters · {lessonCount} lessons
                    </p>
                    <h3 className="font-bold text-slate-900 text-base mb-1">{course.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">
                      {course.shortDescription || 'No summary provided.'}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenCourseEditor(course)}
                        className="flex-1 py-2 bg-[#192f61]/10 text-[#192f61] font-semibold rounded-lg text-xs hover:bg-[#192f61]/15 transition-colors"
                      >
                        Edit Curriculum
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteCourse(course.id);
                          showToast('Course removed.');
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete course"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== COURSE STRUCTURE EDITOR ==================== */}
      {activeTab === 'courses' && draftCourse && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
                <button type="button" onClick={() => setDraftCourse(null)} className="hover:text-[#192f61]">
                  Courses
                </button>
                <span>/</span>
                <span className="text-slate-800">Curriculum Editor</span>
              </div>
              <input
                type="text"
                value={draftCourse.title}
                onChange={(e) => updateDraft({ title: e.target.value })}
                className="text-2xl font-bold text-slate-900 w-full bg-transparent outline-none focus:ring-2 focus:ring-[#192f61]/15 rounded-lg px-2 py-1 -ml-2"
                placeholder="Course Title"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDraftCourse(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleSaveCourse}
                className="bg-[#192f61] text-white px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#122247]"
              >
                <Save size={15} />
                <span>Save & Publish</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left Metadata Column */}
            <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-900 text-sm pb-3 border-b border-slate-100">Course Settings</h3>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Category</label>
                <input
                  type="text"
                  value={draftCourse.category || ''}
                  onChange={(e) => updateDraft({ category: e.target.value })}
                  placeholder="e.g. Service Excellence"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#192f61]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Level</label>
                  <select
                    value={draftCourse.level}
                    onChange={(e) => updateDraft({ level: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-sm bg-white outline-none focus:border-[#192f61]"
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Duration</label>
                  <input
                    type="text"
                    value={draftCourse.totalDuration}
                    onChange={(e) => updateDraft({ totalDuration: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-sm outline-none focus:border-[#192f61]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Short Summary</label>
                <textarea
                  rows={2}
                  value={draftCourse.shortDescription || ''}
                  onChange={(e) => updateDraft({ shortDescription: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-[#192f61]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Full Syllabus (Markdown)</label>
                <textarea
                  rows={5}
                  value={draftCourse.description}
                  onChange={(e) => updateDraft({ description: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-[#192f61]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cover Artwork</label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {[
                    { label: 'Service', url: COURSE_IMAGES.serviceRecovery },
                    { label: 'Leadership', url: COURSE_IMAGES.leadershipVision },
                    { label: 'Coaching', url: COURSE_IMAGES.coachingCulture }
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => updateDraft({ thumbnailUrl: preset.url })}
                      className={`rounded-lg overflow-hidden border-2 text-[10px] font-semibold ${
                        draftCourse.thumbnailUrl === preset.url ? 'border-[#192f61]' : 'border-transparent'
                      }`}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-12 object-cover" />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={draftCourse.thumbnailUrl}
                  onChange={(e) => updateDraft({ thumbnailUrl: e.target.value })}
                  placeholder="Cover image path or URL"
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-[#192f61]"
                />
              </div>
            </div>

            {/* Right Curriculum Builder */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base">
                  Curriculum ({draftCourse.modules.length} Chapters)
                </h3>
                <button
                  type="button"
                  onClick={handleAddModule}
                  className="bg-[#192f61]/10 text-[#192f61] px-3.5 py-2 rounded-lg text-xs font-semibold hover:bg-[#192f61]/15 inline-flex items-center gap-1.5"
                >
                  <Plus size={14} /> Add Chapter
                </button>
              </div>

              {draftCourse.modules.map((mod, mIdx) => (
                <div key={mod.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                      className="p-1 text-slate-500 hover:bg-slate-200 rounded"
                    >
                      {expandedModules[mod.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </button>
                    <span className="text-xs font-mono font-bold text-slate-400">0{mIdx + 1}</span>
                    <input
                      type="text"
                      value={mod.title}
                      onChange={(e) =>
                        updateDraft({
                          modules: draftCourse.modules.map((item) =>
                            item.id === mod.id ? { ...item, title: e.target.value } : item
                          )
                        })
                      }
                      className="flex-1 bg-transparent font-bold text-sm text-slate-900 outline-none focus:bg-white rounded px-2 py-1"
                    />
                    <button
                      type="button"
                      disabled={mIdx === 0}
                      onClick={() => handleMoveModule(mIdx, -1)}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      title="Move chapter up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={mIdx === draftCourse.modules.length - 1}
                      onClick={() => handleMoveModule(mIdx, 1)}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      title="Move chapter down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft({ modules: draftCourse.modules.filter((item) => item.id !== mod.id) })
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                      title="Delete chapter"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {expandedModules[mod.id] && (
                    <div className="p-4 space-y-3">
                      {mod.lessons.map((lesson, lIdx) => (
                        <div key={lesson.id} className="border border-slate-200 rounded-xl p-3.5 space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="w-7 h-7 rounded-lg bg-[#192f61]/10 text-[#192f61] flex items-center justify-center shrink-0">
                              {renderLessonIcon(lesson.type, 14)}
                            </span>
                            <input
                              type="text"
                              value={lesson.title}
                              onChange={(e) => handleUpdateLesson(mod.id, lesson.id, { title: e.target.value })}
                              className="flex-1 min-w-[160px] text-sm font-semibold text-slate-800 outline-none focus:bg-slate-50 rounded px-2 py-1"
                              placeholder="Lesson Title"
                            />
                            <select
                              value={lesson.type}
                              onChange={(e) =>
                                handleUpdateLesson(mod.id, lesson.id, { type: e.target.value as Lesson['type'] })
                              }
                              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 font-medium outline-none"
                            >
                              <option value="video">Video</option>
                              <option value="text">Article</option>
                              <option value="quiz">Quiz</option>
                              <option value="assignment">Assignment</option>
                              <option value="live">Live Class</option>
                            </select>
                            <input
                              type="text"
                              value={lesson.duration}
                              onChange={(e) => handleUpdateLesson(mod.id, lesson.id, { duration: e.target.value })}
                              className="w-16 text-xs text-center font-mono bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 outline-none"
                            />
                            <button
                              type="button"
                              disabled={lIdx === 0}
                              onClick={() => handleMoveLesson(mod.id, lIdx, -1)}
                              className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                            >
                              <ArrowUp size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={lIdx === mod.lessons.length - 1}
                              onClick={() => handleMoveLesson(mod.id, lIdx, 1)}
                              className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                            >
                              <ArrowDown size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLesson(mod.id, lesson.id)}
                              className="p-1 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>

                          {/* Type-Specific Editor */}
                          {lesson.type === 'video' && (
                            <input
                              type="text"
                              value={lesson.videoUrl || ''}
                              onChange={(e) => handleUpdateLesson(mod.id, lesson.id, { videoUrl: e.target.value })}
                              placeholder="Embed URL (e.g. https://www.youtube.com/embed/...)"
                              className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#192f61]"
                            />
                          )}

                          {lesson.type === 'text' && (
                            <textarea
                              rows={4}
                              value={lesson.textContent || ''}
                              onChange={(e) => handleUpdateLesson(mod.id, lesson.id, { textContent: e.target.value })}
                              placeholder="Markdown article content..."
                              className="w-full text-xs border border-slate-200 rounded-lg p-3 outline-none focus:border-[#192f61]"
                            />
                          )}

                          {lesson.type === 'quiz' && (
                            <QuizBuilder
                              questions={lesson.quiz || []}
                              config={lesson.quizConfig}
                              onChange={(quiz, quizConfig) =>
                                handleUpdateLesson(mod.id, lesson.id, { quiz, quizConfig })
                              }
                            />
                          )}

                          {lesson.type === 'assignment' && (
                            <div className="space-y-2">
                              <textarea
                                rows={3}
                                value={lesson.assignmentPrompt || ''}
                                onChange={(e) =>
                                  handleUpdateLesson(mod.id, lesson.id, { assignmentPrompt: e.target.value })
                                }
                                placeholder="Assignment instructions (Markdown supported)..."
                                className="w-full text-xs border border-slate-200 rounded-lg p-3 outline-none focus:border-[#192f61]"
                              />
                              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={lesson.allowFileUpload !== false}
                                  onChange={(e) =>
                                    handleUpdateLesson(mod.id, lesson.id, { allowFileUpload: e.target.checked })
                                  }
                                  className="rounded border-slate-300"
                                />
                                <span>Allow learners to attach PDF / document files</span>
                              </label>
                            </div>
                          )}

                          {lesson.type === 'live' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50 p-3 rounded-lg border border-slate-200">
                              <input
                                type="url"
                                value={lesson.liveMeetingUrl || ''}
                                onChange={(e) =>
                                  handleUpdateLesson(mod.id, lesson.id, { liveMeetingUrl: e.target.value })
                                }
                                placeholder="Meeting URL (Zoom, Meet)"
                                className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-2 outline-none focus:border-[#192f61]"
                              />
                              <input
                                type="datetime-local"
                                value={lesson.liveDate || ''}
                                onChange={(e) => handleUpdateLesson(mod.id, lesson.id, { liveDate: e.target.value })}
                                className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-2 outline-none focus:border-[#192f61]"
                              />
                            </div>
                          )}
                        </div>
                      ))}

                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">Add Lesson:</span>
                        {(
                          [
                            { type: 'video', label: 'Video' },
                            { type: 'text', label: 'Article' },
                            { type: 'quiz', label: 'Quiz' },
                            { type: 'assignment', label: 'Assignment' },
                            { type: 'live', label: 'Live Class' }
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.type}
                            type="button"
                            onClick={() => handleAddLesson(mod.id, item.type)}
                            className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1"
                          >
                            <Plus size={12} /> {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: PROGRAMS ==================== */}
      {activeTab === 'programs' && (
        <ProgramsManagerTab instructorName={instructorName} onToast={showToast} />
      )}

      {/* ==================== TAB 3: BATCHES ==================== */}
      {activeTab === 'batches' && (
        <BatchesManagerTab instructorName={instructorName} onToast={showToast} />
      )}

      {/* ==================== TAB 4: EVALUATOR DASHBOARD ==================== */}
      {activeTab === 'evaluator' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Assignment Evaluator</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Review written submissions and attached documents using the structured grading rubric.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              {(['all', 'pending', 'graded'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setEvalFilter(status)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize ${
                    evalFilter === status ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="py-12 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <CheckCircle2 size={28} className="mx-auto mb-2 text-slate-400" />
              <p className="font-bold text-slate-800 text-sm">No submissions in this queue</p>
              <p className="text-xs text-slate-500 mt-1">Learner assignment submissions appear here automatically.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Inbox List */}
              <div className="lg:col-span-5 space-y-2.5">
                {filteredSubmissions.map((sub) => {
                  const courseTitle = courses.find((c) => c.id === sub.courseId)?.title || 'Course';
                  const selected = evaluatingSubmission?.id === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handleSelectSubmission(sub)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        selected
                          ? 'border-[#192f61] bg-[#192f61]/5'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-slate-900 text-sm">{sub.userName}</span>
                        <span
                          className={`text-xs font-bold ${
                            sub.status === 'pending' ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {sub.status === 'graded' ? `${sub.grade}/100` : 'Pending'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 truncate">{courseTitle}</p>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                        <span>{new Date(sub.submittedAt).toLocaleDateString()}</span>
                        {sub.attachment && (
                          <span className="inline-flex items-center gap-1 text-indigo-600 font-medium">
                            <Paperclip size={11} /> Attachment
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Rubric Grading Workspace */}
              <div className="lg:col-span-7">
                {evaluatingSubmission ? (
                  <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                    <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{evaluatingSubmission.userName}</h3>
                        <p className="text-xs text-slate-500">
                          {courses.find((c) => c.id === evaluatingSubmission.courseId)?.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEvaluatingSubmission(null)}
                        className="p-1 text-slate-400 hover:text-slate-700"
                       aria-label="Close">
                        <X size={16} />
                      </button>
                    </div>

                    <div className="p-5 space-y-5">
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {evaluatingSubmission.content}
                      </div>

                      {evaluatingSubmission.attachment && (
                        <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 bg-white text-xs">
                          <span className="inline-flex items-center gap-2 font-semibold text-slate-800 truncate">
                            <Paperclip size={14} className="text-slate-400" />
                            {evaluatingSubmission.attachment.name}
                          </span>
                          {evaluatingSubmission.attachment.dataUrl && (
                            <a
                              href={evaluatingSubmission.attachment.dataUrl}
                              download={evaluatingSubmission.attachment.name}
                              className="text-indigo-600 font-semibold inline-flex items-center gap-1 hover:underline shrink-0"
                            >
                              <Download size={13} /> Download File
                            </a>
                          )}
                        </div>
                      )}

                      {/* Deterministic 4-Criterion Rubric Matrix */}
                      <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/60">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
                            <SlidersHorizontal size={14} className="text-[#192f61]" />
                            <span>Grading Rubric</span>
                          </span>
                          <button
                            type="button"
                            onClick={composeRubricFeedback}
                            className="text-xs font-semibold text-indigo-700 hover:underline"
                          >
                            Insert Rubric Summary
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(
                            [
                              { key: 'empathy', label: 'Empathy & Tone' },
                              { key: 'framework', label: 'Protocol Accuracy' },
                              { key: 'actionability', label: 'Actionability' },
                              { key: 'clarity', label: 'Clarity & Conciseness' }
                            ] as const
                          ).map((crit) => (
                            <div key={crit.key} className="bg-white border border-slate-200 rounded-lg p-3">
                              <div className="flex justify-between text-xs mb-1.5">
                                <span className="font-semibold text-slate-700">{crit.label}</span>
                                <span className="font-mono tabular-nums font-bold text-[#192f61]">
                                  {rubric[crit.key]}/25
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={25}
                                value={rubric[crit.key]}
                                onChange={(e) => updateRubricCriterion(crit.key, Number(e.target.value))}
                                className="w-full accent-[#192f61]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Final Grade (0–100)</label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={gradeInput}
                            onChange={(e) => setGradeInput(e.target.value)}
                            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums font-bold outline-none focus:border-[#192f61]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Written Feedback</label>
                          <textarea
                            rows={4}
                            value={feedbackInput}
                            onChange={(e) => setFeedbackInput(e.target.value)}
                            placeholder="Write actionable coaching feedback..."
                            className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-[#192f61]"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            gradeAssignment({
                              ...evaluatingSubmission,
                              status: 'graded',
                              grade: Math.min(100, Math.max(0, Number(gradeInput) || 0)),
                              rubricScores: rubric,
                              feedback: feedbackInput.trim() || 'Well done—clear application of the core framework.',
                              gradedAt: new Date().toISOString()
                            });
                            setEvaluatingSubmission(null);
                            showToast('Grade published to learner.');
                          }}
                          className="bg-[#192f61] text-white px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#122247]"
                        >
                          <Save size={15} />
                          <span>Save & Publish Grade</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full min-h-[280px] border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-10 text-center text-slate-500 bg-slate-50/50">
                    <FileText size={28} className="mb-2 text-slate-400" />
                    <p className="text-sm font-semibold text-slate-700">Select a submission to grade</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Review learner responses, download attachments, and score with the 4-criterion rubric.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 5: MENTORSHIP ==================== */}
      {activeTab === 'mentorship' && (
        <MentorshipManagerTab instructorName={instructorName} onToast={showToast} />
      )}

      {/* ==================== TAB 6: STATISTICS ==================== */}
      {activeTab === 'statistics' && <LMSStatisticsTab />}
    </div>
  );
};

export default InstructorDashboardView;
