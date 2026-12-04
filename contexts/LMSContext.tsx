import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, ReactNode } from 'react';
import {
  Course,
  LearningProgram,
  Cohort,
  CohortStudent,
  BatchAnnouncement,
  BatchDiscussion,
  MentorshipSession,
  AssignmentSubmission,
  QuizAttempt,
  LessonDiscussion,
  CourseReview,
  IssuedCertificate,
  CertificateTemplate,
  LearningActivityLog,
  CustomQuiz
} from '../types';
import {
  COURSES,
  COURSE_IMAGES,
  INITIAL_PROGRAMS,
  INITIAL_COHORTS,
  INITIAL_MENTORSHIP_SESSIONS,
  INITIAL_DISCUSSIONS,
  INITIAL_REVIEWS,
  INITIAL_SUBMISSIONS,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_CERTIFICATES,
  INITIAL_LEARNING_LOGS,
  INITIAL_CUSTOM_QUIZZES
} from '../data/lmsContent';

const STORAGE_KEY = 'visionbound_lms_state_v2';
// Uploaded assignment files are saved once, each under its own key, so the course state that is
// saved on every click stays small.
// ponytail: localStorage holds ~5 MB in all, so only a few 1.5 MB uploads fit; move files to Supabase Storage with the backend.
const FILE_KEY_PREFIX = 'visionbound_lms_file_';
const REALTIME_CHANNEL = 'visionbound_lms_realtime_v1';

interface PersistedLMSState {
  courses: Course[];
  programs: LearningProgram[];
  enrolledCourseIds: string[];
  cohorts: Cohort[];
  mentorshipSessions: MentorshipSession[];
  submissions: AssignmentSubmission[];
  quizAttempts: QuizAttempt[];
  discussions: LessonDiscussion[];
  reviews: CourseReview[];
  certificates: IssuedCertificate[];
  learningLogs: LearningActivityLog[];
  customQuizzes: CustomQuiz[];
}

const DEFAULT_STATE: PersistedLMSState = {
  courses: COURSES,
  programs: INITIAL_PROGRAMS,
  enrolledCourseIds: ['c-004', 'c-001', 'c-002', 'c-003'],
  cohorts: INITIAL_COHORTS,
  mentorshipSessions: INITIAL_MENTORSHIP_SESSIONS,
  submissions: INITIAL_SUBMISSIONS,
  quizAttempts: INITIAL_QUIZ_ATTEMPTS,
  discussions: INITIAL_DISCUSSIONS,
  reviews: INITIAL_REVIEWS,
  certificates: INITIAL_CERTIFICATES,
  learningLogs: INITIAL_LEARNING_LOGS,
  customQuizzes: INITIAL_CUSTOM_QUIZZES
};

// Saved courses keep the photo address from when they were saved. When a bundled course photo changes
// (e.g. JPG -> WebP), point the old address at today's file, matched by its name.
const photoKey = (url?: string) => url?.match(/lms_[a-z_]+_\d+/)?.[0];
const currentPhoto = (url?: string) =>
  Object.values(COURSE_IMAGES).find((img) => photoKey(url) && photoKey(img) === photoKey(url)) ?? url;

function mergeHydratedCourses(savedCourses?: Course[]): Course[] {
  if (!Array.isArray(savedCourses) || savedCourses.length === 0) return DEFAULT_STATE.courses;
  const defaultsById = new Map(DEFAULT_STATE.courses.map((c) => [c.id, c]));
  const updatedSaved = savedCourses.map((saved) => ({ ...saved, thumbnailUrl: currentPhoto(saved.thumbnailUrl) })).map((c) => {
    const seed = defaultsById.get(c.id);
    if (seed && c.prerequisiteCourseIds === undefined) {
      return { ...c, prerequisiteCourseIds: seed.prerequisiteCourseIds };
    }
    return c;
  });
  const savedIds = new Set(updatedSaved.map((c) => c.id));
  const missingSeeds = DEFAULT_STATE.courses.filter((c) => !savedIds.has(c.id));
  return [...missingSeeds.filter((c) => c.id === 'c-004'), ...updatedSaved, ...missingSeeds.filter((c) => c.id !== 'c-004')];
}

