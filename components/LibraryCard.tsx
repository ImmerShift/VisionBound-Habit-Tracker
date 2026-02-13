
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
        {/* ================= FRONT FACE (CLEAN INDEX STYLE) ================= */}
        <div 
          className="absolute inset-0 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col backface-hidden hover:shadow-md transition-shadow"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* Color Accent Strip */}
          <div className={`h-2 w-full ${card.color}`} />

          <div className="p-4 flex-1 flex flex-col">
            {/* Header: ID and Icon */}
            <div className="flex justify-between items-start mb-3">
               <span className="font-mono text-xs font-bold text-slate-400">#{displayId}</span>
               <div className={`w-6 h-6 rounded-full ${card.color} bg-opacity-10 flex items-center justify-center`}>
                  <Icon size={12} className={card.color.replace('bg-', 'text-')} />
               </div>
            </div>

            {/* Title */}
            <h3 className="text-slate-800 font-bold text-sm leading-snug line-clamp-3 mb-2 flex-1">
                {card.title}
            </h3>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-50 flex justify-between items-center mt-auto">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    {card.category}
                </span>
                <RotateCw size={12} className="text-slate-300" />
            </div>
          </div>
        </div>

        {/* ================= BACK FACE (COLORED) ================= */}
        <div 
          className={`absolute inset-0 rounded-2xl shadow-sm overflow-hidden p-4 text-center select-none ${card.color} text-white backface-hidden flex flex-col items-center justify-center`}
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
    </div>
  );
};

export default LibraryCard;
