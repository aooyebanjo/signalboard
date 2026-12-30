/**
 * A skeleton component for the discover results section.
 * This is used to show a loading state for the discover results section.
 */
import { 
  DiscoverResultSkeleton, 
} from "./discover-result-skeleton";
/**
 * The category of the discover results.
 * This is used to determine the type of results to show.
 */
import { 
  DiscoverSourceCategory, 
} from "../types/discover";

/**
 * The props for the discover results skeleton component.
 * This is used to determine the type of results to show and the number of results to show.
 */
interface DiscoverResultsSkeletonProps {
  category: DiscoverSourceCategory;
  count?: number;
};

/**
 * The discover results skeleton component.
 * This is used to show a loading state for the discover results section.
 * @param category - The category of the discover results.
 * @param count - The number of results to show.
 * @returns The discover results skeleton component.
 */
export function DiscoverResultsSkeleton({
  category,
  count = 4,
}: DiscoverResultsSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className="grid md:grid-cols-2 gap-4"
    >
      {Array.from(
        {length: count},
        (_, index) => (
          <DiscoverResultSkeleton
            key={index}
            category={category}
          />
        ),
      )}
    </div>
  );
};











