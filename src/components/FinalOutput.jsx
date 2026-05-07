export function FinalOutput({ output, status }) {
  if (!output) return null;

  return (
    <div className="mt-6 rounded-xl border border-emerald-900/40 bg-gradient-to-b from-emerald-950/20 to-stone-950/0 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-5 py-3 border-b border-emerald-900/30 bg-emerald-950/20">
        <span className="text-emerald-400 text-sm">✦</span>
        <span className="text-xs font-semibold text-emerald-300 uppercase tracking-widest">
          Research Output
        </span>
      </div>

      {/* Summary */}
      <div className="px-5 py-4">
        <p className="text-stone-200 text-sm leading-relaxed tracking-wide">
          {output.summary}
        </p>
      </div>

      {/* Citations */}
      {output.citations && output.citations.length > 0 && (
        <div className="px-5 pb-4 border-t border-stone-800/60 pt-3">
          <div className="text-[10px] font-mono text-stone-600 uppercase tracking-widest mb-2">
            Sources
          </div>
          <div className="flex flex-wrap gap-2">
            {output.citations.map((c) => (
              <div
                key={c.ref_id}
                className="inline-flex items-center gap-1.5 rounded-md bg-stone-900 border border-stone-800 px-2.5 py-1"
              >
                <span className="text-[10px] font-mono text-stone-600">[{c.ref_id}]</span>
                <span className="text-[11px] text-stone-400">{c.title}</span>
                <span className="text-[10px] text-stone-600">·</span>
                <span className="text-[10px] text-stone-600">{c.source} p.{c.page}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
