# ADR 0002: Independent Multi-Source Discover Queries

## Status

Accepted

---

## Context

The Discover feature provides a unified search experience across
three independent external data sources:

- Hacker News through the Algolia Search API.
- GitHub through the GitHub Search API.
- Geographic locations through the Geoapify Geocoding API.

Each external data source has different characteristics,
including:

- Response structures.
- Response times.
- Pagination capabilities.
- Authentication requirements.
- Rate limits.
- Availability.
- Error conditions.

The Discover interface supports both individual category searches
and an All category that displays results from multiple sources.

The All category introduces several architectural challenges:

- How should multiple external requests be coordinated?
- How should partial failures be handled?
- Should successful results wait for slower data sources?
- How should pagination be managed independently?
- How should results be cached?
- How should failed requests be retried?
- How should loading and error states be represented?

A single aggregate request can simplify client-side request
management, but it also introduces dependencies between
otherwise independent data sources.

The architecture must balance user experience, fault isolation,
performance, maintainability, and implementation complexity.

---

## Decision

Use independent TanStack Query instances for each data source
within the Discover All category interface.

Each category maintains its own:

- Query key.
- Cached data.
- Request lifecycle.
- Loading state.
- Error state.
- Retry behavior.
- Cancellation behavior.
- Pagination state.

Technology and Developers support independent progressive
pagination through infinite queries.

Locations uses a single-page response because additional
pagination is not supported by the current implementation.

Retain the aggregate Discover API operation for consumers
requiring a unified response.

The aggregate API operation continues to use Promise.all
and maintains an all-or-nothing response contract.

The All category interface does not depend on that aggregate
operation for its primary data-fetching workflow.

---

## Architecture

### 1. Independent Query Architecture

```mermaid
flowchart TD
    A[Discover All Category]

    B[Technology Query]
    C[Developers Query]
    D[Locations Query]

    E[Technology API Request]
    F[Developers API Request]
    G[Locations API Request]

    H[Hacker News API]
    I[GitHub API]
    J[Geoapify API]

    K[Technology Results]
    L[Developers Results]
    M[Locations Results]

    A --> B
    A --> C
    A --> D

    B --> E
    C --> F
    D --> G

    E --> H
    F --> I
    G --> J

    H --> K
    I --> L
    J --> M
```

Each query operates independently of the other queries.

A successful response can be rendered without waiting for
every other data source to complete.

### 2. Aggregate API Architecture

The internal Discover API also supports an aggregate request.

```mermaid
flowchart TD
    A[Client Request]
    B[Discover API Route]
    C[Promise.all]

    D[Technology Adapter]
    E[Developers Adapter]
    F[Locations Adapter]

    G[Aggregate Response]

    A --> B
    B --> C

    C --> D
    C --> E
    C --> F

    D --> G
    E --> G
    F --> G
```

The aggregate operation retrieves all supported data sources
concurrently and combines their normalized results.

The aggregate response is returned only when all required
operations complete successfully.

If one operation rejects, the aggregate promise rejects.

---

## Implementation Strategy

### 1. Component Composition

The Discover results component determines whether the selected
category requires an individual category view or multiple
independent result sections.

Individual category views use regular queries with
category-specific pagination.

The All category renders independent result sections.

```mermaid
flowchart TD
    A[Discover Results]
    B{Selected Category}

    C[Individual Category View]
    D[All Category View]

    E[Discover Result Page]

    F[Technology Result Section]
    G[Developers Result Section]
    H[Locations Result Section]

    A --> B

    B -->|Individual Category| C
    B -->|All| D

    C --> E

    D --> F
    D --> G
    D --> H
```

Each result section is responsible for managing and presenting
the asynchronous state associated with its data source.

This component composition supports separation of concerns
and avoids coordinating every query lifecycle through a
single parent-level state object.

It also allows hooks to be invoked consistently within their
respective components rather than conditionally within a
single component.

---

