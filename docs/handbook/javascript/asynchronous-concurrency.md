
# Asynchronous Concurrency

> Understanding sequential execution, concurrent
> operations, parallelism, Promise combinators,
> request waterfalls, bounded concurrency,
> cancellation, fault isolation, and resource
> management in modern JavaScript applications.

---

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Asynchronous Programming |
| Difficulty | Intermediate to Advanced |
| Professional Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Applied; additional patterns studied |
| Documentation Status | Draft |
| SignalBoard Features | Technology, Developers, Analytics, Discover |
| Applicable Versions | Modern JavaScript, TypeScript, React, Next.js, TanStack Query v5 |
| Source Verification | Pending |

### Keywords

Concurrency, parallelism, sequential execution,
Promise.all, Promise.allSettled, Promise.race,
Promise.any, AggregateError, request waterfalls,
dependent requests, independent requests,
bounded concurrency, worker pools, batching,
race conditions, cancellation, AbortController,
fault isolation, partial success, rate limiting,
backpressure, resource management.

---

# Part A — Quick Engineering Reference

## 1. Definition

Asynchronous concurrency is the coordination
of multiple asynchronous operations whose
lifetimes overlap.

Instead of waiting for one operation to
complete before initiating another, an
application can initiate multiple independent
operations and coordinate their results.

For example, an application may initiate:

- A request for a user profile.
- A request for user notifications.
- A request for application statistics.

If these operations do not depend on one
another, their waiting periods can overlap.

JavaScript can coordinate concurrent
operations without requiring their
JavaScript callbacks to execute
simultaneously.

### Concurrency Versus Parallelism

Concurrency concerns multiple operations
making progress during overlapping periods.

Parallelism concerns multiple operations
executing simultaneously.

Concurrency does not necessarily require
multiple JavaScript threads.

Parallel CPU execution generally requires
additional execution resources, such as
workers or separate processes.

### Interview Definition

Asynchronous concurrency is the coordination
of multiple asynchronous operations whose
execution lifetimes overlap, allowing an
application to reduce unnecessary waiting
while managing dependencies, failures,
cancellation, and resource consumption.

---

## 2. Problem Statement

Consider a dashboard that requires data
from three independent endpoints.

```typescript
const technology = await getTechnology();

const developers = await getDevelopers();

const locations = await getLocations();
```

Each operation must complete before the
next operation begins.

Assume the following illustrative durations:

| Operation | Duration |
|---|---:|
| Technology | 200 ms |
| Developers | 800 ms |
| Locations | 400 ms |

The approximate sequential duration is:

200 + 800 + 400 = 1400 ms

However, these operations do not depend
on one another.

They could be initiated concurrently:

```typescript
const [technology, developers, locations] =
  await Promise.all([
    getTechnology(),
    getDevelopers(),
    getLocations(),
  ]);
```

Under idealized conditions, the total
waiting time approaches the duration
of the slowest operation:

max(200, 800, 400) = 800 ms

These durations are illustrative.

Actual performance depends on network
conditions, connection limits, server
capacity, scheduling, and processing costs.

### Request Waterfall

A request waterfall occurs when requests
are initiated sequentially, causing later
requests to wait for earlier requests.

Some waterfalls are necessary because
operations have genuine dependencies.

Others are unnecessary and can be
eliminated through concurrency.

The engineering objective is not to make
every operation concurrent.

It is to identify independent operations
and coordinate them appropriately.

---

## 3. When to Use Asynchronous Concurrency

Use concurrency when:

- Multiple API requests are independent.
- A dashboard retrieves several resources.
- A search interface queries multiple sources.
- Independent files must be processed.
- Multiple database queries can overlap.
- Partial results can be displayed independently.
- Sequential waiting creates unnecessary latency.
- Background operations must be coordinated.
- A batch of operations requires controlled execution.

Before introducing concurrency, determine:

1. Whether operations have dependencies.
2. Whether all results are required.
3. Whether partial success is acceptable.
4. Whether failures should cancel other work.
5. Whether concurrency must be limited.
6. Whether result ordering matters.
7. Whether obsolete work can be cancelled.
8. Whether the operations have side effects.

Concurrency is an architectural decision,
not merely a JavaScript syntax choice.

---

## 4. Quick Implementation

### 4.1 Sequential Execution

```typescript
const user = await getUser();

const repositories = await getRepositories();
```

The repository request starts after
the user request completes.

### 4.2 Concurrent Execution

```typescript
const userPromise = getUser();

const repositoriesPromise = getRepositories();

const [user, repositories] = await Promise.all([
  userPromise,
  repositoriesPromise,
]);
```

Both operations are initiated before
awaiting their combined result.

### 4.3 Promise.all

```typescript
const results = await Promise.all([
  getTechnology(),
  getDevelopers(),
  getLocations(),
]);
```

Use when all operations must succeed
for the combined result to be useful.

The returned Promise rejects when an
input Promise rejects.

Other operations are not automatically
cancelled.

### 4.4 Promise.allSettled

```typescript
const results = await Promise.allSettled([
  getTechnology(),
  getDevelopers(),
  getLocations(),
]);
```

Use when every operation's final outcome
must be inspected, including failures.

### 4.5 Promise.race

```typescript
const result = await Promise.race([
  operationA(),
  operationB(),
]);
```

Use when the first settled outcome
determines the combined result.

The first outcome may be fulfillment
or rejection.

### 4.6 Promise.any

```typescript
const result = await Promise.any([
  getFromPrimarySource(),
  getFromSecondarySource(),
]);
```

Use when the first successful result
is sufficient.

If every input rejects, the combined
Promise rejects with AggregateError.

### 4.7 Promise Combinator Comparison

| Method | Fulfillment Condition | Rejection Condition |
|---|---|---|
| Promise.all | Every input fulfills | Any input rejects |
| Promise.allSettled | Every input settles | Not because an input rejects |
| Promise.race | First settlement is fulfillment | First settlement is rejection |
| Promise.any | Any input fulfills | Every input rejects |

This table assumes valid iterable inputs
and ordinary Promise usage.

None of these methods automatically
cancels unfinished operations.

---

## 5. SignalBoard Implementation

The following examples explain how
asynchronous concurrency relates to
SignalBoard's engineering architecture.

They are illustrative reconstructions,
not verified repository excerpts.

### 5.1 Discover — Multi-Source Search

The Discover feature retrieves information
from three external sources:

- Hacker News technology stories.
- GitHub developers.
- Geoapify locations.

These searches are logically independent.

The technology search does not require
the developer search to finish.

The location search does not require
the technology search to finish.

Therefore, the requests can be initiated
concurrently.

### 5.2 Discover — Aggregate API Request

Conceptual implementation:

```typescript
async function searchAll(query: string) {
  const [technology, developers, locations] =
    await Promise.all([
      searchTechnology(query),
      searchDevelopers(query),
      searchLocations(query),
    ]);

  return {
    technology,
    developers,
    locations,
  };
}
```

Responsibilities:

1. Initiate three independent operations.
2. Wait for their combined outcome.
3. Preserve the association between
   each result and its source.
4. Return the aggregated response.

If one operation rejects, Promise.all
rejects.

The other operations may continue.

### 5.3 Discover — Aggregate Failure Scenario

Assume the following outcomes:

| Source | Outcome |
|---|---|
| Technology | Success |
| Developers | Failure |
| Locations | Success |

With Promise.all, the combined Promise
rejects because the developer request
failed.

The successfully retrieved technology
and location results are not returned
through the combined fulfillment value.

This is appropriate when an API contract
requires an all-or-nothing result.

It is less appropriate when independent
interface sections can remain useful
despite another section failing.

### 5.4 Discover — Independent Query Lifecycles

The Discover interface uses independent
TanStack Query lifecycles for its
individual search sections.

A simplified conceptual implementation:

```tsx
function DiscoverResults({
  query,
}: {
  query: string;
}) {
  const technology = useQuery({
    queryKey: ["discover", "technology", query],
    queryFn: ({ signal }) =>
      searchTechnology(query, signal),
    enabled: query.trim().length > 0,
  });

  const developers = useQuery({
    queryKey: ["discover", "developers", query],
    queryFn: ({ signal }) =>
      searchDevelopers(query, signal),
    enabled: query.trim().length > 0,
  });

  const locations = useQuery({
    queryKey: ["discover", "locations", query],
    queryFn: ({ signal }) =>
      searchLocations(query, signal),
    enabled: query.trim().length > 0,
  });

  return (
    <>
      <TechnologySection query={technology} />

      <DeveloperSection query={developers} />

      <LocationSection query={locations} />
    </>
  );
}
```

The actual Discover implementation also
uses infinite queries where appropriate.

The example demonstrates the architectural
principle rather than the exact hooks.

Each query has its own:

- Query identity.
- Cached data.
- Loading state.
- Error state.
- Retry lifecycle.
- Cancellation signal.
- Fetch status.
- Freshness policy.

### 5.5 Discover — Fault Isolation

Fault isolation prevents a failure in
one part of a system from unnecessarily
disabling unrelated parts.

Consider:

```text
Technology: Success
Developers: Error
Locations: Success
```

With independent query lifecycles:

- Technology results can remain visible.
- The developer section can display an error.
- Location results can remain visible.
- The failed developer query can be retried
  independently.

This improves resilience and allows
partial application functionality.

### 5.6 Discover — Progressive Rendering

Assume these illustrative completion times:

```text
Technology completes: 200 ms
Locations completes: 400 ms
Developers completes: 800 ms
```

An aggregate Promise.all operation
cannot fulfill until all three operations
have fulfilled.

Promise.allSettled also waits until
every operation has settled.

Independent queries can make their
individual results available as each
operation completes.

This allows React to render sections
progressively, subject to its rendering
and scheduling behavior.

### 5.7 Discover — Architectural Decision

The following approaches solve
different problems:

| Approach | Primary Benefit |
|---|---|
| Promise.all | Combined all-or-nothing result |
| Promise.allSettled | Combined success and failure report |
| Independent queries | Independent loading, caching, retries, and progressive results |

Independent queries were selected for
the Discover interface because the
sections have independent responsibilities
and failure states.

The aggregate API contract remains
a separate architectural concern.

### 5.8 Discover — Request Cancellation

Conceptual client query:

```typescript
useQuery({
  queryKey: ["discover", category, query],

  queryFn: ({ signal }) =>
    fetchDiscoverResults({
      category,
      query,
      signal,
    }),
});
```

The query function receives an AbortSignal.

The signal must be passed to the
underlying asynchronous operation
for cancellation to affect that operation.

```typescript
async function fetchDiscoverResults({
  category,
  query,
  signal,
}: {
  category: string;
  query: string;
  signal: AbortSignal;
}) {
  const params = new URLSearchParams({
    category,
    q: query,
  });

  const response = await fetch(
    `/api/discover?${params.toString()}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Discover request failed");
  }

  return response.json();
}
```

Cancellation can reduce unnecessary work
when an operation becomes obsolete.

Query identity also ensures that results
belong to the appropriate cache entry.

These mechanisms complement one another.

### 5.9 Developers — Dependent and Independent Requests

Consider a hypothetical GitHub workflow:

```typescript
const developer = await getDeveloper(username);

const repositories = await getRepositories(
  developer.login
);
```

This is a genuine dependency if the
canonical login must first be obtained
from the developer response.

However, if the username is already
sufficient for both operations:

```typescript
const [developer, repositories] =
  await Promise.all([
    getDeveloper(username),
    getRepositories(username),
  ]);
```

The operations may be independent.

The decision depends on API contracts
and application requirements.

Do not introduce concurrency until
the actual dependency has been examined.

### 5.10 Technology — Concurrent Story Retrieval

Hacker News provides identifiers that
can be used to retrieve individual stories.

Conceptual implementation:

```typescript
const storyIds = await getTopStoryIds();

const stories = await Promise.all(
  storyIds.slice(0, 10).map((id) =>
    getStoryById(id)
  )
);
```

Retrieving the identifiers is a prerequisite.

After the identifiers become available,
the individual story requests may be
initiated concurrently.

This creates a dependency followed
by a concurrent group of operations.

If hundreds of identifiers are retrieved,
bounded concurrency may be preferable
to initiating every request immediately.

Bounded concurrency is documented as
an additional engineering pattern,
not a confirmed SignalBoard implementation.

### 5.11 Analytics — Independent Data Sources

An analytics feature may retrieve
several independent datasets.

```typescript
const [stories, repositories, locations] =
  await Promise.all([
    getStoryStatistics(),
    getRepositoryStatistics(),
    getLocationStatistics(),
  ]);

