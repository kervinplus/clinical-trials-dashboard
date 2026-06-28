import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import EmptyState from './EmptyState';

// Bonus view: trial-start activity over time. Answers "is this space growing?"
export default function TimelineChart({ data }) {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-slate-700">Trial starts over time</h3>
      <p className="text-xs text-slate-400 mb-3">
        New trials started per quarter — is activity in this space accelerating?
      </p>
      {data.length === 0 ? (
        <EmptyState label="No start-date data for this query." />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="period"
              tick={{ fontSize: 11, fill: '#64748b' }}
              interval="preserveStartEnd"
              angle={-15}
              textAnchor="end"
              height={50}
            />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#0EA5E9"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#1B3A5C' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
