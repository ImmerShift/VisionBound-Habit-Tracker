import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, Star, AlertTriangle, Users, ArrowLeft, LifeBuoy, Quote, Trophy, Sparkles, MessageSquare, Copy, Lightbulb, ArrowRight, Check, CheckCircle2 } from 'lucide-react';
import { CARDS } from '../constants';
import { CardData } from '../types';
import { getAIAdvice, AIAdviceResponse } from '../services/gemini';

import { useDialog } from '../helpers/useDialog';

const MotionDiv = motion.div as any;

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyPrinciple?: (card: CardData, situation: string, script: string) => void;
}

const QUICK_SCENARIOS = [
  { label: 'Angry Guest', text: 'A guest is very angry about a service failure and is raising their voice.', icon: Zap, color: 'text-rose-600 bg-rose-50' },
  { label: 'VIP Arrival', text: 'A VIP guest has just arrived and we need to make a great first impression.', icon: Star, color: 'text-yellow-800 bg-yellow-50' },
  { label: 'Service Fail', text: 'We made a mistake with an order/service and need to recover immediately.', icon: AlertTriangle, color: 'text-orange-700 bg-orange-50' },
  { label: 'Team Conflict', text: 'There is tension between two team members regarding responsibilities.', icon: Users, color: 'text-slate-600 bg-slate-50' },
];

