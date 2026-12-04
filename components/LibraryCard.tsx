
import React from 'react';
import { motion } from 'framer-motion';
import { Quote, RotateCw, Trophy, Sparkles } from 'lucide-react';
import { CardData } from '../types';

interface LibraryCardProps {
  card: CardData;
  isFlipped: boolean;
  onClick: () => void;
}

const LibraryCard: React.FC<LibraryCardProps> = ({ card, isFlipped, onClick }) => {
  const Icon = card.icon || Trophy;
  
  // Format ID
  const displayId = typeof card.id === 'number' && card.id < 10 ? `0${card.id}` : card.id;

  return (
    <button
      type="button"
      className="block text-left relative w-full h-full perspective-1000 cursor-pointer group rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#192f61] focus-visible:ring-offset-2"
      onClick={onClick}
      aria-pressed={isFlipped}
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
          aria-hidden={isFlipped}
          className={`absolute inset-0 rounded-2xl shadow-sm overflow-hidden flex flex-col backface-hidden hover:shadow-md transition-shadow select-none ${card.color} text-white`}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* Texture Overlay */}
          <div className="absolute inset-0 bg-noise opacity-10 pointer-events-none" />

          {/* Watermark Number */}
          <div className="absolute font-black text-white leading-none pointer-events-none select-none font-sans -top-2 -left-2 text-[80px] opacity-5">
              {displayId}
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col relative z-10">
            {/* Header: Category and Icon */}
            <div className="flex justify-between items-start mb-3">
               <span className="bg-black/20 rounded-lg font-bold backdrop-blur-md tracking-widest uppercase border border-white/5 shadow-sm px-2 py-1 text-[9px]">
                   {card.category}
               </span>
               <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <Icon size={12} className="text-white" />
               </div>
            </div>

            {/* Title */}
            <h3 className="text-white font-bold text-sm sm:text-base leading-tight line-clamp-3 mb-2 flex-1 mt-2">
                {card.title}
            </h3>

            {/* Footer */}
            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2 justify-between items-center mt-auto">
                <span className="text-[10px] font-bold text-white/60 uppercase tracking-wider">
                    #{displayId}
                </span>
                <RotateCw size={12} className="text-white/60" />
            </div>
          </div>
        </div>

        {/* ================= BACK FACE (COLORED) ================= */}
        <div 
          aria-hidden={!isFlipped}
          className={`absolute inset-0 rounded-2xl shadow-sm overflow-hidden p-4 sm:p-5 text-center select-none ${card.color} text-white backface-hidden flex flex-col items-center justify-center`}
          style={{ 
            backfaceVisibility: 'hidden', 
            transform: 'rotateY(180deg)',
          }}
        >
           {/* Texture Overlay */}
           <div className="absolute inset-0 bg-noise opacity-10 pointer-events-none" />
           
           <div className="relative z-10">
               <Quote size={16} className="text-white/40 mx-auto mb-2" />
               <p className="text-xs font-serif italic leading-relaxed text-white/95 line-clamp-5">
                 "{card.quote}"
               </p>
               <div className="w-4 h-0.5 bg-white/40 mx-auto my-2" />
               <p className="text-[9px] font-bold uppercase tracking-widest text-white/70">
                 {card.author || 'VisionBound'}
               </p>
           </div>
        </div>
      </motion.div>
    </button>
  );
};

export default LibraryCard;
