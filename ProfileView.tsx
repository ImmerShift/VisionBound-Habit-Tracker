
import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Hammer, Trophy, Flame, ChevronRight, Key, X, Award, CheckCircle2, Camera, ZoomIn, ZoomOut, Check, Image as ImageIcon, Move, Edit } from 'lucide-react';
import ScoreGauge from './components/ScoreGauge';
import HabitHeatmap from './components/HabitHeatmap';
import SettingsModal from './components/SettingsModal';
import StreakCelebration from './components/StreakCelebration';
import { UserStats, CardData, JournalLog } from './types';
import { CARDS } from './constants';
import { useUserActivity } from './contexts/UserActivityContext';
import { useHabitContext } from './contexts/HabitContext';
import { useAuth, getInitials } from './contexts/AuthContext';

const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

// ponytail: company and plan are still pilot demo values; read them from the company record once the backend has one.
const MOCK_STATS: UserStats = {
  name: '',
  role: '',
  company: 'Merusaka Nusa Dua',
  email: '',
  visionScore: 0, // True Zero start
  streak: {
    current: 0,
    longest: 0,
    lastLogDate: null,
    milestonesHit: []
  },
  cardsMastered: 0,
  cardsNeedsWork: 0, // Reset to 0, waiting for assessment
  cardsNeutral: 0,
  masteredList: [], // Empty for new user
  subscription: {
      plan: 'Enterprise',
      payer: 'Merusaka Hotel',
      status: 'active',
      renewalDate: 'Dec 31, 2024'
  }
};

interface ProfileViewProps {}

