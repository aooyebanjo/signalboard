# ADR 0003: Server-Side Discover API Boundary

## Status

Accepted

---

## Context

The Discover feature integrates multiple external data providers
to provide a unified search experience within SignalBoard.

The supported external providers are:

- Hacker News through the Algolia Search API.
- GitHub through the GitHub Search API.
- Geoapify through the Geocoding API.

Each provider exposes its own:

- API endpoints.
- Authentication requirements.
- Request parameters.
- Response structures.
- Pagination conventions.
- Error responses.
- Rate limits.
- Availability characteristics.

Directly integrating these external APIs into Client Components
would introduce several architectural challenges:

- Exposure of private API credentials.
- Tight coupling between UI components and external response formats.
- Inconsistent error handling.
- Repeated request validation logic.
- Repeated response normalization logic.
- Inconsistent pagination behavior.
- Increased component complexity.
- Increased testing and maintenance requirements.
- Potential cross-origin request restrictions.

The Discover feature requires a controlled application boundary
that isolates external service integration from presentation
and client-side asynchronous state management.

The architecture must balance security, maintainability,
performance, resilience, and implementation complexity.

---

## Decision

Introduce a server-side API boundary using a Next.js
App Router Route Handler.

The Discover feature exposes the following internal endpoint:

```http
GET /api/discover
```

Client Components communicate with this internal endpoint
through a dedicated client API layer.

The route handler validates incoming requests and delegates
external API integration to server-only adapters.

Each adapter is responsible for:

- Constructing provider-specific requests.
- Applying provider-specific authentication.
- Validating external response data.
- Normalizing external response structures.
- Interpreting provider-specific pagination metadata.

A shared upstream fetch utility is responsible for:

- Executing external HTTP requests.
- Enforcing request timeouts.
- Propagating cancellation signals.
- Classifying upstream HTTP failures.
- Classifying network failures.
- Parsing upstream JSON responses.

The route handler validates normalized responses before
returning them to the client.

The client API layer independently validates successful
responses before returning data to TanStack Query.

This establishes a controlled application-level API contract
between the Discover interface and its external dependencies.

---

## System Architecture

### 1. Layered Architecture

```mermaid
flowchart TD
    A[Discover Client Components]
    B[TanStack Query Hooks]
    C[Client API Layer]
    D[Next.js Route Handler]
    E[Request Validation]

    F[Technology Adapter]
    G[Developers Adapter]
    H[Locations Adapter]

    I[Shared Upstream Fetch Utility]

    J[Hacker News API]
    K[GitHub API]
    L[Geoapify API]

    A --> B
    B --> C
    C --> D
    D --> E

    E --> F
    E --> G
    E --> H

    F --> I
    G --> I
    H --> I

    I --> J
    I --> K
    I --> L
```

The architecture separates presentation, asynchronous state
management, request coordination, external integration,
and runtime validation.

### 2. Browser and Server Boundaries

```mermaid
flowchart LR
    subgraph Browser
        A[Client Components]
        B[TanStack Query]
        C[Client API Layer]

        A --> B
        B --> C
    end

    subgraph NextServer[Next.js Server]
        D[Discover Route Handler]
        E[Server Adapters]
        F[Upstream Fetch Utility]
        G[Private Environment Variables]

        D --> E
        E --> F
        G --> E
    end

    subgraph ExternalServices[External Services]
        H[Hacker News]
        I[GitHub]
        J[Geoapify]
    end

    C -->|Internal HTTP Request| D

    F --> H
    F --> I
    F --> J
```

Private credentials and provider-specific integration logic
remain within the server boundary.

The browser receives normalized application data rather
than raw external API responses.

---

## Layer Responsibilities

| Layer | Responsibility |
| --- | --- |
| Client Components | Presentation and user interaction |
| URL state hook | Committed search parameter management |
| TanStack Query hooks | Asynchronous server state management |
| Client API layer | Internal HTTP communication and response validation |
| Route handler | Request validation, dispatch, and response coordination |
| Server adapters | Provider-specific integration and normalization |
| Upstream fetch utility | HTTP execution, timeouts, cancellation, and error classification |
| Zod schemas | Runtime data validation |
| TypeScript types | Compile-time application contracts |
| Error response utility | Structured client-facing error responses |

Each layer has a distinct responsibility.

Presentation components do not need to understand how
external providers authenticate requests, structure their
responses, or represent pagination.

---

## Internal API Contract

### 1. Endpoint

```http
GET /api/discover
```

### 2. Request Parameters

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

Example request:

```http
GET /api/discover?q=react&category=technology&page=2
```

### 3. Request Validation

The internal API validates incoming search parameters
before invoking external adapters.

Validation includes:

- Required search text.
- Whitespace normalization.
- Maximum search length of 200 characters.
- Supported category values.
- Positive integer page numbers.

Additional category-specific constraints are enforced
by the route handler.

### 4. Pagination Constraints

| Category | Supported pagination |
| --- | --- |
| Technology | Positive page numbers |
| Developers | Pages 1 through 100 |
| Locations | Page 1 only |
| All | Page 1 only |

Invalid request parameters return HTTP 400.

Unsupported pagination requests also return HTTP 400,
with a distinct application error code.

### 5. Normalized Response Contract

Successful responses use a consistent structure.

```typescript
interface DiscoverSearchResponse<T> {
  results: T[];
  hasMore: boolean;
  nextCursor: string | null;
}
```

The example illustrates the normalized response contract.

The actual application types provide additional
Discover-specific type constraints.

### 6. Example Successful Response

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

The example contains illustrative data rather than a
captured live API response.

### 7. Empty Results

An empty result collection is a valid successful response.

```json
{
  "results": [],
  "hasMore": false,
  "nextCursor": null
}
```

The absence of matching search results is not considered
an application error.

---

## Server and Client Boundaries

### 1. Next.js App Router

The Discover feature uses the Next.js App Router to
separate page composition, client-side interactivity,
and server-side request handling.

The page entry point is located at:

`app/discover/page.tsx`

The internal API route is located at:

`app/api/discover/route.ts`

These files have different responsibilities.

The page composes the user interface, while the route
handler exposes an HTTP endpoint.

### 2. Client-Side Responsibilities

Client Components are responsible for:

- Controlled search input.
- Category selection.
- URL synchronization.
- Pagination interactions.
- TanStack Query integration.
- Result rendering.
- Loading-state presentation.
- Error-state presentation.
- User-initiated recovery actions.

