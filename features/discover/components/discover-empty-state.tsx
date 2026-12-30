
import { 
  Search, 
  SearchX, 
} from "lucide-react";

/**
 * The props for the DiscoverEmptyState component.
 * @param variant - The variant of the empty state.
 * @param categoryLabel - The label of the category.
 */
interface DiscoverEmptyStateProps {
  variant: "idle" | "no-results";
  categoryLabel?: string;
};

/**
 * The DiscoverEmptyState component.
 * This is used to display an empty state for the Discover component.
 * @param props - The props for the component.
 * @returns The DiscoverEmptyState component.
 */
export function DiscoverEmptyState({
  variant,
  categoryLabel,
}: DiscoverEmptyStateProps) {
  // Get the variant.
  const isIdle = variant === "idle";

  // Get the icon.
  const Icon = isIdle 
                ? Search 
                : SearchX;

  // Get the title.
  const title = isIdle 
                 ? "What would you like to discover?"
                 : `No ${categoryLabel?.toLowerCase()} results found`;

  // Get the description.
  const description = isIdle
                       ? "Search technology stories, github developers, or gerographic locations."
                       : "Try a different search term to find more results.";

  // Return the DiscoverEmptyState component.
  return (
    <div
      className="
        flex
        flex-col
        items-center
        gap-3
        rounded-lg
        border
        border-dashed
        border-border
        px-6
        py-10
        text-center
      "
    >
      <div
        className="
          flex
          size-12
          items-center
          justify-center
          rounded-full
          bg-muted
        "
      >
        <Icon
          aria-hidden="true"
          className="size-6 text-muted-foreground"
        />
      </div>

      <p className="font-semibold">
        {title}
      </p>

      <p className="max-w-md text-sm text-muted-description">
        {description}
      </p>
    </div>
  );
};















