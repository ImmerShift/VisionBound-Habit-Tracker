
import { CardData } from '../types';

export const LEADERSHIP_CARDS: CardData[] = [
  // PILLAR 1: SEE THE FUTURE
  {
    id: 'L-01',
    category: 'See the Future',
    title: 'The 10,000 Foot View',
    quote: "Vision is the art of seeing what is invisible to others.",
    description: "Lift your head from the daily grind. Great leaders balance the urgent with the important.",
    prompt: "Spend 15 minutes today planning where the team needs to be in 6 months. Write it down.",
    color: 'bg-indigo-900',
    author: 'Jonathan Swift'
  },
  {
    id: 'L-02',
    category: 'See the Future',
    title: 'Connect the Why',
    quote: "People don't buy what you do; they buy why you do it.",
    description: "Compliance is doing what you're told; Commitment is doing what you believe.",
    prompt: "In your next conversation, explain WHY a task matters before explaining HOW to do it.",
    color: 'bg-indigo-900',
    author: 'Simon Sinek'
  },
  {
    id: 'L-03',
    category: 'See the Future',
    title: 'Anticipate the Turn',
    quote: "The best way to predict the future is to create it.",
    description: "Leaders see problems before they hit. Don't just react to fires; prevent them.",
    prompt: "Identify one bottleneck that will hit your team next week and solve it today.",
    color: 'bg-indigo-900',
    author: 'Peter Drucker'
  },

  // PILLAR 2: ENGAGE THE TEAM
  {
    id: 'L-04',
    category: 'Engage the Team',
    title: 'The Emotional Bank Account',
    quote: "Trust is the lubrication that makes it possible for organizations to work.",
    description: "You cannot withdraw if you haven't deposited. Relationships are built on consistent positive interactions.",
    prompt: "Make a specific, sincere deposit (praise/gratitude) to a team member you have struggled with recently.",
    color: 'bg-sky-600',
    author: 'Warren Bennis'
  },
  {
    id: 'L-05',
    category: 'Engage the Team',
    title: 'Listen to Understand',
    quote: "Most people do not listen with the intent to understand; they listen with the intent to reply.",
    description: "True engagement requires shutting down your internal monologue and truly hearing your people.",
    prompt: "Ask a team member 'How can I support you better?' and listen for 2 minutes without interrupting.",
    color: 'bg-sky-600',
    author: 'Stephen Covey'
  },
  {
    id: 'L-06',
    category: 'Engage the Team',
    title: 'Empowerment Transfer',
    quote: "The best executive is the one who has sense enough to pick good men to do what he wants done.",
    description: "Stop solving their problems. When you solve everything, you teach them to be dependent.",
    prompt: "When an employee brings you a problem today, ask 'What do you think we should do?' before answering.",
    color: 'bg-sky-600',
    author: 'Theodore Roosevelt'
  },

  // PILLAR 3: REINVENT CONTINUOUSLY
  {
    id: 'L-07',
    category: 'Reinvent Continuously',
    title: 'Kill a Stupid Rule',
    quote: "Complexity is the enemy of execution.",
    description: "Processes accumulate like dust. If a rule no longer serves the customer or the team, it must go.",
    prompt: "Ask your team: 'What is one policy that slows you down?' If it's useless, kill it.",
    color: 'bg-emerald-600',
    author: 'Tony Robbins'
  },
  {
    id: 'L-08',
    category: 'Reinvent Continuously',
    title: 'Fail Forward',
    quote: "I have not failed. I've just found 10,000 ways that won't work.",
    description: "Mistakes are tuition for success. A fear of failure ensures a lack of innovation.",
    prompt: "Publicly share a mistake you made recently to show the team it is safe to take risks.",
    color: 'bg-emerald-600',
    author: 'Thomas Edison'
  },
  {
    id: 'L-09',
    category: 'Reinvent Continuously',
    title: 'The Innovation Hour',
    quote: "Innovation distinguishes between a leader and a follower.",
    description: "We are often too busy mopping the floor to turn off the faucet. Make time to think.",
    prompt: "Schedule 1 hour with no meetings to think purely about 'Better Ways to Work'.",
    color: 'bg-emerald-600',
    author: 'Steve Jobs'
  },

  // PILLAR 4: VALUE RESULTS & RELATIONSHIPS
  {
    id: 'L-10',
    category: 'Value Results & Relationships',
    title: 'The High-High Leader',
    quote: "Leadership is solving problems.",
    description: "Demand high results AND treat people with high dignity. It is not an 'either/or' choice.",
    prompt: "Deliver honest feedback to someone today, but wrap it in absolute respect for them as a person.",
    color: 'bg-amber-600',
    author: 'Colin Powell'
  },
  {
    id: 'L-11',
    category: 'Value Results & Relationships',
    title: 'Celebrate the Wins',
    quote: "Celebrate what you want to see more of.",
    description: "What gets rewarded gets repeated. Don't let good work go unnoticed in the rush of business.",
    prompt: "Start your next meeting by celebrating a specific 'Service Win' from the team.",
    color: 'bg-amber-600',
    author: 'Tom Peters'
  },
  {
    id: 'L-12',
    category: 'Value Results & Relationships',
    title: 'The Accountability Ladder',
    quote: "Accountability is the glue that ties commitment to the result.",
    description: "Hold people accountable to their potential, not just the minimum standard.",
    prompt: "Review your team. Is anyone 'coasting'? Have the hard conversation today.",
    color: 'bg-amber-600',
    author: 'Bob Proctor'
  },

  // PILLAR 5: EMBODY THE VALUES
  {
    id: 'L-13',
    category: 'Embody the Values',
    title: 'The Shadow of the Leader',
    quote: "Example is not the main thing in influencing others. It is the only thing.",
    description: "The team becomes what you are. Your mood, habits, and work ethic set the ceiling for the team.",
    prompt: "Identify one bad habit you have (e.g., lateness, negativity) and apologize to the team for it.",
    color: 'bg-rose-700',
    author: 'Albert Schweitzer'
  },
  {
    id: 'L-14',
    category: 'Embody the Values',
    title: 'Integrity Check',
    quote: "Real integrity is doing the right thing, knowing that nobody's going to know whether you did it or not.",
    description: "Do what you say you will do. Trust is fragile and built on keeping promises.",
    prompt: "Review your promises. Is there anything you promised the team that you haven't delivered? Fix it.",
    color: 'bg-rose-700',
    author: 'Oprah Winfrey'
  },
  {
    id: 'L-15',
    category: 'Embody the Values',
    title: 'Teach to Learn',
    quote: "Before you are a leader, success is all about growing yourself. When you become a leader, success is all about growing others.",
    description: "Leaders are teachers. If you aren't growing your replacement, you aren't leading.",
    prompt: "Teach a leadership principle to your #2 today. Mentor them.",
    color: 'bg-rose-700',
    author: 'Jack Welch'
  }
];
