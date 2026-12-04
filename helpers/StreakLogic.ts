import type { StreakState, ActiveHabit } from '../types';

export const MILESTONES = [3, 7, 14, 21, 30, 66, 100];

// Helper to get local YYYY-MM-DD
export const getTodayString = (): string => {
  const d = new Date();
  return d.toLocaleDateString('en-CA'); // en-CA returns YYYY-MM-DD
};

// Helper to get Yesterday's YYYY-MM-DD
export const getYesterdayString = (now = new Date()): string => {
  const d = new Date(now);
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString('en-CA');
};

interface StreakUpdateResult {
  newState: StreakState;
  milestoneReached: number | null;
  justIncremented: boolean;
}

export const calculateStreakUpdate = (currentState: StreakState): StreakUpdateResult => {
  const today = getTodayString();
  const yesterday = getYesterdayString();
  const lastLog = currentState.lastLogDate;

  // Case A: Already logged today
  if (lastLog === today) {
    return { 
      newState: currentState, 
      milestoneReached: null,
      justIncremented: false
    };
  }

  // Case B & C Calculation
  let newCurrentStreak = 1;
  
  // If last log was yesterday, increment. If null or older, reset to 1.
  if (lastLog === yesterday) {
    newCurrentStreak = currentState.current + 1;
  }

  const newLongestStreak = Math.max(newCurrentStreak, currentState.longest);
  
  // Check Milestone
  let milestoneReached = null;
  if (MILESTONES.includes(newCurrentStreak) && !currentState.milestonesHit.includes(newCurrentStreak)) {
    milestoneReached = newCurrentStreak;
  }

  const newState: StreakState = {
    current: newCurrentStreak,
    longest: newLongestStreak,
    lastLogDate: today,
    milestonesHit: milestoneReached 
      ? [...currentState.milestonesHit, milestoneReached] 
      : currentState.milestonesHit
  };

  return {
    newState,
    milestoneReached,
    justIncremented: true
  };
};

// Per-habit view for a given day: todayLogged follows the calendar, and a missed day shows the streak as broken.
export const habitForDay = (habit: ActiveHabit, today: string, yesterday: string): ActiveHabit => ({
  ...habit,
  todayLogged: habit.lastLogDate === today,
  streak: habit.lastLogDate === today || habit.lastLogDate === yesterday ? habit.streak : 0,
});

// Log a habit once per day: consecutive days extend the streak, a gap restarts it at 1.
export const logHabitDay = (habit: ActiveHabit, today: string, yesterday: string): ActiveHabit =>
  habit.lastLogDate === today
    ? habit
    : { ...habit, streak: habit.lastLogDate === yesterday ? habit.streak + 1 : 1, lastLogDate: today, todayLogged: true };

export const getMilestoneMessage = (days: number): string => {
  if (days <= 3) return "You're building momentum!";
  if (days <= 7) return "One full week! You're unstoppable.";
  if (days <= 14) return "Two weeks strong. This is becoming who you are.";
  if (days <= 21) return "Habit Formed! You've rewired your brain.";
  if (days <= 30) return "One Month Master. Incredible dedication.";
  if (days <= 66) return "Scientific Habit Formation Reached!";
  return "Legendary Status. The Tribe looks up to you.";
};
