
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, ChevronRight, User, CheckCircle } from 'lucide-react';
import { CoachingSlot } from '../types';

const MotionDiv = motion.div as any;

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  slots: CoachingSlot[];
  onBookSlot: (slotId: string) => void;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, slots, onBookSlot }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [confirmingSlot, setConfirmingSlot] = useState<CoachingSlot | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Generate next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      iso: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
      full: d
    };
  });

  const availableSlots = slots.filter(s => s.date === selectedDate && s.status === 'open');

  const handleBook = () => {
    if (confirmingSlot) {
      onBookSlot(confirmingSlot.id);
      setIsSuccess(true);
      setTimeout(() => {
          setIsSuccess(false);
          setConfirmingSlot(null);
          onClose();
      }, 2000);
    }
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
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h2 className="text-xl font-bold text-[#192f61]">Book Expert Session</h2>
                <p className="text-xs text-slate-500">1-on-1 Strategy with Kevin Miller</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors" aria-label="Close">
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            {isSuccess ? (
                <div className="p-12 text-center flex flex-col items-center">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 animate-in zoom-in">
                        <CheckCircle size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-[#192f61] mb-2">Booking Confirmed!</h3>
                    <p className="text-slate-500 text-sm">We've sent a calendar invite to your email.</p>
                </div>
            ) : confirmingSlot ? (
                <div className="p-8 text-center">
                    <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600">
                        <Calendar size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2">Confirm Booking?</h3>
                    <p className="text-sm text-slate-500 mb-6">
                        {new Date(confirmingSlot.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at {confirmingSlot.time}
                    </p>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setConfirmingSlot(null)}
                            className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50"
                        >
                            Back
                        </button>
                        <button 
                            onClick={handleBook}
                            className="flex-1 py-3 bg-[#192f61] text-white rounded-xl font-bold hover:bg-[#122247]"
                        >
                            Confirm Booking
                        </button>
                    </div>
                </div>
            ) : (
                <div className="p-6">
                    {/* Date Strip */}
                    <div className="flex gap-2 overflow-x-auto pb-4 mb-4 no-scrollbar">
                        {dates.map(d => (
                            <button
                                key={d.iso}
                                onClick={() => setSelectedDate(d.iso)}
                                className={`
                                    flex-shrink-0 px-4 py-3 rounded-xl border text-center min-w-[80px] transition-all
                                    ${selectedDate === d.iso 
                                        ? 'bg-[#192f61] text-white border-[#192f61] shadow-md transform scale-105' 
                                        : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300'
                                    }
                                `}
                            >
                                <span className="block text-[10px] font-bold uppercase opacity-70 mb-1">{d.full.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                                <span className="block text-xl font-bold leading-none">{d.full.getDate()}</span>
                            </button>
                        ))}
                    </div>

                    {/* Slots Grid */}
                    <div className="mb-4">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Available Times</h3>
                        {availableSlots.length > 0 ? (
                            <div className="grid grid-cols-3 gap-3">
                                {availableSlots.map(slot => (
                                    <button
                                        key={slot.id}
                                        onClick={() => setConfirmingSlot(slot)}
                                        className="py-3 px-2 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 font-bold text-sm transition-all"
                                    >
                                        {slot.time}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                                <Clock size={32} className="mx-auto text-slate-300 mb-2" />
                                <p className="text-slate-400 text-sm font-medium">No slots available for this date.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
          </MotionDiv>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
