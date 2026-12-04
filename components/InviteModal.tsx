import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, CheckCircle2, Send, ArrowRight } from 'lucide-react';

const MotionDiv = motion.div as any;

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InviteModal: React.FC<InviteModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setStatus('idle');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('sending');
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onClose();
      }, 2000);
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <MotionDiv
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-xl font-bold text-[#192f61]">Grow the Tribe</h2>
                <p className="text-xs text-slate-500">Invite a colleague to join the transformation.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 bg-white text-slate-400 hover:text-slate-600 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors"
               aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-8">
              {status === 'success' ? (
                <div className="flex flex-col items-center justify-center text-center py-4 animate-in fade-in zoom-in duration-300">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-[#192f61] mb-2">Invitation Sent!</h3>
                  <p className="text-slate-500 text-sm">We've sent an onboarding link to <span className="font-semibold text-slate-700">{email}</span>.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="mb-6">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 ml-1">
                      Colleague's Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="colleague@merusaka.com"
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl focus:ring-2 focus:ring-[#192f61] focus:border-transparent block w-full p-4 pl-11 outline-none transition-all"
                        required
                        autoFocus
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'sending' || !email.trim()}
                    className={`
                      w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg
                      ${status === 'sending' ? 'bg-slate-400 cursor-wait' : 'bg-[#192f61] hover:bg-[#122247]'}
                      transition-all
                    `}
                  >
                    {status === 'sending' ? (
                      <span>Sending...</span>
                    ) : (
                      <>
                        <span>Send Invitation</span>
                        <Send size={18} />
                      </>
                    )}
                  </button>
                  
                  <div className="mt-6 text-center">
                    <p className="text-xs text-slate-400">
                        They will receive a unique link to join your team's VisionBound workspace.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </MotionDiv>
        </div>
      )}
    </AnimatePresence>
  );
};

export default InviteModal;