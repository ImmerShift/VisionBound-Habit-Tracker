import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Clock,
  ExternalLink,
  Megaphone,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Users,
  Video,
  XCircle
} from 'lucide-react';
import { useLMS } from '../../contexts/LMSContext';
import { UserCourseProgress } from '../../types';
import CertificateGenerator from '../CertificateGenerator';
import LearningPathFlowMap from './LearningPathFlowMap';

interface SharedTabProps {
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  progress: UserCourseProgress[];
  onOpenCourse: (courseId: string) => void;
  onShowToast: (title: string, subtitle?: string) => void;
}

/* ==================== PROGRAMS (LEARNING PATHS) TAB ==================== */
export const ProgramsTab: React.FC<SharedTabProps> = ({
  userId,
  userName,
  progress,
  onOpenCourse,
  onShowToast
}) => {
  const {
    programs,
    courses,
    certificates,
    enrollInProgram,
    ensureCertificateIssued,
    updateCertificateTemplate
  } = useLMS();
  const [expandedCertProgramId, setExpandedCertProgramId] = useState<string | null>(null);

  const getCoursePercent = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return 0;
    const total = course.modules.flatMap((m) => m.lessons).length;
    if (total === 0) return 0;
    const done = progress.find((p) => p.courseId === courseId)?.completedLessonIds.length || 0;
    return Math.min(100, Math.round((done / total) * 100));
  };

  return (
    <div className="space-y-8">
      {/* Interactive Visual Prerequisite Dependency Flow Map */}
      <LearningPathFlowMap
        courses={courses}
        programs={programs}
        progress={progress}
        onOpenCourse={onOpenCourse}
      />

      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Certification Tracks</h2>
          <p className="text-sm text-slate-500 mt-1">
            Structured multi-course programs that unlock a printable path diploma upon 100% completion.
          </p>
        </div>

      {programs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <BookOpen size={28} className="mx-auto text-slate-400 mb-3" />
          <h3 className="font-bold text-slate-800">No Programs Published</h3>
          <p className="text-sm text-slate-500 mt-1">Instructors can bundle courses into certification tracks from Course Builder.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {programs.map((prog) => {
            const linkedCourses = prog.courseIds
              .map((cid) => courses.find((c) => c.id === cid))
              .filter(Boolean);
            const isEnrolled = prog.enrolledUserIds.includes(userId) || prog.enrolledUserIds.includes('current');
            const aggregatePercent =
              linkedCourses.length > 0
                ? Math.round(
                    linkedCourses.reduce((sum, c) => sum + getCoursePercent(c!.id), 0) / linkedCourses.length
                  )
                : 0;

            return (
              <div key={prog.id} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500 mb-2">
                    <span>{prog.level} · {prog.estimatedDuration} · {linkedCourses.length} courses</span>
                    {isEnrolled && <span className="font-semibold text-emerald-700">Enrolled</span>}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{prog.title}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{prog.description}</p>

                  {/* Aggregate Progress */}
                  <div className="mt-5">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-500 font-medium">Track Progress</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-800">{aggregatePercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#192f61] rounded-full transition-all duration-300"
                        style={{ width: `${aggregatePercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Ordered Course Steps */}
                  <div className="mt-5 divide-y divide-slate-100 border-t border-b border-slate-100">
                    {linkedCourses.map((course, idx) => {
                      const pct = getCoursePercent(course!.id);
                      return (
                        <button
                          key={course!.id}
                          type="button"
                          onClick={() => onOpenCourse(course!.id)}
                          className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors px-2 -mx-2 rounded-lg"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 text-xs font-mono tabular-nums font-bold flex items-center justify-center shrink-0">
                              {pct === 100 ? <CheckCircle2 size={14} className="text-emerald-600" /> : idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800 truncate">{course!.title}</p>
                              <p className="text-xs text-slate-500">{course!.totalDuration} · {course!.level}</p>
                            </div>
                          </div>
                          <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">{pct}%</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Credential: <strong className="text-slate-800">{prog.badgeTitle || 'Program Certificate'}</strong>
                  </span>
                  {aggregatePercent === 100 ? (
                    <button
                      type="button"
                      onClick={() => {
                        ensureCertificateIssued({
                          userId,
                          userName,
                          targetType: 'program',
                          targetId: prog.id,
                          targetTitle: prog.title,
                          instructorName: 'VisionBound Faculty'
                        });
                        setExpandedCertProgramId((prev) => (prev === prog.id ? null : prog.id));
                        if (expandedCertProgramId !== prog.id) {
                          onShowToast('Path Certificate Ready', 'Preview, print, or download your PDF certificate below.');
                        }
                      }}
                      className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-emerald-700 whitespace-nowrap"
                    >
                      {expandedCertProgramId === prog.id ? 'Hide Certificate' : 'View & Print Certificate'}
                    </button>
                  ) : !isEnrolled ? (
                    <button
                      type="button"
                      onClick={() => {
                        enrollInProgram(prog.id, userId);
                        onShowToast('Enrolled in Program', prog.title);
                      }}
                      className="bg-[#192f61] text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-[#122247] whitespace-nowrap"
                    >
                      Enroll in Track
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => linkedCourses[0] && onOpenCourse(linkedCourses[0].id)}
                      className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-slate-800 whitespace-nowrap"
                    >
                      Continue Track
                    </button>
                  )}
                </div>

                {aggregatePercent === 100 && expandedCertProgramId === prog.id && (() => {
                  const cert = certificates.find(
                    (c) =>
                      c.targetType === 'program' &&
                      c.targetId === prog.id &&
                      (c.userId === userId || c.userName === userName)
                  );
                  return (
                    <div className="mt-5 pt-5 border-t border-slate-100">
                      <CertificateGenerator
                        certificate={cert}
                        program={prog}
                        studentName={userName}
                        courseTitle={prog.title}
                        completionDate={cert?.issuedAt}
                        pathCourseTitles={linkedCourses.map((c) => c!.title)}
                        onChangeTemplate={(tpl) => cert && updateCertificateTemplate(cert.id, tpl)}
                      />
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
};

/* ==================== BATCHES / COHORTS CLASSROOM TAB ==================== */
export const BatchesTab: React.FC<SharedTabProps> = ({
  userId,
  userName,
  userEmail,
  userRole,
  onOpenCourse,
  onShowToast
}) => {
  const { cohorts, courses, joinCohort, postBatchDiscussion } = useLMS();
  const [selectedCohortId, setSelectedCohortId] = useState<string | null>(null);
  const [classroomTab, setClassroomTab] = useState<'announcements' | 'live' | 'peers' | 'discussion'>('announcements');
  const [discussionInput, setDiscussionInput] = useState('');

  const selectedCohort = cohorts.find((c) => c.id === selectedCohortId);

  const isMember = (cohortId: string) => {
    const c = cohorts.find((item) => item.id === cohortId);
    if (!c) return false;
    return c.studentIds.includes(userId) || c.studentIds.includes('current');
  };

  if (selectedCohort) {
    const linkedCourse = courses.find((c) => c.id === selectedCohort.courseId);
    const announcements = selectedCohort.announcements || [];
    const liveSessions = selectedCohort.liveSessions || [];
    const peers = selectedCohort.students || [];
    const messages = selectedCohort.discussions || [];

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedCohortId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#192f61]"
        >
          <ChevronLeft size={16} />
          <span>Back to All Batches</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-500">
                {linkedCourse?.title || 'Cohort Classroom'} · {new Date(selectedCohort.startDate).toLocaleDateString()} – {new Date(selectedCohort.endDate).toLocaleDateString()}
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">{selectedCohort.name}</h2>
              {selectedCohort.description && (
                <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">{selectedCohort.description}</p>
              )}
            </div>
            {linkedCourse && (
              <button
                type="button"
                onClick={() => onOpenCourse(linkedCourse.id)}
                className="bg-[#192f61] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#122247] whitespace-nowrap shrink-0"
              >
                Open Course Lessons
              </button>
            )}
          </div>

          {/* Classroom Sub-tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mt-5 w-fit max-w-full overflow-x-auto">
            {(
              [
                { id: 'announcements', label: `Announcements (${announcements.length})` },
                { id: 'live', label: `Live Classes (${liveSessions.length})` },
                { id: 'peers', label: `Classmates (${peers.length + 1})` },
                { id: 'discussion', label: `Batch Forum (${messages.length})` }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setClassroomTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  classroomTab === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-6">
            {classroomTab === 'announcements' && (
              <div className="space-y-4">
                {announcements.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">No announcements from your batch instructor yet.</p>
                ) : (
                  announcements.map((ann) => (
                    <div key={ann.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/60">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                        <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                          <Megaphone size={13} className="text-[#192f61]" />
                          {ann.authorName}
                        </span>
                        <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm">{ann.title}</h4>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{ann.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {classroomTab === 'live' && (
              <div className="space-y-3">
                {liveSessions.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">No upcoming live sessions scheduled for this batch.</p>
                ) : (
                  liveSessions.map((session) => (
                    <div
                      key={session.id}
                      className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#192f61]/10 text-[#192f61] flex items-center justify-center shrink-0">
                          <Video size={18} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{session.title}</h4>
                          <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                            {new Date(session.dateTime).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}{' '}
                            · {session.duration} · Host: {session.instructorName}
                          </p>
                        </div>
                      </div>
                      <a
                        href={session.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#192f61] text-white px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#122247] whitespace-nowrap shrink-0"
                      >
                        <span>Join Session</span>
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  ))
                )}
              </div>
            )}

            {classroomTab === 'peers' && (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Cohort Member</span>
                  <span>Course Progress</span>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between bg-indigo-50/40">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#192f61] text-white text-xs font-bold flex items-center justify-center">
                      {userName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{userName} (You)</p>
                      <p className="text-xs text-slate-500 capitalize">{userRole}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">Enrolled</span>
                </div>
                {peers.map((peer) => (
                  <div key={peer.id} className="px-4 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center">
                        {peer.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{peer.name}</p>
                        <p className="text-xs text-slate-500">{peer.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                        <div className="h-full bg-[#192f61] rounded-full" style={{ width: `${peer.progressPercent}%` }} />
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold text-slate-700 w-9 text-right">
                        {peer.progressPercent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {classroomTab === 'discussion' && (
              <div className="space-y-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!discussionInput.trim()) return;
                    postBatchDiscussion(selectedCohort.id, {
                      id: `bd-${Date.now()}`,
                      authorName: userName,
                      authorRole: userRole,
                      message: discussionInput.trim(),
                      createdAt: new Date().toISOString()
                    });
                    setDiscussionInput('');
                    onShowToast('Message Posted', 'Shared with your cohort classmates.');
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={discussionInput}
                    onChange={(e) => setDiscussionInput(e.target.value)}
                    placeholder="Share a win, ask a cohort question, or coordinate roleplay..."
                    className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]/20 focus:border-[#192f61]"
                  />
                  <button
                    type="submit"
                    disabled={!discussionInput.trim()}
                    className="bg-[#192f61] text-white px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#122247] disabled:opacity-45 whitespace-nowrap"
                  >
                    <Send size={14} />
                    <span>Post</span>
                  </button>
                </form>

                {messages.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">Start the first conversation in this batch.</p>
                ) : (
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div key={msg.id} className="p-4 rounded-xl border border-slate-200 bg-white">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                          <span className="font-semibold text-slate-800">{msg.authorName} · {msg.authorRole}</span>
                          <span>{new Date(msg.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Batches & Classrooms</h2>
        <p className="text-sm text-slate-500 mt-1">
          Learn alongside peers in scheduled cohorts with live classes, instructor updates, and shared discussions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cohorts.map((cohort) => {
          const course = courses.find((c) => c.id === cohort.courseId);
          const enrolled = isMember(cohort.id);
          return (
            <div key={cohort.id} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>
                    {new Date(cohort.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} –{' '}
                    {new Date(cohort.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span className={enrolled ? 'font-semibold text-emerald-700' : 'font-semibold text-indigo-700'}>
                    {enrolled ? 'Enrolled' : 'Open Batch'}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{cohort.name}</h3>
                <p className="text-xs font-medium text-indigo-700 mt-0.5">{course?.title || 'VisionBound Course'}</p>
                {cohort.description && (
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{cohort.description}</p>
                )}

                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={14} className="text-slate-400" />
                    <span className="font-mono tabular-nums">{cohort.studentIds.length}</span> learners
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Video size={14} className="text-slate-400" />
                    <span className="font-mono tabular-nums">{(cohort.liveSessions || []).length}</span> live classes
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare size={14} className="text-slate-400" />
                    Instructor: {cohort.instructorName || course?.instructorName || 'Faculty'}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-3">
                {enrolled ? (
                  <button
                    type="button"
                    onClick={() => setSelectedCohortId(cohort.id)}
                    className="w-full bg-[#192f61] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#122247] transition-colors"
                  >
                    Enter Classroom
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      joinCohort(cohort.id, {
                        id: userId,
                        name: userName,
                        email: userEmail,
                        role: userRole,
                        joinedAt: new Date().toISOString().split('T')[0],
                        progressPercent: 0
                      });
                      onShowToast('Joined Batch', cohort.name);
                      setSelectedCohortId(cohort.id);
                    }}
                    className="w-full bg-white border border-slate-300 text-slate-900 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                  >
                    Join Batch
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 1-ON-1 MENTORSHIP TAB ==================== */
export const MentorshipTab: React.FC<SharedTabProps> = ({ userId, userName, onShowToast }) => {
  const { mentorshipSessions, bookMentorshipSlot, updateMentorshipStatus } = useLMS();
  const [bookingSlotId, setBookingSlotId] = useState<string | null>(null);
  const [topicInput, setTopicInput] = useState('');
  const [instructorFilter, setInstructorFilter] = useState('All');

  const instructors = Array.from(new Set(mentorshipSessions.map((s) => s.instructorName)));
  const openSlots = mentorshipSessions.filter(
    (s) => s.status === 'open' && (instructorFilter === 'All' || s.instructorName === instructorFilter)
  );
  const myBookings = mentorshipSessions.filter(
    (s) => s.status === 'scheduled' && (s.studentId === userId || s.studentName === userName)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">1-on-1 Mentorship</h2>
          <p className="text-sm text-slate-500 mt-1">
            Book live coaching sessions with VisionBound instructors to review habits, roleplays, or career goals.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit overflow-x-auto max-w-full">
          {['All', ...instructors].map((inst) => (
            <button
              key={inst}
              type="button"
              onClick={() => setInstructorFilter(inst)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                instructorFilter === inst ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {inst}
            </button>
          ))}
        </div>
      </div>

      {/* My Confirmed Sessions */}
      {myBookings.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-800">Your Upcoming Sessions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myBookings.map((slot) => (
              <div key={slot.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-emerald-700">Confirmed Session</span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {new Date(slot.date).toLocaleDateString()} · {slot.time}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">{slot.instructorName}</h4>
                  <p className="text-xs text-slate-500">{slot.instructorRole || 'VisionBound Mentor'}</p>
                  {slot.topic && (
                    <p className="text-sm text-slate-700 mt-3 pt-3 border-t border-slate-100">
                      <span className="font-semibold text-slate-500 text-xs block mb-0.5">Session Topic</span>
                      {slot.topic}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={slot.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-[#192f61] text-white py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#122247]"
                  >
                    <span>Join Call</span>
                    <ExternalLink size={13} />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      updateMentorshipStatus(slot.id, 'open');
                      onShowToast('Session Cancelled', 'The slot has been released.');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Slots */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800">Available Coaching Slots</h3>
        {openSlots.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <Calendar size={26} className="mx-auto text-slate-400 mb-2" />
            <p className="font-semibold text-slate-800 text-sm">No open slots right now</p>
            <p className="text-xs text-slate-500 mt-1">Instructors publish new mentorship availability in the Instructor Portal.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {openSlots.map((slot) => {
              const isBookingThis = bookingSlotId === slot.id;
              return (
                <div key={slot.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-[#192f61]/10 text-[#192f61] font-bold text-xs flex items-center justify-center shrink-0">
                        {slot.instructorName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm truncate">{slot.instructorName}</h4>
                        <p className="text-xs text-slate-500 truncate">{slot.instructorRole || 'Instructor'}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 font-mono tabular-nums pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <Calendar size={13} className="text-slate-400" />
                        <span>{new Date(slot.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={13} className="text-slate-400" />
                        <span>{slot.time} · {slot.durationMinutes || 30} min</span>
                      </div>
                    </div>
                  </div>

                  {isBookingThis ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        bookMentorshipSlot(
                          slot.id,
                          userId,
                          userName,
                          topicInput.trim() || 'General habit & course coaching'
                        );
                        setBookingSlotId(null);
                        setTopicInput('');
                        onShowToast('Mentorship Booked', `Confirmed with ${slot.instructorName}`);
                      }}
                      className="mt-4 pt-3 border-t border-slate-100 space-y-2.5"
                    >
                      <input
                        type="text"
                        value={topicInput}
                        onChange={(e) => setTopicInput(e.target.value)}
                        placeholder="What would you like to discuss?"
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#192f61]/20 focus:border-[#192f61]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="flex-1 bg-[#192f61] text-white py-2 rounded-lg text-xs font-semibold hover:bg-[#122247]"
                        >
                          Confirm Booking
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBookingSlotId(null);
                            setTopicInput('');
                          }}
                          className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setBookingSlotId(slot.id)}
                      className="mt-4 w-full bg-slate-900 text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-[#192f61] transition-colors"
                    >
                      Book 1-on-1 Slot
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== VERIFIABLE CERTIFICATES TAB ==================== */
export const CertificatesTab: React.FC<SharedTabProps> = ({
  userId,
  userName,
  progress,
  onOpenCourse
}) => {
  const { certificates, courses, programs, updateCertificateTemplate, verifyCertificateCode } = useLMS();
  const [lookupInput, setLookupInput] = useState('');
  const [lookupAttempted, setLookupAttempted] = useState(false);
  const [verifiedCert, setVerifiedCert] = useState<ReturnType<typeof verifyCertificateCode>>(undefined);

  const myCerts = certificates.filter((c) => c.userId === userId || c.userName === userName);

  const getCoursePercent = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return 0;
    const total = course.modules.flatMap((m) => m.lessons).length;
    if (total === 0) return 0;
    const done = progress.find((p) => p.courseId === courseId)?.completedLessonIds.length || 0;
    return Math.min(100, Math.round((done / total) * 100));
  };

  const inProgressPaths = programs
    .map((prog) => {
      const linked = prog.courseIds
        .map((cid) => courses.find((c) => c.id === cid))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      const pct =
        linked.length > 0
          ? Math.round(linked.reduce((acc, c) => acc + getCoursePercent(c.id), 0) / linked.length)
          : 0;
      const nextCourse = linked.find((c) => getCoursePercent(c.id) < 100) || linked[0];
      return { prog, pct, nextCourse };
    })
    .filter((item) => item.pct < 100);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupAttempted(true);
    setVerifiedCert(verifyCertificateCode(lookupInput));
  };

  return (
    <div className="space-y-8">
      {/* Verification Lookup */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#192f61]/10 text-[#192f61] flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Certificate Verification Registry</h2>
            <p className="text-sm text-slate-500">
              Enter any VisionBound credential ID (for example, <span className="font-mono text-slate-700">VB-2026-4821</span>) to verify authenticity.
            </p>
          </div>
        </div>

        <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => {
                setLookupInput(e.target.value);
                if (lookupAttempted) setLookupAttempted(false);
              }}
              placeholder="Enter Verification ID (e.g. VB-2026-4821)"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#192f61]/20 focus:border-[#192f61]"
            />
          </div>
          <button
            type="submit"
            className="bg-[#192f61] text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#122247] whitespace-nowrap shrink-0"
          >
            Verify Credential
          </button>
        </form>

        {lookupAttempted && (
          <div className="mt-4">
            {verifiedCert ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-emerald-950">Valid VisionBound Credential</p>
                  <p className="text-emerald-900 mt-0.5">
                    Awarded to <strong>{verifiedCert.userName}</strong> for <strong>{verifiedCert.targetTitle}</strong>
                  </p>
                  <p className="text-xs text-emerald-700 font-mono tabular-nums mt-1">
                    ID: {verifiedCert.verificationCode} · Issued {new Date(verifiedCert.issuedAt).toLocaleDateString()} · Instructor: {verifiedCert.instructorName}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
                <XCircle size={20} className="text-red-600 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-red-950">Credential Not Found</p>
                  <p className="text-red-800 mt-0.5">No certificate matched "{lookupInput.trim()}". Check the verification ID and try again.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Earned Certificates */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Your Earned Certificates</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Certificates are automatically issued when you complete 100% of a course or multi-course learning path.
          </p>
        </div>

        {myCerts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <Award size={32} className="mx-auto text-slate-300 mb-3" />
            <h4 className="font-bold text-slate-800">No Certificates Earned Yet</h4>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
              Complete all lessons in any course or learning path to unlock your stylized, printable PDF certificate.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {myCerts.map((cert) => {
              const matchedProgram =
                cert.targetType === 'program'
                  ? programs.find((p) => p.id === cert.targetId)
                  : undefined;
              const matchedCourse =
                cert.targetType === 'course'
                  ? courses.find((c) => c.id === cert.targetId)
                  : undefined;
              const pathCourseTitles = matchedProgram
                ? matchedProgram.courseIds
                    .map((cid) => courses.find((c) => c.id === cid)?.title)
                    .filter((t): t is string => Boolean(t))
                : undefined;

              return (
                <CertificateGenerator
                  key={cert.id}
                  certificate={cert}
                  course={matchedCourse}
                  program={matchedProgram}
                  studentName={cert.userName}
                  courseTitle={cert.targetTitle}
                  completionDate={cert.issuedAt}
                  pathCourseTitles={pathCourseTitles}
                  onChangeTemplate={(tpl) => updateCertificateTemplate(cert.id, tpl)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming Course Path Certificates */}
      {inProgressPaths.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Course Paths In Progress</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Finish the remaining courses in a path to automatically unlock its printable diploma.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {inProgressPaths.map(({ prog, pct, nextCourse }) => (
              <div
                key={prog.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{prog.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {prog.badgeTitle || 'Program Certificate'} · {prog.courseIds.length} courses
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#192f61] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 w-9 text-right">
                      {pct}%
                    </span>
                  </div>

                  {nextCourse && (
                    <button
                      type="button"
                      onClick={() => onOpenCourse(nextCourse.id)}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#192f61] hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Continue Path
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
