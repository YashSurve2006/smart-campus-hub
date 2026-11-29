import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-[#E2E8F0] bg-white p-2.5 text-xs shadow-elevated">
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-semibold">
          {p.name}: <span className="font-mono">{Number(p.value).toFixed(1)}%</span>
        </p>
      ))}
    </div>
  );
}

export function PerformanceRadar({
  data = [],
  loading = false,
  height = 280,
  showBenchmark = false,
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ height }}>
        <div className="shimmer h-40 w-40 rounded-full bg-[#E2E8F0]" />
      </div>
    );
  }

  if (!data.length) {
    return (
      <div
        className="flex items-center justify-center rounded-md border border-dashed border-[#CBD5E1] bg-[#F8FAFC]"
        style={{ height }}
      >
        <p className="text-sm text-[#64748B]">No subject performance data available</p>
      </div>
    );
  }

  const displayData = data.slice(0, 8).map((d) => ({
    subject: d.subject?.length > 8 ? d.subject.slice(0, 8) : d.subject,
    marks: Number(d.marks || 0),
    benchmark: Number(d.benchmark || 60),
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={displayData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
        <PolarGrid stroke="#E2E8F0" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: '#172B45', fontSize: 11, fontWeight: 600 }}
        />
        <PolarRadiusAxis
          domain={[0, 100]}
          tick={{ fill: '#64748B', fontSize: 10 }}
          axisLine={false}
          tickCount={4}
        />

        {showBenchmark && (
          <Radar
            name="Benchmark"
            dataKey="benchmark"
            stroke="#64748B"
            fill="#64748B"
            fillOpacity={0.08}
            strokeDasharray="4 4"
          />
        )}

        <Radar
          name="Performance"
          dataKey="marks"
          stroke="#356B9A"
          fill="#356B9A"
          fillOpacity={0.2}
          strokeWidth={2}
          dot={{ fill: '#172B45', r: 3 }}
          activeDot={{ fill: '#356B9A', r: 5, strokeWidth: 0 }}
        />

        <Tooltip content={<CustomTooltip />} />
        {showBenchmark && <Legend wrapperStyle={{ fontSize: 12, color: '#64748B' }} />}
      </RadarChart>
    </ResponsiveContainer>
  );
}
