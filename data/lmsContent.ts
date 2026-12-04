import {
  Course,
  LearningProgram,
  Cohort,
  MentorshipSession,
  LessonDiscussion,
  CourseReview,
  AssignmentSubmission,
  IssuedCertificate,
  QuizAttempt,
  LearningActivityLog,
  CustomQuiz
} from '../types';

import serviceRecoveryImg from '../src/assets/images/lms_service_recovery_1796174098455.webp';
import leadershipVisionImg from '../src/assets/images/lms_leadership_vision_1796174096618.webp';
import coachingCultureImg from '../src/assets/images/lms_coaching_culture_1796174099603.webp';

export const COURSE_IMAGES = {
  serviceRecovery: serviceRecoveryImg,
  leadershipVision: leadershipVisionImg,
  coachingCulture: coachingCultureImg
};

export const COURSES: Course[] = [
  {
    id: 'c-004',
    title: 'Anticipatory Service Foundations',
    category: 'Service Excellence',
    tags: ['Onboarding', 'Guest Anticipation', 'Core Habits'],
    shortDescription: 'Build the core daily hospitality habits that prevent friction before guests ever need to ask.',
    description:
      'Every remarkable guest experience begins with quiet preparation and warm awareness. This foundational course establishes the VisionBound baseline for greeting rituals, environmental readiness, and reading unspoken guest cues.\n\n### What you will learn\n- The 10-5 greeting rule and warm eye contact\n- Spotting unvoiced friction points during arrival and dining\n- Recording daily micro-habits that compound into team culture',
    thumbnailUrl: COURSE_IMAGES.serviceRecovery,
    level: 'Beginner',
    instructorName: 'Sarah Jenkins',
    instructorRole: 'Director of Guest Experience',
    enrolledCount: 215,
    rating: 4.9,
    totalDuration: '30 min',
    published: true,
    prerequisiteCourseIds: [],
    modules: [
      {
        id: 'm-05',
        title: 'Foundations of Anticipatory Hospitality',
        description: 'Core rituals every VisionBound team member practices from day one.',
        lessons: [
          {
            id: 'l-5-1',
            title: 'Reading Unspoken Guest Cues',
            type: 'text',
            duration: '12 min',
            associatedCardId: '04',
            textContent:
              '## Anticipation Over Reaction\n\nExceptional service happens five seconds before a guest has to ask. Practice scanning body language, luggage volume, and pacing so you can step in warmly and naturally.'
          },
          {
            id: 'l-5-2',
            title: 'The Warm Arrival Standard',
            type: 'text',
            duration: '18 min',
            textContent:
              '## First 30 Seconds\n\nGreet every guest within ten feet with open posture, use their name twice naturally, and confirm their primary comfort need before moving to transactional steps.'
          }
        ]
      }
    ]
  },
  {
    id: 'c-001',
    title: 'The L.A.S.T. Framework Masterclass',
    category: 'Service Excellence',
    tags: ['Service Recovery', 'Front Desk', 'Guest Relations'],
    shortDescription: 'Master the art of service recovery and turn tense guest situations into lasting loyalty.',
    description:
      'Service recovery is one of the highest-leverage skills for front-line hospitality teams. In this masterclass, you will learn the psychology behind guest frustration and practice the industry-standard L.A.S.T. (Listen, Apologize, Solve, Thank) protocol.\n\n### What you will learn\n- Why guests quietly leave and how to spot friction early\n- How to de-escalate emotional conversations without defensiveness\n- Applying all four pillars of L.A.S.T. under pressure\n- Documenting and preventing recurring operational breakdowns\n\n### Who this is for\nFront-desk specialists, guest relations teams, and shift supervisors elevating daily service standards.',
    thumbnailUrl: COURSE_IMAGES.serviceRecovery,
    level: 'Beginner',
    instructorName: 'Sarah Jenkins',
    instructorRole: 'Director of Guest Experience',
    enrolledCount: 124,
    rating: 4.9,
    totalDuration: '45 min',
    published: true,
    prerequisiteCourseIds: ['c-004'],
    modules: [
      {
        id: 'm-01',
        title: 'The Mindset of Recovery',
        description: 'Why guests leave and how empathy changes outcomes.',
        lessons: [
          {
            id: 'l-1-1',
            title: 'Welcome & Introduction',
            type: 'text',
            duration: '3 min',
            textContent:
              '# Welcome to the L.A.S.T. Masterclass\n\nService failures happen in every high-volume operation. What defines a world-class property is not perfection—it is **recovery speed and sincerity**.\n\n### Core Objectives\n1. Understand the **Service Recovery Paradox**: a guest whose issue is handled with genuine care often becomes more loyal than one who never had an issue.\n2. Replace policy-first defensiveness with active listening.\n3. Pair every lesson with your daily VisionBound Habit Cards.\n\nReview the curriculum sidebar on the right and mark this lesson complete when ready.'
          },
          {
            id: 'l-1-2',
            title: 'Why Customers Leave',
            type: 'video',
            duration: '5 min',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
          },
          {
            id: 'l-1-3',
            title: 'The Two Things Principle',
            type: 'text',
            duration: '6 min',
            associatedCardId: '01',
            textContent:
              '## Every Guest Wants Two Things\n\nWhen something goes wrong, guests are looking for two distinct outcomes:\n\n1. **Good Feelings** — They want to feel heard, respected, and genuinely cared for.\n2. **A Concrete Solution** — They want clarity on what will happen next and when.\n\n> Solving the technical issue while rushing or sounding indifferent still fails the interaction. Lead with warmth first, then execute the fix.'
          }
        ]
      },
      {
        id: 'm-02',
        title: 'The L.A.S.T. Protocol in Action',
        description: 'Step-by-step practice for front-line recovery.',
        lessons: [
          {
            id: 'l-2-1',
            title: 'Listen with Full Presence',
            type: 'text',
            duration: '5 min',
            associatedCardId: '24',
            textContent:
              '## Step 1: Listen Without Interrupting\n\nMaintain calm eye contact, relax your posture, and let the guest complete their entire thought before proposing a fix.\n\n### Practical Signals\n- Paraphrase the core concern back to confirm understanding.\n- Use the guest\'s name naturally twice during the conversation.\n- Take brief written notes so they see you treating the issue seriously.'
          },
          {
            id: 'l-2-2',
            title: 'Apologize Without Excuses',
            type: 'text',
            duration: '4 min',
            associatedCardId: '20',
            textContent:
              '## Step 2: Sincere Ownership\n\nA real apology owns the experience without shifting blame to another shift, software outage, or vendor.\n\n- **Avoid:** *"Housekeeping was short-staffed today, so..."*\n- **Use:** *"I am truly sorry your suite wasn\'t ready on arrival, Mr. Patel. Let me make this right immediately."*'
          },
          {
            id: 'l-2-2-a',
            title: 'Case Study: The Overbooked Suite',
            type: 'assignment',
            duration: '15 min',
            allowFileUpload: true,
            assignmentPrompt:
              '### Scenario\n\nA returning VIP guest arrives at 9:30 PM after an international flight, only to discover their reserved ocean-view suite was reassigned due to a system sync error. They are exhausted and visibly upset.\n\n### Your Task\nWrite a 150–250 word response using the **L.A.S.T.** framework detailing:\n1. Your opening words (Listen & Apologize)\n2. Your immediate recovery action and timeline (Solve)\n3. How you follow up the next morning (Thank)\n\nYou may also attach a PDF or script document if you prefer.'
          },
          {
            id: 'l-2-2-b',
            title: 'Live Q&A: High-Stakes Recovery Roleplay',
            type: 'live',
            duration: '45 min',
            liveMeetingUrl: 'https://zoom.us/j/8921456701',
            liveDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16)
          },
          {
            id: 'l-2-3',
            title: 'Mastery Quiz: L.A.S.T. Certification',
            type: 'quiz',
            duration: '10 min',
            quizConfig: {
              passingScore: 70,
              timeLimitMinutes: 10,
              maxAttempts: 3
            },
            quiz: [
              {
                id: 'q-1',
                type: 'single',
                text: "What does the 'L' in L.A.S.T. stand for?",
                options: ['Look', 'Listen', 'Learn', 'Lead'],
                correctIndex: 1,
                explanation: 'Listening calmly without interruption lowers emotional tension before problem-solving begins.'
              },
              {
                id: 'q-2',
                type: 'multiple',
                text: 'Which actions belong in an effective L.A.S.T. recovery? (Select all that apply)',
                options: [
                  'Apologize sincerely without blaming another department',
                  'Give a clear timeline for the resolution',
                  'Explain internal staffing shortages in detail',
                  'Thank the guest for bringing the issue to your attention'
                ],
                correctIndices: [0, 1, 3],
                explanation: 'Own the issue, give a concrete timeline, and thank the guest—never hide behind internal excuses.'
              },
              {
                id: 'q-3',
                type: 'open',
                text: 'Write a one-sentence empathetic apology for a delayed room service order.',
                options: [],
                sampleAnswer: 'sorry, apologize, delay, immediate, right away, thank',
                explanation: 'Strong responses directly apologize for the wait, avoid excuses, and signal immediate action.'
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'c-002',
    title: 'Leadership: The 10,000 Foot View',
    category: 'Leadership',
    tags: ['Strategy', 'Delegation', 'Executive Habits'],
    shortDescription: 'Balance urgent daily operations with long-term strategic clarity for your team.',
    description:
      'Great leaders do not just put out daily fires—they build systems that prevent them. This course equips department heads and emerging managers to zoom out, connect daily work to purpose, and delegate with clarity.\n\n### What you will learn\n- Separating urgent operational noise from high-impact priorities\n- Communicating the "Why" behind standards during shift huddles\n- Structured delegation without micromanagement',
    thumbnailUrl: COURSE_IMAGES.leadershipVision,
    level: 'Intermediate',
    instructorName: 'Marcus Thorne',
    instructorRole: 'VP of Operations',
    enrolledCount: 89,
    rating: 4.8,
    totalDuration: '1h 10m',
    published: true,
    prerequisiteCourseIds: ['c-004'],
    modules: [
      {
        id: 'm-03',
        title: 'Strategic Perspective & Clarity',
        description: 'Stepping back from the daily rush to lead proactively.',
        lessons: [
          {
            id: 'l-3-1',
            title: 'What is the 10,000 Foot View?',
            type: 'text',
            duration: '8 min',
            textContent:
              '# Rising Above the Daily Whirlwind\n\nWhen managers spend 100% of their week reacting to immediate tasks, team culture drifts.\n\n### Weekly Strategic Cadence\n- **Monday (15 min):** Define the top 2 habit priorities for the department.\n- **Mid-week:** Audit one recurring bottleneck instead of patching it again.\n- **Friday (15 min):** Celebrate specific behaviors aligned with vision.'
          },
          {
            id: 'l-3-2',
            title: 'Delegation Matrix Check-in',
            type: 'quiz',
            duration: '6 min',
            quizConfig: {
              passingScore: 75,
              timeLimitMinutes: 5
            },
            quiz: [
              {
                id: 'q-l-1',
                type: 'single',
                text: 'Which task should a department manager typically delegate first with clear guardrails?',
                options: [
                  'Setting the annual department vision',
                  'Compiling routine daily shift checklists',
                  'Conducting sensitive performance reviews',
                  'Defining core company values'
                ],
                correctIndex: 1,
                explanation: 'Routine operational checklists build ownership in emerging leads while freeing strategic time.'
              },
              {
                id: 'q-l-2',
                type: 'multiple',
                text: 'What must accompany every delegated responsibility? (Select all that apply)',
                options: [
                  'Clear definition of a successful outcome',
                  'Check-in cadence or deadline',
                  'Step-by-step micromanagement of every click',
                  'Authority to make decisions within agreed limits'
                ],
                correctIndices: [0, 1, 3],
                explanation: 'Clarity, boundaries, and scheduled check-ins empower autonomy without micromanaging.'
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'c-003',
    title: 'Coaching & Micro-Feedback Culture',
    category: 'Team Coaching',
    tags: ['Coaching', '1-on-1s', 'Culture'],
    shortDescription: 'Run energizing 5-minute coaching check-ins that turn daily habits into team excellence.',
    description:
      'Annual reviews rarely change daily behavior. Learn how to deliver timely, specific recognition and constructive micro-coaching in under five minutes so your team improves every single shift.\n\n### Key Takeaways\n- The SBI (Situation-Behavior-Impact) coaching conversation\n- Turning VisionBound habit logs into meaningful 1-on-1 moments\n- Building psychological safety for upward feedback',
    thumbnailUrl: COURSE_IMAGES.coachingCulture,
    level: 'Advanced',
    instructorName: 'Elena Rostova',
    instructorRole: 'Head of People & Learning',
    enrolledCount: 64,
    rating: 4.9,
    totalDuration: '50 min',
    published: true,
    prerequisiteCourseIds: ['c-001', 'c-002'],
    modules: [
      {
        id: 'm-04',
        title: 'High-Trust Coaching Conversations',
        description: 'Deliver feedback people actually welcome and act on.',
        lessons: [
          {
            id: 'l-4-1',
            title: 'The 3-Minute SBI Feedback Loop',
            type: 'text',
            duration: '7 min',
            textContent:
              '## Situation · Behavior · Impact\n\nVague feedback (*"Great job today"*) fades quickly. Specific feedback sticks:\n\n- **Situation:** *"During the 4 PM tour group check-in..."*\n- **Behavior:** *"...you stepped out from behind the desk to greet the group leader by name..."*\n- **Impact:** *"...which immediately calmed the lobby queue and set a warm tone."*'
          },
          {
            id: 'l-4-2',
            title: 'Coaching Plan Submission',
            type: 'assignment',
            duration: '15 min',
            allowFileUpload: true,
            assignmentPrompt:
              '### Coaching Reflection\n\nDescribe one upcoming coaching conversation with a team member using the **Situation → Behavior → Impact** structure, plus one open-ended question you will ask to invite their perspective.'
          }
        ]
      }
    ]
  },
  {
    id: 'c-005',
    title: 'Executive Culture & Service Architecture',
    category: 'Leadership',
    tags: ['Capstone', 'Culture Design', 'Multi-Department'],
    shortDescription: 'Design cross-departmental habit systems and sustain five-star standards at property scale.',
    description:
      'In this capstone course, senior leaders synthesize service recovery, strategic clarity, and micro-coaching into a durable property-wide operating rhythm.\n\n### What you will learn\n- Auditing cross-department handoffs for hidden guest friction\n- Designing weekly habit huddles that scale across shifts\n- Leading quarterly service culture reviews with measurable metrics',
    thumbnailUrl: COURSE_IMAGES.leadershipVision,
    level: 'Advanced',
    instructorName: 'Elena Rostova',
    instructorRole: 'Head of People & Learning',
    enrolledCount: 38,
    rating: 4.9,
    totalDuration: '1h 15m',
    published: true,
    prerequisiteCourseIds: ['c-003'],
    modules: [
      {
        id: 'm-06',
        title: 'Scaling Service Standards',
        description: 'Institutionalize high-trust habits across every department.',
        lessons: [
          {
            id: 'l-6-1',
            title: 'Cross-Department Handoff Blueprint',
            type: 'text',
            duration: '20 min',
            textContent:
              '## Eliminating Seam Friction\n\nGuests experience one unified stay—not separate departments. Map the top five handoffs between Front Desk, Housekeeping, and Food & Beverage to design zero-drop transitions.'
          },
          {
            id: 'l-6-2',
            title: 'Executive Culture Capstone Plan',
            type: 'assignment',
            duration: '30 min',
            allowFileUpload: true,
            assignmentPrompt:
              '### 90-Day Culture Architecture\n\nOutline a 90-day rollout plan pairing two VisionBound habit themes with weekly coaching checkpoints across at least two departments.'
          }
        ]
      }
    ]
  }
];

export const INITIAL_PROGRAMS: LearningProgram[] = [
  {
    id: 'prog-001',
    title: 'Hospitality Service Excellence Track',
    description:
      'A structured certification path uniting anticipatory foundations, front-line service recovery, and daily coaching habits.',
    level: 'Beginner to Intermediate',
    estimatedDuration: '2h 05m',
    courseIds: ['c-004', 'c-001', 'c-003'],
    enrolledUserIds: ['current'],
    badgeTitle: 'Certified Service Champion'
  },
  {
    id: 'prog-002',
    title: 'Modern Hospitality Leader Accelerator',
    description:
      'Designed for shift supervisors and managers stepping into executive leadership—from anticipatory standards to property-wide culture architecture.',
    level: 'Intermediate to Advanced',
    estimatedDuration: '3h 45m',
    courseIds: ['c-004', 'c-002', 'c-003', 'c-005'],
    enrolledUserIds: [],
    badgeTitle: 'Certified VisionBound Leader'
  }
];

export const INITIAL_COHORTS: Cohort[] = [
  {
    id: 'coh-001',
    courseId: 'c-001',
    name: 'Winter 2026 Front-Line Cohort',
    description: 'Guided 4-week service recovery cohort with weekly live roleplay sessions and peer accountability.',
    startDate: '2026-11-15',
    endDate: '2026-12-20',
    instructorName: 'Sarah Jenkins',
    instructorIds: ['inst-sarah'],
    studentIds: ['current', 's-1', 's-2', 's-3'],
    students: [
      { id: 's-1', name: 'David Chen', email: 'david.chen@merusaka.com', role: 'Guest Relations', joinedAt: '2026-11-15', progressPercent: 88 },
      { id: 's-2', name: 'Maria Gonzalez', email: 'maria.g@merusaka.com', role: 'F&B Supervisor', joinedAt: '2026-11-16', progressPercent: 75 },
      { id: 's-3', name: 'Liam O\'Connor', email: 'liam.o@merusaka.com', role: 'Concierge', joinedAt: '2026-11-16', progressPercent: 62 }
    ],
    announcements: [
      {
        id: 'b-ann-1',
        authorName: 'Sarah Jenkins',
        title: 'Welcome to Week 2 — Case Study Reminder',
        message: 'Great energy in Tuesday\'s kickoff! Please submit the Overbooked Suite assignment before Friday so we can debrief real examples during our live Q&A.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        pinned: true
      }
    ],
    discussions: [
      {
        id: 'b-disc-1',
        authorName: 'David Chen',
        authorRole: 'Guest Relations',
        message: 'Tried the Two Things principle during a late luggage delivery yesterday—leading with empathy completely diffused the frustration before the bag even arrived.',
        createdAt: new Date(Date.now() - 3600000 * 14).toISOString()
      }
    ],
    liveSessions: [
      {
        id: 'ls-1',
        title: 'Live Roleplay: De-escalating Check-in Delays',
        dateTime: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16),
        duration: '45 min',
        meetingUrl: 'https://zoom.us/j/8921456701',
        instructorName: 'Sarah Jenkins'
      },
      {
        id: 'ls-2',
        title: 'Cohort Capstone & Certification Review',
        dateTime: new Date(Date.now() + 86400000 * 9).toISOString().slice(0, 16),
        duration: '60 min',
        meetingUrl: 'https://zoom.us/j/8921456702',
        instructorName: 'Sarah Jenkins'
      }
    ]
  },
  {
    id: 'coh-002',
    courseId: 'c-002',
    name: 'Executive Leadership Cohort Q4',
    description: 'Peer roundtable for department managers implementing weekly strategic planning and delegation habits.',
    startDate: '2026-12-01',
    endDate: '2027-01-15',
    instructorName: 'Marcus Thorne',
    instructorIds: ['inst-marcus'],
    studentIds: ['s-2', 's-4'],
    students: [
      { id: 's-2', name: 'Maria Gonzalez', email: 'maria.g@merusaka.com', role: 'F&B Supervisor', joinedAt: '2026-12-01', progressPercent: 50 },
      { id: 's-4', name: 'Priya Nair', email: 'priya.n@merusaka.com', role: 'Rooms Division Lead', joinedAt: '2026-12-01', progressPercent: 100 }
    ],
    announcements: [
      {
        id: 'b-ann-2',
        authorName: 'Marcus Thorne',
        title: 'Bring Your Weekly Priority Audit',
        message: 'Before our next session, list 3 recurring operational tasks you can delegate with clear guardrails this week.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        pinned: true
      }
    ],
    discussions: [],
    liveSessions: [
      {
        id: 'ls-3',
        title: 'Executive Q&A: Protecting Strategic Focus',
        dateTime: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 16),
        duration: '60 min',
        meetingUrl: 'https://zoom.us/j/8921456703',
        instructorName: 'Marcus Thorne'
      }
    ]
  }
];

export const INITIAL_MENTORSHIP_SESSIONS: MentorshipSession[] = [
  {
    id: 'ms-open-1',
    instructorId: 'inst-sarah',
    instructorName: 'Sarah Jenkins',
    instructorRole: 'Director of Guest Experience',
    date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    time: '10:00',
    durationMinutes: 30,
    meetingUrl: 'https://zoom.us/j/9876543210',
    status: 'open'
  },
  {
    id: 'ms-open-2',
    instructorId: 'inst-marcus',
    instructorName: 'Marcus Thorne',
    instructorRole: 'VP of Operations',
    date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    time: '14:30',
    durationMinutes: 30,
    meetingUrl: 'https://zoom.us/j/9876543211',
    status: 'open'
  },
  {
    id: 'ms-open-3',
    instructorId: 'inst-elena',
    instructorName: 'Elena Rostova',
    instructorRole: 'Head of People & Learning',
    date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    time: '11:00',
    durationMinutes: 45,
    meetingUrl: 'https://zoom.us/j/9876543212',
    status: 'open'
  },
  {
    id: 'ms-booked-1',
    instructorId: 'inst-sarah',
    instructorName: 'Sarah Jenkins',
    instructorRole: 'Director of Guest Experience',
    studentId: 's-1',
    studentName: 'David Chen',
    topic: 'Handling VIP billing disputes calmly at checkout',
    date: new Date(Date.now() + 86400000 * 1).toISOString().split('T')[0],
    time: '15:00',
    durationMinutes: 30,
    meetingUrl: 'https://zoom.us/j/9876543219',
    status: 'scheduled'
  }
];

export const INITIAL_DISCUSSIONS: LessonDiscussion[] = [
  {
    id: 'disc-1',
    courseId: 'c-001',
    lessonId: 'l-1-1',
    postType: 'question',
    title: 'Handling compensation requests when a duty manager is away',
    authorName: 'David Chen',
    authorRole: 'Guest Relations',
    text: 'How do you handle situations where a guest demands a compensation option that requires manager sign-off and no manager is immediately at the desk?',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    upvotes: 6,
    isInstructorAnswer: true,
    replies: [
      {
        id: 'rep-1',
        authorName: 'Sarah Jenkins',
        authorRole: 'Instructor',
        isInstructor: true,
        text: 'Great question! Own the immediate comfort first (lounge access, refreshment, sincere apology), then give an exact timeframe: "I am walking this directly to our Duty Manager now and will return to you within 10 minutes with a full resolution."',
        createdAt: new Date(Date.now() - 86400000).toISOString()
      }
    ]
  },
  {
    id: 'disc-2',
    courseId: 'c-001',
    lessonId: 'l-2-2',
    postType: 'insight',
    title: 'Dropping the word "but" immediately lifted our dining room scores',
    authorName: 'Maria Gonzalez',
    authorRole: 'F&B Supervisor',
    text: 'Removing the word "but" right after "I am sorry" made an immediate difference in our dining room recovery scores this week. Guests visibly relaxed as soon as they heard full ownership without an excuse attached.',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    upvotes: 4,
    replies: []
  },
  {
    id: 'disc-3',
    courseId: 'c-004',
    lessonId: 'l-5-1',
    postType: 'insight',
    title: 'Five-second scan before guests reach the lobby doors',
    authorName: 'Liam O\'Connor',
    authorRole: 'Concierge',
    text: 'Pairing the 10-5 greeting rule with a quick check for tired travelers carrying strollers or extra bags let our bell team open doors and offer chilled water before anyone even asked.',
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
    upvotes: 5,
    replies: [
      {
        id: 'rep-3-1',
        authorName: 'Sarah Jenkins',
        authorRole: 'Instructor',
        isInstructor: true,
        text: 'That is anticipatory hospitality at its best, Liam—reading cues five seconds early turns routine arrivals into memorable stories.',
        createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
      }
    ]
  },
  {
    id: 'disc-4',
    courseId: 'c-002',
    lessonId: 'l-3-1',
    postType: 'question',
    title: 'Keeping 5-minute shift huddles strategic during peak check-in weekends',
    authorName: 'Priya Nair',
    authorRole: 'Front Office Lead',
    text: 'On sold-out holiday weekends our shift briefings tend to turn into long task checklists. What is the cleanest way to keep the 10,000-foot purpose front and center in under five minutes?',
    createdAt: new Date(Date.now() - 3600000 * 28).toISOString(),
    upvotes: 7,
    isInstructorAnswer: true,
    replies: [
      {
        id: 'rep-4-1',
        authorName: 'Marcus Thorne',
        authorRole: 'Instructor',
        isInstructor: true,
        text: 'Pick exactly one guest promise for the shift (e.g., "Zero unacknowledged waits past 90 seconds"), explain why it matters today, and put routine checklists on the printed shift sheet instead of reading them aloud.',
        createdAt: new Date(Date.now() - 3600000 * 22).toISOString()
      }
    ]
  },
  {
    id: 'disc-5',
    courseId: 'c-003',
    lessonId: 'l-4-1',
    postType: 'question',
    title: 'Using SBI feedback with veteran staff who resist coaching',
    authorName: 'Jordan Vance',
    authorRole: 'Assistant Manager',
    text: 'How do you introduce Situation-Behavior-Impact check-ins with tenured team members so it feels supportive rather than micromanaging?',
    createdAt: new Date(Date.now() - 3600000 * 9).toISOString(),
    upvotes: 3,
    replies: []
  },
  {
    id: 'disc-6',
    courseId: 'c-005',
    postType: 'insight',
    title: 'Weekly cross-department handoff walk between Housekeeping and Front Desk',
    authorName: 'Elena Rostova',
    authorRole: 'Head of People & Learning',
    text: 'A 10-minute Tuesday standup between room inspectors and front-desk leads cut early-arrival room friction by nearly half in our pilot property.',
    createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
    upvotes: 8,
    replies: []
  }
];

export const INITIAL_REVIEWS: CourseReview[] = [
  {
    id: 'rev-1',
    courseId: 'c-001',
    userId: 's-1',
    userName: 'David Chen',
    userRole: 'Guest Relations',
    rating: 5,
    comment: 'Clear, practical scripts I used on my very next shift. The Overbooked Suite case study forced me to think through exact phrasing.',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 'rev-2',
    courseId: 'c-001',
    userId: 's-2',
    userName: 'Maria Gonzalez',
    userRole: 'F&B Supervisor',
    rating: 5,
    comment: 'Every new hire on our floor now completes this masterclass during onboarding. Concise and deeply relevant.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'rev-3',
    courseId: 'c-002',
    userId: 's-4',
    userName: 'Priya Nair',
    userRole: 'Rooms Division Lead',
    rating: 5,
    comment: 'The delegation guardrails helped me reclaim four hours a week for proactive team coaching.',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  }
];

export const INITIAL_SUBMISSIONS: AssignmentSubmission[] = [
  {
    id: 'sub-seed-1',
    courseId: 'c-001',
    lessonId: 'l-2-2-a',
    userId: 's-1',
    userName: 'David Chen',
    content:
      'Listen & Apologize: "Mr. Alvarez, welcome back—I am truly sorry your ocean-view suite is unavailable tonight after such a long flight. That is not the arrival experience you deserve."\n\nSolve: I would escort him to our quiet executive lounge with complimentary refreshments while immediately securing our best upgraded garden-terrace suite for tonight, waiving tonight\'s room rate, and guaranteeing a seamless luggage transfer to the ocean-view suite by 11:00 AM tomorrow.\n\nThank: Follow up with a handwritten note and complimentary breakfast the next morning thanking him for his patience and loyalty.',
    status: 'pending',
    submittedAt: new Date(Date.now() - 3600000 * 6).toISOString()
  }
];

export const INITIAL_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'qa-seed-1',
    courseId: 'c-001',
    lessonId: 'l-2-3',
    userId: 's-1',
    userName: 'David Chen',
    scorePercent: 100,
    passed: true,
    totalQuestions: 3,
    correctCount: 3,
    completedAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'qa-seed-2',
    courseId: 'c-002',
    lessonId: 'l-3-2',
    userId: 's-4',
    userName: 'Priya Nair',
    scorePercent: 100,
    passed: true,
    totalQuestions: 2,
    correctCount: 2,
    completedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  }
];

export const INITIAL_CERTIFICATES: IssuedCertificate[] = [
  {
    id: 'cert-seed-1',
    verificationCode: 'VB-2026-4821',
    userId: 's-4',
    userName: 'Priya Nair',
    targetType: 'course',
    targetId: 'c-002',
    targetTitle: 'Leadership: The 10,000 Foot View',
    instructorName: 'Marcus Thorne',
    issuedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    template: 'classic'
  }
];

const daysAgoDate = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const INITIAL_LEARNING_LOGS: LearningActivityLog[] = [
  { id: 'log-01', date: daysAgoDate(20), courseId: 'c-001', lessonId: 'l-1-1', minutes: 18, activityType: 'video' },
  { id: 'log-02', date: daysAgoDate(18), courseId: 'c-001', lessonId: 'l-1-2', minutes: 22, activityType: 'reading' },
  { id: 'log-03', date: daysAgoDate(16), courseId: 'c-002', lessonId: 'l-3-1', minutes: 25, activityType: 'video' },
  { id: 'log-04', date: daysAgoDate(15), courseId: 'c-002', lessonId: 'l-3-2', minutes: 15, activityType: 'quiz' },
  { id: 'log-05', date: daysAgoDate(13), courseId: 'c-001', lessonId: 'l-1-3', minutes: 28, activityType: 'reading' },
  { id: 'log-06', date: daysAgoDate(12), courseId: 'c-003', lessonId: 'l-4-1', minutes: 34, activityType: 'video' },
  { id: 'log-07', date: daysAgoDate(11), courseId: 'c-001', lessonId: 'l-2-1', minutes: 20, activityType: 'video' },
  { id: 'log-08', date: daysAgoDate(9), courseId: 'c-002', lessonId: 'l-3-1', minutes: 16, activityType: 'reading' },
  { id: 'log-09', date: daysAgoDate(8), courseId: 'c-001', lessonId: 'l-2-2', minutes: 32, activityType: 'video' },
  { id: 'log-10', date: daysAgoDate(6), courseId: 'c-001', lessonId: 'l-2-2-a', minutes: 35, activityType: 'assignment' },
  { id: 'log-11', date: daysAgoDate(5), courseId: 'c-003', lessonId: 'l-4-1', minutes: 24, activityType: 'reading' },
  { id: 'log-12', date: daysAgoDate(4), courseId: 'c-001', lessonId: 'l-2-2-b', minutes: 45, activityType: 'live' },
  { id: 'log-13', date: daysAgoDate(3), courseId: 'c-001', lessonId: 'l-2-3', minutes: 18, activityType: 'quiz' },
  { id: 'log-14', date: daysAgoDate(2), courseId: 'c-002', lessonId: 'l-3-2', minutes: 26, activityType: 'quiz' },
  { id: 'log-15', date: daysAgoDate(1), courseId: 'c-003', lessonId: 'l-4-2', minutes: 38, activityType: 'assignment' },
  { id: 'log-16', date: daysAgoDate(0), courseId: 'c-001', lessonId: 'l-2-2', minutes: 25, activityType: 'video' }
];

export const INITIAL_CUSTOM_QUIZZES: CustomQuiz[] = [
  {
    id: 'cq-seed-1',
    title: 'L.A.S.T. Service Recovery Rapid Check',
    description: 'Practice identifying de-escalation habits and recovery principles across common front-desk scenarios.',
    courseId: 'c-001',
    createdBy: 'Sarah Jenkins',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    config: { passingScore: 75, timeLimitMinutes: 5 },
    questions: [
      {
        id: 'cq-1-q1',
        type: 'true_false',
        text: 'You should interrupt an upset guest as soon as you know the solution so you can fix their problem faster.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'Always let the guest finish speaking without interruption—listening fully lowers emotional tension before problem-solving begins.'
      },
      {
        id: 'cq-1-q2',
        type: 'single',
        text: 'Which step in the L.A.S.T. framework directly follows an empathetic apology?',
        options: ['Escalate to management', 'Solve with clear ownership', 'Send a post-stay survey', 'Explain hotel policy'],
        correctIndex: 1,
        explanation: 'L.A.S.T. stands for Listen, Apologize, Solve, and Thank.'
      },
      {
        id: 'cq-1-q3',
        type: 'multiple',
        text: 'Select all behaviors that demonstrate genuine ownership during service recovery.',
        options: [
          'Giving a clear timeline for the fix',
          'Blaming the previous shift for the mistake',
          'Following up personally to confirm resolution',
          'Thanking the guest for bringing the issue forward'
        ],
        correctIndices: [0, 2, 3],
        explanation: 'Ownership means setting clear timelines, following up personally, and thanking the guest—never deflecting blame onto colleagues.'
      },
      {
        id: 'cq-1-q4',
        type: 'true_false',
        text: 'A sincere apology requires acknowledging the guest’s frustration even when the root cause was outside your personal control.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'Empathetic apologies validate the guest’s experience rather than assigning personal fault.'
      }
    ]
  },
  {
    id: 'cq-seed-2',
    title: 'Leadership Coaching Foundations',
    description: 'Verify core coaching habits, feedback timing, and psychological safety concepts.',
    courseId: 'c-003',
    createdBy: 'Marcus Thorne',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    config: { passingScore: 70 },
    questions: [
      {
        id: 'cq-2-q1',
        type: 'true_false',
        text: 'Effective coaching conversations focus primarily on observable behaviors rather than personal character traits.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'Focusing on specific, observable actions keeps feedback constructive and actionable.'
      },
      {
        id: 'cq-2-q2',
        type: 'single',
        text: 'When is the ideal time to deliver corrective coaching feedback to a team member?',
        options: [
          'In front of guests to reinforce standards',
          'Privately and soon after the observed moment',
          'Only during annual performance reviews',
          'In a group chat message to the whole shift'
        ],
        correctIndex: 1,
        explanation: 'Timely, private feedback preserves dignity while the context is still fresh.'
      },
      {
        id: 'cq-2-q3',
        type: 'true_false',
        text: 'Asking open-ended questions before offering advice helps team members build stronger problem-solving ownership.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'Inquiry-first coaching encourages reflection and lasting habit change.'
      }
    ]
  }
];