### 2. Independent API Requests

When the All category is selected, Discover initiates
category-specific requests through the internal API.

For example:

```http
GET /api/discover?q=react&category=technology&page=1
```

```http
GET /api/discover?q=react&category=developers&page=1
```

```http
GET /api/discover?q=react&category=locations&page=1
```

Each request is processed independently by the Discover
route handler.

The route handler dispatches the request to the appropriate
server-side adapter.

This approach allows each request to succeed, fail, retry,
or complete independently.

Actual network requests depend on query enablement,
cache availability, freshness, and retry configuration.

---

### 3. Query Key Architecture

TanStack Query uses query keys to identify and manage
cached asynchronous data.

Discover uses different query-key structures for regular
queries and infinite queries.

#### Regular Query Keys

Regular queries use the following structure:

```typescript
[
  "discover",
  category,
  normalizedQuery,
  page
]
```

Examples:

```typescript
["discover", "technology", "react", 1]

["discover", "developers", "react", 1]

["discover", "technology", "react", 2]
```

The category, normalized search query, and page number
are included in the query key.

This ensures that different search parameters identify
different cache entries.

#### Infinite Query Keys

Infinite queries use a separate query-key namespace:

```typescript
[
  "discover",
  "infinite",
  category,
  normalizedQuery
]
```

Examples:

```typescript
["discover", "infinite", "technology", "react"]

["discover", "infinite", "developers", "react"]

["discover", "infinite", "locations", "react"]
```

The page number is not included in the infinite-query key.

Instead, page parameters are managed internally by
TanStack Query.

#### Query Key Isolation

Including the category and normalized search query in
the query key prevents unrelated search results from
sharing the same cache identity.

For example:

```typescript
["discover", "infinite", "technology", "react"]
```

And:

```typescript
["discover", "infinite", "developers", "react"]
```

These queries maintain independent cache entries despite
using the same search text.

---

### 4. Separate Regular and Infinite Query Namespaces

Regular queries and infinite queries have different
cached data structures.

A regular query stores a single normalized response.

Illustrative structure:

```typescript
{
  results: [],
  hasMore: true,
  nextCursor: "2"
}
```

An infinite query stores multiple responses and their
corresponding page parameters.

Illustrative structure:

```typescript
{
  pages: [
    {
      results: [],
      hasMore: true,
      nextCursor: "2"
    },
    {
      results: [],
      hasMore: false,
      nextCursor: null
    }
  ],
  pageParams: [1, 2]
}
```

Using the same query key for both query types could
cause incompatible cached data structures to be associated
with the same cache entry.

The separate infinite-query namespace prevents this conflict.

The trade-off is that equivalent search results may exist
in both regular and infinite-query caches.

---

## Concurrency

### 1. Concurrent Query Execution

Independent queries allow multiple asynchronous requests
to make progress during overlapping periods.

They do not require one data source to finish before
another data source begins.

For example, consider the following illustrative response times:

| Data source | Response time |
| --- | --- |
| Hacker News | 200 milliseconds |
| GitHub | 800 milliseconds |
| Geoapify | 400 milliseconds |

With sequential execution, the combined response time
would be approximately:

```text
200ms + 800ms + 400ms = 1400ms
```

With concurrent execution, all operations can complete
in approximately:

```text
max(200ms, 800ms, 400ms) = 800ms
```

These calculations are simplified examples that exclude
network scheduling, server processing, connection limits,
and rendering overhead.

They are not measured SignalBoard performance benchmarks.

### 2. Progressive Result Availability

An aggregate Promise.all operation waits for all input
promises to fulfill before returning its successful result.

Independent queries allow each category to render as soon
as its own response becomes available.

