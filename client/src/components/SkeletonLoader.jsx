const SkeletonLoader = ({ rows = 3, className = '' }) => (
  <div className={`animate-pulse space-y-3 ${className}`}>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-4 bg-gray-200 rounded w-full" style={{ width: `${100 - i * 15}%` }} />
    ))}
  </div>
);

export const SkeletonCard = () => (
  <div className="card p-4 animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
    <div className="h-3 bg-gray-200 rounded w-2/3" />
  </div>
);

export const SkeletonKanban = () => (
  <div className="flex gap-4 overflow-x-auto pb-4">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="flex-shrink-0 w-72">
        <div className="h-10 bg-gray-200 rounded-lg mb-3 animate-pulse" />
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    ))}
  </div>
);

export default SkeletonLoader;