Client Components communicate with the internal API
through the dedicated client API layer.

They do not directly import external API adapters.

### 3. Server-Side Responsibilities

Server-side modules are responsible for:

- Accessing private environment variables.
- Constructing authenticated external requests.
- Executing external API operations.
- Validating external responses.
- Normalizing provider-specific data.
- Classifying upstream failures.
- Returning structured application responses.

### 4. Server-Only Module Protection

External adapters and protected server utilities use:

```typescript
import "server-only";
```

This marks modules as server-only and helps Next.js detect
accidental imports into the client module graph.

Conceptual example:

```typescript
import "server-only";

export async function searchTechnology(
  query: string,
  page: number,
  signal?: AbortSignal
) {
  // External API integration.
}
```

The server-only marker does not independently authenticate
requests or authorize access to an HTTP endpoint.

It protects the server-client module boundary.

### 5. Component Composition

Server Components can render Client Components and pass
server-rendered content through children or other
renderable props.

A Client Component must not directly import a server-only
module.

Importing a component into a client module graph does not
preserve its Server Component execution semantics.

The Discover architecture maintains these boundaries by
using HTTP communication between client-side query logic
and server-side API integration.

### 6. Route Handlers Versus Server Components

Server Components and Route Handlers both execute
server-side logic, but they serve different purposes.

| Server Components | Route Handlers |
| --- | --- |
| Produce React-renderable output | Produce HTTP responses |
| Participate in page rendering | Expose HTTP endpoints |
| Can directly access server modules | Can directly access server modules |
| Can compose Client Components | Handle HTTP methods |
| Support server-rendered data fetching | Support client-initiated HTTP requests |

Server Components do not inherently require an internal
HTTP request to access server-side data.

They can call server-only functions directly when appropriate.

Discover uses a Route Handler because its primary search
workflow is driven by client-side interaction and
TanStack Query.

This decision does not establish a requirement that every
server-side data operation must pass through an internal API.

---

## External API Adapters

Each external provider has a dedicated server-side adapter.

| Adapter | External provider |
| --- | --- |
| search-technology.ts | Hacker News through Algolia |
| search-developers.ts | GitHub Search API |
| search-locations.ts | Geoapify Geocoding API |

The adapters isolate provider-specific implementation details
from the route handler and presentation components.

### 1. Technology Adapter

The Technology adapter communicates with the Algolia
Hacker News Search API.

External endpoint:

`https://hn.algolia.com/api/v1/search`

The adapter is responsible for:

- Constructing search parameters.
- Restricting results to stories.
- Applying the configured page size.
- Converting one-based application page numbers to
  zero-based upstream page numbers.
- Validating the external response.
- Normalizing story data.
- Calculating next-page availability.

The normalized Technology result includes:

- type
- id
- title
- url
- score
- commentCount

### 2. Developers Adapter

The Developers adapter communicates with the GitHub
Search API.

External endpoint:

`https://api.github.com/search/users`

The adapter is responsible for:

- Constructing GitHub search parameters.
- Applying authentication headers when configured.
- Validating the external response.
- Normalizing GitHub user data.
- Interpreting pagination metadata.
- Enforcing GitHub's result retrieval limit.

The normalized Developers result includes:

- type
- id
- username
- avatarUrl
- profileUrl
- bio

The GitHub user search response does not provide complete
profile information.

The biography field is therefore represented as a
nullable value.

### 3. Locations Adapter

The Locations adapter communicates with the Geoapify
Geocoding API.

External endpoint:

`https://api.geoapify.com/v1/geocode/search`

The adapter is responsible for:

- Constructing location search parameters.
- Applying the private Geoapify API credential.
- Validating the external response.
- Normalizing geographic information.
- Returning a single-page response.

The normalized Locations result includes:

- type
- id
- name
- formattedAddress
- latitude
- longitude

### 4. Adapter Design Principle

The adapters translate provider-specific contracts into
application-specific contracts.

This reduces coupling between the Discover application
and external services.

Changes to an external response format can often be
addressed within the corresponding adapter and schema
without requiring changes throughout the user interface.

---

## Data Normalization

External providers expose different field names,
data structures, and pagination conventions.

The Discover API boundary normalizes these differences.

### 1. Field Normalization

For example:

| Provider | External field | Normalized field |
| --- | --- | --- |
| Hacker News | objectID | id |
| Hacker News | points | score |
| Hacker News | num_comments | commentCount |
| GitHub | login | username |
| GitHub | avatar_url | avatarUrl |
| GitHub | html_url | profileUrl |
| Geoapify | lat | latitude |
| Geoapify | lon | longitude |

The normalized field names reflect the application's
internal naming conventions.

### 2. Discriminated Union

Discover represents search results using a discriminated
union.

Conceptual example:

```typescript
type DiscoverResult =
  | DiscoverTechnologyResult
  | DiscoverDeveloperResult
  | DiscoverLocationResult;
```

Each result includes a type property that identifies
its category.

Conceptual rendering example:

```typescript
switch (result.type) {
  case "technology":
    return result.title;

  case "developers":
    return result.username;

  case "locations":
    return result.name;
}
```

TypeScript uses the discriminant to narrow the result type.

This allows category-specific properties to be accessed
without unnecessary type assertions.

### 3. Pagination Normalization

The external providers use different pagination contracts.

Discover exposes a consistent application-level representation:

```typescript
{
  hasMore: boolean;
  nextCursor: string | null;
}
```

Technology pagination is derived from Algolia's
pagination metadata.

Developers pagination is derived from GitHub's pagination
metadata and maximum result retrieval constraints.

Locations always returns:

```typescript
{
  hasMore: false,
  nextCursor: null
}
```

The current nextCursor representation contains a page
number encoded as a string.

It is not an opaque database cursor.

### 4. Benefits

Data normalization provides:

- Consistent application contracts.
- Reduced presentation-layer complexity.
- Improved type safety.
- Reduced dependency on provider-specific field names.
- Consistent pagination handling.
- More reusable result components.
- More predictable testing inputs.

---

## Runtime Validation

TypeScript provides compile-time type checking.

It does not independently guarantee that external HTTP
responses conform to declared application types.

Discover therefore uses Zod to validate data at
multiple application boundaries.

### 1. Validation Flow

