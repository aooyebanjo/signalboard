
# SignalBoard — Engineering Pattern Index

> A problem-oriented and technology-oriented reference
> for discovering reusable engineering patterns,
> implementation strategies, architectural solutions,
> and troubleshooting techniques.

---

## 1. Introduction

The Engineering Pattern Index provides a centralized
navigation system for the Personal Engineering Handbook.

Its primary purpose is to help developers identify
appropriate engineering solutions when working on
real-world software development tasks.

Rather than requiring developers to remember every
implementation detail, the index connects engineering
problems with relevant technical explanations,
implementation examples, architectural considerations,
and testing strategies.

The index supports four primary discovery approaches:

- Discovery by technology.
- Discovery by engineering problem.
- Discovery by SignalBoard feature.
- Discovery by troubleshooting scenario.

Each engineering concept has a canonical handbook
article that may be referenced from multiple sections
of this index.

---

## 2. Table of Contents

- [How to Use This Index](#3-how-to-use-this-index)
- [Index by Technology](#4-index-by-technology)
- [Index by Engineering Problem](#5-index-by-engineering-problem)
- [Index by Feature](#6-index-by-feature)
- [Troubleshooting Index](#7-troubleshooting-index)
- [Professional Task Scenarios](#8-professional-task-scenarios)
- [Engineering Decision Reference](#9-engineering-decision-reference)
- [Testing Strategy Reference](#10-testing-strategy-reference)
- [Quick Concept Lookup](#11-quick-concept-lookup)
- [AI-Assisted Reference Workflow](#12-ai-assisted-reference-workflow)
- [Index Maintenance](#13-index-maintenance)

---

## 3. How to Use This Index

### 3.1 Discovery by Technology

Use this approach when studying a particular technology
or reviewing its engineering capabilities.

Examples:

- Reviewing React component architecture.
- Understanding Next.js rendering behavior.
- Revising TanStack Query caching.
- Learning Tailwind CSS layout strategies.

### 3.2 Discovery by Engineering Problem

Use this approach when working on a specific task
or functional requirement.

Examples:

- Implementing a searchable list.
- Preventing unnecessary API requests.
- Handling expired authentication credentials.
- Managing loading and error states.
- Designing reusable components.
- Implementing responsive layouts.

### 3.3 Discovery by Feature

Use this approach when looking for practical
implementations within SignalBoard.

Examples:

- Technology for infinite scrolling and prefetching.
- Developers for traditional pagination.
- Locations for geographic data and map integration.
- Analytics for aggregation and visualization.
- Discover for multi-source search and fault isolation.

### 3.4 Discovery by Troubleshooting Scenario

Use this approach when investigating unexpected
application behavior.

Examples:

- Repeated API requests.
- Incorrect pagination.
- Unexpected component rendering.
- Invalid external API responses.
- Production build failures.
- Incorrect cache behavior.

### 3.5 Recommended Reference Workflow

```mermaid
flowchart TD
    A[Identify engineering problem] --> B[Search pattern index]
    B --> C[Read relevant handbook article]
    C --> D[Inspect SignalBoard implementation]
    D --> E[Review associated tests]
    E --> F[Evaluate requirements and trade-offs]
    F --> G[Adapt solution to current task]
    G --> H[Implement and verify]
    H --> I[Capture reusable engineering lessons]
```

### 3.6 Article Availability

Article paths in this index identify the intended
canonical documentation locations.

During handbook development, some articles may not
exist yet.

The engineering knowledge inventory tracks planned
documentation, implementation classifications,
and source verification requirements.

Do not interpret a planned article path as confirmation
that the article has already been completed.

---

## 4. Index by Technology

### 4.1 JavaScript

| Engineering Pattern | Handbook Article |
|---|---|
| Closures and lexical scope | [View article](javascript/closures-and-lexical-scope.md) |
| Promises | [View article](javascript/promises.md) |
| Async/await | [View article](javascript/async-await.md) |
| Event Loop | [View article](javascript/event-loop.md) |
| Asynchronous Concurrency | [View article](javascript/asynchronous-concurrency.md) |
| Map and Set | [View article](javascript/map-and-set.md) |
| Array transformations | [View article](javascript/array-transformations.md) |
| Immutability | [View article](javascript/immutability.md) |
| Pure Functions | [View article](javascript/pure-functions.md) |
| Debouncing | [View article](javascript/debouncing.md) |
| Error Handling | [View article](javascript/error-handling.md) |

### 4.2 TypeScript

| Engineering Pattern | Handbook Article |
|---|---|
| Generics | [View article](typescript/generics.md) |
| Discriminated Unions | [View article](typescript/discriminated-unions.md) |
| Type narrowing | `typescript/type-narrowing.md` |
| Utility types | `typescript/utility-types.md` |
| Type assertions | `typescript/type-assertions.md` |
| Unknown and never | `typescript/unknown-and-never.md` |
| Exhaustive checking | `typescript/exhaustive-checking.md` |
| Compile-time versus runtime | `typescript/compile-time-vs-runtime.md` |

### 4.3 React

| Engineering Pattern | Handbook Article |
|---|---|
| Controlled components | `react/controlled-components.md` |
| Derived state | `react/derived-state.md` |
| Effect cleanup | `react/effect-cleanup.md` |
| Stale closures | `react/stale-closures.md` |
| Custom hooks | `react/custom-hooks.md` |
| Memoization | `react/memoization.md` |
| Component composition | `react/component-composition.md` |

### 4.4 Next.js

| Engineering Pattern | Handbook Article |
|---|---|
| Server and client boundaries | `nextjs/server-client-boundaries.md` |
| Route Handlers | `nextjs/route-handlers.md` |
| Server-only modules | `nextjs/server-only-modules.md` |
| Suspense and search parameters | `nextjs/suspense-and-search-params.md` |
| Static versus dynamic rendering | `nextjs/static-vs-dynamic-rendering.md` |
| URL-driven state | `nextjs/url-driven-state.md` |

### 4.5 TanStack Query

| Engineering Pattern | Handbook Article |
|---|---|
| Query keys | `tanstack-query/query-keys.md` |
| Caching and freshness | `tanstack-query/caching-and-freshness.md` |
| Initial data | `tanstack-query/initial-data.md` |
| Prefetching | `tanstack-query/prefetching.md` |
| Traditional pagination | `tanstack-query/traditional-pagination.md` |
| Infinite queries | `tanstack-query/infinite-queries.md` |
| Request cancellation | `tanstack-query/request-cancellation.md` |
| Retry strategies | `tanstack-query/retry-strategies.md` |
| Independent queries | `tanstack-query/independent-queries.md` |

### 4.6 Tailwind CSS

| Engineering Pattern | Handbook Article |
|---|---|
| Flexbox layouts | `tailwindcss/flexbox-layouts.md` |
| Grid layouts | `tailwindcss/grid-layouts.md` |
| Responsive design | `tailwindcss/responsive-design.md` |
| Containers | `tailwindcss/containers.md` |
| Overflow management | `tailwindcss/overflow-management.md` |
| Sizing and spacing | `tailwindcss/sizing-and-spacing.md` |

### 4.7 API Engineering

| Engineering Pattern | Handbook Article |
|---|---|
| HTTP semantics | `api-engineering/http-semantics.md` |
| API authentication | `api-engineering/api-authentication.md` |
| API boundaries | `api-engineering/api-boundaries.md` |
| Runtime validation | `api-engineering/runtime-validation.md` |
| Response normalization | `api-engineering/response-normalization.md` |
| Request timeouts | `api-engineering/request-timeouts.md` |
| Structured API errors | `api-engineering/structured-api-errors.md` |
| Rate limiting | `api-engineering/rate-limiting.md` |

### 4.8 Software Architecture

| Engineering Pattern | Handbook Article |
|---|---|
| Separation of concerns | `architecture/separation-of-concerns.md` |
| Single responsibility | `architecture/single-responsibility.md` |
| Adapter pattern | `architecture/adapter-pattern.md` |
| Abstraction | `architecture/abstraction.md` |
| Fault isolation | `architecture/fault-isolation.md` |
| Feature-based architecture | `architecture/feature-based-architecture.md` |
| Architectural decisions | `architecture/architectural-decisions.md` |
| DRY principle | `architecture/dry-principle.md` |

### 4.9 State Management

| Engineering Pattern | Handbook Article |
|---|---|
| State ownership | `state-management/state-ownership.md` |
| Local versus shared state | `state-management/local-vs-shared-state.md` |
| Client versus server state | `state-management/client-vs-server-state.md` |
| Derived state | `react/derived-state.md` |
| State persistence | `state-management/state-persistence.md` |
| Store rehydration | `state-management/store-rehydration.md` |
| State selectors | `state-management/state-selectors.md` |
| Data versioning and migration | `state-management/data-versioning-and-migration.md` |

Persistence-related patterns are planned for further
development during the Bookmarks feature.

### 4.10 Automated Testing

| Engineering Pattern | Handbook Article |
|---|---|
| Testing fundamentals | `testing/testing-fundamentals.md` |
| Arrange-Act-Assert | `testing/arrange-act-assert.md` |
| Mocking | `testing/mocking.md` |
| Spies | `testing/spies.md` |
| Test isolation | `testing/test-isolation.md` |
| Fixture factories | `testing/fixture-factories.md` |
| Reusable assertions | `testing/reusable-assertions.md` |
| DRY versus DAMP | `testing/dry-vs-damp.md` |
| Parameterized testing | `testing/parameterized-testing.md` |
| Equivalence partitioning | `testing/equivalence-partitioning.md` |
| Boundary-value analysis | `testing/boundary-value-analysis.md` |
| Asynchronous testing | `testing/asynchronous-testing.md` |
| Route Handler testing | `testing/route-handler-testing.md` |
| Component testing | `testing/component-testing.md` |
| Code coverage | `testing/code-coverage.md` |
| Regression testing | `testing/regression-testing.md` |
| Mutation testing | `testing/mutation-testing.md` |

### 4.11 Debugging

| Engineering Pattern | Handbook Article |
|---|---|
| Debugging workflow | `debugging/debugging-workflow.md` |
| Browser developer tools | `debugging/browser-devtools.md` |
| Network inspection | `debugging/network-inspection.md` |
| IDE breakpoints | `debugging/ide-breakpoints.md` |
| Asynchronous debugging | `debugging/asynchronous-debugging.md` |
| TanStack Query debugging | `debugging/react-query-debugging.md` |
| Next.js rendering debugging | `debugging/nextjs-rendering-debugging.md` |
| Root-cause analysis | `debugging/root-cause-analysis.md` |

### 4.12 Git

| Engineering Pattern | Handbook Article |
|---|---|
| Git fundamentals | `git/git-fundamentals.md` |
| Working tree and staging | `git/working-tree-and-staging.md` |
| Atomic commits | `git/atomic-commits.md` |
| Conventional commits | `git/conventional-commits.md` |
| Branching strategies | `git/branching-strategies.md` |
| Diff and code review | `git/diff-and-code-review.md` |
| Remote repositories | `git/remote-repositories.md` |
| Experimentation workflow | `git/experimentation-workflow.md` |

### 4.13 Professional Engineering Workflow

| Engineering Pattern | Handbook Article |
|---|---|
| Requirements analysis | `engineering-workflow/requirements-analysis.md` |
| User stories and acceptance criteria | `engineering-workflow/user-stories-and-acceptance-criteria.md` |
| Architecture planning | `engineering-workflow/architecture-planning.md` |
| Task decomposition | `engineering-workflow/task-decomposition.md` |
| Implementation workflow | `engineering-workflow/implementation-workflow.md` |
| Code review | `engineering-workflow/code-review.md` |
| Production readiness | `engineering-workflow/production-readiness.md` |
| Technical documentation | `engineering-workflow/technical-documentation.md` |
| AI-assisted development | `engineering-workflow/ai-assisted-development.md` |
| Professional task playbook | `engineering-workflow/professional-task-playbook.md` |

### 4.14 Knowledge Retention

| Subject | Handbook Article |
|---|---|
| Active recall | `exercises/active-recall.md` |
| Spaced repetition | `exercises/spaced-repetition.md` |
| JavaScript exercises | `exercises/javascript-exercises.md` |
| TypeScript exercises | `exercises/typescript-exercises.md` |
| React exercises | `exercises/react-exercises.md` |
| Next.js exercises | `exercises/nextjs-exercises.md` |
| TanStack Query exercises | `exercises/tanstack-query-exercises.md` |
| Tailwind CSS exercises | `exercises/tailwindcss-exercises.md` |
| API engineering exercises | `exercises/api-engineering-exercises.md` |
| Architecture exercises | `exercises/architecture-exercises.md` |
| Testing exercises | `exercises/testing-exercises.md` |
| Integrated challenges | `exercises/integrated-engineering-challenges.md` |

---

## 5. Index by Engineering Problem

### 5.1 Search and Filtering

| Engineering Problem | Recommended Patterns | SignalBoard Reference |
|---|---|---|
| Capture user input | Controlled components | Developers, Discover |
| Prevent requests on every keystroke | Debouncing | Discover |
| Avoid searching for empty input | Query enabled conditions | Discover |
| Separate input from committed search | State ownership, derived state | Discover |
| Preserve search during refresh | URL-driven state | Discover |
| Support shareable search results | URL-driven state | Discover |
| Support browser back and forward navigation | URL-driven state, effect cleanup | Discover |
| Cancel obsolete search requests | Request cancellation | Discover |
| Prevent cache collisions between searches | Query keys | Discover |
| Search multiple independent sources | Independent queries | Discover |
| Remove duplicate search results | Map and Set, composite identity | Discover |

### 5.2 Pagination and Large Result Sets

| Engineering Problem | Recommended Patterns | SignalBoard Reference |
|---|---|---|
| Implement Previous and Next buttons | Traditional pagination | Developers, Discover |
| Implement infinite scrolling | Infinite queries | Technology |
| Implement Load More functionality | Infinite queries | Discover |
| Retain previously fetched pages | Infinite queries | Technology, Discover |
| Determine whether more records exist | Lookahead pagination, upstream metadata | Technology, Developers |
| Calculate the next offset | Offset pagination | Technology |
| Determine the next page number | Traditional pagination | Developers |
| Respect upstream pagination limits | API boundaries | Discover |
| Prevent duplicate accumulated results | Map and Set | Discover |
| Reset pagination when search changes | URL-driven state, query keys | Discover |
| Display pagination loading states | Infinite queries, caching and freshness | Discover |

### 5.3 Data Fetching and Caching

| Engineering Problem | Recommended Patterns | SignalBoard Reference |
|---|---|---|
| Fetch remote data | Async/await, custom hooks | All completed features |
| Identify cached data | Query keys | Technology, Developers, Discover |
| Avoid unnecessary network requests | Caching and freshness | Technology |
| Retrieve data before navigation | Prefetching | Technology |
| Initialize a query with existing data | Initial data | Technology |
| Preserve the original age of initial data | Initial data timestamps | Technology |
| Retain data during background refreshing | Caching and freshness | Discover |
| Distinguish initial loading from refreshing | Query status and fetch status | Discover |
| Manage inactive cache retention | Caching and freshness | TanStack Query |
| Fetch multiple resources concurrently | Asynchronous concurrency | Discover |
| Isolate independent resource failures | Independent queries | Discover |
| Retry transient failures | Retry strategies | Discover |
| Avoid retrying permanent failures | Structured API errors, retry strategies | Discover |

### 5.4 External API Integration

| Engineering Problem | Recommended Patterns | SignalBoard Reference |
|---|---|---|
| Consume an external REST API | HTTP semantics | Technology |
| Protect API credentials | Server-only modules, API authentication | Developers, Locations |
| Expose server functionality to client code | Route Handlers | Technology, Discover |
| Validate external API data | Runtime validation | All completed features |
| Convert external data to application models | Response normalization | Technology, Discover |
| Combine different API response structures | Adapter pattern, discriminated unions | Discover |
| Handle missing external response fields | Runtime validation, normalization | Developers |
| Handle unsuccessful HTTP responses | Structured API errors | Discover |
| Handle slow upstream requests | Request timeouts | Discover |
| Cancel an upstream request | Request cancellation | Discover |
| Handle rate limits | Rate limiting, retry strategies | Discover |
| Prevent internal error details from leaking | API boundaries, structured API errors | Discover |

### 5.5 React Component Design

| Engineering Problem | Recommended Patterns |
|---|---|
| Reuse stateful component logic | Custom hooks |
| Reuse presentation structure | Component composition |
| Avoid unnecessary duplicated state | Derived state |
| Determine which component owns state | State ownership |
| Avoid stale captured values | Stale closures |
| Remove event listeners when unmounting | Effect cleanup |
| Cancel obsolete asynchronous work | Effect cleanup, request cancellation |
| Optimize expensive derived calculations | Memoization |
| Stabilize references when necessary | Memoization |
| Render dynamic lists correctly | Component identity and keys |
| Compose server-rendered content with interactive components | Component composition, server-client boundaries |
| Separate rendering from business logic | Separation of concerns |

### 5.6 Next.js Application Architecture

| Engineering Problem | Recommended Patterns |
|---|---|
| Decide whether a component should be client-side | Server and client boundaries |
| Access server-side data directly | Server-only modules |
| Access server functionality from the browser | Route Handlers |
| Prevent server dependencies entering client code | Server-only modules |
| Use search parameters in a statically rendered route | Suspense and search parameters |
| Diagnose development versus production differences | Static versus dynamic rendering |
| Preserve navigation state in the URL | URL-driven state |
| Protect environment variables | Server-only modules, API authentication |
| Avoid unnecessary internal HTTP requests | Server and client boundaries |

### 5.7 Data Transformation and Business Logic

| Engineering Problem | Recommended Patterns |
|---|---|
| Convert raw API data into UI models | Array transformations, adapter pattern |
| Calculate totals and averages | Pure functions, array transformations |
| Group records by category | Map and Set, array transformations |
| Sort records without mutating inputs | Immutability |
| Remove duplicate records | Map and Set |
| Distinguish different entity types | Discriminated unions |
| Model reusable data contracts | Generics |
| Handle untrusted external values | Unknown, runtime validation |
| Ensure all supported variants are handled | Exhaustive checking |
| Separate calculations from presentation | Pure functions, separation of concerns |

### 5.8 Layout and Responsive Design

| Engineering Problem | Recommended Patterns |
|---|---|
| Build horizontal or vertical layouts | Flexbox layouts |
| Build dashboard card layouts | Grid layouts |
| Build responsive columns | Responsive design, grid layouts |
| Center content | Flexbox layouts |
| Distribute available space | Flexbox layouts |
| Restrict content width | Containers, sizing and spacing |
| Prevent flex children from overflowing | Overflow management, min-w-0 |
| Allow nested vertical scrolling | Overflow management, min-h-0 |
| Truncate long text | Overflow management |
| Establish consistent spacing | Sizing and spacing |
| Adapt layouts to different screen sizes | Responsive design |
| Create accessible focus indicators | Responsive design and interactive styling |

### 5.9 Application State

| Engineering Problem | Recommended Patterns |
|---|---|
| Determine where state should live | State ownership |
| Share state across components | Local versus shared state |
| Distinguish API data from UI state | Client versus server state |
| Avoid unnecessary synchronized state | Derived state |
| Persist user preferences | State persistence |
| Restore persisted application state | Store rehydration |
| Subscribe to selected state values | State selectors |
| Support older persisted data structures | Data versioning and migration |

Persistence-related implementations will be expanded
during Bookmarks development.

### 5.10 Application Resilience

| Engineering Problem | Recommended Patterns |
|---|---|
| Prevent one API failure from blocking unrelated data | Fault isolation |
| Recover from temporary network failures | Retry strategies |
| Handle excessive request latency | Request timeouts |
| Prevent obsolete requests from consuming resources | Request cancellation |
| Provide consistent application error responses | Structured API errors |
| Detect malformed external data | Runtime validation |
| Prevent unnecessary coupling | Abstraction, separation of concerns |
| Preserve usable data during refresh failures | Caching and freshness |
| Diagnose unexpected failures | Root-cause analysis |

---

## 6. Index by Feature

### 6.1 Technology

#### Primary Engineering Patterns

- Asynchronous data fetching.
- Server and client boundaries.
- Server-only modules.
- Route Handlers.
- Infinite queries.
- Offset pagination.
- Limit + 1 lookahead.
- Query identity.
- Cache freshness.
- Prefetching.
- Initial data.
- Initial data timestamps.
- Runtime validation.
- Response normalization.

#### Source Reference Areas

- `app/technology/`
- `app/api/stories/`
- `features/stories/`

#### Professional Applications

- News feeds.
- Product catalogues.
- Activity feeds.
- Incrementally loaded search results.
- Master-detail interfaces.
- Prefetched detail pages.

### 6.2 Developers

#### Primary Engineering Patterns

- Controlled components.
- Traditional pagination.
- Page-based query identity.
- API authentication.
- Server-side credentials.
- Upstream pagination contracts.
- Runtime validation.
- Derived metrics.
- Pure calculation functions.
- URL-driven state.
- Suspense boundaries.

#### Source Reference Areas

- `app/developers/`
- `app/api/developers/`
- `features/developers/`

#### Professional Applications

- Employee directories.
- Customer management systems.
- Administrative data tables.
- User profile systems.
- Repository management interfaces.

### 6.3 Locations

#### Primary Engineering Patterns

- Geocoding integration.
- Geographic data modeling.
- External library integration.
- Runtime validation.
- Response normalization.
- Controlled search inputs.
- URL-driven state.
- Client-side interactive rendering.
- Responsive layouts.

#### Source Reference Areas

- `app/locations/`
- `app/api/locations/`
- `features/locations/`

#### Professional Applications

- Store locators.
- Address search.
- Delivery applications.
- Geographic dashboards.
- Location-based services.

### 6.4 Analytics

#### Primary Engineering Patterns

- Array transformations.
- Data aggregation.
- Derived metrics.
- Pure functions.
- Data visualization.
- Chart data modeling.
- Separation of calculations and rendering.
- Responsive visualization.

#### Source Reference Areas

- `app/analytics/`
- `features/analytics/`

#### Professional Applications

- Business intelligence dashboards.
- Financial reporting interfaces.
- Operational analytics.
- Performance monitoring.
- Data visualization platforms.

### 6.5 Discover

#### Primary Engineering Patterns

- Multi-source search.
- Debouncing.
- Controlled components.
- URL-driven state.
- Browser history integration.
- Effect cleanup.
- Query key namespaces.
- Traditional pagination.
- Infinite queries.
- Independent queries.
- Request cancellation.
- Request timeouts.
- Selective retry strategies.
- Structured API errors.
- Rate limiting.
- Adapter pattern.
- Discriminated unions.
- Composite identity.
- Map-based deduplication.
- Fault isolation.
- Runtime validation.
- Automated testing.
- Architecture decision records.

#### Source Reference Areas

- `app/discover/`
- `app/api/discover/`
- `features/discover/`

#### Feature Documentation

- [Discover Feature Documentation](../features/discover.md)

#### Architecture Decision Records

- [Discover URL State](../adr/0001-discover-url-state.md)
- [Independent Discover Queries](../adr/0002-independent-discover-queries.md)
- [Discover API Boundary](../adr/0003-discover-api-boundary.md)

#### Professional Applications

- Enterprise search platforms.
- Federated search systems.
- Multi-source dashboards.
- Product discovery interfaces.
- Search-driven applications.
- External service integrations.

### 6.6 Bookmarks

Status: Planned.

Expected engineering patterns:

- Shared application state.
- Persistent state.
- State selectors.
- Immutable state transitions.
- Composite identity.
- Duplicate prevention.
- Storage validation.
- Store rehydration.
- Data versioning and migration.

This section will be expanded after the Bookmarks
implementation.

### 6.7 Dashboard

Status: Planned.

Expected engineering patterns:

- Cross-feature composition.
- Aggregated metrics.
- Independent data dependencies.
- Progressive loading.
- Responsive dashboard layouts.
- Integrated application state.

This section will be expanded after the Dashboard
implementation.

### Source Verification Note

Feature source areas reflect the known project structure
and development history.

Exact file paths, function names, implementation details,
and associated tests must be verified during article
development.

---

## 7. Troubleshooting Index

### 7.1 TanStack Query Problems

| Symptom | Possible Cause | Reference |
|---|---|---|
| Repeated API requests | Stale data, refetch triggers, unstable query identity | `tanstack-query/caching-and-freshness.md` |
| Incorrect cached results | Missing query key dependencies | `tanstack-query/query-keys.md` |
| Unexpected initial data freshness | Missing or incorrect initialDataUpdatedAt | `tanstack-query/initial-data.md` |
| Repeated prefetch logs | Handler invocation without necessarily fetching | `debugging/repeated-prefetch-calls.md` |
| Missing accumulated pages | Incorrect infinite query configuration | `tanstack-query/infinite-queries.md` |
| Unexpected retries | Inappropriate retry policy | `tanstack-query/retry-strategies.md` |
| Obsolete requests continue | Cancellation signal not propagated | `tanstack-query/request-cancellation.md` |
| Loading indicator replaces existing data | Incorrect loading-state interpretation | `tanstack-query/caching-and-freshness.md` |

### 7.2 React Problems

| Symptom | Possible Cause | Reference |
|---|---|---|
| Event handler uses outdated values | Stale closure | `react/stale-closures.md` |
| State becomes inconsistent | Duplicated derived state | `react/derived-state.md` |
| Effect repeatedly executes | Dependency or state-update issue | `react/effect-cleanup.md` |
| Event listeners accumulate | Missing cleanup | `react/effect-cleanup.md` |
| Unnecessary expensive calculations | Unoptimized derived computation | `react/memoization.md` |
| Unexpected component resets | Component identity or key changes | `react/component-composition.md` |
| Input does not reflect state | Controlled-component configuration | `react/controlled-components.md` |

### 7.3 Next.js Problems

| Symptom | Possible Cause | Reference |
|---|---|---|
| Server-only import error | Client module imports server dependency | `debugging/server-only-import-errors.md` |
| Build fails while development works | Production rendering requirement | `nextjs/static-vs-dynamic-rendering.md` |
| Missing Suspense boundary | Search parameter hook in static rendering path | `debugging/missing-suspense-boundary.md` |
| Browser API unavailable | Code executes during server rendering | `nextjs/server-client-boundaries.md` |
| Search state disappears on refresh | State exists only in component memory | `nextjs/url-driven-state.md` |

### 7.4 API Problems

| Symptom | Possible Cause | Reference |
|---|---|---|
| Incorrect page results | Pagination contract mismatch | `debugging/github-pagination-issue.md` |
| Invalid response field | Unexpected external data | `debugging/invalid-api-response-fields.md` |
| HTTP 401 response | Missing or invalid authentication | `debugging/upstream-authentication-failure.md` |
| HTTP 403 response | Authorization or upstream rate-limit restriction | `api-engineering/rate-limiting.md` |
| HTTP 429 response | Request rate exceeded | `api-engineering/rate-limiting.md` |
| HTTP 5xx response | Application or upstream failure | `api-engineering/structured-api-errors.md` |
| Request takes too long | Missing or unsuitable timeout | `api-engineering/request-timeouts.md` |
| Malformed query string | Incorrect URL construction | `debugging/malformed-request-url.md` |

### 7.5 Layout Problems

| Symptom | Possible Cause | Reference |
|---|---|---|
| Flex child overflows container | Automatic minimum sizing | `tailwindcss/overflow-management.md` |
| Grid columns exceed available width | Intrinsic track sizing | `tailwindcss/grid-layouts.md` |
| Nested panel does not scroll | Missing height or minimum-size constraints | `tailwindcss/overflow-management.md` |
| Text truncation does not work | Missing width or overflow constraints | `tailwindcss/overflow-management.md` |
| Layout breaks on small screens | Unsuitable responsive sizing | `tailwindcss/responsive-design.md` |
| Content becomes excessively wide | Missing container constraints | `tailwindcss/containers.md` |

### 7.6 Testing Problems

| Symptom | Possible Cause | Reference |
|---|---|---|
| Tests pass individually but fail together | Shared mutable state or mock leakage | `testing/test-isolation.md` |
| Tests finish before asynchronous work | Missing await or incorrect async assertions | `testing/asynchronous-testing.md` |
| Repeated test setup becomes difficult to maintain | Missing fixture factories | `testing/fixture-factories.md` |
| Tests are difficult to understand | Excessive abstraction | `testing/dry-vs-damp.md` |
| Boundary conditions are missed | Incomplete test-case selection | `testing/boundary-value-analysis.md` |
| High coverage but undetected defects | Weak behavioral assertions | `testing/code-coverage.md` |
| Mocked dependency remains untested | Coverage excludes real execution | `debugging/coverage-with-mocked-dependencies.md` |

### 7.7 Debugging Case Studies

| Case ID | Investigation | Handbook Article |
|---|---|---|
| DBG-001 | GitHub pagination | `debugging/github-pagination-issue.md` |
| DBG-002 | Repeated prefetch calls | `debugging/repeated-prefetch-calls.md` |
| DBG-003 | Invalid API response fields | `debugging/invalid-api-response-fields.md` |
| DBG-004 | Server-only import errors | `debugging/server-only-import-errors.md` |
| DBG-005 | Upstream authentication failure | `debugging/upstream-authentication-failure.md` |
| DBG-006 | Malformed request URL | `debugging/malformed-request-url.md` |
| DBG-007 | Missing Suspense boundary | `debugging/missing-suspense-boundary.md` |
| DBG-008 | Coverage with mocked dependencies | `debugging/coverage-with-mocked-dependencies.md` |

Troubleshooting entries identify possible causes rather
than guaranteed diagnoses.

Always verify the actual root cause through evidence.

---

## 8. Professional Task Scenarios

### 8.1 Searchable Employee Directory

#### Example Requirements

- Search employees by name.
- Debounce search input.
- Display paginated results.
- Preserve search state during navigation.
- Cancel obsolete requests.
- Display loading, empty, and error states.

#### Relevant Handbook Articles

1. `react/controlled-components.md`
2. `javascript/debouncing.md`
3. `react/custom-hooks.md`
4. `nextjs/url-driven-state.md`
5. `tanstack-query/query-keys.md`
6. `tanstack-query/traditional-pagination.md`
7. `tanstack-query/request-cancellation.md`
8. `api-engineering/runtime-validation.md`
9. `testing/component-testing.md`

#### SignalBoard References

Developers and Discover.

---

### 8.2 Product Catalogue with Infinite Scrolling

#### Example Requirements

- Display products incrementally.
- Retain previously loaded products.
- Detect whether additional products exist.
- Avoid duplicate results.
- Prefetch product details where appropriate.

#### Relevant Handbook Articles

1. `tanstack-query/infinite-queries.md`
2. `tanstack-query/traditional-pagination.md`
3. `tanstack-query/query-keys.md`
4. `tanstack-query/caching-and-freshness.md`
5. `tanstack-query/prefetching.md`
6. - [Map and Set](javascript/map-and-set.md)
7. `tailwindcss/grid-layouts.md`
8. `testing/boundary-value-analysis.md`

#### SignalBoard References

Technology and Discover.

---

### 8.3 Multi-Source Enterprise Search

#### Example Requirements

- Search multiple external services.
- Normalize different response structures.
- Display successful results independently.
- Handle partial failures.
- Support cancellation and selective retries.

#### Relevant Handbook Articles

1. `javascript/asynchronous-concurrency.md`
2. `typescript/discriminated-unions.md`
3. `architecture/adapter-pattern.md`
4. `architecture/fault-isolation.md`
5. `api-engineering/response-normalization.md`
6. `api-engineering/structured-api-errors.md`
7. `tanstack-query/independent-queries.md`
8. `tanstack-query/request-cancellation.md`
9. `tanstack-query/retry-strategies.md`
10. `testing/route-handler-testing.md`

#### SignalBoard Reference

Discover.

---

### 8.4 Business Analytics Dashboard

#### Example Requirements

- Retrieve operational data.
- Calculate derived metrics.
- Group and aggregate records.
- Display charts.
- Adapt layouts to different screen sizes.

#### Relevant Handbook Articles

1. [Array Transformations](javascript/array-transformations.md)
2. [Map and Set](javascript/map-and-set.md)
3. [Pure Functions](javascript/pure-functions.md)
4. [Immutability](javascript/immutability.md)
5. `react/derived-state.md`
6. `react/memoization.md`
7. `tailwindcss/grid-layouts.md`
8. `tailwindcss/responsive-design.md`
9. `testing/testing-fundamentals.md`

#### SignalBoard Reference

Analytics.

---

### 8.5 Location Search and Store Locator

#### Example Requirements

- Search addresses or geographic locations.
- Validate geographic API responses.
- Display selected locations on a map.
- Preserve location state through navigation.
- Support responsive layouts.

#### Relevant Handbook Articles

1. `api-engineering/runtime-validation.md`
2. `api-engineering/response-normalization.md`
3. `react/controlled-components.md`
4. `react/effect-cleanup.md`
5. `nextjs/server-client-boundaries.md`
6. `nextjs/url-driven-state.md`
7. `tanstack-query/query-keys.md`
8. `tailwindcss/responsive-design.md`

#### SignalBoard Reference

Locations.

---

### 8.6 Secure Third-Party API Integration

#### Example Requirements

- Access an authenticated external API.
- Protect credentials from browser exposure.
- Validate requests and responses.
- Handle upstream failures.
- Enforce appropriate timeouts.

#### Relevant Handbook Articles

1. `nextjs/server-only-modules.md`
2. `nextjs/route-handlers.md`
3. `api-engineering/api-authentication.md`
4. `api-engineering/api-boundaries.md`
5. `api-engineering/runtime-validation.md`
6. `api-engineering/request-timeouts.md`
7. `api-engineering/structured-api-errors.md`
8. `api-engineering/rate-limiting.md`
9. `testing/route-handler-testing.md`

#### SignalBoard References

Developers, Locations, and Discover.

---

### 8.7 Persistent User Preferences

#### Example Requirements

- Share user preferences across components.
- Persist preferences between sessions.
- Validate restored data.
- Prevent hydration mismatches.
- Support future storage format changes.

#### Relevant Handbook Articles

1. `state-management/state-ownership.md`
2. `state-management/local-vs-shared-state.md`
3. `state-management/state-persistence.md`
4. `state-management/store-rehydration.md`
5. `state-management/state-selectors.md`
6. `state-management/data-versioning-and-migration.md`
7. `javascript/immutability.md`
8. `api-engineering/runtime-validation.md`

#### SignalBoard Reference

Bookmarks — planned.

---

## 9. Engineering Decision Reference

### 9.1 Data Fetching Decisions

| Decision | Prefer the first option when | Prefer the second option when |
|---|---|---|
| useQuery versus useInfiniteQuery | Fetching a resource or independently selected page | Accumulating multiple pages |
| Sequential versus concurrent requests | Later operations depend on earlier results | Operations can execute independently |
| Promise.all versus independent queries | Results must be combined into one successful operation | Partial success and independent states are valuable |
| Direct server call versus Route Handler | Data is consumed by server-side code | Browser code requires an HTTP interface |
| Prefetching versus fetching on demand | Future navigation is sufficiently likely | Anticipatory requests offer limited value |
| initialData versus placeholderData | Existing data is valid for the destination cache | Temporary display data should not initialize the cache |

### 9.2 React State Decisions

| Decision | Prefer the first option when | Prefer the second option when |
|---|---|---|
| Local versus shared state | One component or nearby subtree owns the value | Multiple distant consumers require the same authoritative state |
| Stored versus derived state | A value changes independently | A value can be calculated from existing inputs |
| useState versus useRef | Changes should trigger rendering | A mutable value must persist without triggering rendering |
| Direct calculation versus useMemo | Computation is inexpensive | Expensive computation or reference stability justifies memoization |
| Component versus custom hook | Reusing presentation | Reusing stateful logic |

### 9.3 Architecture Decisions

| Decision | Prefer the first option when | Prefer the second option when |
|---|---|---|
| Feature-specific versus shared module | Logic belongs to one domain | Multiple features require a stable shared responsibility |
| Direct implementation versus abstraction | Requirements are simple or uncertain | Repeated behavior has a clear common contract |
| Raw response versus normalized model | External contract is intentionally exposed | Application requires a stable internal contract |
| Unified versus independent failure handling | Operation requires combined success | Partial results remain useful |

### 9.4 Testing Decisions

| Decision | Prefer the first option when | Prefer the second option when |
|---|---|---|
| Unit versus integration testing | Verifying isolated behavior | Verifying interactions between modules |
| Mock versus real dependency | Isolation or deterministic behavior is necessary | Dependency behavior is part of the test objective |
| Individual versus parameterized tests | Scenarios have distinct behavior | Scenarios share the same assertion structure |
| Shared helper versus explicit assertion | Repetition obscures intent | Explicit assertions improve readability |
| Coverage versus behavioral verification | Identifying unexecuted code | Establishing whether requirements are satisfied |

These decision references are guidelines rather than
universal implementation rules.

Evaluate the actual requirements, constraints,
maintenance costs, and architectural trade-offs.

---

## 10. Testing Strategy Reference

| Engineering Behavior | Recommended Verification |
|---|---|
| Pure calculation functions | Unit tests with known input and expected output |
| API response normalization | Mapping tests and malformed input scenarios |
| Runtime validation | Valid and invalid schema input tests |
| Pagination | Boundary-value and equivalence-partitioning tests |
| Controlled inputs | User interaction and rendered output tests |
| Debouncing | Controlled timer and interaction tests |
| Query key behavior | Cache identity and parameter-change tests |
| Request cancellation | Abort signal propagation and active cancellation tests |
| Retry behavior | Retry classification and delay tests |
| Independent queries | Partial success and failure-isolation tests |
| Route Handlers | Request validation, status codes, response bodies, and headers |
| Loading states | Initial loading, background refreshing, and pagination tests |
| Error states | Initial failure and background failure tests |
| Responsive layouts | Browser-based viewport verification |
| Persistent state | Serialization, restoration, invalid data, and migration tests |
| Production rendering | Production build and runtime verification |
| Previously corrected defects | Regression tests |

A test should verify the intended behavior rather than
merely execute implementation code.

Coverage measurements complement behavioral testing
but do not replace it.

---

## 11. Quick Concept Lookup

### JavaScript

| Search Keyword | Primary Article |
|---|---|
| Closure, lexical environment, captured variable | `javascript/closures-and-lexical-scope.md` |
| Promise, resolve, reject, then | [Promises](javascript/promises.md) |
| Async, await, asynchronous function | [Async/Await](javascript/async-await.md) |
| Event Loop, call stack, tasks, microtasks, scheduling | [Event Loop](javascript/event-loop.md) |
| Sequential and concurrent execution | [Asynchronous Concurrency](javascript/asynchronous-concurrency.md) |
| Promise.all, Promise.allSettled, Promise.race, Promise.any | [Asynchronous Concurrency](javascript/asynchronous-concurrency.md) |
| Request waterfalls and dependent operations | [Asynchronous Concurrency](javascript/asynchronous-concurrency.md) |
| Bounded concurrency and worker pools | [Asynchronous Concurrency](javascript/asynchronous-concurrency.md) |
| Concurrent requests and partial failures | [Asynchronous Concurrency](javascript/asynchronous-concurrency.md) |
| Race conditions and overlapping requests | [Asynchronous Concurrency](javascript/asynchronous-concurrency.md) |
| Backpressure and concurrency limits | [Asynchronous Concurrency](javascript/asynchronous-concurrency.md) |
| Map and Set collections | [Map and Set](javascript/map-and-set.md) |
| Record deduplication | [Map and Set](javascript/map-and-set.md) |
| Composite identifiers | [Map and Set](javascript/map-and-set.md) |
| First-wins and last-wins deduplication | [Map and Set](javascript/map-and-set.md) |
| Grouping and frequency counting | [Map and Set](javascript/map-and-set.md) |
| Efficient identifier-based lookups | [Map and Set](javascript/map-and-set.md) |
| Membership and selection tracking | [Map and Set](javascript/map-and-set.md) |
| WeakMap and WeakSet | [Map and Set](javascript/map-and-set.md) |
| Set union, intersection, and difference | [Map and Set](javascript/map-and-set.md) |
| In-flight request deduplication | [Map and Set](javascript/map-and-set.md) |
| Immutable collection updates | [Map and Set](javascript/map-and-set.md) |
| Map and Set serialization | [Map and Set](javascript/map-and-set.md) |
| map(), filter(), reduce(), flatMap(), sorting and aggregation | [Array Transformations](javascript/array-transformations.md) |
| Immutability, mutation, shallow copy, deep copy, structural sharing, Immer | [Immutability](javascript/immutability.md) |
| Pure functions, side effects, determinism, referential transparency, function composition, functional core | [Pure Functions](javascript/pure-functions.md) |
| Debouncing, throttling, leading edge, trailing edge, maxWait, timer cancellation, search optimization | [Debouncing](javascript/debouncing.md) |
| Error handling, throw, try, catch, finally | [Error Handling](javascript/error-handling.md) |
| Custom Error classes, error cause, error propagation | [Error Handling](javascript/error-handling.md) |
| HTTP failures, structured error responses | [Error Handling](javascript/error-handling.md) |
| Retry classification, exponential backoff, jitter | [Error Handling](javascript/error-handling.md) |
| React Error Boundaries, graceful degradation | [Error Handling](javascript/error-handling.md) |
| Operational errors, programming errors, Result pattern | [Error Handling](javascript/error-handling.md) |

### TypeScript

| Search Keyword | Primary Article |
|---|---|
| Generics, type parameters, type inference | [Generics](typescript/generics.md) |
| Generic constraints, extends, keyof, T[K] | [Generics](typescript/generics.md) |
| Generic React components and hooks | [Generics](typescript/generics.md) |
| Generic API responses and schema inference | [Generics](typescript/generics.md) |
| Generic conditional types, mapped types, infer | [Generics](typescript/generics.md) |
| Generic variance and type compatibility | [Generics](typescript/generics.md) |
| Discriminated unions, tagged unions, discriminants | [Discriminated Unions](typescript/discriminated-unions.md) |
| Domain variants and heterogeneous search results | [Discriminated Unions](typescript/discriminated-unions.md) |
| Making invalid states unrepresentable | [Discriminated Unions](typescript/discriminated-unions.md) |
| Discriminated reducer actions | [Discriminated Unions](typescript/discriminated-unions.md) |
| Mutually exclusive React component props | [Discriminated Unions](typescript/discriminated-unions.md) |
| Zod discriminatedUnion and safeParse | [Discriminated Unions](typescript/discriminated-unions.md) |
| Discriminated application states and state transitions | [Discriminated Unions](typescript/discriminated-unions.md) |
| Versioned persistence models and schema migration | [Discriminated Unions](typescript/discriminated-unions.md) |
| Type narrowing, control-flow analysis | [Type Narrowing](typescript/type-narrowing.md) |
| typeof, instanceof, in operator narrowing | [Type Narrowing](typescript/type-narrowing.md) |
| Equality narrowing, truthiness narrowing | [Type Narrowing](typescript/type-narrowing.md) |
| Null and undefined narrowing | [Type Narrowing](typescript/type-narrowing.md) |
| Custom type guards, type predicates, is keyword | [Type Narrowing](typescript/type-narrowing.md) |
| Assertion functions, asserts keyword | [Type Narrowing](typescript/type-narrowing.md) |
| Inferred type predicates | [Type Narrowing](typescript/type-narrowing.md) |
| Generic type narrowing | [Type Narrowing](typescript/type-narrowing.md) |
| Narrowing external API responses, unknown types | [Type Narrowing](typescript/type-narrowing.md) |
| Type narrowing in React and TanStack Query | [Type Narrowing](typescript/type-narrowing.md) |
| Compile-time narrowing vs runtime validation | [Type Narrowing](typescript/type-narrowing.md) |
| Debugging type narrowing and unsafe type assumptions | [Type Narrowing](typescript/type-narrowing.md) |
| Utility types, derived types, type composition | [Utility Types](typescript/utility-types.md) |
| Partial, optional properties, partial updates | [Utility Types](typescript/utility-types.md) |
| Required, required properties, configuration defaults | [Utility Types](typescript/utility-types.md) |
| Readonly, compile-time immutability, Object.freeze | [Utility Types](typescript/utility-types.md) |
| Pick, Omit, property selection, property exclusion | [Utility Types](typescript/utility-types.md) |
| Record, typed dictionaries, exhaustive mappings | [Utility Types](typescript/utility-types.md) |
| Record vs Map, dynamic dictionaries | [Utility Types](typescript/utility-types.md) |
| Exclude, Extract, union transformations | [Utility Types](typescript/utility-types.md) |
| NonNullable, nullable type transformations | [Utility Types](typescript/utility-types.md) |
| ReturnType, function return type inference | [Utility Types](typescript/utility-types.md) |
| Parameters, function parameter tuples | [Utility Types](typescript/utility-types.md) |
| ConstructorParameters, InstanceType | [Utility Types](typescript/utility-types.md) |
| Awaited, asynchronous return type inference | [Utility Types](typescript/utility-types.md) |
| Uppercase, Lowercase, Capitalize, Uncapitalize | [Utility Types](typescript/utility-types.md) |
| NoInfer, generic inference control | [Utility Types](typescript/utility-types.md) |
| ThisParameterType, OmitThisParameter, ThisType | [Utility Types](typescript/utility-types.md) |
| Mapped types, keyof, indexed access types | [Utility Types](typescript/utility-types.md) |
| Conditional types, infer, distributive conditional types | [Utility Types](typescript/utility-types.md) |
| Custom utility types, utility type composition | [Utility Types](typescript/utility-types.md) |
| DeepPartial, shallow vs recursive type transformations | [Utility Types](typescript/utility-types.md) |
| DistributiveOmit, discriminated union transformations | [Utility Types](typescript/utility-types.md) |
| Utility types in React props and state | [Utility Types](typescript/utility-types.md) |
| Utility types in API request and response modeling | [Utility Types](typescript/utility-types.md) |
| Utility types with Zod and TanStack Query | [Utility Types](typescript/utility-types.md) |
| Compile-time type safety vs runtime data safety | [Utility Types](typescript/utility-types.md) |
| Utility type debugging, expectTypeOf, ts-expect-error | [Utility Types](typescript/utility-types.md) |
| Type-checking performance, type erasure | [Utility Types](typescript/utility-types.md) |
| Type assertions, as keyword, developer type assumptions | [Type Assertions](typescript/type-assertions.md) |
| Type assertions vs runtime type conversions | [Type Assertions](typescript/type-assertions.md) |
| Type annotations vs inference vs assertions | [Type Assertions](typescript/type-assertions.md) |
| Type assertions vs type narrowing | [Type Assertions](typescript/type-assertions.md) |
| Angle bracket assertions, TSX assertion syntax | [Type Assertions](typescript/type-assertions.md) |
| Assertion compatibility, structural type compatibility | [Type Assertions](typescript/type-assertions.md) |
| Double assertions, unknown intermediate assertions | [Type Assertions](typescript/type-assertions.md) |
| Non-null assertions, postfix exclamation operator | [Type Assertions](typescript/type-assertions.md) |
| Definite assignment assertions, property initialization | [Type Assertions](typescript/type-assertions.md) |
| Const assertions, as const, literal type widening | [Type Assertions](typescript/type-assertions.md) |
| Readonly tuples, literal type preservation | [Type Assertions](typescript/type-assertions.md) |
| Deriving union types from constant arrays | [Type Assertions](typescript/type-assertions.md) |
| Const assertions vs Readonly vs Object.freeze | [Type Assertions](typescript/type-assertions.md) |
| satisfies operator, configuration contract validation | [Type Assertions](typescript/type-assertions.md) |
| Type annotations vs as vs satisfies | [Type Assertions](typescript/type-assertions.md) |
| Combining as const and satisfies | [Type Assertions](typescript/type-assertions.md) |
| Assertion functions, asserts keyword | [Type Assertions](typescript/type-assertions.md) |
| Generic assertion functions, NonNullable | [Type Assertions](typescript/type-assertions.md) |
| Assertion functions vs type guards | [Type Assertions](typescript/type-assertions.md) |
| External API assertions, runtime validation, trust boundaries | [Type Assertions](typescript/type-assertions.md) |
| Unsafe assertions in discriminated unions | [Type Assertions](typescript/type-assertions.md) |
| React ref assertions, DOM assertions, event typing | [Type Assertions](typescript/type-assertions.md) |
| React state initialization, unsafe empty object assertions | [Type Assertions](typescript/type-assertions.md) |
| TanStack Query data assertions, query status narrowing | [Type Assertions](typescript/type-assertions.md) |
| Const assertions in query key factories | [Type Assertions](typescript/type-assertions.md) |
| Next.js request validation, Server and Client boundaries | [Type Assertions](typescript/type-assertions.md) |
| Unsafe assertions, assertion anti-patterns | [Type Assertions](typescript/type-assertions.md) |
| Type assertion debugging, strict compiler options | [Type Assertions](typescript/type-assertions.md) |
| Testing assertion functions, compile-time type testing | [Type Assertions](typescript/type-assertions.md) |
| Assertion performance, type erasure, runtime safety | [Type Assertions](typescript/type-assertions.md) |

| Unknown type, uncertain values, safe top type | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown vs any, preserving type safety | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown assignability, unknown type restrictions | [Unknown and Never](typescript/unknown-and-never.md) |
| Narrowing unknown values, typeof, instanceof, in operator | [Unknown and Never](typescript/unknown-and-never.md) |
| Object narrowing, null checks, property validation | [Unknown and Never](typescript/unknown-and-never.md) |
| Custom type guards with unknown | [Unknown and Never](typescript/unknown-and-never.md) |
| Assertion functions with unknown | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown exceptions, useUnknownInCatchVariables | [Unknown and Never](typescript/unknown-and-never.md) |
| Error normalization, reusable error handling | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown vs generics, generic defaults | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown in union and intersection types | [Unknown and Never](typescript/unknown-and-never.md) |
| keyof unknown | [Unknown and Never](typescript/unknown-and-never.md) |
| Never type, impossible values, bottom type | [Unknown and Never](typescript/unknown-and-never.md) |
| Never-returning functions, throwing functions | [Unknown and Never](typescript/unknown-and-never.md) |
| Never vs void vs undefined | [Unknown and Never](typescript/unknown-and-never.md) |
| Never return type inference | [Unknown and Never](typescript/unknown-and-never.md) |
| Never assignability, top and bottom types | [Unknown and Never](typescript/unknown-and-never.md) |
| Never in union and intersection types | [Unknown and Never](typescript/unknown-and-never.md) |
| Impossible intersections, conflicting discriminants | [Unknown and Never](typescript/unknown-and-never.md) |
| Never in conditional types, union filtering | [Unknown and Never](typescript/unknown-and-never.md) |
| Never in utility types, Exclude, Extract | [Unknown and Never](typescript/unknown-and-never.md) |
| Mapped types, property filtering with never | [Unknown and Never](typescript/unknown-and-never.md) |
| IsNever utility type, detecting never | [Unknown and Never](typescript/unknown-and-never.md) |
| Tuple wrapping, preventing distributive conditional types | [Unknown and Never](typescript/unknown-and-never.md) |
| Never in control-flow analysis, unreachable branches | [Unknown and Never](typescript/unknown-and-never.md) |
| Exhaustive checking, assertNever pattern | [Unknown and Never](typescript/unknown-and-never.md) |
| Mutually exclusive properties, optional never properties | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown API responses, Zod runtime validation | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown in Next.js route handlers, request validation | [Unknown and Never](typescript/unknown-and-never.md) |
| Browser storage validation, unknown JSON data | [Unknown and Never](typescript/unknown-and-never.md) |
| Never in React component state, exhaustive rendering | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown and TanStack Query, query function validation | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown and Server/Client Component boundaries | [Unknown and Never](typescript/unknown-and-never.md) |
| Unexpected never inference, never arrays, useState | [Unknown and Never](typescript/unknown-and-never.md) |
| Unknown and never anti-patterns, unsafe assertions | [Unknown and Never](typescript/unknown-and-never.md) |
| Debugging unknown and never, intermediate types | [Unknown and Never](typescript/unknown-and-never.md) |
| Testing unknown and never, runtime and compile-time tests | [Unknown and Never](typescript/unknown-and-never.md) |
| Exhaustive checking, closed types, finite union handling | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive switch statements, never assignments | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Detecting unhandled union members | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| assertNever engineering pattern | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive assignments vs assertNever | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| satisfies never, compile-time exhaustiveness | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Unsafe as never assertions | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive discriminated union handling | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive asynchronous application states | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive if statements, early returns, guard clauses | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Mutually exclusive states vs exhaustive state handling | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive Record mappings, type-safe lookup tables | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive mappings with satisfies | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Combining as const, satisfies and Record | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Deriving union types from configuration | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Switch statements vs lookup tables | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive React component rendering | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive React reducer actions, useReducer | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Reducer state transitions, pure functions, immutability | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive Tailwind component variants | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| TanStack Query exhaustive status handling | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Query status vs fetch status | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive fetch status mappings | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive API error codes, HTTP status mappings | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive sorting and navigation configuration | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive checking and Server/Client boundaries | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive checking vs runtime validation | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Forward-compatible APIs, explicit unknown variants | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| noImplicitReturns, noFallthroughCasesInSwitch | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| ESLint switch exhaustiveness checking | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive enum handling | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive checking anti-patterns, broad default branches | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Partial Record vs exhaustive Record | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Debugging unhandled union variants | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Exhaustive runtime test configurations | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Compile-time exhaustiveness testing | [Exhaustive Checking](typescript/exhaustive-checking.md) |
| Compile-time vs runtime, static vs dynamic guarantees | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| TypeScript execution pipeline, type checking, transformation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type erasure, erased TypeScript constructs | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type checking vs JavaScript emission, noEmitOnError | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Interfaces vs runtime objects | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Classes vs interfaces, runtime constructors | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Structural typing vs runtime identity | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type annotations vs actual runtime values | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type assertions vs runtime conversions | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Non-null assertions vs runtime existence checks | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| as const vs Object.freeze, runtime immutability | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| satisfies vs runtime validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Generic type erasure, runtime constructors | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Generic constraints vs runtime validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Utility types vs runtime object transformations | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Pick and Omit vs sensitive data removal | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Partial vs runtime default values | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Record vs runtime object creation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Runtime checks and compile-time type narrowing | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| typeof, instanceof, in operator, Array.isArray | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Custom type guards, incorrect type predicates | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Assertion functions vs type assertions | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Unknown at external application boundaries | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Never vs runtime exceptions | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Discriminated unions and runtime discriminants | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Exhaustive checking vs runtime validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| TypeScript vs Zod, runtime schema validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Schema inference, z.infer, single source of truth | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Zod input and output types, schema transformations | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Zod parse vs safeParse | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Schema validation vs business rule validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| External API validation and domain model transformation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Generic validated API fetchers | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Runtime pagination validation, URL parameter parsing | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Next.js route handler input validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Compile-time vs runtime error handling | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Unknown runtime exceptions, catch variable narrowing | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| React props vs runtime validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| React state types vs runtime domain constraints | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Controlled inputs, raw input vs validated state | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| TanStack Query type inference vs runtime data | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Query status types vs runtime network activity | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Tailwind compile-time, build-time and runtime responsibilities | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Next.js Server and Client execution boundaries | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type-only imports vs runtime imports | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Runtime environment variable validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Compile-time types vs JavaScript event loop | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Compile-time types vs closures | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type safety vs asynchronous race conditions | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type safety vs React stale closures | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Readonly types vs runtime object references | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Compile-time types vs pure function behavior | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Compile-time testing vs runtime testing | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Runtime schema validation tests | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Vitest type testing, expectTypeOf | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Negative type testing, ts-expect-error | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Testing runtime object transformations | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| TypeScript compiler strictness options | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Continuous integration quality gates | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Debugging compile-time errors vs runtime errors | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| IDE type inspection vs debugger value inspection | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Runtime validation performance | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type safety vs application security | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Type safety vs runtime performance | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |
| Application trust boundaries, progressive data validation | [Compile-Time vs Runtime](typescript/compile-time-vs-runtime.md) |

### React

| Search Keyword | Primary Article |
|---|---|
| Controlled components, uncontrolled components | [Controlled Components](react/controlled-components.md) |
| Partially controlled components | [Controlled Components](react/controlled-components.md) |
| Single source of truth | [Controlled Components](react/controlled-components.md) |
| State ownership, state colocation | [Controlled Components](react/controlled-components.md) |
| Unidirectional data flow, parent-child communication | [Controlled Components](react/controlled-components.md) |
| Lifting state up | [Controlled Components](react/controlled-components.md) |
| Read-only props, prop mutation | [Controlled Components](react/controlled-components.md) |
| Controlled text inputs, controlled textareas | [Controlled Components](react/controlled-components.md) |
| Controlled checkboxes, controlled radio buttons | [Controlled Components](react/controlled-components.md) |
| Controlled select elements | [Controlled Components](react/controlled-components.md) |
| Controlled number inputs, numeric conversion | [Controlled Components](react/controlled-components.md) |
| Uncontrolled file inputs | [Controlled Components](react/controlled-components.md) |
| value vs defaultValue | [Controlled Components](react/controlled-components.md) |
| checked vs defaultChecked | [Controlled Components](react/controlled-components.md) |
| Controlled components and React rendering | [Controlled Components](react/controlled-components.md) |
| State snapshots, state setter behavior | [Controlled Components](react/controlled-components.md) |
| Functional state updates | [Controlled Components](react/controlled-components.md) |
| Immutable controlled state updates | [Controlled Components](react/controlled-components.md) |
| Reusable controlled component APIs | [Controlled Components](react/controlled-components.md) |
| Event callbacks vs value callbacks | [Controlled Components](react/controlled-components.md) |
| Generic controlled components | [Controlled Components](react/controlled-components.md) |
| Controlled and uncontrolled component prop contracts | [Controlled Components](react/controlled-components.md) |
| Controlled-to-uncontrolled ownership switching | [Controlled Components](react/controlled-components.md) |
| Controlled component reset strategies | [Controlled Components](react/controlled-components.md) |
| Component identity, keys and state resetting | [Controlled Components](react/controlled-components.md) |
| Draft state vs committed state | [Controlled Components](react/controlled-components.md) |
| Controlled search and TanStack Query | [Controlled Components](react/controlled-components.md) |
| Controlled pagination, Previous and Next navigation | [Controlled Components](react/controlled-components.md) |
| Coordinating search and pagination | [Controlled Components](react/controlled-components.md) |
| Controlled filters, generic filter updates | [Controlled Components](react/controlled-components.md) |
| Controlled tabs, controlled dialogs | [Controlled Components](react/controlled-components.md) |
| URL-controlled navigation state | [Controlled Components](react/controlled-components.md) |
| Controlled input runtime validation, Zod | [Controlled Components](react/controlled-components.md) |
| Controlled components and Next.js client boundaries | [Controlled Components](react/controlled-components.md) |
| Controlled input rendering performance | [Controlled Components](react/controlled-components.md) |
| Debouncing controlled search operations | [Controlled Components](react/controlled-components.md) |
| Debouncing vs useDeferredValue | [Controlled Components](react/controlled-components.md) |
| Controlled components and form libraries | [Controlled Components](react/controlled-components.md) |
| Accessible controlled components | [Controlled Components](react/controlled-components.md) |
| Controlled component conditional styling | [Controlled Components](react/controlled-components.md) |
| Duplicating controlled props in local state | [Controlled Components](react/controlled-components.md) |
| Unnecessary state synchronization effects | [Controlled Components](react/controlled-components.md) |
| Refs vs reactive state | [Controlled Components](react/controlled-components.md) |
| Local state vs global state ownership | [Controlled Components](react/controlled-components.md) |
| Debugging controlled component data flow | [Controlled Components](react/controlled-components.md) |
| Testing controlled component callback contracts | [Controlled Components](react/controlled-components.md) |
| Testing parent-controlled state | [Controlled Components](react/controlled-components.md) |
| Uncontrolled forms and FormData | [Controlled Components](react/controlled-components.md) |
| Choosing controlled vs uncontrolled components | [Controlled Components](react/controlled-components.md) |
| Derived state, source state | [Derived State](react/derived-state.md) |
| Stored values vs calculated values | [Derived State](react/derived-state.md) |
| Redundant state, duplicated state | [Derived State](react/derived-state.md) |
| Calculating values during rendering | [Derived State](react/derived-state.md) |
| Derived values and render snapshots | [Derived State](react/derived-state.md) |
| Pure derived calculations | [Derived State](react/derived-state.md) |
| Immutability in derived calculations | [Derived State](react/derived-state.md) |
| Unnecessary synchronization effects | [Derived State](react/derived-state.md) |
| Additional renders caused by redundant state | [Derived State](react/derived-state.md) |
| Derived calculations vs external synchronization | [Derived State](react/derived-state.md) |
| Event handlers vs synchronization effects | [Derived State](react/derived-state.md) |
| Derived boolean values | [Derived State](react/derived-state.md) |
| Derived filtered collections | [Derived State](react/derived-state.md) |
| Derived sorted collections | [Derived State](react/derived-state.md) |
| Composing derived transformations | [Derived State](react/derived-state.md) |
| Derived aggregations, calculated metrics | [Derived State](react/derived-state.md) |
| Derived form validation | [Derived State](react/derived-state.md) |
| Derived Zod validation results | [Derived State](react/derived-state.md) |
| Derived presentation values | [Derived State](react/derived-state.md) |
| Derived conditional Tailwind styling | [Derived State](react/derived-state.md) |
| Selected entity IDs vs duplicated objects | [Derived State](react/derived-state.md) |
| State normalization | [Derived State](react/derived-state.md) |
| Derived lookup Maps and Sets | [Derived State](react/derived-state.md) |
| Missing selected entities | [Derived State](react/derived-state.md) |
| Derived state vs independent state | [Derived State](react/derived-state.md) |
| Draft state vs committed state | [Derived State](react/derived-state.md) |
| Historical application state | [Derived State](react/derived-state.md) |
| Interaction state vs derived validation | [Derived State](react/derived-state.md) |
| Time-dependent derived values | [Derived State](react/derived-state.md) |
| Debounced values vs synchronous derived values | [Derived State](react/derived-state.md) |
| State initialized from props | [Derived State](react/derived-state.md) |
| useMemo vs useState | [Derived State](react/derived-state.md) |
| Memoizing expensive derived calculations | [Derived State](react/derived-state.md) |
| Derived reference identity | [Derived State](react/derived-state.md) |
| Incorrect useMemo dependencies | [Derived State](react/derived-state.md) |
| Unstable memoization dependencies | [Derived State](react/derived-state.md) |
| Memoization and source mutation | [Derived State](react/derived-state.md) |
| Derived pagination availability | [Derived State](react/derived-state.md) |
| Derived repository summaries | [Derived State](react/derived-state.md) |
| Flattening infinite query pages | [Derived State](react/derived-state.md) |
| Derived query loading indicators | [Derived State](react/derived-state.md) |
| Derived data scope, paginated dataset limitations | [Derived State](react/derived-state.md) |
| Avoiding duplicated server state | [Derived State](react/derived-state.md) |
| TanStack Query select transformations | [Derived State](react/derived-state.md) |
| Query select vs component-level derivation | [Derived State](react/derived-state.md) |
| Stable empty collection references | [Derived State](react/derived-state.md) |
| Derived values in query keys | [Derived State](react/derived-state.md) |
| Server-side vs client-side derived values | [Derived State](react/derived-state.md) |
| Contradictory state, derived status flags | [Derived State](react/derived-state.md) |
| Derived values with reducers | [Derived State](react/derived-state.md) |
| Selectors, generic selectors | [Derived State](react/derived-state.md) |
| Debugging derived state | [Derived State](react/derived-state.md) |
| Testing pure derived calculations | [Derived State](react/derived-state.md) |
| Testing derived collection immutability | [Derived State](react/derived-state.md) |
| Computational complexity of derived values | [Derived State](react/derived-state.md) |
| Choosing between state, effects and calculations | [Derived State](react/derived-state.md) |
| Effect cleanup, effect lifecycle | [Effect Cleanup](react/effect-cleanup.md) |
| Effect setup and cleanup symmetry | [Effect Cleanup](react/effect-cleanup.md) |
| Rendering vs external synchronization | [Effect Cleanup](react/effect-cleanup.md) |
| Determining whether cleanup is necessary | [Effect Cleanup](react/effect-cleanup.md) |
| Cleanup on dependency changes | [Effect Cleanup](react/effect-cleanup.md) |
| Cleanup on component unmounting | [Effect Cleanup](react/effect-cleanup.md) |
| Effect lifecycle vs component lifecycle | [Effect Cleanup](react/effect-cleanup.md) |
| Effect dependency arrays | [Effect Cleanup](react/effect-cleanup.md) |
| Object.is dependency comparison | [Effect Cleanup](react/effect-cleanup.md) |
| Unstable effect dependencies | [Effect Cleanup](react/effect-cleanup.md) |
| Missing effect dependencies | [Effect Cleanup](react/effect-cleanup.md) |
| Cleanup functions as closures | [Effect Cleanup](react/effect-cleanup.md) |
| Independent effect execution environments | [Effect Cleanup](react/effect-cleanup.md) |
| Captured variable bindings | [Effect Cleanup](react/effect-cleanup.md) |
| Effect closures and render snapshots | [Effect Cleanup](react/effect-cleanup.md) |
| Effect-specific resource ownership | [Effect Cleanup](react/effect-cleanup.md) |
| Event listener cleanup | [Effect Cleanup](react/effect-cleanup.md) |
| Event listener callback identity | [Effect Cleanup](react/effect-cleanup.md) |
| AbortSignal event listener cleanup | [Effect Cleanup](react/effect-cleanup.md) |
| External subscription cleanup | [Effect Cleanup](react/effect-cleanup.md) |
| WebSocket connection cleanup | [Effect Cleanup](react/effect-cleanup.md) |
| IntersectionObserver cleanup | [Effect Cleanup](react/effect-cleanup.md) |
| External store subscription lifecycle | [Effect Cleanup](react/effect-cleanup.md) |
| Timeout cleanup, clearTimeout | [Effect Cleanup](react/effect-cleanup.md) |
| Interval cleanup, clearInterval | [Effect Cleanup](react/effect-cleanup.md) |
| Functional state updates in timers | [Effect Cleanup](react/effect-cleanup.md) |
| Debouncing with effect cleanup | [Effect Cleanup](react/effect-cleanup.md) |
| TypeScript timer identifier types | [Effect Cleanup](react/effect-cleanup.md) |
| Asynchronous request race conditions | [Effect Cleanup](react/effect-cleanup.md) |
| Ignore flags, obsolete result protection | [Effect Cleanup](react/effect-cleanup.md) |
| Async effect callback limitations | [Effect Cleanup](react/effect-cleanup.md) |
| Asynchronous cleanup limitations | [Effect Cleanup](react/effect-cleanup.md) |
| AbortController, AbortSignal | [Effect Cleanup](react/effect-cleanup.md) |
| Fetch request cancellation | [Effect Cleanup](react/effect-cleanup.md) |
| Cancellation vs application errors | [Effect Cleanup](react/effect-cleanup.md) |
| AbortError and cancellation reasons | [Effect Cleanup](react/effect-cleanup.md) |
| Single-use cancellation signals | [Effect Cleanup](react/effect-cleanup.md) |
| Shared cancellation signals | [Effect Cleanup](react/effect-cleanup.md) |
| Promise.all cancellation limitations | [Effect Cleanup](react/effect-cleanup.md) |
| Cooperative asynchronous cancellation | [Effect Cleanup](react/effect-cleanup.md) |
| Cancellable promises and delays | [Effect Cleanup](react/effect-cleanup.md) |
| AbortSignal.throwIfAborted | [Effect Cleanup](react/effect-cleanup.md) |
| AbortSignal.timeout, AbortSignal.any | [Effect Cleanup](react/effect-cleanup.md) |
| Ignore flags vs AbortController | [Effect Cleanup](react/effect-cleanup.md) |
| Effect cleanup and the event loop | [Effect Cleanup](react/effect-cleanup.md) |
| Cancellation vs synchronous thread interruption | [Effect Cleanup](react/effect-cleanup.md) |
| Protecting asynchronous success, error and finally updates | [Effect Cleanup](react/effect-cleanup.md) |
| Shared ref cancellation flag problems | [Effect Cleanup](react/effect-cleanup.md) |
| Request identifiers, latest request wins | [Effect Cleanup](react/effect-cleanup.md) |
| React Strict Mode effect checks | [Effect Cleanup](react/effect-cleanup.md) |
| Repeatable synchronization lifecycles | [Effect Cleanup](react/effect-cleanup.md) |
| Strict Mode duplicate development requests | [Effect Cleanup](react/effect-cleanup.md) |
| Event-driven mutations vs effects | [Effect Cleanup](react/effect-cleanup.md) |
| Memory leaks, resource leaks | [Effect Cleanup](react/effect-cleanup.md) |
| Cleanup and garbage collection | [Effect Cleanup](react/effect-cleanup.md) |
| TanStack Query cancellation | [Effect Cleanup](react/effect-cleanup.md) |
| Forwarding query AbortSignal | [Effect Cleanup](react/effect-cleanup.md) |
| Unused query cancellation behavior | [Effect Cleanup](react/effect-cleanup.md) |
| Query keys and request identity | [Effect Cleanup](react/effect-cleanup.md) |
| Manual query cancellation | [Effect Cleanup](react/effect-cleanup.md) |
| Paginated query cancellation | [Effect Cleanup](react/effect-cleanup.md) |
| Infinite query cancellation | [Effect Cleanup](react/effect-cleanup.md) |
| Infinite scroll observer lifecycle | [Effect Cleanup](react/effect-cleanup.md) |
| Debounced TanStack Query searches | [Effect Cleanup](react/effect-cleanup.md) |
| Shared query cancellation considerations | [Effect Cleanup](react/effect-cleanup.md) |
| Next.js client-side effect boundaries | [Effect Cleanup](react/effect-cleanup.md) |
| Client cancellation vs server cancellation | [Effect Cleanup](react/effect-cleanup.md) |
| Discriminated union request lifecycle | [Effect Cleanup](react/effect-cleanup.md) |
| Cleanup vs application state transitions | [Effect Cleanup](react/effect-cleanup.md) |
| Cleanup vs business rollback | [Effect Cleanup](react/effect-cleanup.md) |
| Debugging effect setup and cleanup | [Effect Cleanup](react/effect-cleanup.md) |
| Debugging asynchronous request lifecycles | [Effect Cleanup](react/effect-cleanup.md) |
| Testing independent closure environments | [Effect Cleanup](react/effect-cleanup.md) |
| Testing AbortController cancellation | [Effect Cleanup](react/effect-cleanup.md) |
| Testing timer cleanup with fake timers | [Effect Cleanup](react/effect-cleanup.md) |
| Testing dependency-driven cleanup | [Effect Cleanup](react/effect-cleanup.md) |
| Deferred promises, testing race conditions | [Effect Cleanup](react/effect-cleanup.md) |
| Testing Strict Mode lifecycle invariants | [Effect Cleanup](react/effect-cleanup.md) |
| Stale Closures in React | [Stale Closures](react/stale-closures.md) |
| React Render-Specific Lexical Environments | [Stale Closures](react/stale-closures.md) |
| React State Snapshots and Closures | [Stale Closures](react/stale-closures.md) |
| Captured Bindings vs Captured Values | [Stale Closures](react/stale-closures.md) |
| Intentional Render Snapshot Behavior | [Stale Closures](react/stale-closures.md) |
| Stale Closures in Event Handlers | [Stale Closures](react/stale-closures.md) |
| Stale Closures in useEffect | [Stale Closures](react/stale-closures.md) |
| Missing Effect Dependencies | [Stale Closures](react/stale-closures.md) |
| Stale Closures in setInterval | [Stale Closures](react/stale-closures.md) |
| Stale Closures in setTimeout | [Stale Closures](react/stale-closures.md) |
| Functional State Updates | [Stale Closures](react/stale-closures.md) |
| Functional Updates and State Batching | [Stale Closures](react/stale-closures.md) |
| Limitations of Functional State Updates | [Stale Closures](react/stale-closures.md) |
| Stale Closures in useCallback | [Stale Closures](react/stale-closures.md) |
| Stale Memoized Values in useMemo | [Stale Closures](react/stale-closures.md) |
| Removing Callback Dependencies with Updater Functions | [Stale Closures](react/stale-closures.md) |
| Stale Closures in Event Listeners | [Stale Closures](react/stale-closures.md) |
| Persistent Ref Objects and Mutable Bindings | [Stale Closures](react/stale-closures.md) |
| Accessing Latest Committed Values with Refs | [Stale Closures](react/stale-closures.md) |
| State vs Ref | [Stale Closures](react/stale-closures.md) |
| Reactive vs Non-Reactive Effect Logic | [Stale Closures](react/stale-closures.md) |
| useEffectEvent | [Stale Closures](react/stale-closures.md) |
| Separating Effect Events from Synchronization | [Stale Closures](react/stale-closures.md) |
| Stale Closures in Asynchronous Operations | [Stale Closures](react/stale-closures.md) |
| Closure Behavior Across Await | [Stale Closures](react/stale-closures.md) |
| Stale Closures vs Race Conditions | [Stale Closures](react/stale-closures.md) |
| Effect Cleanup and Independent Lexical Bindings | [Stale Closures](react/stale-closures.md) |
| AbortController vs Stale Closures | [Stale Closures](react/stale-closures.md) |
| Stale Closures in Debounced Functions | [Stale Closures](react/stale-closures.md) |
| Stale Closures in Custom Hooks | [Stale Closures](react/stale-closures.md) |
| Explicit Parameters vs Closure Dependencies | [Stale Closures](react/stale-closures.md) |
| Functional State Updates in Pagination | [Stale Closures](react/stale-closures.md) |
| Immutable Bookmark State Updates | [Stale Closures](react/stale-closures.md) |
| Memoized Prefetch Callbacks | [Stale Closures](react/stale-closures.md) |
| TanStack Query Key Dependencies | [Stale Closures](react/stale-closures.md) |
| Query Function Context and Explicit Parameters | [Stale Closures](react/stale-closures.md) |
| Stale Closures vs Stale Cached Data | [Stale Closures](react/stale-closures.md) |
| Strict Mode and Stale Closures | [Stale Closures](react/stale-closures.md) |
| React Hooks exhaustive-deps Rule | [Stale Closures](react/stale-closures.md) |
| Debugging Captured Values | [Stale Closures](react/stale-closures.md) |
| Testing Stale Closures with Fake Timers | [Stale Closures](react/stale-closures.md) |
| Testing Updated Props and Effect Synchronization | [Stale Closures](react/stale-closures.md) |
| Stale Closure Performance Considerations | [Stale Closures](react/stale-closures.md) |
| Stale Closure Engineering Decision Guide | [Stale Closures](react/stale-closures.md) |
| Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Reusable Stateful Logic | [Custom Hooks](react/custom-hooks.md) |
| Shared Logic vs Shared State | [Custom Hooks](react/custom-hooks.md) |
| Custom Hook Execution and Rendering | [Custom Hooks](react/custom-hooks.md) |
| Hook Call Ordering | [Custom Hooks](react/custom-hooks.md) |
| Rules of Hooks | [Custom Hooks](react/custom-hooks.md) |
| Conditional Behavior Inside Hooks | [Custom Hooks](react/custom-hooks.md) |
| Custom Hook Naming Conventions | [Custom Hooks](react/custom-hooks.md) |
| Custom Hooks vs Utility Functions | [Custom Hooks](react/custom-hooks.md) |
| Custom Hook API Design | [Custom Hooks](react/custom-hooks.md) |
| Object vs Tuple Return Values | [Custom Hooks](react/custom-hooks.md) |
| Explicit Hook Return Types | [Custom Hooks](react/custom-hooks.md) |
| Initial Values vs Reactive Inputs | [Custom Hooks](react/custom-hooks.md) |
| Generic Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Generic Constraints in Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Lazy State Initialization | [Custom Hooks](react/custom-hooks.md) |
| Derived State Inside Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Effect Cleanup Inside Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Generic Event Listener Hooks | [Custom Hooks](react/custom-hooks.md) |
| Stable Event Subscriptions | [Custom Hooks](react/custom-hooks.md) |
| Effect Events Inside Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Stale Closures Inside Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Functional State Updates Inside Hooks | [Custom Hooks](react/custom-hooks.md) |
| Generic useDebouncedValue Hook | [Custom Hooks](react/custom-hooks.md) |
| Debounced Values vs Debounced Callbacks | [Custom Hooks](react/custom-hooks.md) |
| Reusable Pagination Hooks | [Custom Hooks](react/custom-hooks.md) |
| Local Pagination vs Server Pagination Metadata | [Custom Hooks](react/custom-hooks.md) |
| Custom Hook Composition | [Custom Hooks](react/custom-hooks.md) |
| Coordinated State Updates | [Custom Hooks](react/custom-hooks.md) |
| useReducer Inside Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Discriminated Union Request States | [Custom Hooks](react/custom-hooks.md) |
| Generic Asynchronous Hooks | [Custom Hooks](react/custom-hooks.md) |
| Function Identity as a Hook Dependency | [Custom Hooks](react/custom-hooks.md) |
| TanStack Query Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| API Fetcher and Hook Separation | [Custom Hooks](react/custom-hooks.md) |
| Query Key Factories | [Custom Hooks](react/custom-hooks.md) |
| Query Options Factories | [Custom Hooks](react/custom-hooks.md) |
| Developer Repository Query Hooks | [Custom Hooks](react/custom-hooks.md) |
| Infinite Query Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Reusable Prefetching Hooks | [Custom Hooks](react/custom-hooks.md) |
| Shared Query Cache State | [Custom Hooks](react/custom-hooks.md) |
| Custom Context Hooks | [Custom Hooks](react/custom-hooks.md) |
| useSyncExternalStore | [Custom Hooks](react/custom-hooks.md) |
| Custom Hooks and Next.js Boundaries | [Custom Hooks](react/custom-hooks.md) |
| Server-Only Modules and Client Hooks | [Custom Hooks](react/custom-hooks.md) |
| Custom Hook Organization | [Custom Hooks](react/custom-hooks.md) |
| Stable Callback Identity in Hooks | [Custom Hooks](react/custom-hooks.md) |
| Returned Object Referential Equality | [Custom Hooks](react/custom-hooks.md) |
| Custom Hooks vs Rendering Boundaries | [Custom Hooks](react/custom-hooks.md) |
| Custom Hooks vs Components | [Custom Hooks](react/custom-hooks.md) |
| Premature Hook Abstraction | [Custom Hooks](react/custom-hooks.md) |
| Lifecycle Wrapper Hook Anti-Patterns | [Custom Hooks](react/custom-hooks.md) |
| Testing Hooks with renderHook | [Custom Hooks](react/custom-hooks.md) |
| Testing Hooks with act | [Custom Hooks](react/custom-hooks.md) |
| Testing Independent Hook State | [Custom Hooks](react/custom-hooks.md) |
| Testing Hooks with Fake Timers | [Custom Hooks](react/custom-hooks.md) |
| Testing TanStack Query Hooks | [Custom Hooks](react/custom-hooks.md) |
| Generic Hook Type Testing | [Custom Hooks](react/custom-hooks.md) |
| Debugging Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Hook Execution vs Network Requests | [Custom Hooks](react/custom-hooks.md) |
| Strict Mode and Custom Hooks | [Custom Hooks](react/custom-hooks.md) |
| Custom Hook Performance Considerations | [Custom Hooks](react/custom-hooks.md) |
| Memoization Fundamentals | [Memoization](react/memoization.md) |
| JavaScript Memoization and Caching | [Memoization](react/memoization.md) |
| React Rendering and Reconciliation | [Memoization](react/memoization.md) |
| Referential Equality | [Memoization](react/memoization.md) |
| Object.is Dependency Comparison | [Memoization](react/memoization.md) |
| Object and Function Reference Stability | [Memoization](react/memoization.md) |
| useMemo | [Memoization](react/memoization.md) |
| useCallback | [Memoization](react/memoization.md) |
| React.memo | [Memoization](react/memoization.md) |
| useMemo vs useCallback | [Memoization](react/memoization.md) |
| Memoized Component Rendering | [Memoization](react/memoization.md) |
| Combining React.memo and useCallback | [Memoization](react/memoization.md) |
| Combining React.memo and useMemo | [Memoization](react/memoization.md) |
| Memoization and Derived State | [Memoization](react/memoization.md) |
| Memoization and Dependency Arrays | [Memoization](react/memoization.md) |
| Memoization and Stale Closures | [Memoization](react/memoization.md) |
| Functional Updates and Stable Callbacks | [Memoization](react/memoization.md) |
| Unstable Object Dependencies | [Memoization](react/memoization.md) |
| Memoization and Immutability | [Memoization](react/memoization.md) |
| Memoization and Pure Functions | [Memoization](react/memoization.md) |
| Memoization and Effects | [Memoization](react/memoization.md) |
| Memoization in Custom Hooks | [Memoization](react/memoization.md) |
| Memoized Context Provider Values | [Memoization](react/memoization.md) |
| Custom Prop Comparison Functions | [Memoization](react/memoization.md) |
| Custom Comparators and Stale Closures | [Memoization](react/memoization.md) |
| Memoization vs Debouncing | [Memoization](react/memoization.md) |
| Memoization vs Throttling | [Memoization](react/memoization.md) |
| Memoization vs Server-State Caching | [Memoization](react/memoization.md) |
| TanStack Query Structural Sharing | [Memoization](react/memoization.md) |
| TanStack Query Select Transformations | [Memoization](react/memoization.md) |
| React Cache vs useMemo | [Memoization](react/memoization.md) |
| Server and Client Memoization Boundaries | [Memoization](react/memoization.md) |
| React Compiler and Automatic Memoization | [Memoization](react/memoization.md) |
| Strict Mode and Memoization | [Memoization](react/memoization.md) |
| Memoization Overhead | [Memoization](react/memoization.md) |
| Memoization and Time Complexity | [Memoization](react/memoization.md) |
| Memoization Anti-Patterns | [Memoization](react/memoization.md) |
| Debugging Memoization | [Memoization](react/memoization.md) |
| React Profiler and Performance Measurement | [Memoization](react/memoization.md) |
| Testing Memoized Calculations | [Memoization](react/memoization.md) |
| Memoization Engineering Decision Guide | [Memoization](react/memoization.md) |
| Component Composition Fundamentals | [Component Composition](react/component-composition.md) |
| Composition vs Inheritance | [Component Composition](react/component-composition.md) |
| Component Responsibilities | [Component Composition](react/component-composition.md) |
| Separation of Concerns | [Component Composition](react/component-composition.md) |
| Children Prop | [Component Composition](react/component-composition.md) |
| Component Containment | [Component Composition](react/component-composition.md) |
| Specialization Through Composition | [Component Composition](react/component-composition.md) |
| Named Slots | [Component Composition](react/component-composition.md) |
| Optional Component Slots | [Component Composition](react/component-composition.md) |
| Passing Elements vs Component Types | [Component Composition](react/component-composition.md) |
| ReactNode vs ReactElement | [Component Composition](react/component-composition.md) |
| ComponentType vs ElementType | [Component Composition](react/component-composition.md) |
| PropsWithChildren | [Component Composition](react/component-composition.md) |
| Component API Design | [Component Composition](react/component-composition.md) |
| Configuration vs Composition | [Component Composition](react/component-composition.md) |
| Boolean Prop Explosion | [Component Composition](react/component-composition.md) |
| Discriminated Union Component Props | [Component Composition](react/component-composition.md) |
| Render Props | [Component Composition](react/component-composition.md) |
| Function-as-Children Pattern | [Component Composition](react/component-composition.md) |
| Render Props vs Custom Hooks | [Component Composition](react/component-composition.md) |
| Headless Components | [Component Composition](react/component-composition.md) |
| Compound Components | [Component Composition](react/component-composition.md) |
| Compound Component Context | [Component Composition](react/component-composition.md) |
| Controlled Compound Components | [Component Composition](react/component-composition.md) |
| Uncontrolled Compound Components | [Component Composition](react/component-composition.md) |
| State Ownership | [Component Composition](react/component-composition.md) |
| Lifting State Up | [Component Composition](react/component-composition.md) |
| State Colocation | [Component Composition](react/component-composition.md) |
| Composition and Derived State | [Component Composition](react/component-composition.md) |
| Prop Drilling | [Component Composition](react/component-composition.md) |
| Reducing Prop Drilling Through Composition | [Component Composition](react/component-composition.md) |
| Context and Composition | [Component Composition](react/component-composition.md) |
| Provider Composition | [Component Composition](react/component-composition.md) |
| Composition and Custom Hooks | [Component Composition](react/component-composition.md) |
| Container and Presentation Components | [Component Composition](react/component-composition.md) |
| Higher-Order Components | [Component Composition](react/component-composition.md) |
| Component Identity | [Component Composition](react/component-composition.md) |
| State Preservation and Resetting | [Component Composition](react/component-composition.md) |
| Nested Component Definition Anti-Pattern | [Component Composition](react/component-composition.md) |
| Keys and Intentional State Reset | [Component Composition](react/component-composition.md) |
| Composition and Effect Cleanup | [Component Composition](react/component-composition.md) |
| Hiding vs Unmounting Components | [Component Composition](react/component-composition.md) |
| Composition Before Memoization | [Component Composition](react/component-composition.md) |
| React Element Referential Equality | [Component Composition](react/component-composition.md) |
| Composition and React.memo | [Component Composition](react/component-composition.md) |
| Server and Client Component Composition | [Component Composition](react/component-composition.md) |
| Server-Only Import Boundaries | [Component Composition](react/component-composition.md) |
| Module Graph vs Rendered Component Tree | [Component Composition](react/component-composition.md) |
| Server-Rendered Children | [Component Composition](react/component-composition.md) |
| Server-Rendered Named Slots | [Component Composition](react/component-composition.md) |
| Server Content vs Component Functions | [Component Composition](react/component-composition.md) |
| Server and Client Prop Serialization | [Component Composition](react/component-composition.md) |
| Client State and Server Component Execution | [Component Composition](react/component-composition.md) |
| Keeping Client Boundaries Small | [Component Composition](react/component-composition.md) |
| Next.js Context Provider Composition | [Component Composition](react/component-composition.md) |
| Reusable Pagination Components | [Component Composition](react/component-composition.md) |
| Generic Collection Components | [Component Composition](react/component-composition.md) |
| Loading Error and Empty State Composition | [Component Composition](react/component-composition.md) |
| Suspense Composition | [Component Composition](react/component-composition.md) |
| Error Boundary Composition | [Component Composition](react/component-composition.md) |
| Accessible Component Composition | [Component Composition](react/component-composition.md) |
| Native Element Prop Forwarding | [Component Composition](react/component-composition.md) |
| Ref Forwarding | [Component Composition](react/component-composition.md) |
| Polymorphic Components | [Component Composition](react/component-composition.md) |
| Component Dependency Inversion | [Component Composition](react/component-composition.md) |
| Component Composition Anti-Patterns | [Component Composition](react/component-composition.md) |
| Debugging Component Composition | [Component Composition](react/component-composition.md) |
| Testing Component Contracts | [Component Composition](react/component-composition.md) |
| Testing Compound Components | [Component Composition](react/component-composition.md) |
| Testing Server and Client Boundaries | [Component Composition](react/component-composition.md) |
| Component Composition Performance | [Component Composition](react/component-composition.md) |
| Component Architecture Decision Guide | [Component Composition](react/component-composition.md) |

### Next.js

| Search Keyword | Primary Article |
|---|---|
| use client, Server Component | `nextjs/server-client-boundaries.md` |
| route.ts, GET, NextRequest | `nextjs/route-handlers.md` |
| server-only, environment poisoning | `nextjs/server-only-modules.md` |
| Suspense, useSearchParams | `nextjs/suspense-and-search-params.md` |
| Prerendering, static, dynamic, build | `nextjs/static-vs-dynamic-rendering.md` |
| router.push, router.replace, popstate | `nextjs/url-driven-state.md` |

### TanStack Query

| Search Keyword | Primary Article |
|---|---|
| queryKey, query identity, cache namespace | `tanstack-query/query-keys.md` |
| staleTime, gcTime, cache lifecycle | `tanstack-query/caching-and-freshness.md` |
| isPending, isLoading, isFetching | `tanstack-query/caching-and-freshness.md` |
| isRefetching, isPaused, fetchStatus | `tanstack-query/caching-and-freshness.md` |
| initialData, initialDataUpdatedAt | `tanstack-query/initial-data.md` |
| dataUpdatedAt, getQueryState | `tanstack-query/initial-data.md` |
| placeholderData | `tanstack-query/initial-data.md` |
| prefetchQuery, hover prefetch | `tanstack-query/prefetching.md` |
| page, offset, limit, limit + 1 | `tanstack-query/traditional-pagination.md` |
| useInfiniteQuery, fetchNextPage | `tanstack-query/infinite-queries.md` |
| hasNextPage, getNextPageParam | `tanstack-query/infinite-queries.md` |
| pages, pageParams | `tanstack-query/infinite-queries.md` |
| AbortController, AbortSignal | `tanstack-query/request-cancellation.md` |
| retry, retryDelay, backoff | `tanstack-query/retry-strategies.md` |
| Partial success, independent resources | `tanstack-query/independent-queries.md` |

### Tailwind CSS

| Search Keyword | Primary Article |
|---|---|
| flex, flex-1, grow, shrink, order | `tailwindcss/flexbox-layouts.md` |
| grid, grid-cols, col-span, minmax | `tailwindcss/grid-layouts.md` |
| sm, md, lg, xl, breakpoints | `tailwindcss/responsive-design.md` |
| container, max-w, centered content | `tailwindcss/containers.md` |
| min-w-0, min-h-0, overflow-auto | `tailwindcss/overflow-management.md` |
| truncate, overflow-hidden | `tailwindcss/overflow-management.md` |
| gap, padding, margin, space-x, space-y | `tailwindcss/sizing-and-spacing.md` |

### API Engineering

| Search Keyword | Primary Article |
|---|---|
| HTTP methods, status codes, headers | `api-engineering/http-semantics.md` |
| Bearer token, API key, HeadersInit | `api-engineering/api-authentication.md` |
| API contract, application endpoint, BFF | `api-engineering/api-boundaries.md` |
| Zod, parse, safeParse, schema | `api-engineering/runtime-validation.md` |
| DTO, mapping, normalization | `api-engineering/response-normalization.md` |
| AbortSignal.timeout, timeout | `api-engineering/request-timeouts.md` |
| Custom error, error code, status translation | `api-engineering/structured-api-errors.md` |
| HTTP 429, Retry-After, rate limit | `api-engineering/rate-limiting.md` |

### Automated Testing

| Search Keyword | Primary Article |
|---|---|
| Unit test, integration test, Vitest | `testing/testing-fundamentals.md` |
| Arrange, Act, Assert | `testing/arrange-act-assert.md` |
| vi.mock, vi.fn, vi.mocked | `testing/mocking.md` |
| vi.spyOn, mockRestore | `testing/spies.md` |
| beforeEach, resetAllMocks | `testing/test-isolation.md` |
| Fixture, factory, overrides | `testing/fixture-factories.md` |
| Assertion helper | `testing/reusable-assertions.md` |
| DRY, DAMP, readable tests | `testing/dry-vs-damp.md` |
| it.each, test matrix | `testing/parameterized-testing.md` |
| Valid and invalid input classes | `testing/equivalence-partitioning.md` |
| Minimum, maximum, boundary | `testing/boundary-value-analysis.md` |
| Promise rejection, async assertion | `testing/asynchronous-testing.md` |
| GET handler, NextRequest, HTTP response | `testing/route-handler-testing.md` |
| React Testing Library, user interaction | `testing/component-testing.md` |
| Statements, branches, functions, lines | `testing/code-coverage.md` |
| Previously corrected defect | `testing/regression-testing.md` |
| Mutant, surviving mutant | `testing/mutation-testing.md` |

| Closure, lexical environment, captured variable | [Closures and Lexical Scope](javascript/closures-and-lexical-scope.md) |

---

## 12. AI-Assisted Reference Workflow

The handbook can be used with AI-assisted development
tools such as Cursor, Codex, and Antigravity.

The objective is to retrieve and understand existing
engineering knowledge before requesting implementation.

### 12.1 Locate a Relevant Engineering Pattern

Example prompt:

> Inspect docs/handbook/engineering-pattern-index.md
> and identify the articles relevant to implementing
> a searchable and paginated employee directory.
>
> Explain why each pattern is relevant.
> Do not modify any files.

### 12.2 Explain an Existing Implementation

Example prompt:

> Inspect the relevant handbook article and locate
> the corresponding implementation in SignalBoard.
>
> Explain the execution flow, responsibilities,
> architectural decisions, and associated tests.
>
> Distinguish actual project code from illustrative
> examples. Do not modify any files.

### 12.3 Evaluate Implementation Alternatives

Example prompt:

> Using the Personal Engineering Handbook as a
> reference, compare traditional pagination and
> infinite queries for the current requirement.
>
> Explain their trade-offs, cache behavior, user
> experience, and testing considerations.
>
> Recommend an approach based on the requirements,
> but do not implement it yet.

### 12.4 Investigate a Defect

Example prompt:

> Consult the troubleshooting index and identify
> possible causes of the reported behavior.
>
> Inspect the relevant source files and tests.
>
> Provide an evidence-based debugging plan and
> distinguish symptoms from possible root causes.
>
> Do not modify the implementation.

### 12.5 Professional Usage Guidelines

- Follow employer policies regarding AI tools.
- Protect confidential source code and credentials.
- Do not transfer proprietary information into personal
  repositories or unauthorized services.
- Verify AI-generated technical explanations.
- Adapt patterns to the requirements of the current task.
- Do not assume that a SignalBoard implementation is
  universally appropriate.
- Review and test generated implementations.
- Capture transferable engineering lessons without
  retaining confidential employer information.

---

## 13. Index Maintenance

Update the index when:

- A new engineering article is created.
- A new feature introduces an engineering pattern.
- An existing pattern is applied in another feature.
- A debugging investigation identifies a reusable lesson.
- An article is renamed or relocated.
- A new professional task scenario is identified.
- A new engineering decision requires documentation.

### Canonical Reference Rules

- Maintain one primary article per engineering concept.
- Reference existing articles instead of duplicating them.
- Keep article names consistent with the knowledge inventory.
- Verify source-code references before marking them verified.
- Convert planned article paths into working Markdown links
  as the corresponding articles become available.
- Review internal links during final handbook verification.
- Distinguish implemented patterns from studied or planned
  concepts.

### Related Documentation

- [Handbook Home](README.md)
- [Engineering Knowledge Inventory](knowledge-inventory.md)
- [Handbook Roadmap](roadmap.md)
- [Engineering Pattern Template](templates/engineering-pattern-template.md)
- [Debugging Journal Template](templates/debugging-journal-template.md)

---

[Return to Handbook Home](README.md)
