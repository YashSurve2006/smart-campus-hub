export function Skeleton({ className = '', rounded = 'rounded-md' }) {
  return (
    <div
      className={`shimmer relative overflow-hidden bg-[#E2E8F0] ${rounded} ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonLine({ width = 'w-full', className = '' }) {
  return <Skeleton className={`h-3.5 ${width} ${className}`} rounded="rounded" />;
}

export function SkeletonIcon({ size = 'h-9 w-9', className = '' }) {
  return <Skeleton className={`${size} ${className}`} rounded="rounded-md" />;
}

export function CardSkeleton({ className = '' }) {
  return (
    <div className={`rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-card ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2.5">
          <SkeletonLine width="w-24" />
          <Skeleton className="mt-2 h-8 w-32" />
          <SkeletonLine width="w-20" />
        </div>
        <SkeletonIcon className="shrink-0" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-card">
      <div className="flex gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
        {Array.from({ length: cols }).map((_, i) => (
          <SkeletonLine key={i} width="flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-t border-[#E2E8F0] px-4 py-3.5">
          <div className="flex flex-1 items-center gap-3">
            <SkeletonIcon size="h-8 w-8" />
            <div className="flex-1 space-y-1.5">
              <SkeletonLine width="w-32" />
              <SkeletonLine width="w-24" />
            </div>
          </div>
          {Array.from({ length: Math.max(0, cols - 1) }).map((_, c) => (
            <SkeletonLine key={c} width="flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = 240 }) {
  return (
    <div
      className="flex items-end gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 pb-4 pt-8"
      style={{ height }}
    >
      {[40, 65, 50, 80, 45, 70, 90, 55, 75, 60, 85, 50].map((h, i) => (
        <div
          key={i}
          className="shimmer flex-1 rounded-t bg-[#E2E8F0]"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-[#E2E8F0] pb-4">
        <SkeletonLine width="w-32" />
        <Skeleton className="h-8 w-64" />
        <SkeletonLine width="w-56" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-5">
          <SkeletonLine width="w-40" />
          <ChartSkeleton />
        </div>
        <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-5">
          <SkeletonLine width="w-40" />
          <ChartSkeleton />
        </div>
      </div>
      <TableSkeleton rows={4} cols={5} />
    </div>
  );
}