const analytics = calculateAnalytics({
  stories,
  repositories,
  locations,
});
```

The retrieval operations can overlap.

The calculation depends on their results.

Concurrency during retrieval does not
automatically make calculateAnalytics
execute in parallel.

Expensive calculations require separate
performance evaluation.

### 5.12 Source Reference Areas

| Feature | Source Area | Verification |
|---|---|---|
| Technology | features/stories/ | Pending |
| Developers | features/developers/ | Pending |
| Analytics | features/analytics/ | Pending |
| Discover | app/api/discover/route.ts | Pending |
| Discover | app/api/discover/route.test.ts | Pending |
| Discover | features/discover/hooks/use-discover-infinite.ts | Pending |
| Discover | features/discover/utils/fetch-upstream.ts | Pending |
| Discover | features/discover/utils/discover-retry.ts | Pending |
| Architecture | docs/adr/0002-independent-discover-queries.md | Pending |
| Architecture | docs/adr/0003-discover-api-boundary.md | Pending |

Exact implementations and test references
must be verified during the final
handbook review.

---

## 6. Common Mistakes

### Mistake 1 — Awaiting Operations Before Promise.all

Incorrect for independent concurrent work:

```typescript
const results = await Promise.all([
  await getTechnology(),
  await getDevelopers(),
  await getLocations(),
]);
```

Each await delays evaluation of the
following array element.

The requests are initiated sequentially.

Correct:

```typescript
const results = await Promise.all([
  getTechnology(),
  getDevelopers(),
  getLocations(),
]);
```

### Mistake 2 — Assuming Promise.all Starts Operations

```typescript
const operations = [
  getTechnology(),
  getDevelopers(),
  getLocations(),
];

const results = await Promise.all(operations);
```

The function calls initiate the operations
before Promise.all receives their Promises.

Promise.all coordinates their outcomes.

It is not itself a task scheduler.

### Mistake 3 — Passing Functions Instead of Promises

Incorrect:

```typescript
const results = await Promise.all([
  getTechnology,
  getDevelopers,
]);
```

The functions are treated as ordinary
values.

They are not invoked automatically.

Correct:

```typescript
const results = await Promise.all([
  getTechnology(),
  getDevelopers(),
]);
```

### Mistake 4 — Assuming Promise.all Cancels Remaining Work

```typescript
await Promise.all([
  requestA(),
  requestB(),
  requestC(),
]);
```

If requestB rejects, the combined
Promise rejects.

RequestA and requestC are not
automatically cancelled.

Cancellation requires a separate
cooperative mechanism.

### Mistake 5 — Assuming Completion Order Determines Result Order

```typescript
const results = await Promise.all([
  slowOperation(),
  fastOperation(),
]);
```

Even if fastOperation completes first,
its result remains at index 1.

Promise.all preserves input order.

Promise.allSettled also preserves
input order.

### Mistake 6 — Using Async Callbacks With forEach

Incorrect when completion must be awaited:

```typescript
await ids.forEach(async (id) => {
  await getStoryById(id);
});
```

forEach does not collect or await
the Promises returned by its callbacks.

It returns undefined.

Correct for sequential execution:

```typescript
for (const id of ids) {
  await getStoryById(id);
}
```

Correct for concurrent execution:

```typescript
await Promise.all(
  ids.map((id) => getStoryById(id))
);
```

Use bounded concurrency for sufficiently
large workloads.

### Mistake 7 — Unbounded Concurrency

```typescript
await Promise.all(
  ids.map((id) => fetchRecord(id))
);
```

If ids contains 100,000 entries, this
can initiate an excessive number
of operations.

Potential consequences include:

- Rate-limit violations.
- Memory pressure.
- Connection saturation.
- Server overload.
- Excessive retry activity.
- Reduced reliability.

Use a concurrency limit or a
server-side bulk endpoint.

### Mistake 8 — Assuming Promise.race Cancels Losing Operations

```typescript
await Promise.race([
  fetch("/api/data"),
  timeoutPromise(5000),
]);
```

If the timeout wins, the fetch operation
may continue running.

Promise.race only determines the
combined Promise's outcome.

Use AbortController when the underlying
operation supports cancellation.

### Mistake 9 — Ignoring Rejected allSettled Results

```typescript
const results = await Promise.allSettled(
  operations
);
```

The combined Promise fulfills even
when some input operations reject.

The application must inspect each
result's status.

```typescript
for (const result of results) {
  if (result.status === "fulfilled") {
    console.log(result.value);
  } else {
    console.error(result.reason);
  }
}
```

### Mistake 10 — Assuming Concurrency Prevents Race Conditions

Concurrency allows operations to overlap.

It does not guarantee that they
complete in the desired logical order.

Applications must protect state from
obsolete or conflicting results.

### Mistake 11 — Confusing Concurrency With Parallel CPU Execution

```typescript
await Promise.all([
  calculateLargeDatasetA(),
  calculateLargeDatasetB(),
]);
```

If both functions perform expensive
synchronous JavaScript calculations,
Promise.all does not move those
calculations to separate threads.

### Mistake 12 — Treating Fail-Fast as Atomicity

Promise.all is not a transaction.

If one operation fails after another
operation has modified external state,
the successful modification is not
automatically reversed.

Atomicity requires transactional or
compensating mechanisms.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Sequential Execution

Sequential execution requires one
operation to complete before the
next operation begins.

```typescript
const first = await operationA();

const second = await operationB(first);
```

Sequential execution is appropriate
when the second operation requires
the first operation's result.

### 7.2 Concurrent Execution

```typescript
const firstPromise = operationA();

const secondPromise = operationB();

const [first, second] = await Promise.all([
  firstPromise,
  secondPromise,
]);
```

The operation lifetimes overlap.

Their JavaScript continuations still
follow the runtime's scheduling rules.

### 7.3 Parallel Execution

Parallel execution involves work
executing simultaneously.

Examples include:

- Separate Web Workers.
- Node.js worker threads.
- Multiple server processes.
- Database execution workers.
- Distributed computing services.

Promise combinators do not create
these execution resources.

### 7.4 I/O-Bound Operations

I/O-bound operations spend substantial
time waiting for external resources.

Examples:

- HTTP requests.
- Database requests.
- File operations.
- Remote service calls.

Concurrency can reduce accumulated
waiting time by overlapping these
waiting periods.

### 7.5 CPU-Bound Operations

CPU-bound operations spend substantial
time performing calculations.

Examples:

- Large data transformations.
- Image processing.
- Complex statistics.
- Large sorting operations.
- Data compression.
- Predictive model calculations.

CPU-bound work may require efficient
algorithms, workers, database processing,
or dedicated processing services.

### 7.6 Dependency Graphs

A dependency graph represents which
operations require results from
other operations.

Consider:

```text
Get user
    |
    +-- Get repositories
    |
    +-- Get activity
    |
    +-- Get organizations
```

The initial user operation must
complete if its result supplies
the required identifier.

The three subsequent operations
can then execute concurrently.

```typescript
const user = await getUser(username);

const [repositories, activity, organizations] =
  await Promise.all([
    getRepositories(user.id),
    getActivity(user.id),
    getOrganizations(user.id),
  ]);
```

A useful engineering technique is
to identify the earliest point at
which each operation has all the
information required to begin.

### 7.7 Critical Path

The critical path is the longest
dependency chain determining the
earliest possible completion time
of a workflow.

Suppose:

- Authentication takes 100 ms.
- Request A takes 300 ms.
- Request B takes 700 ms.
- Aggregation takes 50 ms.

If A and B depend on authentication
but not on each other, the idealized
critical path is:

100 + max(300, 700) + 50 = 850 ms

A sequential implementation would
take approximately:

100 + 300 + 700 + 50 = 1150 ms

These are simplified calculations,
not measured performance results.

### 7.8 Promise Settlement

A Promise can be:

- Pending.
- Fulfilled.
- Rejected.

A settled Promise is either fulfilled
or rejected.

The distinction is important because:

- Promise.all requires fulfillment.
- Promise.allSettled requires settlement.
- Promise.race observes the first settlement.
- Promise.any observes the first fulfillment.

### 7.9 Fail-Fast Behavior

Promise.all rejects when an input
rejection determines its combined
outcome.

It does not wait for every operation
to settle before rejecting.

Fail-fast behavior can provide an
early failure result.

It does not imply cancellation,
rollback, or transaction semantics.

### 7.10 Fault Isolation

Fault isolation limits the effect
of a failure to the responsible
operation or subsystem.

In frontend applications, independent
query lifecycles can isolate:

- Loading states.
- Error states.
- Retries.
- Cached results.
- User interactions.

### 7.11 Partial Success

Partial success means that successful
operations remain useful even when
other operations fail.

Examples include:

- Multi-source search.
- Dashboard widgets.
- Batch file processing.
- Independent reports.
- Notification delivery.

The application must explicitly
define how partial failures are
represented and handled.

### 7.12 Concurrency Limits

A concurrency limit specifies the
maximum number of operations allowed
to remain active simultaneously.

For example:

```text
Maximum active operations: 3
Total pending operations: 100
```

When an active operation finishes,
another pending operation can begin.

This controls resource consumption
without requiring every operation
to execute sequentially.

### 7.13 Rate Limiting

Rate limiting restricts the number
of operations initiated or accepted
during a particular time period.

Example:

```text
Maximum 60 requests per minute
```

A concurrency limit is not equivalent
to a rate limit.

Five concurrent operations can still
produce hundreds of requests per
minute if each operation completes
quickly.

### 7.14 Backpressure

Backpressure is a mechanism that
prevents a producer from overwhelming
a slower consumer.

For example, a data ingestion system
may produce records faster than a
database can store them.

Backpressure can be implemented by:

- Bounded queues.
- Pausing producers.
- Awaiting consumer capacity.
- Stream-based processing.
- Rejecting or deferring excess work.

A concurrency limit controls active
work but does not automatically
bound the size of a pending queue.

### 7.15 Race Conditions

A race condition occurs when the
correctness of an operation depends
on the relative ordering of
independent or overlapping events.

Asynchronous operations can create
race conditions even when JavaScript
executes callbacks on a single thread.

---

## 8. How Asynchronous Concurrency Works

Consider:

```javascript
function delay(value, duration) {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`${value} completed`);

      resolve(value);
    }, duration);
  });
}

async function execute() {
  console.log("Starting");

  const results = await Promise.all([
    delay("A", 300),
    delay("B", 100),
    delay("C", 200),
  ]);

  console.log(results);
}

execute();