```mermaid
flowchart TD
    A[Incoming HTTP Request]
    B[Request Schema Validation]
    C[Category-Specific Validation]
    D[External API Request]
    E[External Response Schema Validation]
    F[Data Normalization]
    G[Internal Response Schema Validation]
    H[HTTP Response]
    I[Client Response Schema Validation]
    J[TanStack Query Cache]
    K[UI Rendering]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
```

### 2. Incoming Request Validation

The Discover query schema validates incoming URL parameters.

The route handler uses safeParse to distinguish valid
requests from invalid requests.

Conceptual implementation:

```typescript
const parsedQuery = discoverQuerySchema.safeParse({
  q: searchParams.get("q"),
  category: searchParams.get("category") ?? undefined,
  page: searchParams.get("page") ?? undefined,
});

if (!parsedQuery.success) {
  // Return a structured HTTP 400 response.
}
```

The route handler does not invoke external adapters
when request validation fails.

### 3. External Response Validation

Each provider has a dedicated Zod schema.

| Schema | Responsibility |
| --- | --- |
| algolia-search.schema.ts | Validate Hacker News search responses |
| github-user-search.schema.ts | Validate GitHub search responses |
| geoapify-search.schema.ts | Validate Geoapify search responses |

External response data is validated before being
normalized into the application contract.

### 4. Internal Response Validation

The route handler validates the normalized response
before returning it to the browser.

Conceptual implementation:

```typescript
const validatedResponse =
  discoverResponseSchema.parse(result);

return Response.json(validatedResponse);
```

This protects the internal API contract against
unexpected normalization defects.

The response schema verifies result structures and
pagination metadata consistency.

### 5. Client Response Validation

The client API layer validates successful responses
before returning them to TanStack Query.

Conceptual implementation:

```typescript
const data: unknown = await response.json();

return discoverResponseSchema.parse(data);
```

This provides an additional runtime contract boundary
before data enters the query cache.

### 6. Validation Failure Semantics

Validation failures have different meanings depending
on where they occur.

| Validation boundary | Meaning |
| --- | --- |
| Incoming request | The caller supplied invalid parameters |
| External response | The provider returned unexpected data |
| Normalized internal response | The application produced an invalid response |
| Client response | The received response violated the expected contract |

Invalid incoming requests return HTTP 400.

Malformed upstream JSON is classified as an upstream
invalid-response failure.

Unexpected normalized response validation failures
currently produce a generic HTTP 500 response.

External provider schema validation failures are not yet
consistently classified as dedicated upstream errors.

Improving this classification remains a future enhancement.

### 7. Validation Trade-Offs

Runtime validation introduces additional processing work.

Validating the normalized response on both the server
and client also introduces some duplicated validation.

These costs are accepted because the architecture
prioritizes predictable application contracts and
defensive handling of untrusted external data.

---

## Shared Upstream Fetch Utility

External adapters share a common upstream request utility.

The utility is located at:

`features/discover/utils/fetch-upstream.ts`

### 1. Motivation

Without a shared utility, each adapter would need to
independently implement:

- Fetch execution.
- HTTP status handling.
- Network error handling.
- Timeout management.
- Request cancellation.
- JSON parsing.
- Error classification.

Duplicating this behavior across adapters would increase
maintenance requirements and the risk of inconsistent
failure handling.

### 2. Shared Responsibilities

The upstream fetch utility centralizes:

- External HTTP request execution.
- Request headers.
- Request timeout enforcement.
- AbortSignal coordination.
- HTTP status classification.
- JSON response parsing.
- Network failure classification.

Provider-specific response schemas and data normalization
remain within the adapters.

### 3. HTTP Errors Versus Network Errors

The Fetch API does not reject a promise solely because
the server returns an unsuccessful HTTP status.

For example, an HTTP 404 or HTTP 500 response normally
fulfills the fetch promise with a Response object.

The response status must be inspected explicitly.

Conceptual implementation:

```typescript
const response = await fetch(url, options);

if (!response.ok) {
  // Classify the unsuccessful HTTP response.
}
```

Network failures and request cancellation can cause
the fetch promise to reject.

JSON parsing can also fail independently after a
successful HTTP response has been received.

The upstream utility distinguishes these failure categories.

### 4. Request Cache Policy

The upstream fetch utility uses:

```typescript
cache: "no-store"
```

This avoids relying on the Next.js persistent fetch cache
for external Discover search requests.

TanStack Query remains the primary client-side cache
management mechanism for Discover.

The no-store configuration does not eliminate all
possible caching elsewhere in the network infrastructure.

---

## Structured Error Handling

The Discover API boundary provides consistent application
error responses across external providers.

### 1. Custom Upstream Error

The DiscoverUpstreamError class represents classified
external service failures.

It extends the native JavaScript Error class.

Error information can include:

- Source.
- Application error code.
- Error message.
- HTTP response status.
- Original upstream HTTP status.
- Retry-After information.
- Original error cause.

Conceptual example:

```typescript
throw new DiscoverUpstreamError({
  source: "github",
  code: "UPSTREAM_RATE_LIMITED",
  message: "GitHub search rate limit exceeded",
  status: 429,
  upstreamStatus: 429,
  retryAfter: "60",
});
```

The custom error class allows the application to distinguish
classified upstream failures from unexpected internal errors.

### 2. Error Classification

| Application error code | HTTP status | Meaning |
| --- | --- | --- |
| INVALID_SEARCH_PARAMS | 400 | Invalid search parameters |
| INVALID_PAGE | 400 | Unsupported pagination request |
| UPSTREAM_RATE_LIMITED | 429 | External provider rate limit exceeded |
| REQUEST_ABORTED | 499 | Request cancellation |
| INTERNAL_SERVER_ERROR | 500 | Unexpected internal failure |
| UPSTREAM_REQUEST_FAILED | 502 | External provider rejected the request |
| UPSTREAM_NETWORK_ERROR | 502 | External network failure |
| UPSTREAM_INVALID_RESPONSE | 502 | Classified invalid external response |
| UPSTREAM_UNAVAILABLE | 503 | External service unavailable |
| UPSTREAM_TIMEOUT | 504 | External request timed out |

HTTP 499 is a non-standard application convention
used to represent canceled requests.

A disconnected client may never receive this response.

### 3. Upstream Status Translation

External HTTP status codes are not always forwarded
directly to the browser.

For example, an external GitHub HTTP 401 response may
indicate a problem with the application's server-side
credential rather than the browser user's authentication.