```mermaid
sequenceDiagram
    participant UI as Discover UI
    participant HN as Hacker News
    participant GH as GitHub
    participant GEO as Geoapify

    par Technology Request
        UI->>HN: Search
        HN-->>UI: Technology results
        Note over UI: Render Technology
    and Developers Request
        UI->>GH: Search
        GH-->>UI: Developers results
        Note over UI: Render Developers
    and Locations Request
        UI->>GEO: Search
        GEO-->>UI: Location results
        Note over UI: Render Locations
    end
```

This improves progressive result availability because
faster data sources do not need to wait for slower ones.

Concurrency does not necessarily imply parallel JavaScript
execution across multiple threads.

The requests are asynchronous operations that can make
progress independently through the browser, server,
and network infrastructure.

---

## Fault Isolation

### 1. Aggregate Request Failure

Promise.all rejects when one of its input promises rejects.

Conceptual example:

```typescript
const results = await Promise.all([
  searchTechnology(query, 1, signal),
  searchDevelopers(query, 1, signal),
  searchLocations(query, signal),
]);
```

If the Developers operation rejects because of a GitHub
rate-limit error, the aggregate promise rejects.

The successful Technology and Locations results are not
returned through the aggregate success response.

```mermaid
flowchart TD
    A[Aggregate Request]

    B[Technology Success]
    C[Developers Failure]
    D[Locations Success]

    E[Aggregate Error Response]

    A --> B
    A --> C
    A --> D

    B --> E
    C --> E
    D --> E
```

Promise.all does not automatically cancel the remaining
operations when one operation rejects.

The remaining requests may continue processing unless
additional cancellation coordination is implemented.

### 2. Independent Query Failure

Independent queries maintain separate success and error states.

```mermaid
flowchart TD
    A[Discover All Category]

    B[Technology Query]
    C[Developers Query]
    D[Locations Query]

    E[Technology Results]
    F[Developers Error State]
    G[Locations Results]

    A --> B
    A --> C
    A --> D

    B --> E
    C --> F
    D --> G
```

If the Developers query encounters a GitHub rate-limit error,
the Technology and Locations queries can continue displaying
their successful results.

| Category | Query outcome | UI behavior |
| --- | --- | --- |
| Technology | Success | Display technology stories |
| Developers | Error | Display category-specific error |
| Locations | Success | Display geographic locations |

This prevents an isolated external service failure from
unnecessarily making the entire search interface unusable.

### 3. Concurrency Versus Fault Isolation

Concurrency and fault isolation address different concerns.

Concurrency allows independent operations to make progress
during overlapping periods.

Fault isolation limits the impact of a failure to the
affected operation or subsystem.

Promise.all provides a mechanism for coordinating concurrent
asynchronous operations, but its aggregate result has an
all-or-nothing success contract.

Independent queries provide concurrency while also allowing
separate success and failure outcomes at the UI level.

---

## Independent Pagination

External data sources expose different pagination contracts.

Discover therefore manages pagination independently
for each category.

| Category | Pagination strategy |
| --- | --- |
| Technology | Infinite query with Load More |
| Developers | Infinite query with Load More |
| Locations | Single-page results |

### 1. Technology Pagination

Technology results can be retrieved progressively through
the normalized pagination metadata returned by the
Discover API.

Additional pages are requested only when the user initiates
a Load More operation and another page is available.

### 2. Developers Pagination

Developers results also support progressive loading.

The GitHub Search API's result retrieval limit is respected.

With a page size of 10, Discover supports a maximum
of 100 pages.

### 3. Locations Pagination

Locations returns a single-page response.

The normalized response indicates that additional pages
are unavailable.

```typescript
{
  results: [],
  hasMore: false,
  nextCursor: null
}
```

Consequently, the Locations section does not display
a Load More button.

### 4. Independent Page Management

Each infinite query maintains its own retrieved pages
and page parameters.

For example:

```text
Technology
├── Page 1
├── Page 2
└── Page 3

Developers
├── Page 1
└── Page 2

Locations
└── Page 1
```

Loading another Technology page does not require
resetting or retrieving Developers and Locations results.

