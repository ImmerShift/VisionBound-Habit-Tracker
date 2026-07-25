import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, GripVertical, Trash2, Edit2, Play, FileText, HelpCircle, Save, ChevronDown, ChevronRight, X, CheckCircle2, Users } from 'lucide-react';
import { Course, Module, Lesson, AssignmentSubmission } from '../types';

const MotionDiv = motion.div as any;

interface InstructorDashboardViewProps {
  initialCourses?: Course[];
  onSaveCourses?: (courses: Course[]) => void;
  submissions?: AssignmentSubmission[];
  onUpdateSubmission?: (submission: AssignmentSubmission) => void;
}

const InstructorDashboardView: React.FC<InstructorDashboardViewProps> = ({ 
  initialCourses = [], 
  onSaveCourses,
  submissions = [],
  onUpdateSubmission
}) => {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'courses' | 'evaluator' | 'cohorts' | 'mentorship'>('courses');
  
  // Expanded states for UI
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  const activeCourse = courses.find(c => c.id === activeCourseId);

  // Evaluator State
  const [evaluatingSubmission, setEvaluatingSubmission] = useState<AssignmentSubmission | null>(null);
  const [gradeInput, setGradeInput] = useState<string>('');
  const [feedbackInput, setFeedbackInput] = useState<string>('');

  // Cohort & Mentorship State (Mock)
  const [cohorts, setCohorts] = useState<any[]>([
    {
      id: 'coh-1',
      courseId: courses[0]?.id || 'c-1',
      name: 'Fall 2026 Batch',
      startDate: '2026-09-01',
      endDate: '2026-12-15',
      instructorIds: ['inst-1'],
      studentIds: ['s1', 's2', 's3', 's4']
    }
  ]);
  const [mentorshipSlots, setMentorshipSlots] = useState<any[]>([
    {
      id: 'ms-1',
      instructorId: 'inst-1',
      instructorName: 'Sarah Jenkins',
      studentId: 's1',
      studentName: 'David Chen',
      date: '2026-08-15',
      time: '14:00',
      meetingUrl: 'https://zoom.us/j/987654321',
      status: 'scheduled'
    }
  ]);

  const handleCreateCourse = () => {
    const newCourse: Course = {
      id: `c-new-${Date.now()}`,
      title: 'Untitled Course',
      description: '',
      shortDescription: '',
      thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1600&q=80',
      level: 'Beginner',
      totalDuration: '0 min',
      modules: []
    };
    setCourses([...courses, newCourse]);
    setActiveCourseId(newCourse.id);
  };

  const updateActiveCourse = (updates: Partial<Course>) => {
    if (!activeCourse) return;
    setCourses(courses.map(c => c.id === activeCourse.id ? { ...c, ...updates } : c));
  };

  const handleAddModule = () => {
    if (!activeCourse) return;
    const newModule: Module = {
      id: `m-new-${Date.now()}`,
      title: 'New Chapter',
      description: '',
      lessons: []
    };
    updateActiveCourse({ modules: [...activeCourse.modules, newModule] });
    setExpandedModules({ ...expandedModules, [newModule.id]: true });
  };

  const handleUpdateModule = (moduleId: string, title: string) => {
    if (!activeCourse) return;
    const updatedModules = activeCourse.modules.map(m => 
      m.id === moduleId ? { ...m, title } : m
    );
    updateActiveCourse({ modules: updatedModules });
  };

  const handleDeleteModule = (moduleId: string) => {
    if (!activeCourse) return;
    updateActiveCourse({ modules: activeCourse.modules.filter(m => m.id !== moduleId) });
  };

  const handleAddLesson = (moduleId: string, type: Lesson['type']) => {
    if (!activeCourse) return;
    const newLesson: Lesson = {
      id: `l-new-${Date.now()}`,
      title: 'New Lesson',
      type,
      duration: '5 min',
      textContent: type === 'text' ? 'Start writing here...' : undefined
    };
    
    const updatedModules = activeCourse.modules.map(m => {
      if (m.id === moduleId) {
        return { ...m, lessons: [...m.lessons, newLesson] };
      }
      return m;
    });
    
    updateActiveCourse({ modules: updatedModules });
    setExpandedModules({ ...expandedModules, [moduleId]: true });
  };

  const handleUpdateLesson = (moduleId: string, lessonId: string, updates: Partial<Lesson>) => {
    if (!activeCourse) return;
    const updatedModules = activeCourse.modules.map(m => {
      if (m.id === moduleId) {
        return {
          ...m,
          lessons: m.lessons.map(l => l.id === lessonId ? { ...l, ...updates } : l)
        };
      }
      return m;
    });
    updateActiveCourse({ modules: updatedModules });
  };

  const handleDeleteLesson = (moduleId: string, lessonId: string) => {
    if (!activeCourse) return;
    const updatedModules = activeCourse.modules.map(m => {
      if (m.id === moduleId) {
        return { ...m, lessons: m.lessons.filter(l => l.id !== lessonId) };
      }
      return m;
    });
    updateActiveCourse({ modules: updatedModules });
  };

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const renderIconForType = (type: string, size = 16) => {
      switch (type) {
          case 'video': return <Play size={size} />;
          case 'text': return <FileText size={size} />;
          case 'quiz': return <HelpCircle size={size} />;
          case 'live': return <Users size={size} />;
          case 'assignment': return <Edit2 size={size} />;
          default: return <Play size={size} />;
      }
  };

  return (
    <div className="min-h-full pb-20 animate-in fade-in duration-500 max-w-6xl mx-auto">
      
      {/* Tabs */}
      {!activeCourse && (
        <div className="flex border-b border-slate-200 mb-8 overflow-x-auto">
            <button 
                onClick={() => setActiveTab('courses')}
                className={`px-6 py-4 font-bold text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'courses' ? 'border-[#192f61] text-[#192f61]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
                Course Builder
            </button>
            <button 
                onClick={() => setActiveTab('evaluator')}
                className={`px-6 py-4 font-bold text-sm border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'evaluator' ? 'border-[#192f61] text-[#192f61]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
                Evaluator Dashboard
                {submissions.filter(s => s.status === 'pending').length > 0 && (
                  <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">{submissions.filter(s => s.status === 'pending').length}</span>
                )}
            </button>
            <button 
                onClick={() => setActiveTab('cohorts')}
                className={`px-6 py-4 font-bold text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'cohorts' ? 'border-[#192f61] text-[#192f61]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
                Cohorts & Batches
            </button>
            <button 
                onClick={() => setActiveTab('mentorship')}
                className={`px-6 py-4 font-bold text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'mentorship' ? 'border-[#192f61] text-[#192f61]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
                Mentorship
            </button>
        </div>
      )}

      {activeTab === 'courses' ? (
        <>
          {!activeCourse ? (
            <div className="space-y-8">
          <div className="flex items-center justify-between mb-6">
            <div>
                <h1 className="text-2xl font-black text-[#192f61]">Course Designer</h1>
                <p className="text-slate-500 text-sm">Design structured courses with a 3-level hierarchy (Course &gt; Chapter &gt; Lesson).</p>
            </div>
            <button 
              onClick={handleCreateCourse}
              className="bg-[#192f61] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-[#122247] transition-colors"
            >
              <Plus size={18} /> New Course
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <div 
                key={course.id} 
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 group flex flex-col"
              >
                <div className="h-32 bg-slate-100 relative">
                  <img src={course.thumbnailUrl} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 text-xs font-bold rounded shadow-sm text-slate-700">
                    {course.modules.length} Chapters
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-slate-800 mb-1">{course.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">{course.shortDescription || 'No description provided.'}</p>
                  
                  <button 
                    onClick={() => setActiveCourseId(course.id)}
                    className="w-full py-2 bg-indigo-50 text-indigo-700 font-bold rounded-lg text-sm hover:bg-indigo-100 transition-colors"
                  >
                    Edit Structure
                  </button>
                </div>
              </div>
            ))}
            
            {courses.length === 0 && (
              <div className="col-span-full py-16 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl text-center bg-slate-50/50">
                <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-4">
                  <FileText size={32} />
                </div>
                <h3 className="font-bold text-slate-700 mb-2">No Courses Yet</h3>
                <p className="text-slate-500 text-sm max-w-md mb-6">Create your first course by building out a structure of chapters and lessons.</p>
                <button 
                  onClick={handleCreateCourse}
                  className="bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-50 shadow-sm"
                >
                  <Plus size={18} /> Create Course
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Editor Header */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1 space-y-4">
               <div className="flex items-center gap-2 text-slate-500 text-sm font-bold mb-2">
                 <button onClick={() => setActiveCourseId(null)} className="hover:text-indigo-600 transition-colors">Courses</button>
                 <span>/</span>
                 <span className="text-slate-800">Editor</span>
               </div>
               <input 
                 type="text" 
                 value={activeCourse.title}
                 onChange={(e) => updateActiveCourse({ title: e.target.value })}
                 className="text-3xl font-black text-slate-800 w-full bg-transparent outline-none focus:ring-2 focus:ring-indigo-100 rounded-lg px-2 py-1 -ml-2 transition-all"
                 placeholder="Course Title"
               />
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  if (onSaveCourses) onSaveCourses(courses);
                  setActiveCourseId(null);
                }}
                className="bg-[#192f61] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-[#122247] shadow-lg"
              >
                <Save size={18} /> Save & Close
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left: Metadata */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">
                <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-3">Course Details</h3>
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Short Description</label>
                  <textarea 
                    value={activeCourse.shortDescription}
                    onChange={(e) => updateActiveCourse({ shortDescription: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none h-20"
                    placeholder="Brief summary..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Description (Markdown)</label>
                  <textarea 
                    value={activeCourse.description}
                    onChange={(e) => updateActiveCourse({ description: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none h-40"
                    placeholder="Rich text description..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Level</label>
                    <select 
                      value={activeCourse.level}
                      onChange={(e) => updateActiveCourse({ level: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Duration</label>
                    <input 
                      type="text"
                      value={activeCourse.totalDuration}
                      onChange={(e) => updateActiveCourse({ totalDuration: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="e.g. 2h 30m"
                    />
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thumbnail URL</label>
                  <input 
                    type="text"
                    value={activeCourse.thumbnailUrl}
                    onChange={(e) => updateActiveCourse({ thumbnailUrl: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right: Structure Builder */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-slate-800 text-lg">Curriculum Structure</h3>
                <button 
                  onClick={handleAddModule}
                  className="text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg font-bold text-sm hover:bg-indigo-100 transition-colors flex items-center gap-2"
                >
                  <Plus size={16} /> Add Chapter
                </button>
              </div>

              {activeCourse.modules.length === 0 ? (
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center text-slate-500">
                  <p className="mb-4">No chapters yet. Group your lessons into chapters.</p>
                  <button onClick={handleAddModule} className="mx-auto text-[#192f61] font-bold underline">Create First Chapter</button>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeCourse.modules.map((module, mIndex) => (
                    <div key={module.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                      {/* Chapter Header */}
                      <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center gap-3">
                        <GripVertical size={20} className="text-slate-400 cursor-grab active:cursor-grabbing" />
                        <button onClick={() => toggleModule(module.id)} className="p-1 hover:bg-slate-200 rounded text-slate-500 transition-colors">
                           {expandedModules[module.id] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>
                        <div className="flex-1 font-bold text-slate-800 flex items-center gap-2">
                           <span className="text-xs text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md uppercase tracking-wider">Chapter {mIndex + 1}</span>
                           <input 
                             type="text" 
                             value={module.title}
                             onChange={(e) => handleUpdateModule(module.id, e.target.value)}
                             className="bg-transparent border-none outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 flex-1 min-w-[200px]"
                           />
                        </div>
                        <button onClick={() => handleDeleteModule(module.id)} className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-white transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {/* Chapter Lessons */}
                      {expandedModules[module.id] && (
                        <div className="p-4 space-y-3 bg-white">
                          {module.lessons.length === 0 && (
                            <p className="text-sm text-slate-400 italic text-center py-4">No lessons in this chapter yet.</p>
                          )}
                          
                          {module.lessons.map((lesson, lIndex) => (
                            <div key={lesson.id} className="border border-slate-200 rounded-xl p-3 flex flex-col gap-3 group">
                              <div className="flex items-center gap-3">
                                <GripVertical size={16} className="text-slate-300 cursor-grab" />
                                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                  {renderIconForType(lesson.type, 16)}
                                </div>
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                                  <input 
                                    type="text"
                                    value={lesson.title}
                                    onChange={(e) => handleUpdateLesson(module.id, lesson.id, { title: e.target.value })}
                                    className="font-bold text-sm text-slate-700 bg-transparent outline-none focus:bg-slate-50 px-2 py-1 rounded"
                                    placeholder="Lesson Title"
                                  />
                                  <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2 text-xs">
                                      <label className="text-slate-400 font-bold">Type:</label>
                                      <select 
                                        value={lesson.type}
                                        onChange={(e) => handleUpdateLesson(module.id, lesson.id, { type: e.target.value as any })}
                                        className="bg-slate-50 border border-slate-200 rounded p-1 outline-none font-medium"
                                      >
                                        <option value="video">Video</option>
                                        <option value="text">Text/Article</option>
                                        <option value="quiz">Quiz</option>
                                        <option value="assignment">Assignment</option>
                                        <option value="live">Live Class</option>
                                      </select>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs">
                                      <label className="text-slate-400 font-bold">Duration:</label>
                                      <input 
                                        type="text" 
                                        value={lesson.duration} 
                                        onChange={(e) => handleUpdateLesson(module.id, lesson.id, { duration: e.target.value })}
                                        className="bg-slate-50 border border-slate-200 rounded p-1 w-16 outline-none font-medium text-center"
                                      />
                                    </div>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => handleDeleteLesson(module.id, lesson.id)}
                                  className="text-slate-300 hover:text-red-500 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                              
                              {/* Extended Content Fields based on type */}
                              <div className="pl-11 pr-8">
                                {lesson.type === 'video' && (
                                  <input 
                                    type="text"
                                    placeholder="Video URL (YouTube, Vimeo, etc.)"
                                    value={lesson.videoUrl || ''}
                                    onChange={(e) => handleUpdateLesson(module.id, lesson.id, { videoUrl: e.target.value })}
                                    className="w-full text-sm border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-300 outline-none"
                                  />
                                )}
                                {lesson.type === 'text' && (
                                  <textarea 
                                    placeholder="Lesson content (Markdown supported)"
                                    value={lesson.textContent || ''}
                                    onChange={(e) => handleUpdateLesson(module.id, lesson.id, { textContent: e.target.value })}
                                    className="w-full text-sm border border-slate-200 rounded-lg p-3 focus:ring-1 focus:ring-indigo-300 outline-none resize-y min-h-[100px]"
                                  />
                                )}
                                {lesson.type === 'quiz' && (
                                  <div className="bg-amber-50 text-amber-800 text-xs p-3 rounded-lg border border-amber-200 flex gap-2">
                                     <HelpCircle size={14} className="shrink-0 mt-0.5" />
                                     <span>Quiz question editor would render here. (Advanced logic placeholder)</span>
                                  </div>
                                )}
                                {lesson.type === 'assignment' && (
                                  <textarea 
                                    placeholder="Assignment Prompt (Markdown supported)"
                                    value={lesson.assignmentPrompt || ''}
                                    onChange={(e) => handleUpdateLesson(module.id, lesson.id, { assignmentPrompt: e.target.value })}
                                    className="w-full text-sm border border-slate-200 rounded-lg p-3 focus:ring-1 focus:ring-indigo-300 outline-none resize-y min-h-[100px]"
                                  />
                                )}
                                {lesson.type === 'live' && (
                                  <div className="space-y-3 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                                    <div>
                                      <label className="block text-xs font-bold text-slate-700 mb-1">Live Meeting URL (e.g., Zoom Link)</label>
                                      <input 
                                        type="text"
                                        placeholder="https://zoom.us/j/..."
                                        value={lesson.liveMeetingUrl || ''}
                                        onChange={(e) => handleUpdateLesson(module.id, lesson.id, { liveMeetingUrl: e.target.value })}
                                        className="w-full text-sm border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-300 outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-bold text-slate-700 mb-1">Scheduled Date & Time</label>
                                      <input 
                                        type="datetime-local"
                                        value={lesson.liveDate || ''}
                                        onChange={(e) => handleUpdateLesson(module.id, lesson.id, { liveDate: e.target.value })}
                                        className="w-full text-sm border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-300 outline-none"
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}

                          <div className="pt-2 pl-4 flex gap-2 flex-wrap">
                            <span className="text-sm font-bold text-slate-400 py-1.5">Add Lesson:</span>
                            <button onClick={() => handleAddLesson(module.id, 'video')} className="text-xs font-bold bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:bg-slate-50 transition-colors flex items-center gap-1"><Play size={12}/> Video</button>
                            <button onClick={() => handleAddLesson(module.id, 'text')} className="text-xs font-bold bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:bg-slate-50 transition-colors flex items-center gap-1"><FileText size={12}/> Text</button>
                            <button onClick={() => handleAddLesson(module.id, 'quiz')} className="text-xs font-bold bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:bg-slate-50 transition-colors flex items-center gap-1"><HelpCircle size={12}/> Quiz</button>
                            <button onClick={() => handleAddLesson(module.id, 'assignment')} className="text-xs font-bold bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:bg-slate-50 transition-colors flex items-center gap-1"><Edit2 size={12}/> Assignment</button>
                            <button onClick={() => handleAddLesson(module.id, 'live')} className="text-xs font-bold bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:bg-slate-50 transition-colors flex items-center gap-1">Live Class</button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        </div>
      )}
      </>
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-2xl font-black text-[#192f61] mb-2">Evaluator Dashboard</h2>
            <p className="text-slate-500 text-sm mb-6">Review, grade, and provide feedback on student assignments.</p>

            {submissions.length === 0 ? (
              <div className="py-12 text-center text-slate-500 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                <CheckCircle2 size={32} className="mx-auto mb-3 text-slate-400" />
                <h3 className="font-bold text-slate-700">All caught up!</h3>
                <p className="text-sm">No assignments require grading right now.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* List of Submissions */}
                <div className="space-y-4">
                  <h3 className="font-bold text-slate-800">Pending & Recent Submissions</h3>
                  <div className="space-y-3">
                    {submissions.map(sub => {
                      const courseName = courses.find(c => c.id === sub.courseId)?.title || 'Unknown Course';
                      const isSelected = evaluatingSubmission?.id === sub.id;
                      
                      return (
                        <div 
                          key={sub.id} 
                          onClick={() => {
                            setEvaluatingSubmission(sub);
                            setGradeInput(sub.grade?.toString() || '');
                            setFeedbackInput(sub.feedback || '');
                          }}
                          className={`p-4 rounded-xl cursor-pointer transition-colors border ${
                            isSelected 
                              ? 'border-indigo-500 bg-indigo-50' 
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-bold text-slate-800">{sub.userName}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              sub.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                            }`}>
                              {sub.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mb-1">{courseName}</p>
                          <p className="text-xs text-slate-400">Submitted: {new Date(sub.submittedAt).toLocaleDateString()}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Evaluator Panel */}
                <div>
                  {evaluatingSubmission ? (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full sticky top-6">
                      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                        <div>
                          <h3 className="font-bold text-slate-800">{evaluatingSubmission.userName}'s Submission</h3>
                          <p className="text-xs text-slate-500">{courses.find(c => c.id === evaluatingSubmission.courseId)?.title}</p>
                        </div>
                        <button onClick={() => setEvaluatingSubmission(null)} className="p-1 hover:bg-slate-200 rounded">
                          <X size={16} className="text-slate-500" />
                        </button>
                      </div>
                      
                      <div className="p-6 flex-1 overflow-y-auto">
                        <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-700 whitespace-pre-wrap border border-slate-200 mb-6">
                          {evaluatingSubmission.content}
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Grade (0-100)</label>
                            <input 
                              type="number"
                              min="0"
                              max="100"
                              value={gradeInput}
                              onChange={(e) => setGradeInput(e.target.value)}
                              className="w-32 border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Feedback</label>
                            <textarea 
                              rows={4}
                              value={feedbackInput}
                              onChange={(e) => setFeedbackInput(e.target.value)}
                              placeholder="Provide constructive feedback..."
                              className="w-full border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-between items-center">
                        <button
                          onClick={() => {
                            setFeedbackInput("Loading AI review...");
                            setTimeout(() => {
                              setGradeInput("85");
                              setFeedbackInput("### AI Review\n\n**Strengths:**\n- Good use of the LAST framework.\n- Empathetic tone.\n\n**Areas for Improvement:**\n- Could offer a more specific timeline for the resolution.\n\n*This feedback was generated by AI.*");
                            }, 1500);
                          }}
                          className="text-indigo-600 font-bold hover:bg-indigo-100 px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                          Auto-Review
                        </button>
                        <button 
                          onClick={() => {
                            if (onUpdateSubmission) {
                              onUpdateSubmission({
                                ...evaluatingSubmission,
                                status: 'graded',
                                grade: Number(gradeInput),
                                feedback: feedbackInput
                              });
                            }
                            setEvaluatingSubmission(null);
                          }}
                          className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-indigo-700"
                        >
                          <Save size={16} /> Save Grade
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-12 text-center text-slate-500 bg-slate-50/50">
                      <FileText size={32} className="mb-4 text-slate-400" />
                      <p>Select a submission from the list to review and grade.</p>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        </div>
      )}
      
      {activeTab === 'cohorts' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-[#192f61]">Cohorts & Batches</h2>
              <p className="text-slate-500 text-sm">Manage time-bound student groups and peer visibility.</p>
            </div>
            <button className="bg-[#192f61] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-[#122247] transition-colors">
              <Plus size={18} /> New Cohort
            </button>
          </div>
          
          {cohorts.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-500 shadow-sm border border-slate-200">
              <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users size={32} />
              </div>
              <h3 className="font-bold text-slate-700 mb-2">No Active Cohorts</h3>
              <p className="max-w-md mx-auto text-sm">Create a cohort to group students together, set start/end dates, and enable peer-to-peer visibility.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cohorts.map(cohort => (
                <div key={cohort.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                      <Users size={24} />
                    </div>
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Active</span>
                  </div>
                  <h3 className="font-bold text-slate-800 text-lg mb-1">{cohort.name}</h3>
                  <p className="text-xs text-slate-500 mb-4">{courses.find(c => c.id === cohort.courseId)?.title}</p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Students</span>
                      <span className="font-bold text-slate-700">{cohort.studentIds.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Start Date</span>
                      <span className="font-bold text-slate-700">{new Date(cohort.startDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <button className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-lg text-sm border border-slate-200 transition-colors">
                    Manage Cohort
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'mentorship' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-2xl font-black text-[#192f61] mb-2">Mentorship Sessions</h2>
            <p className="text-slate-500 text-sm mb-6">Manage your 1-on-1 coaching slots and scheduled meetings.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="border border-slate-200 rounded-xl p-6">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Plus size={18} /> Add Open Slot</h3>
                  <div className="space-y-4">
                     <div>
                       <label className="block text-sm font-bold text-slate-700 mb-1">Date</label>
                       <input type="date" className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-300 outline-none" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-slate-700 mb-1">Time (Duration: 30m)</label>
                       <input type="time" className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-300 outline-none" />
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-slate-700 mb-1">Meeting Link (e.g. Zoom)</label>
                       <input type="url" placeholder="https://zoom.us/j/..." className="w-full border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-300 outline-none" />
                     </div>
                     <button className="w-full bg-[#192f61] text-white py-2.5 rounded-lg font-bold hover:bg-[#122247]">Add Slot</button>
                  </div>
               </div>
               
               <div>
                  <h3 className="font-bold text-slate-800 mb-4">Upcoming Bookings</h3>
                  {mentorshipSlots.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-500">
                      <p className="text-sm">No upcoming 1-on-1 sessions.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mentorshipSlots.map(slot => (
                        <div key={slot.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-800">{slot.studentName}</p>
                            <p className="text-xs text-slate-500">{new Date(slot.date).toLocaleDateString()} at {slot.time}</p>
                          </div>
                          <a 
                            href={slot.meetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-100 whitespace-nowrap"
                          >
                            Join Meeting
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
               </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default InstructorDashboardView;
