
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Search, Star, Image as ImageIcon, Smile, Trophy, Send, X, Flame, CheckCircle2, List, Plus, Quote } from 'lucide-react';
import FeedPost from './components/FeedPost';
import MilestoneCard from './components/MilestoneCard';
import InviteModal from './components/InviteModal';
import LeaderboardModal from './components/LeaderboardModal';
import { FeedPostData, TribeMember, Comment } from './types';
import { useUserActivity } from './contexts/UserActivityContext';
import { useAuth, getInitials } from './contexts/AuthContext';

const MotionDiv = motion.div as any;

// --- MOCK DATA ---

const MOCK_MEMBERS: TribeMember[] = [
  { id: '1', name: 'Sarah Jenkins', role: 'Front Desk', avatar: 'SJ', isOnline: true, level: 8 },
  { id: '2', name: 'David Chen', role: 'Housekeeping', avatar: 'DC', isOnline: true, level: 12 },
  { id: '3', name: 'Maria Gonzalez', role: 'F&B Manager', avatar: 'MG', isOnline: false, level: 24 },
  { id: '4', name: 'Enos Jonathan', role: 'Digital Marketing', avatar: 'EJ', isOnline: true, level: 5 },
  { id: '5', name: 'Arief Budiman', role: 'General Manager', avatar: 'AB', isOnline: true, level: 42 },
  { id: '6', name: 'Putri Ayu', role: 'Guest Relations', avatar: 'PA', isOnline: false, level: 3 },
];

// Mock Achievements for the Selector
const RECENT_ACHIEVEMENTS = [
    { id: 1, type: 'streak', title: '7-Day Streak', icon: 'fire', description: 'Consistency is key!' },
    { id: 2, type: 'mastery', title: 'Mastered Card #01', icon: 'trophy', description: 'Smile and greet every customer.' },
    { id: 3, type: 'log', title: 'Logged 3 Habits Today', icon: 'list', description: 'Productive day at Merusaka.' }
];

const EMOJIS = ['🔥', '👏', '🎉', '🚀', '✅', '🏆', '❤️', '⭐', '💡', '🙏', '💪', '🎯'];

interface TribeFeedViewProps {
  initialShare?: {
    milestoneTitle: string;
    description: string;
    icon: string;
  } | null;
  managerSharedPost?: FeedPostData | null;
  onClearSharedPost?: () => void;
  onSimulateInteraction?: () => void;
}