### 5. Next Page Validation

The infinite-query implementation uses the normalized
nextCursor value to determine the next page parameter.

The next page parameter must be valid and must progress
beyond the previous page.

This helps prevent invalid or non-progressing pagination.

The nextCursor value represents a page number encoded
as a string rather than an opaque database cursor.

---

## Result Flattening and Deduplication

Infinite-query responses contain multiple retrieved pages.

Before rendering, Discover flattens these pages into a
single collection of results.

Conceptually:

```typescript
const results = pages.flatMap((page) => page.results);
```

The actual flattening utility also removes duplicate
results using a Map-based strategy.

A composite identifier is derived from the result
category and identifier.

```typescript
const key = `${result.type}:${result.id}`;
```

This prevents results from different categories with
identical identifiers from being treated as duplicates.

The first encountered result is retained.

### Performance Characteristics

The deduplication process has expected linear time
complexity relative to the number of input results.

Additional memory usage is proportional to the number
of unique results.

Derived flattened results are memoized where appropriate
to avoid unnecessary recalculation during rendering.

Deduplication does not prevent all pagination inconsistencies
that may occur when external search results change between
page requests.

For example, newly inserted upstream records may cause
page-number pagination to skip or repeat records.

---

## Independent Cache Management

Each category maintains its own TanStack Query cache entry.

### Query Configuration

| Configuration | Value |
| --- | --- |
| staleTime | 60 seconds |
| gcTime | 5 minutes |
| Initial page parameter | 1 |
| Automatic retries | Error-dependent |
| Request cancellation | AbortSignal propagation |

### 1. Data Freshness

The staleTime configuration determines how long successfully
retrieved data remains fresh.

A fresh query can normally reuse its cached data without
requiring an automatic refetch.

### 2. Garbage Collection

The gcTime configuration determines how long an inactive
query remains in the cache before becoming eligible for
garbage collection.

Data freshness and cache lifetime are independent concepts.

### 3. Independent Cache Entries

Consider the following query keys:

```typescript
["discover", "infinite", "technology", "react"]

["discover", "infinite", "developers", "react"]

["discover", "infinite", "locations", "react"]
```

Each query maintains its own cached response data.

A successful Technology request does not overwrite
Developers or Locations data.

Similarly, refetching one category does not inherently
invalidate the cache entries belonging to other categories.

### 4. Cache Reuse

When a user returns to a previously searched query,
TanStack Query can reuse the corresponding cached data
when available.

Whether another request is required depends on:

- Cache availability.
- Data freshness.
- Query observer state.
- Refetch configuration.
- Explicit invalidation.

### 5. Cache Trade-Offs

Independent queries introduce additional cache entries.

Separate regular and infinite-query namespaces can also
result in duplicated response data.

Infinite queries may retain multiple pages in memory.

These characteristics require consideration as the number
of searches and retrieved pages increases.

---

## Independent Loading States

A single aggregate request generally exposes a unified
request lifecycle to the client.

Independent queries allow each category to represent
its own asynchronous state.

For example:

| Category | State | Presentation |
| --- | --- | --- |
| Technology | Success | Technology results |
| Developers | Pending and fetching | Loading skeleton |
| Locations | Error | Category-specific error state |

The user can interact with successful results while
other categories continue loading or recover from failures.

Discover distinguishes between:

- Initial loading.
- Background refetching.
- Fetching another page.
- Successful empty results.
- Initial request errors.
- Background refetch errors.
- Pagination errors.
- Paused requests.

TanStack Query exposes state properties that help represent
these conditions, including:

- isPending
- isLoading
- isFetching
- isRefetching
- isFetchingNextPage
- isError
- isPaused
- isRefetchError
- isFetchNextPageError

The appropriate state properties are used according to
the query type and presentation requirements.

---

## Independent Error Handling and Retries

Each query maintains its own error state.

A failure in one category does not automatically cause
another category to enter an error state.

