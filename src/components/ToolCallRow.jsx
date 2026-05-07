import { useState } from 'react';

const TOOL_ICONS = {
  sec_edgar_search: '⬡',
  revenue_normalizer: '◈',
  market_data_feed: '◉',
  default: '◇',
};

export function ToolCallRow({ toolCall }) {
  const [expanded, setExpanded] = useState(false);
  const icon = TOOL_ICONS[toolCall.tool] || TOOL_ICONS.default;
  const hasResult = toolCall.result !== null;

  return (
    <div className="group">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-start gap-2.5 py-1.5 px-0 text-left hover:opacity-80 transition-opacity"
      >
        {/* connector line */}
        <div className="flex flex-col items-center mt-0.5">
          <div className="w-px h-2 bg-stone-700" />
          <span className="text-[10px] text-stone-500 leading-none">{icon}</span>
          <div className={`w-px flex-1 mt-0.5 ${hasResult ? 'bg-stone-700' : 'bg-stone-800'}`} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-mono text-stone-400 font-semibold">
              {toolCall.tool}
            </span>
            {!hasResult && (
              <span className="inline-flex gap-0.5">
                <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            )}
            {hasResult && (
              <span className="text-[10px] text-emerald-500">✓</span>
            )}
            <span className="text-stone-600 text-[9px]">
              {expanded ? '▲' : '▼'}
            </span>
          </div>

          {expanded && (
            <div className="mt-1.5 space-y-1.5">
              <div className="rounded bg-stone-900 border border-stone-800 px-2.5 py-1.5">
                <div className="text-[10px] text-stone-600 uppercase tracking-wide mb-0.5 font-mono">Input</div>
                <div className="text-[11px] text-stone-400 font-mono leading-relaxed">
                  {toolCall.inputSummary}
                </div>
              </div>
              {hasResult && (
                <div className="rounded bg-stone-900 border border-emerald-900/30 px-2.5 py-1.5">
                  <div className="text-[10px] text-stone-600 uppercase tracking-wide mb-0.5 font-mono">Result</div>
                  <div className="text-[11px] text-emerald-300/70 font-mono leading-relaxed">
                    {toolCall.result}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </button>
    </div>
  );
}
