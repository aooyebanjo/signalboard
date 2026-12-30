
import { 
  AlertCircle, 
  RefreshCw, 
} from "lucide-react";

/**
 * The function to get the Discover error details.
 * This is used to get the error details for the Discover component.
 * @param error - The error to get the details for.
 * @returns The Discover error details.
 */
import { 
  getDiscoverErrorDetails, 
} from "../utils/get-discover-error-details";

/**
 * The props for the DiscoverErrorState component.
 * @param error - The error to display.
 * @param onRetry - The function to call when the user wants to retry the request.
 * @param isRetrying - Whether the request is currently being retried.
 * @param context - The context of the error.
 */
interface DiscoverErrorStateProps {
  error: unknown;
  onRetry: () => void;
  isRetrying?: boolean;
  context?: "initial" | "pagination" | "refresh";
};

/**
 * The DiscoverErrorState component.
 * This is used to display an error state for the Discover component.
 * @param props - The props for the component.
 * @returns The DiscoverErrorState component.
 */
export function DiscoverErrorState({
  error,
  onRetry,
  isRetrying,
  context,
}: DiscoverErrorStateProps) {
  // Get the error details.
  const {
    title,
    description,
    canRetry,
  } = getDiscoverErrorDetails(error);

  // Get the context message.
  const contextMessage = 
    context === "pagination"
      ? "Previously loaded results are still available."
      : context === "refresh"
         ? "Showing previously loaded results."
         : null;

  // Return the DiscoverErrorState component.
  return (
    <div className="space-y-3 rounded-lg border border-red-500 border-border p-4">
      <div
        role="alert"
        className="flex items-start gap-3"
      >
        <AlertCircle
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-destructive text-red-500"
        />

        <div className="space-y-1">
          <p className="font-medium">
            {title}
          </p>

          <p className="text-sm text-muted-foreground">
            {description}
          </p>

          {contextMessage && (
            <p className="text-sm text-muted-foreground">
              {contextMessage}
            </p>
          )}
        </div>
      </div>

      {canRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="
            inline-flex 
            items-center 
            gap-2 
            rounbded-md 
            border 
            border-border 
            px-4 
            py-2 
            text-sm 
            font-medium 
            hover:bg-muted 
            focus-visible:ring2 
            focus-visible:ring-ring 
            disabled:cursor-not-allowed 
            disabled:opacity-50"
        >
          <RefreshCw
            aria-hidden="true"
            className={
              isRetrying 
                ? "size-4 motion-safe:animate-spin" 
                : "size-4"
            }
          />

          {
            isRetrying 
              ? "Retrying..." 
              : "Try again"
          }
        </button>
      )}
    </div>
  );
};












