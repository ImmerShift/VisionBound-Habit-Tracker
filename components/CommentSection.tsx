import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Heart, Reply, X } from 'lucide-react';
import { Comment } from '../types';

const MotionDiv = motion.div as any;

interface CommentSectionProps {
  comments: Comment[];
  postId: number;
  onAddComment: (postId: number, text: string, parentId?: number) => void;
}

const CommentSection: React.FC<CommentSectionProps> = ({ comments, postId, onAddComment }) => {
  const [inputText, setInputText] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ id: number; user: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleReplyClick = (comment: Comment) => {
    setReplyingTo({ id: comment.id, user: comment.user });
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    onAddComment(postId, inputText, replyingTo?.id);
    setInputText('');
    setReplyingTo(null);
  };

  const renderComment = (comment: Comment, isReply = false) => (
    <div key={comment.id} className={`${isReply ? 'mt-3 pl-0' : 'mt-4'}`}>
      <div className="flex gap-2">
        {/* Avatar */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 border border-white">
          {comment.avatar}
        </div>

        {/* Content Block */}
        <div className="flex-1">
          {/* Bubble */}
          <div className="bg-slate-100 rounded-2xl rounded-tl-none px-3 py-2 inline-block max-w-full">
            <div className="flex items-baseline gap-2 mb-0.5">
              <span className="text-sm font-bold text-slate-800">{comment.user}</span>
              <span className="text-[10px] text-slate-500">{comment.role}</span>
            </div>
            <p className="text-sm text-slate-700 leading-snug">{comment.text}</p>
          </div>

          {/* Actions Line */}
          <div className="flex items-center gap-4 mt-1 ml-1">
            <span className="text-[10px] text-slate-400">{comment.timestamp}</span>
            <button className="text-[11px] font-semibold text-slate-500 hover:text-indigo-600">
              Like {comment.likes > 0 && `(${comment.likes})`}
            </button>
            <button 
              onClick={() => handleReplyClick(comment)}
              className="text-[11px] font-semibold text-slate-500 hover:text-indigo-600"
            >
              Reply
            </button>
          </div>

          {/* Nested Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-2 pl-3 border-l-2 border-slate-200 ml-3">
              {comment.replies.map(reply => renderComment(reply, true))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <MotionDiv
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="mt-4 pt-4 border-t border-slate-100"
    >
      {/* Comments List */}
      <div className="space-y-4 mb-4">
        {comments.map(comment => renderComment(comment))}
      </div>

      {/* Input Area */}
      <div className="flex gap-2 items-end pt-2 sticky bottom-0 bg-white pb-2">
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-[#192f61] mb-1">
          EJ
        </div>
        
        <div className="flex-1 relative">
          {/* Reply Tag */}
          <AnimatePresence>
            {replyingTo && (
              <MotionDiv 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute -top-8 left-0 right-0 flex items-center justify-between bg-indigo-50 px-3 py-1.5 rounded-t-lg border-b border-indigo-100 text-xs text-indigo-800"
              >
                <span>Replying to <b>{replyingTo.user}</b></span>
                <button onClick={() => setReplyingTo(null)} aria-label="Cancel reply">
                  <X size={14} />
                </button>
              </MotionDiv>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="relative">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Add a comment..."
              className={`
                w-full bg-slate-100 border-none text-sm text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none py-2.5 pl-4 pr-10
                ${replyingTo ? 'rounded-b-2xl rounded-tr-2xl' : 'rounded-full'}
                transition-all
              `}
            />
            <button 
              type="submit"
              disabled={!inputText.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-indigo-600 disabled:text-slate-400 hover:bg-white rounded-full transition-colors"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </MotionDiv>
  );
};

export default CommentSection;