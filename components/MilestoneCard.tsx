import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Trophy, Star, Sparkles, Hand } from 'lucide-react';
import { FeedPostData } from '../types';

const MotionDiv = motion.div as any;

interface MilestoneCardProps {
  post: FeedPostData;
  onCelebrate: (id: number) => void;
}

const MilestoneCard: React.FC<MilestoneCardProps> = ({ post, onCelebrate }) => {
  const getIcon = () => {
    switch (post.milestoneIcon) {
      case 'fire': return <Flame size={32} className="text-orange-500 fill-orange-500 animate-pulse" />;
      case 'star': return <Star size={32} className="text-yellow-400 fill-yellow-400" />;
      default: return <Trophy size={32} className="text-yellow-500 fill-yellow-500" />;
    }
  };

  return (
    <MotionDiv
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden rounded-2xl mb-4 shadow-md group"
    >
        {/* Dynamic Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#192f61] to-indigo-900 z-0" />
        
        {/* Confetti / Pattern Overlay */}
        <div className="absolute inset-0 opacity-10" style={{ 
            backgroundImage: 'radial-gradient(circle, #ffffff 10%, transparent 10%)', 
            backgroundSize: '16px 16px' 
        }} />

        <div className="relative z-10 p-6 text-white text-center flex flex-col items-center">
            {/* Header: User & Timestamp */}
            <div className="w-full flex justify-between items-center text-xs opacity-60 mb-4 font-medium uppercase tracking-widest">
                <span>{post.timestamp}</span>
                <span>Milestone Reached</span>
            </div>

            {/* Icon Circle */}
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg shadow-black/20 mb-4 ring-4 ring-white/20">
                {getIcon()}
            </div>

            {/* Content */}
            <h3 className="text-xl font-bold mb-1 leading-tight">
                {post.milestoneTitle}
            </h3>
            <p className="text-indigo-200 text-sm mb-6 max-w-[80%]">
                {post.actionText}
            </p>

            {/* Celebration Action */}
            <button
                onClick={() => onCelebrate(post.id)}
                className={`
                    flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all
                    ${post.likedByMe 
                        ? 'bg-white text-indigo-900 shadow-xl scale-105' 
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }
                `}
            >
                {post.likedByMe ? (
                    <>
                         <Sparkles size={16} className="text-yellow-500" />
                         <span>Celebrated!</span>
                    </>
                ) : (
                    <>
                        <Hand size={18} />
                        <span>Celebrate with {post.user}</span>
                    </>
                )}
            </button>
        </div>

        {/* Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 translate-x-[-150%] animate-[shine_3s_infinite]" />
    </MotionDiv>
  );
};

export default MilestoneCard;