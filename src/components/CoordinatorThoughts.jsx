import { useState } from 'react';

export function CoordinatorThoughts({ thoughts }) {
  const [open, setOpen] = useState(false);
  if (!thoughts || thoughts.length === 0) return null;

  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-[10px] font-mono text-stone-600 hover:text-stone-400 transition-colors uppercase tracking-widest w-full"
      >
        <span className="text-stone-700">{open ? '▼' : '▶'}</span>
        <span>Coordinator reasoning</span>
        <span className="ml-1 text-stone-700">({thoughts.length})</span>
        <div className="flex-1 h-px bg-stone-800 ml-2" />
      </button>

      {open && (
        <div className="mt-2 space-y-2 pl-3 border-l border-stone-800">
          {thoughts.map((t) => (
            <div
              key={t.id}
              className="rounded bg-stone-900/50 border border-stone-800/80 px-3 py-2 text-[11px] text-stone-500 italic leading-relaxed"
            >
              {t.thought}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
