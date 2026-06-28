import { formatStatusLabel } from '../utils/dataProcessing';
import EmptyState from './EmptyState';

const STATUS_STYLES = {
  RECRUITING: 'bg-green-100 text-green-700',
  ACTIVE_NOT_RECRUITING: 'bg-sky-100 text-sky-700',
  COMPLETED: 'bg-slate-100 text-slate-600',
  TERMINATED: 'bg-red-100 text-red-700',
  WITHDRAWN: 'bg-red-100 text-red-700',
  SUSPENDED: 'bg-amber-100 text-amber-700',
  NOT_YET_RECRUITING: 'bg-indigo-100 text-indigo-700',
};

function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-500';
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {formatStatusLabel(status)}
    </span>
  );
}

export default function TrialsTable({ rows }) {
  return (
    <div className="card overflow-hidden">
      <h3 className="text-sm font-semibold text-slate-700">Recently updated trials</h3>
      <p className="text-xs text-slate-400 mb-3">
        What is moving right now — click a row to open the study on ClinicalTrials.gov.
      </p>

      {rows.length === 0 ? (
        <EmptyState label="No trials to display." />
      ) : (
        <div className="overflow-x-auto -mx-5">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-400 border-b border-slate-200">
                <th className="px-5 py-2 font-medium">Study</th>
                <th className="px-3 py-2 font-medium">Sponsor</th>
                <th className="px-3 py-2 font-medium">Phase</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-5 py-2 font-medium whitespace-nowrap">Last update</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.nctId}
                  onClick={() =>
                    r.nctId &&
                    window.open(
                      `https://clinicaltrials.gov/study/${r.nctId}`,
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3 max-w-md">
                    <span className="block font-medium text-slate-700 line-clamp-2">
                      {r.title}
                    </span>
                    <span className="text-xs text-slate-400">{r.nctId}</span>
                  </td>
                  <td className="px-3 py-3 text-slate-600 max-w-[12rem] truncate" title={r.sponsor}>
                    {r.sponsor}
                  </td>
                  <td className="px-3 py-3 text-slate-600 whitespace-nowrap">{r.phase}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-5 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                    {r.lastUpdate ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
