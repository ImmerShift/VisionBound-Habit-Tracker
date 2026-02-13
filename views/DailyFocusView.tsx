
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, X, ArrowRight, PenLine, RotateCw, Layout, Layers, AlertTriangle, Play } from 'lucide-react';
import JournalModal from '../components/JournalModal';
import ActiveHabitCard from '../components/ActiveHabitCard';
import HotTipCard from '../components/HotTipCard';
import CardSorter from '../components/CardSorter';
import { CardData, ActiveHabit, AppMode, BucketType } from '../types';
import { CARDS } from '../constants';
import { LEADERSHIP_CARDS } from '../data/leadershipCards';

interface DailyFocusViewProps {
  onLogSuccess?: () => void;
  journalIntent?: {
    card: CardData;
    situation: string;
    script: string;
  } | null;
  appMode?: AppMode;
}

const DailyFocusView: React.FC<DailyFocusViewProps> = ({ 
  onLogSuccess, 
  journalIntent, 
  appMode = 'service' 
}) => {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState<'journal' | 'assessment'>('journal');
  const [hasCompletedAssessment, setHasCompletedAssessment] = useState(false);
  const [activeHabits, setActiveHabits] = useState<ActiveHabit[]>([]);
  
  // Warning Modal
  const [showRetakeWarning, setShowRetakeWarning] = useState(false);

  // Modal States
  const [selectedHabit, setSelectedHabit] = useState<ActiveHabit | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false); 
  const [isJournalOpen, setIsJournalOpen] = useState(false); 
  const [isPreviewFlipped, setIsPreviewFlipped] = useState(false);
  
  // AI Handoff State
  const [applicationMode, setApplicationMode] = useState(false);
  const [prefillData, setPrefillData] = useState<{ situation: string; script: string } | undefined>(undefined);

  // Deck for Sorting
  const sourceDeck = appMode === 'leadership' ? LEADERSHIP_CARDS : CARDS;
  // Use a subset for the demo sorter to not be overwhelming
  const sortingDeck = sourceDeck.slice(0, 10); 

  // --- INITIALIZATION ---
  useEffect(() => {
    // If we haven't completed assessment, default to assessment tab
    if (!hasCompletedAssessment && activeHabits.length === 0) {
        setActiveTab('assessment');
    }
  }, [hasCompletedAssessment, activeHabits.length]);

  // Handle AI Handoff
  useEffect(() => {
    if (journalIntent) {
      initiateJournalFlow(journalIntent.card, true, {
        situation: journalIntent.situation,
        script: journalIntent.script
      });
    }
  }, [journalIntent]);

  // --- ACTIONS ---

  const handleAssessmentComplete = (results: { needsWork: CardData[], neutral: CardData[], mastered: CardData[] }) => {
    // Convert 'Needs Work' to Active Habits
    const newHabits: ActiveHabit[] = results.needsWork.map(card => ({
        ...card,
        streak: 0,
        todayLogged: false
    }));

    // If no "Needs Work" selected, fallback to random from Neutral or deck
    if (newHabits.length === 0) {
        const fallback = results.neutral.length > 0 ? results.neutral[0] : sortingDeck[0];
        newHabits.push({ ...fallback, streak: 0, todayLogged: false });
    }

    setActiveHabits(newHabits);
    setHasCompletedAssessment(true);
    setActiveTab('journal');
    
    // Simulate notifying manager
    console.log("Manager Notified: Assessment Complete", results);
  };

  const handleRetakeAssessment = () => {
      setShowRetakeWarning(true);
  };

  const confirmRetake = () => {
      setHasCompletedAssessment(false);
      setActiveHabits([]);
      setActiveTab('assessment');
      setShowRetakeWarning(false);
  };

  const handleHabitClick = (habit: ActiveHabit) => {
    setSelectedHabit(habit);
    setIsPreviewFlipped(false);
    setIsPreviewOpen(true);
    setApplicationMode(false);
    setPrefillData(undefined);
  };

  const initiateJournalFlow = (card: CardData, isAI = false, aiData?: { situation: string; script: string }) => {
    const existingHabit = activeHabits.find(h => h.id === card.id);
    const habitToLog: ActiveHabit = existingHabit || {
      ...card,
      streak: 0,
      todayLogged: false
    };
    
    setSelectedHabit(habitToLog);
    setApplicationMode(isAI);
    setPrefillData(aiData);
    
    if (isAI) {
        setIsJournalOpen(true);
    } else {
        setIsPreviewFlipped(false);
        setIsPreviewOpen(true);
    }
  };

  const proceedToJournal = () => {
    setIsPreviewOpen(false);
    setTimeout(() => {
        setIsJournalOpen(true);
    }, 150);
  };

  const handleJournalSubmit = () => {
    if (selectedHabit) {
        setActiveHabits(prev => prev.map(h => 
            h.id === selectedHabit.id ? { ...h, todayLogged: true, streak: h.streak + 1 } : h
        ));
    }
    setIsJournalOpen(false);
    if (onLogSuccess) onLogSuccess();
  };

  const completedCount = activeHabits.filter(h => h.todayLogged).length;
  const totalCount = activeHabits.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="min-h-full pb-24">
      
      {/* Header Section */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex justify-between items-end">
            <div>
            <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${appMode === 'leadership' ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'}`}>
                    {appMode === 'leadership' ? 'Leadership' : 'Service'} Mode
                </span>
            </div>
            <h1 className="text-2xl font-black text-[#192f61] leading-none">
                {activeTab === 'assessment' ? 'Habit Sorting' : 'My Daily Focus'}
            </h1>
            </div>
            {activeTab === 'journal' && (
                <div className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-xl font-bold text-sm flex items-center gap-1.5 border border-orange-100 shadow-sm">
                    <Zap size={16} className="fill-orange-600" />
                    <span>{completedCount}/{totalCount}</span>
                </div>
            )}
        </div>

        {/* Sub-Navigation */}
        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100 w-fit">
            <button
                onClick={() => setActiveTab('journal')}
                disabled={!hasCompletedAssessment}
                className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all
                    ${activeTab === 'journal' 
                        ? 'bg-[#192f61] text-white shadow-md' 
                        : !hasCompletedAssessment 
                            ? 'text-slate-300 cursor-not-allowed' 
                            : 'text-slate-500 hover:bg-slate-50'
                    }
                `}
            >
                <Layout size={14} />
                <span>My Habits</span>
            </button>
            <button
                onClick={() => setActiveTab('assessment')}
                className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all
                    ${activeTab === 'assessment' 
                        ? 'bg-[#192f61] text-white shadow-md' 
                        : 'text-slate-500 hover:bg-slate-50'
                    }
                `}
            >
                <Layers size={14} />
                <span>Assessment</span>
            </button>
        </div>
      </div>

      {/* CONTENT AREA */}
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: ASSESSMENT SORTER */}
        {activeTab === 'assessment' ? (
             <motion.div
                key="assessment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
             >
                 {hasCompletedAssessment && !showRetakeWarning ? (
                     <div className="text-center py-12 bg-white rounded-3xl shadow-sm border border-slate-100">
                         <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                             <CheckCircle2 size={40} />
                         </div>
                         <h3 className="text-xl font-bold text-[#192f61] mb-2">Assessment Complete</h3>
                         <p className="text-slate-500 text-sm mb-8 max-w-xs mx-auto">
                             You have selected {activeHabits.length} habits to focus on. 
                         </p>
                         <div className="flex flex-col gap-3 max-w-xs mx-auto">
                            <button 
                                onClick={() => setActiveTab('journal')}
                                className="w-full py-3 bg-[#192f61] text-white rounded-xl font-bold text-sm shadow-lg hover:bg-[#122247]"
                            >
                                Go to Daily Focus
                            </button>
                            <button 
                                onClick={handleRetakeAssessment}
                                className="w-full py-3 bg-white text-slate-500 border border-slate-200 rounded-xl font-bold text-sm hover:text-red-500 hover:border-red-200"
                            >
                                Retake Assessment
                            </button>
                         </div>
                     </div>
                 ) : (
                     <CardSorter 
                        cards={sortingDeck} 
                        onComplete={handleAssessmentComplete} 
                    />
                 )}
             </motion.div>
        ) : (

        /* VIEW 2: JOURNAL LIST */
        <motion.div
            key="journal"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
        >
            {/* Progress Bar */}
            <div className="mb-8">
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    <span>Daily Progress</span>
                    <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                        className="h-full bg-gradient-to-r from-[#192f61] to-indigo-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                    />
                </div>
            </div>

            {/* Habits List */}
            <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                    {activeHabits.map((habit, index) => (
                        <motion.div
                            key={habit.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <ActiveHabitCard 
                                habit={habit} 
                                onLog={() => handleHabitClick(habit)}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>

                {completedCount === totalCount && totalCount > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-green-50 border border-green-100 rounded-2xl p-6 text-center mt-6"
                    >
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-green-800">All Done for Today!</h3>
                        <p className="text-green-700/80 text-sm">Great job building your streak. Come back tomorrow.</p>
                    </motion.div>
                )}
            </div>
        </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== MODALS ===================== */}

      {/* 1. WARNING MODAL FOR RETAKE */}
      <AnimatePresence>
          {showRetakeWarning && (
              <div className="fixed inset-0 z-[80] flex items-center justify-center p-6">
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={() => setShowRetakeWarning(false)}
                  />
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative bg-white w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl"
                  >
                      <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                          <AlertTriangle size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 mb-2">Reset Progress?</h3>
                      <p className="text-slate-500 text-sm mb-6">
                          Proceeding will reset your current habit selection and daily progress. You will need to sort the cards again.
                      </p>
                      <div className="flex gap-3">
                          <button 
                            onClick={() => setShowRetakeWarning(false)}
                            className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200"
                          >
                              Cancel
                          </button>
                          <button 
                            onClick={confirmRetake}
                            className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600 shadow-md"
                          >
                              Yes, Reset
                          </button>
                      </div>
                  </motion.div>
              </div>
          )}
      </AnimatePresence>

      {/* 2. CARD PREVIEW MODAL */}
      <AnimatePresence>
        {isPreviewOpen && selectedHabit && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
                    onClick={() => setIsPreviewOpen(false)}
                />
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative z-10 w-full max-w-[320px] flex flex-col items-center"
                >
                    <button 
                        onClick={() => setIsPreviewOpen(false)}
                        className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white transition-colors"
                    >
                        <X size={24} />
                    </button>

                    <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="flex items-center gap-2 text-white/80 text-xs font-bold uppercase tracking-widest mb-4"
                    >
                        <RotateCw size={14} />
                        <span>Tap Card to Flip</span>
                    </motion.div>

                    <div className="w-full aspect-[3/4] mb-8 shadow-2xl rounded-3xl">
                        <HotTipCard 
                            card={selectedHabit}
                            isFlipped={isPreviewFlipped}
                            onClick={() => setIsPreviewFlipped(!isPreviewFlipped)}
                        />
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={proceedToJournal}
                        className="w-full py-4 bg-white text-[#192f61] rounded-2xl font-black text-lg shadow-xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 group"
                    >
                        <PenLine size={24} className="text-indigo-600 group-hover:scale-110 transition-transform" />
                        <span>Start Journal Entry</span>
                        <ArrowRight size={20} className="text-slate-300 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                    </motion.button>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

      {/* 3. JOURNAL MODAL */}
      <JournalModal 
        habit={selectedHabit}
        isOpen={isJournalOpen}
        onClose={() => setIsJournalOpen(false)}
        onSubmit={handleJournalSubmit}
        applicationMode={applicationMode}
        prefillData={prefillData}
      />

    </div>
  );
};

export default DailyFocusView;
