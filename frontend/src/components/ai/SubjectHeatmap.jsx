import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';

function heatColor(score) {
  if (score >= 75) return '#27845D';
  if (score >= 60) return '#356B9A';
  if (score >= 45) return '#D69E36';
  return '#C74646';
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;

  return (
    <div className="rounded-md border border-[#E2E8F0] bg-white p-3 text-xs shadow-elevated">
      <p className="mb-1 font-semibold text-[#172B45]">
        <span className="font-mono">{d.code}</span> — {d.name}
      </p>
      <p className="text-[#475569]">
        Average: <span className="font-mono font-semibold text-[#172B45]">{d.avg_percentage}%</span>
      </p>
      <p className="text-[#475569]">
        Pass rate: <span className="font-mono font-semibold text-[#27845D]">{d.pass_rate}%</span>
      </p>
      <p className="text-[#475569]">
        Failures: <span className="font-mono font-semibold text-[#C74646]">{d.failure_count}</span>
      </p>
      <p className="text-[#475569]">
        Difficulty:{' '}
        <span className="font-semibold" style={{ color: heatColor(d.heatScore) }}>
          {d.difficultyLabel}
        </span>
      </p>
    </div>
  );
}

function DifficultyLegend() {
  const items = [
    { label: 'High Failure Risk (<45)', color: '#C74646' },
    { label: 'Moderate (45–59)', color: '#D69E36' },
    { label: 'Good (60–74)', color: '#356B9A' },
    { label: 'Strong (75+)', color: '#27845D' },
  ];
  return (
    <div className="mb-4 flex flex-wrap gap-4">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
          <span className="text-xs text-[#64748B]">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function SubjectHeatmap({ data = [], loading = false, height = 300 }) {
  if (loading) {
    return (
      <div className="space-y-2.5">
        {[68, 82, 54, 76, 62].map((w, i) => (
          <div key={i} className="shimmer h-7 rounded bg-[#E2E8F0]" style={{ width: `${w}%` }} />
        ))}
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-md border border-dashed border-[#CBD5E1] bg-[#F8FAFC]">
        <p className="text-sm text-[#64748B]">No subject analytics data available</p>
      </div>
    );
  }

  const chartData = [...data]
    .sort((a, b) => Number(a.avg_percentage) - Number(b.avg_percentage))
    .slice(0, 15)
    .map((d) => ({
      ...d,
      avg_percentage: Number(d.avg_percentage),
      pass_rate: Number(d.pass_rate),
      heatScore: Number(d.heatScore),
    }));

  return (
    <div>
      <DifficultyLegend />
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fill: '#64748B', fontSize: 11 }}
            axisLine={{ stroke: '#E2E8F0' }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="code"
            width={72}
            tick={{ fill: '#172B45', fontSize: 11, fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F8FAFC' }} />
          <ReferenceLine x={40} stroke="#C74646" strokeDasharray="3 3" strokeOpacity={0.6} />
          <ReferenceLine x={60} stroke="#D69E36" strokeDasharray="3 3" strokeOpacity={0.6} />
          <Bar dataKey="avg_percentage" radius={[0, 4, 4, 0]} maxBarSize={20}>
            {chartData.map((entry) => (
              <Cell key={entry.code} fill={heatColor(entry.heatScore)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
