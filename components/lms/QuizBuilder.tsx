import React from 'react';
import { CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { QuizConfig, QuizQuestion, QuizQuestionType } from '../../types';

interface QuizBuilderProps {
  questions: QuizQuestion[];
  config?: QuizConfig;
  onChange: (questions: QuizQuestion[], config: QuizConfig) => void;
}

const QuizBuilder: React.FC<QuizBuilderProps> = ({ questions, config, onChange }) => {
  const safeConfig: QuizConfig = {
    passingScore: config?.passingScore ?? 70,
    timeLimitMinutes: config?.timeLimitMinutes,
    maxAttempts: config?.maxAttempts
  };

  const updateConfig = (patch: Partial<QuizConfig>) => {
    onChange(questions, { ...safeConfig, ...patch });
  };

  const addQuestion = (type: QuizQuestionType) => {
    const created: QuizQuestion = {
      id: `q-${Date.now()}`,
      type,
      text: '',
      options:
        type === 'open'
          ? []
          : type === 'true_false'
            ? ['True', 'False']
            : ['Option A', 'Option B'],
      correctIndex: type === 'single' || type === 'true_false' ? 0 : undefined,
      correctIndices: type === 'multiple' ? [0] : undefined,
      sampleAnswer: type === 'open' ? '' : undefined,
      explanation: ''
    };
    onChange([...questions, created], safeConfig);
  };

  const updateQuestion = (qId: string | number, patch: Partial<QuizQuestion>) => {
    onChange(
      questions.map((q) => (q.id === qId ? { ...q, ...patch } : q)),
      safeConfig
    );
  };

  const deleteQuestion = (qId: string | number) => {
    onChange(
      questions.filter((q) => q.id !== qId),
      safeConfig
    );
  };

  const updateOption = (q: QuizQuestion, optIdx: number, value: string) => {
    const nextOptions = q.options.map((opt, idx) => (idx === optIdx ? value : opt));
    updateQuestion(q.id, { options: nextOptions });
  };

  const addOption = (q: QuizQuestion) => {
    updateQuestion(q.id, { options: [...q.options, `Option ${q.options.length + 1}`] });
  };

  const removeOption = (q: QuizQuestion, optIdx: number) => {
    const nextOptions = q.options.filter((_, idx) => idx !== optIdx);
    const nextCorrectIndices = (q.correctIndices || [])
      .filter((idx) => idx !== optIdx)
      .map((idx) => (idx > optIdx ? idx - 1 : idx));
    const nextCorrectIndex =
      q.correctIndex === optIdx ? 0 : q.correctIndex && q.correctIndex > optIdx ? q.correctIndex - 1 : q.correctIndex;
    updateQuestion(q.id, {
      options: nextOptions,
      correctIndex: nextCorrectIndex,
      correctIndices: nextCorrectIndices
    });
  };

  const toggleMultiCorrect = (q: QuizQuestion, optIdx: number) => {
    const current = q.correctIndices || [];
    const next = current.includes(optIdx) ? current.filter((i) => i !== optIdx) : [...current, optIdx];
    updateQuestion(q.id, { correctIndices: next });
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
      {/* Quiz Settings Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-3 border-b border-slate-200">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Passing Score (%)</label>
          <input
            type="number"
            min={10}
            max={100}
            value={safeConfig.passingScore}
            onChange={(e) => updateConfig({ passingScore: Math.min(100, Math.max(10, Number(e.target.value) || 70)) })}
            className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums outline-none focus:border-[#192f61]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Time Limit (mins, optional)</label>
          <input
            type="number"
            min={0}
            max={180}
            value={safeConfig.timeLimitMinutes ?? ''}
            placeholder="No limit"
            onChange={(e) =>
              updateConfig({ timeLimitMinutes: e.target.value ? Math.max(1, Number(e.target.value)) : undefined })
            }
            className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums outline-none focus:border-[#192f61]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Max Attempts (optional)</label>
          <input
            type="number"
            min={0}
            max={20}
            value={safeConfig.maxAttempts ?? ''}
            placeholder="Unlimited"
            onChange={(e) =>
              updateConfig({ maxAttempts: e.target.value ? Math.max(1, Number(e.target.value)) : undefined })
            }
            className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums outline-none focus:border-[#192f61]"
          />
        </div>
      </div>

      {/* Question Items */}
      <div className="space-y-3">
        {questions.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-3">
            No questions yet. Add single-choice, multiple-choice, or open-ended questions below.
          </p>
        ) : (
          questions.map((q, idx) => {
            const qType = q.type || 'single';
            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500 font-mono">Q{idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <select
                      value={qType}
                      onChange={(e) => {
                        const nextType = e.target.value as QuizQuestionType;
                        updateQuestion(q.id, {
                          type: nextType,
                          options:
                            nextType === 'open'
                              ? []
                              : nextType === 'true_false'
                                ? ['True', 'False']
                                : q.options.length && qType !== 'true_false'
                                  ? q.options
                                  : ['Option A', 'Option B'],
                          correctIndex: nextType === 'single' || nextType === 'true_false' ? 0 : undefined,
                          correctIndices: nextType === 'multiple' ? [0] : undefined
                        });
                      }}
                      className="text-xs bg-slate-50 border border-slate-200 rounded-md px-2 py-1 font-medium outline-none"
                    >
                      <option value="single">Single Choice</option>
                      <option value="multiple">Multiple Choice</option>
                      <option value="true_false">True / False</option>
                      <option value="open">Open-Ended</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteQuestion(q.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                      title="Delete question"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={q.text}
                  onChange={(e) => updateQuestion(q.id, { text: e.target.value })}
                  placeholder="Enter question prompt..."
                  className="w-full text-xs font-semibold text-slate-800 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#192f61]"
                />

                {qType === 'true_false' ? (
                  <div className="grid grid-cols-2 gap-2">
                    {['True', 'False'].map((label, optIdx) => {
                      const isCorrect = (q.correctIndex ?? 0) === optIdx;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => updateQuestion(q.id, { correctIndex: optIdx, options: ['True', 'False'] })}
                          className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                            isCorrect
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {isCorrect ? <CheckSquare size={14} /> : <Square size={14} />}
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : qType !== 'open' ? (
                  <div className="space-y-2">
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
                            className={`p-1 rounded transition-colors shrink-0 ${
                              isCorrect ? 'text-emerald-600' : 'text-slate-300 hover:text-slate-500'
                            }`}
                            title={isCorrect ? 'Marked as correct answer' : 'Mark as correct answer'}
                          >
                            {isCorrect ? <CheckSquare size={16} /> : <Square size={16} />}
                          </button>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => updateOption(q, optIdx, e.target.value)}
                            className="flex-1 text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#192f61]"
                          />
                          {q.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removeOption(q, optIdx)}
                              className="text-slate-300 hover:text-red-500 p-1"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => addOption(q)}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 pt-1"
                    >
                      <Plus size={12} />
                      <span>Add Option</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Reference Keywords (comma-separated for auto-check)
                    </label>
                    <input
                      type="text"
                      value={q.sampleAnswer || ''}
                      onChange={(e) => updateQuestion(q.id, { sampleAnswer: e.target.value })}
                      placeholder="e.g. listen, apologize, timeline, follow-up"
                      className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#192f61]"
                    />
                  </div>
                )}

                <input
                  type="text"
                  value={q.explanation || ''}
                  onChange={(e) => updateQuestion(q.id, { explanation: e.target.value })}
                  placeholder="Optional explanation shown after submission..."
                  className="w-full text-xs text-slate-600 border border-slate-100 bg-slate-50 rounded-lg px-2.5 py-1.5 outline-none focus:border-slate-300"
                />
              </div>
            );
          })
        )}
      </div>

      {/* Add Question Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-xs font-semibold text-slate-500">Add Question:</span>
        <button
          type="button"
          onClick={() => addQuestion('single')}
          className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 inline-flex items-center gap-1"
        >
          <Plus size={12} /> Single Choice
        </button>
        <button
          type="button"
          onClick={() => addQuestion('multiple')}
          className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 inline-flex items-center gap-1"
        >
          <Plus size={12} /> Multiple Choice
        </button>
        <button
          type="button"
          onClick={() => addQuestion('true_false')}
          className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 inline-flex items-center gap-1"
        >
          <Plus size={12} /> True / False
        </button>
        <button
          type="button"
          onClick={() => addQuestion('open')}
          className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 inline-flex items-center gap-1"
        >
          <Plus size={12} /> Open-Ended
        </button>
      </div>
    </div>
  );
};

export default QuizBuilder;
