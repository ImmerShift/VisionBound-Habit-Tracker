
import React from 'react';
import { motion } from 'framer-motion';
import { Quote, RotateCw, Trophy, Sparkles, Check } from 'lucide-react';
import { CardData } from '../types';

interface HotTipCardProps {
  card: CardData;
  isFlipped: boolean;
  onClick: () => void;
  variant?: 'standard' | 'compact'; // New prop to control layout density
}

const HotTipCard: React.FC<HotTipCardProps> = ({ 
  card, 
  isFlipped, 
  onClick,
  variant = 'standard'
}) => {
  const Icon = card.icon || Trophy;
  const isCompact = variant === 'compact';

  // Formatting for the massive watermark - fallback to ID if number is missing
  const watermarkId = card.number || card.id;

  // Extract streak if available (from ActiveHabit)
  const streak = (card as any).streak || 0;

  // Helper to determine checkmark color based on card background
  const getCheckColor = () => {
      return card.color.replace('bg-', 'text-');
  };

  return (
    <div 
      className="relative w-full h-full perspective-1000 cursor-pointer group"
      onClick={onClick}
    >
      <motion.div
        className="w-full h-full relative"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* ================= FRONT FACE (IMMERSIVE STYLE) ================= */}
        <div 
          className={`
            absolute inset-0 rounded-3xl shadow-lg overflow-hidden flex flex-col justify-between 
            select-none ${card.color} text-white backface-hidden
            ${isCompact ? 'p-4' : 'p-6 md:p-8'}
          `}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* Subtle Noise Texture */}
          <div className="absolute inset-0 bg-noise opacity-10 pointer-events-none" />
          
          {/* Watermark Number - drastically cleaner in compact mode */}
          <div className={`
            absolute font-black text-white leading-none pointer-events-none select-none font-sans
            ${isCompact ? '-top-2 -left-2 text-[60px] opacity-[0.03]' : '-top-4 -left-2 text-[80px] md:text-[140px] opacity-5'}
          `}>
              {watermarkId}
          </div>

          {/* Top Section */}
          <div className="relative z-10 flex justify-between items-start mb-2">
              <span className={`
                bg-black/20 rounded-lg font-bold backdrop-blur-md tracking-widest uppercase border border-white/5 shadow-sm
                ${isCompact ? 'px-2 py-0.5 text-[8px]' : 'px-2.5 py-1 text-[9px] md:text-[10px]'}
              `}>
                  {card.category}
              </span>
              <div className={`
                bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md border border-white/10 shadow-sm
                ${isCompact ? 'w-7 h-7' : 'w-8 h-8 md:w-10 md:h-10'}
              `}>
                   <Icon size={isCompact ? 14 : 16} className="text-white" />
              </div>
          </div>

          {/* Center Content */}
          <div className="relative z-10 flex-1 flex flex-col justify-center">
              <h2 className={`
                font-bold leading-tight drop-shadow-md mb-2
                ${isCompact ? 'text-sm line-clamp-4' : 'text-2xl md:text-3xl line-clamp-4 md:line-clamp-none'}
              `}>
                  {card.title}
              </h2>
              
              {/* Only show separator and prompt in Standard Mode */}
              {!isCompact && (
                <>
                  <div className="w-8 md:w-12 h-1 bg-white/40 rounded-full mb-3" />
                  <p className="text-xs md:text-sm font-medium text-white/90 leading-relaxed line-clamp-3 md:line-clamp-none">
                      {card.prompt || card.description}
                  </p>
                </>
              )}
          </div>

          {/* Bottom Footer */}
          <div className={`
            relative z-10 flex justify-between items-center mt-2
            ${!isCompact && 'pt-4 border-t border-white/10'}
          `}>
             <div className="flex items-center gap-1.5 opacity-75">
                 {!isCompact && <Sparkles size={12} />}
                 <span className="text-[9px] font-bold uppercase tracking-wider">
                    {isCompact ? `#${watermarkId}` : 'Hot-Tip'}
                 </span>
             </div>
             
             {/* Tap Hint - Simplified for Compact */}
             <div className={`
                flex items-center gap-1 rounded-full backdrop-blur-sm transition-colors
                ${isCompact ? 'bg-black/10 p-1.5' : 'bg-black/10 px-2 py-1 group-hover:bg-black/20'}
             `}>
                {!isCompact && <span className="text-[9px] font-bold uppercase tracking-wider text-white/80">Flip</span>}
                <RotateCw size={isCompact ? 12 : 10} className="text-white/80" />
             </div>
          </div>
        </div>

        {/* ================= BACK FACE ================= */}
        <div 
          className={`
            absolute inset-0 rounded-3xl shadow-lg overflow-hidden text-center select-none ${card.color} text-white backface-hidden
            ${isCompact ? 'p-4' : 'p-6 md:p-8'}
          `}
          style={{ 
            backfaceVisibility: 'hidden', 
            transform: 'rotateY(180deg)',
          }}
        >
           {/* Texture */}
           <div className="absolute inset-0 bg-noise opacity-10 pointer-events-none" />
           <div className="absolute inset-0 bg-black/20" />

           <div className="relative z-10 h-full flex flex-col items-center justify-between py-2">
              
              {/* Top: Icon */}
              <div className="opacity-60 flex flex-col items-center">
                  <div className={`
                    bg-white/10 rounded-full flex items-center justify-center mb-1
                    ${isCompact ? 'w-8 h-8' : 'w-10 h-10'}
                  `}>
                    <Icon size={isCompact ? 16 : 20} />
                  </div>
                  {!isCompact && <span className="text-[9px] font-bold uppercase tracking-widest">{card.category}</span>}
              </div>

              {/* Middle: Wisdom */}
              <div className="flex-1 flex flex-col justify-center items-center px-1">
                  {!isCompact && <Quote size={24} className="text-white/40 fill-white/10 mb-4 md:mb-6" />}
                  
                  <p className={`
                    font-serif italic leading-relaxed text-white drop-shadow-sm
                    ${isCompact ? 'text-xs line-clamp-5' : 'text-sm md:text-xl line-clamp-6 md:line-clamp-none'}
                  `}>
                    "{card.quote}"
                  </p>
                  
                  {!isCompact && <div className="w-6 md:w-8 h-0.5 bg-white/40 mt-4 md:mt-8 mb-2 md:mb-3" />}
                  
                  <p className="text-[9px] md:text-xs font-bold uppercase tracking-widest text-white/70 self-end mt-2">
                    — {card.author || 'VisionBound'}
                  </p>
              </div>

              {/* Bottom: Tracker (7x3 Grid) */}
              {/* Only show complex tracker in Standard or if enough space */}
              {!isCompact && (
                <div className="w-full pt-4 md:pt-6 border-t border-white/20">
                  <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-white/60 mb-2 md:mb-3">
                      21-Day Progress
                  </p>
                  <div className="grid grid-cols-7 gap-1.5 md:gap-2 mx-auto w-fit">
                      {[...Array(21)].map((_, i) => {
                          const isCompleted = i < streak;
                          return (
                              <div 
                                key={i} 
                                className={`
                                    w-3 h-3 md:w-5 md:h-5 rounded-[2px] md:rounded-sm flex items-center justify-center transition-all duration-300
                                    ${isCompleted ? 'bg-white scale-110 shadow-sm' : 'border border-white/30 bg-white/5'}
                                `}
                              >
                                  {isCompleted && (
                                      <Check size={8} className={`${getCheckColor()} md:w-3 md:h-3`} strokeWidth={4} />
                                  )}
                              </div>
                          );
                      })}
                  </div>
                </div>
              )}
           </div>
        </div>
      </motion.div>
    </div>
  );
};

export default HotTipCard;