### 1. Structured Error Classification

Discover classifies upstream failures into application-level
error codes.

Examples include:

- UPSTREAM_RATE_LIMITED
- UPSTREAM_UNAVAILABLE
- UPSTREAM_REQUEST_FAILED
- UPSTREAM_NETWORK_ERROR
- UPSTREAM_TIMEOUT
- UPSTREAM_INVALID_RESPONSE
- REQUEST_ABORTED
- INTERNAL_SERVER_ERROR

### 2. Selective Retry Behavior

Automatic retries depend on the classified error condition.

Transient failures, such as network failures and upstream
service unavailability, may be retried.

Non-retryable conditions, such as rate-limit errors,
request validation failures, and request cancellation,
are excluded from automatic retries.

The current implementation permits a maximum of two
automatic retries after the initial attempt for
retryable failures.

### 3. Retry Delay

Retryable requests use an exponential delay strategy.

Conceptual implementation:

```typescript
Math.min(1000 * 2 ** attemptIndex, 10000);
```

With the current retry limit, the normal retry delays
are one second and two seconds.

### 4. Independent Recovery

If a category fails, its query can recover independently
through automatic or user-initiated retry behavior,
where appropriate.

Successful categories do not need to be refetched simply
because another category failed.

This reduces unnecessary external API consumption.

The current implementation does not automatically schedule
retries according to upstream Retry-After values.

---

## Request Cancellation

Independent queries also support independent request
cancellation.

TanStack Query provides an AbortSignal to the query function.

The signal is forwarded to the client API fetch operation.

The server-side route handler separately forwards its
request signal to the relevant external API adapter.

The upstream fetch utility combines the request signal
with a timeout signal.

```mermaid
flowchart TD
    A[Category Query]
    B[TanStack Query AbortSignal]
    C[Client Fetch]
    D[HTTP Request Boundary]
    E[Next.js Request Signal]
    F[External API Adapter]
    G[Upstream Fetch Utility]
    H[Timeout Signal]
    I[Combined AbortSignal]
    J[External API Fetch]

    A --> B
    B --> C
    C --> D

    D -. Runtime-dependent propagation .-> E

    E --> F
    F --> G
    G --> I
    H --> I
    I --> J
```

When committed search parameters change, previously
observed queries may become inactive.

TanStack Query can cancel obsolete requests when their
signals are consumed.

Cancellation is cooperative and does not guarantee
that an external service stops processing a request
it has already received.

The browser-side AbortSignal and server-side request
signal are separate JavaScript objects.

Cancellation propagation across the HTTP boundary depends
on the runtime and network infrastructure.

Query-key isolation remains responsible for separating
data associated with different search parameters.

---

## Alternatives Considered

### Alternative 1: Single Aggregate Request Using Promise.all

Retrieve all external data sources through one internal
API request.

The server coordinates the external requests using
Promise.all and returns a combined response.

Conceptual implementation:

```typescript
const [
  technologyResults,
  developerResults,
  locationResults
] = await Promise.all([
  searchTechnology(query, 1, signal),
  searchDevelopers(query, 1, signal),
  searchLocations(query, signal),
]);
```

#### Advantages

- Single browser-to-server request.
- Centralized request coordination.
- Unified response contract.
- Simpler initial client-side query management.
- Concurrent external API execution.

#### Disadvantages

- One rejected operation causes the aggregate promise
  to reject.
- Successful results wait for the slowest successful
  operation.
- Independent category error handling is more difficult.
- Independent pagination requires additional coordination.
- Retrying the aggregate request may repeat successful
  external operations.
- Promise.all does not automatically cancel remaining
  operations after a rejection.

#### Reason for Rejection

The Discover All category requires independent loading,
error handling, pagination, and recovery.

A single aggregate Promise.all response does not naturally
provide these capabilities.

The aggregate operation remains supported by the internal
API for consumers requiring a unified response.

---

