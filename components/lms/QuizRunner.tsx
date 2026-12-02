import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, Clock, HelpCircle, RotateCcw, XCircle, CheckSquare, Square } from 'lucide-react';
import { QuizAttempt, QuizConfig, QuizQuestion } from '../../types';

interface QuizRunnerProps {
  courseId: string;
  lessonId: string;
  userId: string;
  userName: string;
  questions: QuizQuestion[];
  config?: QuizConfig;
  pastAttempts: QuizAttempt[];
  onRecordAttempt: (attempt: QuizAttempt) => void;
  onPass: () => void;
}

type AnswerValue = number | number[] | string;

const QuizRunner: React.FC<QuizRunnerProps> = ({
  courseId,
  lessonId,
  userId,
  userName,
  questions,
  config,
  pastAttempts,
  onRecordAttempt,
  onPass
}) => {
  const passingScore = config?.passingScore ?? 70;
  const timeLimitSeconds = config?.timeLimitMinutes ? config.timeLimitMinutes * 60 : null;
  const maxAttempts = config?.maxAttempts;

  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ scorePercent: number; passed: boolean; correctCount: number } | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(timeLimitSeconds);
  const [timerActive, setTimerActive] = useState<boolean>(Boolean(timeLimitSeconds));

  // Reset when lesson changes
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setSecondsLeft(timeLimitSeconds);
    setTimerActive(Boolean(timeLimitSeconds));
  }, [lessonId, timeLimitSeconds]);

  const evaluateQuestion = useCallback((q: QuizQuestion, answer: AnswerValue | undefined): boolean => {
    const qType = q.type || 'single';
    if (qType === 'single' || qType === 'true_false') {
      return answer === q.correctIndex;
    }
    if (qType === 'multiple') {
      const selected = Array.isArray(answer) ? [...answer].sort() : [];
      const expected = [...(q.correctIndices || [])].sort();
      return selected.length === expected.length && selected.every((v, i) => v === expected[i]);
    }
    // Open-ended: check meaningful length + optional keyword match against sampleAnswer
    const text = typeof answer === 'string' ? answer.trim().toLowerCase() : '';
    if (text.length < 12) return false;
    if (!q.sampleAnswer?.trim()) return true;
    const keywords = q.sampleAnswer
      .toLowerCase()
      .split(/[,;\n]+/)
      .map((k) => k.trim())
      .filter((k) => k.length > 2);
    if (keywords.length === 0) return true;
    return keywords.some((kw) => text.includes(kw));
  }, []);

  const handleSubmit = useCallback(() => {
    if (submitted || questions.length === 0) return;
    let correctCount = 0;
    questions.forEach((q) => {
      if (evaluateQuestion(q, answers[String(q.id)])) {
        correctCount += 1;
      }
    });

    const scorePercent = Math.round((correctCount / questions.length) * 100);
    const passed = scorePercent >= passingScore;

    setSubmitted(true);
    setTimerActive(false);
    setResult({ scorePercent, passed, correctCount });

    const attempt: QuizAttempt = {
      id: `qa-${Date.now()}`,
      courseId,
      lessonId,
      userId,
      userName,
      scorePercent,
      passed,
      totalQuestions: questions.length,
      correctCount,
      completedAt: new Date().toISOString()
    };
    onRecordAttempt(attempt);

    if (passed) {
      onPass();
    }
  }, [submitted, questions, answers, passingScore, courseId, lessonId, userId, userName, evaluateQuestion, onRecordAttempt, onPass]);

  // Countdown timer
  useEffect(() => {
    if (!timerActive || secondsLeft === null || submitted) return;
    if (secondsLeft <= 0) {
      handleSubmit();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive, secondsLeft, submitted, handleSubmit]);

  const handleToggleMulti = (qId: string, optIdx: number) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[qId]) ? (prev[qId] as number[]) : [];
      const next = current.includes(optIdx)
        ? current.filter((i) => i !== optIdx)
        : [...current, optIdx];
      return { ...prev, [qId]: next };
    });
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setSecondsLeft(timeLimitSeconds);
    setTimerActive(Boolean(timeLimitSeconds));
  };

  const answeredCount = questions.filter((q) => {
    const val = answers[String(q.id)];
    if (q.type === 'multiple') return Array.isArray(val) && val.length > 0;
    if (q.type === 'open') return typeof val === 'string' && val.trim().length > 0;
    return typeof val === 'number';
  }).length;

  const attemptsExhausted = Boolean(maxAttempts && pastAttempts.length >= maxAttempts && !pastAttempts.some((a) => a.passed));

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (questions.length === 0) {
    return (
      <div className="p-8 md:p-12 bg-slate-50 text-center">
        <HelpCircle size={28} className="mx-auto text-slate-400 mb-3" />
        <h3 className="font-bold text-slate-800">No Questions Added Yet</h3>
        <p className="text-sm text-slate-500 mt-1">An instructor has not published questions for this quiz yet.</p>
      </div>
    );
  }

  return (
    <div className="w-full p-6 md:p-10 bg-slate-50 border-b border-slate-200">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Quiz Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Knowledge Assessment</h2>
            <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2 font-mono tabular-nums">
              <span>{questions.length} questions</span>
              <span aria-hidden="true">·</span>
              <span>Pass threshold: {passingScore}%</span>
              {maxAttempts && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Attempts: {pastAttempts.length}/{maxAttempts}</span>
                </>
              )}
            </p>
          </div>

          {secondsLeft !== null && !submitted && (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-mono tabular-nums font-semibold shrink-0 ${
                secondsLeft < 60
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <Clock size={15} />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
          )}
        </div>

        {/* Result Banner */}
        {submitted && result && (
          <div
            className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              result.passed
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-3">
              {result.passed ? (
                <CheckCircle2 size={22} className="text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle size={22} className="text-amber-600 shrink-0 mt-0.5" />
              )}
              <div>
                <h3 className="font-bold text-base">
                  {result.passed ? 'Assessment Passed' : 'Passing Score Not Reached'}
                </h3>
                <p className="text-sm opacity-90 mt-0.5 font-mono tabular-nums">
                  Score: {result.scorePercent}% ({result.correctCount} of {questions.length} correct · Required: {passingScore}%)
                </p>
              </div>
            </div>

            {!attemptsExhausted && (
              <button
                type="button"
                onClick={handleRetake}
                className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw size={14} />
                <span>Retake Quiz</span>
              </button>
            )}
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const qKey = String(q.id);
            const qType = q.type || 'single';
            const userVal = answers[qKey];
            const qCorrect = submitted ? evaluateQuestion(q, userVal) : null;

            return (
              <div key={qKey} className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="text-xs text-slate-400 font-medium mb-1">
                      Question {idx + 1} ·{' '}
                      {qType === 'true_false'
                        ? 'True / False'
                        : qType === 'multiple'
                          ? 'Multiple choice (select all)'
                          : qType === 'open'
                            ? 'Open response'
                            : 'Multiple choice'}
                    </p>
                    <p className="font-semibold text-slate-900 text-sm sm:text-base">{q.text}</p>
                  </div>
                  {submitted && (
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        qCorrect ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {qCorrect ? 'Correct' : 'Review'}
                    </span>
                  )}
                </div>

                {qType === 'true_false' && (
                  <div className="grid grid-cols-2 gap-3">
                    {['True', 'False'].map((label, optIdx) => {
                      const isSelected = userVal === optIdx;
                      const isRight = optIdx === (q.correctIndex ?? 0);
                      let style = 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white';
                      if (isSelected) style = 'border-[#192f61] bg-[#192f61]/5 text-[#192f61] font-semibold';
                      if (submitted) {
                        if (isRight) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        else if (isSelected && !isRight) style = 'border-red-400 bg-red-50 text-red-900 font-semibold';
                      }
                      return (
                        <button
                          key={label}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qKey]: optIdx }))}
                          className={`w-full px-4 py-3.5 rounded-lg border text-sm transition-colors flex items-center justify-center gap-2.5 ${style}`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected ? 'border-[#192f61] bg-[#192f61]' : 'border-slate-300'
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {qType === 'single' && (
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = userVal === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let style = 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white';
                      if (isSelected) style = 'border-[#192f61] bg-[#192f61]/5 text-[#192f61] font-semibold';
                      if (submitted) {
                        if (isRight) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        else if (isSelected && !isRight) style = 'border-red-400 bg-red-50 text-red-900 font-semibold';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qKey]: optIdx }))}
                          className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center gap-3 ${style}`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected ? 'border-[#192f61] bg-[#192f61]' : 'border-slate-300'
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {qType === 'multiple' && (
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const selectedArr = Array.isArray(userVal) ? userVal : [];
                      const isSelected = selectedArr.includes(optIdx);
                      const isRight = (q.correctIndices || []).includes(optIdx);
                      let style = 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white';
                      if (isSelected) style = 'border-[#192f61] bg-[#192f61]/5 text-[#192f61] font-semibold';
                      if (submitted) {
                        if (isRight) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        else if (isSelected && !isRight) style = 'border-red-400 bg-red-50 text-red-900 font-semibold';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleToggleMulti(qKey, optIdx)}
                          className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center gap-3 ${style}`}
                        >
                          {isSelected ? (
                            <CheckSquare size={16} className="shrink-0 text-[#192f61]" />
                          ) : (
                            <Square size={16} className="shrink-0 text-slate-400" />
                          )}
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {qType === 'open' && (
                  <div>
                    <textarea
                      disabled={submitted}
                      rows={3}
                      value={typeof userVal === 'string' ? userVal : ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [qKey]: e.target.value }))}
                      placeholder="Write your response clearly..."
                      className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#192f61]/20 focus:border-[#192f61] disabled:bg-slate-50"
                    />
                  </div>
                )}

                {submitted && q.explanation && (
                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit Control */}
        {!submitted && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {answeredCount} of {questions.length} answered
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={answeredCount < questions.length || attemptsExhausted}
              className="bg-[#192f61] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#122247] transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {attemptsExhausted ? 'Maximum Attempts Reached' : 'Submit Assessment'}
            </button>
          </div>
        )}

        {/* Past Attempts History */}
        {pastAttempts.length > 0 && (
          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-xs font-semibold text-slate-500 mb-2">Previous Attempts</h4>
            <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl overflow-hidden">
              {pastAttempts.slice(0, 4).map((att) => (
                <div key={att.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    {new Date(att.completedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="font-semibold text-slate-800">{att.scorePercent}%</span>
                    <span className={att.passed ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                      {att.passed ? 'Passed' : 'Retry'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizRunner;
