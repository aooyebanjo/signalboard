
import { Suspense } from "react";

/**
 * DiscoverPageClient component to search for stories, developers, and locations
 */
import { 
  DiscoverPageClient, 
} from "@/features/discover/components/discover-page-client";

/**
 * React component for the DiscoverPage component
 */
export default function DiscoverPage() {

  /**
   * Return the DiscoverPageClient component with the initial query and category
   */
  return (
    <Suspense fallback={<p>Loading Discover Page...</p>}>
      <DiscoverPageClient />
    </Suspense>
  );
}
