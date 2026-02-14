
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ActiveHabit, JournalLog, AppMode } from '../types';

interface HabitContextType {
  serviceHabits: ActiveHabit[];
  setServiceHabits: React.Dispatch<React.SetStateAction<ActiveHabit[]>>;
  leadershipHabits: ActiveHabit[];
  setLeadershipHabits: React.Dispatch<React.SetStateAction<ActiveHabit[]>>;
  journalLogs: JournalLog[];
  addJournalLog: (log: JournalLog) => void;
  updateHabit: (habit: ActiveHabit, mode: AppMode) => void;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

export const HabitProvider: React.FC<{ children: ReactNode; initialLogs?: JournalLog[] }> = ({ children, initialLogs = [] }) => {
  const [serviceHabits, setServiceHabits] = useState<ActiveHabit[]>([]);
  const [leadershipHabits, setLeadershipHabits] = useState<ActiveHabit[]>([]);
  const [journalLogs, setJournalLogs] = useState<JournalLog[]>(initialLogs);

  const addJournalLog = (log: JournalLog) => {
    setJournalLogs(prev => [log, ...prev]);
  };

  const updateHabit = (updatedHabit: ActiveHabit, mode: AppMode) => {
    if (mode === 'service') {
      setServiceHabits(prev => prev.map(h => h.id === updatedHabit.id ? updatedHabit : h));
    } else {
      setLeadershipHabits(prev => prev.map(h => h.id === updatedHabit.id ? updatedHabit : h));
    }
  };

  return (
    <HabitContext.Provider value={{
      serviceHabits,
      setServiceHabits,
      leadershipHabits,
      setLeadershipHabits,
      journalLogs,
      addJournalLog,
      updateHabit
    }}>
      {children}
    </HabitContext.Provider>
  );
};

export const useHabitContext = () => {
  const context = useContext(HabitContext);
  if (context === undefined) {
    throw new Error('useHabitContext must be used within a HabitProvider');
  }
  return context;
};
