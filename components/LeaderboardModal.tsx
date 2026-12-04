import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Medal, Star, Crown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const MotionDiv = motion.div as any;

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LeaderboardUser {
  rank: number;
  name: string;
  role: string;
  avatar: string;
  score: number;
  trend: 'up' | 'down' | 'same';
}

const MOCK_LEADERBOARD: LeaderboardUser[] = [
  { rank: 1, name: 'Arief Budiman', role: 'General Manager', avatar: 'AB', score: 2450, trend: 'same' },
  { rank: 2, name: 'Maria Gonzalez', role: 'F&B Manager', avatar: 'MG', score: 2120, trend: 'up' },
  { rank: 3, name: 'David Chen', role: 'Housekeeping', avatar: 'DC', score: 1980, trend: 'up' },
  { rank: 4, name: 'Sarah Jenkins', role: 'Front Desk', avatar: 'SJ', score: 1850, trend: 'down' },
  { rank: 5, name: 'Putri Ayu', role: 'Guest Relations', avatar: 'PA', score: 1720, trend: 'up' },
  { rank: 6, name: 'Budi Santoso', role: 'Engineering', avatar: 'BS', score: 1650, trend: 'same' },
  { rank: 7, name: 'Siti Rahma', role: 'Sales', avatar: 'SR', score: 1540, trend: 'down' },
  { rank: 8, name: 'John Doe', role: 'Security', avatar: 'JD', score: 1420, trend: 'up' },
  { rank: 9, name: 'Jane Smith', role: 'Spa Manager', avatar: 'JS', score: 1350, trend: 'same' },
  { rank: 10, name: 'Mike Ross', role: 'Concierge', avatar: 'MR', score: 1200, trend: 'down' },
];

const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown size={20} className="text-yellow-500 fill-yellow-500" />;
      case 2: return <Medal size={20} className="text-slate-400 fill-slate-400" />;
      case 3: return <Medal size={20} className="text-orange-400 fill-orange-400" />;
      default: return <span className="text-sm font-bold text-slate-400">#{rank}</span>;
    }
  };

  const getRankStyles = (rank: number) => {
    switch (rank) {
      case 1: return 'bg-yellow-50 border-yellow-100';
      case 2: return 'bg-slate-50 border-slate-100';
      case 3: return 'bg-orange-50 border-orange-100';
      default: return 'bg-white border-transparent hover:bg-slate-50';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <MotionDiv
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 bg-white flex justify-between items-center z-10 relative">
              <div className="flex items-center gap-3">
                 <div className="bg-yellow-100 p-2 rounded-xl">
                    <Trophy size={24} className="text-yellow-600" />
                 </div>
                 <div>
                    <h2 className="text-xl font-bold text-[#192f61]">Weekly Top Performers</h2>
                    <p className="text-xs text-slate-500">Based on VisionScore™ & Habit Streaks</p>
                 </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-full border border-slate-100 hover:bg-slate-100 transition-colors"
               aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {/* List */}
            <div className="overflow-y-auto p-4 space-y-2 flex-1 custom-scrollbar">
               {MOCK_LEADERBOARD.map((user, index) => (
                   <MotionDiv
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      key={user.rank}
                      className={`flex items-center gap-4 p-3 rounded-2xl border transition-colors ${getRankStyles(user.rank)}`}
                   >
                       {/* Rank */}
                       <div className="w-8 flex justify-center flex-shrink-0">
                           {getRankIcon(user.rank)}
                       </div>

                       {/* User Info */}
                       <div className="flex items-center gap-3 flex-1">
                           <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border-2 ${user.rank === 1 ? 'border-yellow-200 bg-yellow-100 text-yellow-700' : 'border-white bg-slate-200 text-slate-500'}`}>
                               {user.avatar}
                           </div>
                           <div>
                               <h4 className="font-bold text-sm text-slate-800 leading-tight">{user.name}</h4>
                               <p className="text-[10px] text-slate-500">{user.role}</p>
                           </div>
                       </div>

                       {/* Score */}
                       <div className="text-right">
                           <span className="block font-black text-[#192f61]">{user.score}</span>
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">XP</span>
                       </div>
                   </MotionDiv>
               ))}
            </div>

            {/* Sticky Footer: My Rank */}
            <div className="p-4 border-t border-slate-100 bg-[#192f61] text-white z-10 relative">
                 <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                         <span className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Your Rank</span>
                         <div className="bg-white/10 px-3 py-1 rounded-full text-sm font-bold border border-white/20">
                             #14
                         </div>
                     </div>
                     <div className="text-right">
                         <div className="font-bold text-sm">{user?.name}</div>
                         <div className="text-[10px] text-indigo-300">1,150 XP • Needs 50 XP to rank up</div>
                     </div>
                 </div>
            </div>

          </MotionDiv>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LeaderboardModal;