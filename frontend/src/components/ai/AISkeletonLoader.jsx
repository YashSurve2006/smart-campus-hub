function Pulse({ className }) {
  return <div className={`shimmer rounded bg-[#E2E8F0] ${className}`} />;
}

export function AIMetricSkeleton() {
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <Pulse className="h-3 w-20" />
        <Pulse className="h-8 w-8 rounded-md" />
      </div>
      <Pulse className="mb-2 h-8 w-24" />
      <Pulse className="h-3 w-16" />
    </div>
  );
}

export function AIMetricGridSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(count)].map((_, i) => (
        <AIMetricSkeleton key={i} />
      ))}
    </div>
  );
}

export function AIInsightListSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4">
          <Pulse className="h-9 w-9 shrink-0 rounded-md" />
          <div className="flex-1 space-y-2">
            <Pulse className="h-3.5 w-32" />
            <Pulse className="h-3 w-full" />
            <Pulse className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AIChartSkeleton({ height = 280 }) {
  return (
    <div
      className="flex items-end gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 pb-4 pt-6"
      style={{ height }}
    >
      {[45, 70, 55, 85, 40, 65, 90, 50, 75, 60].map((h, i) => (
        <div
          key={i}
          className="shimmer flex-1 rounded-t bg-[#E2E8F0]"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

export function AITableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-card">
      <div className="flex gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
        {[...Array(cols)].map((_, i) => (
          <Pulse key={i} className="h-3 flex-1" />
        ))}
      </div>
      {[...Array(rows)].map((_, r) => (
        <div key={r} className="flex gap-4 border-b border-[#E2E8F0] px-5 py-3.5">
          {[...Array(cols)].map((_, c) => (
            <Pulse key={c} className="h-3 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function AIDashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-[#E2E8F0] pb-4">
        <Pulse className="h-3.5 w-40" />
        <Pulse className="h-8 w-72" />
        <Pulse className="h-3.5 w-60" />
      </div>
      <AIMetricGridSkeleton count={4} />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-5">
          <Pulse className="h-4 w-32" />
          <AIChartSkeleton height={240} />
        </div>
        <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-5">
          <Pulse className="h-4 w-32" />
          <AIChartSkeleton height={240} />
        </div>
      </div>
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
        <Pulse className="mb-4 h-4 w-32" />
        <AIInsightListSkeleton count={3} />
      </div>
    </div>
  );
}