### Alternative 2: Single Aggregate Request Using Promise.allSettled

Retrieve all external data sources through one internal
API request and coordinate them using Promise.allSettled.

Conceptual implementation:

```typescript
const results = await Promise.allSettled([
  searchTechnology(query, 1, signal),
  searchDevelopers(query, 1, signal),
  searchLocations(query, signal),
]);
```

Promise.allSettled returns the settlement outcome of
every input promise.

Each outcome is represented as either fulfilled or rejected.

#### Advantages

- Single browser-to-server request.
- Preserves successful operation outcomes.
- Supports partial failures.
- Centralizes external request coordination.
- Avoids the fail-fast aggregate behavior of Promise.all.

#### Disadvantages

- The aggregate response normally waits for every
  operation to settle.
- Requires a more complex per-source response contract.
- Requires explicit serialization of successful and
  failed outcomes.
- Independent pagination requires additional API design.
- Retrying one failed source requires additional
  coordination or category-specific endpoints.
- Progressive result rendering is limited without
  introducing streaming or another delivery mechanism.

#### Reason for Rejection

Promise.allSettled provides a valid alternative for
aggregate operations that need partial success.

However, Discover also requires progressive rendering,
independent pagination, separate caching, and independent
retry behavior.

Independent queries provide these capabilities more
directly within the existing TanStack Query architecture.

---

### Alternative 3: Sequential Requests

Retrieve external data sources one after another.

Conceptual implementation:

```typescript
const technologyResults =
  await searchTechnology(query, 1, signal);

const developerResults =
  await searchDevelopers(query, 1, signal);

const locationResults =
  await searchLocations(query, signal);
```

#### Advantages

- Straightforward execution order.
- Simpler coordination in some implementations.
- Can be appropriate when later requests depend on
  earlier responses.
- May help satisfy specific request scheduling constraints.

#### Disadvantages

- Independent operations unnecessarily wait for
  previous operations.
- Combined execution time may increase.
- An unhandled earlier failure can prevent later
  requests from executing.
- Delays result availability.

#### Reason for Rejection

Discover's external data sources do not depend on
one another's responses.

Sequential execution would introduce unnecessary
waiting between independent operations.

---

### Alternative 4: Custom React State and Fetch Management

Manage each external request manually using React state,
effects, and the Fetch API.

Each category would maintain custom state for:

- Retrieved data.
- Loading.
- Errors.
- Pagination.
- Cancellation.
- Retries.
- Cache management.

#### Advantages

- Full control over request lifecycle behavior.
- No dependency on an asynchronous state management library.
- Ability to implement highly specialized request logic.

#### Disadvantages

- Requires substantial custom implementation.
- Increases asynchronous state coordination complexity.
- Requires manual cache management.
- Requires manual retry and cancellation coordination.
- Increases the risk of inconsistent request behavior.
- Introduces additional maintenance and testing requirements.

#### Reason for Rejection

TanStack Query already provides mechanisms for caching,
request lifecycle management, pagination, retries,
and cancellation.

Using the existing library avoids rebuilding these
capabilities unnecessarily.

Custom state management remains appropriate for local
UI state that does not represent asynchronous server data.

---

## Architectural Comparison

| Concern | Promise.all | Promise.allSettled | Independent Queries |
| --- | --- | --- | --- |
| Browser-to-server requests | One | One | Multiple |
| Concurrent upstream operations | Yes | Yes | Yes |
| Partial successful outcomes | No | Yes | Yes |
| Progressive category rendering | Limited | Limited | Yes |
| Independent cache entries | Requires additional design | Requires additional design | Yes |
| Independent pagination | Requires additional design | Requires additional design | Yes |
| Independent retries | Requires additional design | Requires additional design | Yes |
| Independent loading states | Requires additional design | Requires additional design | Yes |
| Fault isolation in the UI | Limited | Possible | Directly supported |
| Initial client coordination | Lower | Moderate | Higher |
| Aggregate response complexity | Lower | Higher | Not required for the UI |