const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, onClose, onApplyPrinciple }) => {
  // State
  const [situation, setSituation] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIAdviceResponse | null>(null);
  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);
  const dialogRef = useDialog(isOpen, () => handleClose());
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!situation.trim()) return;
    
    setLoading(true);
    setResult(null);
    
    try {
      const advice = await getAIAdvice(situation, CARDS);
      setResult(advice);
    } catch (err) {
      console.error(err);
      // Service handles fallback, but safety net here
    } finally {
      setLoading(false);
    }
  };

  const handleScenarioClick = (text: string) => {
    setSituation(text);
  };

  const handleCopyScript = () => {
    if (result?.script) {
      navigator.clipboard.writeText(result.script);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenCard = () => {
    if (result?.recommendedCardId) {
      const card = CARDS.find(c => c.id === result.recommendedCardId);
      if (card) setSelectedCard(card);
    }
  };

  const handleBackToResult = () => {
    setSelectedCard(null);
  };

  const handleApplyNow = () => {
    if (onApplyPrinciple && recommendedCardDetails && result) {
      onApplyPrinciple(recommendedCardDetails, situation, result.script);
      // Reset and close
      setSituation('');
      setResult(null);
      onClose();
    }
  };

  const handleClose = () => {
      setSituation('');
      setResult(null);
      setSelectedCard(null);
      onClose();
  };

  // Helper to find recommended card details without opening full view
  const recommendedCardDetails = result ? CARDS.find(c => c.id === result.recommendedCardId) : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4">
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#192f61]/60 backdrop-blur-sm"
          />

          <MotionDiv
            ref={dialogRef}
            role="dialog" aria-modal="true" tabIndex={-1}
            aria-label="Quick Assist"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="focus:outline-none relative w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
          >
             {/* Header */}
             <div className="p-6 pb-4 border-b border-slate-100 bg-slate-50/80 backdrop-blur-md flex justify-between items-center z-20 sticky top-0">
                {selectedCard ? (
                    <button 
                        onClick={handleBackToResult}
                        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors"
                    >
                        <div className="p-2 bg-white border border-slate-200 rounded-full">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="text-sm font-bold">Back to Advice</span>
                    </button>
                ) : (
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-100 p-2 rounded-xl">
                            <Sparkles size={24} className="text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-[#192f61] leading-tight">VisionAI Consultant</h2>
                            <p className="text-xs text-slate-500 font-medium">Real-time Situation Analysis</p>
                        </div>
                    </div>
                )}
                
                <button 
                    type="button"
                    onClick={handleClose}
                    aria-label="Close"
                    className="p-2 bg-white text-slate-500 hover:text-slate-600 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                    <X size={20} />
                </button>
             </div>

             {/* Content Area */}
             <div className="p-0 bg-slate-50/30 flex-1 overflow-y-auto">
                <AnimatePresence mode="wait">
                    
                    {/* STATE 1: FULL CARD VIEW */}
                    {selectedCard ? (
                        <MotionDiv
                            key="card"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="p-6 flex justify-center"
                        >
                            <div className={`relative w-full aspect-[1/1.5] ${selectedCard.color} rounded-3xl shadow-xl overflow-hidden p-6 text-white`}>
                                <div className="absolute inset-0 bg-noise pointer-events-none mix-blend-overlay" />
                                <div className="relative z-10 h-full flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm tracking-wider uppercase">
                                            {selectedCard.category}
                                        </span>
                                        <span className="text-white/60 font-mono font-bold text-lg">
                                            {selectedCard.number}
                                        </span>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold leading-tight drop-shadow-md mb-6">
                                            {selectedCard.title}
                                        </h2>
                                        <div className="bg-black/20 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                                            <div className="flex gap-3">
                                                <Quote size={20} className="text-white/60 flex-shrink-0" />
                                                <div>
                                                    <p className="text-sm italic font-serif leading-relaxed text-white/90">
                                                        "{selectedCard.quote}"
                                                    </p>
                                                    <p className="text-[10px] font-bold tracking-widest mt-2 text-white/60 uppercase">
                                                        — {selectedCard.author}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-white/80">
                                        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                                            <Trophy size={14} />
                                        </div>
                                        <span className="text-xs font-medium">Apply this principle now.</span>
                                    </div>
                                </div>
                            </div>
                        </MotionDiv>
                    
                    /* STATE 2: LOADING */
                    ) : loading ? (
                        <MotionDiv
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="h-full flex flex-col items-center justify-center p-8 text-center min-h-[300px]"
                        >
                            <div className="relative mb-6">
                                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center animate-pulse">
                                    <LifeBuoy size={32} className="text-indigo-600 animate-spin-slow" />
                                </div>
                                <div className="absolute -right-2 -top-2 w-6 h-6 bg-yellow-400 rounded-full animate-bounce" />
                            </div>
                            <h3 className="text-lg font-bold text-[#192f61] mb-2">Analyzing Situation</h3>
                            <p className="text-sm text-slate-500">
                                Consulting the L.A.S.T. framework and VisionBound philosophy...
                            </p>
                        </MotionDiv>

                    /* STATE 3: RESULT VIEW */
                    ) : result ? (
                        <MotionDiv
                            key="result"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="p-6 space-y-6"
                        >
                            {/* Industry Badge */}
                            <div className="flex justify-center">
                                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold uppercase tracking-wider border border-indigo-100">
                                    Detected Context: {result.industry}
                                </span>
                            </div>

                            {/* Script Box */}
                            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 relative group">
                                <div className="flex items-center gap-2 mb-3 text-[#192f61]">
                                    <MessageSquare size={16} />
                                    <span className="text-xs font-bold uppercase tracking-wider">Say This</span>
                                </div>
                                <p className="text-slate-800 text-lg font-medium leading-relaxed font-serif italic">
                                    "{result.script}"
                                </p>
                                <button 
                                    type="button"
                                    onClick={handleCopyScript}
                                    aria-label={copied ? 'Script copied' : 'Copy script'}
                                    className="absolute top-4 right-4 p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                >
                                    {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                                </button>
                            </div>

                            {/* Coach Tip */}
                            <div className="flex gap-4 items-start p-4 bg-yellow-50 rounded-xl border border-yellow-100">
                                <div className="bg-yellow-100 p-2 rounded-full shrink-0">
                                    <Lightbulb size={20} className="text-yellow-600" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-yellow-800 mb-1">Coach's Whisper</h4>
                                    <p className="text-xs text-yellow-900/80 leading-relaxed">
                                        {result.coachTip}
                                    </p>
                                </div>
                            </div>

                            {/* Recommended Card Preview */}
                            {recommendedCardDetails && (
                                <div className="border-t border-slate-100 pt-6">
                                    <p className="text-center text-xs text-slate-400 font-bold uppercase tracking-wider mb-4">
                                        Recommended Principle
                                    </p>
                                    <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={handleOpenCard}>
                                        <div className={`w-12 h-16 rounded-lg ${recommendedCardDetails.color} shrink-0 flex flex-col items-center justify-center text-white relative overflow-hidden`}>
                                            <div className="absolute inset-0 bg-noise opacity-20 mix-blend-overlay pointer-events-none" />
                                            <span className="text-[10px] font-bold opacity-80">{recommendedCardDetails.category.substring(0, 3).toUpperCase()}</span>
                                            <span className="text-sm font-black font-mono">{recommendedCardDetails.number}</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                                                Card {recommendedCardDetails.number} • {recommendedCardDetails.category}
                                            </div>
                                            <h4 className="font-bold text-slate-800 text-sm line-clamp-2">
                                                <button type="button" onClick={handleOpenCard} className="text-left hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded">
                                                    {recommendedCardDetails.title}
                                                </button>
                                            </h4>
                                        </div>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleApplyNow(); }}
                                            className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-200 text-xs font-bold uppercase tracking-wide shrink-0"
                                        >
                                            <span className="hidden sm:inline">Apply This Principle Now</span>
                                            <span className="sm:hidden">Apply</span>
                                            <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}

                            <button 
                                onClick={() => setResult(null)} 
                                className="w-full py-3 text-slate-400 font-bold text-xs hover:text-slate-600"
                            >
                                Analyze Another Situation
                            </button>
                        </MotionDiv>

                    /* STATE 4: INPUT VIEW (DEFAULT) */
                    ) : (
                        <MotionDiv
                            key="input"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="p-6"
                        >
                            {/* Input Area */}
                            <div className="mb-6">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 ml-1">
                                    Describe the Situation
                                </label>
                                <textarea 
                                    value={situation}
                                    onChange={(e) => setSituation(e.target.value)}
                                    placeholder="e.g. A guest is upset because their room isn't ready..."
                                    className="w-full h-32 p-4 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#192f61] focus:border-transparent resize-none placeholder:text-slate-400"
                                    autoFocus
                                />
                            </div>

                            {/* Quick Scenarios */}
                            <div className="mb-8">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-3 ml-1">
                                    Quick Scenarios
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {QUICK_SCENARIOS.map((opt) => (
                                        <button
                                            key={opt.label}
                                            onClick={() => handleScenarioClick(opt.text)}
                                            className={`
                                                p-3 rounded-xl border border-transparent hover:border-slate-200 hover:shadow-sm transition-all text-left
                                                ${opt.color} bg-opacity-50 hover:bg-white
                                            `}
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                <opt.icon size={14} />
                                                <span className="font-bold text-xs">{opt.label}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={handleAnalyze}
                                disabled={!situation.trim()}
                                className={`
                                    w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg
                                    ${situation.trim() ? 'bg-[#192f61] hover:bg-[#122247]' : 'bg-slate-300 cursor-not-allowed'}
                                    transition-all
                                `}
                            >
                                <Sparkles size={18} />
                                <span>Get VisionAI Advice</span>
                            </button>
                        </MotionDiv>
                    )}
                </AnimatePresence>
             </div>
          </MotionDiv>
        </div>
      )}
    </AnimatePresence>
  );
};

export default EmergencyModal;