
# SignalBoard — Engineering Knowledge Inventory

> A consolidated inventory of engineering concepts,
> implementation patterns, architectural decisions,
> testing techniques, and debugging experiences acquired
> throughout SignalBoard development.

---

## 1. Purpose

The engineering knowledge inventory establishes the
technical foundation of the Personal Engineering Handbook.

Its objectives are to:

- Identify engineering concepts acquired during development.
- Associate concepts with practical implementations.
- Establish connections between theory and application.
- Identify transferable professional engineering knowledge.
- Organize concepts into dedicated handbook articles.
- Track documentation and implementation progress.
- Support future technical revision and interview preparation.
- Preserve engineering knowledge for professional use.

The inventory is a living document and will evolve as
SignalBoard introduces additional features and technologies.

---

## 2. Table of Contents

- [Classification System](#3-classification-system)
- [Technology Inventory](#4-technology-inventory)
- [Developers Inventory](#5-developers-inventory)
- [Locations Inventory](#6-locations-inventory)
- [Analytics Inventory](#7-analytics-inventory)
- [Discover Inventory](#8-discover-inventory)
- [Shared Application Patterns](#9-shared-application-patterns)
- [JavaScript Inventory](#10-javascript-inventory)
- [TypeScript Inventory](#11-typescript-inventory)
- [React Inventory](#12-react-inventory)
- [Next.js Inventory](#13-nextjs-inventory)
- [TanStack Query Inventory](#14-tanstack-query-inventory)
- [Tailwind CSS Inventory](#15-tailwind-css-inventory)
- [API Engineering Inventory](#16-api-engineering-inventory)
- [Software Architecture Inventory](#17-software-architecture-inventory)
- [State Management Inventory](#18-state-management-inventory)
- [Automated Testing Inventory](#19-automated-testing-inventory)
- [Debugging Inventory](#20-debugging-inventory)
- [Git Inventory](#21-git-inventory)
- [Professional Engineering Workflow](#22-professional-engineering-workflow)
- [Knowledge Retention Inventory](#23-knowledge-retention-inventory)
- [Future Engineering Knowledge](#24-future-engineering-knowledge)
- [Documentation Strategy](#25-documentation-strategy)
- [Source-Code Verification](#26-source-code-verification)
- [Inventory Maintenance](#27-inventory-maintenance)

---

## 3. Classification System

### Implementation Status

| Status | Description |
|---|---|
| Implemented | Applied during SignalBoard development |
| Studied | Discussed or studied without a confirmed project implementation |
| Planned | Intended for a future feature |
| Experimental | Investigated through an isolated experiment |
| To verify | Requires confirmation against the current source code |

### Documentation Status

| Status | Description |
|---|---|
| Planned | Dedicated article has not been created |
| Draft | Article is being developed |
| In review | Article is undergoing technical review |
| Completed | Article satisfies its documentation requirements |
| Needs revision | Article requires corrections or updates |

### Professional Priority

| Priority | Description |
|---|---|
| Essential | Fundamental knowledge with significant professional relevance |
| Supporting | Knowledge that strengthens related engineering concepts |
| Advanced | Specialized or complex engineering knowledge |
| Future | Knowledge associated with future project requirements |

### Source Reference Status

| Status | Description |
|---|---|
| Verified | Exact source file and implementation have been inspected |
| Pending | Implementation is known or recalled but requires source verification |
| Illustrative | Example demonstrates a concept rather than actual project code |
| Not applicable | Concept does not require a project implementation |

Implementation status and documentation status are
independent classifications.

A concept may be implemented in SignalBoard while its
handbook article remains planned.

### Initial Documentation Status

Unless otherwise indicated, all dedicated articles listed
in this inventory have a documentation status of Planned.

Exact source-code and test references will be verified
during article development and final handbook verification.

---

## 4. Technology Inventory

### Feature Overview

The Technology feature introduced external API integration,
server-side data access, incremental pagination, query
caching, prefetching, and runtime validation.

### Engineering Concepts

| Concept | Category | Status | Priority |
|---|---|---|---|
| Asynchronous data fetching | JavaScript | Implemented | Essential |
| Async/await | JavaScript | Implemented | Essential |
| Array transformations | JavaScript | Implemented | Essential |
| Type modeling | TypeScript | Implemented | Essential |
| Custom hooks | React | Implemented | Essential |
| Component composition | React | Implemented | Essential |
| Server and client boundaries | Next.js | Implemented | Essential |
| Route Handlers | Next.js | Implemented | Essential |
| Server-only modules | Next.js | Implemented | Essential |
| Query keys | TanStack Query | Implemented | Essential |
| Infinite queries | TanStack Query | Implemented | Essential |
| Offset pagination | API Engineering | Implemented | Essential |
| Limit + 1 pagination | API Engineering | Implemented | Essential |
| Query caching | TanStack Query | Implemented | Essential |
| Cache freshness | TanStack Query | Implemented | Essential |
| Prefetching | TanStack Query | Implemented | Essential |
| Initial data | TanStack Query | Implemented | Essential |
| Initial data timestamps | TanStack Query | Implemented | Essential |
| Runtime validation | API Engineering | Implemented | Essential |
| Response normalization | API Engineering | Implemented | Essential |
| Feature-based organization | Architecture | Implemented | Essential |
| Separation of concerns | Architecture | Implemented | Essential |
| Mapping tests | Testing | Implemented | Essential |
| Breakpoint debugging | Debugging | Implemented | Essential |
| Network inspection | Debugging | Implemented | Essential |

### Primary Engineering Lessons

- Query keys establish query identity.
- Cached data and fresh data are different concepts.
- Stale data can remain available during background fetching.
- Expiration of staleTime does not itself trigger a request.
- Prefetching can reduce perceived navigation latency.
- Repeated prefetch calls do not necessarily produce
  repeated network requests.
- initialData supplies initial query content.
- initialDataUpdatedAt supplies its update timestamp.
- Infinite queries retain multiple pages in one query entry.
- Limit + 1 detects additional available records.
- Offset advancement is independent of lookahead detection.
- Runtime validation complements TypeScript type checking.
- Server-only modules must remain outside the client
  module graph.

### Source Reference Areas

- app/technology/
- app/api/stories/
- features/stories/

Exact file and function references: Pending verification.

---

## 5. Developers Inventory

### Feature Overview

The Developers feature introduced GitHub API integration,
developer profiles, repository pagination, authentication,
and derived developer insights.

### Engineering Concepts

| Concept | Category | Status | Priority |
|---|---|---|---|
| Controlled search inputs | React | Implemented | Essential |
| Traditional pagination | TanStack Query | Implemented | Essential |
| Page-based query keys | TanStack Query | Implemented | Essential |
| Upstream pagination contracts | API Engineering | Implemented | Essential |
| HTTP request headers | API Engineering | Implemented | Essential |
| API authentication | API Engineering | Implemented | Essential |
| Environment variables | Next.js | Implemented | Essential |
| Server-side credentials | Next.js | Implemented | Essential |
| Runtime response validation | API Engineering | Implemented | Essential |
| Response normalization | API Engineering | Implemented | Essential |
| Derived developer insights | JavaScript | Implemented | Essential |
| Array aggregation | JavaScript | Implemented | Essential |
| Pure calculation functions | JavaScript | Implemented | Essential |
| Server-side calculations | Architecture | Implemented | Essential |
| URL-driven state | Next.js | Implemented | Essential |
| Suspense boundaries | Next.js | Implemented | Essential |
| Route Handler testing | Testing | Implemented | Essential |
| Pagination debugging | Debugging | Implemented | Essential |

### Primary Engineering Lessons

- Pagination strategies must respect upstream API contracts.
- Page-based pagination differs from independently controlled
  offset pagination.
- Changing an upstream page size can change page boundaries.
- API credentials should remain within server-side code.
- Derived values should not unnecessarily become independent
  application state.
- Server-side calculations do not require React memoization
  hooks.
- Runtime validation detects unexpected external response
  structures.
- Production rendering requirements can differ from behavior
  observed during development.

### Source Reference Areas

- app/developers/
- app/api/developers/
- features/developers/

Exact file and function references: Pending verification.

---

## 6. Locations Inventory

### Feature Overview

The Locations feature introduced geocoding, geographic data
modeling, map integration, and location-based interaction.

### Engineering Concepts

| Concept | Category | Status | Priority |
|---|---|---|---|
| Geocoding API integration | API Engineering | Implemented | Supporting |
| Geographic response modeling | TypeScript | Implemented | Supporting |
| Runtime validation | API Engineering | Implemented | Essential |
| Response normalization | API Engineering | Implemented | Essential |
| Controlled search inputs | React | Implemented | Essential |
| Custom query hooks | React | Implemented | Essential |
| Query identity | TanStack Query | Implemented | Essential |
| URL-driven state | Next.js | Implemented | Essential |
| Search parameter handling | Next.js | Implemented | Essential |
| Suspense boundaries | Next.js | Implemented | Essential |
| MapLibre integration | React | Implemented | Supporting |
| Geographic coordinates | Data Modeling | Implemented | Supporting |
| External library integration | Architecture | Implemented | Supporting |
| Map lifecycle management | React | To verify | Supporting |
| Effect cleanup | React | To verify | Essential |
| Responsive layouts | Tailwind CSS | Implemented | Essential |

### Primary Engineering Lessons

- External geographic data should be validated and normalized.
- Latitude and longitude have distinct meanings and must be
  mapped according to the consuming library's coordinate
  conventions.
- Third-party library integrations require clear lifecycle
  and ownership boundaries.
- URL state can support navigation and shareable application
  state.
- Interactive map rendering belongs within an appropriate
  client-side boundary.

### Source Reference Areas

- app/locations/
- app/api/locations/
- features/locations/

Exact file and function references: Pending verification.

---

## 7. Analytics Inventory

### Feature Overview

The Analytics feature introduced data aggregation,
transformation, derived metrics, and interactive data
visualization.

### Engineering Concepts

| Concept | Category | Status | Priority |
|---|---|---|---|
| Array transformations | JavaScript | Implemented | Essential |
| Array aggregation | JavaScript | Implemented | Essential |
| Derived metrics | JavaScript | Implemented | Essential |
| Data grouping | JavaScript | Implemented | Essential |
| Data sorting | JavaScript | Implemented | Essential |
| Pure functions | JavaScript | Implemented | Essential |
| Immutability | JavaScript | To verify | Essential |
| Derived state | React | Implemented | Essential |
| Memoization | React | To verify | Essential |
| Chart data modeling | TypeScript | Implemented | Supporting |
| Recharts integration | React | Implemented | Supporting |
| Responsive visualization | Tailwind CSS | Implemented | Supporting |
| Separation of calculation and rendering | Architecture | Implemented | Essential |
| Calculation testing | Testing | To verify | Essential |

### Primary Engineering Lessons

- Raw data and presentation-ready data serve different
  responsibilities.
- Derived metrics should have clearly defined calculation
  rules.
- Data transformation should be separated from presentation
  where appropriate.
- Pure calculation functions are easier to test.
- Memoization should address a justified computational or
  referential-stability requirement.
- Visualizations should accurately represent their
  underlying data.

### Source Reference Areas

- app/analytics/
- features/analytics/

Exact file and function references: Pending verification.

---

## 8. Discover Inventory

### Feature Overview

The Discover feature consolidated engineering knowledge
from earlier features into a multi-source search system.

It integrates technology stories, developer profiles,
and geographic locations through a normalized application
API contract.

### JavaScript and TypeScript

| Concept | Status | Priority |
|---|---|---|
| Async/await | Implemented | Essential |
| Promise.all | Implemented | Essential |
| Asynchronous concurrency | Implemented | Essential |
| Promise.allSettled | Studied | Supporting |
| Error propagation | Implemented | Essential |
| Custom error classes | Implemented | Essential |
| Map-based deduplication | Implemented | Essential |
| Composite identity | Implemented | Essential |
| Array flattening | Implemented | Essential |
| Debouncing | Implemented | Essential |
| Discriminated unions | Implemented | Essential |
| Generics | Implemented | Essential |
| Type narrowing | Implemented | Essential |
| Utility types | Implemented | Essential |
| Type assertions | Implemented | Supporting |
| Unknown and never | Implemented | Essential |
| Exhaustive checking | To verify | Supporting |
| Compile-time versus runtime validation | Implemented | Essential |

### React and Next.js

| Concept | Status | Priority |
|---|---|---|
| Controlled components | Implemented | Essential |
| Local draft state | Implemented | Essential |
| Committed search state | Implemented | Essential |
| Derived state | Implemented | Essential |
| Custom hooks | Implemented | Essential |
| Effect cleanup | Implemented | Essential |
| Memoization | Implemented | Essential |
| Browser history integration | Implemented | Essential |
| URL-driven state | Implemented | Essential |
| Search parameter handling | Implemented | Essential |
| Server and client boundaries | Implemented | Essential |
| Server-only modules | Implemented | Essential |
| Route Handlers | Implemented | Essential |
| Suspense boundaries | Implemented | Essential |
| Static versus dynamic rendering | Studied | Essential |

### TanStack Query

| Concept | Status | Priority |
|---|---|---|
| Query identity | Implemented | Essential |
| Query key namespaces | Implemented | Essential |
| Query caching | Implemented | Essential |
| Cache freshness | Implemented | Essential |
| Traditional pagination | Implemented | Essential |
| Infinite queries | Implemented | Essential |
| Independent queries | Implemented | Essential |
| Request cancellation | Implemented | Essential |
| Selective retry strategies | Implemented | Essential |
| Exponential backoff | Implemented | Supporting |
| Initial loading states | Implemented | Essential |
| Background refetch states | Implemented | Essential |
| Pagination loading states | Implemented | Essential |
| Paused query states | Implemented | Supporting |
| Refetch error handling | Implemented | Essential |

### API Engineering and Architecture

| Concept | Status | Priority |
|---|---|---|
| Multi-source API integration | Implemented | Advanced |
| Adapter pattern | Implemented | Essential |
| Response normalization | Implemented | Essential |
| Request validation | Implemented | Essential |
| Response validation | Implemented | Essential |
| Structured API errors | Implemented | Essential |
| HTTP status translation | Implemented | Essential |
| Rate-limit detection | Implemented | Essential |
| Retry-After propagation | Implemented | Supporting |
| Request timeouts | Implemented | Essential |
| AbortController | Implemented | Essential |
| AbortSignal propagation | Implemented | Essential |
| Combined abort signals | Implemented | Advanced |
| Fault isolation | Implemented | Essential |
| API boundaries | Implemented | Essential |
| Separation of concerns | Implemented | Essential |
| Architectural decision records | Implemented | Essential |

### Testing and Verification

| Concept | Status | Priority |
|---|---|---|
| Arrange-Act-Assert | Implemented | Essential |
| Dependency mocking | Implemented | Essential |
| Spies | Implemented | Essential |
| Test isolation | Implemented | Essential |
| Fixture factories | Implemented | Essential |
| Reusable assertions | Implemented | Essential |
| Parameterized testing | Implemented | Essential |
| Equivalence partitioning | Implemented | Essential |
| Boundary-value analysis | Implemented | Essential |
| Asynchronous testing | Implemented | Essential |
| Cancellation testing | Implemented | Advanced |
| Route Handler testing | Implemented | Essential |
| Component testing | Implemented | Essential |
| Code coverage | Implemented | Essential |
| Regression testing | Implemented | Essential |
| Mutation testing | Studied | Advanced |
| Production build verification | Implemented | Essential |
| Manual regression verification | To verify | Essential |

### Primary Engineering Lessons

- Independent queries can isolate failures between data
  sources.
- Promise.all rejects when an input promise rejects but
  does not automatically cancel sibling operations.
- Query identity and request cancellation solve different
  problems.
- Debounced input and committed search state serve
  different responsibilities.
- URL state supports navigation and shareability.
- Different query data structures require appropriate
  query key separation.
- Composite identity prevents collisions across result types.
- Retry policies should distinguish transient failures
  from permanent failures.
- Runtime validation protects application boundaries.
- Cancellation must be propagated through participating
  asynchronous operations.
- High code coverage does not guarantee behavioral correctness.
- Mocked dependencies do not verify the behavior of their
  real implementations.

### Source Reference Areas

- app/discover/
- app/api/discover/
- features/discover/

### Architecture Decision Records

- ../adr/0001-discover-url-state.md
- ../adr/0002-independent-discover-queries.md
- ../adr/0003-discover-api-boundary.md

### Feature Documentation

- ../features/discover.md

Exact source-code, test, and documentation references:
Pending final verification.

---

## 9. Shared Application Patterns

| Concept | Status | Priority |
|---|---|---|
| Feature-based architecture | Implemented | Essential |
| Shared UI components | Implemented | Essential |
| Reusable page headers | Implemented | Supporting |
| Sidebar navigation | Implemented | Supporting |
| Shared application layouts | Implemented | Essential |
| Responsive design | Implemented | Essential |
| Loading indicators | Implemented | Essential |
| Empty states | Implemented | Essential |
| Error states | Implemented | Essential |
| Accessibility considerations | Implemented | Essential |
| Query provider configuration | Implemented | Essential |
| Shared API contracts | Implemented | Essential |
| Environment configuration | Implemented | Essential |
| TypeScript configuration | Implemented | Supporting |
| ESLint configuration | Implemented | Essential |
| Vitest configuration | Implemented | Essential |
| Path aliases | Implemented | Supporting |
| Production build verification | Implemented | Essential |
| Feature documentation | Implemented | Essential |
| Architecture decision records | Implemented | Essential |

---

## 10. JavaScript Inventory

### Planned Handbook Articles

| Concept | Article | Priority |
|---|---|---|
| Closures and lexical scope | [View article](javascript/closures-and-lexical-scope.md) | Essential | Draft |
| Promises | [View article](javascript/promises.md) | Essential | Draft |
| Async/await | [View article](javascript/async-await.md) | Essential | Draft |
| Event Loop | [View article](javascript/event-loop.md) | Essential | Draft |
| Asynchronous Concurrency | [View article](javascript/asynchronous-concurrency.md) | Essential | Draft |
| Map and Set | [View article](javascript/map-and-set.md) | Essential | Draft |
| Array transformations | [View article](javascript/array-transformations.md) | Essential | Draft |
| Immutability | [View article](javascript/immutability.md) | Essential | Draft |
| Pure functions | [View article](javascript/pure-functions.md) | Essential | Draft |
| Debouncing | [View article](javascript/debouncing.md) | Essential | Draft |
| Error handling | [View article](javascript/error-handling.md) | Essential | Draft |

### Supporting Concepts

- Scope and variable lifetime.
- Function declarations and expressions.
- Arrow functions.
- Callback functions.
- Higher-order functions.
- Destructuring.
- Spread syntax.
- Optional chaining.
- Nullish coalescing.
- Short-circuit evaluation.
- Object and array references.
- Reference equality.
- Microtasks and asynchronous execution.
- Error propagation.
- Custom error classes.
- AbortController and AbortSignal.
- JSON serialization.

Supporting concepts will be incorporated into the
appropriate primary articles.

---

## 11. TypeScript Inventory

| Concept | Article | Priority |
|---|---|---|
| Generics | [View article](typescript/generics.md) | Essential | Draft |
| Discriminated Unions | [View article](typescript/discriminated-unions.md) | Essential | Draft |
| Type narrowing | [View article](typescript/type-narrowing.md) | Essential | Draft |
| Utility Types | [View article](typescript/utility-types.md) | Essential | Draft |
| Type Assertions | [View article](typescript/type-assertions.md) | Essential | Draft |
| Unknown and Never | [View article](typescript/unknown-and-never.md) | Essential | Draft |
| Exhaustive Checking | [View article](typescript/exhaustive-checking.md) | Essential | Draft |
| Compile-Time vs Runtime | [View article](typescript/compile-time-vs-runtime.md) | Essential | Draft |

### Supporting Concepts

- Type aliases and interfaces.
- Structural typing.
- Union and intersection types.
- Optional properties.
- Readonly properties.
- Generic constraints.
- Partial.
- Pick.
- Omit.
- Record.
- Exclude.
- ReturnType.
- Awaited.
- The satisfies operator.
- Type inference.
- Type guards.
- Zod schema inference.
- Type erasure.

---

## 12. React Inventory

| Concept | Article | Priority |
|---|---|---|
| Controlled Components | [View article](react/controlled-components.md) | Essential | Draft |
| Derived State | [View article](react/derived-state.md) | Essential | Draft |
| Effect Cleanup | [View article](react/effect-cleanup.md) | Essential | Draft |
| Stale Closures | [View article](react/stale-closures.md) | Essential | Draft |
| Custom Hooks | [View article](react/custom-hooks.md) | Essential | Draft |
| Memoization | [View article](react/memoization.md) | Essential | Draft |
| Component Composition | [View article](react/component-composition.md) | Essential | Draft |

### Supporting Concepts

- Component rendering.
- Props and state.
- State snapshots.
- State ownership.
- Event handling.
- Conditional rendering.
- List rendering and keys.
- Component identity.
- Effect dependencies.
- useState.
- useEffect.
- useRef.
- useMemo.
- useCallback.
- React.memo.
- Children and renderable props.
- Loading, empty, and error states.
- Avoiding unnecessary state synchronization.
- Accessibility and keyboard interaction.

---

## 13. Next.js Inventory

| Concept | Article | Priority |
|---|---|---|
| Server and client boundaries | nextjs/server-client-boundaries.md | Essential |
| Route Handlers | nextjs/route-handlers.md | Essential |
| Server-only modules | nextjs/server-only-modules.md | Essential |
| Suspense and search parameters | nextjs/suspense-and-search-params.md | Essential |
| Static versus dynamic rendering | nextjs/static-vs-dynamic-rendering.md | Essential |
| URL-driven state | nextjs/url-driven-state.md | Essential |

### Supporting Concepts

- App Router.
- File-based routing.
- Page and layout conventions.
- Dynamic route segments.
- Server Components.
- Client Components.
- Client module boundaries.
- Server-side data access.
- Server Functions and Server Actions.
- Route Handler request and response objects.
- Search parameters.
- Navigation.
- Browser history.
- Environment variables.
- Server-side credentials.
- Hydration fundamentals.
- Development versus production behavior.
- Production builds.

---

## 14. TanStack Query Inventory

| Concept | Article | Priority |
|---|---|---|
| Query keys | tanstack-query/query-keys.md | Essential |
| Caching and freshness | tanstack-query/caching-and-freshness.md | Essential |
| Initial data | tanstack-query/initial-data.md | Essential |
| Prefetching | tanstack-query/prefetching.md | Essential |
| Traditional pagination | tanstack-query/traditional-pagination.md | Essential |
| Infinite queries | tanstack-query/infinite-queries.md | Essential |
| Request cancellation | tanstack-query/request-cancellation.md | Essential |
| Retry strategies | tanstack-query/retry-strategies.md | Essential |
| Independent queries | tanstack-query/independent-queries.md | Essential |

### Supporting Concepts

- QueryClient.
- QueryClientProvider.
- useQuery.
- useInfiniteQuery.
- queryKey.
- queryFn.
- enabled.
- staleTime.
- gcTime.
- initialData.
- initialDataUpdatedAt.
- placeholderData.
- dataUpdatedAt.
- getQueryData.
- getQueryState.
- prefetchQuery.
- initialPageParam.
- getNextPageParam.
- fetchNextPage.
- hasNextPage.
- data.pages.
- data.pageParams.
- status.
- fetchStatus.
- isPending.
- isLoading.
- isFetching.
- isRefetching.
- isFetchingNextPage.
- isPaused.
- isLoadingError.
- isRefetchError.
- Query invalidation.
- Background refetching.
- In-flight request deduplication.
- Query observer lifecycle.
- Retry and retryDelay.
- AbortSignal integration.

Not every supporting concept has a confirmed implementation.
Individual articles will distinguish implemented behavior
from supporting theory.

---

## 15. Tailwind CSS Inventory

| Concept | Article | Priority |
|---|---|---|
| Flexbox layouts | tailwindcss/flexbox-layouts.md | Essential |
| Grid layouts | tailwindcss/grid-layouts.md | Essential |
| Responsive design | tailwindcss/responsive-design.md | Essential |
| Containers | tailwindcss/containers.md | Essential |
| Overflow management | tailwindcss/overflow-management.md | Essential |
| Sizing and spacing | tailwindcss/sizing-and-spacing.md | Essential |

### Supporting Concepts

- Utility-first styling.
- Responsive breakpoints.
- Flex direction.
- Flex grow and shrink.
- flex-1.
- Item alignment.
- Content justification.
- Element ordering.
- Grid columns and rows.
- Grid spans.
- Gap utilities.
- Padding and margin.
- Width and height.
- Minimum and maximum dimensions.
- min-w-0.
- min-h-0.
- minmax(0, 1fr).
- Overflow behavior.
- Text truncation.
- Container sizing.
- Hover and focus variants.
- Disabled states.
- Reusable component styling.

---

## 16. API Engineering Inventory

| Concept | Article | Priority |
|---|---|---|
| HTTP semantics | api-engineering/http-semantics.md | Essential |
| API authentication | api-engineering/api-authentication.md | Essential |
| API boundaries | api-engineering/api-boundaries.md | Essential |
| Runtime validation | api-engineering/runtime-validation.md | Essential |
| Response normalization | api-engineering/response-normalization.md | Essential |
| Request timeouts | api-engineering/request-timeouts.md | Essential |
| Structured API errors | api-engineering/structured-api-errors.md | Essential |
| Rate limiting | api-engineering/rate-limiting.md | Essential |

### Supporting Concepts

- REST API integration.
- HTTP methods.
- HTTP status codes.
- Request headers.
- Response headers.
- Query parameters.
- URLSearchParams.
- Bearer authentication.
- API keys.
- External API contracts.
- Request validation.
- Response validation.
- Zod parse and safeParse.
- Validation error reporting.
- Data transformation.
- Offset pagination.
- Page-based pagination.
- Cursor pagination.
- Limit + 1 lookahead.
- Network errors.
- HTTP errors.
- Invalid response errors.
- Timeout errors.
- Cancellation errors.
- Retry-After headers.
- Upstream error translation.
- Credential protection.

Pagination concepts will also be covered by the relevant
TanStack Query articles.

---

## 17. Software Architecture Inventory

| Concept | Article | Priority |
|---|---|---|
| Separation of concerns | architecture/separation-of-concerns.md | Essential |
| Single responsibility | architecture/single-responsibility.md | Essential |
| Adapter pattern | architecture/adapter-pattern.md | Essential |
| Abstraction | architecture/abstraction.md | Essential |
| Fault isolation | architecture/fault-isolation.md | Essential |
| Feature-based architecture | architecture/feature-based-architecture.md | Essential |
| Architectural decisions | architecture/architectural-decisions.md | Essential |
| DRY principle | architecture/dry-principle.md | Essential |

### Supporting Concepts

- Dependency direction.
- Module boundaries.
- Loose coupling.
- High cohesion.
- Encapsulation.
- Data access boundaries.
- Presentation responsibilities.
- Business logic responsibilities.
- Validation boundaries.
- Shared contracts.
- Composite identity.
- Backend-for-frontend architecture.
- Independent failure handling.
- Architectural trade-offs.
- Avoiding premature abstraction.
- Architecture decision records.

---

## 18. State Management Inventory

| Concept | Article | Status |
|---|---|---|
| State ownership | state-management/state-ownership.md | Implemented |
| Local versus shared state | state-management/local-vs-shared-state.md | Studied |
| Client versus server state | state-management/client-vs-server-state.md | Implemented |
| Derived state | react/derived-state.md | Implemented |
| State persistence | state-management/state-persistence.md | Planned |
| Store rehydration | state-management/store-rehydration.md | Planned |
| State selectors | state-management/state-selectors.md | Planned |
| Data versioning and migration | state-management/data-versioning-and-migration.md | Planned |

### Supporting Concepts

- Local component state.
- Shared application state.
- Server state.
- URL state.
- Draft input state.
- Committed search state.
- Derived values.
- Single source of truth.
- State synchronization.
- State transitions.
- Immutable updates.
- Persistent application state.
- Hydration and rehydration.

Persistence-related articles will be expanded following
the Bookmarks feature.

---

## 19. Automated Testing Inventory

| Concept | Article | Priority |
|---|---|---|
| Testing fundamentals | testing/testing-fundamentals.md | Essential |
| Arrange-Act-Assert | testing/arrange-act-assert.md | Essential |
| Mocking | testing/mocking.md | Essential |
| Spies | testing/spies.md | Essential |
| Test isolation | testing/test-isolation.md | Essential |
| Fixture factories | testing/fixture-factories.md | Essential |
| Reusable assertions | testing/reusable-assertions.md | Essential |
| DRY versus DAMP | testing/dry-vs-damp.md | Supporting |
| Parameterized testing | testing/parameterized-testing.md | Essential |
| Equivalence partitioning | testing/equivalence-partitioning.md | Essential |
| Boundary-value analysis | testing/boundary-value-analysis.md | Essential |
| Asynchronous testing | testing/asynchronous-testing.md | Essential |
| Route Handler testing | testing/route-handler-testing.md | Essential |
| Component testing | testing/component-testing.md | Essential |
| Code coverage | testing/code-coverage.md | Essential |
| Regression testing | testing/regression-testing.md | Essential |
| Mutation testing | testing/mutation-testing.md | Advanced |

### Supporting Concepts

- Unit testing.
- Integration testing.
- Component behavior testing.
- Vitest.
- React Testing Library.
- Test environments.
- Test setup files.
- vi.mock.
- vi.fn.
- vi.spyOn.
- vi.mocked.
- Mock reset and restoration.
- beforeEach.
- it.each.
- Test fixtures.
- Factory functions.
- Typed mock objects.
- Asynchronous assertions.
- Promise resolution and rejection.
- Cancellation tests.
- HTTP request and response assertions.
- Success scenarios.
- Failure scenarios.
- Boundary conditions.
- Test independence.
- Statement coverage.
- Branch coverage.
- Function coverage.
- Line coverage.
- Coverage limitations.
- Regression protection.

Mutation testing is currently classified as studied
rather than an implemented SignalBoard testing workflow.

---

## 20. Debugging Inventory

### Debugging Techniques

| Concept | Article |
|---|---|
| Systematic debugging | debugging/debugging-workflow.md |
| Browser developer tools | debugging/browser-devtools.md |
| Network inspection | debugging/network-inspection.md |
| IDE breakpoints | debugging/ide-breakpoints.md |
| Asynchronous debugging | debugging/asynchronous-debugging.md |
| Query debugging | debugging/react-query-debugging.md |
| Next.js rendering debugging | debugging/nextjs-rendering-debugging.md |
| Root-cause analysis | debugging/root-cause-analysis.md |

### Debugging Case Studies

| Case ID | Article | Engineering lesson |
|---|---|---|
| DBG-001 | debugging/github-pagination-issue.md | Respect upstream pagination contracts |
| DBG-002 | debugging/repeated-prefetch-calls.md | Distinguish function invocation from network activity |
| DBG-003 | debugging/invalid-api-response-fields.md | Validate external data at runtime |
| DBG-004 | debugging/server-only-import-errors.md | Respect server and client module boundaries |
| DBG-005 | debugging/upstream-authentication-failure.md | Investigate authentication and external dependencies |
| DBG-006 | debugging/malformed-request-url.md | Distinguish function references from invocations |
| DBG-007 | debugging/missing-suspense-boundary.md | Verify production rendering requirements |
| DBG-008 | debugging/coverage-with-mocked-dependencies.md | Distinguish coverage from behavioral correctness |

Historical investigation details must be verified where
possible.

Do not fabricate error messages, reproduction steps,
test results, or historical source-code excerpts.

---

## 21. Git Inventory

| Concept | Article |
|---|---|
| Git fundamentals | git/git-fundamentals.md |
| Working tree and staging | git/working-tree-and-staging.md |
| Atomic commits | git/atomic-commits.md |
| Conventional commits | git/conventional-commits.md |
| Branching strategies | git/branching-strategies.md |
| Diff and code review | git/diff-and-code-review.md |
| Remote repositories | git/remote-repositories.md |
| Experimentation workflow | git/experimentation-workflow.md |

### Supporting Concepts

- Repository initialization.
- Tracked and untracked files.
- Working tree.
- Staging area.
- Commit history.
- Git status.
- Git diff.
- Staged changes.
- Commit messages.
- Feature branches.
- Experiment branches.
- Remote repositories.
- Push and pull.
- Gitignore.
- Credential protection.
- Logical commit boundaries.
- Documentation commits.

---

## 22. Professional Engineering Workflow

| Concept | Article |
|---|---|
| Requirements analysis | engineering-workflow/requirements-analysis.md |
| User stories and acceptance criteria | engineering-workflow/user-stories-and-acceptance-criteria.md |
| Architecture planning | engineering-workflow/architecture-planning.md |
| Task decomposition | engineering-workflow/task-decomposition.md |
| Implementation workflow | engineering-workflow/implementation-workflow.md |
| Code review | engineering-workflow/code-review.md |
| Production readiness | engineering-workflow/production-readiness.md |
| Technical documentation | engineering-workflow/technical-documentation.md |
| AI-assisted development | engineering-workflow/ai-assisted-development.md |
| Professional task playbook | engineering-workflow/professional-task-playbook.md |

### Engineering Workflow

```mermaid
flowchart TD
    A[Understand requirements] --> B[Define acceptance criteria]
    B --> C[Investigate existing architecture]
    C --> D[Evaluate implementation alternatives]
    D --> E[Decompose the task]
    E --> F[Implement the solution]
    F --> G[Test and debug]
    G --> H[Review the implementation]
    H --> I[Verify production readiness]
    I --> J[Document engineering decisions]
    J --> K[Commit and publish]
```

---

## 23. Knowledge Retention Inventory

| Subject | Article |
|---|---|
| Active recall | exercises/active-recall.md |
| Spaced repetition | exercises/spaced-repetition.md |
| JavaScript exercises | exercises/javascript-exercises.md |
| TypeScript exercises | exercises/typescript-exercises.md |
| React exercises | exercises/react-exercises.md |
| Next.js exercises | exercises/nextjs-exercises.md |
| TanStack Query exercises | exercises/tanstack-query-exercises.md |
| Tailwind CSS exercises | exercises/tailwindcss-exercises.md |
| API engineering exercises | exercises/api-engineering-exercises.md |
| Architecture exercises | exercises/architecture-exercises.md |
| Testing exercises | exercises/testing-exercises.md |
| Integrated engineering challenges | exercises/integrated-engineering-challenges.md |

Exercises are intended for independent practice and
future revision.

They are not prerequisites for consulting or developing
the engineering reference articles.

---

## 24. Future Engineering Knowledge

### Bookmarks Feature

The Bookmarks feature is expected to introduce or expand
the following engineering concepts:

- Shared application state.
- External state stores.
- State ownership.
- State selectors.
- Persistent application state.
- Browser storage.
- Serialization and deserialization.
- Hydration and rehydration.
- Hydration mismatch prevention.
- Immutable state transitions.
- Idempotent operations.
- Composite bookmark identity.
- Duplicate prevention.
- Storage validation.
- Data versioning.
- Data migration.
- Cross-tab synchronization.
- Persistent state error handling.

The final implementation strategy will be determined
during Bookmarks architecture planning.

### Dashboard Feature

The Dashboard feature is expected to expand:

- Cross-feature composition.
- Aggregated application information.
- Independent data dependencies.
- Dashboard layout architecture.
- Derived metrics.
- Progressive loading.
- Responsive visualization.
- Integrated application state.
- Performance considerations.

These concepts remain planned until their implementations
have been completed and verified.

---

## 25. Documentation Strategy

### Canonical Article Principle

Each engineering concept should have one primary
handbook article.

Multiple features may reference the same concept without
duplicating its complete technical explanation.

```mermaid
flowchart LR
    A[Technology] --> D[Infinite Queries Article]
    B[Discover] --> D
    C[Future Features] --> D
    D --> E[Implementation Examples]
    D --> F[Testing Strategies]
    D --> G[Professional Applications]
```

### Documentation Depth

| Level | Description |
|---|---|
| Focused | Concise explanation of a narrowly scoped concept |
| Standard | Definition, implementation, trade-offs, and practical examples |
| Comprehensive | Detailed underlying concepts, architecture, debugging, testing, and professional applications |

Documentation depth should reflect the complexity and
professional relevance of the concept.

### Article Development Workflow

1. Select the engineering concept.
2. Consult the engineering pattern template.
3. Explain the underlying technical principles.
4. Provide practical implementation examples.
5. Associate relevant SignalBoard implementations.
6. Explain alternatives and trade-offs.
7. Document common mistakes.
8. Include appropriate testing strategies.
9. Identify professional applications.
10. Include interview and revision material.
11. Verify source-code references.
12. Update handbook navigation.
13. Update documentation status.
14. Update roadmap progress.

---

## 26. Source-Code Verification

### Initial Source Reference Areas

| Feature | Source areas | Verification status |
|---|---|---|
| Technology | app/technology/, app/api/stories/, features/stories/ | Pending |
| Developers | app/developers/, app/api/developers/, features/developers/ | Pending |
| Locations | app/locations/, app/api/locations/, features/locations/ | Pending |
| Analytics | app/analytics/, features/analytics/ | Pending |
| Discover | app/discover/, app/api/discover/, features/discover/ | Pending |
| Shared components | Shared component directories | Pending |
| Automated testing | Feature and Route Handler test files | Pending |

The inventory is initially based on the engineering
knowledge and implementation history acquired throughout
SignalBoard development.

Exact source references must be verified before they are
presented as confirmed implementation excerpts.

### Verification Requirements

- Confirm that the referenced file exists.
- Confirm that the referenced function or component exists.
- Confirm that the implementation demonstrates the concept.
- Confirm that associated tests verify the stated behavior.
- Distinguish actual project code from illustrative examples.
- Verify applicable framework and library versions.
- Identify historical information that cannot be recovered.

Source verification will occur progressively during article
development and comprehensively during K.17.

---

## 27. Inventory Maintenance

The inventory should be updated when:

- A new feature introduces an engineering concept.
- An existing implementation changes significantly.
- A new architectural decision is established.
- A debugging investigation produces a transferable lesson.
- A testing strategy is introduced.
- A handbook article is completed.
- A source-code reference is verified.
- An existing article requires revision.

### Inventory Review Checklist

- [x] Technology concepts identified.
- [x] Developers concepts identified.
- [x] Locations concepts identified.
- [x] Analytics concepts identified.
- [x] Discover concepts identified.
- [x] Shared application patterns identified.
- [x] Testing concepts identified.
- [x] Debugging experiences identified.
- [x] Git and engineering workflows identified.
- [x] Planned handbook articles established.
- [x] Future engineering concepts identified.
- [ ] Exact source-code references verified.
- [ ] Exact test references verified.
- [ ] Individual article documentation statuses reconciled.
- [ ] Final inventory verification completed.

The remaining verification activities will be performed
during technical article development and K.17.

---

[Return to Handbook Home](README.md)

[View Handbook Roadmap](roadmap.md)

[View the Engineering Pattern Index](engineering-pattern-index.md)