console.log("Caller continues");
```

Under ordinary timer scheduling,
the expected output is:

```text
Starting
Caller continues
B completed
C completed
A completed
["A", "B", "C"]
```

### Step 1 — Invoke the Async Function

execute begins executing synchronously.

### Step 2 — Initiate the Operations

The three delay calls register
independent timers.

Each call returns a Promise.

### Step 3 — Register Promise Coordination

Promise.all observes the input
Promises and creates a combined
Promise.

### Step 4 — Suspend the Function

await suspends the continuation
of execute.

The caller continues executing.

### Step 5 — Individual Operations Complete

The timer callbacks become eligible
and execute according to runtime
scheduling.

Their associated Promises fulfill.

### Step 6 — Combined Promise Fulfills

After every input fulfills,
Promise.all fulfills.

The resulting array preserves
input order.

### Step 7 — Resume the Async Function

The continuation after await
is scheduled through Promise-related
microtask processing.

### Important Distinction

The Event Loop determines when
JavaScript callbacks execute.

Promise.all determines when the
combined Promise fulfills or rejects.

Application code determines which
operations are initiated and whether
they are logically independent.

---

## 9. Detailed Implementation Patterns

### 9.1 Sequential Execution

```typescript
async function fetchSequentially(ids: number[]) {
  const results = [];

  for (const id of ids) {
    const result = await fetchRecord(id);

    results.push(result);
  }

  return results;
}
```

Characteristics:

- One active operation at a time.
- Results preserve input order.
- A rejection stops the loop unless handled.
- Resource usage is easier to control.
- Independent waiting periods do not overlap.

Sequential execution is not inherently
bad.

It is appropriate when required by
dependencies, ordering, or external
service constraints.

### 9.2 Concurrent Execution With Promise.all

```typescript
async function fetchConcurrently(ids: number[]) {
  return Promise.all(
    ids.map((id) => fetchRecord(id))
  );
}
```

map invokes the callback for each
array element and collects the
returned Promises.

Promise.all coordinates their outcomes.

This is suitable for reasonably
sized groups of independent operations.

### 9.3 Starting Operations Early

```typescript
async function getDashboard() {
  const userPromise = getUser();

  const statisticsPromise = getStatistics();

  const settings = await getSettings();

  const [user, statistics] =
    await Promise.all([
      userPromise,
      statisticsPromise,
    ]);

  return {
    user,
    statistics,
    settings,
  };
}
```

Although this starts work early,
it introduces an error-handling concern.

A previously started Promise could
reject before its rejection handler
is attached.

A safer approach for fully independent
operations is to coordinate them
immediately:

```typescript
async function getDashboard() {
  const [user, statistics, settings] =
    await Promise.all([
      getUser(),
      getStatistics(),
      getSettings(),
    ]);

  return {
    user,
    statistics,
    settings,
  };
}
```

When starting work early, ensure that
rejection handling is also established
promptly.

### 9.4 Combining Dependencies and Concurrency

```typescript
async function getDeveloperDashboard(
  username: string
) {
  const developer = await getDeveloper(username);

  const [repositories, activity, organizations] =
    await Promise.all([
      getRepositories(developer.id),
      getActivity(developer.id),
      getOrganizations(developer.id),
    ]);

  return {
    developer,
    repositories,
    activity,
    organizations,
  };
}
```

The developer request is sequential
because its result supplies an
identifier.

The remaining operations form an
independent concurrent group.

### 9.5 Promise.allSettled

```typescript
const results = await Promise.allSettled([
  getTechnology(),
  getDevelopers(),
  getLocations(),
]);
```

Each result is represented as one
of two possible object shapes.

Fulfilled:

```typescript
{
  status: "fulfilled",
  value: data
}
```

Rejected:

```typescript
{
  status: "rejected",
  reason: error
}
```

The status property is a discriminant.

TypeScript uses it to narrow the
result type.

```typescript
for (const result of results) {
  if (result.status === "fulfilled") {
    console.log(result.value);
  } else {
    console.error(result.reason);
  }
}
```

This is a practical example of
discriminated unions and type narrowing.

### 9.6 Named Partial Results

Array indexes can make aggregated
results harder to interpret.

A named representation is often
more expressive.

```typescript
async function searchAllSettled(
  query: string
) {
  const [technology, developers, locations] =
    await Promise.allSettled([
      searchTechnology(query),
      searchDevelopers(query),
      searchLocations(query),
    ]);

  return {
    technology,
    developers,
    locations,
  };
}
```

Usage:

```typescript
const results = await searchAllSettled(
  "react"
);

if (results.technology.status === "fulfilled") {
  console.log(results.technology.value);
}

if (results.developers.status === "rejected") {
  console.error(results.developers.reason);
}
```

The result preserves source identity.

For a public API response, raw errors
should be converted into safe,
serializable application error objects.

### 9.7 Normalizing Partial Success

```typescript
type OperationResult<T> =
  | {
      status: "success";
      data: T;
    }
  | {
      status: "error";
      error: {
        code: string;
        message: string;
      };
    };

function normalizeResult<T>(
  result: PromiseSettledResult<T>
): OperationResult<T> {
  if (result.status === "fulfilled") {
    return {
      status: "success",
      data: result.value,
    };
  }

  return {
    status: "error",
    error: {
      code: "OPERATION_FAILED",
      message: "Unable to complete operation",
    },
  };
}
```

The normalized result provides a
consistent application-level contract.

It avoids exposing arbitrary upstream
errors, stack traces, or sensitive
internal details.

Production systems may also record
the original error through controlled
server-side logging.

### 9.8 Promise.race

```typescript
const result = await Promise.race([
  new Promise<string>((resolve) => {
    setTimeout(() => resolve("A"), 300);
  }),

  new Promise<string>((resolve) => {
    setTimeout(() => resolve("B"), 100);
  }),
]);
```

Under ordinary timer scheduling,
the expected result is:

```text
B
```

If the first settled Promise rejects,
Promise.race rejects instead.

The losing operations continue unless
separately cancelled.

### 9.9 Promise.any

```typescript
const result = await Promise.any([
  Promise.reject(new Error("Source A failed")),
  Promise.resolve("Source B succeeded"),
]);
```

Result:

```text
Source B succeeded
```

Promise.any ignores individual
rejections while waiting for a
successful result.

If every operation rejects:

```typescript
try {
  await Promise.any([
    Promise.reject(new Error("A failed")),
    Promise.reject(new Error("B failed")),
  ]);
} catch (error) {
  if (error instanceof AggregateError) {
    console.log(error.errors);
  }
}
```

AggregateError contains the individual
rejection reasons in input order.

### 9.10 Timeout Using Promise.race

A basic timeout wrapper:

```typescript
async function withTimeout<T>(
  operation: Promise<T>,
  duration: number
): Promise<T> {
  let timeoutId:
    | ReturnType<typeof setTimeout>
    | undefined;

  const timeout = new Promise<never>(
    (_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error("Operation timed out"));
      }, duration);
    }
  );

  try {
    return await Promise.race([
      operation,
      timeout,
    ]);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}
```

Usage:

```typescript
const result = await withTimeout(
  getData(),
  5000
);
```

This limits how long the caller waits.

It does not cancel the underlying
operation.

The timer is cleared when the
combined operation settles.

### 9.11 Timeout With Actual Request Cancellation

```typescript
async function fetchWithTimeout(
  url: string,
  duration = 5000
) {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, duration);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Request failed: ${response.status}`
      );
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}
```

This implementation communicates
cancellation to fetch.

The timeout remains active during
response body consumption.

The explicit await before returning
response.json ensures the finally
block does not clear the timeout
before body consumption settles.

This is a practical application of
async/await and try/finally semantics.

### 9.12 Combining Cancellation Signals

Modern environments may support:

```typescript
const timeoutSignal =
  AbortSignal.timeout(8000);

const combinedSignal = AbortSignal.any([
  callerSignal,
  timeoutSignal,
]);

const response = await fetch(url, {
  signal: combinedSignal,
});
```

The combined signal aborts when
either input signal aborts.

This supports two separate concerns:

- Cancellation requested by the caller.
- Cancellation caused by a timeout.

Runtime compatibility must be checked.

The 8000 ms duration is a project-level
configuration choice, not a universal
timeout recommendation.

### 9.13 Cancelling Sibling Operations After Failure

```typescript
async function loadRequiredResources() {
  const controller = new AbortController();

  try {
    return await Promise.all([
      getTechnology(controller.signal),
      getDevelopers(controller.signal),
      getLocations(controller.signal),
    ]);
  } catch (error) {
    controller.abort();

    throw error;
  }
}
```

If one operation rejects, the catch
block requests cancellation of the
remaining operations.

Important limitations:

- Each operation must consume the signal.
- Completed work cannot be undone.
- External servers may continue processing.
- Cancellation is cooperative.
- This does not provide transaction semantics.

If cleanup must finish before returning
the failure, the application may need
to wait for the remaining operations
to settle.

### 9.14 First Successful Result With Cancellation

```typescript
async function getFirstAvailable<T>(
  operations: Array<
    (signal: AbortSignal) => Promise<T>
  >
): Promise<T> {
  const controller = new AbortController();

  try {
    const promises = operations.map(
      (operation) =>
        Promise.resolve().then(() =>
          operation(controller.signal)
        )
    );

    return await Promise.any(promises);
  } finally {
    controller.abort();
  }
}
```

The first successful operation
determines the result.

Remaining cooperative operations
receive a cancellation signal.

This pattern assumes each operation
returns a fully materialized result,
not a response stream that must
continue being consumed afterward.

It can be appropriate for equivalent,
read-only redundant sources.

It should not be used casually for
operations with external side effects.

### 9.15 Bounded Concurrency Through Batching

```typescript
async function processInBatches<T, R>(
  items: readonly T[],
  batchSize: number,
  operation: (item: T) => Promise<R>
): Promise<R[]> {
  if (
    !Number.isSafeInteger(batchSize) ||
    batchSize < 1
  ) {
    throw new RangeError("Invalid batch size");
  }

  const results: R[] = [];

  for (
    let index = 0;
    index < items.length;
    index += batchSize
  ) {
    const batch = items.slice(
      index,
      index + batchSize
    );

    const batchResults = await Promise.all(
      batch.map((item) => operation(item))
    );

    results.push(...batchResults);
  }

  return results;
}
```

Usage:

```typescript
const results = await processInBatches(
  storyIds,
  5,
  getStoryById
);
```

At most five operations are initiated
within each batch.

The next batch starts after the
current batch fulfills.

If a batch rejects, later batches
are not initiated.

Already active operations in the
failed batch are not automatically
cancelled.

### 9.16 Batch Processing Limitation

Suppose a batch contains three
operations:

```text
A: 100 ms
B: 100 ms
C: 900 ms
```

A and B finish after approximately
100 ms.

However, the next batch cannot begin
until C completes.

Two available execution slots remain
unused while waiting for C.

A worker pool can improve utilization
by starting another operation whenever
a slot becomes available.

### 9.17 Bounded Concurrency Through a Worker Pool

```typescript
async function mapWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  operation: (
    item: T,
    index: number
  ) => Promise<R>
): Promise<R[]> {
  if (
    !Number.isSafeInteger(concurrency) ||
    concurrency < 1
  ) {
    throw new RangeError(
      "Concurrency must be a positive integer"
    );
  }

  const results = new Array<R>(items.length);

  let nextIndex = 0;

  let failed = false;

  let firstError: unknown;

  async function worker(): Promise<void> {
    while (!failed) {
      const currentIndex = nextIndex++;

      if (currentIndex >= items.length) {
        return;
      }

      try {
        results[currentIndex] = await operation(
          items[currentIndex]!,
          currentIndex
        );
      } catch (error) {
        if (!failed) {
          failed = true;

          firstError = error;
        }

        return;
      }
    }
  }

  const workerCount = Math.min(
    concurrency,
    items.length
  );

  await Promise.all(
    Array.from(
      { length: workerCount },
      () => worker()
    )
  );

  if (failed) {
    throw firstError;
  }

  return results;
}
```

This implementation assumes a dense,
stable input array.

Usage:

```typescript
const stories = await mapWithConcurrency(
  storyIds,
  5,
  (id) => getStoryById(id)
);
```

### 9.18 Understanding the Worker Pool

#### Shared Index

```typescript
let nextIndex = 0;
```

The index represents the next
unclaimed input position.

Every worker closes over the same
binding.

#### Claiming Work

```typescript
const currentIndex = nextIndex++;
```

The index is read and incremented
synchronously before the worker
reaches await.

Within this single JavaScript agent,
another scheduled worker continuation
does not interrupt that synchronous
operation.

#### Executing Work

```typescript
results[currentIndex] = await operation(
  items[currentIndex]!,
  currentIndex
);
```

The worker suspends while waiting.

Other workers can continue processing
their assigned operations.

#### Preserving Result Order

Results are written using their
original input indexes.

Completion order can differ from
input order without changing the
returned result ordering.

#### Reusing Available Capacity

When a worker completes an operation,
it returns to the loop and claims
another item.

It does not wait for every other
worker to complete its current item.

#### Failure Policy

The failed flag prevents workers
from claiming additional items after
a failure has been observed.

Already active operations are allowed
to settle.

The function waits for the worker
loops to finish before throwing the
first observed error.

It does not automatically cancel
active operations.

This is a deliberate drain-on-error
policy rather than immediate rejection.

### 9.19 Worker Pool Versus Web Workers

The term worker pool can describe
different architectures.

The previous implementation uses
asynchronous worker functions within
one JavaScript execution agent.

It limits concurrent I/O operations.

It does not create separate threads.

A Web Worker pool uses actual worker
execution environments and can support
parallel CPU processing.

These two patterns should not be
confused.

### 9.20 Using a Concurrency-Limiting Library

A production application may use a
maintained utility such as p-limit.

```typescript
import pLimit from "p-limit";

const limit = pLimit(5);

const results = await Promise.all(
  storyIds.map((id) =>
    limit(() => getStoryById(id))
  )
);
```

The important distinction is that
limit receives a function.

```typescript
limit(() => getStoryById(id))
```

The operation can therefore be
started when capacity is available.

The library controls active work.

However, mapping an extremely large
array can still create a large number
of queued functions and Promises.

Concurrency limiting is not necessarily
memory-bounded streaming.

