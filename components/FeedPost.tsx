import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Hand, MoreHorizontal, Image as ImageIcon } from 'lucide-react';
import { FeedPostData } from '../types';
import { CARDS } from '../constants';
import CommentSection from './CommentSection';

const MotionDiv = motion.div as any;

interface FeedPostProps {
  post: FeedPostData;
  onLike: (id: number) => void;
  onAddComment: (postId: number, text: string, parentId?: number) => void;
}

const FeedPost: React.FC<FeedPostProps> = ({ post, onLike, onAddComment }) => {
  const [showComments, setShowComments] = useState(false);

  // Find the card text to display in the badge if it's a habit post
  let habitLabel = null;
  if (post.type === 'habit' && post.cardId) {
      const cardInfo = CARDS.find(c => c.id === post.cardId);
      habitLabel = cardInfo ? `${cardInfo.number} ${cardInfo.category}` : 'Daily Habit';
  }

  // Calculate total comments including replies for display
  const getTotalComments = () => {
      let count = post.commentsList ? post.commentsList.length : 0;
      if (post.commentsList) {
          post.commentsList.forEach(c => {
              if (c.replies) count += c.replies.length;
          });
      }
      return count;
  };

  return (
    <MotionDiv
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-4"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm overflow-hidden">
            {post.avatar.length <= 3 ? post.avatar : <img src={post.avatar} alt={post.user} className="w-full h-full object-cover"/>}
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#192f61] leading-none mb-1">
              {post.user}
            </h3>
            <p className="text-xs text-slate-500">
              {post.role} • {post.timestamp}
            </p>
          </div>
        </div>
        <button className="text-slate-300 hover:text-slate-500">
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* Context Badge (Only for Habits) */}
      {post.type === 'habit' && habitLabel && (
        <div className="mb-3">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide text-white ${post.cardColor || 'bg-slate-500'}`}>
            <span className="w-1.5 h-1.5 bg-white rounded-full opacity-50" />
            {habitLabel}
          </span>
        </div>
      )}

      {/* Content */}
      <p className="text-slate-800 text-sm leading-relaxed mb-3">
        {post.actionText}
      </p>

      {/* Attached Image (For Manual Posts) */}
      {post.imageUrl && (
          <div className="mb-4 rounded-xl overflow-hidden border border-slate-100">
              <img src={post.imageUrl} alt="Post attachment" className="w-full h-auto object-cover max-h-[300px]" />
          </div>
      )}

      {/* Divider */}
      <div className="h-px bg-slate-100 w-full mb-3" />

      {/* Actions */}
      <div className="flex items-center gap-6">
        <button 
          onClick={() => onLike(post.id)}
          className="group flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <MotionDiv
            whileTap={{ scale: 0.8 }}
            animate={post.likedByMe ? { scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] } : {}}
            className={`p-1.5 rounded-full ${post.likedByMe ? 'bg-indigo-50 text-indigo-600' : 'bg-transparent group-hover:bg-slate-50'}`}
          >
            <Hand size={18} className={post.likedByMe ? 'fill-indigo-600' : ''} />
          </MotionDiv>
          <span className={post.likedByMe ? 'text-indigo-600' : ''}>
            {post.likedByMe ? 'High Five!' : 'High Five'} {post.likes > 0 && `(${post.likes})`}
          </span>
        </button>

        <button 
          onClick={() => setShowComments(!showComments)}
          className={`group flex items-center gap-2 text-xs font-semibold transition-colors ${showComments ? 'text-[#192f61]' : 'text-slate-500 hover:text-slate-800'}`}
        >
          <div className={`p-1.5 rounded-full ${showComments ? 'bg-indigo-50' : 'bg-transparent group-hover:bg-slate-50'}`}>
             <MessageSquare size={18} className={showComments ? 'fill-indigo-100' : ''} />
          </div>
          <span>Comment {getTotalComments() > 0 && `(${getTotalComments()})`}</span>
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
            <CommentSection 
                comments={post.commentsList || []} 
                postId={post.id}
                onAddComment={onAddComment}
            />
        )}
      </AnimatePresence>
    </MotionDiv>
  );
};

export default FeedPost;