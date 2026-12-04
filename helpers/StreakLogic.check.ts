// Run: node helpers/StreakLogic.check.ts
import assert from 'node:assert/strict';
import { habitForDay, logHabitDay } from './StreakLogic.ts';
import type { ActiveHabit } from '../types.ts';
import { checkStreakRisk } from '../services/NotificationLogic.ts';

const base = { id: '01', title: 'Smile', category: 'Foundation', color: 'bg-slate-900', streak: 0, todayLogged: false } as ActiveHabit;
const [d1, d2, d4] = ['2026-12-01', '2026-12-02', '2026-12-04'];

const first = logHabitDay(base, d1, '2026-11-30');
assert.equal(first.streak, 1);
assert.equal(logHabitDay(first, d1, '2026-11-30'), first, 'second log on the same day changes nothing');

const second = logHabitDay(first, d2, d1);
assert.equal(second.streak, 2, 'consecutive day extends the streak');

assert.equal(habitForDay(second, d2, d1).todayLogged, true);
assert.equal(habitForDay(second, '2026-12-03', d2).todayLogged, false, 'new day resets todayLogged');
assert.equal(habitForDay(second, d4, '2026-12-03').streak, 0, 'missed day shows a broken streak');
assert.equal(logHabitDay(second, d4, '2026-12-03').streak, 1, 'logging after a gap restarts at 1');

// "Streak at Risk" follows the same local calendar days, in any time zone.
const at19 = new Date(2026, 11, 2, 19, 0); // Dec 2, 19:00 local time
assert.equal(checkStreakRisk(d2, at19), null, 'logged today: no warning in the evening');
assert.match(checkStreakRisk(d1, at19)?.message ?? '', /expires in 5 hours/, 'logged yesterday: 5 hours left until local midnight');
assert.equal(checkStreakRisk('2026-11-30', at19), null, 'streak already broken: no countdown');
assert.match(checkStreakRisk(d1, new Date(2026, 11, 2, 23, 30))?.message ?? '', /expires in 1 hour!/);

console.log('StreakLogic checks passed');
