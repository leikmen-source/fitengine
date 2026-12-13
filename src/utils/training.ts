import seed from '../data/seed.json';
import type { Exercise, Item, Performance, Session, Workout } from '../types';

export const DB = seed.db as unknown as Record<string, Exercise>;
export const PLAN = seed.plan;
const BIG = ['Czworogłowe ud', 'Dwugłowe ud', 'Pośladki', 'Klatka piersiowa', 'Plecy'];

// Kolejność ma znaczenie: uginanie nóg nie może trafić do „curl” (biceps).
const ALIASES: [RegExp, string][] = [
  [/ham|leg curl/, 'ham_curl'], [/deadlift|good morning|pull through/, 'rdl'], [/squat|lunge/, 'back_squat'],
  [/hip/, 'hip_thrust'], [/leg press/, 'leg_press'], [/leg ext/, 'leg_ext'], [/tricep|skull|\bdip/, 'tricep_rope'],
  [/curl/, 'barbell_curl'], [/shoulder|push press|lateral|front raise/, 'shoulder_press'], [/bench|fly|chest|push up/, 'bench_press'],
  [/row|pull ?up|pulldown|rear delt/, 'cable_row'], [/back ext|superman/, 'back_ext'], [/crunch|sit up|knee|leg raise|kick|twist|pull-in/, 'ball_crunch'],
];
const findEx = (name: string) =>
  Object.values(DB).find((e) => e.name === name) ?? DB[ALIASES.find(([re]) => re.test(name.toLowerCase()))?.[1] ?? ''];

/** Procent regeneracji każdej partii (ostatni bodziec; okno zależy od serii i RPE). */
export function recovery(history: Workout[], now = Date.now()): Record<string, number> {
  const out: Record<string, number> = {};
  const recent = history
    .map((h) => ({ h, at: h.at ?? new Date(`${h.date}T18:00`).getTime() }))
    .filter((x) => now - x.at < 96 * 3.6e6)
    .sort((a, b) => b.at - a.at);
  for (const { h, at } of recent) {
    const load: Record<string, { sets: number; rpe: number }> = {};
    const list = h.items
      ? h.items.map((i) => ({ ex: DB[i.exId], sets: i.sets.filter((s) => s.done).length, rpe: i.rpe }))
      : h.exercises.map((n) => ({ ex: findEx(n), sets: h.sets / h.exercises.length, rpe: 8 }));
    for (const { ex, sets, rpe } of list) {
      if (!ex || !sets) continue;
      [ex.primary, ...ex.secondary].forEach((m, i) => {
        const l = (load[m] ??= { sets: 0, rpe: 0 });
        l.sets += sets * (i ? 0.5 : 1);
        l.rpe = Math.max(l.rpe, rpe);
      });
    }
    for (const [m, l] of Object.entries(load)) {
      if (m in out) continue;
      const k = Math.min(1, Math.max(0, (l.sets - 3) / 6 + (l.rpe - 8) / 4));
      const hours = (BIG.includes(m) ? 48 : 24) + 24 * k;
      out[m] = Math.min(100, Math.max(0, Math.round(((now - at) / 3.6e6 / hours) * 100)));
    }
  }
  return out;
}

export const roundKg = (w: number) => Math.min(500, Math.max(0, Math.round(w * 4) / 4));
export const parseWeight = (text: string) => {
  const t = text.trim().replace(',', '.');
  const n = Number(t);
  return t && n >= 0 && n <= 500 ? n : null;
};

/** Podwójna progresja: najpierw powtórzenia, potem ciężar. */
export function progress(exId: string, last: Performance | undefined, template: Item['sets']): Item {
  const ex = DB[exId];
  const [min, max] = ex.rest >= 90 ? [6, 10] : [10, 15];
  if (!last) return { exId, rpe: 8, sets: template.map((s) => ({ ...s, done: false })), note: 'Brak zapisanych serii: sprawdź ciężar przed startem.' };
  const failed = last.fails > 0 || last.rpe >= 9.5;
  const deload = last.fails >= 2;
  const up = !failed && last.sets.every((s) => s.r >= max);
  const sets = last.sets.map((s) => ({
    done: false,
    w: roundKg(deload ? s.w * 0.9 : up ? s.w + ex.inc : s.w),
    r: up ? min : failed ? s.r : Math.min(max, s.r + 1),
  }));
  const note = deload ? 'Dwie nieudane próby: ciężar −10%.' : failed ? 'Niezaliczone lub RPE ≥ 9,5: bez zmian.'
    : up ? `Górna granica powtórzeń: +${ex.inc} kg.` : 'Zaliczone: +1 powtórzenie (do górnej granicy).';
  return { exId, rpe: 8, sets, note };
}

export function propose(history: Workout[], last: Record<string, Performance>, now = Date.now()): Session & { reason: string } {
  const rec = recovery(history, now);
  const ready = PLAN.map((d, day) => {
    const score = d.exercises.reduce((a, e) => a + (rec[DB[e.exId].primary] ?? 100), 0) / d.exercises.length;
    const done = Math.max(0, ...history.filter((h) => h.cat === d.cat).map((h) => h.at ?? Date.parse(h.date)));
    return { day, score, done, cat: d.cat };
  }).sort((a, b) => b.score - a.score || a.done - b.done);
  const best = ready[0];
  const items = PLAN[best.day].exercises.flatMap((e) => {
    const r = rec[DB[e.exId].primary] ?? 100;
    if (r < 60) return [];
    const item = progress(e.exId, last[e.exId], e.sets);
    if (r < 90) {
      item.sets = item.sets.slice(0, Math.max(2, item.sets.length - 1)).map((s) => ({ ...s, w: roundKg(s.w * 0.85) }));
      item.note = `Lekko: ${DB[e.exId].primary} zregenerowane w ${r}% (−15%, mniej serii).`;
    }
    return [item];
  });
  return { day: best.day, items, startedAt: null, reason: `${best.cat}: gotowość ${Math.round(best.score)}%. Przy remisie wygrywa dzień trenowany najdawniej.` };
}
