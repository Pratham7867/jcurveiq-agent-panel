export function EmptyState({ onStart }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      {/* Animated grid */}
      <div className="relative mb-8 w-24 h-24">
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 opacity-20">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="rounded-sm bg-stone-500"
              style={{
                animationName: 'pulse',
                animationDuration: `${1.5 + (i % 3) * 0.3}s`,
                animationTimingFunction: 'ease-in-out',
                animationIterationCount: 'infinite',
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl text-stone-700">◈</span>
        </div>
      </div>

      <h3 className="text-stone-400 text-sm font-semibold tracking-wide mb-1.5">
        No active run
      </h3>
      <p className="text-stone-600 text-xs leading-relaxed max-w-xs mb-6">
        Submit a research query to watch the agent pipeline execute in real time.
      </p>

      {onStart && (
        <button
          onClick={onStart}
          className="text-xs font-semibold px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition-colors"
        >
          Run demo →
        </button>
      )}
    </div>
  );
}
