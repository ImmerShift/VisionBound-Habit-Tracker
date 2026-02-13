
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X, Send, Sparkles, CheckCircle2, ShieldCheck, HeartHandshake, Tag } from 'lucide-react';
import { ActiveHabit } from '../types';

interface JournalModalProps {
  habit: ActiveHabit | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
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
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'success'>('idle');
  
  // Validation State for Two Things
  const [checks, setChecks] = useState({ solution: false, feeling: false });

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
        setStatus('idle');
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
    
    // Strict validation for application mode
    if (applicationMode && (!checks.solution || !checks.feeling)) return;

    setStatus('analyzing');

    // Simulate AI Latency
    setTimeout(() => {
        setStatus('success');
        
        // Allow success animation to play before closing
        setTimeout(() => {
            onSubmit();
        }, 1500);
    }, 1500);
  };

  const getCoachPrompt = (h: ActiveHabit) => {
      if (applicationMode) return "Record the outcome of applying this principle.";
      
      // Logic based on ID ranges or Category
      if (h.category === 'Foundation') return "Who did you create a positive moment for today?";
      if (h.category === 'Interaction') return "How did using their name/noticing them change the interaction?";
      if (h.category === 'Team') return "Describe the situation where you showed extra care.";
      if (h.category === 'Gratitude') return "What problem did you solve or prevent?";
      if (h.category === 'Self-Care' || h.category === 'Culture') return "How did this habit make you feel today?";

      return "What was the highlight of practicing this habit?";
  };

  const getTitle = (h: ActiveHabit) => h.title || h.text || 'Untitled Habit';

  const getPlaceholder = (h: ActiveHabit) => {
      // Use the actual card text for context, truncated if too long
      const title = getTitle(h);
      const text = title.length > 30 ? title.substring(0, 30) + '...' : title;
      return `Reflecting on: "${text}"...`;
  };

  return (
    <AnimatePresence>
      {isOpen && habit && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]"
          />

          {/* Responsive Modal Container */}
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center pointer-events-none">
              
              <motion.div
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="w-full md:max-w-lg bg-white rounded-t-3xl md:rounded-2xl overflow-hidden shadow-2xl pointer-events-auto h-[85vh] md:h-auto md:max-h-[85vh] flex flex-col"
              >
                {/* Header - REFINED: Uses Category instead of Log # */}
                <div className={`p-6 ${habit.color} text-white shrink-0`}>
                  <div className="flex justify-between items-start mb-2">
                    {/* Category Tag */}
                    <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border border-white/10">
                      {applicationMode ? <Sparkles size={12} /> : <Tag size={12} />}
                      {applicationMode ? 'VisionAI' : habit.category}
                    </div>
                    
                    <button 
                      onClick={onClose}
                      className="p-1.5 hover:bg-white/20 rounded-full transition-colors -mr-2 -mt-2"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  
                  <h2 className="text-xl md:text-2xl font-bold leading-tight pr-4 drop-shadow-sm">
                    {getTitle(habit)}
                  </h2>
                </div>

                {/* Content Area - Scrollable */}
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
                        <h3 className="text-lg font-bold text-slate-800">VisionAI is thinking...</h3>
                        <p className="text-sm text-slate-500">Validating your journal entry against service standards.</p>
                     </div>
                  ) : (
                    <>
                      {/* Two Things Validator (Only in Application Mode) */}
                      {applicationMode && (
                          <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                              <p className="text-xs font-bold text-indigo-800 uppercase tracking-wide mb-3">
                                  Per VisionBound Standards, did you deliver:
                              </p>
                              <div className="space-y-3">
                                  <label className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${checks.solution ? 'bg-white border-green-200 shadow-sm' : 'border-transparent hover:bg-white/50'}`}>
                                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${checks.solution ? 'bg-green-500 border-green-500 text-white' : 'border-indigo-200 bg-white'}`}>
                                          {checks.solution && <CheckCircle2 size={14} />}
                                      </div>
                                      <input 
                                          type="checkbox" 
                                          checked={checks.solution}
                                          onChange={() => setChecks(prev => ({ ...prev, solution: !prev.solution }))}
                                          className="hidden"
                                      />
                                      <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                                          <ShieldCheck size={16} className="text-indigo-500" />
                                          <span>A Solution (I fixed the problem)</span>
                                      </div>
                                  </label>

                                  <label className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${checks.feeling ? 'bg-white border-green-200 shadow-sm' : 'border-transparent hover:bg-white/50'}`}>
                                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${checks.feeling ? 'bg-green-500 border-green-500 text-white' : 'border-indigo-200 bg-white'}`}>
                                          {checks.feeling && <CheckCircle2 size={14} />}
                                      </div>
                                      <input 
                                          type="checkbox" 
                                          checked={checks.feeling}
                                          onChange={() => setChecks(prev => ({ ...prev, feeling: !prev.feeling }))}
                                          className="hidden"
                                      />
                                      <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                                          <HeartHandshake size={16} className="text-rose-500" />
                                          <span>Good Feelings (Treated with dignity)</span>
                                      </div>
                                  </label>
                              </div>
                          </div>
                      )}

                      <div>
                          <p className="text-slate-400 font-bold uppercase tracking-wider text-xs mb-2">Coach's Prompt</p>
                          <p className="text-slate-700 font-medium text-sm leading-relaxed mb-4">
                             {getCoachPrompt(habit)}
                          </p>
                      </div>

                      <div className="relative flex-1 min-h-[160px]">
                        <textarea
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          placeholder={getPlaceholder(habit)}
                          className="w-full h-full min-h-[160px] p-4 pb-12 rounded-xl bg-slate-50 border-none text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none text-base"
                          autoFocus={!applicationMode} // Only autofocus if not pre-filled
                        />
                        <button className="absolute bottom-3 right-3 p-2 bg-white text-slate-400 shadow-sm border border-slate-100 rounded-full hover:text-indigo-500 hover:border-indigo-100 transition-colors">
                            <Mic size={20} />
                        </button>
                      </div>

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
                        <span>{applicationMode ? 'Verify & Log Habit' : 'Submit Log'}</span>
                        <Send size={18} />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default JournalModal;
