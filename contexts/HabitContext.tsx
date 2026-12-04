
import React, { createContext, useContext, ReactNode } from 'react';
import { ActiveHabit, JournalLog, AppMode, GamificationConfig } from '../types';
import { usePersistentState } from '../helpers/usePersistentState';

interface HabitContextType {
  serviceHabits: ActiveHabit[];
  setServiceHabits: React.Dispatch<React.SetStateAction<ActiveHabit[]>>;
  leadershipHabits: ActiveHabit[];
  setLeadershipHabits: React.Dispatch<React.SetStateAction<ActiveHabit[]>>;
  journalLogs: JournalLog[];
  setJournalLogs: React.Dispatch<React.SetStateAction<JournalLog[]>>;
  addJournalLog: (log: JournalLog) => void;
  updateHabit: (habit: ActiveHabit, mode: AppMode) => void;
  gameConfig: GamificationConfig;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

const STORAGE_KEY_LOGS = 'visionbound_journal_logs';

const DEFAULT_CONFIG: GamificationConfig = {
  pointsPerHabit: 10,
  pointsPerStreakBonus: 50,
  pointsPerPerfectDay: 100,
  storeInflationRate: 1.0,
};

export const HabitProvider: React.FC<{ 
  children: ReactNode; 
  initialLogs?: JournalLog[];
  config?: GamificationConfig;
}> = ({ children, initialLogs = [], config = DEFAULT_CONFIG }) => {
  const [serviceHabits, setServiceHabits] = usePersistentState<ActiveHabit[]>('visionbound_service_habits', []);
  const [leadershipHabits, setLeadershipHabits] = usePersistentState<ActiveHabit[]>('visionbound_leadership_habits', []);
  
  // A full browser storage (course uploads share the same ~5 MB) must not crash the app.
  const [journalLogs, setJournalLogs] = usePersistentState<JournalLog[]>(STORAGE_KEY_LOGS, initialLogs);

  // Journal entries are kept on this device only.
  // ponytail: no server sync until Phase 1 saves logs to Supabase.
  const addJournalLog = (log: JournalLog) => setJournalLogs(prev => [log, ...prev]);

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
      setJournalLogs,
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
