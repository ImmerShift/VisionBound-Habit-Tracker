
import { Course } from '../types';

export const COURSES: Course[] = [
  {
    id: 'c-001',
    title: 'The L.A.S.T. Framework Masterclass',
    description: 'Master the art of service recovery using the industry-standard Listen, Apologize, Solve, and Thank protocol.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-1.2.1&auto=format&fit=crop&w=1600&q=80',
    level: 'Beginner',
    totalDuration: '45 min',
    modules: [
      {
        id: 'm-01',
        title: 'The Mindset of Recovery',
        description: 'Why customers actually leave and how to prevent it.',
        lessons: [
          {
            id: 'l-1-1',
            title: 'Why Customers Leave',
            type: 'video',
            duration: '4:30',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' // Placeholder
          },
          {
            id: 'l-1-2',
            title: 'The Two Things Principle',
            type: 'video',
            duration: '6:15',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
            // Links to Card #01 (Smile/Greet/Foundation) as a proxy for 'Good Feelings'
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
            // Links to Card #24 (Listen Carefully)
            associatedCardId: '24'
          },
          {
            id: 'l-2-2',
            title: 'Apologize without Excuses',
            type: 'video',
            duration: '4:20',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
            // Links to Card #20 (LAST Framework)
            associatedCardId: '20'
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
  }
];
