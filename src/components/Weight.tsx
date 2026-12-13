import { useEffect, useRef, useState } from 'react';
import { parseWeight, roundKg } from '../utils/training';

export function Weight({ value, onChange }: { value: number; onChange: (w: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<number>(undefined);
  const current = useRef(value);
  current.current = value;
  const stop = () => { clearTimeout(timer.current); clearInterval(timer.current); };
  useEffect(() => stop, []);
  const step = (d: number) => { current.current = roundKg(current.current + d); onChange(current.current); };
  const button = (d: number, label: string) => (
    <button className="btn w-11" aria-label={label}
      onPointerDown={() => { step(d); timer.current = window.setTimeout(() => { timer.current = window.setInterval(() => step(d), 110); }, 450); }}
      onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onClick={(e) => e.detail === 0 && step(d)}>{d > 0 ? '+' : '−'}</button>
  );
  const invalid = draft !== null && parseWeight(draft) === null;
  return (
    <div className="flex items-center gap-1">
      {button(-1, 'Odejmij 1 kg')}
      <input className="field w-16 text-center" inputMode="decimal" aria-label="Ciężar w kg" aria-invalid={invalid}
        value={draft ?? value}
        onChange={(e) => { setDraft(e.target.value); const n = parseWeight(e.target.value); if (n !== null) onChange(n); }}
        onBlur={() => setDraft(null)} />
      {button(1, 'Dodaj 1 kg')}
    </div>
  );
}