Evaluate the library's version,
cancellation behavior, queue semantics,
and runtime compatibility.

### 9.21 Rate Limiting Versus Concurrency Limiting

Consider:

```text
Concurrency limit: 5
Average operation duration: 100 ms
```

Under idealized continuous utilization,
approximately 50 operations could
complete per second.

That may exceed an API's permitted
request rate.

A rate limiter must also control
how frequently operations begin.

Applications may require both:

- A maximum number of active operations.
- A maximum number of starts per time window.

### 9.22 Backpressure With Async Iteration

```typescript
async function consumeRecords<T>(
  source: AsyncIterable<T>,
  process: (record: T) => Promise<void>
) {
  for await (const record of source) {
    await process(record);
  }
}
```

The consumer requests the next
iteration after the current processing
step completes.

This can provide demand-driven
consumption when the producer respects
the async iterator contract.

However, a producer may still buffer
data internally.

Backpressure requires cooperation
between producer and consumer.

### 9.23 Race Condition — Search Results

```typescript
async function handleSearch(query: string) {
  const results = await search(query);

  setResults(results);
}
```

Assume:

```text
Request A: "react"
Request B: "react query"
```

Request A starts first.

Request B starts later but completes
first.

Request A completes afterward and
overwrites the newer results.

The interface displays obsolete data.

### 9.24 Preventing Race Conditions With Request Identity

```typescript
function createSearchHandler<T>(
  search: (query: string) => Promise<T>,
  updateResults: (results: T) => void,
  updateError: (error: unknown) => void
) {
  let latestRequestId = 0;

  return async function execute(query: string) {
    const requestId = ++latestRequestId;

    try {
      const results = await search(query);

      if (requestId === latestRequestId) {
        updateResults(results);
      }
    } catch (error) {
      if (requestId === latestRequestId) {
        updateError(error);
      }
    }
  };
}
```

Each invocation receives a unique
request identifier.

Only the latest request is permitted
to update the corresponding state.

This prevents obsolete results and
errors from overwriting current state.

It does not stop obsolete requests
from consuming resources.

Loading-state updates require the
same ownership protection.

### 9.25 Preventing Race Conditions With Cancellation

```typescript
function createLatestSearch<T>(
  search: (
    query: string,
    signal: AbortSignal
  ) => Promise<T>,
  updateResults: (results: T) => void,
  updateError: (error: unknown) => void
) {
  let activeController:
    | AbortController
    | undefined;

  async function execute(query: string) {
    activeController?.abort();

    const controller = new AbortController();

    activeController = controller;

    try {
      const results = await search(
        query,
        controller.signal
      );

      if (
        activeController === controller &&
        !controller.signal.aborted
      ) {
        updateResults(results);
      }
    } catch (error) {
      if (
        activeController === controller &&
        !controller.signal.aborted
      ) {
        updateError(error);
      }
    } finally {
      if (activeController === controller) {
        activeController = undefined;
      }
    }
  }

  function cancel() {
    const controller = activeController;

    activeController = undefined;

    controller?.abort();
  }

  return {
    execute,
    cancel,
  };
}
```

This combines:

- Closure-based ownership.
- Request identity.
- Cooperative cancellation.
- Error isolation.
- Cleanup.

Even if an underlying operation
ignores cancellation, the identity
check prevents its obsolete result
from updating current state.

### 9.26 React Effect Cleanup

```tsx
useEffect(() => {
  const controller = new AbortController();

  let ignore = false;

  async function execute() {
    try {
      const result = await search(
        query,
        controller.signal
      );

      if (!ignore) {
        setResults(result);
      }
    } catch (error) {
      if (!ignore) {
        setError(error);
      }
    }
  }

  void execute();

  return () => {
    ignore = true;

    controller.abort();
  };
}, [query]);
```

Each effect invocation owns its
own ignore binding and controller.

The cleanup of one invocation does
not modify another invocation's
local ignore binding.

This is an application of lexical
scope and closure isolation.

The ignore flag protects state
correctness.

AbortController communicates
cancellation to the underlying work.

Both mechanisms serve distinct purposes.

### 9.27 TanStack Query — Independent Queries

```tsx
const developer = useQuery({
  queryKey: ["developer", username],

  queryFn: ({ signal }) =>
    getDeveloper(username, signal),
});

const repositories = useQuery({
  queryKey: ["repositories", username],

  queryFn: ({ signal }) =>
    getRepositories(username, signal),
});
```

In an ordinary non-Suspense component,
independent enabled queries can
initiate their fetching lifecycles
without waiting for one another.

Actual requests depend on:

- Cache state.
- Freshness.
- Enabled conditions.
- Existing in-flight queries.
- Network mode.
- Query configuration.

Independent queries provide separate
server-state ownership.

### 9.28 TanStack Query — Dependent Queries

```tsx
const developer = useQuery({
  queryKey: ["developer", username],

  queryFn: () => getDeveloper(username),
});

const developerId = developer.data?.id;

const repositories = useQuery({
  queryKey: ["repositories", developerId],

  queryFn: () => {
    if (developerId === undefined) {
      throw new Error("Developer ID is required");
    }

    return getRepositoriesById(developerId);
  },

  enabled: developerId !== undefined,
});
```

The repository query is disabled
until the required identifier
becomes available.

This represents a genuine data
dependency.

Do not introduce dependent queries
when the second request already
has sufficient information.

### 9.29 TanStack Query — Dynamic Parallel Queries

```tsx
const results = useQueries({
  queries: developerIds.map((id) => ({
    queryKey: ["developer", id],

    queryFn: ({ signal }) =>
      getDeveloperById(id, signal),
  })),
});
```

useQueries supports a dynamic
collection of queries.

It avoids calling useQuery directly
inside a variable-length loop,
which would violate the Rules of Hooks.

useQueries is not automatically
a concurrency limiter.

Large query collections require
resource and performance evaluation.

### 9.30 TanStack Query — Suspense Considerations

When using Suspense, the first
suspending query in a component
can prevent subsequent hooks in
that render from being reached.

This can introduce a request
waterfall.

Depending on the architecture,
consider:

- useSuspenseQueries.
- Separate components and boundaries.
- Prefetching.
- Server-side data retrieval.

Do not assume that every query
configuration initiates independent
requests in the same way.

### 9.31 Deduplicating In-Flight Requests

A conceptual in-flight request registry:

```typescript
function createRequestRegistry<K, V>(
  load: (key: K) => Promise<V>
) {
  const inFlight = new Map<K, Promise<V>>();

  function get(key: K): Promise<V> {
    const existing = inFlight.get(key);

    if (existing !== undefined) {
      return existing;
    }

    const operation = Promise.resolve()
      .then(() => load(key))
      .finally(() => {
        inFlight.delete(key);
      });

    inFlight.set(key, operation);

    return operation;
  }

  return {
    get,
  };
}
```

If several callers request the same
key while an operation is pending,
they receive the same Promise.

The registry removes the entry
when the operation settles.

This is in-flight deduplication,
not persistent data caching.

Object keys use reference identity
when stored in a Map.

Production implementations must
consider key normalization,
cancellation ownership, and cache
lifetime.

TanStack Query provides query-level
coordination that generally makes
a custom registry unnecessary for
ordinary React server state.

### 9.32 Concurrency and Side Effects

Consider:

```typescript
await Promise.all([
  createOrder(),
  chargePayment(),
  updateInventory(),
]);
```

This is not necessarily safe.

These operations may have logical
dependencies and external side effects.

Possible outcomes include:

- Payment succeeds but order creation fails.
- Inventory changes but payment fails.
- An operation is retried and duplicated.

Promise.all cannot roll back completed
external operations.

Professional solutions may require:

- Database transactions.
- Idempotency keys.
- Explicit workflow orchestration.
- Compensating operations.
- Durable job queues.
- Concurrency control.

Concurrency must preserve business
invariants, not merely improve speed.

---

## 10. Execution Flow

### 10.1 Sequential Execution

```mermaid
sequenceDiagram
    participant C as Caller
    participant A as Operation A
    participant B as Operation B
    participant D as Operation C

    C->>A: Start
    A-->>C: Complete
    C->>B: Start
    B-->>C: Complete
    C->>D: Start
    D-->>C: Complete
```

Each operation waits for the previous
operation to complete.

### 10.2 Concurrent Execution

```mermaid
sequenceDiagram
    participant C as Caller
    participant A as Operation A
    participant B as Operation B
    participant D as Operation C

    par Independent operations
        C->>A: Start
        A-->>C: Complete
    and
        C->>B: Start
        B-->>C: Complete
    and
        C->>D: Start
        D-->>C: Complete
    end

    Note over C: All required results available
```

The operation lifetimes overlap.

### 10.3 Dependency Graph

```mermaid
flowchart TD
    A["Retrieve developer"]
    A --> B["Retrieve repositories"]
    A --> C["Retrieve activity"]
    A --> D["Retrieve organizations"]
    B --> E["Aggregate results"]
    C --> E
    D --> E
```

The developer request is a prerequisite.

The subsequent operations are independent.

### 10.4 Promise.all Failure

```mermaid
flowchart TD
    A["Start independent operations"]
    A --> B["Technology succeeds"]
    A --> C["Developers rejects"]
    A --> D["Locations continues"]
    C --> E["Combined Promise rejects"]
    B --> F["No combined fulfillment value"]
    D --> G["May settle independently"]
```

The combined rejection does not
automatically cancel other operations.

### 10.5 Promise.allSettled

```mermaid
flowchart TD
    A["Start operations"]
    A --> B["Technology fulfills"]
    A --> C["Developers rejects"]
    A --> D["Locations fulfills"]
    B --> E["Wait for every settlement"]
    C --> E
    D --> E
    E --> F["Return all outcomes"]
```

### 10.6 Independent Query Lifecycles

```mermaid
flowchart TD
    A["Committed search query"]
    A --> B["Technology query"]
    A --> C["Developer query"]
    A --> D["Location query"]

    B --> E["Technology cache and state"]
    C --> F["Developer cache and state"]
    D --> G["Location cache and state"]

    E --> H["Technology section"]
    F --> I["Developer section"]
    G --> J["Location section"]
```

Each section can manage its own
loading, success, and failure state.

### 10.7 Bounded Concurrency

```mermaid
flowchart TD
    A["Pending items"]
    A --> B{"Capacity available?"}
    B -->|Yes| C["Claim next item"]
    C --> D["Execute operation"]
    D --> E["Operation settles"]
    E --> F["Release capacity"]
    F --> B
    B -->|No| G["Wait for available capacity"]
    G --> B
```

### 10.8 Race Condition

```mermaid
sequenceDiagram
    participant U as User
    participant A as Request A
    participant B as Request B
    participant S as Application State

    U->>A: Search react
    U->>B: Search react query

    B-->>S: New results
    A-->>S: Old results

    Note over S: Obsolete results overwrite current data
```

### 10.9 Race Condition Prevention

```mermaid
sequenceDiagram
    participant U as User
    participant A as Request A
    participant B as Request B
    participant S as Application State

    U->>A: Start request A
    U->>B: Start request B

    Note over A: Mark obsolete and request cancellation

    B-->>S: Accept current results
    A-->>S: Late result, if cancellation was ignored

    Note over S: Reject obsolete state update
```

---

## 11. When Not to Use Concurrency

### 11.1 Genuine Dependencies

```typescript
const token = await authenticate();

const profile = await getProfile(token);
```

The profile request requires the
authentication result.

Starting it before authentication
completes would violate the dependency.

### 11.2 Ordered External Side Effects

```typescript
await createAccount();

await configureAccount();

await activateAccount();
```

If each step depends on the previous
step's successful completion,
sequential execution is appropriate.

### 11.3 Strict Resource Constraints

A service may permit only one active
operation for a particular resource.

Concurrent execution could violate
its contract or create conflicts.

### 11.4 Small Synchronous Calculations

Avoid introducing Promise-based
coordination for simple synchronous
operations.

```typescript
const total = price * quantity;
```

Concurrency adds no meaningful
benefit here.

### 11.5 Shared Mutable State Without Coordination

Concurrent asynchronous operations
may read and modify the same state.

If correctness depends on the order
of those modifications, explicit
coordination is necessary.

### 11.6 Excessive Complexity

Concurrency introduces additional
failure modes and lifecycle concerns.

If sequential execution satisfies
performance requirements, it may be
the simpler and more maintainable
solution.

---

## 12. Architectural Alternatives

### 12.1 Choosing a Concurrency Strategy

