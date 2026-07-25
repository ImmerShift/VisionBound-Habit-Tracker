import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, CheckCircle2, Lock, ChevronLeft, BookOpen, Clock, GraduationCap, ArrowRight, ShieldCheck, Users, Star, FileText, HelpCircle, MessageSquare, Download, Upload } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Course, UserCourseProgress, AppNotification, AssignmentSubmission } from '../types';
import { CARDS } from '../constants';
import { generateLessonCompleteAlert } from '../services/NotificationLogic';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useAuth } from '../contexts/AuthContext';
import CertificateGenerator from './CertificateGenerator';

const MotionDiv = motion.div as any;

interface AcademyViewProps {
  courses: Course[];
  progress: UserCourseProgress[];
  onLessonComplete: (courseId: string, lessonId: string) => void;
  onNavigateToHabit?: (cardId: string) => void;
  onNotify?: (notification: AppNotification) => void;
  assignmentSubmissions?: AssignmentSubmission[];
  onAssignmentSubmit?: (submission: AssignmentSubmission) => void;
}

const AcademyView: React.FC<AcademyViewProps> = ({ 
  courses = [], 
  progress = [], 
  onLessonComplete,
  onNavigateToHabit,
  onNotify,
  assignmentSubmissions = [],
  onAssignmentSubmit
}) => {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<'catalog' | 'overview' | 'player'>('catalog');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'discussions'>('overview');
  const [showUnlockToast, setShowUnlockToast] = useState<{ cardTitle: string } | null>(null);

  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const activeCourse = courses.find(c => c.id === activeCourseId);
  const userProgress = progress.find(p => p.courseId === activeCourseId);
  const activeLesson = activeCourse?.modules?.flatMap(m => m.lessons)?.find(l => l.id === activeLessonId);

  // Helper: Is lesson completed?
  const isLessonCompleted = (lessonId: string) => {
    return userProgress?.completedLessonIds?.includes(lessonId) || false;
  };

  const handleOpenCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    setViewMode('overview');
    window.scrollTo({ top: 0 });
  };

  const handleStartCourse = () => {
    if (!activeCourse) return;
    
    // Find first uncompleted lesson, or just the first lesson
    let lessonToStart = activeCourse.modules[0]?.lessons[0]?.id;
    if (userProgress && userProgress.completedLessonIds.length > 0) {
        for (const mod of activeCourse.modules) {
            for (const les of mod.lessons) {
                if (!userProgress.completedLessonIds.includes(les.id)) {
                    lessonToStart = les.id;
                    break;
                }
            }
            if (lessonToStart !== activeCourse.modules[0]?.lessons[0]?.id) break;
        }
    }

    setActiveLessonId(lessonToStart);
    setViewMode('player');
    setQuizAnswers({});
    setQuizSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setQuizAnswers({});
    setQuizSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleComplete = (courseId: string, lessonId: string) => {
    onLessonComplete(courseId, lessonId);
    
    if (activeLesson?.associatedCardId) {
       const card = CARDS.find(c => String(c.id) === String(activeLesson.associatedCardId));
       if (card) {
           setShowUnlockToast({ cardTitle: card.title || card.text || '' });
           setTimeout(() => setShowUnlockToast(null), 3000);
       }
    }

    if (onNotify && activeLesson) {
        const notif = generateLessonCompleteAlert(activeLesson.title);
        onNotify(notif);
    }
  };

  const handleQuizSubmit = () => {
      if (!activeLesson?.quiz) return;
      setQuizSubmitted(true);
      
      // Check if all correct
      let allCorrect = true;
      activeLesson.quiz.forEach((q: any) => {
          if (quizAnswers[q.id] !== q.correctIndex) allCorrect = false;
      });

      if (allCorrect && activeCourse) {
          handleComplete(activeCourse.id, activeLesson.id);
      }
  };

  const getAssociatedCard = (cardId?: string | number) => {
      return CARDS.find(c => String(c.id) === String(cardId));
  };

  const renderIconForType = (type: string, size = 16) => {
      switch (type) {
          case 'video': return <Play size={size} />;
          case 'text': return <FileText size={size} />;
          case 'quiz': return <HelpCircle size={size} />;
          case 'live': return <Users size={size} />;
          case 'assignment': return <Upload size={size} />;
          default: return <Play size={size} />;
      }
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
        {viewMode === 'catalog' && (
            <div className="space-y-8 animate-in fade-in duration-500">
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
                                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 group cursor-pointer flex flex-col"
                                onClick={() => handleOpenCourse(course.id)}
                            >
                                <div className="h-48 overflow-hidden relative">
                                    <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                    <div className="absolute bottom-4 left-4 text-white">
                                        <div className="flex items-center gap-2 text-xs font-bold mb-1">
                                            <span className="bg-indigo-600/90 backdrop-blur-md px-2 py-0.5 rounded text-white">{course.level}</span>
                                            <span className="flex items-center gap-1"><Clock size={12} /> {course.totalDuration}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="font-bold text-lg text-slate-800 mb-1 leading-tight">{course.title}</h3>
                                    <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">{course.shortDescription || course.description}</p>
                                    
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
        )}

        {/* --- OVERVIEW MODE (FRAPPE LMS STYLE) --- */}
        {viewMode === 'overview' && activeCourse && (
            <div className="animate-in fade-in duration-500 space-y-6">
                <button 
                    onClick={() => setViewMode('catalog')}
                    className="flex items-center gap-2 text-slate-500 hover:text-[#192f61] font-bold text-sm transition-colors"
                >
                    <ChevronLeft size={16} />
                    Back to Catalog
                </button>

                <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                    <div className="h-64 md:h-80 relative">
                        <img src={activeCourse.thumbnailUrl} alt={activeCourse.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-[#192f61]/80 mix-blend-multiply" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#192f61] via-[#192f61]/50 to-transparent" />
                        
                        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 text-white">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="bg-indigo-500 px-3 py-1 rounded-full text-xs font-bold">{activeCourse.level}</span>
                                <div className="flex items-center gap-1 text-yellow-400">
                                    <Star size={14} className="fill-yellow-400" />
                                    <span className="text-sm font-bold text-white">{activeCourse.rating || '4.5'}</span>
                                </div>
                                <div className="flex items-center gap-1 text-slate-300 text-sm">
                                    <Users size={14} />
                                    <span>{activeCourse.enrolledCount || '0'} enrolled</span>
                                </div>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight">{activeCourse.title}</h1>
                            
                            <div className="flex flex-col md:flex-row md:items-center gap-6">
                                {activeCourse.instructorName && (
                                    <div className="flex items-center gap-3">
                                        <img src={activeCourse.instructorAvatar} alt={activeCourse.instructorName} className="w-10 h-10 rounded-full border-2 border-white/20" />
                                        <div>
                                            <p className="text-xs text-slate-300 font-bold uppercase tracking-wider">Instructor</p>
                                            <p className="font-bold text-sm">{activeCourse.instructorName}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="hidden md:block w-px h-8 bg-white/20" />
                                <button 
                                    onClick={handleStartCourse}
                                    className="bg-white text-[#192f61] px-8 py-3 rounded-xl font-black hover:bg-indigo-50 transition-colors shadow-xl flex items-center justify-center gap-2"
                                >
                                    Start Learning <Play size={16} className="fill-[#192f61]" />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 md:p-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
                        <div className="lg:col-span-2 space-y-8">
                            
                            {userProgress && Math.round((userProgress.completedLessonIds.length / activeCourse.modules.flatMap(m => m.lessons).length) * 100) === 100 && (
                                <CertificateGenerator course={activeCourse} userName={user?.name || 'Student'} />
                            )}
                            
                            <div>
                                <h3 className="text-xl font-black text-slate-800 mb-4">About this Course</h3>
                                <div className="prose prose-indigo prose-slate max-w-none">
                                    <ReactMarkdown>{activeCourse.description}</ReactMarkdown>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xl font-black text-slate-800 mb-6">Course Content</h3>
                                <div className="space-y-4">
                                    {activeCourse.modules.map((mod, idx) => (
                                        <div key={mod.id} className="border border-slate-200 rounded-2xl overflow-hidden">
                                            <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
                                                <div>
                                                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1 block">Module {idx + 1}</span>
                                                    <h4 className="font-bold text-slate-800">{mod.title}</h4>
                                                </div>
                                                <span className="text-xs font-bold text-slate-400">{mod.lessons.length} lessons</span>
                                            </div>
                                            <div className="divide-y divide-slate-100">
                                                {mod.lessons.map(lesson => (
                                                    <div key={lesson.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                                                {renderIconForType(lesson.type)}
                                                            </div>
                                                            <span className="font-medium text-slate-700 text-sm">{lesson.title}</span>
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-400">{lesson.duration}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                                <h4 className="font-black text-slate-800 mb-4">Course Features</h4>
                                <ul className="space-y-3 text-sm text-slate-600">
                                    <li className="flex items-center gap-3"><Clock size={16} className="text-indigo-600" /> {activeCourse.totalDuration} of content</li>
                                    <li className="flex items-center gap-3"><FileText size={16} className="text-indigo-600" /> Rich text lessons</li>
                                    <li className="flex items-center gap-3"><HelpCircle size={16} className="text-indigo-600" /> Interactive quizzes</li>
                                    <li className="flex items-center gap-3"><ShieldCheck size={16} className="text-indigo-600" /> Certificate of completion</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* --- PLAYER MODE --- */}
        {viewMode === 'player' && activeCourse && activeLesson && (
            <div className="flex flex-col lg:flex-row h-full gap-0 lg:gap-8 -m-4 lg:m-0 animate-in fade-in duration-500">
                
                {/* Mobile Back Button */}
                <div className="lg:hidden p-4 bg-white border-b border-slate-100 flex items-center gap-2 sticky top-0 z-30">
                    <button onClick={() => setViewMode('overview')} className="p-2 -ml-2 text-slate-500 hover:bg-slate-50 rounded-full">
                        <ChevronLeft size={20} />
                    </button>
                    <span className="font-bold text-slate-800 truncate">{activeCourse.title}</span>
                </div>

                {/* Left: Player Area */}
                <div className="flex-1 flex flex-col bg-white lg:rounded-2xl lg:shadow-sm lg:border border-slate-100 overflow-hidden min-h-[500px]">
                    
                    {/* Content Renderer based on type */}
                    {activeLesson.type === 'video' && (
                        <div className="w-full aspect-video bg-black relative">
                            <iframe 
                                className="w-full h-full"
                                src={activeLesson.videoUrl ? `${activeLesson.videoUrl}?autoplay=1` : ''}
                                title="Lesson Player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    )}

                    {activeLesson.type === 'text' && (
                        <div className="w-full p-8 md:p-12 bg-white prose prose-indigo max-w-none">
                            <ReactMarkdown>{activeLesson.textContent || 'No content provided.'}</ReactMarkdown>
                        </div>
                    )}

                    {activeLesson.type === 'quiz' && activeLesson.quiz && (
                        <div className="w-full p-8 md:p-12 bg-slate-50 border-b border-slate-100">
                            <div className="max-w-3xl mx-auto space-y-8">
                                <div className="text-center mb-8">
                                    <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mx-auto mb-4">
                                        <HelpCircle size={32} />
                                    </div>
                                    <h2 className="text-2xl font-black text-slate-800">Knowledge Check</h2>
                                    <p className="text-slate-500">Answer the following questions to complete this lesson.</p>
                                </div>
                                
                                {activeLesson.quiz.map((q: any, i: number) => (
                                    <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                        <p className="font-bold text-slate-800 mb-4">{i + 1}. {q.text}</p>
                                        <div className="space-y-2">
                                            {q.options.map((opt: string, optIdx: number) => {
                                                const isSelected = quizAnswers[q.id] === optIdx;
                                                const isCorrect = optIdx === q.correctIndex;
                                                
                                                let stateClass = "border-slate-200 hover:border-indigo-300 text-slate-700";
                                                if (isSelected) stateClass = "border-indigo-500 bg-indigo-50 text-indigo-900 font-bold";
                                                if (quizSubmitted) {
                                                    if (isSelected && isCorrect) stateClass = "border-green-500 bg-green-50 text-green-900 font-bold";
                                                    if (isSelected && !isCorrect) stateClass = "border-red-500 bg-red-50 text-red-900 font-bold";
                                                    if (!isSelected && isCorrect) stateClass = "border-green-500 bg-green-50 text-green-900 font-bold"; // highlight correct
                                                }

                                                return (
                                                    <button 
                                                        key={optIdx}
                                                        disabled={quizSubmitted}
                                                        onClick={() => setQuizAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                                                        className={`w-full text-left p-4 rounded-xl border transition-all ${stateClass}`}
                                                    >
                                                        {opt}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                ))}

                                {!quizSubmitted ? (
                                    <button 
                                        onClick={handleQuizSubmit}
                                        disabled={Object.keys(quizAnswers).length !== activeLesson.quiz.length}
                                        className="w-full bg-[#192f61] text-white py-4 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#122247] transition-colors"
                                    >
                                        Submit Answers
                                    </button>
                                ) : (
                                    <div className="text-center p-6 bg-white rounded-2xl border border-slate-200">
                                        <h3 className="font-black text-lg mb-2">Quiz Complete!</h3>
                                        <p className="text-slate-500 mb-4">Check your answers above.</p>
                                        <button 
                                            onClick={() => { setQuizSubmitted(false); setQuizAnswers({}); }}
                                            className="text-indigo-600 font-bold hover:underline"
                                        >
                                            Retake Quiz
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeLesson.type === 'assignment' && (
                        <div className="w-full p-8 md:p-12 bg-white flex flex-col items-center">
                            <div className="max-w-3xl w-full">
                                <div className="flex items-center gap-4 mb-6 text-[#192f61]">
                                    <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
                                        <Upload size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black">Written Assignment</h2>
                                        <p className="text-slate-500 text-sm">Please submit your response below.</p>
                                    </div>
                                </div>

                                <div className="prose prose-indigo prose-slate max-w-none mb-8">
                                    <ReactMarkdown>{activeLesson.assignmentPrompt || 'No prompt provided.'}</ReactMarkdown>
                                </div>

                                {(() => {
                                    const submission = assignmentSubmissions.find(s => s.courseId === activeCourse.id && s.lessonId === activeLesson.id && s.userId === (user?.id || 'current'));
                                    
                                    if (submission) {
                                        return (
                                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="font-bold text-slate-800">Your Submission</h3>
                                                        <p className="text-xs text-slate-500">Submitted on {new Date(submission.submittedAt).toLocaleDateString()}</p>
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${submission.status === 'graded' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                                        {submission.status}
                                                    </span>
                                                </div>
                                                <div className="bg-white p-4 rounded-xl border border-slate-100 mb-4 whitespace-pre-wrap text-sm text-slate-700">
                                                    {submission.content}
                                                </div>
                                                
                                                {submission.status === 'graded' && (
                                                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 mt-4">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h4 className="font-bold text-green-900 flex items-center gap-2"><CheckCircle2 size={16} /> Evaluator Feedback</h4>
                                                            <div className="font-black text-green-700 text-xl">{submission.grade}/100</div>
                                                        </div>
                                                        <p className="text-sm text-green-800">{submission.feedback || 'Great job!'}</p>
                                                    </div>
                                                )}
                                                
                                                {submission.status === 'pending' && (
                                                    <div className="mt-6 flex justify-end">
                                                        <button 
                                                            onClick={() => handleComplete(activeCourse.id, activeLesson.id)}
                                                            className="text-indigo-600 font-bold hover:underline text-sm"
                                                        >
                                                            Mark Lesson as Complete (Optional)
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }

                                    return (
                                        <form 
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                const formData = new FormData(e.currentTarget);
                                                const content = formData.get('content') as string;
                                                if (content.trim() && onAssignmentSubmit) {
                                                    onAssignmentSubmit({
                                                        id: `sub_${Date.now()}`,
                                                        courseId: activeCourse.id,
                                                        lessonId: activeLesson.id,
                                                        userId: user?.id || 'current',
                                                        userName: user?.name || 'Student',
                                                        content,
                                                        status: 'pending',
                                                        submittedAt: new Date().toISOString()
                                                    });
                                                }
                                            }}
                                            className="space-y-4"
                                        >
                                            <div>
                                                <label className="block text-sm font-bold text-slate-700 mb-2">Your Response</label>
                                                <textarea 
                                                    name="content"
                                                    required
                                                    rows={8}
                                                    placeholder="Write your assignment here..."
                                                    className="w-full rounded-xl border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                ></textarea>
                                            </div>
                                            <button 
                                                type="submit"
                                                className="bg-[#192f61] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#122247] transition-colors flex items-center gap-2"
                                            >
                                                <Upload size={16} /> Submit Assignment
                                            </button>
                                        </form>
                                    );
                                })()}
                            </div>
                        </div>
                    )}

                    {activeLesson.type === 'live' && (
                        <div className="w-full p-8 md:p-16 bg-[#192f61] flex flex-col items-center text-center">
                            <div className="w-20 h-20 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-6">
                                <Users size={40} className="text-white" />
                            </div>
                            <h2 className="text-3xl font-black text-white mb-2">Live Class Session</h2>
                            {activeLesson.liveDate && (
                                <p className="text-indigo-200 mb-8 text-lg font-medium">Scheduled for: {new Date(activeLesson.liveDate).toLocaleString()}</p>
                            )}
                            <a 
                                href={activeLesson.liveMeetingUrl || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => {
                                    if (!activeLesson.liveMeetingUrl) e.preventDefault();
                                }}
                                className={`px-8 py-4 rounded-xl font-black text-lg flex items-center gap-3 transition-transform hover:scale-105 ${activeLesson.liveMeetingUrl ? 'bg-indigo-500 text-white shadow-xl shadow-indigo-900/50' : 'bg-slate-700 text-slate-400 cursor-not-allowed'}`}
                            >
                                <Play size={24} />
                                {activeLesson.liveMeetingUrl ? 'Join Meeting Now' : 'Meeting Link Not Available'}
                            </a>
                        </div>
                    )}

                    {/* Lesson Actions & Tabs */}
                    <div className="p-0 border-t border-slate-100 flex-1 flex flex-col">
                        
                        {/* Tab Headers */}
                        <div className="flex border-b border-slate-100 px-6">
                            <button 
                                onClick={() => setActiveTab('overview')}
                                className={`px-4 py-4 font-bold text-sm border-b-2 transition-colors ${activeTab === 'overview' ? 'border-[#192f61] text-[#192f61]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                            >
                                Overview
                            </button>
                            <button 
                                onClick={() => setActiveTab('discussions')}
                                className={`px-4 py-4 font-bold text-sm border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'discussions' ? 'border-[#192f61] text-[#192f61]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                            >
                                <MessageSquare size={16} /> Discussions
                            </button>
                        </div>

                        {/* Tab Content */}
                        <div className="p-6 md:p-8 flex-1">
                            {activeTab === 'overview' && (
                                <div className="space-y-6">
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-800 mb-2">{activeLesson.title}</h2>
                                            <p className="text-slate-500 text-sm">{activeCourse.title} • {activeLesson.duration}</p>
                                        </div>
                                        <button 
                                            onClick={() => handleComplete(activeCourse.id, activeLesson.id)}
                                            disabled={isLessonCompleted(activeLesson.id)}
                                            className={`
                                                px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all
                                                ${isLessonCompleted(activeLesson.id) 
                                                    ? 'bg-green-100 text-green-700 cursor-default' 
                                                    : 'bg-[#192f61] text-white hover:bg-[#122247] shadow-lg'
                                                }
                                            `}
                                        >
                                            {isLessonCompleted(activeLesson.id) ? (
                                                <><CheckCircle2 size={18} /> Completed</>
                                            ) : (
                                                <><span>Mark as Complete</span> <ArrowRight size={18} /></>
                                            )}
                                        </button>
                                    </div>

                                    {/* Habit Bridge Card */}
                                    {getAssociatedCard(activeLesson.associatedCardId) && (
                                        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 md:p-6 flex flex-col md:flex-row items-center gap-4 md:gap-6 mt-6">
                                            <div className={`w-16 h-20 md:w-20 md:h-24 rounded-lg ${getAssociatedCard(activeLesson.associatedCardId)?.color} flex items-center justify-center shadow-md flex-shrink-0 text-white font-bold`}>
                                                {getAssociatedCard(activeLesson.associatedCardId)?.number || getAssociatedCard(activeLesson.associatedCardId)?.id}
                                            </div>
                                            <div className="flex-1 text-center md:text-left">
                                                <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1 flex items-center justify-center md:justify-start gap-1">
                                                    <ShieldCheck size={12} />
                                                    Habit Bridge
                                                </div>
                                                <h3 className="font-bold text-slate-800 text-sm md:text-base mb-1">
                                                    Unlock "{getAssociatedCard(activeLesson.associatedCardId)?.title}"
                                                </h3>
                                                <p className="text-slate-500 text-xs md:text-sm mb-3">
                                                    This lesson teaches the core principle behind this habit card.
                                                </p>
                                                {onNavigateToHabit && (
                                                    <button 
                                                        onClick={() => onNavigateToHabit(String(activeLesson.associatedCardId))}
                                                        className="text-xs font-bold text-indigo-700 bg-white border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
                                                    >
                                                        View Habit Card
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'discussions' && (
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0" />
                                        <div className="flex-1">
                                            <textarea 
                                                placeholder="Ask a question or share a thought..."
                                                className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61] resize-none h-24"
                                            />
                                            <div className="flex justify-end mt-2">
                                                <button className="bg-[#192f61] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#122247]">Post</button>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="border-t border-slate-100 pt-6 space-y-6">
                                        {/* Mock Comment */}
                                        <div className="flex gap-4">
                                            <img src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="User" className="w-10 h-10 rounded-full" />
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-bold text-slate-800 text-sm">Jane Cooper</span>
                                                    <span className="text-xs text-slate-400">2 days ago</span>
                                                </div>
                                                <p className="text-sm text-slate-600 mb-2">This module really changed how I approach difficult conversations. The L.A.S.T. method is so simple but effective!</p>
                                                <button className="text-xs font-bold text-indigo-600 hover:underline">Reply</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Sidebar / Playlist */}
                <div className="w-full lg:w-80 flex-shrink-0 bg-white lg:rounded-2xl lg:shadow-sm lg:border border-slate-100 flex flex-col h-[500px] lg:h-auto">
                    <div className="p-4 border-b border-slate-100 hidden lg:flex items-center gap-2">
                        <button onClick={() => setViewMode('overview')} className="hover:bg-slate-50 p-1 rounded-md transition-colors">
                            <ChevronLeft size={18} className="text-slate-400" />
                        </button>
                        <h3 className="font-bold text-slate-800 text-sm truncate">{activeCourse.title}</h3>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                        {activeCourse.modules.map(module => (
                            <div key={module.id} className="mb-2">
                                <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 rounded-lg mb-1">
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
                                                ) : (
                                                    <div className={`w-4 h-4 rounded-full border-2 ${isActive ? 'border-indigo-400' : 'border-slate-300'}`} />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm truncate ${isActive ? 'font-bold' : 'font-medium'}`}>{lesson.title}</p>
                                                <div className="flex items-center gap-1 mt-0.5 text-xs text-slate-400">
                                                    {renderIconForType(lesson.type, 12)}
                                                    <span>{lesson.duration}</span>
                                                </div>
                                            </div>
                                        </button>
                                    )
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