const ProfileView: React.FC<ProfileViewProps> = () => {
  const { streakState, avatarImage, setAvatarImage: onUpdateAvatar, userXP } = useUserActivity();
  const { journalLogs } = useHabitContext();
  const { user } = useAuth();
  
  const stats = useMemo<UserStats>(() => ({
      ...MOCK_STATS,
      name: user?.name || '',
      role: user?.role || '',
      email: user?.email || '',
      streak: streakState,
      visionScore: userXP
  }), [user, streakState, userXP]);
  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showNeedsWorkModal, setShowNeedsWorkModal] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  
  // Avatar Menu State
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);

  // Crop Modal State
  const [isCropping, setIsCropping] = useState(false);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const cropFrameRef = useRef<HTMLDivElement>(null);
  const cropImgRef = useRef<HTMLImageElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter logs for current user only
  const userLogs = useMemo(() => {
      return journalLogs.filter(log => log.userName === stats.name);
  }, [journalLogs, stats.name]);

  // Calculate Real-time VisionScore
  const calculatedScore = useMemo(() => {
      // Formula: Base (0) + Logs (5pts each) + Streak (2pts each) + Mastery (3pts each)
      // Cap at 100
      
      const baseScore = 0; // True Zero Start
      const logScore = userLogs.length * 5;
      const streakScore = stats.streak.current * 2;
      const masteryScore = stats.cardsMastered * 3;
      
      const total = baseScore + logScore + streakScore + masteryScore;
      return Math.min(100, total);
  }, [userLogs, stats.streak.current, stats.cardsMastered]);

  // Filter Data
  const masteredCards = CARDS.filter(card => stats.masteredList.includes(card.id as string));
  const needsWorkCards = CARDS.filter(card => !stats.masteredList.includes(card.id as string)).slice(0, 5); // Mock 5

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const scrollToTrophy = () => {
      document.getElementById('trophy-room')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAvatarClick = () => {
      if (avatarImage) {
          setShowAvatarMenu(true);
      } else {
          fileInputRef.current?.click();
      }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setTempImage(reader.result as string);
              setPan({ x: 0, y: 0 }); // Reset pan
              setZoomLevel(1); // Reset zoom
              setIsCropping(true);
              setShowAvatarMenu(false);
          };
          reader.readAsDataURL(file);
      }
      // Reset input value to allow selecting the same file again
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEditCurrentPhoto = () => {
      if (avatarImage) {
          setTempImage(avatarImage);
          setPan({ x: 0, y: 0 });
          setZoomLevel(1);
          setIsCropping(true);
          setShowAvatarMenu(false);
      }
  };

  // Draw exactly what the round frame shows (object-cover, then pan and zoom around the centre) into a
  // 512px JPEG. This also keeps the saved photo small enough for localStorage.
  const handleSaveCrop = () => {
      const img = cropImgRef.current, frame = cropFrameRef.current;
      if (!img || !frame) return;
      const F = frame.clientWidth, OUT = 512, side = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = OUT;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#f1f5f9'; // the frame's bg-slate-100, shown where the photo is dragged away
      ctx.fillRect(0, 0, OUT, OUT);
      ctx.scale(OUT / F, OUT / F);
      ctx.translate(F / 2 + pan.x, F / 2 + pan.y);
      ctx.scale(zoomLevel, zoomLevel);
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, -F / 2, -F / 2, F, F);
      onUpdateAvatar(canvas.toDataURL('image/jpeg', 0.9));
      setIsCropping(false);
      setTempImage(null);
  };

  const handleCancelCrop = () => {
      setIsCropping(false);
      setTempImage(null);
  };

  // --- PANNING HANDLERS --- (pointer events: mouse, touch and pen alike)
  const handlePointerDown = (e: React.PointerEvent) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId); // keep dragging when the finger leaves the circle
      setIsDragging(true);
      dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
      if (isDragging) {
          e.preventDefault();
          setPan({
              x: e.clientX - dragStartRef.current.x,
              y: e.clientY - dragStartRef.current.y
          });
      }
  };

  const handlePointerUp = () => {
      setIsDragging(false);
  };

  return (
    <div className="min-h-full pb-8">
        {/* Hidden File Input */}
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
        />

        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 relative">
            <div className="flex items-center gap-5">
            {/* Interactive Avatar */}
            <div className="relative">
                    <button
                        type="button"
                        onClick={handleAvatarClick}
                        aria-label="Change profile photo"
                        aria-haspopup="menu"
                        aria-expanded={showAvatarMenu}
                        className="block relative group cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#192f61] focus-visible:ring-offset-2"
                    >
                        <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-[#192f61] font-bold text-2xl border-4 border-white shadow-lg overflow-hidden relative z-10">
                            {avatarImage ? (
                                <img src={avatarImage} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <span>{getInitials(user?.name)}</span>
                            )}
                        </div>
                        
                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20">
                            <Camera size={24} className="text-white" />
                        </div>
                        
                        <div className="absolute bottom-0 right-0 bg-[#192f61] rounded-full p-1.5 border-2 border-white shadow-sm z-30">
                            <Settings size={12} className="text-white" />
                        </div>
                    </button>

                    {/* Avatar Menu */}
                    <AnimatePresence>
                        {showAvatarMenu && (
                            <div key="avatar-menu-wrapper">
                                <div className="fixed inset-0 z-40" onClick={() => setShowAvatarMenu(false)} />
                                <MotionDiv
                                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.9 }}
                                    className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 p-1 z-50 origin-top-left"
                                >
                                    <button 
                                        onClick={() => { fileInputRef.current?.click(); setShowAvatarMenu(false); }}
                                        className="w-full text-left px-4 py-3 hover:bg-slate-50 rounded-lg flex items-center gap-3 text-sm text-slate-700 font-medium transition-colors"
                                    >
                                        <ImageIcon size={16} />
                                        Change Photo
                                    </button>
                                    <button 
                                        onClick={handleEditCurrentPhoto}
                                        className="w-full text-left px-4 py-3 hover:bg-slate-50 rounded-lg flex items-center gap-3 text-sm text-slate-700 font-medium transition-colors"
                                    >
                                        <Edit size={16} />
                                        Adjust Current
                                    </button>
                                </MotionDiv>
                            </div>
                        )}
                    </AnimatePresence>
            </div>

            <div>
                    <h1 className="text-2xl font-bold text-[#192f61] leading-tight">{stats.name}</h1>
                    <p className="text-slate-500 text-sm font-medium">{stats.role}</p>
                    <div className="flex items-center gap-1 mt-1">
                        <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            {stats.company}
                        </span>
                    </div>
            </div>
            </div>
            
            <div className="flex gap-2">
                <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="flex-1 md:flex-none px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors shadow-sm"
                >
                    Edit Profile
                </button>
            </div>
        </div>

        {/* Hero Grid: Gauge + Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 max-w-5xl mx-auto">
            
            {/* Left: VisionScore Gauge + Heatmap */}
            <div className="flex flex-col gap-6">
                <div className="py-8 flex justify-center bg-white rounded-[2rem] shadow-sm border border-slate-100 relative overflow-hidden">
                    <ScoreGauge score={calculatedScore} />
                    <div className="absolute top-4 right-4 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-100">
                        Realtime
                    </div>
                </div>
                
                {/* Pass user-specific logs to Heatmap */}
                <HabitHeatmap logs={userLogs} />
            </div>

            {/* Right: Gap Analysis & Workshop Code */}
            <div className="flex flex-col gap-6">
                
                {/* Stats Row - CLICKABLE */}
                <MotionDiv 
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-3 gap-2 sm:gap-4 flex-1"
                >
                    <MotionButton 
                        variants={itemVariants} 
                        onClick={() => setShowNeedsWorkModal(true)}
                        className="bg-white p-2 sm:p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center hover:shadow-md transition-all active:scale-95 group"
                    >
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-red-50 text-red-500 group-hover:bg-red-500 group-hover:text-white transition-colors rounded-full flex items-center justify-center mb-1 sm:mb-2">
                            <Hammer size={18} className="sm:w-5 sm:h-5" />
                        </div>
                        <span className="text-xl sm:text-2xl font-bold text-[#192f61]">{stats.cardsNeedsWork}</span>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wide">Needs Work</span>
                    </MotionButton>

                    <MotionButton 
                        variants={itemVariants} 
                        onClick={scrollToTrophy}
                        className="bg-white p-2 sm:p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center hover:shadow-md transition-all active:scale-95 group"
                    >
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-50 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors rounded-full flex items-center justify-center mb-1 sm:mb-2">
                            <Trophy size={18} className="sm:w-5 sm:h-5" />
                        </div>
                        <span className="text-xl sm:text-2xl font-bold text-[#192f61]">{stats.cardsMastered}</span>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wide">Mastered</span>
                    </MotionButton>

                    <MotionButton 
                        variants={itemVariants} 
                        onClick={() => setShowStreakModal(true)}
                        className="bg-white p-2 sm:p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center hover:shadow-md transition-all active:scale-95 group"
                    >
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-orange-50 text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors rounded-full flex items-center justify-center mb-1 sm:mb-2">
                            <Flame size={18} className="sm:w-5 sm:h-5" />
                        </div>
                        <span className="text-xl sm:text-2xl font-bold text-[#192f61]">{stats.streak.current}</span>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wide">Streak Days</span>
                    </MotionButton>
                </MotionDiv>

                {/* Workshop Code */}
                <div className="bg-[#192f61] rounded-2xl p-4 sm:p-6 text-white relative overflow-hidden flex-1 flex items-center shadow-lg shadow-[#192f61]/20 min-h-[140px] sm:min-h-[160px]">
                    <div className="relative z-10 w-full flex items-center justify-between">
                        <div className="flex-1 relative z-20">
                            <h3 className="font-bold text-base sm:text-lg">Workshop Mode</h3>
                            <p className="text-indigo-200 text-[10px] sm:text-xs mb-3">Sync with your instructor</p>
                            <div className="flex flex-wrap gap-2">
                                <div className="flex items-center gap-2 bg-indigo-800/50 rounded-lg px-2 sm:px-3 py-2 border border-indigo-700 flex-1 min-w-[100px]">
                                    <Key size={14} className="text-indigo-400 flex-shrink-0" />
                                    <input 
                                        type="text" 
                                        placeholder="CODE" 
                                        className="bg-transparent w-full text-sm font-mono tracking-widest outline-none text-white placeholder:text-indigo-600"
                                    />
                                </div>
                                <button className="bg-white text-[#192f61] px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-indigo-50 transition-colors flex-shrink-0">
                                    Join
                                </button>
                            </div>
                        </div>
                        <div className="opacity-10 absolute right-0 sm:relative sm:right-auto sm:opacity-100 sm:ml-6 pointer-events-none z-0">
                            <Award size={80} className="w-20 h-20 sm:w-16 sm:h-16 text-indigo-400" />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Trophy Room Grid */}
        <div id="trophy-room" className="max-w-5xl mx-auto pt-8 border-t border-slate-200/50">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="bg-yellow-100 p-1.5 rounded-lg">
                            <Trophy size={18} className="text-yellow-600" />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">Trophy Room</h3>
                    </div>
                    <span className="text-xs font-medium text-slate-400">
                        {masteredCards.length} Habits Mastered
                    </span>
                </div>
                
                {masteredCards.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                        {masteredCards.map((card, index) => (
                            <MotionButton
                                key={card.id}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{
                                    delay: index * 0.05,
                                    type: "spring",
                                    stiffness: 300,
                                    damping: 20
                                }}
                                whileHover={{ scale: 1.03, y: -5 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setSelectedCard(card)}
                                className={`${card.color} aspect-[1/1.2] rounded-2xl relative overflow-hidden p-4 flex flex-col shadow-sm transition-shadow hover:shadow-xl text-left group`}
                            >
                                {/* Watermark Number */}
                                <span className="text-[60px] font-black text-white opacity-10 absolute -bottom-4 -right-2 leading-none group-hover:scale-110 transition-transform duration-500">
                                    {card.number || card.id}
                                </span>
                                
                                {/* Top Badge */}
                                <div className="flex justify-between items-start mb-2">
                                    <div className="text-[10px] font-bold text-white/90 bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-md">
                                        {card.number || card.id}
                                    </div>
                                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                                        <Trophy size={12} className="text-white" />
                                    </div>
                                </div>
                                
                                {/* Card Title - VISIBLE NOW */}
                                <h4 className="text-white font-bold text-sm leading-tight line-clamp-3 mt-1 relative z-10 drop-shadow-sm">
                                    {card.title || card.text}
                                </h4>

                                <div className="mt-auto pt-2">
                                    <div className="h-0.5 w-8 bg-white/40 rounded-full" />
                                </div>
                            </MotionButton>
                        ))}
                    </div>
                ) : (
                    <div className="bg-slate-100 rounded-xl p-8 text-center border-2 border-dashed border-slate-200">
                        <p className="text-slate-400 text-sm font-medium">No mastered habits yet.</p>
                    </div>
                )}
        </div>

        {/* ================= MODALS ================= */}

        {/* ADVANCED CROP MODAL */}
        <AnimatePresence>
            {isCropping && tempImage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <MotionDiv 
                        initial={{ opacity: 0, scale: 0.9 }} 
                        animate={{ opacity: 1, scale: 1 }} 
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl flex flex-col items-center"
                    >
                        <h3 className="text-lg font-bold text-[#192f61] mb-2">Adjust Profile Picture</h3>
                        <p className="text-xs text-slate-400 mb-6 flex items-center gap-1">
                            <Move size={12} />
                            Drag to reposition • Use slider to zoom
                        </p>
                        
                        {/* Crop Frame */}
                        <div
                            ref={cropFrameRef}
                            className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-indigo-100 shadow-inner mb-6 cursor-grab active:cursor-grabbing bg-slate-100 touch-none"
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                        >
                            <img
                                ref={cropImgRef}
                                src={tempImage}
                                alt="Crop Preview"
                                style={{ 
                                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`,
                                    transformOrigin: 'center',
                                    transition: isDragging ? 'none' : 'transform 0.1s'
                                }}
                                className="w-full h-full object-cover pointer-events-none select-none"
                                draggable={false}
                            />
                        </div>

                        {/* Zoom Controls */}
                        <div className="flex items-center gap-4 w-full mb-8 px-4">
                            <ZoomOut size={18} className="text-slate-400" />
                            <input 
                                type="range" 
                                min="1" 
                                max="3" 
                                step="0.1" 
                                value={zoomLevel} 
                                onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                                className="flex-1 accent-[#192f61] h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <ZoomIn size={18} className="text-slate-400" />
                        </div>

                        <div className="flex gap-3 w-full">
                            <button 
                                onClick={handleCancelCrop}
                                className="flex-1 py-3 text-slate-500 font-bold text-sm bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleSaveCrop}
                                className="flex-1 py-3 text-white font-bold text-sm bg-[#192f61] rounded-xl hover:bg-[#122247] shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                                <Check size={16} />
                                Save Selection
                            </button>
                        </div>
                    </MotionDiv>
                </div>
            )}
        </AnimatePresence>

        {/* Card Detail Modal */}
        <AnimatePresence>
            {selectedCard && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
                    <MotionDiv 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedCard(null)}
                        className="absolute inset-0 bg-[#192f61]/90 backdrop-blur-sm"
                    />
                    <MotionDiv 
                        layoutId={`card-${selectedCard.id}`}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className={`relative w-full max-w-sm aspect-[1/1.58] ${selectedCard.color} rounded-3xl shadow-2xl p-8 overflow-hidden`}
                    >
                        <button 
                            onClick={() => setSelectedCard(null)}
                            className="absolute top-4 right-4 p-2 bg-black/20 text-white rounded-full hover:bg-black/30 z-20"
                         aria-label="Close">
                            <X size={20} />
                        </button>

                        <div className="absolute inset-0 bg-noise pointer-events-none mix-blend-overlay" />
                        
                        <div className="relative z-10 h-full flex flex-col justify-between text-white">
                            <div>
                                <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm tracking-wider uppercase">
                                    Mastered
                                </span>
                            </div>
                            
                            <div>
                                <div className="text-6xl font-black opacity-20 mb-2">{selectedCard.number || selectedCard.id}</div>
                                <h2 className="text-3xl font-bold leading-tight drop-shadow-md mb-4">
                                    {selectedCard.title || selectedCard.text}
                                </h2>
                            </div>

                            <div className="flex items-center gap-2 text-white/80">
                                <Trophy size={20} />
                                <span className="text-sm font-medium">Added to Trophy Room</span>
                            </div>
                        </div>
                    </MotionDiv>
                </div>
            )}
        </AnimatePresence>

        {/* Needs Work List Modal */}
        <AnimatePresence>
            {showNeedsWorkModal && (
                <MotionDiv className="fixed inset-0 z-[60] flex items-center justify-center p-6">
                    <MotionDiv initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowNeedsWorkModal(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
                    <MotionDiv initial={{scale:0.9, y:20}} animate={{scale:1, y:0}} exit={{scale:0.9, y:20}} className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden relative z-10">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800">Focus Areas (Needs Work)</h3>
                            <button onClick={() => setShowNeedsWorkModal(false)} aria-label="Close"><X size={20} className="text-slate-400"/></button>
                        </div>
                        <div className="p-4 space-y-2">
                            {needsWorkCards.map(card => (
                                <div key={card.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className={`w-8 h-8 rounded-lg ${card.color} flex items-center justify-center text-white text-xs font-bold`}>{card.number || card.id}</div>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-slate-700 line-clamp-1">{card.title || card.text}</p>
                                        <p className="text-xs text-slate-400">{card.category}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </MotionDiv>
                </MotionDiv>
            )}
        </AnimatePresence>

        {/* Settings Modal */}
        <SettingsModal 
            isOpen={isSettingsOpen} 
            onClose={() => setIsSettingsOpen(false)}
            user={stats}
        />

        {/* Reusing Streak Celebration for Streak History View */}
        <StreakCelebration 
            isOpen={showStreakModal}
            streakDays={stats.streak.current}
            onClose={() => setShowStreakModal(false)}
            onShare={() => setShowStreakModal(false)}
        />
    </div>
  );
};

export default ProfileView;