| Requirement | Suitable Approach |
|---|---|
| Operations have dependencies | Sequential execution |
| Every independent result is required | Promise.all |
| Every final outcome is required | Promise.allSettled |
| First settlement determines outcome | Promise.race |
| First successful result is sufficient | Promise.any |
| Independent UI loading and failures | Independent queries |
| Limit active operations | Worker pool or limiter |
| Limit request frequency | Rate limiter |
| Process large incremental datasets | Streams or async iterators |
| Parallel CPU processing | Workers or external services |
| Atomic external modifications | Transaction or coordinated workflow |

### 12.2 Promise.all Versus Independent Queries

Promise.all is useful when the
consumer requires a combined result.

Independent queries are useful when
each resource has its own lifecycle.

Independent queries can support:

- Individual cache entries.
- Progressive results.
- Independent retries.
- Partial failure.
- Independent invalidation.
- Independent refetching.

However, they can also increase
the number of query states and
interface states that must be managed.

### 12.3 Promise.allSettled Versus Independent Queries

Promise.allSettled provides a combined
report after every operation settles.

It does not expose a progressive
combined fulfillment value as each
operation finishes.

Independent queries allow consumers
to observe individual outcomes
without waiting for the entire group.

### 12.4 Batching Versus Worker Pools

| Consideration | Batching | Worker Pool |
|---|---|---|
| Complexity | Lower | Higher |
| Concurrency control | Fixed batch size | Fixed active capacity |
| Waits for slowest item in group | Yes | No group barrier |
| Resource utilization | May leave idle capacity | Generally better utilization |
| Result ordering | Can preserve input order | Can preserve input order |
| Error handling | Batch-level policy | Per-operation or pool-level policy |

Batching can be preferable when
the service naturally accepts
groups of records.

Worker pools can be preferable when
individual operation durations vary.

### 12.5 Client-Side Versus Server-Side Concurrency

Client-side concurrency can support
independent interface updates.

Server-side concurrency can support:

- API aggregation.
- Credential protection.
- Centralized error normalization.
- Shared upstream policies.
- Reduced client-side coordination.

The appropriate boundary depends on
security, data ownership, caching,
latency, and failure requirements.

### 12.6 Bulk Endpoints Versus Individual Requests

Instead of making 100 individual
requests:

```typescript
await Promise.all(
  ids.map((id) => getRecord(id))
);
```

An API may provide:

```typescript
await getRecords(ids);
```

A bulk endpoint can reduce request
overhead and centralize processing.

The server must still enforce
payload, resource, and processing
limits.

### 12.7 Background Job Queues

Long-running work may be better
represented as a background job.

Examples:

- Report generation.
- Large data imports.
- Video processing.
- Large database migrations.
- Machine learning training.

A background job system can provide
durability, retry policies, progress,
and controlled worker capacity.

This differs from an in-memory
Promise concurrency utility.

---

## 13. Trade-offs and Limitations

### Advantages

- Reduces unnecessary sequential waiting.
- Supports responsive interfaces.
- Improves utilization of available resources.
- Enables independent data retrieval.
- Supports fault isolation.
- Allows flexible failure policies.
- Supports scalable processing patterns.

### Limitations

- Increases lifecycle complexity.
- Can create race conditions.
- Can increase memory consumption.
- Can exceed upstream rate limits.
- Can overload servers or databases.
- Requires explicit cancellation policies.
- Can complicate error handling.
- Does not guarantee improved performance.
- Does not provide automatic rollback.
- Does not automatically provide CPU parallelism.

### Security Considerations

Concurrent requests must still respect:

- Authentication.
- Authorization.
- Credential protection.
- API rate limits.
- Safe error serialization.
- Resource consumption limits.

Concurrency must not be used to
bypass service restrictions.

### Accessibility Considerations

Independent interface sections should
communicate loading and error states
without overwhelming assistive technology.

Avoid unnecessary focus changes
when concurrent results arrive.

Progressive rendering should preserve
predictable navigation and meaningful
status announcements.

---

## 14. Performance Considerations

### 14.1 Sequential Versus Concurrent Duration

For independent operations with
durations t1, t2, and t3:

Idealized sequential duration:

```text
T = t1 + t2 + t3
```

Idealized concurrent duration:

```text
T ≈ max(t1, t2, t3)
```

The concurrent expression assumes
operations can overlap without
significant contention.

It is not a universal performance
guarantee.

### 14.2 Connection Limits

Browsers, servers, HTTP protocols,
and connection pools impose practical
limits on concurrent network activity.

Initiating 100 requests does not
guarantee that 100 network transfers
occur simultaneously.

Some operations may wait for
available connection capacity.

### 14.3 Database Connection Pools

A database connection pool provides
a limited number of reusable connections.

If an application initiates more
queries than the pool can support,
additional queries may wait.

Excessive concurrency can increase
queueing time rather than reduce
overall latency.

### 14.4 Memory Consumption

Concurrent operations may retain:

- Request parameters.
- Promise objects.
- Response bodies.
- Closures.
- Intermediate results.
- Error information.
- Queued operation descriptors.

Large Promise.all collections can
retain substantial data until their
combined outcome becomes available.

### 14.5 Retry Amplification

Assume 100 requests are initiated
and each failed request is permitted
two retries.

The total number of attempts could
reach:

```text
100 × (1 + 2) = 300
```

Retries can amplify load during an
upstream service failure.

Use:

- Selective retry policies.
- Exponential backoff.
- Jitter.
- Concurrency limits.
- Rate limits.
- Retry budgets.

A retry budget limits how much
additional work retries may generate.

### 14.6 Exponential Backoff

A conceptual delay function:

```typescript
function getRetryDelay(attempt: number) {
  return Math.min(
    1000 * 2 ** attempt,
    30_000
  );
}
```

Illustrative delays:

| Attempt Index | Delay |
|---|---:|
| 0 | 1000 ms |
| 1 | 2000 ms |
| 2 | 4000 ms |
| 3 | 8000 ms |

Backoff reduces immediate repeated
pressure on a failing service.

It does not by itself prevent
many clients from retrying together.

### 14.7 Jitter

Jitter introduces randomness into
retry timing.

```typescript
function getRetryDelayWithJitter(
  attempt: number
) {
  const maximumDelay = Math.min(
    1000 * 2 ** attempt,
    30_000
  );

  return Math.random() * maximumDelay;
}
```

This is an example of full jitter.

It can reduce synchronized retry
activity across clients.

Server-provided retry instructions,
such as Retry-After, must also be
considered.

### 14.8 Thundering Herd Problem

A thundering herd occurs when many
clients initiate similar work at
approximately the same time.

Examples:

- Simultaneous cache expiration.
- Synchronized polling.
- Simultaneous retries after an outage.

Potential mitigations include:

- Request deduplication.
- Jitter.
- Shared caching.
- Rate limiting.
- Staggered polling.
- Controlled refresh policies.

### 14.9 Measuring Concurrency Performance

```typescript
const startedAt = performance.now();

const results = await Promise.all([
  getTechnology(),
  getDevelopers(),
  getLocations(),
]);

const elapsed = performance.now() - startedAt;

console.log({
  durationMs: elapsed,
  results,
});
```

Compare measured behavior under
representative conditions.

Consider:

- Total completion time.
- Time to first useful result.
- Error rate.
- Request count.
- Peak active operations.
- Memory consumption.
- Upstream response times.
- User interaction responsiveness.

### 14.10 Throughput Versus Latency

Latency is the time required for
an individual operation to complete.

Throughput is the amount of work
completed during a time period.

Increasing concurrency may improve
throughput while increasing individual
operation latency.

The correct concurrency limit depends
on the application's objectives and
resource constraints.

### 14.11 Large Dataset Processing

Consider an application processing
hundreds of thousands of records.

Avoid automatically creating one
Promise per record.

Evaluate:

- Database-side filtering.
- Database-side aggregation.
- Bulk operations.
- Pagination.
- Streaming.
- Chunked processing.
- Bounded concurrency.
- Worker-based computation.

Concurrency is one tool within
a broader data-processing architecture.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Empty Promise Collections

```typescript
await Promise.all([]);
```

Fulfills with an empty array.

```typescript
await Promise.allSettled([]);
```

Also fulfills with an empty array.

```typescript
Promise.race([]);
```

Remains pending because there is
no input settlement.

```typescript
await Promise.any([]);
```

Rejects with AggregateError.

Even when a combinator returns an
already settled Promise, its registered
reaction handlers execute asynchronously.

### 15.2 Non-Promise Values

```typescript
const results = await Promise.all([
  10,
  Promise.resolve(20),
  30,
]);
```

Result:

```text
[10, 20, 30]
```

Promise combinators accept ordinary
values as well as Promises.

Ordinary values are treated as
fulfilled inputs through Promise
resolution semantics.

### 15.3 Synchronous Errors During Operation Creation

```typescript
await Promise.all([
  operationA(),
  operationB(),
  operationC(),
]);
```

If operationB throws synchronously
while the array is being constructed,
Promise.all is never invoked.

OperationA may already have started.

OperationC is not invoked.

One approach for generic operation
factories is:

```typescript
const promises = operations.map(
  (operation) =>
    Promise.resolve().then(() => operation())
);

const results = await Promise.all(promises);
```

Synchronous exceptions from the
factories become Promise rejections.

All wrappers are registered before
their operation callbacks execute.

### 15.4 Fetch HTTP Errors

```typescript
const response = await fetch(url);
```

fetch does not automatically reject
for HTTP responses such as 404 or 500.

An application must inspect the
response status.

```typescript
if (!response.ok) {
  throw new Error(
    `HTTP error: ${response.status}`
  );
}
```

Without this check, Promise.all may
fulfill despite an HTTP-level failure.

### 15.5 Invalid Response Data

An HTTP request may succeed while
returning invalid application data.

```typescript
const response = await fetch(url);

if (!response.ok) {
  throw new Error("Request failed");
}

const data: unknown = await response.json();

return responseSchema.parse(data);
```

Runtime validation can convert an
invalid response into an application
failure.

Concurrency does not eliminate
validation requirements.

### 15.6 Pending Operations That Never Settle

If an input Promise never settles:

- Promise.all may remain pending unless
  another input rejects.
- Promise.allSettled remains pending.
- Promise.race remains pending if no
  other input settles.
- Promise.any may remain pending if
  no other input fulfills.

Timeouts and cancellation policies
can prevent indefinite waiting.

### 15.7 Result Ordering

Promise.all and Promise.allSettled
preserve input order.

A custom worker pool must explicitly
preserve ordering when required.

Appending results as operations
complete produces completion order
instead.

Both can be valid, depending on
the consumer's requirements.

### 15.8 Duplicate Inputs

```typescript
await Promise.all([
  getDeveloper("octocat"),
  getDeveloper("octocat"),
]);
```

Promise.all does not deduplicate
function invocations.

Both calls may initiate requests.

Deduplication requires a cache,
request registry, or library
coordination mechanism.

### 15.9 Reusing the Same Promise

```typescript
const request = getDeveloper("octocat");

const results = await Promise.all([
  request,
  request,
]);
```

Both array positions observe the
same Promise.

This does not initiate a second
operation.

The result array contains two
corresponding values.

### 15.10 Cancellation After Completion

Calling abort after an operation
has completed does not undo its
completed effects.

A request may also have reached
the server before the client
cancels it.

Cancellation must not be treated
as proof that no external side
effect occurred.

### 15.11 Partial Failure During Writes

If several independent write
operations are initiated and one
fails, the successful writes may
remain committed.

Use appropriate transaction or
compensation strategies.

### 15.12 Rate-Limit Responses

An upstream service may return:

- HTTP 429.
- Provider-specific rate-limit errors.
- Retry-After headers.
- Remaining-quota information.

Applications should respect these
signals.

Repeated immediate retries can
worsen the problem.

### 15.13 Stale Loading State

```typescript
async function execute() {
  setLoading(true);

  try {
    await getData();
  } finally {
    setLoading(false);
  }
}
```

If execute is invoked concurrently,
the first operation to finish can
set loading to false while another
operation remains active.

Possible solutions include:

- Latest-request ownership.
- An active-operation counter.
- Independent loading states.
- Library-managed query state.

The correct solution depends on
what the loading indicator represents.

### 15.14 Active Operation Counter

```typescript
let activeOperations = 0;

async function execute<T>(
  operation: () => Promise<T>
): Promise<T> {
  activeOperations++;

  try {
    return await operation();
  } finally {
    activeOperations--;
  }
}
```