Returning HTTP 401 directly to the browser could
misrepresent the failure.

Discover translates such upstream failures into an
appropriate application-level response.

Illustrative mappings:

| Upstream condition | Internal API response |
| --- | --- |
| GitHub authentication failure | 502 |
| External service HTTP 500 | 503 |
| Classified rate-limit failure | 429 |
| External request timeout | 504 |
| External network failure | 502 |

The original upstream status can remain available
for server-side diagnostics.

### 4. Error Response Utility

The error response utility is located at:

`features/discover/utils/create-discover-error-response.ts`

Its responsibilities include:

- Identifying classified upstream errors.
- Selecting the appropriate HTTP status.
- Constructing structured error responses.
- Propagating Retry-After information when available.
- Logging appropriate server-side diagnostics.
- Sanitizing unexpected internal failures.

### 5. Structured Upstream Error Response

Illustrative response:

```json
{
  "error": "GitHub search rate limit exceeded",
  "code": "UPSTREAM_RATE_LIMITED",
  "source": "github"
}
```

The HTTP response may also contain:

```http
Retry-After: 60
```

### 6. Unexpected Internal Errors

Unexpected failures produce a generic response.

```json
{
  "error": "Unable to complete search",
  "code": "INTERNAL_SERVER_ERROR"
}
```

Internal exception details are not automatically exposed
to the browser.

This includes:

- Stack traces.
- Original error causes.
- Private configuration values.
- Internal implementation details.

### 7. Unknown Thrown Values

JavaScript permits throwing values that are not
instances of Error.

For example:

```typescript
throw "Unexpected upstream failure";
```

The error response utility must therefore safely
handle unknown thrown values.

Conceptual type narrowing:

```typescript
const errorName =
  error instanceof Error
    ? error.name
    : "Unknown Error";
```

This prevents the error-handling implementation from
assuming that every thrown value exposes Error properties.

---

## Error Propagation Flow

```mermaid
flowchart TD
    A[External API Request]
    B{Request Outcome}

    C[Successful Response]
    D[Classified Upstream Error]
    E[Unexpected Internal Error]

    F[Normalize and Validate]
    G[Structured Error Response]
    H[Generic Error Response]

    I[Client API Layer]
    J[TanStack Query]
    K[Discover UI]

    A --> B

    B -->|Success| C
    B -->|Upstream Failure| D
    B -->|Unexpected Failure| E

    C --> F
    D --> G
    E --> H

    F --> I
    G --> I
    H --> I

    I --> J
    J --> K
```

The server-side boundary converts provider-specific failures
into application-level responses.

The client API layer interprets unsuccessful HTTP responses
and exposes structured application errors to TanStack Query.

The UI can then present appropriate error and recovery states
without depending on provider-specific error formats.

---

## Request Cancellation and Timeouts

### 1. Client-Side Cancellation

TanStack Query provides an AbortSignal to its query function.

The client API layer forwards the signal to fetch.

Conceptual implementation:

```typescript
const response = await fetch(url, {
  signal,
});
```

When a query becomes obsolete or inactive, TanStack Query
can abort its consumed signal.

This attempts to reduce unnecessary request processing.

### 2. Server-Side Request Signal

The Next.js Route Handler receives a request signal.

The route handler forwards that signal to the selected
external API adapter.

Conceptual implementation:

```typescript
const signal = request.signal;

const result = await searchTechnology(
  query,
  page,
  signal
);
```

The adapter forwards the signal to the upstream fetch utility.

### 3. Request Timeout

The upstream fetch utility uses a default timeout of
8,000 milliseconds per external request attempt.

A timeout signal is created using AbortSignal.timeout.

Conceptual implementation:

```typescript
const timeoutSignal = AbortSignal.timeout(8000);
```

### 4. Combining Cancellation Signals

When an external request signal is available, the upstream
utility combines it with the timeout signal.

Conceptual implementation:

```typescript
const combinedSignal = signal
  ? AbortSignal.any([signal, timeoutSignal])
  : timeoutSignal;
```

The combined signal is forwarded to the upstream
fetch operation.

```typescript
const response = await fetch(url, {
  signal: combinedSignal,
  cache: "no-store",
});
```

The combined signal becomes aborted when one of its
associated signals aborts.

### 5. Cancellation Flow

