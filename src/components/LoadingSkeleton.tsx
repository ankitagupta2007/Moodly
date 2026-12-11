export function LoadingSkeleton({ count = 6 }: { count?: number }) {
  const heights = ['h-64', 'h-80', 'h-56', 'h-72', 'h-60', 'h-76'];
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 space-y-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="break-inside-avoid rounded-2xl overflow-hidden bg-[#EFECE6] dark:bg-[#262320] animate-pulse"
        >
          <div className={`w-full ${heights[idx % heights.length]}`} />
          <div className="p-4 space-y-2">
            <div className="h-3.5 w-2/3 rounded bg-[#E2DDD5] dark:bg-[#322E2A]" />
            <div className="h-3 w-1/3 rounded bg-[#E8E3DC] dark:bg-[#2D2A26]" />
          </div>
        </div>
      ))}
    </div>
  );
}
