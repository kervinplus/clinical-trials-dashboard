// Shown inside a card when a particular view has no data to render,
// so the user sees a clear message instead of an empty chart axis.

export default function EmptyState({ label = 'No data available.' }) {
  return (
    <div className="flex flex-col items-center justify-center h-56 text-center">
      <div className="text-2xl mb-2 opacity-60" aria-hidden>📭</div>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}