function mergeHydratedDiscussions(savedDiscussions?: LessonDiscussion[]): LessonDiscussion[] {
  if (!Array.isArray(savedDiscussions) || savedDiscussions.length === 0) return DEFAULT_STATE.discussions;
  const defaultsById = new Map(DEFAULT_STATE.discussions.map((d) => [d.id, d]));
  const updatedSaved = savedDiscussions.map((d) => {
    const seed = defaultsById.get(d.id);
    if (seed && (!d.postType || !d.title)) {
      return { ...d, postType: d.postType || seed.postType, title: d.title || seed.title };
    }
    return d;
  });
  const savedIds = new Set(updatedSaved.map((d) => d.id));
  const missingSeeds = DEFAULT_STATE.discussions.filter((d) => !savedIds.has(d.id));
  return [...updatedSaved, ...missingSeeds];
}

function mergeRealtimeDiscussions(
  current: LessonDiscussion[],
  incoming: LessonDiscussion[]
): LessonDiscussion[] {
  const incomingById = new Map(incoming.map((d) => [d.id, d]));
  const merged: LessonDiscussion[] = incoming.map((inc) => {
    const existing = current.find((c) => c.id === inc.id);
    if (!existing) return inc;
    // Idempotently merge replies by ID preserving newest order
    const replyIds = new Set(inc.replies.map((r) => r.id));
    const extraLocalReplies = existing.replies.filter((r) => !replyIds.has(r.id));
    return {
      ...inc,
      replies: [...inc.replies, ...extraLocalReplies]
    };
  });
  // Keep any local threads not yet present in incoming payload
  current.forEach((local) => {
    if (!incomingById.has(local.id)) {
      merged.push(local);
    }
  });
  return merged;
}