```mermaid
flowchart TD
    A[TanStack Query]
    B[Client AbortSignal]
    C[Browser Fetch]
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

### 6. Cancellation Versus Timeout

Request cancellation and request timeout represent
different failure conditions.

| Condition | Application error |
| --- | --- |
| Request signal aborts first | REQUEST_ABORTED |
| Timeout signal aborts first | UPSTREAM_TIMEOUT |

The upstream utility uses the combined signal's abort
reason and the timeout signal to distinguish these
conditions.

### 7. Cooperative Cancellation

Cancellation is cooperative.

An AbortSignal communicates that an operation should
stop, but the receiving operation must respond to it.

The browser-side signal and server-side request signal
are separate JavaScript objects.

Cancellation propagation across the HTTP boundary
depends on the runtime, server, and network infrastructure.

Cancellation does not guarantee that an external service
stops processing a request it has already received.

### 8. Cancellation and Query Identity

Request cancellation is not the sole mechanism protecting
the UI from obsolete search results.

TanStack Query uses query keys to associate retrieved
data with specific search parameters.

Query-key isolation and cancellation address different
concerns:

- Query-key isolation separates cached data.
- Cancellation attempts to reduce unnecessary work.

---

## Retry Strategy

The server-side API boundary classifies errors.

TanStack Query determines whether a failed client request
should be retried.

This separates failure interpretation from client-side
recovery policy.

### 1. Retryable Failures

Potentially transient failures include:

- External service unavailability.
- Network failures.
- Request timeouts.
- Unexpected internal server failures.

### 2. Non-Retryable Failures

Automatic retries are excluded for conditions including:

- Invalid request parameters.
- Unsupported pagination requests.
- Rate-limit failures.
- Classified upstream request failures.
- Classified invalid upstream responses.
- Client-side Zod validation failures.
- Request cancellation.
- AbortError exceptions.

### 3. Retry Limit

Retryable requests support a maximum of two automatic
retries after the initial attempt.

This limits repeated external API consumption.

### 4. Exponential Backoff

The retry delay uses exponential backoff with a
maximum delay of 10 seconds.

Conceptual implementation:

```typescript
Math.min(1000 * 2 ** attemptIndex, 10000);
```

With the current retry limit, the normal automatic retry
delays are one second and two seconds.

### 5. Retry-After Propagation

When an external provider supplies Retry-After information,
the server-side API boundary propagates that information
through the internal HTTP response.

The current retry implementation does not automatically
schedule retries according to the Retry-After value.

Improved rate-limit cooldown handling remains a
future enhancement.

### 6. Timeout and Retry Interaction

The eight-second upstream timeout applies to an
individual request attempt.

It is not a maximum duration for the complete
client-side retry lifecycle.

For example, three attempts that each reach the timeout,
combined with the configured retry delays, could take
approximately:

```text
8 seconds
+ 1 second retry delay
+ 8 seconds
+ 2 seconds retry delay
+ 8 seconds
= 27 seconds
```

This is a simplified illustrative calculation.

Actual duration depends on network conditions,
server processing, scheduling, cancellation, and
the type of failure encountered.

---

## Security Considerations

### 1. Private API Credentials

Private external API credentials are stored in
server-side environment variables.

Example configuration:

```dotenv
GITHUB_TOKEN=your_github_token
GEOAPIFY_API_KEY=your_geoapify_api_key
```

The example contains placeholders rather than
actual credentials.

Private credentials must not be committed to
version control.

### 2. Environment Variable Exposure

Next.js supports environment variables using the
NEXT_PUBLIC_ prefix.

Values using this prefix can be included in client-side
JavaScript when referenced appropriately.

Private API credentials must not use this prefix.

For example:

```dotenv
GITHUB_TOKEN=your_github_token
```

Is appropriate for a private server-side credential.

The following is not appropriate for a private credential:

```dotenv
NEXT_PUBLIC_GITHUB_TOKEN=your_github_token
```

### 3. Server-Side Credential Usage

The Developers adapter constructs GitHub authentication
headers on the server.

The Locations adapter applies the Geoapify API
credential to the external request on the server.

The browser communicates only with the internal
Discover API.

The private credentials are not required by the
Discover Client Components.

### 4. Request Validation

The API boundary validates incoming parameters before
forwarding requests to external providers.

This reduces malformed requests and unsupported
operations.

Client-side validation alone is insufficient because
HTTP endpoints can be invoked independently of the UI.

Server-side validation remains necessary even when
the interface restricts available input values.

### 5. Error Sanitization

Unexpected internal failures are converted into
generic client-facing responses.

Sensitive exception details should not be exposed
through API responses.

Server-side diagnostic logging should also avoid
recording private credentials or sensitive request data.

### 6. Controlled External Destinations

The Discover adapters construct requests using
application-controlled external API endpoints.

The user supplies search parameters rather than
arbitrary upstream request URLs.

This limits exposure to risks associated with
unrestricted server-side request forwarding.

### 7. Cross-Origin Requests

The browser communicates with a same-origin internal
Discover endpoint in the standard application deployment.

The server communicates with external providers.

This avoids requiring the browser to make direct
cross-origin requests to every external API.

Browser CORS restrictions do not apply to server-to-server
requests in the same way they apply to browser requests.

However, the server must still satisfy upstream
authentication and access requirements.

### 8. Public Endpoint Limitations

Protecting API credentials does not independently
protect the internal endpoint from abuse.

An external caller may still invoke the Discover
endpoint directly if it is publicly accessible.

The current API boundary should not be interpreted as
a complete authentication, authorization, or
abuse-prevention system.

Future security improvements may include:

- Application-level rate limiting.
- Request quotas.
- Abuse detection.
- Authentication where required.
- Authorization where required.
- Operational monitoring.

---

## Performance Considerations

### 1. Additional Network Boundary

Introducing an internal API endpoint adds an additional
application-level request boundary.

The browser sends a request to the Next.js server,
which communicates with the external provider.

This introduces additional server processing and
potential network latency compared with a direct
browser-to-provider request.

The cost is accepted in exchange for:

- Credential protection.
- Consistent application contracts.
- Centralized error handling.
- Runtime validation.
- Provider abstraction.
- Improved maintainability.

### 2. Client-Side Caching

TanStack Query manages client-side Discover caching.

The current query configuration includes:

| Configuration | Value |
| --- | --- |
| staleTime | 60 seconds |
| gcTime | 5 minutes |

Fresh cached data can normally be reused without
initiating another automatic request.

Cache reuse can reduce repeated internal API requests
and associated upstream requests.

### 3. Debounced Search

Search input is debounced before committed search
parameters are updated.

This reduces unnecessary requests generated during
rapid typing.

The API boundary and debounce mechanism address
different responsibilities.

The API boundary controls external integration.

Debouncing controls how frequently searches are initiated.

### 4. Independent Category Requests

The All category interface uses independent
TanStack Query instances.

Each category communicates with the same internal
API boundary using category-specific parameters.

This allows progressive rendering and independent
failure recovery.

The decision is documented separately in:

[ADR 0002: Independent Multi-Source Discover Queries](0002-independent-discover-queries.md)

### 5. Response Normalization

Returning normalized application data avoids exposing
unnecessary provider-specific response fields.

This can reduce response payload size and simplify
client-side processing.

The actual performance impact depends on the external
response and normalized application contract.

### 6. Performance Measurement

The current architecture does not claim specific
measured latency, throughput, or resource improvements.

Future optimization decisions should be supported
by profiling and benchmark results.

---

## Aggregate API Operation

The Discover API boundary supports both individual
category requests and aggregate All requests.

### 1. Individual Category Requests

An individual category request dispatches to one
external adapter.

Example:

```http
GET /api/discover?q=react&category=technology&page=2
```

The route handler validates the request and invokes
the Technology adapter.

### 2. Aggregate Requests

An aggregate request dispatches to all supported
external adapters.

Example:

```http
GET /api/discover?q=react&category=all
```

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

The normalized result collections are combined
into a single response.

Aggregate pagination is not supported.

The aggregate response therefore returns:

```typescript
{
  hasMore: false,
  nextCursor: null
}
```

### 3. Aggregate Failure Semantics

The aggregate operation maintains an all-or-nothing
success contract.

If one adapter rejects, Promise.all rejects.

Promise.all does not automatically cancel the
remaining operations.

The remaining operations may continue unless
additional cancellation coordination is implemented.

### 4. Relationship to the All Category Interface

The Discover All category interface uses independent
category-specific queries rather than relying on
the aggregate response.

This allows the API boundary to support different
consumption strategies without requiring different
external integration implementations.

---

## Architectural Principles

### 1. Separation of Concerns

Each layer is responsible for a specific aspect
of the search workflow.

Presentation components render data.

Query hooks manage asynchronous server state.

The route handler coordinates HTTP requests.

Adapters integrate external providers.

Schemas validate runtime data.

Utilities centralize shared behavior.

### 2. Single Responsibility Principle

The architecture aims to give modules focused
responsibilities and reasons to change.

For example:

- The GitHub adapter changes when GitHub integration
  requirements change.
- The Discover response schema changes when the
  normalized application contract changes.
- The error response utility changes when client-facing
  error translation requirements change.
- The result component changes when presentation
  requirements change.

This reduces the need to modify unrelated modules.

### 3. Abstraction

The internal API provides an abstraction over
multiple external services.

Client Components consume application-level data
rather than provider-specific response structures.

The abstraction does not remove all provider
differences.

Category-specific result types and pagination
constraints remain explicit where necessary.

### 4. Dependency Isolation

External provider integration is isolated within
server-side adapters.

The route handler depends on adapter functions
rather than directly implementing every provider's
HTTP integration.

This allows adapter dependencies to be replaced
with controlled mocks during route testing.

### 5. DRY

Shared request execution and error classification
are centralized in the upstream fetch utility.

This reduces duplication of knowledge across
external adapters.

Provider-specific behavior remains within the
corresponding adapter.

The architecture avoids forcing unrelated provider
behavior into an overly generic abstraction.

### 6. Defense in Depth

Validation and boundary protection are applied
at multiple layers.

Examples include:

- Client-side input restrictions.
- Server-side request validation.
- External response validation.
- Internal response validation.
- Client response validation.
- Server-only module protection.
- Structured error sanitization.

These mechanisms address different failure modes.

They do not independently establish complete
application security.

### 7. Backend for Frontend Characteristics

The Discover API boundary exhibits characteristics
of a Backend for Frontend architecture.

It provides a server-side interface tailored to
the requirements of the Discover user interface.

Examples include:

- Normalized response contracts.
- Category-specific pagination.
- Application-specific error codes.
- External provider abstraction.
- Aggregate and individual category operations.

The implementation is contained within the
Next.js application.

It is not a separately deployed backend service
or a general-purpose API gateway.

---

## Alternatives Considered

### Alternative 1: Direct Browser-to-Provider Requests

Allow Client Components or client-side query functions
to communicate directly with external APIs.

Conceptual architecture:

```mermaid
flowchart TD
    A[Discover Client]

    B[Hacker News API]
    C[GitHub API]
    D[Geoapify API]

    A --> B
    A --> C
    A --> D
