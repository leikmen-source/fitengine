import { del, get, set } from 'idb-keyval';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import seed from '../data/seed.json';
import type { Performance, Session, Workout } from '../types';
import { DB, PLAN, progress } from '../utils/training';

const fresh = (day: number, last: Record<string, Performance>): Session =>
  ({ day, startedAt: null, items: PLAN[day].exercises.map((e) => progress(e.exId, last[e.exId], e.sets)) });

interface State {
  history: Workout[]; last: Record<string, Performance>; session: Session;
  pick: (day: number) => void; use: (s: Session) => void; finish: () => boolean; restore: (json: string) => void;
}

export const useStore = create<State>()(persist((setState, getState) => ({
  history: seed.history, last: {}, session: fresh(0, {}),
  pick: (day) => setState({ session: fresh(day, getState().last) }),
  use: (session) => setState({ session }),
  finish: () => {
    const { session, last, history } = getState();
    const items = session.items.filter((i) => i.sets.some((s) => s.done));
    if (!items.length) return false;
    const next = { ...last };
    let tonnage = 0, sets = 0;
    for (const i of items) {
      const done = i.sets.filter((s) => s.done);
      done.forEach((s) => { tonnage += s.w * s.r; sets++; });
      const failed = done.length < i.sets.length;
      next[i.exId] = { sets: i.sets, rpe: i.rpe, fails: failed ? (last[i.exId]?.fails ?? 0) + 1 : 0 };
    }
    const d = new Date();
    const date = d.toLocaleDateString('sv-SE'); // data lokalna, nie UTC
    const record = { id: `SES-${d.getTime()}`, at: d.getTime(), date, cat: PLAN[session.day].cat, exercises: items.map((i) => DB[i.exId].name), tonnage: Math.round(tonnage), sets, items };
    setState({ history: [record, ...history], last: next, session: fresh(session.day, next) });
    return true;
  },
  restore: (json) => {
    const data = JSON.parse(json);
    const ok = Array.isArray(data.history) && data.history.every((h: Workout) =>
      typeof h?.date === 'string' && typeof h.cat === 'string' && Array.isArray(h.exercises));
    if (!ok) throw new Error('To nie jest kopia FitEngine.');
    const last: Record<string, Performance> = { ...(data.last ?? {}) };
    // Stara aplikacja trzymała tylko bestLoads.
    for (const [id, b] of Object.entries<{ w: number; r: number }>(data.bestLoads ?? {})) {
      if (DB[id] && Number.isFinite(b.w) && Number.isFinite(b.r))
        last[id] ??= { sets: [1, 2, 3].map(() => ({ w: b.w, r: b.r, done: true })), rpe: 8, fails: 0 };
    }
    setState({ history: data.history, last, session: fresh(0, last) });
  },
}), { name: 'fitengine-v4', storage: createJSONStorage(() => ({ getItem: async (k) => (await get(k)) ?? null, setItem: set, removeItem: del })) }));
