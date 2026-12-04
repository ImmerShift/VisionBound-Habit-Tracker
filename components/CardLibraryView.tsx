
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Compass, Layers, X, GraduationCap, School, Check, Flag, Send } from 'lucide-react';
import { CARDS as DEFAULT_SERVICE_CARDS } from '../constants';
import { LEADERSHIP_CARDS } from '../data/leadershipCards';
import { CardData, AppMode, ActiveHabit, FeedbackTicket } from '../types';
import LibraryCard from './LibraryCard';

interface CardLibraryViewProps {
  appMode?: AppMode;
  activeHabits?: ActiveHabit[];
  cards?: CardData[]; 
  onReportIssue?: (targetId: string | number, targetTitle: string, issueType: FeedbackTicket['issueType'], message: string) => Promise<boolean>;
}

// Filters configuration
const SERVICE_FILTERS = ['All', 'Foundation', 'Interaction', 'Empathy', 'Culture'];
const LEADERSHIP_FILTERS = ['All', 'See the Future', 'Engage the Team', 'Reinvent Continuously', 'Value Results & Relationships', 'Embody the Values'];

// Deck Types
type DeckType = 'service' | 'leadership' | 'teachers' | 'students';

// Wrapper component to maintain individual flip state
const LibraryCardWrapper = ({ 
    card, 
    isApplied, 
    isMastered, 
    onReportIssue 
}: { 
    card: CardData, 
    isApplied: boolean, 
    isMastered: boolean,
    onReportIssue?: (targetId: string | number, targetTitle: string, issueType: FeedbackTicket['issueType'], message: string) => Promise<boolean>;
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportType, setReportType] = useState<FeedbackTicket['issueType']>('typo');
  const [reportMessage, setReportMessage] = useState('');

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onReportIssue || !reportMessage.trim()) return;
    // Keep the form and the text if sending failed, so it can be retried.
    if (!(await onReportIssue(card.id, card.title || card.text || 'Card', reportType, reportMessage))) return;
    setReporting(false);
    setReportMessage('');
  };

  return (
    <div className="w-full mx-auto relative group" style={{ paddingBottom: '133.33%' }}>
      <div className="absolute inset-0">
        <LibraryCard 
          card={card} 
          isFlipped={isFlipped} 
          onClick={() => setIsFlipped(!isFlipped)} 
        />
        {/* Mastery/Applied Badges */}
        {(isMastered || isApplied) && (
            <div className="absolute top-2 right-2 z-20 flex gap-1 pointer-events-none">
                {isMastered && (
                    <div className="bg-green-500 text-white p-1 rounded-full shadow-sm" title="Mastered">
                        <Check size={12} strokeWidth={3} />
                    </div>
                )}
                {isApplied && !isMastered && (
                    <div className="bg-indigo-500 text-white p-1 rounded-full shadow-sm" title="In Progress">
                        <Layers size={12} strokeWidth={3} />
                    </div>
                )}
            </div>
        )}
        {/* Report a mistake on this card: on the back, beside the card (a button can't hold another button). */}
        {onReportIssue && isFlipped && !reporting && (
            <button
                type="button"
                onClick={() => setReporting(true)}
                aria-label="Report issue"
                title="Report issue"
                className="absolute bottom-2 right-2 z-20 p-1.5 rounded-full bg-black/20 text-white/70 hover:text-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
                <Flag size={12} />
            </button>
        )}
        {reporting && (
            <form onSubmit={submitReport} className="absolute inset-0 z-30 flex flex-col gap-2 bg-white text-slate-800 rounded-2xl p-3 shadow-lg">
                <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-red-600 flex items-center gap-1"><Flag size={12} /> Report Issue</span>
                    <button type="button" onClick={() => setReporting(false)} aria-label="Close report" className="text-slate-500 hover:text-slate-700"><X size={14} /></button>
                </div>
                <select
                    aria-label="Issue type"
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value as FeedbackTicket['issueType'])}
                    className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded outline-none"
                >
                    <option value="typo">Typo / Spelling</option>
                    <option value="broken_link">Broken Link</option>
                    <option value="disagreement">Content Disagreement</option>
                    <option value="suggestion">Improvement Idea</option>
                </select>
                <textarea
                    aria-label="Describe the issue"
                    value={reportMessage}
                    onChange={(e) => setReportMessage(e.target.value)}
                    maxLength={2000}
                    required
                    placeholder="Describe the issue..."
                    className="flex-1 w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded resize-none outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button type="submit" className="w-full bg-slate-900 text-white text-xs font-bold py-2 rounded hover:bg-slate-800 flex items-center justify-center gap-2">
                    <Send size={10} /> Submit Report
                </button>
            </form>
        )}
      </div>
    </div>
  );
};

