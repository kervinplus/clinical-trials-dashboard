// Skeleton placeholders shown while live data is being fetched.

function SkeletonBox({ className = '' }) {
  return <div className={`skeleton rounded-lg ${className}`} />;
}

export default function LoadingState() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading live data">
      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card">
            <SkeletonBox className="h-3 w-24 mb-3" />
            <SkeletonBox className="h-8 w-20" />
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <SkeletonBox className="h-4 w-40 mb-4" />
          <SkeletonBox className="h-56 w-full" />
        </div>
        <div className="card">
          <SkeletonBox className="h-4 w-40 mb-4" />
          <SkeletonBox className="h-56 w-full" />
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <SkeletonBox className="h-4 w-48 mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonBox key={i} className="h-6 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
