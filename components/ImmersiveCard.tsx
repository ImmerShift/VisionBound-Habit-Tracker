
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Quote, RefreshCw, Trophy, Check } from 'lucide-react';
import { CardData } from '../types';

interface ImmersiveCardProps {
  data: CardData;
  mode?: 'deck' | 'library';
  onClick?: () => void;
  disabled?: boolean;
}

const ImmersiveCard: React.FC<ImmersiveCardProps> = ({ 
  data, 
  mode = 'library', 
  onClick,
  disabled = false
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    if (disabled) return;
    
    // Prevent event bubbling if needed
    e.stopPropagation();

    // Trigger flip
    setIsFlipped(!isFlipped);
    
    // Pass event up if needed
    if (onClick) onClick();
  };

  const Icon = data.icon || Trophy;
  const streak = (data as any).streak || 0;
  
  const getCheckColor = () => {
      return data.color.replace('bg-', 'text-');
  };

  return (
    <motion.div
      className={`relative w-full aspect-[3/4] perspective-1000 group ${mode === 'library' || !disabled ? 'cursor-pointer' : ''}`}
      onClick={handleClick}
      initial={false}
      animate={{ rotateY: isFlipped ? 180 : 0 }}
      transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* ================= FRONT FACE ================= */}
      {/* Design: Top 30% Color, Bottom White */}
      <div 
        className="absolute inset-0 rounded-2xl shadow-xl overflow-hidden bg-white flex flex-col select-none backface-hidden"
        style={{ backfaceVisibility: 'hidden' }}
      >
        {/* Top Section: Color & Icon (35%) */}
        <div className={`h-[35%] ${data.color} flex items-center justify-center relative`}>
            {/* Matte Texture Overlay */}
            <div className="absolute inset-0 bg-noise opacity-20 mix-blend-overlay" />
            
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm shadow-inner border border-white/20">
                <Icon size={28} className="text-white" />
            </div>
        </div>

        {/* Bottom Section: Content (65%) */}
        <div className="flex-1 p-6 flex flex-col relative">
            
            {/* Card Number */}
            <div className="text-4xl font-black text-slate-100 absolute top-4 right-4 -z-0">
               {typeof data.id === 'number' && data.id < 10 ? `0${data.id}` : data.id}
            </div>

            <div className="flex-1 flex flex-col justify-center z-10 mt-2">
                <h2 className="text-2xl font-bold text-slate-800 leading-tight mb-3">
                   {data.title}
                </h2>
                
                {/* WLC HOT-TIP Label */}
                <div className="inline-flex flex-col items-start gap-1">
                   <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-indigo-100">
                      WLC Hot-Tip
                   </span>
                   <p className="text-xs text-slate-500 font-medium leading-snug line-clamp-3">
                      {data.prompt}
                   </p>
                </div>
            </div>

            {/* Tap to Flip Visual Cue */}
            <div className="mt-auto pt-4 flex justify-between items-end border-t border-slate-50">
               <span className={`text-[10px] font-bold uppercase tracking-widest ${data.color.replace('bg-', 'text-')}`}>
                  {data.category}
               </span>
               <div className="flex items-center gap-1 text-slate-300 text-[10px] font-bold uppercase animate-pulse">
                  <span>Tap to Flip</span>
                  <RefreshCw size={10} />
               </div>
            </div>
        </div>
      </div>

      {/* ================= BACK FACE ================= */}
      {/* Design: Full Solid Color */}
      <div 
        className={`absolute inset-0 rounded-2xl shadow-xl overflow-hidden p-8 text-center select-none ${data.color} text-white backface-hidden`}
        style={{ 
          backfaceVisibility: 'hidden', 
          transform: 'rotateY(180deg)',
        }}
      >
         {/* Texture */}
         <div className="absolute inset-0 bg-noise opacity-40 mix-blend-overlay" />
         <div className="absolute inset-0 bg-black/10" />

         <div className="relative z-10 h-full flex flex-col items-center justify-between py-4">
            
            {/* Quote Section */}
            <div className="flex-1 flex flex-col justify-center items-center">
                <Quote size={32} className="text-white/30 fill-white/10 mb-6" />
                
                <p className="text-xl font-serif italic leading-relaxed text-white drop-shadow-sm">
                  "{data.quote}"
                </p>
                
                <div className="w-8 h-0.5 bg-white/40 mt-6 mb-2" />
                
                <p className="text-xs font-bold uppercase tracking-widest text-white/70">
                  {data.author || 'VisionBound'}
                </p>
            </div>

            {/* Tracker Visual (Bottom) */}
            <div className="w-full">
               <p className="text-[9px] font-bold uppercase tracking-widest text-white/50 mb-2">
                  21-Day Habit Formation
               </p>
               <div className="grid grid-cols-7 gap-1.5 mx-auto w-fit">
                  {[...Array(21)].map((_, i) => {
                      const isCompleted = i < streak;
                      return (
                          <div 
                            key={i} 
                            className={`
                                w-5 h-5 rounded-sm flex items-center justify-center transition-all duration-300
                                ${isCompleted ? 'bg-white scale-110 shadow-sm' : 'border border-white/30 bg-white/5'}
                            `}
                          >
                             {isCompleted && (
                                <Check size={12} className={getCheckColor()} strokeWidth={4} />
                             )}
                          </div>
                      );
                  })}
               </div>
            </div>
         </div>
      </div>
    </motion.div>
  );
};

export default ImmersiveCard;