The comparison assumes conventional non-streaming aggregate
HTTP responses.

Alternative architectures could introduce streaming,
per-source metadata, or additional endpoints to provide
some of the same capabilities.

---

## Positive Consequences

The selected architecture provides the following benefits:

- Independent loading states.
- Independent error states.
- Independent retry behavior.
- Independent pagination.
- Independent query cache entries.
- Progressive result availability.
- Improved fault isolation.
- Reduced unnecessary refetching of successful categories.
- Clear ownership of category-specific asynchronous state.
- Improved separation of concerns.
- Reusable category result components.
- Compatibility with TanStack Query's infinite-query model.
- Reduced coupling between external data sources.
- Graceful degradation when an external service fails.

---

## Negative Consequences

The selected architecture introduces several costs and
implementation responsibilities:

- Multiple browser-to-server requests.
- Additional HTTP request overhead.
- Additional query observers.
- Additional query cache entries.
- Potential duplication between regular and infinite-query
  caches.
- Increasing memory usage as additional pages are retained.
- More complex loading-state presentation.
- More complex category-specific error presentation.
- Additional component composition requirements.
- Additional testing requirements for independent query
  behavior.
- Additional coordination when search parameters change.
- Potentially inconsistent retrieval times across categories.

Independent queries do not inherently guarantee fewer
external API requests than an aggregate architecture.

The total request count depends on caching, pagination,
retry behavior, and user interactions.

The architecture prioritizes fault isolation and progressive
result availability rather than minimizing browser-to-server
request count in every situation.

---

## Testing Considerations

The independent query architecture requires verification
at multiple application layers.

### 1. Route Handler Testing

Route handler tests verify:

- Correct category dispatch.
- Valid request parameter handling.
- Invalid request parameter handling.
- Category-specific pagination constraints.
- Successful normalized responses.
- Aggregate response behavior.
- Aggregate failure behavior.
- Structured upstream error responses.
- Request signal propagation.

External adapters are mocked to provide deterministic
test conditions.

### 2. Component Testing

Component tests verify observable behavior, including:

- Correct category-specific result rendering.
- Loading-state presentation.
- Error-state presentation.
- Empty-state presentation.
- Pagination interactions.
- Retry interactions.
- Background fetching behavior.
- Retention of existing results during relevant failures.

### 3. Utility Testing

Utility tests verify:

- Result flattening.
- Result deduplication.
- Retry classification.
- Retry delay calculation.

### 4. Additional Query Integration Scenarios

Important scenarios for further verification include:

- All category queries use the correct category-specific
  query keys.
- Regular and infinite queries use separate namespaces.
- A failed category does not prevent successful categories
  from rendering.
- Loading another Technology page does not reset Developers
  or Locations.
- Changing search parameters creates the appropriate
  query identity.
- Duplicate results across retrieved pages are removed.
- Invalid or non-progressing next-page parameters do not
  initiate another page request.
- Obsolete requests consume the appropriate cancellation
  signals.
- A failed category can recover independently.
- Cached data is reused according to freshness configuration.

These scenarios describe important testing requirements
and should not be interpreted as confirmation that every
scenario currently has a dedicated automated test.

Direct testing of infinite-query hooks and independent
result-section components remains an area for additional
coverage.

### 5. Manual Verification

Manual verification should include:

- Searching across all supported categories.
- Observing category-specific network requests.
- Observing progressive result rendering.
- Loading additional Technology and Developers pages.
- Verifying that Locations does not expose unsupported
  pagination controls.
- Observing independent loading and error states.
- Verifying cache reuse.
- Verifying network failure recovery.

Mocked route tests do not independently establish live
external API behavior or complete browser-to-server
cancellation propagation.

---

## Future Considerations

The independent query architecture may be extended
through several improvements.

### 1. Cache Optimization

