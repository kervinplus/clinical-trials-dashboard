import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from 'recharts';
import EmptyState from './EmptyState';

const PHASE_COLORS = {
  'Early Phase 1': '#93C5FD',
  'Phase 1': '#60A5FA',
  'Phase 2': '#3B82F6',
  'Phase 3': '#1B3A5C',
  'Phase 4': '#0EA5E9',
  'N/A': '#CBD5E1',
  'Not Specified': '#E2E8F0',
};

export default function PhaseChart({ data }) {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-slate-700">Trials by phase</h3>
      <p className="text-xs text-slate-400 mb-3">
        Maturity of the space — is it early-stage or already in Phase 3/4?
      </p>
      {data.length === 0 ? (
        <EmptyState label="No phase data for this query." />
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#64748b' }}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={50}
            />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: '#f8fafc' }}
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.label} fill={PHASE_COLORS[entry.label] ?? '#3B82F6'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