```

#### Advantages

- Fewer application-level request boundaries.
- Reduced server-side processing.
- Simpler implementation for some public APIs.
- Potentially lower request latency.

#### Disadvantages

- Private API credentials cannot safely be embedded
  in client-side code.
- Increased exposure to provider-specific contracts.
- Potential browser CORS restrictions.
- More client-side normalization logic.
- More client-side error classification logic.
- Increased coupling between the UI and external APIs.
- Less centralized control over upstream integration.

#### Reason for Rejection

Discover integrates providers that require or benefit
from private server-side credentials.

It also requires consistent validation, normalization,
pagination, and error handling.

A server-side API boundary satisfies these requirements
more directly.

Direct browser requests remain a valid option for
appropriate public APIs that do not require private
credentials or additional server-side coordination.

---

### Alternative 2: Direct Server Component Data Fetching

Retrieve external data directly within Server Components
or server-only functions invoked by Server Components.

#### Advantages

- Private credentials remain on the server.
- Avoids unnecessary internal HTTP requests during
  server rendering.
- Supports server-rendered data retrieval.
- Can simplify initial page data fetching.
- Integrates with Next.js server rendering capabilities.

#### Disadvantages

- Does not directly provide an HTTP endpoint for
  client-side TanStack Query requests.
- Interactive searches require an additional mechanism
  to initiate server-side work.
- Frequent client-driven search changes may require
  additional navigation or rendering coordination.
- Independent client-side pagination and retry behavior
  require additional integration.

#### Reason for Rejection

Discover is primarily an interactive, client-driven
search feature.

Its asynchronous state is managed through TanStack Query.

A Route Handler provides a natural HTTP boundary for
searching, pagination, retries, and cancellation.

Direct server-side function calls remain appropriate
for Server Components when an internal HTTP request
is unnecessary.

This alternative is not inherently inferior.

It addresses a different data-fetching workflow.

---

### Alternative 3: Server Actions

Use Next.js Server Actions or Server Functions to
execute Discover search operations.

#### Advantages

- Server-side execution.
- Access to private environment variables.
- Framework-supported client-to-server invocation.
- Ability to reuse server-only integration functions.

#### Disadvantages

- Discover is a read-oriented search operation.
- A conventional GET endpoint more directly represents
  the search request semantics.
- Integration with the existing fetch-based query
  architecture would require additional adaptation.
- HTTP status and response header handling would require
  a different application contract.
- Server Actions are primarily designed for mutation
  and action-oriented workflows.

#### Reason for Rejection

The Discover feature benefits from a conventional
HTTP GET interface.

Route Handlers provide explicit control over HTTP
status codes, response headers, query parameters,
and response bodies.

Server Actions remain appropriate for other
SignalBoard workflows where their execution model
better matches the feature requirements.

---

### Alternative 4: Single Route Handler Containing All Integration Logic

Implement external request construction, authentication,
validation, normalization, pagination, and error handling
directly within the Discover route handler.

#### Advantages

- Fewer files.
- Straightforward initial implementation.
- All request processing is visible in one location.
- Minimal initial abstraction.

#### Disadvantages

- Route handler complexity increases as providers
  and requirements expand.
- Provider-specific behavior becomes tightly coupled
  to HTTP request coordination.
- Shared upstream behavior may be duplicated.
- Testing individual integration responsibilities
  becomes more difficult.
- Reusing provider integration logic becomes harder.
- Changes to one provider can affect unrelated logic.

#### Reason for Rejection

Discover integrates multiple independent providers
with different response formats and pagination rules.

Dedicated adapters and shared utilities provide
clearer responsibilities and more focused testing
boundaries.

---

### Alternative 5: Separate Backend Service

Create a dedicated backend application responsible
for external API integration.

For example, a separate Node.js service using Express
or another backend framework.

#### Advantages

- Independent deployment and scaling.
- Stronger separation between frontend and backend
  application infrastructure.
- Potential reuse across multiple client applications.
- Dedicated backend operational tooling.

#### Disadvantages

- Additional infrastructure.
- Additional deployment complexity.
- Additional service configuration.
- Additional network communication.
- Additional monitoring requirements.
- Increased maintenance overhead.
- Additional cross-origin and authentication
  considerations where applicable.

#### Reason for Rejection

The current SignalBoard requirements do not justify
a separately deployed backend service.

Next.js Route Handlers provide sufficient server-side
capabilities for the current Discover implementation.

A separate backend may become appropriate if future
requirements introduce independent scaling, multiple
client applications, or more complex backend workloads.

---

## Architectural Comparison

| Concern | Direct Browser Requests | Server Component Fetching | Next.js Route Handler | Separate Backend |
| --- | --- | --- | --- | --- |
| Private credential protection | Not suitable for private secrets | Supported | Supported | Supported |
| Client-initiated HTTP searches | Supported | Requires additional mechanism | Supported | Supported |
| Explicit HTTP response contracts | Provider-controlled | Not the primary interface | Supported | Supported |
| TanStack Query integration | Direct | Requires adaptation | Direct | Direct |
| Provider abstraction | Requires client-side layer | Supported | Supported | Supported |
| Centralized error handling | Requires additional client logic | Supported | Supported | Supported |
| Independent deployment | No | No | No | Supported |
| Infrastructure complexity | Lower | Lower | Moderate | Higher |

The comparison reflects the current Discover requirements.

Different application requirements may justify
different architectural choices.

---

## Positive Consequences

The selected architecture provides the following benefits:

- Private API credentials remain server-side.
- External provider integration is isolated from the UI.
- Client Components consume normalized data contracts.
- External response formats are validated at runtime.
- Incoming requests are validated before upstream execution.
- Pagination differences are handled within the appropriate
  application layers.
- External failures are translated into structured
  application errors.
- Shared request behavior is centralized.
- Request cancellation and timeout handling are consistent.
- Route handler dependencies can be mocked independently.
- Provider-specific changes have a more limited impact
  on unrelated application layers.
- The same API boundary supports individual and
  aggregate search operations.
- The architecture supports independent client-side
  query management.
- Server-side integration logic can be reused by other
  appropriate server-side consumers.

---

## Negative Consequences

The selected architecture introduces several costs
and responsibilities:

- Additional application-level network boundaries.
- Additional server processing.
- Additional runtime validation work.
- Increased number of application modules.
- Additional HTTP contract maintenance.
- Additional error classification logic.
- Additional cancellation coordination.
- Additional testing requirements.
- Additional server-side operational responsibilities.
- Potential server resource consumption from publicly
  accessible API requests.
- Dependence on the Next.js server runtime.
- Potential duplication between server-side and
  client-side response validation.

The internal API boundary does not eliminate the
application's dependency on external provider
availability, rate limits, or response contracts.

The architecture prioritizes maintainability,
security boundaries, and predictable application
behavior over minimizing every request-processing cost.

---

## Testing Considerations

The API boundary creates distinct testing opportunities
at multiple application layers.

### 1. Route Handler Testing

Route handler tests verify the internal HTTP contract.

The route handler test file is located at:

`app/api/discover/route.test.ts`

External adapters are mocked to provide controlled
and deterministic test conditions.

The tests cover scenarios including:

- Missing search parameters.
- Invalid search parameters.
- Unsupported categories.
- Invalid page numbers.
- Default category handling.
- Default page handling.
- Category-specific pagination constraints.
- GitHub pagination boundaries.
- Correct adapter dispatch.
- Successful normalized responses.
- Aggregate response construction.
- Aggregate request failure.
- Rate-limit error responses.
- External service failure responses.
- Network error responses.
- Timeout error responses.
- Unexpected internal errors.
- Invalid normalized response data.
- Request signal propagation.
- Request cancellation.
- Unknown non-Error thrown values.

### 2. Dependency Mocking

External adapter functions are mocked during
route handler tests.

Conceptual example:

```typescript
vi.mock(
  "@/features/discover/api/search-technology",
  () => ({
    searchTechnology: vi.fn(),
  })
);
```

The mocked adapter can return a controlled successful
response or reject with a controlled error.

This allows the route handler to be tested without
depending on live external API availability.

### 3. Direct Route Handler Invocation

Route handler tests can construct a NextRequest
and invoke the GET function directly.

Conceptual example:

```typescript
const request = new NextRequest(
  "http://localhost:3000/api/discover?q=react&category=technology"
);

