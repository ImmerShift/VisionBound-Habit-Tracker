import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ExternalLink,
  Megaphone,
  Plus,
  Trash2,
  UserPlus,
  Users,
  Video
} from 'lucide-react';
import { useLMS } from '../../contexts/LMSContext';
import { Cohort, LearningProgram } from '../../types';

interface OpsProps {
  instructorName: string;
  onToast: (msg: string) => void;
}

/* ==================== PROGRAMS BUILDER TAB ==================== */
export const ProgramsManagerTab: React.FC<OpsProps> = ({ onToast }) => {
  const { programs, courses, saveProgram, deleteProgram } = useLMS();
  const [editing, setEditing] = useState<LearningProgram | null>(null);

  const handleNewProgram = () => {
    setEditing({
      id: `prog-${Date.now()}`,
      title: '',
      description: '',
      level: 'Beginner to Intermediate',
      estimatedDuration: '2h 00m',
      courseIds: courses[0] ? [courses[0].id] : [],
      enrolledUserIds: [],
      badgeTitle: 'VisionBound Certified Specialist'
    });
  };

  const toggleCourseInProgram = (courseId: string) => {
    if (!editing) return;
    const exists = editing.courseIds.includes(courseId);
    setEditing({
      ...editing,
      courseIds: exists
        ? editing.courseIds.filter((id) => id !== courseId)
        : [...editing.courseIds, courseId]
    });
  };

  if (editing) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#192f61]"
          >
            <ChevronLeft size={16} />
            <span>Back to Programs</span>
          </button>
          <button
            type="button"
            disabled={!editing.title.trim() || editing.courseIds.length === 0}
            onClick={() => {
              saveProgram(editing);
              setEditing(null);
              onToast('Program saved and published to Academy.');
            }}
            className="bg-[#192f61] text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[#122247] disabled:opacity-45"
          >
            Save Program
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Program Title</label>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. Hospitality Service Excellence Track"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#192f61]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Explain the outcomes of completing this track..."
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#192f61]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Level</label>
                <input
                  type="text"
                  value={editing.level}
                  onChange={(e) => setEditing({ ...editing, level: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#192f61]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Est. Duration</label>
                <input
                  type="text"
                  value={editing.estimatedDuration}
                  onChange={(e) => setEditing({ ...editing, estimatedDuration: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#192f61]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Credential Title</label>
              <input
                type="text"
                value={editing.badgeTitle || ''}
                onChange={(e) => setEditing({ ...editing, badgeTitle: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#192f61]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-600">
              Included Courses ({editing.courseIds.length} selected)
            </label>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {courses.map((course) => {
                const selected = editing.courseIds.includes(course.id);
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => toggleCourseInProgram(course.id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 ${
                      selected
                        ? 'border-[#192f61] bg-[#192f61]/5 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{course.title}</p>
                      <p className="text-xs text-slate-500">{course.level} · {course.totalDuration}</p>
                    </div>
                    <span className={`text-xs font-bold shrink-0 ${selected ? 'text-[#192f61]' : 'text-slate-400'}`}>
                      {selected ? 'Included' : 'Add'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Programs & Learning Paths</h2>
          <p className="text-sm text-slate-500 mt-0.5">Bundle related courses into structured certification tracks.</p>
        </div>
        <button
          type="button"
          onClick={handleNewProgram}
          className="bg-[#192f61] text-white px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#122247] whitespace-nowrap shrink-0"
        >
          <Plus size={16} />
          <span>New Program</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {programs.map((prog) => (
          <div key={prog.id} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-1">
                {prog.level} · {prog.estimatedDuration} · {prog.courseIds.length} courses
              </p>
              <h3 className="font-bold text-slate-900 text-base">{prog.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{prog.description}</p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {prog.enrolledUserIds.length} enrolled
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(prog)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Edit Track
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteProgram(prog.id);
                    onToast('Program deleted.');
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                  title="Delete program"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== BATCHES / COHORTS MANAGER TAB ==================== */
export const BatchesManagerTab: React.FC<OpsProps> = ({ instructorName, onToast }) => {
  const {
    cohorts,
    courses,
    saveCohort,
    deleteCohort,
    joinCohort,
    removeStudentFromCohort,
    postBatchAnnouncement
  } = useLMS();

  const [creating, setCreating] = useState(false);
  const [managingId, setManagingId] = useState<string | null>(null);

  // Create form state
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]
  );

  // Manage cohort forms
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentRole, setStudentRole] = useState('Front Desk');
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [liveTitle, setLiveTitle] = useState('');
  const [liveDate, setLiveDate] = useState('');
  const [liveUrl, setLiveUrl] = useState('');

  const managedCohort = cohorts.find((c) => c.id === managingId);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !courseId) return;
    const created: Cohort = {
      id: `coh-${Date.now()}`,
      courseId,
      name: name.trim(),
      description: description.trim(),
      startDate,
      endDate,
      instructorName,
      instructorIds: ['inst-current'],
      studentIds: [],
      students: [],
      announcements: [],
      discussions: [],
      liveSessions: []
    };
    saveCohort(created);
    setCreating(false);
    setName('');
    setDescription('');
    setManagingId(created.id);
    onToast(`Batch "${created.name}" created.`);
  };

  if (managedCohort) {
    const linkedCourse = courses.find((c) => c.id === managedCohort.courseId);
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setManagingId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#192f61]"
          >
            <ChevronLeft size={16} />
            <span>Back to All Batches</span>
          </button>
          <button
            type="button"
            onClick={() => {
              deleteCohort(managedCohort.id);
              setManagingId(null);
              onToast('Batch deleted.');
            }}
            className="text-xs font-semibold text-red-600 hover:underline inline-flex items-center gap-1"
          >
            <Trash2 size={14} /> Delete Batch
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <p className="text-xs text-slate-500">
            {linkedCourse?.title} · {managedCohort.startDate} to {managedCohort.endDate}
          </p>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">{managedCohort.name}</h2>
          {managedCohort.description && (
            <p className="text-sm text-slate-600 mt-1">{managedCohort.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Student Roster */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Users size={17} className="text-[#192f61]" />
              <span>Enrolled Students ({(managedCohort.students || []).length})</span>
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!studentName.trim() || !studentEmail.trim()) return;
                joinCohort(managedCohort.id, {
                  id: `st-${Date.now()}`,
                  name: studentName.trim(),
                  email: studentEmail.trim(),
                  role: studentRole.trim() || 'Learner',
                  joinedAt: new Date().toISOString().split('T')[0],
                  progressPercent: 0
                });
                setStudentName('');
                setStudentEmail('');
                onToast('Student added to batch.');
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Full name"
                className="border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#192f61]"
              />
              <input
                type="email"
                required
                value={studentEmail}
                onChange={(e) => setStudentEmail(e.target.value)}
                placeholder="Email address"
                className="border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#192f61]"
              />
              <button
                type="submit"
                className="bg-[#192f61] text-white rounded-lg px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1 hover:bg-[#122247]"
              >
                <UserPlus size={13} /> Enroll
              </button>
            </form>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {(managedCohort.students || []).length === 0 ? (
                <p className="text-xs text-slate-500 p-4 text-center">No students enrolled yet.</p>
              ) : (
                (managedCohort.students || []).map((st) => (
                  <div key={st.id} className="px-4 py-3 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900">{st.name}</p>
                      <p className="text-slate-500">{st.email} · {st.role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeStudentFromCohort(managedCohort.id, st.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                      title="Remove student"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Announcements & Live Class Scheduling */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Megaphone size={17} className="text-[#192f61]" />
                <span>Post Batch Announcement</span>
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!annTitle.trim() || !annMsg.trim()) return;
                  postBatchAnnouncement(managedCohort.id, {
                    id: `ann-${Date.now()}`,
                    authorName: instructorName,
                    title: annTitle.trim(),
                    message: annMsg.trim(),
                    createdAt: new Date().toISOString()
                  });
                  setAnnTitle('');
                  setAnnMsg('');
                  onToast('Announcement posted to batch classroom.');
                }}
                className="space-y-2.5"
              >
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Announcement title"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#192f61]"
                />
                <textarea
                  rows={2}
                  required
                  value={annMsg}
                  onChange={(e) => setAnnMsg(e.target.value)}
                  placeholder="Write update for all students in this batch..."
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#192f61]"
                />
                <button
                  type="submit"
                  className="bg-[#192f61] text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-[#122247]"
                >
                  Publish Announcement
                </button>
              </form>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Video size={17} className="text-[#192f61]" />
                <span>Schedule Live Class ({(managedCohort.liveSessions || []).length})</span>
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!liveTitle.trim() || !liveDate || !liveUrl.trim()) return;
                  saveCohort({
                    ...managedCohort,
                    liveSessions: [
                      ...(managedCohort.liveSessions || []),
                      {
                        id: `ls-${Date.now()}`,
                        title: liveTitle.trim(),
                        dateTime: liveDate,
                        duration: '45 min',
                        meetingUrl: liveUrl.trim(),
                        instructorName
                      }
                    ]
                  });
                  setLiveTitle('');
                  setLiveDate('');
                  setLiveUrl('');
                  onToast('Live class added to batch schedule.');
                }}
                className="space-y-2.5"
              >
                <input
                  type="text"
                  required
                  value={liveTitle}
                  onChange={(e) => setLiveTitle(e.target.value)}
                  placeholder="Session title (e.g. Week 3 Live Roleplay)"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#192f61]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="datetime-local"
                    required
                    value={liveDate}
                    onChange={(e) => setLiveDate(e.target.value)}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#192f61]"
                  />
                  <input
                    type="url"
                    required
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://zoom.us/j/..."
                    className="border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#192f61]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-slate-800"
                >
                  Add Live Session
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Cohorts & Batches</h2>
          <p className="text-sm text-slate-500 mt-0.5">Group learners by start/end dates with announcements, live classes, and peer visibility.</p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(!creating)}
          className="bg-[#192f61] text-white px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#122247] whitespace-nowrap shrink-0"
        >
          <Plus size={16} />
          <span>{creating ? 'Close Form' : 'New Cohort'}</span>
        </button>
      </div>

      {creating && (
        <form onSubmit={handleCreateSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Create New Cohort</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cohort Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Spring 2027 Onboarding Batch"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-[#192f61]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Linked Course</label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm bg-white outline-none focus:border-[#192f61]"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-[#192f61]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">End Date</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-[#192f61]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cohort Summary</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the schedule and expectations..."
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-[#192f61]"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-[#192f61] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#122247]"
            >
              Create Cohort
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {cohorts.map((cohort) => (
          <div key={cohort.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs text-slate-500 font-mono tabular-nums mb-1.5">
                {new Date(cohort.startDate).toLocaleDateString()} – {new Date(cohort.endDate).toLocaleDateString()}
              </p>
              <h3 className="font-bold text-slate-900 text-base">{cohort.name}</h3>
              <p className="text-xs text-indigo-700 font-medium mt-0.5">
                {courses.find((c) => c.id === cohort.courseId)?.title}
              </p>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Enrolled Students</span>
                  <span className="font-mono tabular-nums font-bold text-slate-800">{cohort.studentIds.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Announcements</span>
                  <span className="font-mono tabular-nums font-bold text-slate-800">{(cohort.announcements || []).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Live Sessions</span>
                  <span className="font-mono tabular-nums font-bold text-slate-800">{(cohort.liveSessions || []).length}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setManagingId(cohort.id)}
              className="mt-5 w-full py-2.5 bg-slate-900 text-white font-semibold rounded-xl text-xs hover:bg-[#192f61] transition-colors"
            >
              Manage Cohort
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== MENTORSHIP PUBLISHER TAB ==================== */
export const MentorshipManagerTab: React.FC<OpsProps> = ({ instructorName, onToast }) => {
  const { mentorshipSessions, addMentorshipSlot, updateMentorshipStatus, deleteMentorshipSlot } = useLMS();
  const [date, setDate] = useState(new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]);
  const [time, setTime] = useState('14:00');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [meetingUrl, setMeetingUrl] = useState('https://zoom.us/j/9988776655');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time || !meetingUrl.trim()) return;
    addMentorshipSlot({
      instructorId: 'inst-current',
      instructorName,
      instructorRole: 'Lead Coach',
      date,
      time,
      durationMinutes,
      meetingUrl: meetingUrl.trim()
    });
    onToast('Open mentorship slot published to Student Academy.');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">1-on-1 Mentorship Schedule</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Publish open coaching slots that learners can book directly from the Academy Mentorship tab.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <form onSubmit={handlePublish} className="lg:col-span-2 border border-slate-200 rounded-xl p-5 space-y-4 h-fit">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Calendar size={15} className="text-[#192f61]" />
            <span>Publish Open Slot</span>
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#192f61]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Start Time</label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#192f61]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Duration (min)</label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-[#192f61]"
              >
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Meeting Link</label>
            <input
              type="url"
              required
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="https://zoom.us/j/..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#192f61]"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#192f61] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#122247]"
          >
            Publish Slot
          </button>
        </form>

        <div className="lg:col-span-3 space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">All Slots & Bookings ({mentorshipSessions.length})</h3>
          <div className="space-y-3">
            {mentorshipSessions.map((slot) => (
              <div
                key={slot.id}
                className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900">
                      {slot.studentName ? `${slot.studentName} with ${slot.instructorName}` : `Open · ${slot.instructorName}`}
                    </span>
                    <span
                      className={`font-semibold capitalize ${
                        slot.status === 'scheduled'
                          ? 'text-indigo-700'
                          : slot.status === 'completed'
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                      }`}
                    >
                      · {slot.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {new Date(slot.date).toLocaleDateString()} at {slot.time} ({slot.durationMinutes || 30}m)
                  </p>
                  {slot.topic && <p className="text-xs text-slate-600 mt-1">Topic: {slot.topic}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {slot.status === 'scheduled' && (
                    <>
                      <a
                        href={slot.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#192f61] text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <span>Join</span>
                        <ExternalLink size={12} />
                      </a>
                      <button
                        type="button"
                        onClick={() => updateMentorshipStatus(slot.id, 'completed')}
                        className="px-3 py-1.5 rounded-lg border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-50"
                      >
                        Complete
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteMentorshipSlot(slot.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                    title="Delete slot"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== LMS STATISTICS & ANALYTICS TAB ==================== */
export const LMSStatisticsTab: React.FC = () => {
  const { courses, cohorts, quizAttempts, submissions, certificates, reviews } = useLMS();
  const [courseFilter, setCourseFilter] = useState('All');

  const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0);
  const avgQuizScore =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((sum, a) => sum + a.scorePercent, 0) / quizAttempts.length)
      : 0;
  const quizPassRate =
    quizAttempts.length > 0
      ? Math.round((quizAttempts.filter((a) => a.passed).length / quizAttempts.length) * 100)
      : 0;
  const gradedCount = submissions.filter((s) => s.status === 'graded').length;

  // Build learner ledger from cohorts + submissions + quizAttempts
  const learnerRows = cohorts.flatMap((coh) =>
    (coh.students || []).map((st) => ({
      id: `${coh.id}-${st.id}`,
      name: st.name,
      role: st.role,
      courseTitle: courses.find((c) => c.id === coh.courseId)?.title || 'Course',
      courseId: coh.courseId,
      cohortName: coh.name,
      progressPercent: st.progressPercent
    }))
  );

  const filteredLearners =
    courseFilter === 'All' ? learnerRows : learnerRows.filter((row) => row.courseId === courseFilter);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            <span>Total Enrollments</span>
            <BookOpen size={15} className="text-slate-400" />
          </p>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-2">{totalEnrollments}</p>
          <p className="text-xs text-slate-500 mt-1">Across {courses.length} published courses</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            <span>Average Quiz Score</span>
            <BarChart3 size={15} className="text-slate-400" />
          </p>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-2">{avgQuizScore}%</p>
          <p className="text-xs text-emerald-700 mt-1 font-mono tabular-nums">{quizPassRate}% pass rate</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            <span>Assignments Graded</span>
            <CheckCircle2 size={15} className="text-slate-400" />
          </p>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-2">
            {gradedCount}/{submissions.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {submissions.length - gradedCount} pending evaluation
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            <span>Certificates Issued</span>
            <Award size={15} className="text-slate-400" />
          </p>
          <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-2">{certificates.length}</p>
          <p className="text-xs text-slate-500 mt-1">{reviews.length} verified course reviews</p>
        </div>
      </div>

      {/* Course Enrollment & Rating Breakdown */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-slate-900 text-base">Course Performance Overview</h3>
        <div className="space-y-4">
          {courses.map((course) => {
            const lessonCount = course.modules.flatMap((m) => m.lessons).length;
            const sharePct = totalEnrollments > 0 ? Math.round(((course.enrolledCount || 0) / totalEnrollments) * 100) : 0;
            const courseAttempts = quizAttempts.filter((a) => a.courseId === course.id);
            const courseAvgQuiz =
              courseAttempts.length > 0
                ? Math.round(courseAttempts.reduce((s, a) => s + a.scorePercent, 0) / courseAttempts.length)
                : null;

            return (
              <div key={course.id} className="space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm">
                  <span className="font-semibold text-slate-800">{course.title}</span>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {course.enrolledCount || 0} enrolled · {lessonCount} lessons · ★ {course.rating || '4.8'}
                    {courseAvgQuiz !== null ? ` · Quiz avg ${courseAvgQuiz}%` : ''}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#192f61] rounded-full" style={{ width: `${Math.max(8, sharePct)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Learner Progress Ledger */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Cohort Learner Progress Ledger</h3>
            <p className="text-xs text-slate-500">Live progress across active batches.</p>
          </div>
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white outline-none"
          >
            <option value="All">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-semibold">
                <th className="px-5 py-3">Learner</th>
                <th className="px-5 py-3">Cohort</th>
                <th className="px-5 py-3">Course</th>
                <th className="px-5 py-3 text-right">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredLearners.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900 text-xs">{row.name}</p>
                    <p className="text-[11px] text-slate-500">{row.role}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{row.cohortName}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-700 font-medium">{row.courseTitle}</td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-xs font-bold text-slate-900">
                    {row.progressPercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
