export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="mt-4 rounded-lg border border-red-900/50 bg-red-950/20 px-4 py-3 flex items-start gap-3">
      <span className="text-red-400 text-sm mt-0.5 flex-shrink-0">⚠</span>
      <div>
        <div className="text-xs font-semibold text-red-300 mb-0.5 uppercase tracking-wide">Run Failed</div>
        <p className="text-[12px] text-red-300/70 leading-relaxed">{message}</p>
      </div>
    </div>
  );
}