const response = await GET(request);

expect(response.status).toBe(200);
```

This verifies route handler behavior without requiring
a running HTTP server.

It does not independently verify the complete
deployed HTTP request lifecycle.

### 4. Request Validation Testing

Invalid request tests verify that:

- The correct HTTP status is returned.
- The correct application error code is returned.
- External adapters are not invoked.

The final condition is important because invalid
requests should not consume external API resources.

### 5. Response Contract Testing

Successful response tests verify:

- HTTP response status.
- Normalized result structure.
- Pagination metadata.
- Correct adapter arguments.
- Appropriate adapter invocation counts.

Invalid normalized response tests verify that
malformed adapter results do not bypass the
internal response schema.

### 6. Error Classification Testing

Route tests use classified upstream errors to
verify the corresponding HTTP response contract.

For example, a mocked rate-limit failure can
verify:

- HTTP 429.
- The UPSTREAM_RATE_LIMITED error code.
- The expected source.
- Retry-After header propagation.

These tests verify route-level error translation.

They do not independently verify that the real
upstream fetch utility correctly classifies every
external HTTP or network failure.

### 7. Request Cancellation Testing

Cancellation tests verify that the route handler
forwards the request signal to the appropriate
external adapter.

Tests also verify that a mocked adapter can
observe an abort event and reject with a classified
request cancellation error.

These tests establish signal propagation and
cooperative cancellation behavior within the
controlled test environment.

They do not independently establish cancellation
across a real browser-to-server-to-provider
network boundary.

### 8. Additional Adapter Testing

Further direct adapter tests should verify:

- Provider-specific URL construction.
- Authentication header construction.
- Search parameter conversion.
- External response schema validation.
- Field normalization.
- Pagination metadata interpretation.
- Missing credential behavior.
- Provider-specific boundary conditions.

### 9. Additional Upstream Utility Testing

Further direct upstream fetch utility tests
should verify:

- Successful HTTP responses.
- Unsuccessful HTTP responses.
- Network failures.
- Invalid JSON responses.
- Timeout behavior.
- External request cancellation.
- Combined signal behavior.
- Rate-limit classification.
- Retry-After extraction.
- GitHub rate-limit reset interpretation.

### 10. Client API Testing

Further client API tests should verify:

- Internal request URL construction.
- AbortSignal forwarding.
- Successful response validation.
- Structured error response interpretation.
- Retry-After header interpretation.
- Unexpected response handling.

### 11. Test Coverage

Code coverage identifies production code that
has been exercised by automated tests.

High route handler coverage does not independently
establish high coverage of the real adapters.

Mocking an adapter prevents its actual integration
implementation from executing during the route test.

Similarly, coverage does not independently establish
the correctness or completeness of test assertions.

Additional direct and integration tests remain
valuable for untested application boundaries.

### 12. Live Integration Verification

Live integration verification should include:

- Valid external API credentials.
- Successful external provider communication.
- Real response normalization.
- Actual pagination behavior.
- External rate-limit behavior.
- Production runtime compatibility.
- Browser-to-server request cancellation.
- Server-to-provider cancellation where supported.

Mocked tests complement rather than replace
live integration verification.

---

## Future Considerations

### 1. Expanded Automated Testing

- Expand direct upstream fetch utility tests.
- Expand external adapter tests.
- Expand client API tests.
- Introduce controlled HTTP integration tests.
- Introduce browser-based end-to-end tests.
- Verify real cancellation behavior where supported.

### 2. Error Classification Improvements

- Classify external schema validation failures
  more consistently.
- Improve GitHub secondary rate-limit detection.
- Improve handling of Retry-After values.
- Improve sanitized server-side diagnostics.
- Improve error observability across application layers.

### 3. Rate Limiting and Abuse Protection

- Introduce application-level rate limiting.
- Evaluate per-client request quotas.
- Monitor external API quota consumption.
- Evaluate abuse detection mechanisms.
- Introduce authentication and authorization
  where future requirements justify them.

### 4. Observability

- Measure category-specific request latency.
- Monitor external provider availability.
- Monitor application error rates.
- Monitor timeout frequency.
- Introduce request correlation identifiers.
- Evaluate structured logging and monitoring tools.

Diagnostic information must be sanitized to avoid
exposing private credentials or sensitive request data.

### 5. Server-Side Caching

The current architecture primarily relies on
TanStack Query for client-side caching.

Future requirements may justify introducing
server-side caching for suitable search responses.

Potential benefits include:

- Reduced repeated external requests.
- Reduced external API quota consumption.
- Improved response times for repeated searches.

Potential costs include:

- Cache invalidation complexity.
- Data freshness concerns.
- Additional infrastructure.
- Cache storage requirements.
- More complex request isolation.

Server-side caching should be introduced only
when supported by application requirements and
measured operational behavior.

### 6. Aggregate Cancellation Coordination

The aggregate API operation currently uses
Promise.all.

A rejected operation does not automatically
cancel remaining operations.

Future improvements may introduce explicit
cancellation coordination for aggregate requests
where appropriate.

### 7. Backend Evolution

The current API boundary is implemented within
the Next.js application.

Future requirements may justify extracting
external integration into a separate backend
service.

Potential reasons include:

- Multiple consuming applications.
- Independent backend scaling.
- More complex background processing.
- Shared integration infrastructure.
- Dedicated operational requirements.

Any significant architectural change should be
documented through a new Architectural Decision
Record.

---

## Related Files

| File | Responsibility |
| --- | --- |
| `app/discover/page.tsx` | Discover page composition and Suspense boundary |
| `app/api/discover/route.ts` | Internal API validation and adapter dispatch |
| `app/api/discover/route.test.ts` | Route handler contract verification |
| `features/discover/api/discover.ts` | Client API requests and response validation |
| `features/discover/api/search-technology.ts` | Hacker News integration |
| `features/discover/api/search-developers.ts` | GitHub integration |
| `features/discover/api/search-locations.ts` | Geoapify integration |
| `features/discover/errors/discover-upstream-error.ts` | Classified upstream error representation |
| `features/discover/utils/fetch-upstream.ts` | Shared upstream request execution |
| `features/discover/utils/create-discover-error-response.ts` | Structured HTTP error responses |
| `features/discover/utils/discover-retry.ts` | Client-side retry policy |
| `features/discover/utils/get-discover-error-details.ts` | Client-facing error interpretation |
| `features/discover/schemas/discover-query.schema.ts` | Incoming request validation |
| `features/discover/schemas/discover-response.schema.ts` | Normalized response validation |
| `features/discover/schemas/algolia-search.schema.ts` | Hacker News response validation |
| `features/discover/schemas/github-user-search.schema.ts` | GitHub response validation |
| `features/discover/schemas/geoapify-search.schema.ts` | Geoapify response validation |
| `features/discover/types/discover.ts` | Discover application type contracts |
| `features/discover/hooks/use-discover.ts` | Regular query management |
| `features/discover/hooks/use-discover-infinite.ts` | Infinite-query management |

---

## Conclusion

The server-side Discover API boundary provides a controlled
interface between the SignalBoard user interface and
multiple external data providers.

The architecture separates presentation, asynchronous
state management, HTTP request coordination, external
integration, runtime validation, and error handling.

Private credentials remain within server-side modules.

External responses are normalized into consistent
application contracts.

Shared upstream request behavior provides centralized
timeout management, cancellation coordination, and
error classification.

Although the architecture introduces additional request
boundaries, validation work, and implementation complexity,
these trade-offs are justified by the current requirements
for maintainability, security, resilience, and testability.

The selected approach provides a foundation that can
evolve as SignalBoard introduces additional features
and external integrations.

---

## Related Documentation

- [Discover Architecture](../features/discover.md)
- [ADR 0001: URL-Based Discover Search State](0001-discover-url-state.md)
- [ADR 0002: Independent Multi-Source Discover Queries](0002-independent-discover-queries.md)
- [SignalBoard README](../../README.md)
