
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, CheckCircle2, Lock, ChevronLeft, BookOpen, Clock, GraduationCap, ArrowRight, ShieldCheck } from 'lucide-react';
import { Course, UserCourseProgress, AppNotification } from '../types';
import { CARDS } from '../constants';
import { generateLessonCompleteAlert } from '../services/NotificationLogic';

const MotionDiv = motion.div as any;

interface AcademyViewProps {
  courses: Course[];
  progress: UserCourseProgress[];
  onLessonComplete: (courseId: string, lessonId: string) => void;
  onNavigateToHabit?: (cardId: string) => void;
  onNotify?: (notification: AppNotification) => void;
}

const AcademyView: React.FC<AcademyViewProps> = ({ 
  courses, 
  progress, 
  onLessonComplete,
  onNavigateToHabit,
  onNotify
}) => {
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [showUnlockToast, setShowUnlockToast] = useState<{ cardTitle: string } | null>(null);

  const activeCourse = courses.find(c => c.id === activeCourseId);
  const userProgress = progress.find(p => p.courseId === activeCourseId);

  // Helper: Is lesson completed?
  const isLessonCompleted = (lessonId: string) => {
    return userProgress?.completedLessonIds.includes(lessonId) || false;
  };

  // Helper: Handle Play
  const handlePlayLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper: Handle Complete
  const handleComplete = (courseId: string, lessonId: string) => {
    onLessonComplete(courseId, lessonId);
    
    // 1. Check for Habit Unlock Toast
    const lesson = activeCourse?.modules.flatMap(m => m.lessons).find(l => l.id === lessonId);
    if (lesson?.associatedCardId) {
       const card = CARDS.find(c => c.id === lesson.associatedCardId);
       if (card) {
           setShowUnlockToast({ cardTitle: card.title || card.text });
           setTimeout(() => setShowUnlockToast(null), 3000);
       }
    }

    // 2. Trigger Notification logic
    if (onNotify && lesson) {
        const notif = generateLessonCompleteAlert(lesson.title);
        onNotify(notif);
    }
  };

  const getAssociatedCard = (cardId?: string | number) => {
      return CARDS.find(c => c.id === cardId);
  };

  return (
    <div className="min-h-full pb-20 relative">
        
        {/* UNLOCK TOAST */}
        <AnimatePresence>
            {showUnlockToast && (
                <MotionDiv
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -50 }}
                    className="fixed top-8 left-0 right-0 mx-auto w-fit z-[100]"
                >
                    <div className="bg-[#192f61] text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-3 border border-indigo-400">
                        <div className="bg-green-500 rounded-full p-1">
                            <CheckCircle2 size={16} className="text-white" />
                        </div>
                        <div>
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-200">Habit Unlocked</span>
                            <span className="font-bold text-sm">{showUnlockToast.cardTitle}</span>
                        </div>
                    </div>
                </MotionDiv>
            )}
        </AnimatePresence>

        {/* --- CATALOG MODE --- */}
        {!activeCourse ? (
            <div className="space-y-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-[#192f61]">
                        <GraduationCap size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-[#192f61]">Academy</h1>
                        <p className="text-slate-500 text-sm">Master the principles of VisionBound.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map(course => {
                        const courseProg = progress.find(p => p.courseId === course.id);
                        const percent = courseProg 
                            ? Math.round((courseProg.completedLessonIds.length / course.modules.flatMap(m => m.lessons).length) * 100) 
                            : 0;

                        return (
                            <MotionDiv
                                key={course.id}
                                whileHover={{ y: -5 }}
                                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 group cursor-pointer"
                                onClick={() => setActiveCourseId(course.id)}
                            >
                                <div className="h-48 overflow-hidden relative">
                                    <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                    <div className="absolute bottom-4 left-4 text-white">
                                        <div className="flex items-center gap-2 text-xs font-bold mb-1">
                                            <span className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded">{course.level}</span>
                                            <span className="flex items-center gap-1"><Clock size={12} /> {course.totalDuration}</span>
                                        </div>
                                    </div>
                                    <div className="absolute top-4 right-4 bg-white rounded-full p-3 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                                        <Play size={20} className="fill-[#192f61] text-[#192f61] ml-1" />
                                    </div>
                                </div>
                                
                                <div className="p-5">
                                    <h3 className="font-bold text-lg text-slate-800 mb-2 leading-tight">{course.title}</h3>
                                    <p className="text-sm text-slate-500 line-clamp-2 mb-4">{course.description}</p>
                                    
                                    {/* Progress Bar */}
                                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                                        <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${percent}%` }} />
                                    </div>
                                    <div className="flex justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
                                        <span>{percent}% Complete</span>
                                        <span>{course.modules.length} Modules</span>
                                    </div>
                                </div>
                            </MotionDiv>
                        );
                    })}
                </div>
            </div>
        ) : (
            /* --- PLAYER MODE --- */
            <div className="flex flex-col lg:flex-row h-full gap-0 lg:gap-8 -m-4 lg:m-0">
                
                {/* Mobile Back Button (Top) */}
                <div className="lg:hidden p-4 bg-white border-b border-slate-100 flex items-center gap-2 sticky top-0 z-30">
                    <button onClick={() => setActiveCourseId(null)} className="p-2 -ml-2 text-slate-500 hover:bg-slate-50 rounded-full">
                        <ChevronLeft size={20} />
                    </button>
                    <span className="font-bold text-slate-800 truncate">{activeCourse.title}</span>
                </div>

                {/* Left: Player Area */}
                <div className="flex-1 flex flex-col bg-white lg:rounded-2xl lg:shadow-sm lg:border border-slate-100 overflow-hidden">
                    {/* Video Container */}
                    <div className="w-full aspect-video bg-black relative">
                        {activeLessonId ? (
                            <iframe 
                                className="w-full h-full"
                                src={`${activeCourse.modules.flatMap(m => m.lessons).find(l => l.id === activeLessonId)?.videoUrl}?autoplay=1`}
                                title="Lesson Player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50">
                                <BookOpen size={48} className="mb-4 opacity-50" />
                                <p className="text-sm font-bold uppercase tracking-widest">Select a lesson to start</p>
                            </div>
                        )}
                    </div>

                    {/* Lesson Content & Actions */}
                    <div className="p-6 lg:p-8">
                        {activeLessonId ? (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                {(() => {
                                    const lesson = activeCourse.modules.flatMap(m => m.lessons).find(l => l.id === activeLessonId);
                                    if (!lesson) return null;
                                    const card = getAssociatedCard(lesson.associatedCardId);
                                    const isComplete = isLessonCompleted(lesson.id);

                                    return (
                                        <>
                                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                                                <div>
                                                    <h2 className="text-2xl font-bold text-slate-800 mb-2">{lesson.title}</h2>
                                                    <p className="text-slate-500 text-sm">{activeCourse.title} • {lesson.duration}</p>
                                                </div>
                                                <button 
                                                    onClick={() => handleComplete(activeCourse.id, lesson.id)}
                                                    disabled={isComplete}
                                                    className={`
                                                        px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all
                                                        ${isComplete 
                                                            ? 'bg-green-100 text-green-700 cursor-default' 
                                                            : 'bg-[#192f61] text-white hover:bg-[#122247] shadow-lg'
                                                        }
                                                    `}
                                                >
                                                    {isComplete ? (
                                                        <>
                                                            <CheckCircle2 size={18} /> Completed
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span>Complete & Continue</span>
                                                            <ArrowRight size={18} />
                                                        </>
                                                    )}
                                                </button>
                                            </div>

                                            {/* Habit Bridge Card */}
                                            {card && (
                                                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 md:p-6 flex flex-col md:flex-row items-center gap-4 md:gap-6">
                                                    <div className={`w-16 h-20 md:w-20 md:h-24 rounded-lg ${card.color} flex items-center justify-center shadow-md flex-shrink-0 text-white font-bold`}>
                                                        {card.number || card.id}
                                                    </div>
                                                    <div className="flex-1 text-center md:text-left">
                                                        <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1 flex items-center justify-center md:justify-start gap-1">
                                                            <ShieldCheck size={12} />
                                                            Habit Bridge
                                                        </div>
                                                        <h3 className="font-bold text-slate-800 text-sm md:text-base mb-1">
                                                            Unlock "{card.title}"
                                                        </h3>
                                                        <p className="text-slate-500 text-xs md:text-sm mb-3">
                                                            This lesson teaches the core principle behind this habit card.
                                                        </p>
                                                        {onNavigateToHabit && (
                                                            <button 
                                                                onClick={() => onNavigateToHabit(String(card.id))}
                                                                className="text-xs font-bold text-indigo-700 bg-white border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
                                                            >
                                                                View Habit Card
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <h3 className="text-lg font-bold text-slate-400">Select a lesson from the menu</h3>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Sidebar / Playlist */}
                <div className="w-full lg:w-80 flex-shrink-0 bg-white lg:rounded-2xl lg:shadow-sm lg:border border-slate-100 flex flex-col h-[500px] lg:h-auto">
                    <div className="p-4 border-b border-slate-100 hidden lg:flex items-center gap-2">
                        <button onClick={() => setActiveCourseId(null)} className="hover:bg-slate-50 p-1 rounded-md transition-colors">
                            <ChevronLeft size={18} className="text-slate-400" />
                        </button>
                        <h3 className="font-bold text-slate-800 text-sm">Course Content</h3>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                        {activeCourse.modules.map(module => (
                            <div key={module.id} className="mb-2">
                                <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50 rounded-lg mb-1">
                                    {module.title}
                                </div>
                                {module.lessons.map(lesson => {
                                    const isActive = activeLessonId === lesson.id;
                                    const isComplete = isLessonCompleted(lesson.id);
                                    
                                    return (
                                        <button
                                            key={lesson.id}
                                            onClick={() => handlePlayLesson(lesson.id)}
                                            className={`
                                                w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all
                                                ${isActive 
                                                    ? 'bg-indigo-50 text-indigo-900 border border-indigo-100 shadow-sm' 
                                                    : 'hover:bg-slate-50 text-slate-600 border border-transparent'
                                                }
                                            `}
                                        >
                                            <div className="flex-shrink-0">
                                                {isComplete ? (
                                                    <CheckCircle2 size={16} className="text-green-500 fill-green-50" />
                                                ) : isActive ? (
                                                    <Play size={16} className="text-indigo-600 fill-indigo-600" />
                                                ) : (
                                                    <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className={`text-xs font-bold truncate ${isActive ? 'text-indigo-900' : 'text-slate-700'}`}>
                                                    {lesson.title}
                                                </div>
                                                <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                                                    {lesson.type === 'video' ? 'Video' : 'Quiz'} • {lesson.duration}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        )}
    </div>
  );
};

export default AcademyView;
