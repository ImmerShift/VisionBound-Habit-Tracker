import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles, Activity, Heart, Users, Zap, Shield, SkipForward } from 'lucide-react';

const MotionDiv = motion.div as any;

interface AssessmentViewProps {
  onComplete: (results: any) => void;
}

// 1. DATA STRUCTURE
const DIAGNOSTIC_QUESTIONS = [
  {
    id: 1,
    category: 'Foundation',
    text: "When walking down the hallway, I acknowledge everyone I pass.",
    type: 'frequency', // Never -> Always
    icon: Users
  },
  {
    id: 2,
    category: 'Interaction',
    text: "I struggle to remember or use customer names.",
    type: 'agreement_reverse', // Agree (Low Score) -> Disagree (High Score)
    icon: Activity
  },
  {
    id: 3,
    category: 'Empathy',
    text: "When a customer is angry, I feel defensive rather than curious.",
    type: 'agreement_reverse', // Agree (Low Score) -> Disagree (High Score)
    icon: Heart
  },
  {
    id: 4,
    category: 'Culture',
    text: "I actively look for ways to help my colleagues, even outside my department.",
    type: 'frequency',
    icon: Shield
  },
  {
    id: 5,
    category: 'Foundation', // Using Foundation as general 'Solution' proxy for now to match card schema
    text: "I feel confident resolving problems without asking a manager.",
    type: 'confidence', // No -> Yes
    icon: Zap
  }
];

const SCALES = {
  frequency: [
    { label: 'Never', value: 1 },
    { label: 'Rarely', value: 2 },
    { label: 'Sometimes', value: 3 },
    { label: 'Often', value: 4 },
    { label: 'Always', value: 5 }
  ],
  agreement_reverse: [
    { label: 'Strongly Agree', value: 1 },
    { label: 'Agree', value: 2 },
    { label: 'Neutral', value: 3 },
    { label: 'Disagree', value: 4 },
    { label: 'Strongly Disagree', value: 5 }
  ],
  confidence: [
    { label: 'Not at all', value: 1 },
    { label: 'Rarely', value: 2 },
    { label: 'Somewhat', value: 3 },
    { label: 'Mostly', value: 4 },
    { label: 'Absolutely', value: 5 }
  ]
};

