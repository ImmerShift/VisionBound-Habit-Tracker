import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { Trophy, Hammer, Shield } from 'lucide-react';
import { CardData, BucketType } from '../types';
import HotTipCard from './HotTipCard';

const MotionDiv = motion.div as any;

interface CardSorterProps {
  cards: CardData[];
  onComplete: (results: { needsWork: CardData[]; neutral: CardData[]; mastered: CardData[] }) => void;
}

const CardSorter: React.FC<CardSorterProps> = ({ cards, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  // Results State
  const [results, setResults] = useState<{
    needsWork: CardData[];
    neutral: CardData[];
    mastered: CardData[];
  }>({
    needsWork: [],
    neutral: [],
    mastered: []
  });

  const [exitDirection, setExitDirection] = useState<'left' | 'right' | 'up' | null>(null);

  const activeCard = cards[currentIndex];
  
  // Motion Values for Dragging
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]); 
  
  // Opacity overlays - Adjusted ranges for smoother fade-in
  const needsWorkOpacity = useTransform(x, [-100, -20], [1, 0]);
  const masteredOpacity = useTransform(x, [20, 100], [0, 1]);
  const neutralOpacity = useTransform(y, [-100, -20], [1, 0]);

  const handleDragEnd = (event: any, info: any) => {
    const threshold = 80; 
    
    if (info.offset.x > threshold) {
      triggerSwipe(BucketType.Mastered, 'right');
    } else if (info.offset.x < -threshold) {
      triggerSwipe(BucketType.NeedsWork, 'left');
    } else if (info.offset.y < -threshold) {
      triggerSwipe(BucketType.Neutral, 'up');
    }
  };

  const triggerSwipe = (bucket: BucketType, direction: 'left' | 'right' | 'up') => {
    setExitDirection(direction);
    
    // Logic Update
    const newResults = { ...results };
    if (bucket === BucketType.NeedsWork) newResults.needsWork.push(activeCard);
    if (bucket === BucketType.Neutral) newResults.neutral.push(activeCard);
    if (bucket === BucketType.Mastered) newResults.mastered.push(activeCard);
    setResults(newResults);

    // Wait for exit animation
    setTimeout(() => {
      if (currentIndex >= cards.length - 1) {
        onComplete(newResults);
      } else {
        setCurrentIndex(prev => prev + 1);
        setIsFlipped(false); 
        setExitDirection(null);
        x.set(0);
        y.set(0);
      }
    }, 200);
  };

  const exitVariants = {
    left: { x: -500, opacity: 0, transition: { duration: 0.2 } },
    right: { x: 500, opacity: 0, transition: { duration: 0.2 } },
    up: { y: -500, opacity: 0, transition: { duration: 0.2 } }
  };

  if (!activeCard) return null;

  return (
    <div className="flex flex-col items-center justify-start w-full max-w-sm mx-auto relative pt-14 pb-12">
      
      {/* Instructions */}
      <div className="absolute top-4 w-full grid grid-cols-3 px-4 text-[10px] sm:text-xs font-black uppercase tracking-wider z-0">
         <span className="text-red-700 text-left whitespace-nowrap">← Needs Work</span>
         <span className="text-blue-700 text-center whitespace-nowrap">Maintain ↑</span>
         <span className="text-green-700 text-right whitespace-nowrap">Mastered →</span>
      </div>

      <div className="relative w-full aspect-[3/4.2] z-10">
            {/* Background Card */}
            {currentIndex < cards.length - 1 && (
                <div inert className="absolute inset-0 z-0 transform scale-95 translate-y-3 opacity-60">
                    <HotTipCard 
                        card={cards[currentIndex + 1]} 
                        isFlipped={false} 
                        onClick={() => {}} 
                    />
                </div>
            )}

            {/* Active Card */}
            <AnimatePresence>
                {!exitDirection && (
                    <MotionDiv
                        key={activeCard.id}
                        style={{ x, y, rotate, touchAction: 'none' } as any}
                        drag
                        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                        dragElastic={0.7}
                        dragTransition={{ bounceStiffness: 600, bounceDamping: 50 }}
                        onDragEnd={handleDragEnd}
                        initial={{ scale: 0.95, y: 12, opacity: 0.6 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        exit={exitDirection ? exitVariants[exitDirection] : undefined}
                        className="absolute inset-0 z-20 cursor-grab active:cursor-grabbing"
                    >
                        <HotTipCard 
                            card={activeCard} 
                            isFlipped={isFlipped} 
                            onClick={() => setIsFlipped(!isFlipped)} 
                        />

                        {/* Visual Feedback Overlays - Added Z-50 to ensure visibility on top of card content */}
                        <MotionDiv style={{ opacity: needsWorkOpacity }} className="absolute top-8 right-8 pointer-events-none z-50 border-4 border-red-500 rounded-xl px-4 py-2 transform rotate-12 bg-white/95 shadow-lg">
                            <span className="text-2xl font-black text-red-500 uppercase tracking-widest whitespace-nowrap">Needs Work</span>
                        </MotionDiv>

                        <MotionDiv style={{ opacity: masteredOpacity }} className="absolute top-8 left-8 pointer-events-none z-50 border-4 border-green-500 rounded-xl px-4 py-2 transform -rotate-12 bg-white/95 shadow-lg">
                            <span className="text-2xl font-black text-green-500 uppercase tracking-widest">Mastered</span>
                        </MotionDiv>

                        <MotionDiv style={{ opacity: neutralOpacity }} className="absolute bottom-20 left-0 right-0 flex justify-center pointer-events-none z-50">
                            <div className="border-4 border-blue-500 rounded-xl px-4 py-2 bg-white/95 shadow-lg">
                                <span className="text-2xl font-black text-blue-500 uppercase tracking-widest">Maintain</span>
                            </div>
                        </MotionDiv>
                    </MotionDiv>
                )}
            </AnimatePresence>
      </div>

      {/* Manual Buttons */}
      <div className="flex gap-6 mt-12 z-30">
        <button 
          type="button"
          onClick={() => triggerSwipe(BucketType.NeedsWork, 'left')}
          className="flex flex-col items-center gap-2 group rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#192f61] focus-visible:ring-offset-2"
        >
            <span className="p-4 bg-white text-red-600 rounded-full shadow-lg border border-red-100 group-hover:bg-red-50 transition-colors">
                <Hammer size={24} aria-hidden="true" />
            </span>
            <span className="text-xs font-bold text-red-700">Needs work</span>
        </button>
        <button 
          type="button"
          onClick={() => triggerSwipe(BucketType.Neutral, 'up')}
          className="flex flex-col items-center gap-2 group rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#192f61] focus-visible:ring-offset-2"
        >
            <span className="p-4 bg-white text-blue-600 rounded-full shadow-lg border border-blue-100 group-hover:bg-blue-50 transition-colors">
                <Shield size={24} aria-hidden="true" />
            </span>
            <span className="text-xs font-bold text-blue-700">Maintain</span>
        </button>
        <button 
          type="button"
          onClick={() => triggerSwipe(BucketType.Mastered, 'right')}
          className="flex flex-col items-center gap-2 group rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#192f61] focus-visible:ring-offset-2"
        >
            <span className="p-4 bg-white text-green-600 rounded-full shadow-lg border border-green-100 group-hover:bg-green-50 transition-colors">
                <Trophy size={24} aria-hidden="true" />
            </span>
            <span className="text-xs font-bold text-green-700">Mastered</span>
        </button>
      </div>
      
      <div className="mt-6 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">
             Card {currentIndex + 1} of {cards.length}
          </p>
      </div>
    </div>
  );
};

export default CardSorter;