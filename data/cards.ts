
import { 
  Smile, Clock, DoorOpen, Tag, Users, Lightbulb, Ear, Heart, 
  User, Star, Trash2, Shield, Handshake, ThumbsUp, Search, 
  ArrowRight, BookOpen, AlertTriangle, RotateCcw, Eye, Gift, 
  Mic, HelpCircle, Flag, Sun, UserCheck, HeartHandshake, 
  Sparkles, Footprints, MessageCircle, Activity
} from 'lucide-react';
import type { CardData } from '../types';

// Icon names a CSV import may use: the ones this deck already uses. Anything else gets Activity.
// (Importing all of lucide-react for this added ~0.8 MB to the app.)
const CARD_ICONS = {
  Smile, Clock, DoorOpen, Tag, Users, Lightbulb, Ear, Heart,
  User, Star, Trash2, Shield, Handshake, ThumbsUp, Search,
  ArrowRight, BookOpen, AlertTriangle, RotateCcw, Eye, Gift,
  Mic, HelpCircle, Flag, Sun, UserCheck, HeartHandshake,
  Sparkles, Footprints, MessageCircle, Activity
};
export const cardIcon = (name?: string) =>
  name && Object.hasOwn(CARD_ICONS, name) ? CARD_ICONS[name as keyof typeof CARD_ICONS] : Activity;

// Color Mapping (Old Version)
const COL_FOUNDATION = 'bg-slate-900'; // Navy
const COL_INTERACTION = 'bg-[#6b5b95]'; // Purple
const COL_EMPATHY = 'bg-[#009688]';     // Teal
const COL_CULTURE = 'bg-[#e77e4d]';     // Orange

