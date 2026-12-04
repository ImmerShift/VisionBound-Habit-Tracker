
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Sparkles, CheckCircle2, ShieldCheck, HeartHandshake, Tag, ArrowRight, AlertTriangle } from 'lucide-react';
import { ActiveHabit } from '../types';
import { analyzeJournalEntry, JournalReflectionResponse } from '../services/gemini';
import { useDialog } from '../helpers/useDialog';

const MotionDiv = motion.div as any;

interface JournalModalProps {
  habit: ActiveHabit | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
  applicationMode?: boolean; // New prop for AI flow
  prefillData?: { situation: string; script: string }; // New prop for AI flow
}

const JournalModal: React.FC<JournalModalProps> = ({ 
  habit, 
  isOpen, 
  onClose, 
  onSubmit, 
  applicationMode = false,
  prefillData
}) => {
  const [inputText, setInputText] = useState('');
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'reflection' | 'success'>('idle');
  const [reflection, setReflection] = useState<JournalReflectionResponse | null>(null);
  
  // Validation State for Two Things
  const [checks, setChecks] = useState({ solution: false, feeling: false });
  const dialogRef = useDialog(isOpen && !!habit, onClose);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
        setStatus('idle');
        setReflection(null);
        setChecks({ solution: false, feeling: false });
        
        if (applicationMode && prefillData) {
            const formattedText = `Situation: ${prefillData.situation}\n\nAction Taken: I applied the principle by saying "${prefillData.script}" and...`;
            setInputText(formattedText);
        } else {
            setInputText('');
        }
    }
  }, [isOpen, applicationMode, prefillData]);

  const handleSubmit = async () => {
    if (!inputText.trim()) return;
    if (applicationMode && (!checks.solution || !checks.feeling)) return;

    setStatus('analyzing');

    // Call AI Service
    const habitTitle = habit?.title || 'Habit';
    const result = await analyzeJournalEntry(inputText, habitTitle);
    
    setReflection(result);
    setStatus('reflection');
  };

  const handleConfirmReflection = () => {
      setStatus('success');
      setTimeout(() => {
          onSubmit(inputText);
      }, 1500);
  };

  const getCoachPrompt = (h: ActiveHabit) => {
      if (applicationMode) return "Record the outcome of applying this principle.";
      if (h.category === 'Foundation') return "Who did you create a positive moment for today?";
      if (h.category === 'Interaction') return "How did using their name/noticing them change the interaction?";
      if (h.category === 'Team') return "Describe the situation where you showed extra care.";
      if (h.category === 'Gratitude') return "What problem did you solve or prevent?";
      if (h.category === 'Self-Care' || h.category === 'Culture') return "How did this habit make you feel today?";
      return "What was the highlight of practicing this habit?";
  };

  const getTitle = (h: ActiveHabit) => h.title || h.text || 'Untitled Habit';

  return (
    <AnimatePresence>
      {isOpen && habit && (
        <div key="journal-modal-container">
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]"
          />

          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center pointer-events-none">
              <MotionDiv
                ref={dialogRef}
                role="dialog" aria-modal="true" tabIndex={-1}
                aria-labelledby="journal-title"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="focus:outline-none w-full md:max-w-lg bg-white rounded-t-3xl md:rounded-2xl overflow-hidden shadow-2xl pointer-events-auto h-[85vh] md:h-auto md:max-h-[85vh] flex flex-col"
              >
                {/* Header */}
                <div className={`p-6 ${habit.color} text-white shrink-0`}>
                  <div className="flex justify-between items-start mb-2">
                    <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border border-white/10">
                      {applicationMode ? <Sparkles size={12} /> : <Tag size={12} />}
                      {applicationMode ? 'VisionAI' : habit.category}
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 hover:bg-white/20 rounded-full transition-colors -mr-2 -mt-2">
                      <X size={20} />
                    </button>
                  </div>
                  <h2 id="journal-title" className="text-xl md:text-2xl font-bold leading-tight pr-4 drop-shadow-sm">
                    {getTitle(habit)}
                  </h2>
                </div>

                {/* Content Area */}
                <div className="p-6 bg-white flex flex-col gap-4 overflow-y-auto custom-scrollbar flex-1">
                  
                  {status === 'success' ? (
                     <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300 py-8">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle2 size={48} />
                        </div>
                        <h3 className="text-xl font-bold text-[#192f61] mb-2">Habit Verified!</h3>
                        <p className="text-slate-500 text-sm px-8">Your Vision Coach has validated this entry. Streak incremented.</p>
                     </div>
                  ) : status === 'analyzing' ? (
                     <div className="h-full flex flex-col items-center justify-center text-center py-8">
                        <div className="relative w-16 h-16 mb-4">
                            <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                            <Sparkles className="absolute inset-0 m-auto text-indigo-500 animate-pulse" size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">The Mirror is Reflecting...</h3>
                        <p className="text-sm text-slate-500">Analyzing your entry for integrity and growth.</p>
                     </div>
                  ) : status === 'reflection' && reflection ? (
                     <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-4">
                        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                            <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wide mb-2 flex items-center gap-2">
                                <Sparkles size={14} /> The Mirror
                            </h4>
                            <p className="text-slate-700 text-sm font-medium italic">"{reflection.mirror}"</p>
                        </div>

                        <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl">
                            <h4 className="text-xs font-bold text-orange-800 uppercase tracking-wide mb-2 flex items-center gap-2">
                                <AlertTriangle size={14} /> Blind Spot
                            </h4>
                            <p className="text-slate-700 text-sm">{reflection.blindSpot}</p>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                            <div className="text-xs font-bold text-slate-400 uppercase">Integrity Score</div>
                            <div className="text-xl font-black text-[#192f61]">{reflection.validationScore}/10</div>
                        </div>

                        <button 
                            onClick={handleConfirmReflection}
                            className="w-full py-4 bg-[#192f61] hover:bg-[#122247] text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg mt-4"
                        >
                            <span>Accept & Log</span>
                            <ArrowRight size={18} />
                        </button>
                     </div>
                  ) : (
                    <>
                      {/* Coach Prompt */}
                      <div>
                          <p className="text-slate-400 font-bold uppercase tracking-wider text-xs mb-2">Coach's Prompt</p>
                          <p className="text-slate-700 font-medium text-sm leading-relaxed mb-4">
                             {getCoachPrompt(habit)}
                          </p>
                      </div>

                      {/* Text Input */}
                      <div className="relative flex-1 min-h-[160px]">
                        <textarea
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          placeholder="Reflecting on your experience..."
                          className="w-full h-full min-h-[160px] p-4 rounded-xl bg-slate-50 border-none text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none text-base"
                          autoFocus={!applicationMode}
                        />
                      </div>

                      {/* Application Mode Checks */}
                      {applicationMode && (
                          <div className="flex gap-2">
                              <label className={`flex-1 flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all focus-within:ring-2 focus-within:ring-indigo-500 ${checks.solution ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200'}`}>
                                  <input type="checkbox" checked={checks.solution} onChange={() => setChecks(p => ({...p, solution: !p.solution}))} className="sr-only" />
                                  <ShieldCheck size={16} className={checks.solution ? 'text-green-600' : 'text-slate-300'} />
                                  <span className="text-xs font-bold text-slate-600">Solution</span>
                              </label>
                              <label className={`flex-1 flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all focus-within:ring-2 focus-within:ring-indigo-500 ${checks.feeling ? 'bg-rose-50 border-rose-200' : 'bg-white border-slate-200'}`}>
                                  <input type="checkbox" checked={checks.feeling} onChange={() => setChecks(p => ({...p, feeling: !p.feeling}))} className="sr-only" />
                                  <HeartHandshake size={16} className={checks.feeling ? 'text-rose-600' : 'text-slate-300'} />
                                  <span className="text-xs font-bold text-slate-600">Good Feeling</span>
                              </label>
                          </div>
                      )}

                      <button
                        onClick={handleSubmit}
                        disabled={!inputText.trim() || (applicationMode && (!checks.solution || !checks.feeling))}
                        className={`
                          w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg mt-2 shrink-0
                          ${(!inputText.trim() || (applicationMode && (!checks.solution || !checks.feeling))) 
                            ? 'bg-slate-300 cursor-not-allowed' 
                            : 'bg-[#192f61] hover:bg-[#122247]'}
                          transition-all
                        `}
                      >
                        <span>Analyze with Mirror</span>
                        <Sparkles size={18} />
                      </button>
                    </>
                  )}
                </div>
              </MotionDiv>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default JournalModal;
