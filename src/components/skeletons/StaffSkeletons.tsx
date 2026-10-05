import { Skeleton, SkeletonLine, SkeletonRegion } from '../ui/Skeleton';

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Generic staff-panel skeleton: title row, stat tiles, then list rows. */
export function StaffPageSkeleton() {
  return (
    <SkeletonRegion label="Loading staff panel" className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 sm:px-6">
      <div>
        <SkeletonLine lh="h-7" w="w-48" />
        <SkeletonLine lh="h-4" w="w-32" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {times(4).map((i) => (
          <div key={i} className="flex items-center gap-4 rounded-[10px] border border-primary/[0.08] bg-white p-5">
            <Skeleton className="size-10 rounded-[10px]" />
            <div className="flex-1">
              <SkeletonLine lh="h-8" w="w-16" />
              <SkeletonLine lh="h-[13.5px]" w="w-24" />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {times(6).map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-[10px] border border-primary/[0.08] bg-white p-4">
            <Skeleton className="h-5 w-14 rounded-full" />
            <div className="flex-1">
              <SkeletonLine lh="h-5" w="w-1/2" />
              <SkeletonLine lh="h-[18px]" w="w-1/3" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}
