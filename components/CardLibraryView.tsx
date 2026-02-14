
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Compass, Layers, X, GraduationCap, School } from 'lucide-react';
import { CARDS as SERVICE_CARDS } from '../constants';
import { LEADERSHIP_CARDS } from '../data/leadershipCards';
import { CardData, AppMode, ActiveHabit } from '../types';
import HotTipCard from './HotTipCard';

interface CardLibraryViewProps {
  appMode?: AppMode;
  activeHabits?: ActiveHabit[];
}

// Filters configuration
const SERVICE_FILTERS = ['All', 'Foundation', 'Interaction', 'Empathy', 'Culture'];
const LEADERSHIP_FILTERS = ['All', 'See the Future', 'Engage the Team', 'Reinvent Continuously', 'Value Results & Relationships', 'Embody the Values'];

// Deck Types
type DeckType = 'service' | 'leadership' | 'teachers' | 'students';

// Wrapper component to maintain individual flip state
const LibraryCardWrapper = ({ card }: { card: CardData }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  
  return (
    <div className="aspect-[3/4] w-full mx-auto">
        <HotTipCard 
          card={card} 
          isFlipped={isFlipped} 
          onClick={() => setIsFlipped(!isFlipped)} 
          variant="standard"
        />
    </div>
  );
};

const CardLibraryView: React.FC<CardLibraryViewProps> = ({ appMode = 'service', activeHabits = [] }) => {
  // Initialize deck type based on AppMode, but user can change it here in library
  const [selectedDeck, setSelectedDeck] = useState<DeckType>(appMode as DeckType);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync with AppMode initially
  useEffect(() => {
     if (appMode === 'leadership') setSelectedDeck('leadership');
     else setSelectedDeck('service');
  }, [appMode]);

  // Determine Active Deck Data
  let activeDeckData = SERVICE_CARDS;
  let activeFilters = SERVICE_FILTERS;

  if (selectedDeck === 'leadership') {
      activeDeckData = LEADERSHIP_CARDS;
      activeFilters = LEADERSHIP_FILTERS;
  } else if (selectedDeck === 'teachers' || selectedDeck === 'students') {
      activeDeckData = SERVICE_CARDS; 
      activeFilters = SERVICE_FILTERS;
  }

  // Filter Logic
  const filteredCards = activeDeckData.filter(card => {
    // 1. Category Filter
    const matchesCategory = activeFilter === 'All' || card.category === activeFilter;
    
    // 2. Search Filter
    const searchLower = searchQuery.toLowerCase();
    const title = (card as any).title || (card as any).text || '';
    const id = (card as any).number || card.id;
    const desc = (card as any).description || (card as any).prompt || '';
    
    const matchesSearch = 
      title.toLowerCase().includes(searchLower) || 
      String(id).includes(searchLower) ||
      desc.toLowerCase().includes(searchLower);

    return matchesCategory && matchesSearch;
  });

  // Helper to merge streak data
  const getCardWithStreak = (card: CardData): CardData => {
      const activeHabit = activeHabits.find(h => h.id === card.id);
      if (activeHabit) {
          return { ...card, streak: activeHabit.streak } as any;
      }
      return card;
  };

  return (
    <div className="min-h-full flex flex-col relative">
      {/* STICKY HEADER SECTION */}
      {/* Added z-40 and solid bg-slate-50 to prevent overlap/transparency issues */}
      <div className="sticky top-0 z-40 bg-slate-50 border-b border-slate-200 shadow-sm pt-8 pb-4 px-6 md:px-0">
          <div className="max-w-7xl mx-auto">
            {/* Title and Search Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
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
                        placeholder={`Search ${selectedDeck} cards...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-9 py-2.5 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-[#192f61] focus:border-transparent outline-none shadow-sm transition-all"
                    />
                    <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                    {searchQuery && (
                        <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-3 text-slate-300 hover:text-slate-500"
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

      {/* SCROLLABLE CARDS GRID */}
      {/* Added pt-8 for spacing below sticky header */}
      <div className="pt-8 pb-24 px-6 md:px-0">
        {filteredCards.length > 0 ? (
            <motion.div 
                layout
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
            >
                <AnimatePresence mode="popLayout">
                    {filteredCards.map((card) => (
                        <motion.div
                            key={card.id}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.3 }}
                        >
                        <LibraryCardWrapper card={getCardWithStreak(card)} />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </motion.div>
        ) : (
            /* Empty State */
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
