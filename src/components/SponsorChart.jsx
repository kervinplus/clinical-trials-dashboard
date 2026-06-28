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

const SPONSOR_COLORS = {
  Industry: '#1B3A5C',
  'Academic / Gov': '#0EA5E9',
  Other: '#22C55E',
  'Not Specified': '#CBD5E1',
};

export default function SponsorChart({ data }) {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-slate-700">Trials by sponsor type</h3>
      <p className="text-xs text-slate-400 mb-3">
        Who is funding this space — pharma/industry or academic & government?
      </p>
      {data.length === 0 ? (
        <EmptyState label="No sponsor data for this query." />
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart
            layout="vertical"
            data={data}
            margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
            <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="group"
              tick={{ fontSize: 11, fill: '#64748b' }}
              width={100}
            />
            <Tooltip
              cursor={{ fill: '#f8fafc' }}
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
            />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {data.map((entry) => (
                <Cell key={entry.group} fill={SPONSOR_COLORS[entry.group] ?? '#0EA5E9'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