const AssessmentView: React.FC<AssessmentViewProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0); // 0=Intro, 1-5=Questions, 6=Results
  const [scores, setScores] = useState<Record<string, number>>({
    Foundation: 0,
    Interaction: 0,
    Empathy: 0,
    Culture: 0
  });

  const handleAnswer = (value: number) => {
    // Guard: Prevent interaction if we are already transitioning or past the last question
    if (step > 5) return;

    const currentQuestion = DIAGNOSTIC_QUESTIONS[step - 1];
    
    if (currentQuestion) {
        setScores(prev => ({
            ...prev,
            [currentQuestion.category]: (prev[currentQuestion.category] || 0) + value
        }));
    }

    // Auto-advance
    setTimeout(() => {
      setStep(prev => prev + 1);
    }, 250);
  };

  const handleSkip = () => {
     onComplete({ skipped: true });
  };

  // Helper to calculate question counts per category for averaging
  const getCategoryStats = () => {
    const counts: Record<string, number> = {};
    DIAGNOSTIC_QUESTIONS.forEach(q => {
      counts[q.category] = (counts[q.category] || 0) + 1;
    });

    const entries = Object.entries(scores).map(([cat, score]) => {
      const count = counts[cat] || 1;
      return { 
        cat, 
        avg: (score as number) / count 
      };
    });

    return entries;
  };

  // Logic to find lowest score (Weakest Area)
  const getLowestCategory = () => {
    const entries = getCategoryStats();
    // Sort ascending (Lowest avg first)
    entries.sort((a, b) => a.avg - b.avg);
    return [entries[0].cat, entries[0].avg];
  };

  // Logic to find highest score (Strongest Area)
  const getHighestCategory = () => {
    const entries = getCategoryStats();
    // Sort descending (Highest avg first)
    entries.sort((a, b) => b.avg - a.avg);
    return [entries[0].cat, entries[0].avg];
  };

  // --- RENDERERS ---

  // SCREEN 0: INTRO
  if (step === 0) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center p-8 text-center bg-white/50 backdrop-blur-sm">
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-100"
        >
          <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles size={40} />
          </div>
          <h1 className="text-3xl font-black text-[#192f61] mb-4">Discover Your Service Style</h1>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Answer 5 quick questions to establish your baseline and personalize your card sorting deck.
          </p>
          <div className="space-y-3">
            <button
                onClick={() => setStep(1)}
                className="w-full py-4 bg-[#192f61] text-white rounded-xl font-bold text-lg shadow-lg hover:bg-[#122247] transition-all flex items-center justify-center gap-2 group"
            >
                Start Assessment
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
                onClick={handleSkip}
                className="w-full py-4 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors flex items-center justify-center gap-2"
            >
                <span>Skip Assessment</span>
                <SkipForward size={14} />
            </button>
          </div>
        </MotionDiv>
      </div>
    );
  }

  // SCREEN 6: RESULTS
  if (step >= 6) {
    const [weakestCategory] = getLowestCategory();
    const [strongestCategory] = getHighestCategory();
    
    return (
      <div className="min-h-full flex flex-col items-center justify-center p-8 text-center">
        <MotionDiv
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-100 relative overflow-hidden"
        >
          {/* Confetti BG */}
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full font-bold text-sm mb-6">
              <CheckCircle2 size={16} />
              Analysis Complete
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mb-1">Your Service Profile</h2>
            <div className="text-4xl font-black text-[#192f61] mb-8 capitalize">
              The {strongestCategory} Expert
            </div>

            <div className="bg-orange-50 rounded-2xl p-6 mb-8 text-left border border-orange-100">
              <h3 className="text-xs font-bold text-orange-800 uppercase tracking-widest mb-2">
                Growth Opportunity
              </h3>
              <p className="text-slate-700 font-medium">
                We've identified <strong>{weakestCategory}</strong> as your primary focus area. Your daily habit deck has been prioritized to help you improve here.
              </p>
            </div>

            <button
              onClick={() => onComplete({ focusArea: weakestCategory })}
              className="w-full py-4 bg-[#192f61] text-white rounded-xl font-bold text-lg shadow-lg hover:bg-[#122247] transition-all flex items-center justify-center gap-2"
            >
              Go to My Dashboard
              <ArrowRight size={20} />
            </button>
          </div>
        </MotionDiv>
      </div>
    );
  }

  // SCREENS 1-5: QUESTIONS
  const question = DIAGNOSTIC_QUESTIONS[step - 1];

  // Render Guard
  if (!question) return null;

  const scale = SCALES[question.type as keyof typeof SCALES];
  const progress = ((step - 1) / 5) * 100;

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
            <span>Question {step} of 5</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <MotionDiv 
              className="h-full bg-[#192f61]"
              initial={{ width: `${((step - 2) / 5) * 100}%` }}
              animate={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <MotionDiv
            key={step}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="bg-white p-6 md:p-10 rounded-3xl shadow-lg border border-slate-100 text-center"
          >
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 transform rotate-3">
              <question.icon size={32} />
            </div>
            
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 leading-snug">
              {question.text}
            </h2>

            <div className="flex flex-col gap-3">
              {scale.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleAnswer(option.value)}
                  className="w-full py-4 px-6 rounded-xl border-2 border-slate-100 hover:border-[#192f61] hover:bg-indigo-50 text-slate-600 hover:text-[#192f61] font-bold transition-all text-sm md:text-base flex justify-between items-center group"
                >
                  <span>{option.label}</span>
                  <div className="w-4 h-4 rounded-full border-2 border-slate-300 group-hover:border-[#192f61] group-hover:bg-[#192f61] transition-colors" />
                </button>
              ))}
            </div>
          </MotionDiv>
        </AnimatePresence>
        
        <div className="mt-8 text-center">
            <button onClick={handleSkip} className="text-slate-400 text-sm font-bold hover:text-slate-600 flex items-center justify-center gap-1 mx-auto">
                <SkipForward size={14} />
                Skip Assessment
            </button>
        </div>
      </div>
    </div>
  );
};

export default AssessmentView;