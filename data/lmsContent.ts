
import { Course } from '../types';

export const COURSES: Course[] = [
  {
    id: 'c-001',
    title: 'The L.A.S.T. Framework Masterclass',
    shortDescription: 'Master the art of service recovery and turn angry guests into loyal fans.',
    description: 'Service recovery is one of the most critical skills for front-line teams. In this comprehensive masterclass, you will learn the psychology behind customer complaints and master the industry-standard L.A.S.T. (Listen, Apologize, Solve, Thank) protocol.\n\n### What you will learn:\n- The psychology of why customers leave\n- How to de-escalate emotional situations\n- The 4 pillars of the L.A.S.T. framework\n- Real-world case studies in hospitality\n\n**Who this is for:**\nFront-desk agents, customer support representatives, and hospitality managers looking to elevate their team\'s service recovery skills.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-1.2.1&auto=format&fit=crop&w=1600&q=80',
    level: 'Beginner',
    instructorName: 'Sarah Jenkins',
    instructorAvatar: 'https://i.pravatar.cc/150?u=sarah',
    enrolledCount: 1240,
    rating: 4.8,
    totalDuration: '45 min',
    modules: [
      {
        id: 'm-01',
        title: 'The Mindset of Recovery',
        description: 'Why customers actually leave and how to prevent it.',
        lessons: [
          {
            id: 'l-1-1',
            title: 'Welcome & Introduction',
            type: 'text',
            duration: '2:00',
            textContent: '# Welcome to the L.A.S.T. Masterclass\n\nWe are thrilled to have you here. This course is designed to give you actionable tools for service recovery.\n\n### What you will learn:\n- The psychology of a complaining customer.\n- How to de-escalate tension quickly.\n- The step-by-step L.A.S.T. protocol.\n\nTake notes and let\'s get started!'
          },
          {
            id: 'l-1-2',
            title: 'Why Customers Leave',
            type: 'video',
            duration: '4:30',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' // Placeholder
          },
          {
            id: 'l-1-3',
            title: 'The Two Things Principle',
            type: 'video',
            duration: '6:15',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
            associatedCardId: '01' 
          }
        ]
      },
      {
        id: 'm-02',
        title: 'The Protocol',
        description: 'Step-by-step guide to turning angry guests into loyal fans.',
        lessons: [
          {
            id: 'l-2-1',
            title: 'Listen with Empathy',
            type: 'video',
            duration: '5:45',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
            associatedCardId: '24'
          },
          {
            id: 'l-2-2',
            title: 'Apologize without Excuses',
            type: 'video',
            duration: '4:20',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
            associatedCardId: '20'
          },
          {
            id: 'l-2-2-a',
            title: 'Case Study: The Overbooked Hotel',
            type: 'assignment',
            duration: '15:00',
            assignmentPrompt: '### Scenario\n\nA VIP guest arrives at your front desk, but the system shows their suite was given away due to an overbooking error. They are very upset.\n\n**Task:** Write a 200-word response using the L.A.S.T. framework detailing exactly what you would say and do to recover this service failure.'
          },
          {
            id: 'l-2-2-b',
            title: 'Live Q&A: Service Recovery with Sarah',
            type: 'live',
            duration: '60:00',
            liveMeetingUrl: 'https://zoom.us/j/123456789',
            liveDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16) // Tomorrow
          },
          {
            id: 'l-2-3',
            title: 'Mastery Quiz: L.A.S.T.',
            type: 'quiz',
            duration: '10:00',
            quiz: [
              {
                id: 1,
                text: "What does the 'L' in L.A.S.T. stand for?",
                options: ["Look", "Listen", "Learn", "Lead"],
                correctIndex: 1
              },
              {
                id: 2,
                text: "True or False: An apology should include an explanation of why the failure happened.",
                options: ["True", "False"],
                correctIndex: 1
              },
              {
                id: 3,
                text: "What are the 'Two Things' every customer wants?",
                options: ["Discounts & Speed", "Good Feelings & Solutions", "Quality & Quantity", "Smiles & Handshakes"],
                correctIndex: 1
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
    shortDescription: 'Learn to balance the urgent with the important as a leader.',
    description: 'Great leaders don\'t just put out fires; they prevent them. This course teaches you how to step back, analyze the bigger picture, and steer your team toward long-term success rather than getting bogged down in daily emergencies.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-1.2.1&auto=format&fit=crop&w=1600&q=80',
    level: 'Intermediate',
    instructorName: 'Marcus Thorne',
    instructorAvatar: 'https://i.pravatar.cc/150?u=marcus',
    enrolledCount: 890,
    rating: 4.9,
    totalDuration: '1h 15m',
    modules: [
      {
        id: 'm-03',
        title: 'Introduction to Vision',
        description: 'Defining what the 10,000 foot view actually means.',
        lessons: [
          {
            id: 'l-3-1',
            title: 'What is the 10,000 Foot View?',
            type: 'video',
            duration: '8:00',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
          },
          {
            id: 'l-3-2',
            title: 'Delegation Check-in',
            type: 'quiz',
            duration: '5:00',
            quiz: [
              {
                id: 1,
                text: "Which of the following tasks should you delegate?",
                options: ["Setting team vision", "Routine daily reports", "Hiring key personnel", "Performance reviews"],
                correctIndex: 1
              }
            ]
          }
        ]
      }
    ]
  }
];