const CardLibraryView: React.FC<CardLibraryViewProps> = ({ 
    appMode = 'service', 
    activeHabits = [],
    cards,
    onReportIssue
}) => {
  const [selectedDeck, setSelectedDeck] = useState<DeckType>(appMode as DeckType);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
     if (appMode === 'leadership') setSelectedDeck('leadership');
     else setSelectedDeck('service');
  }, [appMode]);

  // Use Custom Cards if provided (from App state), otherwise fallback to constants
  let activeDeckData = cards || DEFAULT_SERVICE_CARDS;
  let activeFilters = SERVICE_FILTERS;

  if (selectedDeck === 'leadership') {
      activeDeckData = LEADERSHIP_CARDS;
      activeFilters = LEADERSHIP_FILTERS;
  } else if (selectedDeck === 'teachers' || selectedDeck === 'students') {
      // If we had specific datasets for these, we'd swap them here. 
      // For now, assume 'cards' prop might contain them or fallback to default service.
      activeDeckData = cards || DEFAULT_SERVICE_CARDS; 
      activeFilters = SERVICE_FILTERS;
  }

  // --- INTENT SCORING SEARCH LOGIC ---
  const scoredCards = activeDeckData.map(card => {
      let score = 0;
      const term = searchQuery.toLowerCase();
      
      if (!term) return { ...card, score: 1 }; // Default all visible

      const title = (card.title || card.text || '').toLowerCase();
      const desc = (card.description || card.prompt || '').toLowerCase();
      const cat = card.category.toLowerCase();

      // Title match (Highest)
      if (title.includes(term)) score += 10;
      // Category match (High)
      if (cat.includes(term)) score += 5;
      // Description/Prompt match (Medium)
      if (desc.includes(term)) score += 2;
      
      // Intent/Situational Keywords (Basic Implementation)
      if (term.includes('stress') && cat.includes('team')) score += 3;
      if (term.includes('angry') && (cat.includes('empathy') || title.includes('last'))) score += 5;

      return { ...card, score };
  });

  const filteredCards = scoredCards
    .filter(card => {
        const matchesCategory = activeFilter === 'All' || card.category === activeFilter;
        const matchesScore = card.score > 0;
        return matchesCategory && matchesScore;
    })
    .sort((a, b) => b.score - a.score); // Sort by relevance

  // --- MASTERY TIER LOGIC ---
  const getCardStatus = (cardId: string | number) => {
      const habit = activeHabits.find(h => h.id === cardId);
      if (!habit) return { isApplied: false, isMastered: false, streak: 0 };
      return { 
          isApplied: true, 
          isMastered: habit.streak >= 21, // Mastery Threshold
          streak: habit.streak 
      };
  };

  return (
    <div className="min-h-full flex flex-col relative w-full">
      {/* STICKY HEADER SECTION - Updated Alignment */}
      <div className="sticky top-0 z-40 bg-slate-50 border-b border-slate-200 shadow-sm pt-4 md:pt-8 pb-3 md:pb-4 px-4 md:px-10">
          <div className="max-w-7xl mx-auto">
            {/* Title and Search Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-4 mb-4 md:mb-6">
                <div className="flex-1">
                    <h1 className="text-xl md:text-3xl font-black text-[#192f61]">
                        VisionBound Library
                    </h1>
                    <p className="text-slate-500 font-medium text-xs md:text-sm hidden md:block">
                        Browse the complete collection of principles.
                    </p>
                </div>

                {/* Search Bar - Anchored Right */}
                <div className="relative w-full md:w-auto md:min-w-[320px]">
                    <input 
                        type="text" 
                        aria-label={`Search ${selectedDeck} cards`}
                        placeholder={`Search ${selectedDeck} (e.g. "team stress")...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-9 py-2 md:py-2.5 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-[#192f61] focus:border-transparent outline-none shadow-sm transition-all"
                    />
                    <Search size={16} className="absolute left-3 top-2.5 md:top-3 text-slate-400" />
                    {searchQuery && (
                        <button 
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-3 top-2.5 md:top-3 text-slate-300 hover:text-slate-500"
                        >
                        <X size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* DECK SELECTOR */}
            <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
                <button 
                    onClick={() => { setSelectedDeck('service'); setActiveFilter('All'); }}
                    className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all border ${selectedDeck === 'service' ? 'bg-[#192f61] text-white border-[#192f61] shadow-md' : 'bg-white text-slate-500 border-slate-200'}`}
                >
                    <Layers size={14} />
                    Service
                </button>
                <button 
                    onClick={() => { setSelectedDeck('leadership'); setActiveFilter('All'); }}
                    className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all border ${selectedDeck === 'leadership' ? 'bg-[#192f61] text-white border-[#192f61] shadow-md' : 'bg-white text-slate-500 border-slate-200'}`}
                >
                    <Compass size={14} />
                    Leadership
                </button>
                <button 
                    onClick={() => { setSelectedDeck('teachers'); setActiveFilter('All'); }}
                    className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all border ${selectedDeck === 'teachers' ? 'bg-[#192f61] text-white border-[#192f61] shadow-md' : 'bg-white text-slate-500 border-slate-200'}`}
                >
                    <School size={14} />
                    Teachers
                </button>
                <button 
                    onClick={() => { setSelectedDeck('students'); setActiveFilter('All'); }}
                    className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all border ${selectedDeck === 'students' ? 'bg-[#192f61] text-white border-[#192f61] shadow-md' : 'bg-white text-slate-500 border-slate-200'}`}
                >
                    <GraduationCap size={14} />
                    Students
                </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar mask-gradient-r">
                {activeFilters.map(filter => (
                    <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`
                            whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-bold transition-all border
                            ${activeFilter === filter 
                                ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                                : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }
                        `}
                    >
                        {filter}
                    </button>
                ))}
            </div>
          </div>
      </div>

      {/* SCROLLABLE CARDS GRID - Added max-w constraint and padding */}
      <div className="pt-8 pb-32 px-4 sm:px-0 max-w-7xl mx-auto w-full">
        {filteredCards.length > 0 ? (
            <motion.div 
                layout
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
            >
                <AnimatePresence>
                    {filteredCards.map((card) => {
                        const status = getCardStatus(card.id);
                        const cardWithStreak = { ...card, streak: status.streak } as any; // Cast specifically
                        return (
                            <motion.div
                                key={card.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.3 }}
                            >
                                <LibraryCardWrapper 
                                    card={cardWithStreak} 
                                    isApplied={status.isApplied} 
                                    isMastered={status.isMastered} 
                                    onReportIssue={onReportIssue}
                                />
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </motion.div>
        ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 mt-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                    <Filter size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">No cards found</h3>
                <p className="text-slate-500 font-medium mb-6">Try adjusting your filters or search terms.</p>
                <button 
                    onClick={() => {setActiveFilter('All'); setSearchQuery('');}}
                    className="px-6 py-2 bg-white border border-slate-200 text-[#192f61] rounded-xl font-bold text-sm hover:bg-slate-50 shadow-sm"
                >
                    Clear All Filters
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default CardLibraryView;
