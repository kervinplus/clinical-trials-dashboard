import { formatNumber } from '../utils/dataProcessing';

const CARDS = [
  {
    key: 'active',
    label: 'Active trials',
    hint: 'Recruiting + Active (not recruiting)',
    accent: 'text-navy',
  },
  {
    key: 'recruiting',
    label: 'Recruiting now',
    hint: 'Open to enrollment today',
    accent: 'text-recruiting',
  },
  {
    key: 'recent',
    label: 'New (last 90 days)',
    hint: 'Started in the past quarter',
    accent: 'text-sky',
  },
  {
    key: 'enrollment',
    label: 'Total enrollment',
    hint: 'Sum of target participants',
    accent: 'text-slate-700',
  },
];

export default function KPICards({ kpis }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {CARDS.map((c) => (
        <div key={c.key} className="card">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            {c.label}
          </p>
          <p className={`mt-2 text-3xl font-extrabold tabular-nums ${c.accent}`}>
            {formatNumber(kpis[c.key] ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-400">{c.hint}</p>
        </div>
      ))}
    </div>
  );
}