A global loading indicator could
represent:

```typescript
activeOperations > 0
```

In React, the counter must be
integrated with reactive state
or an external store if the UI
needs to update.

A plain variable does not trigger
React rendering.

### 15.15 Shared State Across Await Boundaries

```typescript
let total = 0;

async function increment() {
  const previous = total;

  await Promise.resolve();

  total = previous + 1;
}

await Promise.all([
  increment(),
  increment(),
]);
```

The final total is 1 rather than 2.

Both invocations read the same
initial value before either
continuation updates it.

This demonstrates a lost-update
race condition.

A single JavaScript thread does not
prevent logical interleaving across
await boundaries.

### 15.16 Failure While Work Remains Queued

A bounded concurrency utility must
define what happens after failure.

Possible policies:

- Stop starting new work.
- Continue processing remaining items.
- Cancel active operations.
- Wait for active operations to settle.
- Return partial outcomes.
- Retry selected failures.

These are application-level policies.

There is no universally correct
failure strategy.

---

## 16. Debugging and Troubleshooting

### 16.1 Common Symptoms

| Symptom | Possible Cause |
|---|---|
| Requests start one after another | Unnecessary await dependencies |
| Combined request fails despite partial success | Promise.all fail-fast behavior |
| UI waits for slowest source | Aggregate result dependency |
| Older results overwrite newer results | Race condition |
| Requests continue after timeout | Promise.race without cancellation |
| Too many requests | Unbounded concurrency |
| HTTP 429 responses | Rate-limit violations |
| High memory usage | Large queued Promise collection |
| Loading ends prematurely | Incorrect shared loading ownership |
| Duplicate requests | Missing deduplication or incorrect query identity |
| Server slows under load | Resource contention |
| Batch processing stalls | Slowest-item batch barrier |
| Test finishes before work completes | Missing await or returned Promise |

### 16.2 Debugging Workflow

1. Identify every asynchronous operation.
2. Determine which operations are independent.
3. Identify genuine data dependencies.
4. Locate where operations are initiated.
5. Locate where Promises are awaited.
6. Identify the Promise combinator being used.
7. Inspect initiation and completion order.
8. Inspect failure propagation.
9. Inspect cancellation behavior.
10. Measure active operation counts.
11. Inspect retries and rate limits.
12. Verify result ordering.
13. Inspect state ownership.
14. Add deterministic regression tests.

### 16.3 Logging Operation Lifecycles

```typescript
async function traceOperation<T>(
  name: string,
  operation: () => Promise<T>
): Promise<T> {
  const startedAt = performance.now();

  console.log(`${name}: started`);

  try {
    const result = await operation();

    console.log(`${name}: fulfilled`);

    return result;
  } catch (error) {
    console.error(`${name}: rejected`, error);

    throw error;
  } finally {
    console.log(
      `${name}: duration`,
      performance.now() - startedAt
    );
  }
}
```

Usage:

```typescript
await Promise.all([
  traceOperation("Technology", getTechnology),

  traceOperation("Developers", getDevelopers),

  traceOperation("Locations", getLocations),
]);
```

The logs reveal initiation,
completion, failure, and duration.

Production logging should avoid
sensitive request or response data.

### 16.4 Tracking Active Operations

```typescript
let active = 0;

let peakActive = 0;

async function trackOperation<T>(
  operation: () => Promise<T>
): Promise<T> {
  active++;

  peakActive = Math.max(
    peakActive,
    active
  );

  try {
    return await operation();
  } finally {
    active--;
  }
}
```

This can help verify whether a
concurrency limit is being respected.

It measures active function lifetimes,
not necessarily physical network
connections.

### 16.5 Browser Network Panel

Inspect:

- Request start times.
- Request duration.
- Waterfall visualization.
- HTTP status.
- Request cancellation.
- Repeated requests.
- Waiting and connection timing.

Compare sequential and concurrent
implementations.

Do not infer application-level
dependencies from timing alone.

Inspect the initiating code.

### 16.6 IDE Breakpoints

Useful breakpoint locations include:

- Before initiating an operation.
- Before Promise.all.
- Inside each query function.
- After individual awaits.
- Inside rejection handlers.
- Inside cancellation handlers.
- Before state updates.
- Inside worker-pool index allocation.

Inspect:

- Current operation identifier.
- Captured lexical bindings.
- Pending and settled Promises.
- Active request counts.
- Cancellation signal state.
- Result indexes.

Debugger pauses can alter timing
and hide or expose race conditions.

### 16.7 TanStack Query Devtools

Inspect:

- Query identity.
- Cache entries.
- Fetch status.
- Query status.
- Independent failures.
- Retry attempts.
- Cached successful results.
- Background refetching.

This is particularly useful when
investigating Discover's independent
query lifecycles.

### 16.8 Server-Side Observability

Useful measurements include:

- Active upstream requests.
- Upstream response duration.
- Timeout count.
- Cancellation count.
- Retry count.
- Rate-limit responses.
- Queue depth.
- Database pool utilization.
- Partial-failure rate.

Use correlation identifiers to
associate related operations with
a single incoming request.

---

## 17. Automated Testing

The following examples use Vitest.

Concurrency tests should avoid
depending on arbitrary real-time
delays wherever possible.

### 17.1 Controlled Promise Utility

```typescript
function deferred<T>() {
  let resolve!: (
    value: T | PromiseLike<T>
  ) => void;

  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>(
    (resolvePromise, rejectPromise) => {
      resolve = resolvePromise;

      reject = rejectPromise;
    }
  );

  return {
    promise,
    resolve,
    reject,
  };
}
```

This utility allows tests to decide
exactly when an operation settles.

The Promise executor runs synchronously,
so resolve and reject are assigned
before deferred returns.

### 17.2 Testing Concurrent Initiation

```typescript
import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

it("starts independent operations before either completes", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const operationA = vi.fn(
    () => first.promise
  );

  const operationB = vi.fn(
    () => second.promise
  );

  const combined = Promise.all([
    operationA(),
    operationB(),
  ]);

  expect(operationA).toHaveBeenCalledTimes(1);

  expect(operationB).toHaveBeenCalledTimes(1);

  first.resolve("A");

  second.resolve("B");

  await expect(combined).resolves.toEqual([
    "A",
    "B",
  ]);
});
```

The intermediate assertions verify
that both operations have started
before either controlled Promise
has been fulfilled.

### 17.3 Testing Result Order

```typescript
it("preserves input order despite different completion order", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const combined = Promise.all([
    first.promise,
    second.promise,
  ]);

  second.resolve("B");

  first.resolve("A");

  await expect(combined).resolves.toEqual([
    "A",
    "B",
  ]);
});
```

### 17.4 Testing Promise.all Fail-Fast Behavior

```typescript
it("rejects without waiting for every operation", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const combined = Promise.all([
    first.promise,
    second.promise,
  ]);

  const assertion = expect(
    combined
  ).rejects.toThrow("Second failed");

  second.reject(
    new Error("Second failed")
  );

  await assertion;

  first.resolve("First completed");
});
```

The first operation remains pending
when the combined rejection is
asserted.

This demonstrates fail-fast behavior.

### 17.5 Testing That Fail-Fast Does Not Cancel Siblings

```typescript
it("does not automatically cancel sibling work", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const onFirstComplete = vi.fn();

  const firstOperation = first.promise.then(
    onFirstComplete
  );

  const combined = Promise.all([
    firstOperation,
    second.promise,
  ]);

  const assertion = expect(
    combined
  ).rejects.toThrow("Failure");

  second.reject(new Error("Failure"));

  await assertion;

  first.resolve("Still completed");

  await firstOperation;

  expect(onFirstComplete)
    .toHaveBeenCalledWith("Still completed");
});
```

The successful sibling continues
after the combined Promise rejects.

### 17.6 Testing Partial Success

```typescript
it("returns successful and rejected outcomes", async () => {
  const failure = new Error("GitHub failed");

  const results = await Promise.allSettled([
    Promise.resolve("Technology"),
    Promise.reject(failure),
    Promise.resolve("Locations"),
  ]);

  expect(results).toEqual([
    {
      status: "fulfilled",
      value: "Technology",
    },
    {
      status: "rejected",
      reason: failure,
    },
    {
      status: "fulfilled",
      value: "Locations",
    },
  ]);
});
```

### 17.7 Testing Promise.race

```typescript
it("uses the first settled result", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const combined = Promise.race([
    first.promise,
    second.promise,
  ]);

  second.resolve("Second");

  await expect(combined).resolves.toBe(
    "Second"
  );

  first.resolve("First");
});
```

### 17.8 Testing Promise.any

```typescript
it("ignores individual failures while awaiting success", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const combined = Promise.any([
    first.promise,
    second.promise,
  ]);

  first.reject(new Error("First failed"));

  second.resolve("Second succeeded");

  await expect(combined).resolves.toBe(
    "Second succeeded"
  );
});
```

### 17.9 Testing AggregateError

```typescript
it("rejects with AggregateError when all operations fail", async () => {
  const firstError = new Error("A failed");

  const secondError = new Error("B failed");

  const combined = Promise.any([
    Promise.reject(firstError),
    Promise.reject(secondError),
  ]);

  await expect(combined).rejects.toMatchObject({
    name: "AggregateError",
    errors: [
      firstError,
      secondError,
    ],
  });
});
```

### 17.10 Testing Empty Inputs

```typescript
it("handles empty collections", async () => {
  await expect(
    Promise.all([])
  ).resolves.toEqual([]);

  await expect(
    Promise.allSettled([])
  ).resolves.toEqual([]);

  await expect(
    Promise.any([])
  ).rejects.toBeInstanceOf(AggregateError);
});
```

Do not directly await Promise.race([])
in a test because it remains pending.

### 17.11 Testing Bounded Concurrency

Assume mapWithConcurrency is exported
from a utility module.

```typescript
it("does not exceed the configured concurrency limit", async () => {
  const gates = Array.from(
    { length: 4 },
    () => deferred<number>()
  );

  const operation = vi.fn(
    (index: number) => gates[index]!.promise
  );

  const result = mapWithConcurrency(
    [0, 1, 2, 3],
    2,
    operation
  );

  expect(operation.mock.calls).toEqual([
    [0, 0],
    [1, 1],
  ]);

  gates[1]!.resolve(10);

  await vi.waitFor(() => {
    expect(operation).toHaveBeenCalledTimes(3);
  });

  gates[2]!.resolve(20);

  await vi.waitFor(() => {
    expect(operation).toHaveBeenCalledTimes(4);
  });

  gates[3]!.resolve(30);

  gates[0]!.resolve(0);

  await expect(result).resolves.toEqual([
    0,
    10,
    20,
    30,
  ]);
});
```

This verifies that:

- Only two operations initially start.
- Completing one operation releases capacity.
- New operations start without waiting
  for the slowest original operation.
- Result ordering is preserved.

### 17.12 Testing Invalid Concurrency Values

```typescript
it.each([
  0,
  -1,
  1.5,
  NaN,
  Infinity,
])(
  "rejects invalid concurrency value %s",
  async (concurrency) => {
    await expect(
      mapWithConcurrency(
        [1, 2, 3],
        concurrency,
        async (value) => value
      )
    ).rejects.toBeInstanceOf(RangeError);
  }
);
```

This applies parameterized testing
and boundary-value analysis.

### 17.13 Testing Empty Worker-Pool Inputs

```typescript
it("does not start operations for empty input", async () => {
  const operation = vi.fn(
    async (value: number) => value
  );

  await expect(
    mapWithConcurrency([], 3, operation)
  ).resolves.toEqual([]);

  expect(operation).not.toHaveBeenCalled();
});
```

### 17.14 Testing Worker-Pool Failure Policy

```typescript
it("stops claiming work after observing a failure", async () => {
  const first = deferred<number>();

  const second = deferred<number>();

  const operation = vi.fn(
    (value: number) => {
      if (value === 0) {
        return first.promise;
      }

      if (value === 1) {
        return second.promise;
      }

      return Promise.resolve(value);
    }
  );

  const result = mapWithConcurrency(
    [0, 1, 2, 3],
    2,
    operation
  );

  const assertion = expect(
    result
  ).rejects.toThrow("Failed");

  first.reject(new Error("Failed"));

  // Allow the worker's rejection continuation
  // to observe the failure.
  await Promise.resolve();

  second.resolve(1);

  await assertion;

  expect(operation).toHaveBeenCalledTimes(2);
});
```

