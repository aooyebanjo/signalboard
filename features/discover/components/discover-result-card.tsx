"use client";

import Link from "next/link";

import { 
  ArrowUp, 
  ArrowUpRight, 
  MessageSquare, 
  MapPin, 
  UserRound, 
} from "lucide-react"

/**
 * Retrieving the DiscoverResult type from the discover feature for each particular discover category: technology, developer, location
 */
import { 
  DiscoverResult, 
} from "@/features/discover/types/discover";

/**
 * Props for the DiscoverResultCard component: result - The DiscoverResult to display
 */
interface DiscoverResultCardProps {
  result: DiscoverResult;
};

/**
 * The class name for the card
 * @type {string}
 */
const cardClassName = `
  flex
  h-full
  flex-col
  gap-3
  rounded-lg
  border
  border-border
  p-4
  transition-colors
  hover:bg-muted/30
`;

/**
 * The class name for the link
 * @type {string}
 */
const linkClassName = `
  mt-auto
  inline-flex
  w-fit
  items-center
  gap-1
  rounded-sm
  text-sm
  font-medium
  underline-offset-2
  hover:underline
  focus-visible:ring-2
  focus-visible:ring-ring
`;

/**
 * The DiscoverResultCard component
 * @param result - The DiscoverResult to display
 * @returns The DiscoverResultCard component
 */
export function DiscoverResultCard({ 
  result 
}: DiscoverResultCardProps) {
  switch (result.type) {
    // Displaying the technology result for each particular technology story
    case "technology":
      return (
        <article className={cardClassName}>
          <p className="text-xs text-muted-foreground">
            Technology
          </p>

          <h2 className="break-word font-semibold">
            {result.title}
          </h2>

          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <ArrowUp
                aria-hidden="true"
                className="size-4"
              />

              <span className="sr-only">
                Score:
              </span>

              {result.score}
            </span>

            <span className="flex items-center gap-1 text-sm text-muted-foregrounbd">
              <MessageSquare
                aria-hidden="true"
                className="size-4"
              />

              <span className="sr-only">
                Comments:
              </span>

              {result.commentCount}
            </span>
          </div>

          <Link
            href={`/technology/${result.id}`}
            aria-label={`View story: ${result.title}`}
            className={linkClassName}
          >
            View Story

            <ArrowUpRight
              aria-hidden="true"
              className="size-4"
            />
          </Link>
        </article>
      );

    // Displaying the developer result for each particular developer
    case "developer":
      return (
        <article className={cardClassName}>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
              <UserRound
                aria-hidden="true"
                className="size-5 text-muted-foreground"
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                Developer
              </p>

              <h3 className="break-word font-semibold">
                {result.username}
              </h3>
            </div>
          </div>

          {result.bio && (
            <p className="mt-2 text-sm">
              {result.bio}
            </p>
          )}

          <Link
            href={`/developers?username=${encodeURIComponent(result.username)}`}
            aria-label={`View developer: ${result.username}`}
            className={linkClassName}
          >
            View Developer

            <ArrowUpRight
              aria-hidden="true"
              className="size-4"
            />
          </Link>
        </article>
      );

    // Displaying the location result for each particular location
    case "location":
      return (
        <article className={cardClassName}>
          <div className="flex items-center gap-3">
            <MapPin
              aria-hidden="true"
              className="mt-1 size-5 shrink-0 text-muted-foreground"
            />

            <div className="min-w-0 space-y-1">
              <p className="text-xs text-muted-foreground">
                Location
              </p>

              <h3 className="mt-2 font-semibold">
                {result.name}
              </h3>
            </div>
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            {result.formattedAddress}
          </p>

          <Link
            href={`/locations?lat=${result.latitude}&lng=${result.longitude}`}
            aria-label={`View location: ${result.name}`}
            className={linkClassName}
          >
            View Location

            <ArrowUpRight
              aria-hidden="true"
              className="size-4"
            />
          </Link>
        </article>
      );
    // Displaying the default result if no result is found
    default:
      return <div>No result found</div>;
  }
};
