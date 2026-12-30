/**
 * A skeleton component for a single discover result.
 * This is used to show a loading state for a single discover result.
 */
import { 
  DiscoverSourceCategory, 
} from "../types/discover";

/**
 * The props for the discover result skeleton component.
 * This is used to determine the type of result to show.
 */
interface DiscoverResultSkeletonProps {
  category: DiscoverSourceCategory;
};

/**
 * The discover result skeleton component.
 * This is used to show a loading state for a single discover result.
 * @param category - The category of the discover result.
 * This is used to determine the type of result to show.
 * @returns The discover result skeleton component.
 */
export function DiscoverResultSkeleton({
  category,
}: DiscoverResultSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className="space-y-3 rounded-lg border border-border p-4 motion-safe:animate-pulse"
    >
      {/* Developers Result Skeleton else Technologies or Locations Result Skeleton */}
      {(category === 'developers') 
        ? (
          <div className="flex items-center gap-3">
            <div className="size-10 shrink-0 rounded-full animate-pulse bg-slate-200" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-2/3 rounded animate-pulse bg-slate-200" />
              <div className="h-3 w-1/3 rounded animate-pulse bg-slate-200" />
            </div>
          </div>
        ) 
        : (
          <>
            <div className="h-3 w-20 rounded animate-pulse bg-slate-200" />

            <div className="h-5 w-5/6 rounded animate-pulse bg-slate-200" />
          </>
        )
      }

      <div className="h-3 w-full rounded animate-pulse bg-slate-200" />

      <div className="h-3 w-3/4 rounded animate-pulse bg-slate-200" />

      <div className="h-4 w-24 rounded animate-pulse bg-slate-200" />
    </div>
  );
};