This verifies the documented
drain-on-error policy.

### 17.15 Testing Request Identity

```typescript
it("prevents obsolete results from overwriting newer results", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const search = vi.fn()
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise);

  const updateResults = vi.fn();

  const updateError = vi.fn();

  const execute = createSearchHandler(
    search,
    updateResults,
    updateError
  );

  const firstRequest = execute("react");

  const secondRequest = execute("react query");

  second.resolve("New results");

  await secondRequest;

  first.resolve("Old results");

  await firstRequest;

  expect(updateResults).toHaveBeenCalledTimes(1);

  expect(updateResults).toHaveBeenCalledWith(
    "New results"
  );

  expect(updateError).not.toHaveBeenCalled();
});
```

### 17.16 Testing Obsolete Errors

```typescript
it("ignores errors belonging to obsolete requests", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const search = vi.fn()
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise);

  const updateResults = vi.fn();

  const updateError = vi.fn();

  const execute = createSearchHandler(
    search,
    updateResults,
    updateError
  );

  const firstRequest = execute("old");

  const secondRequest = execute("new");

  second.resolve("Current data");

  await secondRequest;

  first.reject(new Error("Obsolete failure"));

  await firstRequest;

  expect(updateResults).toHaveBeenCalledWith(
    "Current data"
  );

  expect(updateError).not.toHaveBeenCalled();
});
```

Protecting only successful results
is insufficient.

Obsolete errors can also corrupt
current interface state.

### 17.17 Testing Cancellation Signals

```typescript
it("aborts the previous request when a new search begins", async () => {
  const signals: AbortSignal[] = [];

  const search = vi.fn(
    (_query: string, signal: AbortSignal) => {
      signals.push(signal);

      return new Promise<string>(
        (_, reject) => {
          signal.addEventListener(
            "abort",
            () => reject(signal.reason),
            { once: true }
          );
        }
      );
    }
  );

  const handler = createLatestSearch(
    search,
    vi.fn(),
    vi.fn()
  );

  const first = handler.execute("react");

  const second = handler.execute("react query");

  expect(signals[0]?.aborted).toBe(true);

  expect(signals[1]?.aborted).toBe(false);

  handler.cancel();

  await Promise.all([
    first,
    second,
  ]);

  expect(signals[1]?.aborted).toBe(true);
});
```

The mock cooperates with cancellation.

A separate test should verify state
correctness when an operation ignores
the cancellation signal.

### 17.18 Testing Timeout Behavior

```typescript
import {
  afterEach,
  expect,
  it,
  vi,
} from "vitest";

afterEach(() => {
  vi.useRealTimers();
});

it("rejects when an operation exceeds its timeout", async () => {
  vi.useFakeTimers();

  const pending = deferred<string>();

  const result = withTimeout(
    pending.promise,
    5000
  );

  const assertion = expect(
    result
  ).rejects.toThrow("Operation timed out");

  await vi.advanceTimersByTimeAsync(5000);

  await assertion;

  pending.resolve("Late result");
});
```

The rejection assertion is registered
before advancing timers.

This avoids an unhandled rejection
during test execution.

### 17.19 Testing Independent Interface Failures

A Discover integration test should
verify behavior such as:

- Technology results remain visible.
- Developer results display an error.
- Location results remain visible.
- Developer retry does not unnecessarily
  reset successful sections.
- Loading indicators belong to the
  appropriate sections.

Test user-visible behavior rather
than undocumented TanStack Query
scheduling internals.

### 17.20 Testing Guidelines

- Use controlled Promises for ordering.
- Use fake timers for timeout behavior.
- Verify initiation and completion separately.
- Verify result ordering.
- Verify failure propagation.
- Verify partial success.
- Verify cancellation cooperation.
- Verify obsolete result protection.
- Verify obsolete error protection.
- Verify concurrency limits.
- Verify empty inputs.
- Verify invalid limits.
- Verify queue behavior after failure.
- Restore test mocks and real timers.
- Avoid arbitrary sleep-based assertions.

These examples are educational tests.

They have not been executed against
the current SignalBoard repository.

---

## 18. Professional Use Cases

### 18.1 Multi-Source Search

Search applications may retrieve
results from several independent
services.

Independent query lifecycles can
support progressive results and
fault isolation.

SignalBoard Discover demonstrates
this architectural concern.

### 18.2 Dashboard Development

A dashboard may contain:

- User statistics.
- Revenue information.
- Activity summaries.
- Notifications.
- System health information.

Independent resources can be
retrieved concurrently.

Each widget may have separate
loading, caching, and error policies.

### 18.3 E-Commerce Applications

Product pages may retrieve:

- Product details.
- Reviews.
- Recommendations.
- Inventory information.

Some requests are independent.

Others require a product identifier
or authorization result.

Purchase operations require stronger
business consistency guarantees than
ordinary concurrent read operations.

### 18.4 Bulk File Processing

A file-processing application may
need to upload or transform many
files.

Bounded concurrency can prevent
excessive resource consumption.

CPU-intensive transformations may
require worker-based processing.

### 18.5 Data Engineering

Data ingestion workflows may involve:

- Reading source records.
- Validating records.
- Transforming data.
- Writing database batches.
- Recording rejected records.
- Retrying transient failures.

These workflows require explicit
resource limits, failure policies,
and backpressure.

### 18.6 Sports Analytics Platforms

A sports analytics application may
retrieve independent resources such as:

- Player statistics.
- Team statistics.
- Historical performance.
- Rankings.
- Recent game results.

Independent retrieval can improve
dashboard responsiveness.

However, processing hundreds of
thousands of historical records
requires broader architectural
considerations.

Possible approaches include:

- PostgreSQL aggregation.
- Indexed database queries.
- Server-side pagination.
- Precomputed statistics.
- Materialized views.
- Background processing.
- Bounded concurrency.
- Worker-based calculations.

Avoid transferring an entire large
dataset to the browser simply to
perform calculations that a database
could perform more efficiently.

### 18.7 Background Synchronization

Applications may synchronize several
independent resources.

A synchronization workflow must
consider:

- Retry policies.
- Idempotency.
- Conflict resolution.
- Offline behavior.
- Cancellation.
- Rate limits.
- Persistent progress.

### 18.8 Backend API Aggregation

A backend-for-frontend service may
combine several upstream APIs.

Concurrency can reduce unnecessary
waiting.

The service must still define:

- Timeout policies.
- Error normalization.
- Partial-failure contracts.
- Credential protection.
- Upstream request limits.
- Observability.

### Transferable Engineering Principle

Before implementing a concurrent
workflow, determine:

1. What operations are required?
2. Which operations have dependencies?
3. Which operations are independent?
4. Must every operation succeed?
5. Is partial success acceptable?
6. Can results be displayed progressively?
7. What happens when an operation fails?
8. Should sibling operations be cancelled?
9. How many operations may remain active?
10. How frequently may operations begin?
11. Can obsolete work update current state?
12. Do operations have external side effects?
13. How will resource consumption be measured?
14. How will behavior be tested?

These questions apply across frontend,
backend, and data engineering systems.

---

## 19. Interview Preparation

### Question 1 — What is asynchronous concurrency?

<details>
<summary>View answer</summary>

Asynchronous concurrency is the
coordination of multiple asynchronous
operations whose lifetimes overlap.

It allows independent waiting periods
to overlap while the application
manages results, failures, and
resource consumption.

</details>

### Question 2 — What is the difference between concurrency and parallelism?

<details>
<summary>View answer</summary>

Concurrency concerns multiple operations
making progress during overlapping
periods.

Parallelism concerns multiple operations
executing simultaneously.

Concurrent JavaScript I/O does not
necessarily require multiple JavaScript
execution threads.

</details>

### Question 3 — Does Promise.all execute Promises in parallel?

<details>
<summary>View answer</summary>

Promise.all coordinates the outcomes
of its inputs.

The function calls that create those
Promises generally initiate the
underlying operations.

Promise.all does not create threads
or guarantee parallel CPU execution.

</details>

### Question 4 — What happens when one Promise.all input rejects?

<details>
<summary>View answer</summary>

The combined Promise rejects without
waiting for every remaining operation
to settle.

Other operations are not automatically
cancelled.

</details>

### Question 5 — Does Promise.all preserve input order?

<details>
<summary>View answer</summary>

Yes.

The fulfillment array preserves input
order regardless of the order in
which individual operations fulfill.

</details>

### Question 6 — What is the difference between Promise.all and Promise.allSettled?

<details>
<summary>View answer</summary>

Promise.all requires every input
to fulfill.

Promise.allSettled waits for every
input to settle and returns each
individual fulfillment or rejection
outcome.

</details>

### Question 7 — What is the difference between Promise.race and Promise.any?

<details>
<summary>View answer</summary>

Promise.race observes the first
settlement, which can be fulfillment
or rejection.

Promise.any observes the first
fulfillment and rejects with
AggregateError only when every
input rejects.

</details>

### Question 8 — What is a request waterfall?

<details>
<summary>View answer</summary>

A request waterfall occurs when
requests are initiated sequentially.

Some waterfalls represent genuine
data dependencies.

Unnecessary waterfalls occur when
independent operations wait for
one another without a logical reason.

</details>

### Question 9 — Why does async forEach not wait for its callbacks?

<details>
<summary>View answer</summary>

forEach ignores the values returned
by its callbacks.

It does not collect or await the
Promises returned by async callbacks.

Use for...of for sequential waiting,
or map with Promise.all for concurrent
coordination.

</details>

### Question 10 — What is bounded concurrency?

<details>
<summary>View answer</summary>

Bounded concurrency restricts the
number of active operations.

When an operation finishes, another
pending operation can begin.

This helps control resource usage
while retaining concurrent execution.

</details>

### Question 11 — What is the difference between rate limiting and concurrency limiting?

<details>
<summary>View answer</summary>

Concurrency limiting controls the
number of active operations.

Rate limiting controls the frequency
or number of operations within a
time period.

An application may require both.

</details>

### Question 12 — What is fault isolation?

<details>
<summary>View answer</summary>

Fault isolation limits the impact
of a failure to the responsible
operation or subsystem.

Independent query lifecycles can
prevent one failed request from
unnecessarily disabling unrelated
interface sections.

</details>

### Question 13 — Why might independent queries be preferable to Promise.all?

<details>
<summary>View answer</summary>

Independent queries provide separate
loading, caching, error, retry,
and refetching lifecycles.

They can support progressive rendering
and partial application functionality.

Promise.all is more appropriate
when the consumer requires a
combined successful result.

</details>

### Question 14 — Can JavaScript have race conditions despite being single-threaded?

<details>
<summary>View answer</summary>

Yes.

Asynchronous operations can interleave
across await boundaries and complete
in different orders.

Correctness can depend on that
ordering even when JavaScript
callbacks execute sequentially.

</details>

### Question 15 — How can obsolete search results be prevented?

<details>
<summary>View answer</summary>

Use mechanisms such as:

- Request identifiers.
- AbortController.
- Effect cleanup flags.
- Query identity.
- Independent cache entries.

Cancellation can reduce unnecessary
work, while identity checks protect
state correctness.

</details>

### Question 16 — Does Promise.race implement cancellation?

<details>
<summary>View answer</summary>

No.

Promise.race determines the combined
Promise's outcome from the first
settled input.

Losing operations continue unless
separately cancelled.

</details>

### Question 17 — What is backpressure?

<details>
<summary>View answer</summary>

Backpressure prevents a producer
from overwhelming a slower consumer.

It can involve bounded queues,
pausing production, awaiting capacity,
or demand-driven stream processing.

</details>

### Question 18 — What is the advantage of a worker pool over fixed batches?

<details>
<summary>View answer</summary>

A worker pool can start another
operation whenever capacity becomes
available.

Fixed batches generally wait for
the slowest operation in each
batch before starting the next batch.

</details>

### Question 19 — Does Promise.all provide transaction semantics?

<details>
<summary>View answer</summary>

No.

A rejection does not undo external
side effects performed by successful
operations.

Atomicity requires transactions or
appropriate coordinated workflow
mechanisms.

</details>

### Question 20 — How would you test a race condition?

<details>
<summary>View answer</summary>

Use controlled Promises to determine
exactly when each operation settles.

Start an older operation, start a
newer operation, complete the newer
operation first, and then complete
the older operation.

Verify that obsolete results and
errors cannot overwrite current state.

</details>

### Question 21 — What is the critical path of an asynchronous workflow?

