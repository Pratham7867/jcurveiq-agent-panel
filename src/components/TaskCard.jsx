import { useState } from 'react';
import { ToolCallRow } from './ToolCallRow';

const STATUS_CONFIG = {
  spawned: {
    label: 'Queued',
    color: 'text-stone-500',
    bg: 'bg-stone-800/30',
    border: 'border-stone-800',
    dot: 'bg-stone-600',
    dotAnim: '',
  },
  running: {
    label: 'Running',
    color: 'text-amber-400',
    bg: 'bg-amber-400/5',
    border: 'border-amber-900/40',
    dot: 'bg-amber-400',
    dotAnim: 'animate-pulse',
  },
  complete: {
    label: 'Complete',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/5',
    border: 'border-emerald-900/30',
    dot: 'bg-emerald-400',
    dotAnim: '',
  },
  failed: {
    label: 'Failed',
    color: 'text-red-400',
    bg: 'bg-red-400/5',
    border: 'border-red-900/40',
    dot: 'bg-red-400',
    dotAnim: '',
  },
  cancelled: {
    label: 'Resolved',
    color: 'text-sky-400',
    bg: 'bg-sky-400/5',
    border: 'border-sky-900/30',
    dot: 'bg-sky-400',
    dotAnim: '',
  },
};

const AGENT_LABELS = {
  filing_fetcher: 'Filing Fetcher',
  synthesis_agent: 'Synthesis Agent',
  peer_identifier: 'Peer Identifier',
  coordinator: 'Coordinator',
};

function QualityBar({ score }) {
  if (score == null) return null;
  const pct = Math.round(score * 100);
  const color = score >= 0.9 ? 'bg-emerald-400' : score >= 0.7 ? 'bg-amber-400' : 'bg-red-400';
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-16 h-1 bg-stone-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[10px] font-mono text-stone-500">{pct}%</span>
    </div>
  );
}

export function TaskCard({ task, isParallelMember, isLastInGroup }) {
  const [thoughtsOpen, setThoughtsOpen] = useState(false);
  const cfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.spawned;
  const agentLabel = AGENT_LABELS[task.agent] || task.agent;
  const finalOutput = task.finalOutput;
  const hasThoughts = task.thoughts && task.thoughts.length > 0;
  const isRetried = task.hadFailure && task.status !== 'failed';

  const isCancelled = task.status === 'cancelled';
  const isSufficientData = task.cancelReason === 'sufficient_data';

  return (
    <div
      className={`
        relative rounded-lg border px-4 py-3 transition-all duration-300
        ${cfg.bg} ${cfg.border}
        ${isParallelMember ? 'ml-0' : ''}
      `}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          {/* Status dot */}
          <div className="mt-1 flex-shrink-0">
            <span className={`block w-2 h-2 rounded-full ${cfg.dot} ${cfg.dotAnim}`} />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm text-stone-200 leading-snug font-medium">{task.label}</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-[10px] font-mono text-stone-600 uppercase tracking-wide">
                {agentLabel}
              </span>
              <span className="text-stone-700">·</span>
              <span className={`text-[10px] font-semibold uppercase tracking-wide ${cfg.color}`}>
                {isCancelled && isSufficientData ? 'Resolved — Sufficient Data' : cfg.label}
              </span>
              {isRetried && (
                <>
                  <span className="text-stone-700">·</span>
                  <span className="text-[10px] text-sky-400 uppercase tracking-wide font-semibold">Recovered</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quality score */}
        {finalOutput && <QualityBar score={finalOutput.qualityScore} />}
      </div>

      {/* Cancelled sufficient_data explanation */}
      {isCancelled && isSufficientData && task.cancelMessage && (
        <div className="mt-2.5 flex items-start gap-2 rounded-md bg-sky-950/30 border border-sky-900/30 px-3 py-2">
          <span className="text-sky-400 text-[11px] mt-0.5 flex-shrink-0">ℹ</span>
          <p className="text-[11px] text-sky-300/70 leading-relaxed">{task.cancelMessage}</p>
        </div>
      )}

      {/* Error message on permanent failure */}
      {task.status === 'failed' && task.error && (
        <div className="mt-2.5 rounded-md bg-red-950/30 border border-red-900/30 px-3 py-2">
          <p className="text-[11px] text-red-300/70 font-mono leading-relaxed">{task.error}</p>
        </div>
      )}

      {/* Depends-on note */}
      {task.dependsOn && task.dependsOn.length > 0 && task.status === 'spawned' && (
        <div className="mt-2 text-[10px] text-stone-600 font-mono">
          Waiting on: {task.dependsOn.join(', ')}
        </div>
      )}

      {/* Tool calls */}
      {task.toolCalls.length > 0 && (
        <div className="mt-3 border-t border-stone-800/60 pt-2.5 space-y-0">
          {task.toolCalls.map((tc) => (
            <ToolCallRow key={tc.id} toolCall={tc} />
          ))}
        </div>
      )}

      {/* Agent thoughts toggle */}
      {hasThoughts && (
        <div className="mt-2.5">
          <button
            onClick={() => setThoughtsOpen((v) => !v)}
            className="flex items-center gap-1.5 text-[10px] text-stone-600 hover:text-stone-400 transition-colors font-mono uppercase tracking-wide"
          >
            <span>{thoughtsOpen ? '▼' : '▶'}</span>
            <span>Agent reasoning</span>
          </button>
          {thoughtsOpen && (
            <div className="mt-2 space-y-1.5">
              {task.thoughts.map((t) => (
                <div
                  key={t.id}
                  className="rounded bg-stone-900/60 border border-stone-800 px-3 py-2 text-[11px] text-stone-500 italic leading-relaxed"
                >
                  {t.thought}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Final output */}
      {finalOutput && (
        <div className="mt-3 rounded-md bg-stone-900/80 border border-stone-700/50 px-3 py-2.5">
          <p className="text-[11px] text-stone-300 leading-relaxed">{finalOutput.content}</p>
        </div>
      )}
    </div>
  );
}