- Evaluate memory consumption across multiple searches.
- Evaluate infinite-query page retention limits.
- Evaluate reuse of compatible data between regular
  and infinite-query caches.
- Measure cache hit rates and refetch behavior.

### 2. Rendering Optimization

- Evaluate result virtualization for large collections.
- Measure rendering performance.
- Evaluate the cost of flattening large page collections.
- Introduce optimizations only when supported by
  measured performance requirements.

### 3. Error Recovery

- Improve Retry-After handling.
- Introduce category-specific rate-limit cooldowns.
- Improve secondary GitHub rate-limit detection.
- Improve sanitized error diagnostics.

### 4. Cancellation Coordination

- Expand direct tests for the upstream fetch utility.
- Verify cancellation across the browser and server.
- Improve aggregate request cancellation coordination.
- Verify behavior when a category becomes inactive
  during pagination.

### 5. Automated Testing

- Expand infinite-query hook tests.
- Expand independent result-section component tests.
- Introduce browser-based end-to-end tests.
- Verify independent failure recovery using controlled
  network responses.
- Verify query cache behavior under different freshness
  and inactivity conditions.

### 6. Operational Improvements

- Introduce application-level rate limiting.
- Evaluate external API quota consumption.
- Measure category-specific request latency.
- Evaluate additional monitoring and observability.

Future requirements may justify revisiting the current
architecture.

Any significant change to this decision should be documented
through a new Architectural Decision Record.

---

## Related Files

| File | Responsibility |
| --- | --- |
| `features/discover/components/discover-results.tsx` | Selects the appropriate result presentation |
| `features/discover/components/discover-result-page.tsx` | Individual category results and pagination |
| `features/discover/components/discover-result-section.tsx` | Independent category result presentation |
| `features/discover/components/discover-result-card.tsx` | Normalized result rendering |
| `features/discover/components/discover-error-state.tsx` | Category-specific error presentation |
| `features/discover/hooks/use-discover.ts` | Regular query management |
| `features/discover/hooks/use-discover-infinite.ts` | Infinite-query management |
| `features/discover/hooks/use-discover-url-state.ts` | Committed search state management |
| `features/discover/api/discover.ts` | Client API requests and response validation |
| `features/discover/api/search-technology.ts` | Hacker News integration |
| `features/discover/api/search-developers.ts` | GitHub integration |
| `features/discover/api/search-locations.ts` | Geoapify integration |
| `features/discover/utils/flatten-discover-results.ts` | Result flattening and deduplication |
| `features/discover/utils/discover-retry.ts` | Retry classification and delay strategy |
| `features/discover/utils/fetch-upstream.ts` | Upstream request lifecycle management |
| `features/discover/utils/get-discover-error-details.ts` | Client-facing error interpretation |
| `features/discover/schemas/discover-response.schema.ts` | Normalized response validation |
| `app/api/discover/route.ts` | Internal API validation and adapter dispatch |
| `app/api/discover/route.test.ts` | Route handler contract verification |

---

## Conclusion

Independent TanStack Query instances provide an appropriate
architecture for the Discover multi-source search interface.

The selected approach allows each external data source to
maintain its own asynchronous state, pagination, caching,
error handling, and recovery behavior.

This improves fault isolation and progressive result
availability while preserving clear component and query
responsibilities.

Although independent queries introduce additional requests,
cache entries, and coordination requirements, these
trade-offs are justified by the user experience and
architectural requirements of Discover.

The aggregate API operation remains available for consumers
requiring a unified all-or-nothing response.

The architecture therefore supports both aggregate API
consumption and independent client-side query management
without requiring them to share the same response lifecycle.

---

## Related Documentation

- [Discover Architecture](../features/discover.md)
- [ADR 0001: URL-Based Discover Search State](0001-discover-url-state.md)
- [ADR 0003: Server-Side Discover API Boundary](0003-discover-api-boundary.md)
- [SignalBoard README](../../README.md)