export const UNIVERSAL_CARDS: CardData[] = [
  // --- FOUNDATION (01-08) ---
  {
    id: '01',
    category: 'Foundation',
    title: 'Smile and greet every customer you encounter anywhere!',
    prompt: 'Make eye contact and smile at everyone you pass today.',
    quote: "The goal as a company is to have customer service that is not just the best, but legendary.",
    author: "Sam Walton",
    color: COL_FOUNDATION,
    icon: Smile,
    description: "The 10/5 Rule applies everywhere.",
    status: 'active'
  },
  {
    id: '02',
    category: 'Foundation',
    title: 'Greet every customer within ten seconds of their entering.',
    prompt: 'Acknowledge new arrivals immediately, even if you are busy.',
    quote: "Every customer you keep is one less that you need to find.",
    author: "Nigel Sanders",
    color: COL_FOUNDATION,
    icon: Clock,
    description: "Immediate acknowledgement reduces anxiety.",
    status: 'pool'
  },
  {
    id: '03',
    category: 'Foundation',
    title: 'Walk a customer to the door as they are leaving.',
    prompt: "Don't just wave; escort them to the exit with a warm farewell.",
    quote: "If you do build a great experience, customers tell each other about that. Word of mouth is very powerful.",
    author: "Jeff Bezos, CEO Amazon",
    color: COL_FOUNDATION,
    icon: DoorOpen,
    description: "Escort, do not point.",
    status: 'pool'
  },
  {
    id: '04',
    category: 'Foundation',
    title: "Use the person's name twice in each transaction or visit.",
    prompt: "Listen for their name (or see their card) and use it naturally.",
    quote: "People will forget what you said... but people will never forget how you made them feel.",
    author: "Maya Angelou",
    color: COL_FOUNDATION,
    icon: Tag,
    description: "Personalize the interaction.",
    status: 'active'
  },
  {
    id: '05',
    category: 'Foundation',
    title: 'Notice repeat customers and use their names without having to ask them.',
    prompt: 'Surprise a regular by welcoming them back by name.',
    quote: "It helps a ton when you learn people's names and don't butcher them when trying to pronounce them.",
    author: "Jerry Yang",
    color: COL_FOUNDATION,
    icon: Users,
    description: "Welcome them back specifically.",
    status: 'pool'
  },
  {
    id: '06',
    category: 'Foundation',
    title: 'Come up with one idea today on how to improve something.',
    prompt: 'Identify one small process or area you can simplify today.',
    quote: "Almost all quality improvement comes via simplification of design, manufacturing, layout, processes, and procedures.",
    author: "Tom Peters",
    color: COL_FOUNDATION,
    icon: Lightbulb,
    description: "Innovation starts small.",
    status: 'pool'
  },
  {
    id: '07',
    category: 'Foundation',
    title: 'Stop, Look and Listen when a customer approaches you.',
    prompt: 'Stop what you are doing immediately and give undivided attention.',
    quote: "Being on par in terms of price and quality only gets you into the game. Service wins the game.",
    author: "Tony Allesandra",
    color: COL_FOUNDATION,
    icon: Ear,
    description: "Undivided attention is rare.",
    status: 'pool'
  },
  {
    id: '08',
    category: 'Foundation',
    title: 'Stop, Look and Listen to your co-workers today!',
    prompt: 'Treat a colleague with the same urgency and respect as a customer.',
    quote: "If you're not serving the customer, your job is to be serving someone who is.",
    author: "Jan Carlzon, ex-CEO SAP Group",
    color: COL_FOUNDATION,
    icon: Users,
    description: "Internal service drives external service.",
    status: 'pool'
  },

  // --- INTERACTION (09-16) ---
  {
    id: '09',
    category: 'Interaction',
    title: 'Treat children kindly: go out of your way to notice them and ask questions about them.',
    prompt: 'Interact playfully or ask a friendly question to a child today.',
    quote: "The first duty to children is to make them happy. If you have not made them so, you have wronged them. No other good they may get can make up for that.",
    author: "Charles Buxton",
    color: COL_INTERACTION,
    icon: Heart,
    description: "Win the child, win the parent.",
    status: 'pool'
  },
  {
    id: '10',
    category: 'Interaction',
    title: 'Give more compliments today; to customers, co-workers, everyone!',
    prompt: 'Find one genuine thing to praise in 3 different people today.',
    quote: "A good compliment lasts me two weeks!",
    author: "Mark Twain",
    color: COL_INTERACTION,
    icon: MessageCircle,
    description: "Positivity is contagious.",
    status: 'active'
  },
  {
    id: '11',
    category: 'Interaction',
    title: 'Be especially nice to retirees and elderly today: show them manners are not a lost art!',
    prompt: 'Show extra patience and respect; prove manners are not dead.',
    quote: "Revolve your world around the customer and more customers will revolve around you.",
    author: "Heather Williams",
    color: COL_INTERACTION,
    icon: User,
    description: "Respect your elders.",
    status: 'pool'
  },
  {
    id: '12',
    category: 'Interaction',
    title: 'Go out of your way in a special manner for at least one customer today.',
    prompt: 'Do one thing that is not strictly in your job description.',
    quote: "Only a life lived in the service to others is worth living.",
    author: "Albert Einstein",
    color: COL_INTERACTION,
    icon: Star,
    description: "Create a magical moment.",
    status: 'pool'
  },
  {
    id: '13',
    category: 'Interaction',
    title: 'Pick up trash or clean up or improve an outside area today.',
    prompt: 'If you see litter, pick it up. Take ownership of the environment.',
    quote: "From the customer’s point of view, if they can see it, walk on it, hold it, hear it, step in it, smell it, carry it, step over it, touch it, use it, even taste it, if they can feel it or sense it, it’s customer service.",
    author: "SuperAmerica",
    color: COL_INTERACTION,
    icon: Trash2,
    description: "Everything speaks.",
    status: 'pool'
  },
  {
    id: '14',
    category: 'Interaction',
    title: 'Say nothing negative about a co-worker or customer all day.',
    prompt: 'Refuse to participate in any gossip or complaining today.',
    quote: "Kind words can be short and easy to speak, but their echoes are truly endless.",
    author: "Mother Teresa",
    color: COL_INTERACTION,
    icon: Shield,
    description: "Protect the culture.",
    status: 'pool'
  },
  {
    id: '15',
    category: 'Interaction',
    title: 'Be extra helpful and nice to fellow employees every day this week.',
    prompt: "Ask a teammate: 'Is there anything I can help you with right now?'",
    quote: "Whether you are big or small, you cannot give good customer service if your employees don’t feel good about coming to work.",
    author: "Martin Oliver, MD Kwik-Fit Financial Services",
    color: COL_INTERACTION,
    icon: Handshake,
    description: "Service starts at home.",
    status: 'pool'
  },
  {
    id: '16',
    category: 'Interaction',
    title: "Find a way to say 'Yes' to something, even if you don't have what they want.",
    prompt: "Instead of 'No,' offer an alternative solution or option.",
    quote: "The purpose of a business is to create a customer who creates customers.",
    author: "Shiv Singh",
    color: COL_INTERACTION,
    icon: ThumbsUp,
    description: "Be a gateway, not a gatekeeper.",
    status: 'pool'
  },

  // --- EMPATHY (17-24) ---
  {
    id: '17',
    category: 'Empathy',
    title: 'Visit stores and websites to know competitor products and prices.',
    prompt: 'Spend 5 minutes researching a competitor to know your advantage.',
    quote: "If you work just for money, you’ll never make it, but if you love what you’re doing and you always put the customer first, success will be yours.",
    author: "Ray Kroc, Founder of McDonalds",
    color: COL_EMPATHY,
    icon: Search,
    description: "Know your market.",
    status: 'pool'
  },
  {
    id: '18',
    category: 'Empathy',
    title: 'Walk the customer to where the item is located, even if small.',
    prompt: 'Never point a finger. Lead them physically to their destination.',
    quote: "The single most important thing to remember about any enterprise is that there are no results inside its walls. The result of a business is a satisfied customer.",
    author: "Peter Drucker",
    color: COL_EMPATHY,
    icon: ArrowRight,
    description: "Guide them.",
    status: 'pool'
  },
  {
    id: '19',
    category: 'Empathy',
    title: 'Learn detailed information about two of your main products or services this week.',
    prompt: 'Memorize 3 specific details about a core product today.',
    quote: "The best way to find yourself is to lose yourself in the service of others.",
    author: "Mahatma Gandhi",
    color: COL_EMPATHY,
    icon: BookOpen,
    description: "Knowledge is confidence.",
    status: 'pool'
  },
  {
    id: '20',
    category: 'Empathy',
    title: 'LAST when working with difficult folks: Listen, Apologize, Solve and Thank.',
    prompt: 'Practice the L.A.S.T. framework on your next difficult interaction.',
    quote: "Your most unhappy customers are your greatest source of learning.",
    author: "Bill Gates",
    color: COL_EMPATHY,
    icon: AlertTriangle,
    description: "The recovery framework.",
    status: 'active'
  },
  {
    id: '21',
    category: 'Empathy',
    title: 'Thank customers for the opportunity to serve them and invite them to return.',
    prompt: "End every transaction with a specific 'Please come see us again'.",
    quote: "We see our customers as invited guests to a party, and we are the hosts. It’s our job every day to make every important aspect of the customer experience a little bit better.",
    author: "Jeff Bezos, CEO Amazon",
    color: COL_EMPATHY,
    icon: RotateCcw,
    description: "The fond farewell.",
    status: 'pool'
  },
  {
    id: '22',
    category: 'Empathy',
    title: 'Make a new friend with a co-worker today or get to know someone better.',
    prompt: 'Ask a colleague about their weekend or family today.',
    quote: "Every great business is built on friendship.",
    author: "JC Penney",
    color: COL_EMPATHY,
    icon: UserCheck,
    description: "Build the bond.",
    status: 'pool'
  },
  {
    id: '23',
    category: 'Empathy',
    title: "Every day this week walk through your operation and try to experience it as a “virtual customer,” stopping to ask yourself, “Are my problems being solved here and am I feeling great?”",
    prompt: 'Walk the floor with fresh eyes. Is it clean? Is it welcoming?',
    quote: "Customer service is just a day-in, day-out, ongoing, never ending, unremitting, persevering, compassionate type of activity.",
    author: "Leon Gorman, CEO L.L.Bean",
    color: COL_EMPATHY,
    icon: Eye,
    description: "Perspective taking.",
    status: 'pool'
  },
  {
    id: '24',
    category: 'Empathy',
    title: 'Listen carefully and deeply to what the customer is saying about his or her needs.',
    prompt: 'Listen to understand, not just to reply. Pause before speaking.',
    quote: "Profit in business comes from repeat customers; customers that boast about your product and service, and that bring friends with them.",
    author: "W. Edwards Deming",
    color: COL_EMPATHY,
    icon: Ear,
    description: "Deep listening.",
    status: 'pool'
  },

  // --- CULTURE (25-33) ---
  {
    id: '25',
    category: 'Culture',
    title: "Notice each person's eye color and turn your heart to them.",
    prompt: 'Make genuine eye contact long enough to notice the color.',
    quote: "Customer satisfaction is worthless. Customer loyalty is priceless.",
    author: "Jeffrey Gitomer",
    color: COL_CULTURE,
    icon: Eye,
    description: "Soul-to-soul connection.",
    status: 'pool'
  },
  {
    id: '26',
    category: 'Culture',
    title: "Today, treat each and every complaint as a “gift.” Thank the person for bringing the problem to your attention and do all you can to positively solve it!",
    prompt: 'Thank the next person who complains for giving you a chance to fix it.',
    quote: "Customers don’t expect you to be perfect. They do expect you to fix things when they go wrong.",
    author: "Donald Porter, V.P. British Airways",
    color: COL_CULTURE,
    icon: Gift,
    description: "Complaints are data.",
    status: 'pool'
  },
  {
    id: '27',
    category: 'Culture',
    title: 'In every interaction today, strive to be interested, not interesting!',
    prompt: 'Ask questions about the customer rather than talking about yourself.',
    quote: "I slept and I dreamed that life is all joy. I woke and I saw that life is all service. I served and I saw that service is joy.",
    author: "Kahlil Gibran",
    color: COL_CULTURE,
    icon: Mic,
    description: "Flip the focus.",
    status: 'pool'
  },
  {
    id: '28',
    category: 'Culture',
    title: "Ask three customers today, “What can we do differently?”",
    prompt: "Gather feedback. Ask: 'How could we make your experience better?'",
    quote: "You’ll never have a product or price advantage again. They can be easily duplicated, but a strong customer service culture can’t be copied.",
    author: "Jerry Fritz",
    color: COL_CULTURE,
    icon: HelpCircle,
    description: "Seek feedback.",
    status: 'pool'
  },
  {
    id: '29',
    category: 'Culture',
    title: 'Memorize your company or team mission statement … and really think about it.',
    prompt: 'Recite your mission statement. Does your work today reflect it?',
    quote: "Companies need more than ever to have a clear understanding of their purpose in order to make work meaningful and thereby attract, retain and motivate outstanding people.",
    author: "Jim Collins in Good to Great",
    color: COL_CULTURE,
    icon: Flag,
    description: "Live the mission.",
    status: 'pool'
  },
  {
    id: '30',
    category: 'Culture',
    title: 'PPA all Day! (Project a Positive Attitude) in all your interactions with everyone around you.',
    prompt: 'Force a smile into your voice and body language right now.',
    quote: "Your attitude decides your altitude!",
    author: "Unknown",
    color: COL_CULTURE,
    icon: Sun,
    description: "Attitude is a choice.",
    status: 'active'
  },
  {
    id: '31',
    category: 'Culture',
    title: 'Dress extra sharp every day this week. Looking your best reflects in the way you feel and act, too!',
    prompt: 'Do a mirror check: Is your appearance crisp and professional?',
    quote: "Clothes and manners do not make the man; but when he is made, they greatly improve his appearance.",
    author: "Arthur Ashe",
    color: COL_CULTURE,
    icon: UserCheck,
    description: "Look the part.",
    status: 'pool'
  },
  {
    id: '32',
    category: 'Culture',
    title: "Validate feelings today. When someone has a strong emotion, don’t try to “fix” it … just validate and empathize.",
    prompt: "Use the phrase: 'I can see why you would feel that way.'",
    quote: "I don’t know what your destiny will be, but one thing I know: the only ones among you who will be really happy are those who have sought and found how to serve.",
    author: "Albert Schweitzer",
    color: COL_CULTURE,
    icon: HeartHandshake,
    description: "Validate first.",
    status: 'pool'
  },
  {
    id: '33',
    category: 'Culture',
    title: 'Be N.I.C.E today: Notice something special about someone. Be Interested in it. Care enough to Express it. You will feel great and so will they!',
    prompt: 'Practice N.I.C.E.: Notice them, be Interested, Care, and Express it.',
    quote: "Spread love everywhere you go. Let no one ever come to you without leaving happier.",
    author: "Mother Teresa",
    color: COL_CULTURE,
    icon: Heart,
    description: "The N.I.C.E. framework.",
    status: 'pool'
  }
];

// Next card id: one past the highest number in use, so it never repeats an existing card's id
// (counting the cards would: delete 05 from 33 cards and the next card gets "33" again).
export const nextCardId = (cards: CardData[]): string =>
  String(Math.max(0, ...cards.map(c => parseInt(String(c.id), 10) || 0)) + 1);