const TribeFeedView: React.FC<TribeFeedViewProps> = ({ 
    initialShare, 
    managerSharedPost, 
    onClearSharedPost,
    onSimulateInteraction
}) => {
  const { feedPosts: posts, setFeedPosts: onUpdatePosts, avatarImage: currentUserAvatar } = useUserActivity();
  const { user } = useAuth();
  const me = { user: user?.name || 'Me', role: user?.role || '', avatar: currentUserAvatar || getInitials(user?.name) };
  const [members, setMembers] = useState<TribeMember[]>(MOCK_MEMBERS);
  const [searchQuery, setSearchQuery] = useState('');
  
  // --- POST CREATION STATE ---
  const [postInput, setPostInput] = useState('');
  const [postType, setPostType] = useState<'manual' | 'milestone' | 'habit'>('manual');
  
  // Feature 1: Real Image State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Feature 2: Emoji Picker State
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Feature 3: Achievement Selector State
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [attachedAchievement, setAttachedAchievement] = useState<any | null>(null);
  
  // Feature 4: Manager Shared Log Draft State
  const [sharedLogDraft, setSharedLogDraft] = useState<FeedPostData | null>(null);

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);

  // Handle Initial Share (Auto-draft Milestone)
  useEffect(() => {
    if (initialShare) {
      setPostType('milestone');
      setAttachedAchievement({
        id: 999, // Temp ID
        title: initialShare.milestoneTitle,
        description: initialShare.description,
        icon: initialShare.icon
      });
      setPostInput(`I just hit a ${initialShare.milestoneTitle}! Consistent effort is paying off. 💪`);
    }
  }, [initialShare]);

  // Handle Manager Shared Post (Init Draft)
  useEffect(() => {
      if (managerSharedPost) {
          // Instead of instantly posting, we set it as a draft attachment
          setSharedLogDraft(managerSharedPost);
          setPostType('habit');
          // Pre-fill a nice shoutout message
          setPostInput(`👏 Shoutout to ${managerSharedPost.user} for this great win!`);
          
          // Scroll to top to ensure input is visible
          window.scrollTo({ top: 0, behavior: 'smooth' });

          // IMPORTANT: Clear the shared post in App state so it doesn't reappear on return
          if (onClearSharedPost) {
              onClearSharedPost();
          }
      }
  }, [managerSharedPost, onClearSharedPost]);

  // --- ACTIONS ---

  // Image Handling
  const handleImageClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
          const imageUrl = URL.createObjectURL(file);
          setSelectedImage(imageUrl);
          setPostType('manual'); // Reset to manual if adding image (usually)
      }
  };

  const removeImage = () => {
      setSelectedImage(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Emoji Handling
  const handleEmojiClick = (emoji: string) => {
      setPostInput(prev => prev + emoji);
      setShowEmojiPicker(false);
  };

  // Achievement Handling
  const handleSelectAchievement = (achievement: any) => {
      setAttachedAchievement(achievement);
      setPostType('milestone');
      setShowAchievementModal(false);
      // Remove other attachments
      setSelectedImage(null);
      setSharedLogDraft(null);
  };

  const removeAchievement = () => {
      setAttachedAchievement(null);
      setPostType('manual');
  };

  const removeSharedLogDraft = () => {
      setSharedLogDraft(null);
      setPostType('manual');
      setPostInput('');
  };

  const handleCreatePost = () => {
    if (!postInput.trim() && !selectedImage && !attachedAchievement && !sharedLogDraft) return;

    let milestoneData = {};
    if (attachedAchievement) {
        milestoneData = {
            milestoneTitle: attachedAchievement.title,
            milestoneIcon: attachedAchievement.icon === 'fire' ? 'fire' : 'trophy'
        };
    }

    // Merge shared log data if present
    let habitData = {};
    if (sharedLogDraft) {
        habitData = {
            cardId: sharedLogDraft.cardId,
            cardColor: sharedLogDraft.cardColor,
        };
    }

    const newPost: FeedPostData = {
        id: Date.now(),
        type: postType,
        ...me,
        actionText: postInput,
        timestamp: 'Just now',
        likes: 0,
        comments: 0,
        likedByMe: false,
        commentsList: [],
        ...milestoneData,
        ...habitData,
        imageUrl: selectedImage || undefined
    };
    
    if (sharedLogDraft) {
        newPost.actionText = `${postInput}\n\n"${sharedLogDraft.actionText}"`;
    }

    onUpdatePosts([newPost, ...posts]);
    
    // Simulate interaction
    setTimeout(() => {
        onUpdatePosts(prev => {
            const index = Math.floor(Math.random() * prev.length);
            return prev.map((p, i) => i === index ? { ...p, likes: p.likes + 1 } : p);
        });
    }, 2000);
    
    // Reset form
    setPostInput('');
    setPostType('manual');
    setSelectedImage(null);
    setAttachedAchievement(null);
    setSharedLogDraft(null);
  };

  const handleLike = (id: number) => {
    const updatedPosts = posts.map(post => {
      if (post.id === id) {
        const isNowLiked = !post.likedByMe;
        return {
          ...post,
          likedByMe: isNowLiked,
          likes: isNowLiked ? post.likes + 1 : post.likes - 1
        };
      }
      return post;
    });
    onUpdatePosts(updatedPosts);
  };

  const handlePostComment = (postId: number, text: string, parentId?: number) => {
      const newComment: Comment = {
          id: Date.now(),
          ...me,
          text: text,
          timestamp: 'Just now',
          likes: 0,
          replies: []
      };

      const updatedPosts = posts.map(post => {
          if (post.id === postId) {
              const updatedList = post.commentsList ? [...post.commentsList] : [];

              if (parentId) {
                  const parentComment = updatedList.find(c => c.id === parentId);
                  if (parentComment) {
                      if (!parentComment.replies) parentComment.replies = [];
                      parentComment.replies.push(newComment);
                  }
              } else {
                  updatedList.push(newComment);
              }

              return { ...post, commentsList: updatedList };
          }
          return post;
      });
      onUpdatePosts(updatedPosts);
  };

  const filteredMembers = members.filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-full">
        {/* Hidden File Input */}
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
        />

        {/* 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* CENTER COLUMN: FEED */}
            <div className="lg:col-span-3 pb-32">
                
                {/* Mobile Header */}
                <div className="lg:hidden px-6 py-4 bg-white mb-6 border-b border-slate-100 flex justify-between items-center -mx-6 -mt-8">
                    <h2 className="font-bold text-slate-800 text-lg">Merusaka Tribe</h2>
                    <span className="text-xs font-medium text-green-700 bg-green-50 px-3 py-1.5 rounded-full flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        {members.filter(m => m.isOnline).length} Online
                    </span>
                </div>

                {/* Rich Post Input Widget */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-8 transition-all relative z-20">
                    <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-[#192f61] font-bold border-2 border-indigo-50 overflow-hidden">
                            {currentUserAvatar ? (
                                <img src={currentUserAvatar} alt="Me" className="w-full h-full object-cover" />
                            ) : (
                                getInitials(user?.name)
                            )}
                        </div>
                        <div className="flex-1">
                            <div className={`
                                relative rounded-xl transition-colors
                                ${postType === 'milestone' ? 'bg-amber-50/50' : 'bg-slate-50'}
                            `}>
                                <textarea
                                    value={postInput}
                                    onChange={(e) => setPostInput(e.target.value)}
                                    placeholder={postType === 'milestone' ? "Celebrate this achievement! 🏆" : "Share a win, shoutout a colleague, or update the team..."}
                                    className="w-full resize-none bg-transparent rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-100 outline-none min-h-[80px] text-slate-800 placeholder:text-slate-400"
                                />

                                {/* Attached Achievement Preview */}
                                <AnimatePresence>
                                    {attachedAchievement && (
                                        <MotionDiv
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="mx-3 mb-3 p-3 bg-white border border-amber-200 rounded-lg shadow-sm flex items-center justify-between"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                                                    {attachedAchievement.icon === 'fire' ? <Flame size={16} /> : <Trophy size={16} />}
                                                </div>
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800">{attachedAchievement.title}</div>
                                                    <div className="text-[10px] text-slate-500">{attachedAchievement.description}</div>
                                                </div>
                                            </div>
                                            <button onClick={removeAchievement} className="text-slate-400 hover:text-slate-600" aria-label="Remove achievement">
                                                <X size={16} />
                                            </button>
                                        </MotionDiv>
                                    )}
                                </AnimatePresence>

                                {/* Shared Log Draft Preview */}
                                <AnimatePresence>
                                    {sharedLogDraft && (
                                        <MotionDiv
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="mx-3 mb-3 p-3 bg-white border border-indigo-200 rounded-lg shadow-sm relative"
                                        >
                                            <div className="flex items-center gap-2 mb-2 text-[#192f61] text-xs font-bold uppercase tracking-wider">
                                                <Quote size={12} />
                                                Sharing {sharedLogDraft.user}'s Log
                                            </div>
                                            <p className="text-xs text-slate-600 italic">"{sharedLogDraft.actionText}"</p>
                                            <button onClick={removeSharedLogDraft} className="absolute top-2 right-2 text-slate-400 hover:text-slate-600" aria-label="Remove shared log">
                                                <X size={16} />
                                            </button>
                                        </MotionDiv>
                                    )}
                                </AnimatePresence>
                            </div>
                            
                            {/* Image Preview */}
                            <AnimatePresence>
                                {selectedImage && (
                                    <MotionDiv 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="mt-3 relative rounded-lg overflow-hidden w-fit group"
                                    >
                                        <img 
                                            src={selectedImage} 
                                            alt="Preview" 
                                            className="h-40 w-auto object-cover rounded-lg border border-slate-200 shadow-sm"
                                        />
                                        <button 
                                            onClick={removeImage}
                                            className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors"
                                         aria-label="Remove image">
                                            <X size={14} />
                                        </button>
                                    </MotionDiv>
                                )}
                            </AnimatePresence>

                            {/* Toolbar */}
                            <div className="flex justify-between items-center mt-3 relative">
                                <div className="flex gap-2">
                                    {/* Image Button */}
                                    <button 
                                        onClick={handleImageClick}
                                        className={`p-2 rounded-full transition-colors ${selectedImage ? 'bg-indigo-100 text-indigo-600' : 'text-slate-400 hover:bg-slate-50 hover:text-indigo-500'}`}
                                        title="Add Photo"
                                    >
                                        <ImageIcon size={20} />
                                    </button>
                                    
                                    {/* Emoji Button & Picker */}
                                    <div className="relative">
                                        <button 
                                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                            className={`p-2 rounded-full transition-colors ${showEmojiPicker ? 'bg-indigo-50 text-yellow-500' : 'text-slate-400 hover:bg-slate-50 hover:text-yellow-500'}`}
                                            title="Add Emoji"
                                        >
                                            <Smile size={20} />
                                        </button>
                                        {showEmojiPicker && (
                                            <div className="absolute bottom-full left-0 mb-2 p-2 bg-white rounded-xl shadow-xl border border-slate-100 grid grid-cols-4 gap-2 z-50 w-48">
                                                {EMOJIS.map(emoji => (
                                                    <button
                                                        key={emoji}
                                                        onClick={() => handleEmojiClick(emoji)}
                                                        className="p-2 hover:bg-slate-50 rounded-lg text-xl transition-colors"
                                                    >
                                                        {emoji}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Trophy/Achievement Button */}
                                    <button 
                                        onClick={() => setShowAchievementModal(true)}
                                        className={`p-2 rounded-full transition-colors ${attachedAchievement ? 'bg-amber-100 text-amber-600' : 'text-slate-400 hover:bg-slate-50 hover:text-amber-500'}`}
                                        title="Share Achievement"
                                    >
                                        <Trophy size={20} />
                                    </button>
                                </div>
                                
                                <button 
                                    onClick={handleCreatePost}
                                    disabled={!postInput.trim() && !selectedImage && !attachedAchievement && !sharedLogDraft}
                                    className="bg-[#192f61] text-white px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 hover:bg-[#122247] transition-colors shadow-sm"
                                >
                                    <span>Post</span>
                                    <Send size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Achievement Selection Modal */}
                <AnimatePresence>
                    {showAchievementModal && (
                        <div className="fixed inset-0 z-[80] flex items-center justify-center">
                            <MotionDiv 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setShowAchievementModal(false)}
                                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                            />
                            <MotionDiv 
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="relative w-full max-w-sm h-fit bg-white rounded-2xl shadow-2xl z-[10] overflow-hidden"
                            >
                                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                    <h3 className="font-bold text-slate-800">Select Achievement</h3>
                                    <button onClick={() => setShowAchievementModal(false)} aria-label="Close"><X size={20} className="text-slate-400" /></button>
                                </div>
                                <div className="p-2">
                                    {RECENT_ACHIEVEMENTS.map(achievement => (
                                        <button
                                            key={achievement.id}
                                            onClick={() => handleSelectAchievement(achievement)}
                                            className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors text-left"
                                        >
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${achievement.type === 'streak' ? 'bg-orange-100 text-orange-500' : achievement.type === 'mastery' ? 'bg-green-100 text-green-500' : 'bg-blue-100 text-blue-500'}`}>
                                                {achievement.icon === 'fire' ? <Flame size={20} /> : achievement.icon === 'trophy' ? <Trophy size={20} /> : <List size={20} />}
                                            </div>
                                            <div>
                                                <div className="font-bold text-sm text-slate-800">{achievement.title}</div>
                                                <div className="text-xs text-slate-500">{achievement.description}</div>
                                            </div>
                                            <Plus size={16} className="ml-auto text-slate-300" />
                                        </button>
                                    ))}
                                </div>
                            </MotionDiv>
                        </div>
                    )}
                </AnimatePresence>

                {/* Feed List */}
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                        {posts.map(post => (
                            post.type === 'milestone' ? (
                                <MilestoneCard 
                                    key={post.id}
                                    post={post} 
                                    onCelebrate={handleLike} 
                                />
                            ) : (
                                <FeedPost 
                                    key={post.id}
                                    post={post} 
                                    onLike={handleLike}
                                    onAddComment={handlePostComment}
                                />
                            )
                        ))}
                    </AnimatePresence>
                </div>
                
                {/* End of Feed */}
                <div className="text-center py-12">
                    <div className="inline-block px-4 py-1 bg-slate-200 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        You're all caught up
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN: TRIBE DIRECTORY */}
            <div className="hidden lg:block lg:col-span-1">
                <div className="sticky top-8 space-y-6">
                    
                    {/* Directory Panel */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col max-h-[calc(100vh-100px)]">
                        {/* Header */}
                        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-slate-800">Tribe Directory</h3>
                                <span className="text-[10px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                    {members.filter(m => m.isOnline).length} Online
                                </span>
                            </div>
                            
                            {/* Search */}
                            <div className="relative">
                                <input 
                                    type="text" 
                                    placeholder="Find colleague..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-indigo-100 outline-none"
                                />
                                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                            </div>
                        </div>

                        {/* List */}
                        <div className="overflow-y-auto p-2 space-y-1 custom-scrollbar">
                            {filteredMembers.map(member => (
                                <button 
                                    key={member.id}
                                    className="w-full flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl transition-colors text-left group"
                                >
                                    <div className="relative">
                                        <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 border border-white shadow-sm overflow-hidden">
                                            {member.avatar.length > 2 ? <img src={member.avatar} alt="User" className="w-full h-full object-cover" /> : member.avatar}
                                        </div>
                                        {member.isOnline && (
                                            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center">
                                            <p className="text-xs font-bold text-slate-700 truncate">{member.name}</p>
                                            {/* Level Badge */}
                                            <div className="flex items-center gap-0.5 text-[9px] font-bold text-orange-500 bg-orange-50 px-1.5 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Star size={8} className="fill-orange-500" />
                                                {member.level}
                                            </div>
                                        </div>
                                        <p className="text-[10px] text-slate-400 truncate">{member.role}</p>
                                    </div>
                                </button>
                            ))}
                            
                            {filteredMembers.length === 0 && (
                                <div className="text-center py-8 text-slate-400 text-xs">
                                    No members found
                                </div>
                            )}
                        </div>
                        
                        {/* Footer Actions */}
                        <div className="p-3 border-t border-slate-100 bg-slate-50/50">
                            <button 
                                onClick={() => setIsInviteOpen(true)}
                                className="w-full py-2 text-xs font-bold text-[#192f61] hover:bg-white rounded-lg transition-colors border border-transparent hover:border-slate-200"
                            >
                                Invite New Member
                            </button>
                        </div>
                    </div>

                    {/* Mini Workshop Promo / Leaderboard Trigger */}
                    <div 
                        onClick={() => setIsLeaderboardOpen(true)}
                        className="bg-gradient-to-br from-[#192f61] to-indigo-900 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden group cursor-pointer transition-transform active:scale-95"
                    >
                        <div className="relative z-10">
                            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <Trophy size={16} />
                            </div>
                            <h4 className="font-bold text-sm mb-1">Company Leaderboard</h4>
                            <p className="text-[10px] text-indigo-200 mb-3">See who is leading the habit transformation this week.</p>
                            <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                                <div className="h-full w-2/3 bg-yellow-400 rounded-full" />
                            </div>
                            <div className="mt-2 text-[9px] font-bold uppercase tracking-widest text-yellow-400">
                                Rank #14
                            </div>
                        </div>
                        <div className="absolute -bottom-4 -right-4 text-white/5 transform rotate-12">
                            <Trophy size={100} />
                        </div>
                    </div>

                </div>
            </div>

        </div>

        {/* Modals */}
        <InviteModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} />
        <LeaderboardModal isOpen={isLeaderboardOpen} onClose={() => setIsLeaderboardOpen(false)} />
      </div>
  );
};

export default TribeFeedView;
    