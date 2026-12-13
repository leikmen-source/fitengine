import { useState } from 'react';
import { ExerciseCard } from './components/ExerciseCard';
import { useStore } from './services/store';
import { PLAN, propose } from './utils/training';

export default function App() {
  const { history, last, session, pick, use, finish, restore } = useStore();
  const [tab, setTab] = useState<'Trening' | 'Historia'>('Trening');
  const [draft, setDraft] = useState<ReturnType<typeof propose> | null>(null);
  const [msg, setMsg] = useState('');
  const shown = draft ?? session;
  const busy = session.items.some((i) => i.sets.some((s) => s.done));

  return (
    <main className="mx-auto max-w-xl p-3 pb-28">
      <p role="status" className="muted">{msg}</p>
      {tab === 'Trening' ? (
        <>
          <nav className="grid grid-cols-3 gap-2">
            {PLAN.map((d, i) => <button key={d.cat} className={`btn ${shown.day === i ? 'bg-go text-black' : ''}`} onClick={() => { if (!busy || confirm('Porzucić odhaczone serie?')) { pick(i); setDraft(null); } }}>{d.cat}</button>)}
          </nav>
          {draft ? (
            <section className="card">
              <p>{draft.reason} Możesz edytować przed przyjęciem.</p>
              <button className="btn mr-2 bg-go px-4 text-black" onClick={() => { if (!busy || confirm('Zastąpić bieżący trening?')) { use(draft); setDraft(null); } }}>Przyjmij</button>
              <button className="btn px-4" onClick={() => setDraft(null)}>Odrzuć</button>
            </section>
          ) : <button className="btn my-3 w-full" onClick={() => setDraft(propose(history, last))}>Zaproponuj nowy trening</button>}
          {shown.items.map((item, n) => <ExerciseCard key={item.exId} item={item} onChange={(next) => {
            const s = { ...shown, items: shown.items.map((x, i) => (i === n ? next : x)) };
            if (draft) setDraft({ ...draft, ...s }); else use(s);
          }} />)}
          {!draft && <button className="btn w-full bg-go text-black" onClick={() => setMsg(finish() ? 'Trening zapisany.' : 'Odhacz choć jedną serię.')}>Zakończ i zapisz trening</button>}
        </>
      ) : (
        <>
          <label className="card block">Wczytaj kopię JSON
            <input type="file" accept=".json" className="block w-full py-2" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file || !confirm('Kopia zastąpi obecne dane. Kontynuować?')) return;
              try { restore(await file.text()); setMsg('Kopia wczytana.'); } catch { setMsg('Nie udało się wczytać: wybierz plik „Kopia JSON” z FitEngine.'); }
            }} />
          </label>
          <button className="btn w-full" onClick={() => navigator.clipboard.writeText(JSON.stringify({ history, last })).then(() => setMsg('Kopia w schowku.'), () => setMsg('Schowek jest niedostępny.'))}>Skopiuj kopię danych</button>
          {history.map((h) => <article key={h.id} className="card"><b>{h.date}, {h.cat}</b><p className="muted">{h.sets} serii, {h.tonnage} kg. {h.exercises.join(', ')}</p></article>)}
        </>
      )}
      <nav className="fixed inset-x-0 bottom-0 grid grid-cols-2 gap-2 bg-bg p-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
        {(['Trening', 'Historia'] as const).map((t) => <button key={t} className={`btn ${tab === t ? 'border-go' : ''}`} aria-current={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      </nav>
    </main>
  );
}