function loadInitialState(): PersistedLMSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedLMSState>;
    return {
      courses: mergeHydratedCourses(parsed.courses),
      programs: Array.isArray(parsed.programs) ? parsed.programs : DEFAULT_STATE.programs,
      enrolledCourseIds: Array.isArray(parsed.enrolledCourseIds) ? parsed.enrolledCourseIds : DEFAULT_STATE.enrolledCourseIds,
      cohorts: Array.isArray(parsed.cohorts) ? parsed.cohorts : DEFAULT_STATE.cohorts,
      mentorshipSessions: Array.isArray(parsed.mentorshipSessions) ? parsed.mentorshipSessions : DEFAULT_STATE.mentorshipSessions,
      submissions: Array.isArray(parsed.submissions)
        ? parsed.submissions.map((s) => {
            const dataUrl = s.attachment && !s.attachment.dataUrl && localStorage.getItem(FILE_KEY_PREFIX + s.id);
            return dataUrl ? { ...s, attachment: { ...s.attachment!, dataUrl } } : s;
          })
        : DEFAULT_STATE.submissions,
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : DEFAULT_STATE.quizAttempts,
      discussions: mergeHydratedDiscussions(parsed.discussions),
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : DEFAULT_STATE.reviews,
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : DEFAULT_STATE.certificates,
      learningLogs:
        Array.isArray(parsed.learningLogs) && parsed.learningLogs.length > 0
          ? parsed.learningLogs
          : DEFAULT_STATE.learningLogs,
      customQuizzes:
        Array.isArray(parsed.customQuizzes) && parsed.customQuizzes.length > 0
          ? parsed.customQuizzes
          : DEFAULT_STATE.customQuizzes
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface LMSContextType {
  courses: Course[];
  programs: LearningProgram[];
  enrolledCourseIds: string[];
  cohorts: Cohort[];
  mentorshipSessions: MentorshipSession[];
  submissions: AssignmentSubmission[];
  quizAttempts: QuizAttempt[];
  discussions: LessonDiscussion[];
  reviews: CourseReview[];
  certificates: IssuedCertificate[];
  learningLogs: LearningActivityLog[];
  customQuizzes: CustomQuiz[];
  lastDiscussionSyncAt: string | null;

  // Courses
  saveCourse: (course: Course) => void;
  deleteCourse: (courseId: string) => void;
  enrollInCourse: (courseId: string) => void;

  // Programs
  saveProgram: (program: LearningProgram) => void;
  deleteProgram: (programId: string) => void;
  enrollInProgram: (programId: string, userId: string) => void;

  // Quizzes & Assignments
  recordQuizAttempt: (attempt: QuizAttempt) => void;
  submitAssignment: (submission: AssignmentSubmission) => void;
  gradeAssignment: (updated: AssignmentSubmission) => void;

  // Batches / Cohorts
  saveCohort: (cohort: Cohort) => void;
  deleteCohort: (cohortId: string) => void;
  joinCohort: (cohortId: string, student: CohortStudent) => void;
  removeStudentFromCohort: (cohortId: string, studentId: string) => void;
  postBatchAnnouncement: (cohortId: string, announcement: BatchAnnouncement) => void;
  postBatchDiscussion: (cohortId: string, discussion: BatchDiscussion) => void;

  // Mentorship
  addMentorshipSlot: (slot: Omit<MentorshipSession, 'id' | 'status'>) => void;
  bookMentorshipSlot: (slotId: string, studentId: string, studentName: string, topic: string) => void;
  updateMentorshipStatus: (slotId: string, status: MentorshipSession['status']) => void;
  deleteMentorshipSlot: (slotId: string) => void;

  // Discussions & Reviews
  postLessonDiscussion: (discussion: Omit<LessonDiscussion, 'id' | 'createdAt' | 'upvotes' | 'replies'>) => void;
  replyToLessonDiscussion: (discussionId: string, authorName: string, authorRole: string, text: string, isInstructor?: boolean) => void;
  toggleDiscussionUpvote: (discussionId: string) => void;
  toggleInstructorAnswer: (discussionId: string) => void;
  addCourseReview: (review: Omit<CourseReview, 'id' | 'createdAt'>) => void;

  // Certificates
  ensureCertificateIssued: (params: {
    userId: string;
    userName: string;
    targetType: 'course' | 'program';
    targetId: string;
    targetTitle: string;
    instructorName: string;
  }) => IssuedCertificate;
  updateCertificateTemplate: (certId: string, template: CertificateTemplate) => void;
  verifyCertificateCode: (code: string) => IssuedCertificate | undefined;

  // Learning Activity Analytics
  logLearningTime: (entry: Omit<LearningActivityLog, 'id'>) => void;

  // Custom Academy Quizzes
  saveCustomQuiz: (quiz: CustomQuiz) => void;
  deleteCustomQuiz: (quizId: string) => void;
}

const LMSContext = createContext<LMSContextType | undefined>(undefined);

export const LMSProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedLMSState>(() => loadInitialState());
  const [lastDiscussionSyncAt, setLastDiscussionSyncAt] = useState<string | null>(null);
  const tabIdRef = useRef<string>(`tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const isRemoteUpdateRef = useRef<boolean>(false);
  // Submissions whose file already has its own key (or was tried once), so it is never written again.
  const storedFileIdsRef = useRef<Set<string> | null>(null);

  const broadcastDiscussions = useCallback((nextDiscussions: LessonDiscussion[]) => {
    try {
      channelRef.current?.postMessage({
        type: 'discussions:sync',
        senderTabId: tabIdRef.current,
        discussions: nextDiscussions,
        syncedAt: new Date().toISOString()
      });
    } catch {
      // BroadcastChannel unavailable
    }
  }, []);

  // Cross-tab real-time synchronization via BroadcastChannel + storage event fallback
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(REALTIME_CHANNEL);
      channelRef.current = channel;
      channel.onmessage = (event: MessageEvent) => {
        const msg = event.data;
        if (!msg || msg.senderTabId === tabIdRef.current) return;
        if (msg.type === 'discussions:sync' && Array.isArray(msg.discussions)) {
          isRemoteUpdateRef.current = true;
          setState((prev) => ({
            ...prev,
            discussions: mergeRealtimeDiscussions(prev.discussions, msg.discussions)
          }));
          setLastDiscussionSyncAt(msg.syncedAt || new Date().toISOString());
        }
      };
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as Partial<PersistedLMSState>;
        if (Array.isArray(parsed.discussions)) {
          isRemoteUpdateRef.current = true;
          setState((prev) => ({
            ...prev,
            discussions: mergeRealtimeDiscussions(prev.discussions, parsed.discussions!)
          }));
          setLastDiscussionSyncAt(new Date().toISOString());
        }
      } catch {
        // ignore malformed external storage updates
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      if (channel) {
        channel.close();
        channelRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...state,
        submissions: state.submissions.map((s) =>
          s.attachment?.dataUrl ? { ...s, attachment: { ...s.attachment, dataUrl: undefined } } : s
        )
      }));
    } catch (err) {
      console.warn('Unable to persist LMS state to localStorage', err);
    }

    // New uploads (and files an older version kept inside the state) get their own key, once.
    const stored = (storedFileIdsRef.current ??= new Set(
      Object.keys(localStorage).filter((k) => k.startsWith(FILE_KEY_PREFIX)).map((k) => k.slice(FILE_KEY_PREFIX.length))
    ));
    for (const s of state.submissions) {
      if (!s.attachment?.dataUrl || stored.has(s.id)) continue;
      stored.add(s.id);
      try {
        localStorage.setItem(FILE_KEY_PREFIX + s.id, s.attachment.dataUrl);
      } catch {
        console.warn(`Storage is full: "${s.attachment.name}" is kept for this visit only.`);
      }
    }
  }, [state]);

  const saveCourse = useCallback((course: Course) => {
    setState((prev) => {
      const exists = prev.courses.some((c) => c.id === course.id);
      return {
        ...prev,
        courses: exists
          ? prev.courses.map((c) => (c.id === course.id ? course : c))
          : [...prev.courses, course]
      };
    });
  }, []);

  const deleteCourse = useCallback((courseId: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId)
    }));
  }, []);

  const enrollInCourse = useCallback((courseId: string) => {
    setState((prev) => {
      if (prev.enrolledCourseIds.includes(courseId)) return prev;
      return {
        ...prev,
        enrolledCourseIds: [...prev.enrolledCourseIds, courseId],
        courses: prev.courses.map((c) =>
          c.id === courseId ? { ...c, enrolledCount: (c.enrolledCount || 0) + 1 } : c
        )
      };
    });
  }, []);

  const saveProgram = useCallback((program: LearningProgram) => {
    setState((prev) => {
      const exists = prev.programs.some((p) => p.id === program.id);
      return {
        ...prev,
        programs: exists
          ? prev.programs.map((p) => (p.id === program.id ? program : p))
          : [...prev.programs, program]
      };
    });
  }, []);

  const deleteProgram = useCallback((programId: string) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.filter((p) => p.id !== programId)
    }));
  }, []);

  const enrollInProgram = useCallback((programId: string, userId: string) => {
    setState((prev) => {
      const target = prev.programs.find((p) => p.id === programId);
      if (!target) return prev;
      const updatedEnrolledCourses = Array.from(
        new Set([...prev.enrolledCourseIds, ...target.courseIds])
      );
      return {
        ...prev,
        enrolledCourseIds: updatedEnrolledCourses,
        programs: prev.programs.map((p) =>
          p.id === programId
            ? {
                ...p,
                enrolledUserIds: p.enrolledUserIds.includes(userId)
                  ? p.enrolledUserIds
                  : [...p.enrolledUserIds, userId]
              }
            : p
        )
      };
    });
  }, []);

  const recordQuizAttempt = useCallback((attempt: QuizAttempt) => {
    setState((prev) => ({
      ...prev,
      quizAttempts: [attempt, ...prev.quizAttempts]
    }));
  }, []);

  const submitAssignment = useCallback((submission: AssignmentSubmission) => {
    setState((prev) => ({
      ...prev,
      submissions: [submission, ...prev.submissions]
    }));
  }, []);

  const gradeAssignment = useCallback((updated: AssignmentSubmission) => {
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) => (s.id === updated.id ? updated : s))
    }));
  }, []);

  const saveCohort = useCallback((cohort: Cohort) => {
    setState((prev) => {
      const exists = prev.cohorts.some((c) => c.id === cohort.id);
      return {
        ...prev,
        cohorts: exists
          ? prev.cohorts.map((c) => (c.id === cohort.id ? cohort : c))
          : [cohort, ...prev.cohorts]
      };
    });
  }, []);

  const deleteCohort = useCallback((cohortId: string) => {
    setState((prev) => ({
      ...prev,
      cohorts: prev.cohorts.filter((c) => c.id !== cohortId)
    }));
  }, []);

  const joinCohort = useCallback((cohortId: string, student: CohortStudent) => {
    setState((prev) => ({
      ...prev,
      cohorts: prev.cohorts.map((c) => {
        if (c.id !== cohortId) return c;
        const alreadyIn = c.studentIds.includes(student.id) || (c.students || []).some((s) => s.email === student.email);
        if (alreadyIn) return c;
        return {
          ...c,
          studentIds: [...c.studentIds, student.id],
          students: [...(c.students || []), student]
        };
      })
    }));
  }, []);

  const removeStudentFromCohort = useCallback((cohortId: string, studentId: string) => {
    setState((prev) => ({
      ...prev,
      cohorts: prev.cohorts.map((c) =>
        c.id === cohortId
          ? {
              ...c,
              studentIds: c.studentIds.filter((id) => id !== studentId),
              students: (c.students || []).filter((s) => s.id !== studentId)
            }
          : c
      )
    }));
  }, []);

  const postBatchAnnouncement = useCallback((cohortId: string, announcement: BatchAnnouncement) => {
    setState((prev) => ({
      ...prev,
      cohorts: prev.cohorts.map((c) =>
        c.id === cohortId
          ? { ...c, announcements: [announcement, ...(c.announcements || [])] }
          : c
      )
    }));
  }, []);

  const postBatchDiscussion = useCallback((cohortId: string, discussion: BatchDiscussion) => {
    setState((prev) => ({
      ...prev,
      cohorts: prev.cohorts.map((c) =>
        c.id === cohortId
          ? { ...c, discussions: [discussion, ...(c.discussions || [])] }
          : c
      )
    }));
  }, []);

  const addMentorshipSlot = useCallback((slot: Omit<MentorshipSession, 'id' | 'status'>) => {
    const created: MentorshipSession = {
      ...slot,
      id: `ms-${Date.now()}`,
      status: 'open'
    };
    setState((prev) => ({
      ...prev,
      mentorshipSessions: [created, ...prev.mentorshipSessions]
    }));
  }, []);

  const bookMentorshipSlot = useCallback((slotId: string, studentId: string, studentName: string, topic: string) => {
    setState((prev) => ({
      ...prev,
      mentorshipSessions: prev.mentorshipSessions.map((s) =>
        s.id === slotId
          ? { ...s, studentId, studentName, topic, status: 'scheduled' }
          : s
      )
    }));
  }, []);

  const updateMentorshipStatus = useCallback((slotId: string, status: MentorshipSession['status']) => {
    setState((prev) => ({
      ...prev,
      mentorshipSessions: prev.mentorshipSessions.map((s) => {
        if (s.id !== slotId) return s;
        if (status === 'open') {
          return { ...s, status: 'open', studentId: undefined, studentName: undefined, topic: undefined };
        }
        return { ...s, status };
      })
    }));
  }, []);

  const deleteMentorshipSlot = useCallback((slotId: string) => {
    setState((prev) => ({
      ...prev,
      mentorshipSessions: prev.mentorshipSessions.filter((s) => s.id !== slotId)
    }));
  }, []);

  const postLessonDiscussion = useCallback(
    (discussion: Omit<LessonDiscussion, 'id' | 'createdAt' | 'upvotes' | 'replies'>) => {
      const created: LessonDiscussion = {
        ...discussion,
        postType: discussion.postType || 'question',
        id: `disc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        createdAt: new Date().toISOString(),
        upvotes: 0,
        replies: []
      };
      setState((prev) => {
        const nextDiscussions = [created, ...prev.discussions];
        broadcastDiscussions(nextDiscussions);
        return { ...prev, discussions: nextDiscussions };
      });
    },
    [broadcastDiscussions]
  );

  const replyToLessonDiscussion = useCallback(
    (discussionId: string, authorName: string, authorRole: string, text: string, isInstructor = false) => {
      setState((prev) => {
        const nextDiscussions = prev.discussions.map((d) =>
          d.id === discussionId
            ? {
                ...d,
                isInstructorAnswer: d.isInstructorAnswer || isInstructor,
                replies: [
                  ...d.replies,
                  {
                    id: `rep-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    authorName,
                    authorRole,
                    isInstructor,
                    text,
                    createdAt: new Date().toISOString()
                  }
                ]
              }
            : d
        );
        broadcastDiscussions(nextDiscussions);
        return { ...prev, discussions: nextDiscussions };
      });
    },
    [broadcastDiscussions]
  );

  const toggleDiscussionUpvote = useCallback(
    (discussionId: string) => {
      setState((prev) => {
        const nextDiscussions = prev.discussions.map((d) =>
          d.id === discussionId
            ? {
                ...d,
                upvotedByMe: !d.upvotedByMe,
                upvotes: d.upvotedByMe ? Math.max(0, d.upvotes - 1) : d.upvotes + 1
              }
            : d
        );
        broadcastDiscussions(nextDiscussions);
        return { ...prev, discussions: nextDiscussions };
      });
    },
    [broadcastDiscussions]
  );

  const toggleInstructorAnswer = useCallback(
    (discussionId: string) => {
      setState((prev) => {
        const nextDiscussions = prev.discussions.map((d) =>
          d.id === discussionId ? { ...d, isInstructorAnswer: !d.isInstructorAnswer } : d
        );
        broadcastDiscussions(nextDiscussions);
        return { ...prev, discussions: nextDiscussions };
      });
    },
    [broadcastDiscussions]
  );

  const addCourseReview = useCallback((review: Omit<CourseReview, 'id' | 'createdAt'>) => {
    const created: CourseReview = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setState((prev) => {
      const nextReviews = [created, ...prev.reviews];
      const courseReviews = nextReviews.filter((r) => r.courseId === review.courseId);
      const avg =
        courseReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, courseReviews.length);
      return {
        ...prev,
        reviews: nextReviews,
        courses: prev.courses.map((c) =>
          c.id === review.courseId ? { ...c, rating: Number(avg.toFixed(1)) } : c
        )
      };
    });
  }, []);

  const ensureCertificateIssued = useCallback(
    (params: {
      userId: string;
      userName: string;
      targetType: 'course' | 'program';
      targetId: string;
      targetTitle: string;
      instructorName: string;
    }): IssuedCertificate => {
      const existing = state.certificates.find(
        (c) =>
          c.userId === params.userId &&
          c.targetType === params.targetType &&
          c.targetId === params.targetId
      );
      if (existing) return existing;

      // Random, not clock-based: two certificates issued in the same millisecond must differ.
      // getRandomValues (unlike randomUUID) also works when the app is opened over plain http.
      // ponytail: 8 hex characters (4 billion codes), unchecked for repeats; add a unique constraint when certificates move to Supabase.
      const [a, b, c] = crypto.getRandomValues(new Uint32Array(3));
      const hex = (n: number) => n.toString(16).padStart(8, '0').toUpperCase();
      const newCert: IssuedCertificate = {
        id: `cert-${hex(a)}${hex(b)}`,
        verificationCode: `VB-${hex(c)}`,
        userId: params.userId,
        userName: params.userName,
        targetType: params.targetType,
        targetId: params.targetId,
        targetTitle: params.targetTitle,
        instructorName: params.instructorName || 'VisionBound Faculty',
        issuedAt: new Date().toISOString(),
        template: 'classic'
      };

      setState((prev) => {
        const dupe = prev.certificates.find(
          (c) =>
            c.userId === params.userId &&
            c.targetType === params.targetType &&
            c.targetId === params.targetId
        );
        if (dupe) return prev;
        return { ...prev, certificates: [newCert, ...prev.certificates] };
      });

      return newCert;
    },
    [state.certificates]
  );

  const updateCertificateTemplate = useCallback((certId: string, template: CertificateTemplate) => {
    setState((prev) => ({
      ...prev,
      certificates: prev.certificates.map((c) => (c.id === certId ? { ...c, template } : c))
    }));
  }, []);

  const verifyCertificateCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return undefined;
      return state.certificates.find((c) => c.verificationCode.toUpperCase() === normalized);
    },
    [state.certificates]
  );

  const logLearningTime = useCallback((entry: Omit<LearningActivityLog, 'id'>) => {
    const created: LearningActivityLog = {
      ...entry,
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    };
    setState((prev) => ({
      ...prev,
      learningLogs: [...prev.learningLogs, created]
    }));
  }, []);

  const saveCustomQuiz = useCallback((quiz: CustomQuiz) => {
    setState((prev) => {
      const exists = prev.customQuizzes.some((q) => q.id === quiz.id);
      return {
        ...prev,
        customQuizzes: exists
          ? prev.customQuizzes.map((q) => (q.id === quiz.id ? quiz : q))
          : [quiz, ...prev.customQuizzes]
      };
    });
  }, []);

  const deleteCustomQuiz = useCallback((quizId: string) => {
    setState((prev) => ({
      ...prev,
      customQuizzes: prev.customQuizzes.filter((q) => q.id !== quizId)
    }));
  }, []);

  const value = useMemo<LMSContextType>(
    () => ({
      courses: state.courses,
      programs: state.programs,
      enrolledCourseIds: state.enrolledCourseIds,
      cohorts: state.cohorts,
      mentorshipSessions: state.mentorshipSessions,
      submissions: state.submissions,
      quizAttempts: state.quizAttempts,
      discussions: state.discussions,
      reviews: state.reviews,
      certificates: state.certificates,
      learningLogs: state.learningLogs,
      customQuizzes: state.customQuizzes,
      lastDiscussionSyncAt,
      saveCourse,
      deleteCourse,
      enrollInCourse,
      saveProgram,
      deleteProgram,
      enrollInProgram,
      recordQuizAttempt,
      submitAssignment,
      gradeAssignment,
      saveCohort,
      deleteCohort,
      joinCohort,
      removeStudentFromCohort,
      postBatchAnnouncement,
      postBatchDiscussion,
      addMentorshipSlot,
      bookMentorshipSlot,
      updateMentorshipStatus,
      deleteMentorshipSlot,
      postLessonDiscussion,
      replyToLessonDiscussion,
      toggleDiscussionUpvote,
      toggleInstructorAnswer,
      addCourseReview,
      ensureCertificateIssued,
      updateCertificateTemplate,
      verifyCertificateCode,
      logLearningTime,
      saveCustomQuiz,
      deleteCustomQuiz
    }),
    [
      state,
      lastDiscussionSyncAt,
      saveCourse,
      deleteCourse,
      enrollInCourse,
      saveProgram,
      deleteProgram,
      enrollInProgram,
      recordQuizAttempt,
      submitAssignment,
      gradeAssignment,
      saveCohort,
      deleteCohort,
      joinCohort,
      removeStudentFromCohort,
      postBatchAnnouncement,
      postBatchDiscussion,
      addMentorshipSlot,
      bookMentorshipSlot,
      updateMentorshipStatus,
      deleteMentorshipSlot,
      postLessonDiscussion,
      replyToLessonDiscussion,
      toggleDiscussionUpvote,
      toggleInstructorAnswer,
      addCourseReview,
      ensureCertificateIssued,
      updateCertificateTemplate,
      verifyCertificateCode,
      logLearningTime,
      saveCustomQuiz,
      deleteCustomQuiz
    ]
  );

  return <LMSContext.Provider value={value}>{children}</LMSContext.Provider>;
};

export const useLMS = () => {
  const ctx = useContext(LMSContext);
  if (!ctx) throw new Error('useLMS must be used within LMSProvider');
  return ctx;
};
