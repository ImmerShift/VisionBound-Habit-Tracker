import React from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronRight, ArrowRight } from 'lucide-react';
import { ActiveHabit } from '../types';

const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

interface ActiveHabitCardProps {
  habit: ActiveHabit;
  onLog: (habit: ActiveHabit) => void;
}

const ActiveHabitCard: React.FC<ActiveHabitCardProps> = ({ habit, onLog }) => {
  const isComplete = habit.todayLogged;
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(habit.streak / 21, 1);
  const dashOffset = circumference - progress * circumference;

  // Fallback for ID/Number display
  const displayNumber = habit.number || habit.id;
  // Fallback for Title/Text display
  const displayTitle = habit.title || habit.text;

  return (
    <MotionButton
      type="button"
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: isComplete ? 0.6 : 1, y: 0 }}
      whileHover={isComplete ? undefined : { scale: 1.02 }}
      whileTap={isComplete ? undefined : { scale: 0.98 }}
      onClick={() => onLog(habit)}
      disabled={isComplete}
      className={`
        block text-left relative overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#192f61] focus-visible:ring-offset-2
        ${isComplete ? 'grayscale-[0.5]' : 'cursor-pointer hover:shadow-md'}
        transition-all w-full max-w-sm mx-auto
      `}
    >
      <div className="flex items-center p-4 gap-4">
        {/* Progress Ring / Status Indicator - Fixed viewBox to prevent clipping */}
        <div className="relative flex-shrink-0 w-16 h-16 flex items-center justify-center">
          {/* Background Ring */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              className="text-slate-100"
            />
            {/* Progress Ring */}
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className={habit.color.replace('bg-', 'text-')}
            />
          </svg>
          
          <div className="absolute inset-0 flex items-center justify-center">
             {isComplete ? (
                 <div className={`rounded-full p-1.5 ${habit.color} text-white`}>
                     <Check size={14} strokeWidth={4} />
                 </div>
             ) : (
                 <span className={`text-xs font-bold ${habit.color.replace('bg-', 'text-')}`}>
                     {habit.streak}
                     <span className="text-[10px] text-slate-400 font-normal">/21</span>
                 </span>
             )}
          </div>
        </div>

        {/* Text Content */}
        <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500`}>
                    {displayNumber}
                </span>
                {isComplete && (
                    <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                        COMPLETED
                    </span>
                )}
            </div>
            <h3 className="text-slate-800 font-bold text-sm leading-tight line-clamp-2 mb-3 break-words whitespace-normal">
                {displayTitle}
            </h3>
            
            {/* Primary Action: Log Journal */}
            {!isComplete && (
                <div
                    className="flex items-center gap-2 text-xs font-bold text-[#192f61] group-hover:text-indigo-600 transition-colors"
                >
                    <span>Complete & Log</span>
                    <div className="p-1 rounded-full bg-slate-100 group-hover:bg-[#192f61] group-hover:text-white transition-all">
                        <ArrowRight size={12} />
                    </div>
                </div>
            )}
        </div>

        {/* Completed State Arrow */}
        {isComplete && (
            <div className="flex-shrink-0 w-8 flex justify-center opacity-20">
                <ChevronRight size={20} />
            </div>
        )}
      </div>
      
      {/* Decorative accent bar on left */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${habit.color}`} />
    </MotionButton>
  );
};

export default ActiveHabitCard;