
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ActiveHabit, JournalLog, AppMode, GamificationConfig } from '../types';

interface HabitContextType {
  serviceHabits: ActiveHabit[];
  setServiceHabits: React.Dispatch<React.SetStateAction<ActiveHabit[]>>;
  leadershipHabits: ActiveHabit[];
  setLeadershipHabits: React.Dispatch<React.SetStateAction<ActiveHabit[]>>;
  journalLogs: JournalLog[];
  addJournalLog: (log: JournalLog) => void;
  updateHabit: (habit: ActiveHabit, mode: AppMode) => void;
  gameConfig: GamificationConfig; // Added config
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

// Default config if none provided (Fallbacks)
const DEFAULT_CONFIG: GamificationConfig = {
  pointsPerHabit: 10,
  pointsPerStreakBonus: 50,
  pointsPerPerfectDay: 100,
  storeInflationRate: 1.0,
};

export const HabitProvider: React.FC<{ 
  children: ReactNode; 
  initialLogs?: JournalLog[];
  config?: GamificationConfig; // Optional prop
}> = ({ children, initialLogs = [], config = DEFAULT_CONFIG }) => {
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
      updateHabit,
      gameConfig: config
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