<details>
<summary>View answer</summary>

The critical path is the longest
dependency chain determining the
earliest possible completion time
of a workflow.

Identifying it helps distinguish
necessary dependencies from
unnecessary sequential waiting.

</details>

### Question 22 — Why can retries cause performance problems?

<details>
<summary>View answer</summary>

Retries generate additional operations.

During an upstream failure, many
clients may retry simultaneously,
increasing load and delaying recovery.

Selective retries, backoff, jitter,
rate limits, and retry budgets can
reduce this amplification.

</details>

---

## 20. Independent Practice Exercises

### Exercise 1 — Sequential Versus Concurrent Requests

Implement three asynchronous functions
with illustrative durations:

- 200 ms.
- 800 ms.
- 400 ms.

Execute them sequentially and then
concurrently.

Measure both durations.

Explain why measured results may
differ from idealized calculations.

### Exercise 2 — Promise.all Result Ordering

Create three controlled Promises.

Complete them in reverse input order.

Verify that Promise.all preserves
the original input ordering.

### Exercise 3 — Partial Success

Implement a multi-source search
using Promise.allSettled.

Requirements:

- Three independent sources.
- One simulated failure.
- Preserve successful results.
- Normalize failure information.
- Preserve source identity.

### Exercise 4 — Promise Combinator Selection

Select an appropriate mechanism
for each scenario:

1. Every dashboard resource is required.
2. Every batch operation outcome is required.
3. The first completed operation determines
   the outcome.
4. The first successful redundant source
   is sufficient.
5. Dashboard sections have independent
   loading and retry requirements.

<details>
<summary>View answers</summary>

1. Promise.all.
2. Promise.allSettled.
3. Promise.race.
4. Promise.any.
5. Independent query lifecycles.

Cancellation and resource management
remain separate decisions.

</details>

### Exercise 5 — Bounded Concurrency

Implement a concurrency utility.

Requirements:

- Accept an array of inputs.
- Accept an asynchronous operation.
- Accept a concurrency limit.
- Reject invalid limits.
- Never exceed active capacity.
- Preserve input ordering.
- Define a failure policy.
- Handle empty input.
- Test using controlled Promises.

### Exercise 6 — Compare Batching and Worker Pools

Use operations with significantly
different durations.

Compare:

- Fixed batch processing.
- Worker-pool processing.
- Total duration.
- Active operation counts.
- Idle capacity.
- Failure behavior.

### Exercise 7 — Request Cancellation

Implement a search handler that:

- Cancels previous requests.
- Creates a new cancellation signal.
- Ignores obsolete results.
- Ignores obsolete errors.
- Supports explicit cleanup.

Test both cooperative and
non-cooperative cancellation.

### Exercise 8 — Independent Query Lifecycles

Create three independent TanStack
Query queries.

Requirements:

- Separate query keys.
- Independent loading states.
- Independent error states.
- Independent retries.
- Partial results remain visible.
- Cancellation signals are consumed.

Compare the behavior with a single
query function using Promise.all.

### Exercise 9 — Rate Limiting

Assume an API permits:

- Five active requests.
- Sixty request starts per minute.

Design a mechanism that respects
both restrictions.

Explain why a concurrency limiter
alone is insufficient.

### Exercise 10 — Large Dataset Processing

A system must process 100,000
historical sports records.

Design an architecture that considers:

- Memory consumption.
- Database bulk operations.
- Streaming.
- Bounded concurrency.
- Backpressure.
- Validation.
- Failure recovery.
- Progress reporting.
- Idempotency.

Do not assume that creating 100,000
Promises is the appropriate solution.

### Exercise 11 — Race Condition Regression Test

Create a deterministic test where:

1. Request A begins.
2. Request B begins.
3. Request B succeeds.
4. Request A fails afterward.

Verify that the obsolete failure
does not replace the current
successful interface state.

### Exercise 12 — Architecture Decision

A multi-source search application
retrieves three independent resources.

Compare:

- Promise.all.
- Promise.allSettled.
- Independent queries.
- Server-side aggregation.
- Progressive client-side rendering.

Document the chosen architecture
and explain its trade-offs.

These exercises are available for
future independent revision.

They are not prerequisites for
continuing through the handbook.

---

## 21. Key Takeaways

1. Concurrency allows operation
   lifetimes to overlap.

2. Concurrency and parallelism are
   different concepts.

3. Independent asynchronous operations
   can often be initiated concurrently.

4. Genuine dependencies require
   appropriate sequencing.

5. Promise.all coordinates combined
   successful results.

6. Promise.all rejects when an input
   rejection determines its outcome.

7. Promise.all does not cancel
   unfinished operations.

8. Promise.allSettled returns every
   input's final outcome.

9. Promise.race observes the first
   settlement.

10. Promise.any observes the first
    fulfillment.

11. Promise.any rejects with
    AggregateError when all inputs
    reject.

12. Promise.all and Promise.allSettled
    preserve input ordering.

13. Promise combinators do not
    automatically invoke functions.

14. Async forEach does not await
    callback Promises.

15. Request waterfalls can create
    unnecessary latency.

16. Dependency graphs help identify
    concurrent opportunities.

17. Independent queries support
    independent server-state lifecycles.

18. Fault isolation enables partial
    application functionality.

19. Aggregate settlement is different
    from progressive result availability.

20. Concurrency limits control
    active operation counts.

21. Rate limits control operation
    frequency.

22. Backpressure prevents producers
    from overwhelming consumers.

23. Fixed batches can leave unused
    capacity while waiting for slow items.

24. Worker pools can reuse capacity
    as operations complete.

25. Asynchronous worker functions
    do not necessarily create threads.

26. Race conditions can occur in
    single-threaded JavaScript.

27. Cancellation and state correctness
    are separate responsibilities.

28. Request identity can prevent
    obsolete state updates.

29. Timeouts do not automatically
    cancel underlying work.

30. Concurrency does not provide
    transaction semantics.

31. Retry policies can amplify
    upstream resource consumption.

32. Performance improvements must
    be measured rather than assumed.

33. Controlled Promises support
    deterministic concurrency tests.

34. Large datasets require broader
    resource-management strategies.

35. Concurrency is an architectural
    decision involving dependencies,
    correctness, performance, and
    failure management.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Promises](promises.md)
- [Async/Await](async-await.md)
- [Event Loop](event-loop.md)
- [Map and Set](map-and-set.md)
- [Array Transformations](array-transformations.md)
- [Debouncing](debouncing.md)
- [Error Handling](error-handling.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Utility Types](../typescript/utility-types.md)
- [Unknown and Never](../typescript/unknown-and-never.md)

### React

- [Effect Cleanup](../react/effect-cleanup.md)
- `../react/stale-closures.md`
- `../react/custom-hooks.md`
- `../react/derived-state.md`

### Next.js

- `../nextjs/route-handlers.md`
- `../nextjs/server-client-boundaries.md`
- `../nextjs/server-only-modules.md`

### TanStack Query

- `../tanstack-query/query-keys.md`
- `../tanstack-query/independent-queries.md`
- `../tanstack-query/request-cancellation.md`
- `../tanstack-query/retry-strategies.md`
- `../tanstack-query/caching-and-freshness.md`
- `../tanstack-query/prefetching.md`
- `../tanstack-query/infinite-queries.md`

### API Engineering

- `../api-engineering/request-timeouts.md`
- `../api-engineering/rate-limiting.md`
- `../api-engineering/runtime-validation.md`
- `../api-engineering/structured-api-errors.md`
- `../api-engineering/api-boundaries.md`

### Architecture

- `../architecture/fault-isolation.md`
- `../architecture/separation-of-concerns.md`
- `../architecture/single-responsibility.md`
- `../architecture/architectural-decisions.md`

### Automated Testing

- `../testing/asynchronous-testing.md`
- `../testing/parameterized-testing.md`
- `../testing/boundary-value-analysis.md`
- `../testing/mocking.md`
- `../testing/regression-testing.md`

### Debugging

- `../debugging/asynchronous-debugging.md`
- `../debugging/network-inspection.md`
- `../debugging/ide-breakpoints.md`
- `../debugging/react-query-debugging.md`
- `../debugging/root-cause-analysis.md`

### SignalBoard Architecture Decisions

- [Independent Discover Queries](../../adr/0002-independent-discover-queries.md)
- [Discover API Boundary](../../adr/0003-discover-api-boundary.md)

Planned article paths will become
clickable links as the corresponding
articles are completed.

---

## 23. Official Documentation

### JavaScript Promises

- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [MDN — Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [MDN — Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
- [MDN — Promise.race](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race)
- [MDN — Promise.any](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any)
- [MDN — AggregateError](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError)
- [MDN — Using Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [MDN — Async Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)

### Cancellation and Networking

- [MDN — AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN — AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)
- [MDN — AbortSignal.any](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static)
- [MDN — AbortSignal.timeout](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static)
- [MDN — Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN — HTTP 429](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)
- [MDN — Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After)

### Concurrency and Streams

- [MDN — for await...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of)
- [MDN — Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)
- [MDN — Streams API Concepts](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Concepts)
- [MDN — Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers)
- [Node.js — Worker Threads](https://nodejs.org/api/worker_threads.html)
- [p-limit — Official Repository](https://github.com/sindresorhus/p-limit)

### React

- [React — useEffect](https://react.dev/reference/react/useEffect)
- [React — Synchronizing With Effects](https://react.dev/learn/synchronizing-with-effects)
- [React — State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React — Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)

### TanStack Query v5

- [Parallel Queries](https://tanstack.com/query/v5/docs/framework/react/guides/parallel-queries)
- [Dependent Queries](https://tanstack.com/query/v5/docs/framework/react/guides/dependent-queries)
- [Query Cancellation](https://tanstack.com/query/v5/docs/framework/react/guides/query-cancellation)
- [Query Retries](https://tanstack.com/query/v5/docs/framework/react/guides/query-retries)
- [Request Waterfalls](https://tanstack.com/query/v5/docs/framework/react/guides/request-waterfalls)
- [useQueries](https://tanstack.com/query/v5/docs/framework/react/reference/useQueries)
- [useSuspenseQueries](https://tanstack.com/query/v5/docs/framework/react/reference/useSuspenseQueries)

### TypeScript

- [TypeScript — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript — Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)

### Vitest

- [Vitest — Mocking](https://vitest.dev/guide/mocking)
- [Vitest — Mocking Timers](https://vitest.dev/guide/mocking/timers)
- [Vitest — vi API](https://vitest.dev/api/vi)
- [Vitest — Expect API](https://vitest.dev/api/expect)

---

## Article Review Checklist

- [x] Asynchronous concurrency defined.
- [x] Concurrency and parallelism distinguished.
- [x] Sequential execution explained.
- [x] Independent operations explained.
- [x] Dependent operations explained.
- [x] Request waterfalls documented.
- [x] Critical path explained.
- [x] Promise.all documented.
- [x] Promise.allSettled documented.
- [x] Promise.race documented.
- [x] Promise.any documented.
- [x] AggregateError explained.
- [x] Fail-fast behavior explained.
- [x] Result ordering documented.
- [x] Fault isolation explained.
- [x] Partial success documented.
- [x] Progressive rendering explained.
- [x] Bounded concurrency documented.
- [x] Batch processing explained.
- [x] Worker-pool implementation provided.
- [x] Rate limiting distinguished.
- [x] Backpressure explained.
- [x] Race conditions documented.
- [x] Request identity explained.
- [x] Cooperative cancellation documented.
- [x] Timeout limitations explained.
- [x] Independent TanStack Query lifecycles documented.
- [x] Side-effect and transaction limitations explained.
- [x] SignalBoard applications identified.
- [x] Execution flow diagrams included.
- [x] Architectural alternatives discussed.
- [x] Performance considerations documented.
- [x] Edge cases documented.
- [x] Debugging strategies provided.
- [x] Automated testing examples provided.
- [x] Professional applications identified.
- [x] Interview preparation included.
- [x] Independent exercises included.
- [x] Related engineering patterns identified.
- [x] Official documentation references provided.
- [ ] Exact SignalBoard source references verified.
- [ ] Exact SignalBoard test references verified.
- [ ] Illustrative implementations executed and verified.
- [ ] Official documentation links verified.
- [ ] Final technical review completed.

---

[Return to Handbook Home](../README.md)

[View Engineering Pattern Index](../engineering-pattern-index.md)

[View Engineering Knowledge Inventory](../knowledge-inventory.md)

[View Handbook Roadmap](../roadmap.md)
