// Friendly error panel with a retry action, shown when the API call fails.

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="card flex flex-col items-center text-center py-12">
      <div className="text-4xl mb-3" aria-hidden>⚠️</div>
      <h2 className="text-lg font-semibold text-slate-800 mb-1">
        No pudimos cargar los datos en vivo
      </h2>
      <p className="text-sm text-slate-500 max-w-md mb-5">
        {message || 'Algo salió mal al consultar ClinicalTrials.gov.'}
      </p>
      <button
        onClick={onRetry}
        className="bg-navy text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-navy/90 transition-colors"
      >
        Reintentar
      </button>
    </div>
  );
}
