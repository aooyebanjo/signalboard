# Discover — Multi-Source Search Architecture

## Table of Contents

- [Overview](#1-overview)
- [Feature Requirements](#2-feature-requirements)
- [Technology Stack](#3-technology-stack)
- [External Data Sources](#4-external-data-sources)
- [System Architecture](#5-system-architecture)
- [Directory Structure](#6-directory-structure)
- [Server and Client Component Boundaries](#7-server-and-client-component-boundaries)
- [Search State Management](#8-search-state-management)
- [Debouncing](#9-debouncing)
- [TanStack Query Architecture](#10-tanstack-query-architecture)
- [Pagination Strategy](#11-pagination-strategy)
- [Independent Multi-Source Queries](#12-independent-multi-source-queries)
- [Result Deduplication](#13-result-deduplication)
- [Internal API Contract](#14-internal-api-contract)
- [Runtime Validation](#15-runtime-validation)
- [Error Handling](#16-error-handling)
- [Retry Strategy](#17-retry-strategy)
- [Request Cancellation](#18-request-cancellation)
- [Loading and Error States](#19-loading-and-error-states)
- [Security Considerations](#20-security-considerations)
- [Performance Considerations](#21-performance-considerations)
- [Accessibility](#22-accessibility)
- [Testing Strategy](#23-testing-strategy)
- [Architectural Trade-Offs](#24-architectural-trade-offs)
- [Known Limitations and Future Improvements](#25-known-limitations-and-future-improvements)
- [Architectural Decision Records](#26-architectural-decision-records)

---

## 1. Overview

Discover is a unified multi-source search feature within SignalBoard
that enables users to retrieve technology news, developer profiles,
and geographic locations through a single interface.

The feature integrates multiple external APIs while providing a
consistent user experience through normalized data contracts,
independent query management, runtime validation, and structured
error handling.

The implementation emphasizes:

- Separation of concerns.
- Type safety.
- Runtime data validation.
- Resilient external API integration.
- Independent asynchronous state management.
- Performance optimization.
- Maintainability.
- Testability.
- Accessibility.

---

## 2. Feature Requirements

Discover supports the following functionality:

- Search across multiple external data sources.
- Filter results by category.
- Search across all supported categories simultaneously.
- Debounce search input.
- Synchronize committed search state with URL parameters.
- Restore search state after refreshing the page.
- Support browser Back and Forward navigation.
- Support category-specific pagination.
- Load additional results independently in the All category.
- Deduplicate results across retrieved pages.
- Cache previously retrieved search results.
- Cancel obsolete requests where supported.
- Handle upstream service failures gracefully.
- Display loading, empty, error, and recovery states.

---

## 3. Technology Stack

| Technology | Responsibility |
| --- | --- |
| Next.js App Router | Routing, page composition, and internal API endpoints |
| React | Component architecture and user interaction |
| TypeScript | Static type checking and application contracts |
| Tailwind CSS | Responsive styling and layout |
| TanStack Query v5 | Server state, caching, pagination, and retries |
| Zod | Runtime request and response validation |
| Vitest | Automated test execution |
| React Testing Library | Component behavior and interaction testing |
| V8 Coverage | Production code coverage measurement |
| Lucide React | Interface icons |

---

## 4. External Data Sources

Discover integrates three external data providers.

| Category | Provider | Data |
| --- | --- | --- |
| Technology | Hacker News via Algolia | Technology stories |
| Developers | GitHub Search API | GitHub user profiles |
| Locations | Geoapify | Geographic locations |

### 4.1. Technology

Technology search retrieves Hacker News stories through the
Algolia Hacker News Search API.

External endpoint:

`https://hn.algolia.com/api/v1/search`

The adapter normalizes story identifiers, titles, URLs,
scores, and comment counts.

### 4.2. Developers

Developer search retrieves GitHub user profiles through the
GitHub Search API.

External endpoint:

`https://api.github.com/search/users`

The adapter normalizes user identifiers, usernames, avatar URLs,
and profile URLs.

The GitHub user search response does not provide complete profile
information. Fields such as biography may require a separate
profile request and are represented as nullable values.

### 4.3. Locations

Location search retrieves geographic information through
the Geoapify Geocoding API.

External endpoint:

`https://api.geoapify.com/v1/geocode/search`

The adapter normalizes location identifiers, names,
formatted addresses, latitude, and longitude.

### 4.4. Data Normalization

Each external provider exposes a different response structure.

Discover isolates these differences within server-side adapters
and exposes a consistent application-level response contract.

This prevents presentation components from becoming tightly
coupled to external API response formats.

---

## 5. System Architecture

Discover follows a layered architecture.

```mermaid
flowchart TD
    A[User Interaction]
    B[Discover UI Components]
    C[URL State and Debouncing]
    D[TanStack Query Hooks]
    E[Client API Layer]
    F[Next.js Discover Route Handler]
    G[Request Validation]
    H[Technology Adapter]
    I[Developers Adapter]
    J[Locations Adapter]
    K[Upstream Fetch Utility]
    L[Hacker News API]
    M[GitHub API]
    N[Geoapify API]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G

    G --> H
    G --> I
    G --> J

    H --> K
    I --> K
    J --> K

    K --> L
    K --> M
    K --> N
```

### 5.1. Layer Responsibilities

| Layer | Responsibility |
| --- | --- |
| UI components | Presentation and user interaction |
| URL state hook | Search synchronization and browser navigation |
| Debounce hook | Delayed search commitment |
| Query hooks | Asynchronous server state management |
| Client API layer | Internal HTTP requests and response validation |
| Route handler | Request validation, dispatch, and error responses |
| Server adapters | External API integration and data normalization |
| Upstream fetch utility | Timeouts, cancellation, and error classification |
| Zod schemas | Runtime validation |
| TypeScript types | Compile-time application contracts |

Each layer has a distinct responsibility, allowing implementation
details to evolve without unnecessarily affecting unrelated layers.

---

## 6. Directory Structure

The main Discover implementation is organized as follows:

```text
signalboard/
├── app/
│   ├── discover/
│   │   └── page.tsx
│   │
│   └── api/
│       └── discover/
│           ├── route.ts
│           └── route.test.ts
│
├── features/
│   └── discover/
│       ├── api/
│       │   ├── discover.ts
│       │   ├── search-technology.ts
│       │   ├── search-developers.ts
│       │   └── search-locations.ts
│       │
│       ├── components/
│       │   ├── discover-category-filter.tsx
│       │   ├── discover-empty-state.tsx
│       │   ├── discover-error-state.tsx
│       │   ├── discover-page-client.tsx
│       │   ├── discover-result-card.tsx
│       │   ├── discover-result-page.tsx
│       │   ├── discover-result-section.tsx
│       │   ├── discover-result-skeleton.tsx
│       │   ├── discover-results-skeleton.tsx
│       │   ├── discover-results.tsx
│       │   └── discover-search-input.tsx
│       │
│       ├── errors/
│       │   └── discover-upstream-error.ts
│       │
│       ├── hooks/
│       │   ├── use-debounced-value.ts
│       │   ├── use-discover.ts
│       │   ├── use-discover-infinite.ts
│       │   └── use-discover-url-state.ts
│       │
│       ├── schemas/
│       │   ├── algolia-search.schema.ts
│       │   ├── discover-query.schema.ts
│       │   ├── discover-response.schema.ts
│       │   ├── geoapify-search.schema.ts
│       │   └── github-user-search.schema.ts
│       │
│       ├── types/
│       │   └── discover.ts
│       │
│       ├── utils/
│       │   ├── create-discover-error-response.ts
│       │   ├── discover-retry.ts
│       │   ├── fetch-upstream.ts
│       │   ├── flatten-discover-results.ts
│       │   └── get-discover-error-details.ts
│       │
│       └── test/
│
├── docs/
│   ├── features/
│   │   └── discover.md
│   └── adr/
│
└── README.md
```

This feature-based organization groups related components,
hooks, schemas, utilities, and tests within a dedicated
feature directory.

Route handler tests are colocated with their corresponding
Next.js route handlers.

---

## 7. Server and Client Component Boundaries

Discover uses the Next.js App Router and separates server-side
responsibilities from client-side interactivity.

### 7.1. Server Component

The Discover page is responsible for composing the feature
and establishing its Suspense boundary.

The page renders the interactive Discover Client Component.

### 7.2. Client Components

Client Components handle:

- Search input.
- Category selection.
- URL synchronization.
- TanStack Query hooks.
- Pagination interactions.
- Loading and error states.
- Result rendering.

### 7.3. Server-Only Modules

External API adapters and protected server utilities use:

```typescript
import "server-only";
```

This helps prevent server-only dependencies from being
accidentally imported into the client module graph.

### 7.4. Component Composition

Server Components can compose Client Components and pass
server-rendered content through children or other renderable props.

Client Components should not directly import server-only
components or modules.

### 7.5. Suspense

The Discover page uses a Suspense boundary around its
URL-dependent Client Component.

This supports Next.js prerendering requirements when using
the useSearchParams hook.

---

## 8. Search State Management

Discover separates search state into two distinct forms.

### 8.1. Draft Search State

Draft state represents the current value of the search input.

It updates immediately as the user types and provides a
responsive controlled-input experience.

### 8.2. Committed Search State

Committed state represents the normalized search parameters
stored in the URL.

The URL is the authoritative representation of committed
search state.

Example:

```text
/discover?q=react&category=technology&page=2
```

### 8.3. Supported URL Parameters

| Parameter | Description |
| --- | --- |
| q | Search text |
| category | Selected search category |
| page | Current page number |

Default values may be omitted from the URL.

### 8.4. Browser History

Discover uses different browser history operations depending
on the interaction.

| Interaction | History behavior |
| --- | --- |
| Debounced search input | Replace the current history entry |
| Category selection | Create a new history entry |
| Pagination | Create a new navigation entry |
| Browser Back or Forward | Restore committed search state |

Changing the search query or category resets pagination.

### 8.5. Benefits

URL-based state provides:

- Deep linking.
- Shareable search URLs.
- Search restoration after refreshing.
- Browser history integration.
- Reduced need for a separate global state store.

---

## 9. Debouncing

Discover uses a 400-millisecond debounce duration for
search input.

Debouncing delays the commitment of a search query until
the user stops typing for the configured duration.

```mermaid
sequenceDiagram
    participant U as User
    participant I as Search Input
    participant D as Debounce
    participant Q as Query Management

    U->>I: Type r
    I->>D: Schedule update
    U->>I: Type re
    I->>D: Cancel and reschedule
    U->>I: Type react
    I->>D: Cancel and reschedule
    Note over D: Wait 400 milliseconds
    D->>Q: Commit react
    Q->>Q: Resolve cache or fetch results
```

### 9.1. Benefits

- Reduces unnecessary search requests.
- Reduces external API consumption.
- Improves input responsiveness.
- Reduces unnecessary query execution.

### 9.2. Cleanup

Pending debounce operations are canceled when appropriate,
including relevant state changes and component cleanup.

This prevents obsolete scheduled updates from interfering
with newer user interactions.

Debouncing and request cancellation address different concerns.

Debouncing reduces how frequently requests are initiated,
while cancellation attempts to stop work that has already begun.

---

## 10. TanStack Query Architecture

TanStack Query manages Discover's asynchronous server state.

### 10.1. Regular Queries

Regular queries support individual category views.

The query key includes the category, normalized search query,
and page number.

```typescript
[
  "discover",
  category,
  normalizedQuery,
  page
]
```

Including these values in the query key separates cached data
belonging to different search parameters.

### 10.2. Infinite Queries

Infinite queries support independent progressive loading
within the All category.

```typescript
[
  "discover",
  "infinite",
  category,
  normalizedQuery
]
```

The page number is managed internally through page parameters
rather than being included in the infinite-query key.

Regular and infinite queries use separate key namespaces
because their cached data structures differ.

### 10.3. Query Configuration

| Configuration | Value |
| --- | --- |
| staleTime | 60 seconds |
| gcTime | 5 minutes |
| Initial page | 1 |
| Automatic fetching | Enabled for non-empty normalized searches |
| Automatic retries | Error-dependent |
| Cancellation | AbortSignal propagation |

### 10.4. Data Freshness

The staleTime configuration determines how long successfully
retrieved data remains fresh.

Fresh cached data can normally be reused without triggering
an automatic refetch.

### 10.5. Garbage Collection

The gcTime configuration determines how long an inactive
query remains in the cache before becoming eligible for
garbage collection.

Data freshness and cache lifetime are independent concepts.

A query can contain stale data while remaining available
in the cache.

### 10.6. Query Isolation

Query keys prevent different search requests from sharing
the same cache entry.

For example, results for react and typescript are associated
with different query keys.

Request cancellation is therefore not the sole mechanism
preventing outdated results from replacing the currently
selected search results.

---

## 11. Pagination Strategy

Discover uses category-specific pagination strategies
because the external APIs have different pagination contracts.

| Category | Individual category view | All category view |
| --- | --- | --- |
| Technology | Previous and Next | Load More |
| Developers | Previous and Next | Load More |
| Locations | Single page | Single page |

### 11.1. Technology Pagination

The Algolia Hacker News Search API uses zero-based page numbers.

Discover uses one-based page numbers internally.

The adapter performs the necessary conversion:

```typescript
const upstreamPage = page - 1;
```

Additional page availability is determined using the upstream
pagination metadata.

### 11.2. Developers Pagination

GitHub Search uses one-based page numbers.

Discover uses a page size of 10 and respects GitHub Search's
1,000-result retrieval limit.

This produces a maximum supported page number of 100.

The adapter uses pagination metadata from the GitHub response
and applies the maximum page constraint.

### 11.3. Locations Pagination

Locations uses a single-page search response.

Pagination controls are not displayed for location searches.

Requests for unsupported location pages are rejected by
the internal API.

### 11.4. Infinite Query Pagination

Infinite queries retrieve the next page using the normalized
nextCursor value returned by the internal API.

The cursor represents the next page number as a string.

Before requesting another page, the query verifies that
the next page parameter is valid and progresses beyond
the previous page.

This helps prevent invalid or non-progressing pagination.

The current implementation uses page-number continuation
rather than opaque database cursor pagination.

---

## 12. Independent Multi-Source Queries

The All category uses independent queries for Technology,
Developers, and Locations.

```mermaid
flowchart TD
    A[Discover All Category]
    B[Technology Query]
    C[Developers Query]
    D[Locations Query]
    E[Technology Results]
    F[Developers Results]
    G[Locations Results]

    A --> B
    A --> C
    A --> D

    B --> E
    C --> F
    D --> G
```

Each category maintains its own:

- Query key.
- Cached data.
- Loading state.
- Error state.
- Retry behavior.
- Pagination state.

### 12.1. Fault Isolation

Independent queries allow successful categories to remain
usable when another category encounters an error.

For example, a GitHub rate-limit error does not necessarily
prevent Hacker News or location results from being displayed.

### 12.2. Aggregate API Operation

The internal API also supports an aggregate All request.

The aggregate operation uses Promise.all to retrieve
the three data sources concurrently.

If one operation rejects, the aggregate promise rejects.

Promise.all does not automatically cancel the remaining
operations.

The aggregate endpoint retains an all-or-nothing response
contract, while the All category interface uses independent
queries to provide greater fault isolation.

### 12.3. Trade-Offs

Independent queries improve progressive rendering and
fault isolation but introduce additional browser-to-server
requests and query cache entries.

---

## 13. Result Deduplication

Infinite-query responses contain multiple retrieved pages.

Discover flattens these pages into a single collection
for presentation.

A Map-based utility removes duplicate results using a
composite identifier consisting of:

- Result category.
- Result identifier.

Conceptual composite key:

```typescript
const key = `${result.type}:${result.id}`;
```

Using a composite key prevents unrelated result categories
with identical identifiers from being treated as duplicates.

The first encountered result is retained.

The deduplication process has expected linear time complexity
relative to the number of input results, with additional
memory proportional to the number of unique results.

Derived flattened results are memoized where appropriate
to avoid unnecessary recalculation during rendering.

---

## 14. Internal API Contract

Discover exposes the following internal endpoint:

```http
GET /api/discover
```

### 14.1. Query Parameters

| Parameter | Type | Required | Default |
| --- | --- | --- | --- |
| q | string | Yes | None |
| category | string | No | all |
| page | positive integer | No | 1 |

Supported categories:

- all
- technology
- developers
- locations

The search query is trimmed and limited to 200 characters.

### 14.2. Example Requests

Technology:

```http
GET /api/discover?q=react&category=technology&page=2
```

Developers:

```http
GET /api/discover?q=octocat&category=developers&page=1
```

Locations:

```http
GET /api/discover?q=Washington&category=locations
```

Aggregate search:

```http
GET /api/discover?q=London&category=all
```

### 14.3. Successful Response

The normalized response contains:

| Property | Type | Description |
| --- | --- | --- |
| results | array | Normalized search results |
| hasMore | boolean | Whether another page is available |
| nextCursor | string or null | Next page continuation value |

Illustrative Technology response:

```json
{
  "results": [
    {
      "type": "technology",
      "id": "101",
      "title": "Understanding React Hooks",
      "url": "https://example.com/react-hooks",
      "score": 120,
      "commentCount": 30
    }
  ],
  "hasMore": true,
  "nextCursor": "3"
}
```

Illustrative Developers response:

```json
{
  "results": [
    {
      "type": "developers",
      "id": "201",
      "username": "octocat",
      "avatarUrl": "https://example.com/octocat.png",
      "profileUrl": "https://github.com/octocat",
      "bio": null
    }
  ],
  "hasMore": false,
  "nextCursor": null
}
```

Illustrative Locations response:

```json
{
  "results": [
    {
      "type": "locations",
      "id": "location-1",
      "name": "Washington",
      "formattedAddress": "Washington, DC, United States",
      "latitude": 38.8951,
      "longitude": -77.0364
    }
  ],
  "hasMore": false,
  "nextCursor": null
}
```

### 14.4. Discriminated Result Types

Discover represents normalized results using a TypeScript
discriminated union.

The type property identifies the result category.

This allows TypeScript to narrow the result type before
category-specific properties are accessed.

### 14.5. Pagination Constraints

- Technology supports positive page numbers.
- Developers supports pages 1 through 100.
- Locations supports page 1 only.
- Aggregate All requests support page 1 only.

Unsupported pagination requests return HTTP 400.

Aggregate responses return hasMore as false and nextCursor
as null because aggregate pagination is not supported.

### 14.6. Empty Responses

An empty search result is a valid successful response.

```json
{
  "results": [],
  "hasMore": false,
  "nextCursor": null
}
```

An empty result collection is not treated as an application error.

---

## 15. Runtime Validation

Discover uses Zod to validate data at application boundaries.

TypeScript provides compile-time type checking but does not
independently validate external data at runtime.

### 15.1. Validation Boundaries

```mermaid
flowchart TD
    A[Incoming Request]
    B[Request Schema Validation]
    C[External API Request]
    D[External Response Validation]
    E[Data Normalization]
    F[Internal Response Validation]
    G[Client Response Validation]
    H[UI Rendering]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

### 15.2. Request Validation

Incoming query parameters are validated before external
API adapters are invoked.

Validation includes:

- Required search text.
- Whitespace normalization.
- Maximum search length.
- Supported categories.
- Positive integer page numbers.

Additional category-specific pagination constraints are
enforced by the route handler.

### 15.3. External Response Validation

Each external provider has a dedicated response schema.

These schemas validate upstream data before it is normalized
into the Discover application contract.

### 15.4. Internal Response Validation

The normalized Discover response is validated before being
returned to the client.

The response schema verifies result structures and pagination
metadata consistency.

### 15.5. Client Response Validation

The client API layer validates successful responses before
returning data to TanStack Query.

This provides an additional runtime contract boundary.

---

## 16. Error Handling

Discover uses structured error handling to distinguish
between different failure conditions.

### 16.1. Upstream Error Classification

The DiscoverUpstreamError class represents classified
external service failures.

Error information can include:

- Source.
- Application error code.
- Error message.
- HTTP status.
- Original upstream status.
- Retry-After value.
- Original error cause.

Internal diagnostic information is not automatically
included in the client response.

### 16.2. Error Codes

| Error code | HTTP status | Description |
| --- | --- | --- |
| INVALID_SEARCH_PARAMS | 400 | Invalid request parameters |
| INVALID_PAGE | 400 | Unsupported pagination request |
| UPSTREAM_RATE_LIMITED | 429 | External API rate limit exceeded |
| REQUEST_ABORTED | 499 | Request cancellation |
| INTERNAL_SERVER_ERROR | 500 | Unexpected internal failure |
| UPSTREAM_REQUEST_FAILED | 502 | External API request rejected |
| UPSTREAM_NETWORK_ERROR | 502 | Upstream network failure |
| UPSTREAM_INVALID_RESPONSE | 502 | Classified invalid upstream response |
| UPSTREAM_UNAVAILABLE | 503 | External service unavailable |
| UPSTREAM_TIMEOUT | 504 | External request timed out |

HTTP 499 is used as a non-standard application convention
for representing canceled requests.

A disconnected client may never receive this response.

### 16.3. Structured Error Response

Illustrative upstream error response:

```json
{
  "error": "Search rate limit exceeded",
  "code": "UPSTREAM_RATE_LIMITED",
  "source": "github"
}
```

### 16.4. Retry-After

When available, upstream Retry-After information is propagated
through the internal HTTP response.

GitHub rate-limit reset information can also be used to
derive a retry interval where appropriate.

The current implementation does not automatically schedule
a retry based on the Retry-After value.

### 16.5. Unexpected Errors

Unexpected internal failures return a generic response.

```json
{
  "error": "Unable to complete search",
  "code": "INTERNAL_SERVER_ERROR"
}
```

This prevents internal exception details, stack traces,
and private configuration information from being exposed
through the API response.

---

## 17. Retry Strategy

Discover implements selective automatic retry behavior
through TanStack Query.

Not every failure should be retried.

### 17.1. Retryable Conditions

Examples of potentially transient failures include:

- Upstream service unavailability.
- Network failures.
- Upstream request timeouts.
- Unexpected server failures.

### 17.2. Non-Retryable Conditions

Automatic retries are excluded for conditions including:

- Request validation errors.
- Client-side Zod validation errors.
- Rate-limit errors.
- Classified invalid upstream responses.
- Classified upstream request failures.
- Request cancellation.
- AbortError exceptions.

### 17.3. Retry Limit

Retryable requests support a maximum of two automatic
retries after the initial attempt.

This limits unnecessary repeated requests.

### 17.4. Exponential Backoff

The retry delay increases exponentially and is capped
at 10 seconds.

Conceptual implementation:

```typescript
Math.min(1000 * 2 ** attemptIndex, 10000);
```

| Retry attempt index | Delay |
| --- | --- |
| 0 | 1 second |
| 1 | 2 seconds |
| 2 | 4 seconds |
| 3 | 8 seconds |
| 4 | 10 seconds |

The table illustrates the delay formula.

The current two-retry limit normally uses only the first
two retry delays.

---

## 18. Request Cancellation

Discover supports cooperative request cancellation through
AbortSignal propagation.

### 18.1. Client-Side Cancellation

TanStack Query provides an AbortSignal to the query function.

The client API layer forwards that signal to fetch.

When an obsolete query becomes inactive, TanStack Query can
abort the consumed signal and cancel the associated request.

### 18.2. Server-Side Cancellation

The Next.js route handler receives a request signal.

That signal is forwarded to the relevant external API adapter
and upstream fetch utility.

### 18.3. Request Timeout

The upstream fetch utility uses a default timeout of
8,000 milliseconds per request attempt.

A timeout signal is created using AbortSignal.timeout.

When an external request signal is available, the signals
are combined using AbortSignal.any.

The combined signal is passed to the upstream fetch operation.

### 18.4. Cancellation Flow

```mermaid
flowchart TD
    A[TanStack Query Signal]
    B[Client API Fetch]
    C[HTTP Request Boundary]
    D[Next.js Request Signal]
    E[Server Adapter]
    F[Upstream Fetch Utility]
    G[Timeout Signal]
    H[Combined AbortSignal]
    I[External API Fetch]

    A --> B
    B --> C
    C -. Runtime-dependent propagation .-> D
    D --> E
    E --> F
    F --> H
    G --> H
    H --> I
```

The browser-side signal and server-side request signal are
separate JavaScript objects.

Cancellation propagation across the HTTP boundary depends
on the runtime, server, and network infrastructure.

### 18.5. Cancellation Versus Timeout

The upstream utility distinguishes between cancellation
initiated through the request signal and cancellation
initiated through the timeout signal.

This allows the application to classify request cancellation
separately from upstream timeout failures.

### 18.6. Benefits

- Reduces unnecessary network activity.
- Reduces obsolete request processing.
- Supports timeout enforcement.
- Improves resource management.

Cancellation does not guarantee that an external service
has stopped processing a request it already received.

---

## 19. Loading and Error States

Discover distinguishes between different asynchronous states
rather than relying on a single loading boolean.

| State | Expected presentation |
| --- | --- |
| Initial search without data | Loading skeleton |
| Successful response | Search results |
| Successful empty response | Empty state |
| Initial request failure | Error state |
| Background refetch | Existing data with fetching feedback |
| Background refetch failure | Existing data with error feedback |
| Fetching another page | Pagination loading feedback |
| Infinite query loading more | Existing results with loading feedback |
| Paused request | Appropriate paused-state feedback |

TanStack Query state properties are used to distinguish
between initial loading, background fetching, pagination,
and failure conditions.

Examples include:

- isPending
- isLoading
- isFetching
- isRefetching
- isFetchingNextPage
- isError
- isPaused
- isRefetchError

Error recovery actions are presented according to the
classified error condition and relevant query state.

---

## 20. Security Considerations

### 20.1. Private Credentials

Private external API credentials are stored in server-side
environment variables.

```dotenv
GITHUB_TOKEN=your_github_token
GEOAPIFY_API_KEY=your_geoapify_api_key
```

These values must not be committed to version control.

Private credentials must not use the NEXT_PUBLIC_ prefix.

### 20.2. Server-Side API Boundary

The browser communicates with the internal Discover endpoint.

External API authentication and integration remain within
server-side modules.

### 20.3. Request Validation

Incoming request parameters are validated before being
forwarded to external providers.

This limits malformed requests and unsupported operations.

### 20.4. Error Sanitization

Unexpected internal exceptions are converted into generic
client-facing error responses.

Sensitive internal diagnostic information is not exposed
through those responses.

### 20.5. Operational Security

Keeping credentials on the server does not independently
prevent abuse of the internal API endpoint.

Application-level rate limiting and additional abuse
protection remain potential future improvements.

---

## 21. Performance Considerations

Discover incorporates several performance-oriented techniques.

| Technique | Purpose |
| --- | --- |
| Debouncing | Reduce unnecessary search requests |
| Query caching | Reuse previously retrieved data |
| Independent queries | Allow progressive result availability |
| Concurrent requests | Reduce unnecessary sequential waiting |
| Pagination | Limit individual response sizes |
| Infinite queries | Retrieve additional results on demand |
| Request cancellation | Reduce obsolete work |
| Request timeouts | Limit excessively long requests |
| Selective retries | Avoid unnecessary repeated failures |
| Map-based deduplication | Efficiently remove duplicate results |
| Memoization | Avoid unnecessary derived-data recalculation |

These techniques address different performance concerns.

Memoization is applied to relevant derived values rather
than indiscriminately to every component or calculation.

The current implementation does not claim specific measured
performance improvements without benchmark results.

---

## 22. Accessibility

Discover incorporates accessibility considerations within
its interactive components.

These include:

- Semantic heading hierarchy.
- Keyboard-operable buttons and links.
- Accessible search controls.
- Selected category state communicated through aria-pressed.
- Error announcements through role="alert" where appropriate.
- Disabled pagination controls when navigation is unavailable.
- Responsive layouts.
- Loading and empty-state feedback.

These measures contribute to accessibility but do not
independently establish full WCAG compliance.

Additional keyboard, screen-reader, contrast, and automated
accessibility verification remains valuable.

---

## 23. Testing Strategy

Discover uses Vitest and React Testing Library to verify
application behavior.

### 23.1. Test Organization

Route handler tests are colocated with their corresponding
Next.js route handlers.

Feature-specific component, schema, and utility tests are
organized within the Discover feature test directory.

### 23.2. Route Handler Testing

Route tests cover scenarios including:

- Missing search parameters.
- Invalid search text.
- Unsupported categories.
- Invalid page numbers.
- Default query parameters.
- Category-specific pagination constraints.
- GitHub pagination boundaries.
- Correct adapter dispatch.
- Successful normalized responses.
- Aggregate responses.
- Upstream rate-limit errors.
- Upstream service failures.
- Network errors.
- Timeout errors.
- Unexpected internal errors.
- Invalid normalized responses.
- Request signal propagation.
- Request cancellation.

External adapters are mocked to provide deterministic
route-handler test inputs.

These tests verify the route contract without requiring
live external API requests.

### 23.3. Component Testing

Component tests verify observable behavior including:

- Result rendering.
- Category-specific presentation.
- Empty states.
- Loading states.
- Error states.
- Retry interactions.
- Pagination interactions.
- Disabled navigation controls.
- Background fetching behavior.
- Retention of existing results during relevant failures.

### 23.4. Utility Testing

Utility tests verify behavior including:

- Retry classification.
- Retry delay calculation.
- Result flattening.
- Result deduplication.

### 23.5. Testing Principles

The testing strategy incorporates:

- Arrange, Act, Assert.
- Test isolation.
- Behavior-focused assertions.
- Boundary value analysis.
- Equivalence partitioning.
- Parameterized testing.
- Mocked dependency isolation.
- Regression testing.

### 23.6. Code Coverage

Vitest uses the V8 coverage provider to measure:

- Statement coverage.
- Branch coverage.
- Function coverage.
- Line coverage.

Coverage reports identify production code that has not
been exercised by the test suite.

Coverage does not independently establish that assertions
are sufficiently strong or that application behavior is
completely correct.

### 23.7. Test Commands

Run all application tests:

```bash
npx vitest run
```

Run Discover tests:

```bash
npm run test:discover
```

Run Discover route tests:

```bash
npm run test:discover:route
```

Generate Discover coverage:

```bash
npm run test:coverage:discover
```

The HTML coverage report is generated at:

`coverage/index.html`

The current coverage configuration targets Discover
production modules.

### 23.8. Additional Quality Verification

Type checking:

```bash
npx tsc --noEmit
```

Linting:

```bash
npm run lint
```

Production build:

```bash
npm run build
```

Start the production application:

```bash
npm run start
```

### 23.9. Manual Verification

Manual verification scenarios include:

- Live external API integration.
- Search input and debouncing.
- URL synchronization.
- Browser history navigation.
- Category filtering.
- Previous and Next pagination.
- Independent infinite queries.
- Cache reuse.
- Loading and error states.
- Network failure recovery.
- Keyboard accessibility.
- Responsive layout.

Mocked automated tests do not independently verify
live external API availability or credential validity.

---

## 24. Architectural Trade-Offs

Architectural decisions introduce both benefits and costs.

| Decision | Benefit | Trade-off |
| --- | --- | --- |
| URL-based state | Deep linking and navigation | Synchronization complexity |
| Debouncing | Fewer unnecessary requests | Delayed search execution |
| Independent queries | Fault isolation | Multiple HTTP requests |
| TanStack Query caching | Reuse of retrieved data | Cache memory consumption |
| Separate query namespaces | Correct cache structures | Potential data duplication |
| Server-side adapters | Abstraction and credential protection | Additional server processing |
| Runtime validation | Stronger data contracts | Additional validation work |
| Request cancellation | Reduced obsolete work | Cancellation coordination |
| Infinite queries | Progressive loading | Increasing cached result collections |
| Selective retries | Controlled recovery | Additional classification logic |
| Mocked dependencies | Deterministic tests | Limited live integration verification |

The selected architecture balances maintainability,
performance, resilience, and implementation complexity
within the current project scope.

---

## 25. Known Limitations and Future Improvements

The Discover implementation provides a foundation for
multi-source search, but several areas remain suitable
for further improvement.

### 25.1. Testing Improvements

- Expand direct tests for the upstream fetch utility.
- Expand direct tests for external API adapters.
- Increase client API response-validation coverage.
- Expand URL synchronization hook tests.
- Expand infinite-query hook tests.
- Expand independent result-section component tests.
- Introduce automated browser-based end-to-end tests.

### 25.2. Error Handling Improvements

- Improve Retry-After handling and rate-limit cooldowns.
- Improve classification of external schema validation failures.
- Expand GitHub secondary rate-limit detection.
- Improve sanitized server-side diagnostic logging.
- Improve aggregate request cancellation coordination.

### 25.3. Performance Improvements

- Evaluate result virtualization for large collections.
- Evaluate infinite-query page retention limits.
- Measure search latency and rendering performance.
- Evaluate cache reuse between regular and infinite queries.

### 25.4. Security Improvements

- Introduce application-level rate limiting.
- Evaluate additional API abuse protection.
- Review external API quota consumption.

### 25.5. Accessibility Improvements

- Perform comprehensive screen-reader verification.
- Introduce automated accessibility testing.
- Review focus management during asynchronous state changes.
- Evaluate announcements for dynamically loaded results.

### 25.6. Current Testing Limitations

The current automated test coverage is not exhaustive.

Mocked route tests verify route-handler behavior but do
not independently verify the complete implementation of
external adapters or real upstream network behavior.

Request cancellation across the browser, server, and
external API boundary requires additional integration
verification.

---

## 26. Architectural Decision Records

The following Architectural Decision Records provide
additional context for significant Discover design decisions.

| ADR | Decision | Status |
| --- | --- | --- |
| 0001 | [URL-Based Discover Search State](../adr/0001-discover-url-state.md) | Accepted |
| 0002 | [Independent Multi-Source Discover Queries](../adr/0002-independent-discover-queries.md) | Accepted |
| 0003 | [Server-Side Discover API Boundary](../adr/0003-discover-api-boundary.md) | Accepted |

---

## Conclusion

Discover demonstrates a layered approach to building
a resilient multi-source search experience using modern
front-end and full-stack development technologies.

The implementation combines URL-based state management,
asynchronous query management, runtime validation,
external API abstraction, structured error handling,
request cancellation, and automated testing.

The architecture prioritizes separation of concerns,
maintainability, predictable data contracts, and
independent failure recovery.

---

[Back to SignalBoard README](../../README.md)
