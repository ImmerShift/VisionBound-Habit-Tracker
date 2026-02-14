
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, X, ArrowRight, PenLine, RotateCw, Layout, Layers, AlertTriangle, Play, PlusCircle } from 'lucide-react';
import JournalModal from './components/JournalModal';
import ActiveHabitCard from './components/ActiveHabitCard';
import HotTipCard from './components/HotTipCard';
import CardSorter from './components/CardSorter';
import { CardData, ActiveHabit, AppMode } from './types';
import { CARDS } from './constants';
import { LEADERSHIP_CARDS } from './data/leadershipCards';
import { useHabitContext } from './contexts/HabitContext';

const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

interface DailyFocusViewProps {
  onLogSuccess?: (logData?: any) => void;
  journalIntent?: {
    card: CardData;
    situation: string;
    script: string;
  } | null;
  appMode?: AppMode;
  focusArea?: string | null;
  // Props kept for compatibility but overridden by Context internally where appropriate
  activeHabits?: ActiveHabit[]; 
  onUpdateHabits?: (habits: ActiveHabit[]) => void;
  hasCompletedAssessment: boolean;
  onUpdateAssessmentStatus: (status: boolean) => void;
}

const DailyFocusView: React.FC<DailyFocusViewProps> = ({ 
  onLogSuccess, 
  journalIntent, 
  appMode = 'service',
  focusArea,
  hasCompletedAssessment,
  onUpdateAssessmentStatus
}) => {
  // Access Context
  const { serviceHabits, setServiceHabits, leadershipHabits, setLeadershipHabits, updateHabit } = useHabitContext();

  // Determine current habits based on mode
  const currentHabits = appMode === 'service' ? serviceHabits : leadershipHabits;
  const setHabits = appMode === 'service' ? setServiceHabits : setLeadershipHabits;

  // --- STATE ---
  const [activeTab, setActiveTab] = useState<'journal' | 'assessment'>('assessment');
  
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

  // Theme Config based on Mode
  const isLeadership = appMode === 'leadership';
  const theme = {
      primary: isLeadership ? 'bg-amber-600' : 'bg-[#192f61]',
      primaryHover: isLeadership ? 'hover:bg-amber-700' : 'hover:bg-[#122247]',
      text: isLeadership ? 'text-amber-700' : 'text-[#192f61]',
      badge: isLeadership ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700',
      progressGradient: isLeadership ? 'from-amber-600 to-orange-500' : 'from-[#192f61] to-indigo-500'
  };

  const getSortedDeck = () => {
    const sourceDeck = isLeadership ? LEADERSHIP_CARDS : CARDS;
    if (!focusArea) return sourceDeck;
    const priorityCards = sourceDeck.filter(c => c.category === focusArea);
    const otherCards = sourceDeck.filter(c => c.category !== focusArea);
    return [...priorityCards, ...otherCards];
  };

  const sortingDeck = getSortedDeck();

  useEffect(() => {
    if (hasCompletedAssessment) {
        setActiveTab('journal');
    } else {
        setActiveTab('assessment');
    }
  }, [hasCompletedAssessment]);

  useEffect(() => {
    if (journalIntent) {
      initiateJournalFlow(journalIntent.card, true, {
        situation: journalIntent.situation,
        script: journalIntent.script
      });
    }
  }, [journalIntent]);

  const handleAssessmentComplete = (results: { needsWork: CardData[], neutral: CardData[], mastered: CardData[] }) => {
    const newHabits: ActiveHabit[] = results.needsWork.map(card => ({
        ...card,
        streak: 0,
        todayLogged: false
    }));

    if (newHabits.length === 0) {
        const fallbackSource = results.neutral.length > 0 ? results.neutral : sortingDeck;
        const fallbackCards = fallbackSource.slice(0, 3);
        fallbackCards.forEach(card => {
             newHabits.push({ ...card, streak: 0, todayLogged: false });
        });
    }

    setHabits(newHabits);
    onUpdateAssessmentStatus(true);
    setActiveTab('journal');
  };

  const handleRetakeAssessment = () => {
      setShowRetakeWarning(true);
  };

  const confirmRetake = () => {
      onUpdateAssessmentStatus(false);
      setHabits([]);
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
    const existingHabit = currentHabits.find(h => h.id === card.id);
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
        const updatedHabit = { ...selectedHabit, todayLogged: true, streak: selectedHabit.streak + 1 };
        updateHabit(updatedHabit, appMode);
        
        // Pass log data up if needed by App.tsx logic (streak calc etc)
        if (onLogSuccess) {
            onLogSuccess({ 
                card: selectedHabit, 
                text: "Journal Entry via Mirror" 
            });
        }
    }
    setIsJournalOpen(false);
  };

  const completedCount = currentHabits.filter(h => h.todayLogged).length;
  const totalCount = currentHabits.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="min-h-full">
        {/* Header Section */}
        <div className="flex flex-col gap-4 mb-6 relative z-30">
            <div className="flex justify-between items-end">
                <div>
                <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${theme.badge}`}>
                        {isLeadership ? 'Leadership' : 'Service'} Mode
                    </span>
                </div>
                <h1 className={`text-2xl font-black ${theme.text} leading-none`}>
                    {activeTab === 'assessment' ? 'Habit Sorting' : 'My Daily Focus'}
                </h1>
                </div>
                {activeTab === 'journal' && totalCount > 0 && (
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
                            ? `${theme.primary} text-white shadow-md` 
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
                            ? `${theme.primary} text-white shadow-md` 
                            : 'text-slate-500 hover:bg-slate-50'
                        }
                    `}
                >
                    <Layers size={14} />
                    <span>Assessment</span>
                </button>
            </div>
        </div>

        <AnimatePresence mode="wait">
            {activeTab === 'assessment' ? (
                <MotionDiv
                    key={`assessment-${appMode}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                >
                    {hasCompletedAssessment && !showRetakeWarning ? (
                        <div className="text-center py-12 bg-white rounded-3xl shadow-sm border border-slate-100">
                            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 size={40} />
                            </div>
                            <h3 className={`text-xl font-bold ${theme.text} mb-2`}>Assessment Complete</h3>
                            <p className="text-slate-500 text-sm mb-8 max-w-xs mx-auto">
                                You have selected {currentHabits.length} habits to focus on. 
                            </p>
                            <div className="flex flex-col gap-3 max-w-xs mx-auto">
                                <button 
                                    onClick={() => setActiveTab('journal')}
                                    className={`w-full py-3 ${theme.primary} text-white rounded-xl font-bold text-sm shadow-lg ${theme.primaryHover}`}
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
                        <div>
                            <CardSorter 
                                cards={sortingDeck} 
                                onComplete={handleAssessmentComplete} 
                            />
                        </div>
                    )}
                </MotionDiv>
            ) : (
            <MotionDiv
                key={`journal-${appMode}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
            >
                {totalCount > 0 && (
                    <div className="mb-8">
                        <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                            <span>Daily Progress</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                            <MotionDiv 
                                className={`h-full bg-gradient-to-r ${theme.progressGradient}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                            />
                        </div>
                    </div>
                )}

                {currentHabits.length > 0 ? (
                    <div className="space-y-4">
                        <AnimatePresence mode="popLayout">
                            {currentHabits.map((habit, index) => (
                                <MotionDiv
                                    key={habit.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <ActiveHabitCard 
                                        habit={habit} 
                                        onLog={() => handleHabitClick(habit)}
                                    />
                                </MotionDiv>
                            ))}
                        </AnimatePresence>

                        {completedCount === totalCount && totalCount > 0 && (
                            <MotionDiv 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-green-50 border border-green-100 rounded-2xl p-6 text-center mt-6"
                            >
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 size={32} />
                                </div>
                                <h3 className="text-lg font-bold text-green-800">All Done for Today!</h3>
                                <p className="text-green-700/80 text-sm">Great job building your streak. Come back tomorrow.</p>
                            </MotionDiv>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-12 px-4 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                            <Layers size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-700 mb-2">No Active Habits</h3>
                        <p className="text-slate-500 text-sm mb-6 max-w-xs mx-auto">
                            Your habit list is currently empty. Complete the assessment to select your focus areas.
                        </p>
                        <button 
                            onClick={() => {
                                onUpdateAssessmentStatus(false);
                                setActiveTab('assessment');
                            }}
                            className={`px-6 py-3 ${theme.primary} text-white rounded-xl font-bold text-sm shadow-md hover:opacity-90 flex items-center gap-2 mx-auto`}
                        >
                            <PlusCircle size={16} />
                            Start Assessment
                        </button>
                    </div>
                )}
            </MotionDiv>
            )}
        </AnimatePresence>

      <AnimatePresence>
          {showRetakeWarning && (
              <div className="fixed inset-0 z-[80] flex items-center justify-center p-6">
                  <MotionDiv 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={() => setShowRetakeWarning(false)}
                  />
                  <MotionDiv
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
                  </MotionDiv>
              </div>
          )}
      </AnimatePresence>

      <AnimatePresence>
        {isPreviewOpen && selectedHabit && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <MotionDiv 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
                    onClick={() => setIsPreviewOpen(false)}
                />
                <MotionDiv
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

                    <MotionDiv 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="flex items-center gap-2 text-white/80 text-xs font-bold uppercase tracking-widest mb-4"
                    >
                        <RotateCw size={14} />
                        <span>Tap Card to Flip</span>
                    </MotionDiv>

                    <div className="w-full aspect-[3/4] mb-8 shadow-2xl rounded-3xl">
                        <HotTipCard 
                            card={selectedHabit}
                            isFlipped={isPreviewFlipped}
                            onClick={() => setIsPreviewFlipped(!isPreviewFlipped)}
                        />
                    </div>

                    <MotionButton
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={proceedToJournal}
                        className={`w-full py-4 bg-white ${theme.text} rounded-2xl font-black text-lg shadow-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-3 group`}
                    >
                        <PenLine size={24} className={`${isLeadership ? 'text-amber-600' : 'text-indigo-600'} group-hover:scale-110 transition-transform`} />
                        <span>Start Journal Entry</span>
                        <ArrowRight size={20} className="text-slate-300 group-hover:text-slate-500 group-hover:translate-x-1 transition-all" />
                    </MotionButton>
                </MotionDiv>
            </div>
        )}
      </AnimatePresence>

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
