import { useEffect, useState } from 'react';

const STATUS_CONFIG = {
  running: {
    label: 'Running',
    dot: 'bg-amber-400 animate-pulse',
    badge: 'bg-amber-400/10 text-amber-300 border border-amber-400/25',
    ring: 'border-stone-700',
  },
  complete: {
    label: 'Complete',
    dot: 'bg-emerald-400',
    badge: 'bg-emerald-400/10 text-emerald-300 border border-emerald-400/25',
    ring: 'border-stone-700',
  },
  failed: {
    label: 'Failed',
    dot: 'bg-red-400',
    badge: 'bg-red-400/10 text-red-300 border border-red-400/25',
    ring: 'border-red-900/50',
  },
};

function ElapsedTimer({ startTime, endTime, durationMs }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (durationMs != null) {
      setElapsed(durationMs);
      return;
    }
    if (!startTime) return;
    const interval = setInterval(() => {
      setElapsed(Date.now() - startTime);
    }, 100);
    return () => clearInterval(interval);
  }, [startTime, endTime, durationMs]);

  const fmt = (ms) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    if (m > 0) return `${m}m ${s % 60}s`;
    return `${s}.${String(Math.floor((ms % 1000) / 100))}s`;
  };

  return (
    <span className="font-mono text-xs text-stone-500 tabular-nums">
      {fmt(elapsed)}
    </span>
  );
}

export function RunHeader({ query, status, startTime, endTime, durationMs, taskCount }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.running;

  return (
    <div className={`border-b border-stone-800 px-6 py-5`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-semibold tracking-widest uppercase text-stone-500 font-mono">
              Research Query
            </span>
          </div>
          <p className="text-stone-100 text-sm leading-relaxed font-medium tracking-wide">
            {query}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${cfg.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </div>
          {startTime && (
            <ElapsedTimer
              startTime={startTime}
              endTime={endTime}
              durationMs={durationMs}
            />
          )}
        </div>
      </div>

      {taskCount != null && status !== 'idle' && (
        <div className="mt-3 flex items-center gap-4 text-[11px] text-stone-600">
          <span>{taskCount} tasks</span>
        </div>
      )}
    </div>
  );
}
