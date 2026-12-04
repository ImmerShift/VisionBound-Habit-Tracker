import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Share2, X, ArrowRight } from 'lucide-react';
import { getMilestoneMessage } from '../helpers/StreakLogic';
import { useDialog } from '../helpers/useDialog';

interface StreakCelebrationProps {
  isOpen: boolean;
  streakDays: number;
  onClose: () => void;
  onShare: () => void;
}

const ConfettiParticle: React.FC<{ delay: number, color: string, x: string }> = ({ delay, color, x }) => (
  <motion.div
    initial={{ y: 0, x, opacity: 1, scale: 0 }}
    animate={{ 
      y: [0, -150, 200], 
      x: [x, `calc(${x} + ${Math.random() * 100 - 50}px)`, `calc(${x} + ${Math.random() * 200 - 100}px)`],
      opacity: [1, 1, 0], 
      scale: [0, 1.5, 0.5],
      rotate: [0, 180, 720]
    }}
    transition={{ duration: 2.5, delay, ease: "easeOut" }}
    className={`absolute bottom-0 w-3 h-3 rounded-sm ${color}`}
  />
);

const StreakCelebration: React.FC<StreakCelebrationProps> = ({ isOpen, streakDays, onClose, onShare }) => {
  const dialogRef = useDialog(isOpen, onClose);
  const colors = ['bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500'];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Card */}
          <motion.div
            ref={dialogRef}
            role="dialog" aria-modal="true" tabIndex={-1}
            aria-labelledby="streak-title"
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="focus:outline-none relative w-full max-w-sm bg-white rounded-3xl p-8 text-center overflow-hidden shadow-2xl"
          >
            {/* Confetti Explosion */}
            <div className="absolute inset-x-0 bottom-0 h-full pointer-events-none flex justify-center">
               {[...Array(30)].map((_, i) => (
                  <ConfettiParticle 
                    key={i} 
                    delay={Math.random() * 0.5} 
                    color={colors[i % colors.length]} 
                    x={`${Math.random() * 100}%`} 
                  />
               ))}
            </div>

            {/* Icon */}
            <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: [0, -10, 10, 0] }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-24 h-24 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10"
            >
                <Flame size={48} className="fill-orange-500 animate-pulse" />
                <div className="absolute inset-0 rounded-full border-4 border-orange-200 animate-ping opacity-20" />
            </motion.div>

            {/* Content */}
            <div className="relative z-10">
                <motion.h2 
                    id="streak-title"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-4xl font-black text-[#192f61] mb-2"
                >
                    {streakDays} DAY STREAK!
                </motion.h2>
                
                <motion.p 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-slate-500 font-medium mb-8"
                >
                    {getMilestoneMessage(streakDays)}
                </motion.p>

                <div className="space-y-3">
                    <motion.button
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        onClick={onShare}
                        className="w-full py-4 bg-[#192f61] text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-[#122247] transition-all"
                    >
                        <Share2 size={18} />
                        Share to Tribe
                    </motion.button>

                    <motion.button
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        onClick={onClose}
                        className="w-full py-3 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors"
                    >
                        Keep Going
                    </motion.button>
                </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StreakCelebration;