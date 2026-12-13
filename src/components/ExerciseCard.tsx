import type { Item } from '../types';
import { DB, roundKg } from '../utils/training';
import { Weight } from './Weight';

export function ExerciseCard({ item, onChange }: { item: Item; onChange: (i: Item) => void }) {
  const ex = DB[item.exId];
  const patch = (n: number, p: Partial<Item['sets'][number]>) => onChange({ ...item, sets: item.sets.map((s, i) => (i === n ? { ...s, ...p } : s)) });
  return (
    <article className="card">
      <h2 className="text-lg font-bold">{ex.name}</h2>
      <p className="muted">{ex.primary}, przerwa {ex.rest} s. {item.note}</p>
      {item.sets.map((s, n) => (
        <div key={n} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-2">
          <Weight value={s.w} onChange={(w) => patch(n, { w })} />
          <label className="muted">powt. <input className="field w-14 text-center" type="number" min={0} max={100} value={s.r} onChange={(e) => patch(n, { r: Math.min(100, Math.max(0, Math.trunc(+e.target.value))) })} /></label>
          <button className={`btn w-11 ${s.done ? 'bg-go text-black' : ''}`} aria-pressed={s.done} aria-label={`Seria ${n + 1} wykonana`} onClick={() => patch(n, { done: !s.done })}>✓</button>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        {[-5, -2.5, 2.5, 5].map((d) => <button key={d} className="btn px-2" onClick={() => onChange({ ...item, sets: item.sets.map((s) => (s.done ? s : { ...s, w: roundKg(s.w + d) })) })}>{d > 0 ? '+' : ''}{d}</button>)}
        <label className="muted">RPE <select className="field" value={item.rpe} onChange={(e) => onChange({ ...item, rpe: +e.target.value })}>{[6, 7, 8, 9, 9.5, 10].map((v) => <option key={v}>{v}</option>)}</select></label>
      </div>
      <details className="muted mt-2"><summary>Technika</summary>{ex.cue}</details>
    </article>
  );
}
