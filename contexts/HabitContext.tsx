
import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { ActiveHabit, JournalLog, AppMode, GamificationConfig } from '../types';
import { usePersistentState } from '../helpers/usePersistentState';

interface HabitContextType {
  serviceHabits: ActiveHabit[];
  setServiceHabits: React.Dispatch<React.SetStateAction<ActiveHabit[]>>;
  leadershipHabits: ActiveHabit[];
  setLeadershipHabits: React.Dispatch<React.SetStateAction<ActiveHabit[]>>;
  journalLogs: JournalLog[];
  setJournalLogs: React.Dispatch<React.SetStateAction<JournalLog[]>>;
  addJournalLog: (log: JournalLog) => Promise<void>;
  updateHabit: (habit: ActiveHabit, mode: AppMode) => void;
  gameConfig: GamificationConfig;
  syncQueue: JournalLog[];
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

const STORAGE_KEY_LOGS = 'visionbound_journal_logs';
const STORAGE_KEY_QUEUE = 'visionbound_sync_queue';

// Mock API Call
const mockSyncApi = (log: JournalLog): Promise<void> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate occasional random failure for testing
      if (Math.random() > 0.1) {
        resolve();
      } else {
        reject(new Error('Server error'));
      }
    }, 1000);
  });
};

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
  
  // Load initial state from localStorage if available
  const [journalLogs, setJournalLogs] = useState<JournalLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_LOGS);
    return saved ? JSON.parse(saved) : initialLogs;
  });

  const [syncQueue, setSyncQueue] = useState<JournalLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_QUEUE);
    return saved ? JSON.parse(saved) : [];
  });

  // Persist state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(journalLogs));
  }, [journalLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(syncQueue));
  }, [syncQueue]);

  const processSyncQueue = useCallback(async () => {
    if (!navigator.onLine || syncQueue.length === 0) return;

    const queueCopy = [...syncQueue];
    const remainingQueue: JournalLog[] = [];

    for (const log of queueCopy) {
      try {
        await mockSyncApi(log);
        // Update log status in main list
        setJournalLogs(prev => prev.map(l => l.id === log.id ? { ...l, syncStatus: 'synced' } : l));
      } catch (error) {
        remainingQueue.push(log);
      }
    }

    setSyncQueue(remainingQueue);
  }, [syncQueue]);

  // Sync Recovery: Listen for online event
  useEffect(() => {
    const handleOnline = () => {
      processSyncQueue();
    };

    window.addEventListener('online', handleOnline);
    // Also try processing on mount if online
    if (navigator.onLine) {
      processSyncQueue();
    }

    return () => window.removeEventListener('online', handleOnline);
  }, [processSyncQueue]);

  const addJournalLog = async (log: JournalLog) => {
    const optimisticLog: JournalLog = { ...log, syncStatus: 'pending' };
    
    // 1. Optimistic Update
    setJournalLogs(prev => [optimisticLog, ...prev]);

    // 2. Attempt Sync
    if (navigator.onLine) {
      try {
        await mockSyncApi(optimisticLog);
        setJournalLogs(prev => prev.map(l => l.id === optimisticLog.id ? { ...l, syncStatus: 'synced' } : l));
      } catch (error) {
        // Failed but online - add to queue
        setSyncQueue(prev => [...prev, optimisticLog]);
      }
    } else {
      // Offline - add to queue
      setSyncQueue(prev => [...prev, optimisticLog]);
    }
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
      setJournalLogs,
      addJournalLog,
      updateHabit,
      gameConfig: config,
      syncQueue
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
