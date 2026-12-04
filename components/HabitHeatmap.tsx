
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, X, MessageCircle } from 'lucide-react';
import { JournalLog } from '../types';

interface DayData {
  date: Date;
  count: number;
  isToday: boolean;
  isFuture: boolean;
  logs: JournalLog[]; // Added logs array to day data
}

interface HabitHeatmapProps {
    logs?: JournalLog[];
}

const MOTIVATIONAL_MESSAGES = [
    "Consistency is key! Keep it up.",
    "Small steps every day lead to big results.",
    "You are building a powerful habit.",
    "Great work! Your dedication is showing.",
    "Momentum is building. Don't stop now!",
    "Every log counts towards mastery.",
    "Service excellence is a daily practice."
];

const HabitHeatmap: React.FC<HabitHeatmapProps> = ({ logs = [] }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);

  // Helper: Get days in month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday
    
    const days: DayData[] = [];

    // Add empty placeholders for alignment
    for (let i = 0; i < firstDayOfWeek; i++) {
        days.push({ date: new Date(year, month, 0), count: -1, isToday: false, isFuture: false, logs: [] }); // -1 indicates padding
    }

    const today = new Date();
    today.setHours(0,0,0,0);

    for (let i = 1; i <= daysInMonth; i++) {
        const d = new Date(year, month, i);
        const isToday = d.getTime() === today.getTime();
        const isFuture = d > today;
        
        // Count actual logs for this day
        let dayLogs: JournalLog[] = [];
        if (!isFuture) {
             // Basic date string comparison to ignore time
             const dateString = d.toDateString();
             dayLogs = logs.filter(log => {
                 const logDate = new Date(log.timestamp);
                 return logDate.toDateString() === dateString;
             });
        }

        days.push({ date: d, count: dayLogs.length, isToday, isFuture, logs: dayLogs });
    }

    return days;
  };

  const monthData = getDaysInMonth(currentDate);

  const prevMonth = () => {
      const newDate = new Date(currentDate);
      newDate.setMonth(newDate.getMonth() - 1);
      setCurrentDate(newDate);
      setSelectedDay(null);
  };

  const nextMonth = () => {
      const newDate = new Date(currentDate);
      newDate.setMonth(newDate.getMonth() + 1);
      setCurrentDate(newDate);
      setSelectedDay(null);
  };

  const handleDayClick = (day: DayData) => {
      if (!day.isFuture && day.count !== -1) {
          setSelectedDay(day);
          // Pick a random message seeded by day count + date to change it up
          const seed = day.date.getDate() + day.count;
          setMessageIndex(seed % MOTIVATIONAL_MESSAGES.length);
      }
  };

  const getColor = (day: DayData) => {
    if (day.count === -1) return 'invisible'; // Padding
    if (day.isFuture) return 'bg-slate-50 border border-slate-100 opacity-50 cursor-default';
    
    if (day.count === 0) return 'bg-slate-100 hover:bg-slate-200 border border-slate-200';
    if (day.count === 1) return 'bg-green-200 hover:bg-green-300 border border-green-300';
    if (day.count === 2) return 'bg-green-400 hover:bg-green-500 border border-green-500';
    return 'bg-green-600 hover:bg-green-700 border border-green-700 shadow-sm'; // 3 or more
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
            <CalendarDays size={20} className="text-[#192f61]" />
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">
                Consistency Map
            </h3>
        </div>
        
        <div className="flex items-center justify-between w-full sm:w-auto gap-2 bg-slate-50 rounded-lg p-1">
            <button type="button" onClick={prevMonth} aria-label="Previous month" className="p-1 hover:bg-white hover:shadow-sm rounded-md text-slate-500 transition-all">
                <ChevronLeft size={16} />
            </button>
            <span className="text-xs font-bold text-slate-700 min-w-[80px] text-center flex-1 sm:flex-none">
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button 
                type="button"
                onClick={nextMonth} 
                aria-label="Next month"
                className="p-1 hover:bg-white hover:shadow-sm rounded-md text-slate-500 transition-all disabled:opacity-30"
                disabled={currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear()}
            >
                <ChevronRight size={16} />
            </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="w-full">
        {/* Days of Week */}
        <div className="grid grid-cols-7 mb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="text-center text-[10px] font-bold text-slate-400">
                    {d}
                </div>
            ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-1.5">
            {monthData.map((day, i) => (
                <motion.button
                    key={i}
                    onClick={() => handleDayClick(day)}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.01 }}
                    className={`
                        aspect-square rounded-md relative flex items-center justify-center transition-all
                        ${getColor(day)}
                        ${day.isToday ? 'ring-2 ring-offset-2 ring-[#192f61]' : ''}
                    `}
                >
                    {day.count !== -1 && (
                        <span className={`text-[9px] font-bold ${day.count >= 2 ? 'text-white' : 'text-slate-500'}`}>
                            {day.date.getDate()}
                        </span>
                    )}
                    {/* Tiny dot to indicate comments */}
                    {day.logs.some(l => l.managerComments && l.managerComments.length > 0) && (
                        <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-indigo-500 rounded-full border border-white" />
                    )}
                </motion.button>
            ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-6">
         <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 bg-slate-100 rounded-sm border border-slate-200" />
             <span className="text-[10px] text-slate-400">Missed</span>
         </div>
         <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 bg-green-200 rounded-sm border border-green-300" />
             <span className="text-[10px] text-slate-400">1 Habit</span>
         </div>
         <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 bg-green-400 rounded-sm border border-green-500" />
             <span className="text-[10px] text-slate-400">2 Habits</span>
         </div>
         <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 bg-green-600 rounded-sm border border-green-700" />
             <span className="text-[10px] text-slate-400">Goal Met</span>
         </div>
      </div>

      {/* Detail Popover */}
      <AnimatePresence>
          {selectedDay && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-4 left-4 right-4 bg-slate-800 text-white p-4 rounded-xl shadow-xl z-20 max-h-[200px] overflow-y-auto custom-scrollbar"
              >
                  <div className="flex justify-between items-start mb-2">
                      <div>
                          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                              {selectedDay.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                          </div>
                          <div className="text-sm font-bold">
                              {selectedDay.count === 0 
                                  ? 'No activity recorded.' 
                                  : `You logged ${selectedDay.count} habits.`
                              }
                          </div>
                      </div>
                      <button onClick={() => setSelectedDay(null)} className="text-slate-400 hover:text-white" aria-label="Close">
                          <X size={16} />
                      </button>
                  </div>

                  {/* Motivational Quote */}
                  {selectedDay.count > 0 && selectedDay.logs.every(l => !l.managerComments?.length) && (
                      <div className="text-xs text-green-300 mt-1">
                          {MOTIVATIONAL_MESSAGES[messageIndex]}
                      </div>
                  )}

                  {/* Show Manager Comments if available */}
                  <div className="space-y-2 mt-2">
                      {selectedDay.logs.map(log => {
                          if (log.managerComments && log.managerComments.length > 0) {
                              return (
                                  <div key={log.id} className="bg-slate-700/50 p-2 rounded-lg border border-slate-600">
                                      <div className="text-[10px] text-slate-300 mb-1 flex items-center gap-1">
                                          <MessageCircle size={10} />
                                          Manager Feedback for "{log.cardTitle}"
                                      </div>
                                      {log.managerComments.map((comment, i) => (
                                          <div key={i} className="text-xs text-white italic">
                                              "{comment}"
                                          </div>
                                      ))}
                                  </div>
                              );
                          }
                          return null;
                      })}
                  </div>
              </motion.div>
          )}
      </AnimatePresence>
    </div>
  );
};

export default HabitHeatmap;
