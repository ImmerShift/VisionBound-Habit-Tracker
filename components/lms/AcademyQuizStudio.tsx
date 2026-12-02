import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  CheckSquare,
  Edit2,
  HelpCircle,
  Play,
  Plus,
  Save,
  Square,
  Trash2
} from 'lucide-react';
import { CustomQuiz, QuizConfig, QuizQuestion } from '../../types';
import { useLMS } from '../../contexts/LMSContext';
import QuizRunner from './QuizRunner';

interface AcademyQuizStudioProps {
  userId: string;
  userName: string;
  onShowToast: (title: string, subtitle?: string) => void;
}

type StudioMode = 'library' | 'builder' | 'take';
type BuilderQuestionMode = 'single' | 'multiple' | 'true_false';

function createDefaultQuestion(type: BuilderQuestionMode): QuizQuestion {
  if (type === 'true_false') {
    return {
      id: `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: 'true_false',
      text: '',
      options: ['True', 'False'],
      correctIndex: 0,
      explanation: ''
    };
  }
  if (type === 'multiple') {
    return {
      id: `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: 'multiple',
      text: '',
      options: ['Option A', 'Option B', 'Option C'],
      correctIndices: [0],
      explanation: ''
    };
  }
  return {
    id: `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type: 'single',
    text: '',
    options: ['Option A', 'Option B', 'Option C'],
    correctIndex: 0,
    explanation: ''
  };
}

export const AcademyQuizStudio: React.FC<AcademyQuizStudioProps> = ({
  userId,
  userName,
  onShowToast
}) => {
  const {
    courses,
    customQuizzes,
    quizAttempts,
    saveCustomQuiz,
    deleteCustomQuiz,
    recordQuizAttempt,
    logLearningTime
  } = useLMS();

  const [mode, setMode] = useState<StudioMode>('library');
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  // Builder draft state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftCourseId, setDraftCourseId] = useState(courses[0]?.id || 'c-001');
  const [draftConfig, setDraftConfig] = useState<QuizConfig>({
    passingScore: 70,
    timeLimitMinutes: undefined,
    maxAttempts: undefined
  });
  const [draftQuestions, setDraftQuestions] = useState<QuizQuestion[]>([]);

  const courseTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    courses.forEach((c) => map.set(c.id, c.title));
    return map;
  }, [courses]);

  const quizTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    customQuizzes.forEach((q) => map.set(q.id, q.title));
    courses.forEach((c) => {
      c.modules.forEach((m) => {
        m.lessons.forEach((l) => {
          if (l.type === 'quiz') map.set(l.id, l.title);
        });
      });
    });
    return map;
  }, [customQuizzes, courses]);

  // Mastery metrics derived directly from LMSProvider's quizAttempts
  const masterySummary = useMemo(() => {
    const totalAttempts = quizAttempts.length;
    const passedAttempts = quizAttempts.filter((a) => a.passed).length;
    const avgScore =
      totalAttempts > 0
        ? Math.round(quizAttempts.reduce((acc, a) => acc + a.scorePercent, 0) / totalAttempts)
        : null;

    const masteredCustomCount = customQuizzes.filter((quiz) =>
      quizAttempts.some((a) => a.lessonId === quiz.id && a.passed)
    ).length;

    return {
      totalAttempts,
      passedAttempts,
      avgScore,
      masteredCustomCount
    };
  }, [quizAttempts, customQuizzes]);

  const filteredQuizzes = useMemo(() => {
    if (courseFilter === 'all') return customQuizzes;
    return customQuizzes.filter((q) => q.courseId === courseFilter);
  }, [customQuizzes, courseFilter]);

  const activeQuiz = useMemo(
    () => customQuizzes.find((q) => q.id === activeQuizId) || null,
    [customQuizzes, activeQuizId]
  );

  // Open new blank quiz draft
  const startNewQuiz = () => {
    setEditingId(null);
    setDraftTitle('');
    setDraftDescription('');
    setDraftCourseId(courses[0]?.id || 'c-001');
    setDraftConfig({ passingScore: 75, timeLimitMinutes: undefined, maxAttempts: undefined });
    setDraftQuestions([createDefaultQuestion('single'), createDefaultQuestion('true_false')]);
    setMode('builder');
  };

  // Load existing quiz into builder
  const startEditQuiz = (quiz: CustomQuiz) => {
    setEditingId(quiz.id);
    setDraftTitle(quiz.title);
    setDraftDescription(quiz.description);
    setDraftCourseId(quiz.courseId);
    setDraftConfig({ ...quiz.config });
    setDraftQuestions(
      quiz.questions.map((q) => ({
        ...q,
        options: [...q.options],
        correctIndices: q.correctIndices ? [...q.correctIndices] : undefined
      }))
    );
    setMode('builder');
  };

  const openTakeQuiz = (quizId: string) => {
    setActiveQuizId(quizId);
    setMode('take');
  };

  // Builder manipulation handlers
  const addQuestion = (type: BuilderQuestionMode) => {
    setDraftQuestions((prev) => [...prev, createDefaultQuestion(type)]);
  };

  const updateQuestion = (qId: string | number, patch: Partial<QuizQuestion>) => {
    setDraftQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, ...patch } : q)));
  };

  const switchQuestionType = (q: QuizQuestion, nextType: BuilderQuestionMode) => {
    if (nextType === 'true_false') {
      updateQuestion(q.id, {
        type: 'true_false',
        options: ['True', 'False'],
        correctIndex: 0,
        correctIndices: undefined
      });
      return;
    }
    const baseOptions =
      q.type === 'true_false' || q.options.length < 2
        ? ['Option A', 'Option B', 'Option C']
        : q.options;
    updateQuestion(q.id, {
      type: nextType,
      options: baseOptions,
      correctIndex: nextType === 'single' ? 0 : undefined,
      correctIndices: nextType === 'multiple' ? [0] : undefined
    });
  };

  const removeQuestion = (qId: string | number) => {
    setDraftQuestions((prev) => prev.filter((q) => q.id !== qId));
  };

  const moveQuestion = (index: number, direction: -1 | 1) => {
    setDraftQuestions((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const updateOption = (q: QuizQuestion, optIdx: number, value: string) => {
    const nextOptions = q.options.map((o, i) => (i === optIdx ? value : o));
    updateQuestion(q.id, { options: nextOptions });
  };

  const addOption = (q: QuizQuestion) => {
    updateQuestion(q.id, { options: [...q.options, `Option ${String.fromCharCode(65 + q.options.length)}`] });
  };

  const removeOption = (q: QuizQuestion, optIdx: number) => {
    if (q.options.length <= 2) return;
    const nextOptions = q.options.filter((_, i) => i !== optIdx);
    const nextCorrectIndex =
      q.correctIndex === optIdx
        ? 0
        : q.correctIndex !== undefined && q.correctIndex > optIdx
          ? q.correctIndex - 1
          : q.correctIndex;
    const nextCorrectIndices = (q.correctIndices || [])
      .filter((i) => i !== optIdx)
      .map((i) => (i > optIdx ? i - 1 : i));
    updateQuestion(q.id, {
      options: nextOptions,
      correctIndex: nextCorrectIndex,
      correctIndices:
        q.type === 'multiple' && nextCorrectIndices.length === 0 ? [0] : nextCorrectIndices
    });
  };

  const toggleMultiCorrect = (q: QuizQuestion, optIdx: number) => {
    const current = q.correctIndices || [];
    const next = current.includes(optIdx) ? current.filter((i) => i !== optIdx) : [...current, optIdx];
    updateQuestion(q.id, { correctIndices: next });
  };

  // Live validation checks for the builder blueprint deck
  const validation = useMemo(() => {
    const hasTitle = draftTitle.trim().length >= 3;
    const hasQuestions = draftQuestions.length > 0;
    const allPromptsFilled =
      hasQuestions && draftQuestions.every((q) => q.text.trim().length > 0);
    const allAnswersValid =
      hasQuestions &&
      draftQuestions.every((q) => {
        const t = q.type || 'single';
        if (t === 'true_false') return q.correctIndex === 0 || q.correctIndex === 1;
        const optionsOk = q.options.length >= 2 && q.options.every((o) => o.trim().length > 0);
        if (!optionsOk) return false;
        if (t === 'multiple') return (q.correctIndices || []).length > 0;
        return typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < q.options.length;
      });

    const multipleChoiceCount = draftQuestions.filter(
      (q) => q.type === 'single' || q.type === 'multiple' || !q.type
    ).length;
    const trueFalseCount = draftQuestions.filter((q) => q.type === 'true_false').length;

    return {
      hasTitle,
      hasQuestions,
      allPromptsFilled,
      allAnswersValid,
      isValid: hasTitle && hasQuestions && allPromptsFilled && allAnswersValid,
      multipleChoiceCount,
      trueFalseCount
    };
  }, [draftTitle, draftQuestions]);

  const handleSaveQuiz = (launchImmediately: boolean) => {
    if (!validation.isValid) return;

    const quizId = editingId || `cq-${Date.now()}`;
    const builtQuiz: CustomQuiz = {
      id: quizId,
      title: draftTitle.trim(),
      description: draftDescription.trim() || 'Custom practice assessment created in Academy Quiz Studio.',
      courseId: draftCourseId,
      createdBy: userName,
      createdAt: editingId
        ? customQuizzes.find((q) => q.id === editingId)?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
      config: draftConfig,
      questions: draftQuestions
    };

    saveCustomQuiz(builtQuiz);
    onShowToast(
      editingId ? 'Quiz Updated' : 'Quiz Saved to Academy',
      `${builtQuiz.title} (${builtQuiz.questions.length} questions)`
    );

    if (launchImmediately) {
      setActiveQuizId(quizId);
      setMode('take');
    } else {
      setMode('library');
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== LIBRARY & MASTERY MODE ==================== */}
      {mode === 'library' && (
        <>
          {/* 4-Column Mastery KPI Strip */}
          <div className="bg-white border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Quiz Mastery Average</p>
              <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
                {masterySummary.avgScore !== null ? `${masterySummary.avgScore}%` : '—'}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                Across {masterySummary.totalAttempts} recorded attempts
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Practice Quizzes Mastered</p>
              <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
                {masterySummary.masteredCustomCount}
                <span className="text-base font-medium text-slate-400"> / {customQuizzes.length}</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Met passing threshold score
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Assessments Passed</p>
              <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
                {masterySummary.passedAttempts}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                {masterySummary.totalAttempts > 0
                  ? `${Math.round((masterySummary.passedAttempts / masterySummary.totalAttempts) * 100)}% pass rate`
                  : 'Take a quiz to track mastery'}
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Quiz Library</p>
              <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
                {customQuizzes.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Multiple-choice & true/false assessments
              </p>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filter quizzes by course"
                className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#192f61]"
              >
                <option value="all">All Courses ({customQuizzes.length})</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={startNewQuiz}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#192f61] text-white hover:bg-[#13244c] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Plus size={15} />
              <span>Create New Quiz</span>
            </button>
          </div>

          {/* Quizzes Grid */}
          {filteredQuizzes.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <HelpCircle size={28} className="mx-auto text-slate-300 mb-3" />
              <h3 className="font-bold text-slate-900">No Quizzes for This Course Yet</h3>
              <p className="text-sm text-slate-500 mt-1">
                Build a custom multiple-choice and true/false quiz to practice and track your mastery.
              </p>
              <button
                type="button"
                onClick={startNewQuiz}
                className="mt-4 px-4 py-2 bg-[#192f61] text-white rounded-lg text-xs font-semibold hover:bg-[#13244c] transition-colors"
              >
                Create First Quiz
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredQuizzes.map((quiz) => {
                const attempts = quizAttempts.filter((a) => a.lessonId === quiz.id);
                const bestScore =
                  attempts.length > 0 ? Math.max(...attempts.map((a) => a.scorePercent)) : null;
                const isMastered = attempts.some((a) => a.passed);
                const mcCount = quiz.questions.filter(
                  (q) => q.type === 'single' || q.type === 'multiple' || !q.type
                ).length;
                const tfCount = quiz.questions.filter((q) => q.type === 'true_false').length;

                return (
                  <div
                    key={quiz.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs text-slate-500">
                          {courseTitleMap.get(quiz.courseId) || 'General Academy'}
                        </p>
                        <span
                          className={`text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                            isMastered
                              ? 'text-emerald-700'
                              : attempts.length > 0
                                ? 'text-amber-700'
                                : 'text-slate-400'
                          }`}
                        >
                          {isMastered && <CheckCircle2 size={13} />}
                          <span>
                            {isMastered
                              ? `Mastered (${bestScore}%)`
                              : attempts.length > 0
                                ? `Best ${bestScore}%`
                                : 'Not attempted'}
                          </span>
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">
                        {quiz.title}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{quiz.description}</p>

                      <p className="text-xs text-slate-500 mt-3 font-mono tabular-nums">
                        {quiz.questions.length} questions · {mcCount} multiple-choice · {tfCount} true/false · Pass ≥ {quiz.config.passingScore}%
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openTakeQuiz(quiz.id)}
                        className="px-4 py-2 rounded-lg bg-[#192f61] text-white text-xs font-semibold hover:bg-[#13244c] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Play size={13} />
                        <span>{attempts.length > 0 ? 'Retake Quiz' : 'Start Quiz'}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEditQuiz(quiz)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <Edit2 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteCustomQuiz(quiz.id);
                            onShowToast('Quiz Removed', quiz.title);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete quiz"
                          aria-label={`Delete ${quiz.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recorded Quiz Mastery Ledger */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">Quiz Mastery History</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All quiz attempts stored in your LMS profile across courses and custom practice quizzes
              </p>
            </div>

            {quizAttempts.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No quiz attempts recorded yet. Launch any quiz above to record your first mastery score.
              </p>
            ) : (
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500 font-semibold">
                      <th className="py-2.5 pr-3">Assessment</th>
                      <th className="py-2.5 px-3">Course</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Correct</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Score</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Status</th>
                      <th className="py-2.5 pl-3 text-right whitespace-nowrap">Completed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {quizAttempts.slice(0, 10).map((att) => (
                      <tr key={att.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pr-3 font-semibold text-slate-900">
                          {quizTitleMap.get(att.lessonId) || `Quiz (${att.lessonId})`}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-500">
                          {courseTitleMap.get(att.courseId) || 'Academy'}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                          {att.correctCount} / {att.totalQuestions}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-xs font-bold text-slate-900 whitespace-nowrap">
                          {att.scorePercent}%
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold inline-flex items-center gap-1 ${
                              att.passed ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {att.passed ? 'Mastered' : 'Retry'}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-right font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                          {new Date(att.completedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* ==================== QUIZ BUILDER MODE ==================== */}
      {mode === 'builder' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMode('library')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Back to Quiz Studio</span>
            </button>
            <p className="text-xs text-slate-500">
              {editingId ? 'Editing saved quiz' : 'New practice quiz'} · Supports Multiple-Choice & True/False
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Stage: Metadata + Question Authoring */}
            <div className="lg:col-span-8 space-y-5">
              {/* Quiz Metadata & Settings */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900">Quiz Details & Passing Criteria</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Quiz Title
                    </label>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="e.g. Front Desk Escalation Mastery Check"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:bg-white focus:border-[#192f61]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Linked Course (tracks course mastery)
                    </label>
                    <select
                      value={draftCourseId}
                      onChange={(e) => setDraftCourseId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:bg-white focus:border-[#192f61]"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Description
                  </label>
                  <input
                    type="text"
                    value={draftDescription}
                    onChange={(e) => setDraftDescription(e.target.value)}
                    placeholder="Briefly describe what concepts this quiz assesses..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:bg-white focus:border-[#192f61]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Passing Score (%)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={draftConfig.passingScore}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          passingScore: Math.min(100, Math.max(10, Number(e.target.value) || 70))
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums outline-none focus:bg-white focus:border-[#192f61]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Time Limit (mins, optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      value={draftConfig.timeLimitMinutes ?? ''}
                      placeholder="No limit"
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          timeLimitMinutes: e.target.value
                            ? Math.max(1, Number(e.target.value))
                            : undefined
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums outline-none focus:bg-white focus:border-[#192f61]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Max Attempts (optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={draftConfig.maxAttempts ?? ''}
                      placeholder="Unlimited"
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          maxAttempts: e.target.value
                            ? Math.max(1, Number(e.target.value))
                            : undefined
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums outline-none focus:bg-white focus:border-[#192f61]"
                    />
                  </div>
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {draftQuestions.map((q, idx) => {
                  const qType: BuilderQuestionMode =
                    q.type === 'true_false'
                      ? 'true_false'
                      : q.type === 'multiple'
                        ? 'multiple'
                        : 'single';

                  return (
                    <div
                      key={q.id}
                      className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold text-slate-500 font-mono tabular-nums">
                          Question {idx + 1}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {/* Segmented Question Type Selector */}
                          <div className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg">
                            {(
                              [
                                { id: 'single', label: 'Multiple Choice' },
                                { id: 'multiple', label: 'Multi-Select' },
                                { id: 'true_false', label: 'True / False' }
                              ] as const
                            ).map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => switchQuestionType(q, t.id)}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                  qType === t.id
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {t.label}
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-0.5 border-l border-slate-200 pl-2">
                            <button
                              type="button"
                              onClick={() => moveQuestion(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                              title="Move up"
                            >
                              <ArrowUp size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveQuestion(idx, 1)}
                              disabled={idx === draftQuestions.length - 1}
                              className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                              title="Move down"
                            >
                              <ArrowDown size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeQuestion(q.id)}
                              className="p-1 text-slate-400 hover:text-red-600"
                              title="Delete question"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={q.text}
                        onChange={(e) => updateQuestion(q.id, { text: e.target.value })}
                        placeholder={
                          qType === 'true_false'
                            ? 'Enter a true or false statement...'
                            : 'Enter your multiple-choice question...'
                        }
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#192f61]"
                      />

                      {qType === 'true_false' ? (
                        <div className="space-y-2">
                          <p className="text-xs text-slate-500">Select the correct answer:</p>
                          <div className="grid grid-cols-2 gap-3">
                            {['True', 'False'].map((label, optIdx) => {
                              const isCorrect = (q.correctIndex ?? 0) === optIdx;
                              return (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={() =>
                                    updateQuestion(q.id, {
                                      correctIndex: optIdx,
                                      options: ['True', 'False']
                                    })
                                  }
                                  className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center justify-between transition-colors ${
                                    isCorrect
                                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-2">
                                    {isCorrect ? (
                                      <CheckCircle2 size={16} className="text-emerald-600" />
                                    ) : (
                                      <Square size={16} className="text-slate-300" />
                                    )}
                                    <span>{label}</span>
                                  </span>
                                  {isCorrect && (
                                    <span className="text-xs font-semibold text-emerald-700">
                                      Correct
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <p className="text-xs text-slate-500">
                            {qType === 'multiple'
                              ? 'Check all correct answers:'
                              : 'Select the single correct answer:'}
                          </p>
                          {q.options.map((opt, optIdx) => {
                            const isCorrect =
                              qType === 'single'
                                ? q.correctIndex === optIdx
                                : (q.correctIndices || []).includes(optIdx);
                            return (
                              <div key={optIdx} className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    qType === 'single'
                                      ? updateQuestion(q.id, { correctIndex: optIdx })
                                      : toggleMultiCorrect(q, optIdx)
                                  }
                                  className={`px-2.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                                    isCorrect
                                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                      : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800'
                                  }`}
                                >
                                  {isCorrect ? <CheckSquare size={14} /> : <Square size={14} />}
                                  <span>{isCorrect ? 'Correct' : 'Mark'}</span>
                                </button>
                                <input
                                  type="text"
                                  value={opt}
                                  onChange={(e) => updateOption(q, optIdx, e.target.value)}
                                  placeholder={`Choice ${optIdx + 1}`}
                                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 outline-none focus:bg-white focus:border-[#192f61]"
                                />
                                {q.options.length > 2 && (
                                  <button
                                    type="button"
                                    onClick={() => removeOption(q, optIdx)}
                                    className="p-1.5 text-slate-400 hover:text-red-600"
                                    title="Remove option"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => addOption(q)}
                            className="text-xs font-semibold text-[#192f61] hover:underline inline-flex items-center gap-1 pt-1"
                          >
                            <Plus size={13} />
                            <span>Add Choice</span>
                          </button>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs text-slate-500 mb-1">
                          Answer Explanation (optional, shown after submission)
                        </label>
                        <input
                          type="text"
                          value={q.explanation || ''}
                          onChange={(e) => updateQuestion(q.id, { explanation: e.target.value })}
                          placeholder="Explain why the correct answer applies..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Question Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-600">Add a Question</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addQuestion('single')}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Plus size={14} />
                    <span>Multiple Choice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addQuestion('multiple')}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Plus size={14} />
                    <span>Multi-Select</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addQuestion('true_false')}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Plus size={14} />
                    <span>True / False</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Control Deck: Live Blueprint & Validation */}
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5 lg:sticky lg:top-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Quiz Blueprint</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Results automatically record into your LMS mastery tracker.
                </p>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500">Total Questions</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900">
                    {draftQuestions.length}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500">Multiple Choice</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-800">
                    {validation.multipleChoiceCount}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500">True / False</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-800">
                    {validation.trueFalseCount}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500">Passing Threshold</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-800">
                    {draftConfig.passingScore}%
                  </span>
                </div>
              </div>

              {/* Validation Checklist */}
              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                <p className="font-semibold text-slate-700">Readiness Check</p>
                {[
                  { ok: validation.hasTitle, label: 'Quiz title (at least 3 characters)' },
                  { ok: validation.hasQuestions, label: 'At least 1 question added' },
                  { ok: validation.allPromptsFilled, label: 'All question prompts written' },
                  { ok: validation.allAnswersValid, label: 'Valid options & correct answers marked' }
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    {item.ok ? (
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle size={14} className="text-amber-500 shrink-0" />
                    )}
                    <span className={item.ok ? 'text-slate-700' : 'text-slate-500'}>{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <button
                  type="button"
                  disabled={!validation.isValid}
                  onClick={() => handleSaveQuiz(true)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#192f61] text-white text-sm font-semibold hover:bg-[#13244c] transition-colors disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                >
                  <Play size={15} />
                  <span>Save & Take Quiz</span>
                </button>
                <button
                  type="button"
                  disabled={!validation.isValid}
                  onClick={() => handleSaveQuiz(false)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                >
                  <Save size={15} />
                  <span>Save to Library</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAKE QUIZ MODE ==================== */}
      {mode === 'take' && activeQuiz && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMode('library')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Back to Quiz Studio</span>
            </button>

            <button
              type="button"
              onClick={() => startEditQuiz(activeQuiz)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50"
            >
              <Edit2 size={13} />
              <span>Edit Quiz</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                {courseTitleMap.get(activeQuiz.courseId) || 'VisionBound Academy'} · Created by {activeQuiz.createdBy}
              </p>
              <h2 className="text-xl font-bold text-slate-900 mt-1">{activeQuiz.title}</h2>
              <p className="text-sm text-slate-500 mt-1">{activeQuiz.description}</p>
            </div>

            <QuizRunner
              courseId={activeQuiz.courseId}
              lessonId={activeQuiz.id}
              userId={userId}
              userName={userName}
              questions={activeQuiz.questions}
              config={activeQuiz.config}
              pastAttempts={quizAttempts.filter((a) => a.lessonId === activeQuiz.id)}
              onRecordAttempt={(attempt) => {
                recordQuizAttempt(attempt);
                logLearningTime({
                  date: new Date().toISOString().split('T')[0],
                  courseId: activeQuiz.courseId,
                  lessonId: activeQuiz.id,
                  minutes: Math.max(5, activeQuiz.questions.length * 2),
                  activityType: 'quiz'
                });
                onShowToast(
                  attempt.passed ? 'Quiz Mastered' : 'Quiz Attempt Recorded',
                  `Score: ${attempt.scorePercent}% (${attempt.correctCount}/${attempt.totalQuestions})`
                );
              }}
              onPass={() => {
                // Attempt & mastery already stored in LMSProvider via onRecordAttempt
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AcademyQuizStudio;
