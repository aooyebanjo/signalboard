
# Async/Await

> Understanding asynchronous function execution,
> Promise consumption, execution suspension, error
> propagation, concurrency, and asynchronous
> application architecture in JavaScript.

---

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Asynchronous Programming |
| Difficulty | Intermediate to Advanced |
| Professional Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Implemented |
| Documentation Status | Draft |
| SignalBoard Features | Technology, Developers, Locations, Analytics, Discover |
| Applicable Versions | Modern JavaScript, TypeScript, Next.js, TanStack Query v5 |
| Source Verification | Pending |

### Keywords

Async, await, Promise, asynchronous function,
execution suspension, continuation, microtask,
try, catch, finally, error propagation, concurrency,
sequential execution, parallel requests, fetch,
AbortController, race condition, Route Handler,
query function, asynchronous testing.

---

# Part A — Quick Engineering Reference

## 1. Definition

### Async

The async keyword declares an asynchronous function
that always returns a Promise.

If the function returns a normal value, its returned
Promise fulfills with that value.

If the function returns another Promise, its returned
Promise adopts the eventual outcome of that Promise.

If an uncaught error occurs inside the function,
its returned Promise rejects.

### Await

The await keyword suspends the continuation of an
async function until the awaited value is resolved
or rejected.

If the awaited Promise fulfills, await produces
its fulfillment value.

If the awaited Promise rejects, await throws its
rejection reason at the point where it is used.

### Async/Await

Async/await is JavaScript syntax for working with
Promise-based asynchronous operations in a manner
that resembles synchronous code.

It does not convert asynchronous operations into
synchronous operations.

It does not automatically create a separate thread.

---

## 2. Problem Statement

Modern applications frequently perform operations
whose results are not immediately available.

Examples include:

- Retrieving data from REST APIs.
- Querying databases.
- Reading files.
- Authenticating users.
- Parsing HTTP response bodies.
- Coordinating external services.
- Performing asynchronous validation.

Promise chaining provides a standardized mechanism
for coordinating these operations.

However, complex chains can become difficult to read,
especially when they contain:

- Conditional logic.
- Multiple dependent operations.
- Intermediate variables.
- Error handling.
- Resource cleanup.
- Early returns.

### Promise-Based Implementation

```javascript
function getDeveloperProfile(username) {
  return getDeveloper(username)
    .then((developer) => {
      return getRepositories(developer.username)
        .then((repositories) => {
          return {
            developer,
            repositories,
          };
        });
    });
}
```

### Async/Await Implementation

```javascript
async function getDeveloperProfile(username) {
  const developer = await getDeveloper(username);

  const repositories = await getRepositories(
    developer.username
  );

  return {
    developer,
    repositories,
  };
}
```

Both implementations return Promises.

The async/await implementation makes the relationship
between the operations more explicit.

---

## 3. When to Use Async/Await

Async/await is particularly useful when:

- Consuming Promise-returning APIs.
- Executing dependent asynchronous operations.
- Implementing API client functions.
- Writing Next.js Route Handlers.
- Retrieving data in Server Components.
- Implementing TanStack Query query functions.
- Parsing and validating external responses.
- Coordinating asynchronous error handling.
- Performing resource cleanup.
- Writing asynchronous automated tests.

Async/await is not mandatory when consuming Promises.

A direct Promise return or a short Promise chain
may sometimes be simpler.

---

## 4. Quick Implementation

### Basic Async Function

```javascript
async function getMessage() {
  return "Hello";
}

const result = getMessage();

console.log(result); // Promise
```

Although getMessage returns a string internally,
the caller receives a Promise.

The fulfillment value can be accessed using await:

```javascript
const message = await getMessage();

console.log(message); // Hello
```

Top-level await requires a supported module
environment.

Alternatively:

```javascript
getMessage().then(console.log);
```

### Awaiting an Asynchronous Operation

```javascript
function delay(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

async function execute() {
  console.log("Started");

  await delay(1000);

  console.log("Completed");
}

execute();
```

Expected output:

```text
Started
Completed
```

Completed is logged after approximately one second.

The surrounding async function is suspended while
waiting for the Promise.

Other JavaScript operations can continue executing.

### Basic Error Handling

```javascript
async function getData() {
  try {
    const response = await fetch("/api/data");

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Unable to retrieve data");

    throw error;
  }
}
```

The function handles errors locally for diagnostic
purposes and rethrows them so that the caller can
also handle the failure.

---

## 5. SignalBoard Implementation

Async/await is used throughout SignalBoard's
asynchronous data-fetching architecture.

The following examples illustrate engineering
patterns associated with the project.

### 5.1 Technology — Client API Function

```typescript
async function getStories(
  limit: number,
  offset: number,
  signal?: AbortSignal
) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  const response = await fetch(
    `/api/stories?${params.toString()}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Unable to retrieve stories");
  }

  const data: unknown = await response.json();

  return storiesResponseSchema.parse(data);
}
```

This example demonstrates four distinct stages:

1. Construct the request parameters.
2. Await the HTTP response.
3. Await JSON body parsing.
4. Validate the parsed data.

The function's Promise fulfills only after all
required processing completes successfully.

The schema is assumed to have been defined and
imported separately.

### 5.2 Technology — TanStack Query Integration

```typescript
function useStories(limit: number) {
  return useInfiniteQuery({
    queryKey: ["stories", limit],

    initialPageParam: 0,

    queryFn: ({ pageParam, signal }) =>
      getStories(limit, pageParam, signal),

    getNextPageParam: (
      lastPage,
      allPages,
      lastPageParam
    ) => {
      return lastPage.hasMore
        ? lastPageParam + limit
        : undefined;
    },
  });
}
```

The query function does not need to be declared async
because getStories already returns a Promise.

The example assumes that the response includes
a hasMore property.

TanStack Query consumes the returned Promise and
manages the corresponding query lifecycle.

Responsibilities remain separated:

- getStories performs the asynchronous operation.
- The query key identifies the cached resource.
- TanStack Query manages caching and query state.
- The component renders the resulting state.

### 5.3 Developers — Server-Side Data Fetching

```typescript
import "server-only";

async function getDeveloper(username: string) {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}`
  );

  if (!response.ok) {
    throw new Error(
      `GitHub returned ${response.status}`
    );
  }

  const data: unknown = await response.json();

  const validatedData = githubUserSchema.parse(data);

  return mapDeveloper(validatedData);
}
```

This illustrates the separation between:

- External API communication.
- HTTP status handling.
- Runtime validation.
- Response normalization.

The schema and mapping function are assumed to
exist in their respective modules.

Authentication, timeouts, and structured errors
are omitted here for clarity.

The server-only import prevents this module from
being imported into the client module graph.

The async keyword does not establish a server
boundary.

Async functions can exist in both client-side
and server-side JavaScript.

### 5.4 Developers — Dependent and Independent Requests

Suppose a developer profile must be retrieved before
its repository URL becomes available.

```typescript
const developer = await getDeveloper(username);

const repositories = await getRepositories(
  developer.repositoriesUrl
);
```

This is sequential execution because the second
operation depends on the first result.

If both operations require only the username,
they may be independent:

```typescript
const [developer, repositories] = await Promise.all([
  getDeveloper(username),
  getRepositoriesByUsername(username),
]);
```

The appropriate execution strategy depends on
the actual data dependencies.

Do not introduce sequential execution merely
because multiple await expressions are present.

### 5.5 Locations — Geographic Data Processing

```typescript
async function searchLocations(query: string) {
  const response = await fetch(
    createGeocodingUrl(query)
  );

  if (!response.ok) {
    throw new Error("Location search failed");
  }

  const data: unknown = await response.json();

  const validatedData =
    geocodingResponseSchema.parse(data);

  return validatedData.results.map(mapLocation);
}
```

Only the HTTP request and response body parsing
require asynchronous waiting in this example.

Schema validation and array mapping are synchronous
operations.

They do not require await unless their actual
implementations return Promises.

### 5.6 Analytics — Data Aggregation

```typescript
async function getAnalytics() {
  const [stories, developers] = await Promise.all([
    getStoryStatistics(),
    getDeveloperStatistics(),
  ]);

  return calculateAnalytics(stories, developers);
}
```

The asynchronous operations retrieve the required
data.

The calculation function performs synchronous
aggregation.

Keeping calculation logic separate from data
retrieval makes the calculation easier to test
independently.

This example is conceptual and does not establish
the actual data sources used by the Analytics feature.

### 5.7 Discover — Upstream Request Handling

A simplified version of the upstream request pattern:

```typescript
import "server-only";

async function fetchUpstream(
  url: string,
  signal?: AbortSignal
): Promise<unknown> {
  const timeoutSignal = AbortSignal.timeout(8000);

  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  const response = await fetch(url, {
    signal: combinedSignal,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Upstream returned ${response.status}`
    );
  }

  return await response.json();
}
```

This example combines:

- Async/await.
- HTTP response handling.
- Request cancellation.
- Request timeouts.
- Server-side execution.

The production implementation additionally handles
structured upstream errors and failure classification.

The timeout duration is a project-specific policy,
not a universal recommendation.

AbortSignal.any and AbortSignal.timeout require
appropriate runtime support.

### 5.8 Discover — Route Handler

```typescript
export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q");

    if (!query?.trim()) {
      return Response.json(
        {
          error: "Invalid search parameters",
        },
        {
          status: 400,
        }
      );
    }

    const results = await searchTechnology(
      query.trim(),
      1,
      request.signal
    );

    return Response.json(results);
  } catch (error) {
    return createDiscoverErrorResponse(error);
  }
}
```

The Route Handler awaits the asynchronous search
operation before constructing the HTTP response.

Notice the distinction between:

- Returning a successful HTTP response.
- Returning an unsuccessful HTTP response.
- Rejecting the Route Handler's Promise.

Returning Response.json with a status of 400
fulfills the function's Promise with a Response
object.

It does not reject the Promise.

The HTTP status communicates failure to the client.

The client-side API function must inspect that
status and throw when appropriate.

The example omits the complete request schema,
category selection, and response validation.

### 5.9 Discover — Aggregate Requests

```typescript
const [
  technologyResults,
  developerResults,
  locationResults,
] = await Promise.all([
  searchTechnology(query, 1, signal),
  searchDevelopers(query, 1, signal),
  searchLocations(query, signal),
]);
```

The three asynchronous operations are initiated
before awaiting the aggregate result.

If any operation rejects, await throws the
aggregate rejection reason.

The other operations are not automatically cancelled.

The Discover interface uses independent query
lifecycles where partial success is required.

### 5.10 Source Reference Areas

| Feature | Source Area | Verification |
|---|---|---|
| Technology | features/stories/api/ | Pending |
| Technology | app/api/stories/ | Pending |
| Developers | features/developers/api/ | Pending |
| Developers | app/api/developers/ | Pending |
| Locations | features/locations/api/ | Pending |
| Analytics | features/analytics/api/ | Pending |
| Discover | features/discover/api/ | Pending |
| Discover | features/discover/hooks/ | Pending |
| Discover | features/discover/utils/fetch-upstream.ts | Pending |
| Discover | app/api/discover/route.ts | Pending |
| Discover | app/api/discover/route.test.ts | Pending |

### Implementation Note

These examples are illustrative reconstructions
of engineering patterns associated with SignalBoard.

They are not verified excerpts from the current
repository.

Exact function signatures, query keys, schemas,
file paths, and test references must be verified
during the final handbook review.

---

## 6. Common Mistakes

### Mistake 1 — Forgetting That Async Functions Return Promises

```javascript
async function getNumber() {
  return 10;
}

const number = getNumber();

console.log(number + 5);
```

number is a Promise, not the number 10.

Correct:

```javascript
const number = await getNumber();

console.log(number + 5); // 15
```

### Mistake 2 — Forgetting Await

Incorrect:

```javascript
async function loadDeveloper() {
  const developer = getDeveloper("octocat");

  console.log(developer.username);
}
```

developer is a Promise.

Correct:

```javascript
async function loadDeveloper() {
  const developer = await getDeveloper("octocat");

  console.log(developer.username);
}
```

### Mistake 3 — Assuming Await Blocks the JavaScript Thread

```javascript
async function execute() {
  console.log("A");

  await Promise.resolve();

  console.log("B");
}

execute();

console.log("C");
```

Output:

```text
A
C
B
```

Await suspends the continuation of execute.

It does not prevent the surrounding synchronous
code from continuing.

### Mistake 4 — Unnecessary Sequential Requests

```javascript
const technology = await getTechnology();
const developers = await getDevelopers();
const locations = await getLocations();
```

If the operations are independent, this may
introduce unnecessary waiting.

Alternative:

```javascript
const [technology, developers, locations] =
  await Promise.all([
    getTechnology(),
    getDevelopers(),
    getLocations(),
  ]);
```

Concurrency should be selected according to
dependencies, resource limits, and failure semantics.

### Mistake 5 — Using Async Callbacks With forEach

Incorrect:

```javascript
await usernames.forEach(async (username) => {
  await getDeveloper(username);
});

console.log("Finished");
```

forEach does not await the Promises returned by
its callbacks.

Correct sequential implementation:

```javascript
for (const username of usernames) {
  await getDeveloper(username);
}

console.log("Finished");
```

Correct concurrent implementation:

```javascript
await Promise.all(
  usernames.map((username) => getDeveloper(username))
);

console.log("Finished");
```

### Mistake 6 — Swallowing Errors

```typescript
async function getData() {
  try {
    return await fetchData();
  } catch (error) {
    console.error(error);
  }
}
```

If fetchData rejects, the catch block completes
normally.

The returned Promise fulfills with undefined.

Correct when failure must propagate:

```typescript
async function getData() {
  try {
    return await fetchData();
  } catch (error) {
    console.error(error);

    throw error;
  }
}
```

This distinction is important when TanStack Query
is responsible for handling failed operations.

### Mistake 7 — Returning a Promise Inside Try Without Await

```javascript
async function loadData() {
  try {
    return fetchData();
  } catch (error) {
    console.error("Caught locally", error);
  }
}
```

If fetchData returns a Promise that rejects later,
the local catch block does not catch that rejection.

Correct when local handling is required:

```javascript
async function loadData() {
  try {
    return await fetchData();
  } catch (error) {
    console.error("Caught locally", error);

    throw error;
  }
}
```

Returning a Promise directly is not inherently
incorrect.

The distinction matters when the surrounding
try/catch/finally must observe its settlement.

### Mistake 8 — Assuming Await Makes Fetch Throw for HTTP Errors

```javascript
const response = await fetch("/api/data");
```

An HTTP 404 or 500 response does not normally
cause fetch to reject.

Check the HTTP status explicitly:

```javascript
if (!response.ok) {
  throw new Error(`HTTP ${response.status}`);
}
```

### Mistake 9 — Awaiting Synchronous Operations Unnecessarily

```javascript
const total = await numbers.reduce(
  (sum, number) => sum + number,
  0
);
```

The reduce operation is synchronous in this example.

Await does not move the calculation to a background
thread.

It introduces an unnecessary asynchronous
continuation.

Prefer:

```javascript
const total = numbers.reduce(
  (sum, number) => sum + number,
  0
);
```

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Async Functions and Promise Return Values

Consider three asynchronous functions:

```javascript
async function first() {
  return 10;
}

async function second() {
  return Promise.resolve(20);
}

async function third() {
  throw new Error("Failed");
}
```

| Function | Promise Outcome |
|---|---|
| first() | Fulfills with 10 |
| second() | Fulfills with 20 |
| third() | Rejects with Error |

The async keyword establishes a Promise-based
return contract.

### 7.2 TypeScript Return Types

```typescript
async function getNumber(): Promise<number> {
  return 10;
}
```

The explicit return type describes the fulfillment
value through Promise<number>.

TypeScript can also infer the return type:

```typescript
async function getNumber() {
  return 10;
}
```

The inferred return type is Promise<number>.

### 7.3 Awaited Utility Type

```typescript
async function getDeveloper() {
  return {
    id: 1,
    username: "octocat",
  };
}

type DeveloperPromise = ReturnType<typeof getDeveloper>;

type Developer = Awaited<DeveloperPromise>;
```

DeveloperPromise represents:

```typescript
Promise<{
  id: number;
  username: string;
}>
```

Developer represents:

```typescript
{
  id: number;
  username: string;
}
```

Awaited models the type obtained by recursively
unwrapping Promise-like values.

This is useful when deriving types from asynchronous
functions, including test fixtures and API utilities.

### 7.4 Execution Context and Suspension

An async function begins executing synchronously
when invoked.

It continues until it encounters an await,
returns, or throws.

When it reaches await, the function's continuation
is suspended.

The caller can continue executing other code.

When the awaited value becomes available, the
continuation is scheduled for execution.

This does not mean the function remains actively
executing on the call stack while waiting.

### 7.5 Microtasks

```javascript
async function execute() {
  console.log("Inside before await");

  await Promise.resolve();

  console.log("Inside after await");
}

console.log("Outside before");

execute();

console.log("Outside after");
```

Output:

```text
Outside before
Inside before await
Outside after
Inside after await
```

The continuation after await executes through
Promise-related microtask scheduling.

Even awaiting an already fulfilled Promise
introduces asynchronous continuation.

### 7.6 Awaiting Non-Promise Values

```javascript
async function execute() {
  const value = await 10;

  console.log(value);
}
```

This is valid JavaScript.

Await normalizes the value through Promise
resolution semantics.

The continuation still executes asynchronously.

Await should generally be reserved for values
whose asynchronous nature is relevant to the
implementation.

### 7.7 Closures and Async Functions

```javascript
async function loadDeveloper(username) {
  const developer = await getDeveloper(username);

  console.log(username);

  return developer;
}
```

The function retains access to its local bindings
across suspension and resumption.

Nested callbacks can also retain access to
surrounding bindings through closures.

```javascript
function createLoader(username) {
  return async function load() {
    const developer = await getDeveloper(username);

    return developer;
  };
}
```

The returned async function retains access to
username from the factory's lexical environment.

Closures preserve lexical access.

Async/await coordinates asynchronous continuation.

### 7.8 Asynchronous Versus Concurrent Versus Parallel

| Concept | Meaning |
|---|---|
| Asynchronous | An operation can complete later without requiring the caller to wait synchronously |
| Concurrent | Multiple operations make progress during overlapping periods |
| Parallel | Multiple operations execute simultaneously |

These terms are related but not interchangeable.

Async/await does not automatically introduce
concurrency or parallel execution.

Concurrency depends on how operations are initiated
and coordinated.

Parallel execution depends on the runtime and
underlying execution resources.

---

## 8. How Async/Await Works

Consider:

```javascript
async function calculate() {
  console.log("A");

  const value = await Promise.resolve(10);

  console.log("B");

  return value * 2;
}

console.log("Start");

const result = calculate();

result.then(console.log);

console.log("End");
```

Expected output:

```text
Start
A
End
B
20
```

### Step 1 — Execute Synchronous Caller Code

Start is logged.

### Step 2 — Invoke the Async Function

calculate begins executing synchronously.

A is logged.

### Step 3 — Encounter Await

The awaited Promise is already fulfilled with 10.

However, the continuation after await is scheduled
asynchronously.

calculate returns control to the caller.

The caller receives the Promise representing
calculate's eventual result.

### Step 4 — Register the Result Handler

```javascript
result.then(console.log);
```

A fulfillment handler is registered.

### Step 5 — Complete the Current Synchronous Execution

End is logged.

### Step 6 — Resume the Async Function

The continuation executes.

value receives 10.

B is logged.

### Step 7 — Return the Final Value

```javascript
return value * 2;
```

The Promise returned by calculate fulfills with 20.

### Step 8 — Execute the Registered Handler

The fulfillment handler executes and logs 20.

### Execution Diagram

```mermaid
flowchart TD
    A["Caller invokes async function"]
    A --> B["Function executes synchronously"]
    B --> C["Encounter await"]
    C --> D["Suspend function continuation"]
    D --> E["Caller continues execution"]
    C --> F["Awaited value settles"]
    F --> G["Schedule continuation"]
    G --> H["Resume async function"]
    H --> I["Return value or throw error"]
    I --> J["Settle returned Promise"]
```

The diagram is a conceptual representation.

The exact internal implementation is managed
by the JavaScript engine.

---

## 9. Detailed Implementation Patterns

### 9.1 Sequential Execution

```typescript
async function loadProfile(userId: number) {
  const user = await getUser(userId);

  const permissions = await getPermissions(user.id);

  return {
    user,
    permissions,
  };
}
```

The second operation depends on the first result.

Sequential execution is appropriate.

### 9.2 Concurrent Execution

```typescript
async function loadDashboard() {
  const [summary, activity, notifications] =
    await Promise.all([
      getSummary(),
      getActivity(),
      getNotifications(),
    ]);

  return {
    summary,
    activity,
    notifications,
  };
}
```

The operations are initiated before awaiting
their combined outcome.

This can reduce total waiting time when the
operations are independent.

### 9.3 Initiating Promises Before Awaiting Them

```javascript
const technologyPromise = getTechnology();

const developerPromise = getDevelopers();

const [technology, developers] = await Promise.all([
  technologyPromise,
  developerPromise,
]);
```

The operations begin when their respective
functions are invoked.

Promise.all coordinates their eventual outcomes.

Await is not responsible for starting the operations.

### 9.4 Partial Success With Promise.allSettled

```typescript
async function loadSources() {
  const results = await Promise.allSettled([
    getTechnology(),
    getDevelopers(),
    getLocations(),
  ]);

  return results.map((result) => {
    if (result.status === "fulfilled") {
      return {
        success: true,
        data: result.value,
      };
    }

    return {
      success: false,
      error: result.reason,
    };
  });
}
```

Promise.allSettled waits for every input to settle.

The resulting status property allows TypeScript
to narrow each outcome to its corresponding
fulfilled or rejected representation.

This is an example of discriminated-union
type narrowing.

Production error responses should normalize
unknown rejection reasons before exposing them
to consumers.

### 9.5 Conditional Asynchronous Execution

```typescript
async function loadDeveloper(
  username: string,
  includeRepositories: boolean
) {
  const developer = await getDeveloper(username);

  if (!includeRepositories) {
    return {
      developer,
      repositories: [],
    };
  }

  const repositories = await getRepositories(username);

  return {
    developer,
    repositories,
  };
}
```

Async/await works naturally with conditional
statements and early returns.

### 9.6 Error Handling With Try/Catch

```typescript
async function loadData() {
  try {
    const result = await fetchData();

    return result;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error.message);
    }

    throw error;
  }
}
```

A rejected awaited Promise behaves like a thrown
error at the await expression.

The surrounding catch block can handle it.

The catch variable should be treated as unknown
until its type is established.

### 9.7 Error Translation

```typescript
class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);

    this.name = "ApiError";
  }
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new ApiError(
      "Request failed",
      response.status
    );
  }

  return response.json();
}
```

This pattern translates an unsuccessful HTTP
response into an application-level error.

The consuming layer can distinguish API errors
from network errors or validation errors.

### 9.8 Error Wrapping With Cause

```typescript
async function getDeveloperProfile(username: string) {
  try {
    return await getDeveloper(username);
  } catch (error) {
    throw new Error(
      "Unable to retrieve developer profile",
      {
        cause: error,
      }
    );
  }
}
```

The cause property preserves the original failure
for diagnostic purposes.

Avoid wrapping errors unnecessarily when the
original error already provides the required
classification and context.

### 9.9 Returning a Promise Versus Returning an Awaited Promise

Consider:

```typescript
async function first() {
  return fetchData();
}

async function second() {
  return await fetchData();
}
```

Both functions return Promises that normally
produce the same eventual result.

The important differences appear when local
error handling or cleanup is involved.

#### Direct Promise Return

```typescript
async function first() {
  try {
    return fetchData();
  } catch (error) {
    console.log("Caught locally");

    throw error;
  }
}
```

The catch can handle a synchronous exception
thrown while calling fetchData.

It does not catch a later rejection of the
returned Promise.

#### Awaited Promise Return

```typescript
async function second() {
  try {
    return await fetchData();
  } catch (error) {
    console.log("Caught locally");

    throw error;
  }
}
```

The function waits for settlement within the
try block.

A rejection can therefore be caught locally.

#### Engineering Guideline

Use return await when the current function
must handle the asynchronous failure or wait
for completion before cleanup.

A direct Promise return is appropriate when
no local settlement handling is required.

Do not assume return await is inherently
a performance anti-pattern.

Modern JavaScript engines optimize asynchronous
execution, and return await may also improve
async stack traces.

### 9.10 Cleanup With Finally

```typescript
async function executeOperation() {
  setLoading(true);

  try {
    return await performOperation();
  } finally {
    setLoading(false);
  }
}
```

The finally block executes after the awaited
operation fulfills or rejects.

Compare:

```typescript
async function executeOperation() {
  setLoading(true);

  try {
    return performOperation();
  } finally {
    setLoading(false);
  }
}
```

In the second implementation, finally can execute
before the returned Promise settles.

This may reset the loading state prematurely.

This example assumes the function owns the
loading lifecycle.

When TanStack Query manages fetching, prefer
its existing query-state properties rather
than duplicating them unnecessarily.

### 9.11 Cancellation With AbortController

```typescript
async function search(
  query: string,
  signal: AbortSignal
) {
  const params = new URLSearchParams({
    q: query,
  });

  const response = await fetch(
    `/api/search?${params.toString()}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

const controller = new AbortController();

const request = search("react", controller.signal);

controller.abort();

try {
  await request;
} catch (error) {
  if (controller.signal.aborted) {
    console.log("Request cancelled");
  } else {
    throw error;
  }
}
```

Async/await does not provide cancellation itself.

AbortController communicates cancellation to
operations that support AbortSignal.

The awaited fetch or body-reading operation
can reject in response to cancellation.

Cancellation must be supported by the underlying
operation.

### 9.12 Request Timeouts

```typescript
async function fetchWithTimeout(
  url: string,
  timeoutMs: number
) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}
```

The timeout signal allows the operation to
be aborted when the configured duration expires.

The signal can also affect response body
consumption.

Timeouts should be classified separately from
user-initiated cancellation when application
behavior requires that distinction.

### 9.13 TanStack Query Query Functions

```typescript
function useDeveloper(username: string) {
  return useQuery({
    queryKey: ["developer", username],

    queryFn: ({ signal }) =>
      getDeveloper(username, signal),

    enabled: username.trim().length > 0,
  });
}
```

The query function returns the Promise produced
by getDeveloper.

It does not require an additional async wrapper.

The following implementation is also valid:

```typescript
queryFn: async ({ signal }) => {
  const developer = await getDeveloper(
    username,
    signal
  );

  return developer;
}
```

The additional async function may be useful
if further processing or local error handling
is required.

### 9.14 Async Server Components

```tsx
export default async function DeveloperPage() {
  const developer = await getDeveloper("octocat");

  return (
    <section>
      <h1>{developer.username}</h1>
    </section>
  );
}
```

Next.js supports asynchronous Server Components.

A Server Component can directly import and await
a server-only data-fetching function.

It does not need to make an HTTP request to its
own Route Handler merely to access that function.

Client Components cannot directly import modules
marked server-only.

They can consume server data through an appropriate
boundary, such as a Route Handler or serializable
props passed from a Server Component.

### 9.15 Async Functions Inside Client Components

```tsx
"use client";

function SearchButton() {
  async function handleSearch() {
    try {
      const results = await searchDevelopers("react");

      console.log(results);
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <button onClick={handleSearch}>
      Search
    </button>
  );
}
```

Client Components can contain asynchronous
event handlers and utility functions.

However, the Client Component itself should not
be declared as an async component in the Next.js
App Router.

The restriction applies to the component function,
not every function declared within it.

### 9.16 Async Operations Inside useEffect

Incorrect:

```typescript
useEffect(async () => {
  const data = await fetchData();

  setData(data);
}, []);
```

An effect callback must return either:

- Nothing.
- A cleanup function.

An async function returns a Promise.

Therefore, an async effect callback does not
satisfy the effect contract.

Correct:

```typescript
useEffect(() => {
  const controller = new AbortController();

  async function loadData() {
    try {
      const data = await fetchData(controller.signal);

      if (!controller.signal.aborted) {
        setData(data);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(
          error instanceof Error
            ? error.message
            : "Unexpected error"
        );
      }
    }
  }

  void loadData();

  return () => {
    controller.abort();
  };
}, []);
```

The effect callback remains synchronous.

The nested async function performs the asynchronous
operation.

The cleanup function communicates cancellation.

This example assumes fetchData is a stable imported
function and supports AbortSignal.

Reactive dependencies must be included when used.

For server-state fetching, TanStack Query often
provides a more appropriate abstraction than
manually implementing this lifecycle.

---

## 10. Execution Flow

### 10.1 Async Function Suspension

```mermaid
sequenceDiagram
    participant C as Caller
    participant A as Async Function
    participant P as Awaited Promise
    participant M as Microtask Processing

    C->>A: Invoke function
    A->>A: Execute synchronous statements
    A->>P: Await Promise
    Note over A: Continuation suspended
    A-->>C: Return pending Promise
    C->>C: Continue synchronous execution
    P->>M: Schedule continuation after settlement
    M->>A: Resume function
    A->>A: Process fulfillment value
    A-->>C: Returned Promise fulfills
```

### 10.2 Rejection and Error Propagation

```mermaid
flowchart TD
    A["Invoke async function"]
    A --> B["Await asynchronous operation"]
    B --> C{"Promise outcome"}
    C -->|Fulfilled| D["Continue with value"]
    C -->|Rejected| E["Throw rejection reason"]
    E --> F{"Local catch available?"}
    F -->|Yes| G["Handle or rethrow"]
    F -->|No| H["Reject async function Promise"]
    G --> I{"Recovered?"}
    I -->|Yes| J["Fulfill with fallback value"]
    I -->|No| H
    D --> K["Fulfill with returned value"]
```

### 10.3 SignalBoard Request Lifecycle

```mermaid
sequenceDiagram
    participant UI as Client Component
    participant TQ as TanStack Query
    participant CA as Client API
    participant RH as Route Handler
    participant SA as Server Adapter
    participant UP as External API

    UI->>TQ: Subscribe to query
    TQ->>CA: Execute query function
    CA->>RH: Await application HTTP request
    RH->>SA: Await server data function
    SA->>UP: Await external HTTP request
    UP-->>SA: External HTTP response
    SA->>SA: Await JSON parsing
    SA->>SA: Validate and normalize
    SA-->>RH: Return normalized data
    RH-->>CA: Return HTTP response
    CA->>CA: Check response status
    CA->>CA: Await JSON parsing
    CA-->>TQ: Return validated data
    TQ-->>UI: Notify query observers
```

Each layer has its own execution context and
Promise lifecycle.

The client and server do not share the same
Promise object across the HTTP boundary.

### 10.4 Cancellation Across React Effect Executions

```mermaid
sequenceDiagram
    participant R as React
    participant A as Effect A
    participant B as Effect B
    participant FA as Request A
    participant FB as Request B

    R->>A: Execute effect for query A
    A->>FA: Start and await request

    Note over R: Query changes

    R->>A: Execute cleanup
    A->>FA: Signal cancellation
    R->>B: Execute effect for query B
    B->>FB: Start and await new request

    FA-->>A: Reject if cancellation is observed
    A->>A: Ignore expected cancellation
    FB-->>B: Fulfill with new data
    B->>R: Update state
```

Each effect execution owns its controller.

Cleanup of the previous execution does not
automatically cancel the replacement execution.

---

## 11. When Not to Use Async/Await

### 11.1 Pure Synchronous Calculations

Unnecessary:

```typescript
async function calculateTotal(values: number[]) {
  return values.reduce(
    (sum, value) => sum + value,
    0
  );
}
```

Prefer:

```typescript
function calculateTotal(values: number[]) {
  return values.reduce(
    (sum, value) => sum + value,
    0
  );
}
```

An async function introduces a Promise-based
return contract.

Do not introduce that contract when the operation
is naturally synchronous and no asynchronous
interface is required.

### 11.2 Simple Promise Forwarding

```typescript
async function getData() {
  return await fetchData();
}
```

If no additional processing or local handling
is required, this may be sufficient:

```typescript
function getData() {
  return fetchData();
}
```

These implementations can differ in Promise
identity and synchronous exception behavior.

Choose the simpler implementation when those
differences are irrelevant to the required contract.

### 11.3 Continuous Event Streams

Async/await with a single Promise represents
a one-time eventual outcome.

For repeated events, consider:

- Event listeners.
- Subscriptions.
- Streams.
- Async iterators.
- WebSocket message handlers.

Async iterators can themselves be consumed
using for await...of.

### 11.4 CPU-Intensive Operations

Async/await does not automatically move expensive
calculations away from the JavaScript thread.

Consider Web Workers, worker threads, server-side
processing, or database aggregation when appropriate.

### 11.5 Existing Lifecycle Abstractions

Avoid manually implementing loading, caching,
retries, and cancellation when an existing library
already owns those responsibilities.

In SignalBoard, TanStack Query manages much of
the server-state lifecycle.

---

## 12. Architectural Alternatives

### 12.1 Async/Await Versus Promise Chaining

Promise chaining:

```typescript
function getDeveloper(username: string) {
  return fetch(createDeveloperUrl(username))
    .then((response) => {
      if (!response.ok) {
        throw new Error("Request failed");
      }

      return response.json();
    })
    .then((data) => developerSchema.parse(data));
}
```

Async/await:

```typescript
async function getDeveloper(username: string) {
  const response = await fetch(
    createDeveloperUrl(username)
  );

  if (!response.ok) {
    throw new Error("Request failed");
  }

  const data: unknown = await response.json();

  return developerSchema.parse(data);
}
```

| Consideration | Promise Chaining | Async/Await |
|---|---|---|
| Result consumption | then handlers | await expressions |
| Error handling | catch handlers | try/catch |
| Cleanup | finally method | finally block |
| Intermediate variables | Handler scopes | Ordinary local variables |
| Conditional logic | May require additional nesting | Standard control flow |
| Underlying mechanism | Promises | Promises |

Both approaches remain valid.

### 12.2 Sequential Versus Concurrent Execution

| Consideration | Sequential | Concurrent |
|---|---|---|
| Data dependencies | Suitable for dependent operations | Suitable for independent operations |
| Resource pressure | Usually lower | Potentially higher |
| Total waiting time | Can accumulate | Can overlap |
| Failure behavior | Later operations may not start | Other operations may already be running |
| Implementation | Repeated await | Promise combinators or coordination |

### 12.3 Aggregate Requests Versus Independent Queries

Aggregate request:

```typescript
const results = await Promise.all([
  getTechnology(),
  getDevelopers(),
  getLocations(),
]);
```

Independent queries:

```typescript
const technology = useTechnologyQuery();

const developers = useDeveloperQuery();

const locations = useLocationQuery();
```

An aggregate operation provides one combined
completion or failure.

Independent queries provide separate lifecycles,
cache entries, and error states.

The Discover interface uses independent queries
where partial success and fault isolation are
important.

### 12.4 Manual Async State Versus TanStack Query

Manual state management may require:

- Loading state.
- Error state.
- Data state.
- Request cancellation.
- Race-condition prevention.
- Retry logic.
- Cache management.
- Refetching behavior.

TanStack Query provides abstractions for many
of these requirements.

Async/await remains useful inside the query
functions that perform the underlying operations.

### 12.5 Direct Server Calls Versus Route Handlers

A Server Component can directly await a
server-only function.

A Client Component generally requires an
appropriate client-server communication boundary
to initiate server-side data retrieval.

A Route Handler provides an HTTP interface
for that purpose.

The choice depends on:

- Where the consumer executes.
- Whether browser-driven refetching is required.
- Credential protection.
- Cache and rendering requirements.
- API reuse.
- Application architecture.

Async/await works on both sides of the boundary.

---

## 13. Trade-offs and Limitations

### Advantages

- Readable asynchronous control flow.
- Natural use of conditional statements.
- Familiar try/catch/finally syntax.
- Clear intermediate variable ownership.
- Straightforward sequential operations.
- Integration with Promise combinators.
- Compatibility with TypeScript.
- Convenient asynchronous testing.

### Limitations

- Can encourage unnecessary sequential execution.
- Does not automatically cancel operations.
- Does not automatically prevent race conditions.
- Does not automatically handle HTTP errors.
- Does not provide caching or retries.
- Does not create background threads.
- Can introduce unnecessary asynchronous boundaries.
- Errors may be swallowed by incorrect catch blocks.

### Architectural Consideration

Async/await improves the expression of asynchronous
logic.

It does not replace architectural decisions about
state ownership, concurrency, validation, caching,
error handling, or cancellation.

---

## 14. Performance Considerations

### 14.1 Avoid Request Waterfalls

A request waterfall occurs when operations wait
for previous operations unnecessarily.

```typescript
const technology = await getTechnology();

const developers = await getDevelopers();

const locations = await getLocations();
```

If all three operations are independent, the
waiting periods may accumulate.

Alternative:

```typescript
const [technology, developers, locations] =
  await Promise.all([
    getTechnology(),
    getDevelopers(),
    getLocations(),
  ]);
```

This allows the operations to overlap.

### 14.2 Illustrative Execution Durations

Assume:

| Operation | Duration |
|---|---|
| Technology | 200 ms |
| Developers | 800 ms |
| Locations | 400 ms |

Sequential execution:

```text
Technology:  0–200 ms
Developers:  200–1000 ms
Locations:   1000–1400 ms

Total: approximately 1400 ms
```

Concurrent execution:

```text
Technology:  0–200 ms
Developers:  0–800 ms
Locations:   0–400 ms

Total: approximately 800 ms
```

These are illustrative durations, not measured
SignalBoard performance results.

### 14.3 Avoid Unbounded Concurrency

```typescript
await Promise.all(
  thousandsOfIds.map((id) => getRecord(id))
);
```

This may initiate more operations than the
application or upstream service can efficiently
support.

Potential consequences include:

- Rate-limit violations.
- Network contention.
- Excessive memory usage.
- Connection exhaustion.
- Increased server load.

### 14.4 Basic Batched Concurrency

```typescript
async function processInBatches<T, R>(
  items: T[],
  batchSize: number,
  process: (item: T) => Promise<R>
): Promise<R[]> {
  if (
    !Number.isSafeInteger(batchSize) ||
    batchSize <= 0
  ) {
    throw new Error("Invalid batch size");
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
      batch.map(process)
    );

    results.push(...batchResults);
  }

  return results;
}
```

Each batch executes concurrently.

The next batch begins after the current batch
fulfills.

The output preserves the original input order.

Limitations:

- A slow operation delays the next batch.
- A rejected operation rejects the overall function.
- Remaining operations in the current batch
  are not automatically cancelled.
- Concurrency is bounded, but requests per second
  are not necessarily bounded.

A worker-pool or rate-limiting abstraction may
be more appropriate for advanced requirements.

### 14.5 Avoid Redundant Await Expressions

```typescript
const result = await calculateTotal(values);
```

If calculateTotal is synchronous, await introduces
an unnecessary continuation.

However, do not remove await from genuinely
asynchronous operations merely to reduce the
number of await expressions.

### 14.6 Async Does Not Eliminate CPU Blocking

```javascript
async function calculate() {
  let total = 0;

  for (let index = 0; index < 100000000; index++) {
    total += index;
  }

  return total;
}
```

The calculation executes synchronously within
the async function.

It can still block the JavaScript thread.

### 14.7 Caching and Request Deduplication

Async/await does not automatically cache results.

```typescript
await getDeveloper("octocat");

await getDeveloper("octocat");
```

Both invocations may initiate separate requests.

TanStack Query can reuse cached results and
deduplicate appropriate in-flight requests
according to query identity and lifecycle.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Awaiting a Rejected Promise

```javascript
async function execute() {
  await Promise.reject(new Error("Failed"));

  console.log("Completed");
}
```

Completed is not logged.

The async function's Promise rejects.

A caller must handle that rejection appropriately.

### 15.2 Throwing Before the First Await

```javascript
async function execute() {
  throw new Error("Invalid operation");
}
```

Even though the error occurs before any await,
the caller receives a rejected Promise.

```javascript
execute().catch(console.error);
```

### 15.3 Synchronous Try/Catch Around an Unawaited Async Function

Incorrect:

```javascript
try {
  execute();
} catch (error) {
  console.error(error);
}
```

The async function returns a rejected Promise.

The synchronous catch does not handle that rejection.

Correct:

```javascript
try {
  await execute();
} catch (error) {
  console.error(error);
}
```

Alternatively:

```javascript
execute().catch(console.error);
```

### 15.4 Returning From Finally

```javascript
async function execute() {
  try {
    return 10;
  } finally {
    return 20;
  }
}

console.log(await execute()); // 20
```

A return inside finally overrides the previous
return value.

It can also suppress an earlier error.

Avoid returning from finally unless overriding
the previous outcome is explicitly intended.

### 15.5 Throwing From Finally

```javascript
async function execute() {
  try {
    return 10;
  } finally {
    throw new Error("Cleanup failed");
  }
}
```

The async function rejects with the cleanup error.

Cleanup failures may replace the original
operation outcome.

Design resource cleanup carefully when preserving
the original error is important.

### 15.6 Async Array Mapping

```typescript
const developers = usernames.map(
  async (username) => {
    return getDeveloper(username);
  }
);
```

developers is an array of Promises.

Correct:

```typescript
const developers = await Promise.all(
  usernames.map((username) => getDeveloper(username))
);
```

### 15.7 Async Array Filtering

Incorrect:

```typescript
const activeUsers = users.filter(async (user) => {
  return await isActive(user.id);
});
```

filter expects a synchronous truthy or falsy result.

An async callback returns a Promise object,
which is truthy.

Consequently, the filter does not evaluate
the eventual boolean values.

Correct:

```typescript
const activeFlags = await Promise.all(
  users.map((user) => isActive(user.id))
);

const activeUsers = users.filter(
  (_, index) => activeFlags[index]
);
```

The asynchronous checks complete before
synchronous filtering occurs.

### 15.8 Async Array Reduction

```typescript
const total = await ids.reduce(
  async (previousTotalPromise, id) => {
    const previousTotal = await previousTotalPromise;

    const value = await getValue(id);

    return previousTotal + value;
  },
  Promise.resolve(0)
);
```

This implementation establishes a sequential
Promise chain.

A for...of loop may be easier to understand:

```typescript
let total = 0;

for (const id of ids) {
  total += await getValue(id);
}
```

If the operations are independent:

```typescript
const values = await Promise.all(
  ids.map((id) => getValue(id))
);

const total = values.reduce(
  (sum, value) => sum + value,
  0
);
```

### 15.9 Race Conditions

```typescript
async function handleSearch(query: string) {
  const results = await search(query);

  setResults(results);
}
```

Suppose handleSearch is invoked for two queries:

```typescript
handleSearch("react");

handleSearch("typescript");
```

If the React request completes after the
TypeScript request, it may overwrite the
newer results.

Await preserves ordering within one function
invocation.

It does not guarantee ordering across separate
function invocations.

Possible solutions include:

- Request cancellation.
- Request identifiers.
- Ignoring obsolete results.
- Correct query key design.
- Appropriate server-state management.

### 15.10 Preventing Obsolete State Updates

```typescript
let latestRequestId = 0;

async function handleSearch(query: string) {
  const requestId = ++latestRequestId;

  const results = await search(query);

  if (requestId === latestRequestId) {
    setResults(results);
  }
}
```

Only the most recently initiated request can
commit its successful result.

The request identifier does not cancel older
network operations.

The identifier must be scoped to the appropriate
search instance.

In React, a ref can preserve the identifier
across renders without introducing shared
module-level state.

Errors and loading states also require protection
from obsolete operations in a complete implementation.

### 15.11 Rejection Before a Later Await

Avoid:

```typescript
const first = getTechnology();

const second = getDevelopers();

const technology = await first;

const developers = await second;
```

If second rejects before execution reaches
await second, the host may report an unhandled
rejection.

If first rejects, execution may never reach
await second.

Prefer coordinating the Promises immediately:

```typescript
const [technology, developers] = await Promise.all([
  getTechnology(),
  getDevelopers(),
]);
```

### 15.12 Async Function Identity

```javascript
const original = Promise.resolve(10);

async function getPromise() {
  return original;
}

console.log(getPromise() === original); // false
```

The async function returns its own Promise.

That Promise adopts the original Promise's outcome.

Identical eventual values do not imply identical
Promise object references.

### 15.13 Top-Level Await

```javascript
const configuration = await loadConfiguration();

export { configuration };
```

Top-level await is supported in compatible
JavaScript module environments.

It can delay the evaluation of dependent modules.

Use it deliberately because asynchronous module
initialization can affect startup behavior and
dependency relationships.

### 15.14 Async Generators and for await...of

```javascript
async function* generateValues() {
  yield await Promise.resolve(1);

  yield await Promise.resolve(2);

  yield await Promise.resolve(3);
}

for await (const value of generateValues()) {
  console.log(value);
}
```

Output:

```text
1
2
3
```

An async generator can produce multiple
asynchronous values over time.

Unlike a single Promise, it supports a sequence
of results.

This is useful for streams, paginated processing,
and asynchronous iteration.

---

## 16. Debugging and Troubleshooting

### 16.1 Common Symptoms

| Symptom | Possible Cause |
|---|---|
| Variable contains a Promise | Missing await |
| Property access returns undefined | Promise used as resolved data |
| Catch block does not execute | Promise was not awaited or returned into the handled chain |
| Loading ends too early | Direct Promise return inside try/finally |
| Requests execute slowly | Unnecessary sequential awaits |
| API error treated as success | Missing response.ok check |
| Query reports unexpected success | Error swallowed by catch |
| Array contains Promises | Async map results not awaited |
| Async filter retains every item | Promise objects treated as truthy |
| Search displays obsolete data | Race condition |
| Request remains pending | Underlying Promise never settles |
| UI becomes unresponsive | Synchronous CPU-intensive operation |
| Unhandled rejection warning | Rejection handler missing or attached too late |

### 16.2 Debugging Workflow

1. Identify the async function.
2. Inspect its declared or inferred return type.
3. Locate every await expression.
4. Determine which operations are asynchronous.
5. Determine which operations are dependent.
6. Verify the awaited values.
7. Inspect HTTP response status codes.
8. Inspect runtime validation results.
9. Trace rejected Promises into catch blocks.
10. Verify whether errors are rethrown or recovered.
11. Inspect finally and cleanup behavior.
12. Investigate overlapping function invocations.
13. Verify cancellation and retry behavior.
14. Add regression tests for identified failures.

### 16.3 Debugging With IDE Breakpoints

```typescript
async function getDeveloper(username: string) {
  const url = `/api/developers/${username}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data: unknown = await response.json();

  const developer = developerSchema.parse(data);

  return developer;
}
```

Recommended breakpoint locations:

1. Before URL construction.
2. Before fetch.
3. After the awaited fetch.
4. Inside the unsuccessful response branch.
5. After JSON parsing.
6. Before schema validation.
7. Before the final return.

Inspect:

- Function arguments.
- Local variables.
- Request URL.
- Response status.
- Parsed data.
- Validated data.
- Error objects.
- Async call stacks.

### 16.4 Inspecting Pending Promises

```typescript
const request = getDeveloper("octocat");

console.log(request);

const developer = await request;

console.log(developer);
```

The first log displays a Promise object.

The second displays its fulfillment value.

Debugger and console representations may vary
between runtimes.

Some developer tools display object properties
when expanded rather than preserving a complete
snapshot at logging time.

### 16.5 Browser Network Inspection

Use the Network panel to inspect:

- Request initiation.
- Request URL and parameters.
- HTTP status.
- Response body.
- Request duration.
- Cancellation.
- Overlapping requests.
- Repeated requests.

The Network panel helps distinguish function
invocation from actual network communication.

A function may execute without initiating a new
HTTP request when caching or deduplication is involved.

### 16.6 TanStack Query Debugging

Inspect:

- queryKey
- status
- fetchStatus
- isPending
- isFetching
- isError
- failureCount
- dataUpdatedAt
- staleTime

Remember that a pending asynchronous operation
does not necessarily mean no cached data exists.

A query can retain usable data while a background
refetch is in progress.

### 16.7 Debugging Concurrent Operations

```typescript
async function loadDashboard() {
  console.time("dashboard");

  try {
    return await Promise.all([
      getTechnology(),
      getDevelopers(),
      getLocations(),
    ]);
  } finally {
    console.timeEnd("dashboard");
  }
}
```

This measures the aggregate operation duration.

It does not independently measure each request.

If Promise.all rejects early, the measurement
ends at aggregate rejection rather than when
every underlying operation settles.

Use individual instrumentation or network timing
when investigating individual operations.

---

## 17. Automated Testing

Async functions should be tested through their
observable fulfillment values, rejection reasons,
side effects, and execution ordering.

### 17.1 Illustrative API Utility

```typescript
export async function fetchJson(
  url: string,
  signal?: AbortSignal
): Promise<unknown> {
  const response = await fetch(url, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}
```

The utility intentionally omits application-specific
runtime schema validation.

### 17.2 Testing Successful Fulfillment

```typescript
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { fetchJson } from "./fetch-json";

describe("fetchJson", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns parsed JSON", async () => {
    // Arrange
    const expected = {
      username: "octocat",
    };

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(expected), {
        status: 200,
      })
    );

    vi.stubGlobal("fetch", fetchMock);

    // Act
    const result = await fetchJson(
      "/api/developers/octocat"
    );

    // Assert
    expect(result).toEqual(expected);
  });
});
```

### 17.3 Testing Rejected Promises

Add inside the same describe block:

```typescript
it("rejects for an unsuccessful HTTP response", async () => {
  // Arrange
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(null, {
      status: 404,
    })
  );

  vi.stubGlobal("fetch", fetchMock);

  // Act and Assert
  await expect(
    fetchJson("/api/developers/unknown")
  ).rejects.toThrow("HTTP 404");
});
```

The assertion must be awaited or returned.

Otherwise, the test may finish before the
asynchronous assertion completes.

### 17.4 Testing Network Errors

```typescript
it("propagates network errors", async () => {
  // Arrange
  const fetchMock = vi.fn().mockRejectedValue(
    new Error("Network unavailable")
  );

  vi.stubGlobal("fetch", fetchMock);

  // Act and Assert
  await expect(
    fetchJson("/api/stories")
  ).rejects.toThrow("Network unavailable");
});
```

### 17.5 Testing Signal Forwarding

```typescript
it("forwards the cancellation signal to fetch", async () => {
  // Arrange
  const controller = new AbortController();

  const fetchMock = vi.fn().mockResolvedValue(
    new Response("[]", {
      status: 200,
    })
  );

  vi.stubGlobal("fetch", fetchMock);

  // Act
  await fetchJson(
    "/api/stories",
    controller.signal
  );

  // Assert
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/stories",
    {
      signal: controller.signal,
    }
  );
});
```

This test verifies signal forwarding.

It does not establish that the underlying
operation actually responds to cancellation.

### 17.6 Testing Active Cancellation

```typescript
it("propagates an active cancellation rejection", async () => {
  // Arrange
  const controller = new AbortController();

  const fetchMock = vi.fn(
    (_url: string, options?: RequestInit) => {
      return new Promise<Response>((_, reject) => {
        const signal = options?.signal;

        if (!signal) {
          reject(new Error("Missing signal"));
          return;
        }

        if (signal.aborted) {
          reject(signal.reason);
          return;
        }

        signal.addEventListener(
          "abort",
          () => reject(signal.reason),
          { once: true }
        );
      });
    }
  );

  vi.stubGlobal("fetch", fetchMock);

  // Act
  const request = fetchJson(
    "/api/stories",
    controller.signal
  );

  expect(fetchMock).toHaveBeenCalledTimes(1);

  const assertion = expect(request).rejects.toMatchObject({
    name: "AbortError",
  });

  controller.abort();

  // Assert
  await assertion;
});
```

The mock models an operation that observes
AbortSignal.

The test verifies cancellation propagation through
the utility.

It does not execute a real network request.

### 17.7 Testing Return Await and Local Error Handling

```typescript
it("catches a rejected awaited operation locally", async () => {
  // Arrange
  const operation = vi.fn().mockRejectedValue(
    new Error("Operation failed")
  );

  const handleError = vi.fn();

  async function execute() {
    try {
      return await operation();
    } catch (error) {
      handleError(error);

      throw error;
    }
  }

  // Act and Assert
  await expect(execute()).rejects.toThrow(
    "Operation failed"
  );

  expect(handleError).toHaveBeenCalledTimes(1);
});
```

### 17.8 Testing Cleanup After Completion

```typescript
it("runs cleanup after the awaited operation settles", async () => {
  // Arrange
  let resolveOperation!: (value: number) => void;

  const operation = new Promise<number>((resolve) => {
    resolveOperation = resolve;
  });

  const cleanup = vi.fn();

  async function execute() {
    try {
      return await operation;
    } finally {
      cleanup();
    }
  }

  // Act
  const result = execute();

  // Assert intermediate state
  expect(cleanup).not.toHaveBeenCalled();

  // Act
  resolveOperation(100);

  // Assert final state
  await expect(result).resolves.toBe(100);

  expect(cleanup).toHaveBeenCalledTimes(1);
});
```

This test uses a controlled Promise instead
of an arbitrary timer.

It verifies the relationship between operation
settlement and cleanup execution.

### 17.9 Testing Sequential Execution

```typescript
it("waits for the first operation before starting the second", async () => {
  // Arrange
  let resolveFirst!: (value: number) => void;

  const first = vi.fn(
    () =>
      new Promise<number>((resolve) => {
        resolveFirst = resolve;
      })
  );

  const second = vi.fn().mockResolvedValue("Completed");

  async function execute() {
    const value = await first();

    return second(value);
  }

  // Act
  const result = execute();

  // Assert intermediate state
  expect(first).toHaveBeenCalledTimes(1);

  expect(second).not.toHaveBeenCalled();

  // Act
  resolveFirst(10);

  // Assert final state
  await expect(result).resolves.toBe("Completed");

  expect(second).toHaveBeenCalledWith(10);
});
```

### 17.10 Testing Concurrent Initiation

```typescript
it("initiates independent operations before either settles", async () => {
  // Arrange
  let resolveFirst!: (value: string) => void;
  let resolveSecond!: (value: string) => void;

  const first = vi.fn(
    () =>
      new Promise<string>((resolve) => {
        resolveFirst = resolve;
      })
  );

  const second = vi.fn(
    () =>
      new Promise<string>((resolve) => {
        resolveSecond = resolve;
      })
  );

  async function execute() {
    return Promise.all([
      first(),
      second(),
    ]);
  }

  // Act
  const result = execute();

  // Assert intermediate state
  expect(first).toHaveBeenCalledTimes(1);

  expect(second).toHaveBeenCalledTimes(1);

  // Act
  resolveSecond("Second");

  resolveFirst("First");

  // Assert final state
  await expect(result).resolves.toEqual([
    "First",
    "Second",
  ]);
});
```

The intermediate assertions verify that both
operations were initiated before either settled.

The final assertion verifies result ordering.

### 17.11 Testing Guidelines

- Await or return asynchronous assertions.
- Test both fulfillment and rejection.
- Distinguish HTTP errors from network errors.
- Verify error propagation.
- Verify cleanup on success and failure.
- Use controlled Promises to test ordering.
- Avoid arbitrary waiting periods.
- Test cancellation behavior separately.
- Restore mocked dependencies.
- Verify observable application behavior.
- Distinguish mocked behavior from real integration.

The examples are standalone educational tests.

They have not been executed against the current
SignalBoard repository.

---

## 18. Professional Use Cases

### 18.1 Enterprise API Clients

Async/await is useful when implementing reusable
API functions that perform:

- Request construction.
- Authentication.
- HTTP communication.
- Response parsing.
- Runtime validation.
- Error translation.

### 18.2 Dashboard Applications

Independent resources can be loaded concurrently
or managed through independent queries.

The appropriate architecture depends on whether
partial success and progressive rendering are
required.

### 18.3 Authentication Workflows

```typescript
const session = await authenticate(credentials);

const permissions = await getPermissions(
  session.userId
);
```

The permissions request depends on the
authentication result.

Sequential execution is appropriate.

### 18.4 Search Interfaces

Search interfaces require careful coordination
of asynchronous requests.

Relevant engineering concerns include:

- Debouncing.
- Request cancellation.
- Race-condition prevention.
- Query identity.
- Loading states.
- Background refetching.
- Error recovery.

### 18.5 Server-Side Aggregation

A Next.js Route Handler can retrieve information
from multiple upstream services and normalize
their responses into one application contract.

Async/await provides readable control flow
for this orchestration.

### 18.6 Large Dataset Processing

When processing large datasets, asynchronous
operations may require:

- Batching.
- Bounded concurrency.
- Pagination.
- Streaming.
- Database-side aggregation.
- Background workers.

Async/await coordinates the operations but does
not automatically solve resource constraints.

### 18.7 Automated Testing

Async/await allows tests to express asynchronous
Arrange-Act-Assert workflows clearly.

Controlled Promises can verify intermediate
states, ordering, cancellation, and cleanup
without relying on arbitrary delays.

### Transferable Engineering Principle

When implementing an asynchronous operation,
determine:

- What initiates the operation?
- What Promise represents its outcome?
- Which values must be awaited?
- Which operations depend on earlier results?
- Which operations can overlap?
- What constitutes failure?
- Where should errors be handled?
- Who owns cancellation?
- Who owns loading and cache state?
- How will obsolete results be prevented?
- How will the behavior be tested?

These questions apply beyond React, Next.js,
and SignalBoard.

---

## 19. Interview Preparation

### Question 1 — What does the async keyword do?

<details>
<summary>View answer</summary>

The async keyword declares a function that
always returns a Promise.

Normal return values become fulfillment values.

Uncaught errors become rejection reasons.

Returned Promises are adopted by the async
function's returned Promise.

</details>

### Question 2 — What does await do?

<details>
<summary>View answer</summary>

Await suspends the continuation of an async
function until the awaited value is resolved
or rejected.

It produces the fulfillment value or throws
the rejection reason.

It does not block the entire JavaScript thread.

</details>

### Question 3 — Does an async function execute asynchronously from the beginning?

<details>
<summary>View answer</summary>

No.

An async function begins executing synchronously
when invoked.

Its continuation becomes asynchronous when it
encounters await.

The function always returns a Promise regardless
of whether it contains an await expression.

</details>

### Question 4 — What happens when an async function throws an error?

<details>
<summary>View answer</summary>

If the error is not handled inside the function,
the Promise returned by the async function rejects
with that error.

This applies even when the error occurs before
the first await.

</details>

### Question 5 — Does await work with non-Promise values?

<details>
<summary>View answer</summary>

Yes.

Await can consume ordinary values and thenables.

Ordinary values are normalized through Promise
resolution semantics.

The continuation after await still executes
asynchronously.

</details>

### Question 6 — What is the difference between return Promise and return await Promise?

<details>
<summary>View answer</summary>

Both can produce the same eventual fulfillment
value or rejection reason.

However, return await allows a surrounding
try/catch to observe asynchronous rejection.

It also ensures a surrounding finally block
executes after the awaited operation settles.

A direct Promise return does not wait for
settlement within the current function's
try/catch/finally.

</details>

### Question 7 — Can try/catch handle an async function that is not awaited?

<details>
<summary>View answer</summary>

A synchronous try/catch does not normally catch
the rejection of an unawaited async function.

The function returns a Promise.

The caller must await it inside the try block
or attach a rejection handler.

</details>

### Question 8 — What is the difference between sequential and concurrent awaits?

<details>
<summary>View answer</summary>

Sequential awaits can cause one operation to
complete before the next operation is initiated.

Concurrent execution initiates independent
operations before awaiting their combined outcome.

Promise.all is commonly used to coordinate
concurrent operations.

</details>

### Question 9 — Why does async forEach not wait for its callbacks?

<details>
<summary>View answer</summary>

forEach invokes its callbacks but does not
consume their returned Promises.

It returns undefined.

Use for...of for sequential asynchronous
iteration or Promise.all with map for concurrent
operations.

</details>

### Question 10 — Does async/await prevent race conditions?

<details>
<summary>View answer</summary>

No.

Await controls execution order within an individual
async function invocation.

Separate invocations can overlap and complete
in a different order.

Cancellation, request identifiers, query keys,
or other coordination mechanisms may be required.

</details>

### Question 11 — Why should an effect callback not be async?

<details>
<summary>View answer</summary>

A React effect callback must return either
nothing or a cleanup function.

An async function always returns a Promise.

Declare an asynchronous function inside the
effect and invoke it while keeping the effect
callback synchronous.

</details>

### Question 12 — Can Client Components contain async functions?

<details>
<summary>View answer</summary>

Yes.

Client Components can contain asynchronous event
handlers and utility functions.

However, the Client Component itself should not
be declared as an async component in the Next.js
App Router.

Async Server Components are supported.

</details>

### Question 13 — Does async establish a server-client boundary?

<details>
<summary>View answer</summary>

No.

Async functions can execute in both client-side
and server-side JavaScript.

Next.js module boundaries, use client directives,
and server-only restrictions determine the
appropriate execution environment.

</details>

### Question 14 — Does async/await create another thread?

<details>
<summary>View answer</summary>

No.

Async/await coordinates asynchronous continuation.

Synchronous CPU-intensive operations inside
async functions can still block the JavaScript
thread.

Workers or other processing mechanisms are
required when separate execution resources
are necessary.

</details>

### Question 15 — Why must response.ok be checked after awaiting fetch?

<details>
<summary>View answer</summary>

Fetch generally fulfills with a Response object
even when the HTTP status indicates failure.

Checking response.ok allows the application
to translate unsuccessful HTTP responses into
appropriate application errors.

</details>

### Question 16 — Does await cancel an operation when it is no longer needed?

<details>
<summary>View answer</summary>

No.

Await only consumes an eventual result.

Cancellation requires cooperation from the
underlying operation, commonly through
AbortController and AbortSignal.

</details>

### Question 17 — Must a TanStack Query query function be declared async?

<details>
<summary>View answer</summary>

No.

A query function can directly return an existing
Promise.

The important requirement is that it returns
valid query data or throws or rejects when the
operation fails.

An async wrapper is useful when additional
asynchronous processing is required.

</details>

### Question 18 — What is the TypeScript Awaited utility type?

<details>
<summary>View answer</summary>

Awaited models the type obtained by unwrapping
Promise-like values.

For example, Awaited<Promise<string>> is string.

It is useful when deriving resolved data types
from asynchronous functions.

</details>

---

## 20. Independent Practice Exercises

### Exercise 1 — Predict Execution Order

```javascript
console.log("A");

async function execute() {
  console.log("B");

  await Promise.resolve();

  console.log("C");
}

execute();

console.log("D");
```

<details>
<summary>View answer</summary>

```text
A
B
D
C
```

The function begins synchronously.

Its continuation after await executes
asynchronously.

</details>

### Exercise 2 — Predict Error Handling

```javascript
async function fail() {
  throw new Error("Failed");
}

async function execute() {
  try {
    return fail();
  } catch (error) {
    return "Recovered";
  }
}

execute()
  .then(console.log)
  .catch((error) => console.log(error.message));
```

<details>
<summary>View answer</summary>

```text
Failed
```

The direct Promise return does not allow
the local catch block to handle the later
Promise rejection.

Changing return fail() to return await fail()
would allow the local catch block to return
Recovered.

</details>

### Exercise 3 — Predict Cleanup Ordering

```javascript
async function execute() {
  try {
    return Promise.resolve("Result");
  } finally {
    console.log("Cleanup");
  }
}

execute().then(console.log);

console.log("Outside");
```

<details>
<summary>View answer</summary>

```text
Cleanup
Outside
Result
```

The finally block executes synchronously before
the function returns control to the caller.

The Promise fulfillment handler executes
asynchronously.

</details>

### Exercise 4 — Correct an Async Filter

```typescript
const validUsers = users.filter(async (user) => {
  return await validateUser(user.id);
});
```

Requirements:

- Explain why the implementation is incorrect.
- Implement concurrent validation.
- Filter the original array using the results.
- Preserve input order.
- Handle validation failures appropriately.

### Exercise 5 — Multi-Source API Aggregator

Implement:

```typescript
async function loadDashboardData()
```

Requirements:

- Retrieve three independent resources.
- Implement sequential retrieval.
- Implement concurrent retrieval.
- Implement partial-success retrieval.
- Compare failure semantics.
- Preserve resource identity.
- Add automated tests for successful and failed
  operations.

### Exercise 6 — Cancellable API Client

Implement:

```typescript
async function fetchJson(
  url: string,
  signal?: AbortSignal
): Promise<unknown>
```

Requirements:

- Check HTTP response status.
- Parse JSON asynchronously.
- Propagate network errors.
- Propagate JSON parsing errors.
- Support cancellation.
- Distinguish cancellation from ordinary failures.
- Test signal forwarding and active cancellation.

### Exercise 7 — Bounded Concurrency

Implement:

```typescript
async function processInBatches<T, R>(
  items: T[],
  batchSize: number,
  process: (item: T) => Promise<R>
): Promise<R[]>
```

Requirements:

- Reject invalid batch sizes.
- Process independent items concurrently
  within each batch.
- Do not initiate the next batch until the
  current batch fulfills.
- Preserve input order.
- Handle an empty input array.
- Verify behavior when an operation rejects.
- Test that the concurrency limit is respected.

### Exercise 8 — Diagnose a Search Race Condition

```typescript
async function searchUsers(query: string) {
  setLoading(true);

  try {
    const users = await getUsers(query);

    setUsers(users);
  } finally {
    setLoading(false);
  }
}
```

Investigate:

- What happens when multiple invocations overlap?
- Can an older request overwrite newer results?
- Can an older request reset loading prematurely?
- How could request identifiers solve the problem?
- How could AbortController help?
- How would TanStack Query change the architecture?

These exercises are available for future independent
revision and are not prerequisites for continuing
through the handbook.

---

## 21. Key Takeaways

1. Async functions always return Promises.

2. Normal return values become fulfillment values.

3. Uncaught errors become rejection reasons.

4. Async functions begin executing synchronously.

5. Await suspends the surrounding continuation,
   not the entire JavaScript thread.

6. Await can consume Promises, thenables, and
   ordinary values.

7. Continuations after await execute asynchronously.

8. Awaiting a rejected Promise throws its
   rejection reason.

9. Try/catch can handle rejected awaited operations.

10. Returning a Promise directly is different from
    awaiting it inside try/catch/finally.

11. Finally can override previous return values
    or errors.

12. Sequential execution is appropriate when
    operations have data dependencies.

13. Independent operations can execute concurrently.

14. Promise.all does not automatically cancel
    remaining operations.

15. Async array callbacks require careful handling.

16. Async/await does not automatically prevent
    race conditions.

17. Cancellation requires an explicit mechanism.

18. Async/await does not establish a server boundary.

19. Server Components can directly await
    server-only functions.

20. Client Components can contain async event
    handlers but should not themselves be async
    components in the Next.js App Router.

21. TanStack Query query functions can directly
    return existing Promises.

22. Async/await does not automatically create
    background threads.

23. Runtime validation and HTTP error handling
    remain necessary.

24. Correct asynchronous architecture requires
    deliberate decisions about dependencies,
    concurrency, cancellation, errors, and
    resource ownership.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Promises](promises.md)
- [Event Loop](event-loop.md)
- [Asynchronous Concurrency](asynchronous-concurrency.md)
- [Array Transformation](array-transformations.md)
- [Error Handling](error-handling.md)
- [Debouncing](debouncing.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Utility Types](../typescript/utility-types.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)

### React

- [Effect Cleanup](../react/effect-cleanup.md)
- `../react/stale-closures.md`
- `../react/custom-hooks.md`
- `../react/derived-state.md`

### Next.js

- `../nextjs/server-client-boundaries.md`
- `../nextjs/server-only-modules.md`
- `../nextjs/route-handlers.md`
- `../nextjs/static-vs-dynamic-rendering.md`

### TanStack Query

- `../tanstack-query/query-keys.md`
- `../tanstack-query/caching-and-freshness.md`
- `../tanstack-query/request-cancellation.md`
- `../tanstack-query/retry-strategies.md`
- `../tanstack-query/infinite-queries.md`
- `../tanstack-query/independent-queries.md`

### API Engineering

- `../api-engineering/http-semantics.md`
- `../api-engineering/runtime-validation.md`
- `../api-engineering/request-timeouts.md`
- `../api-engineering/structured-api-errors.md`
- `../api-engineering/rate-limiting.md`

### Architecture

- `../architecture/separation-of-concerns.md`
- `../architecture/fault-isolation.md`
- `../architecture/adapter-pattern.md`

### Automated Testing

- `../testing/asynchronous-testing.md`
- `../testing/arrange-act-assert.md`
- `../testing/mocking.md`
- `../testing/route-handler-testing.md`
- `../testing/regression-testing.md`

### Debugging

- `../debugging/asynchronous-debugging.md`
- `../debugging/ide-breakpoints.md`
- `../debugging/network-inspection.md`
- `../debugging/react-query-debugging.md`

Planned article paths will become clickable links
as the corresponding articles are completed.

---

## 23. Official Documentation

### JavaScript

- [MDN — Async Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN — Await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)
- [MDN — Using Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [MDN — Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [MDN — Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
- [MDN — Try/Catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch)
- [MDN — for await...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of)
- [MDN — Async Generator Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function*)
- [ECMAScript Language Specification](https://tc39.es/ecma262/)

### Web APIs

- [MDN — Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN — AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN — AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)
- [MDN — Microtask Guide](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide)

### TypeScript

- [TypeScript — Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

### React

- [React — useEffect](https://react.dev/reference/react/useEffect)
- [React — Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [React — State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)

### Next.js

- [Next.js — Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js — Fetching Data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Next.js — Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Next.js — No Async Client Component](https://nextjs.org/docs/messages/no-async-client-component)

### TanStack Query

- [Query Functions](https://tanstack.com/query/latest/docs/framework/react/guides/query-functions)
- [Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [Parallel Queries](https://tanstack.com/query/latest/docs/framework/react/guides/parallel-queries)
- [Dependent Queries](https://tanstack.com/query/latest/docs/framework/react/guides/dependent-queries)

### Vitest

- [Vitest Expect API](https://vitest.dev/api/expect)
- [Vitest Mocking](https://vitest.dev/guide/mocking)
- [Vitest Mocking Timers](https://vitest.dev/guide/mocking/timers)

---

## Article Review Checklist

- [x] Definition documented.
- [x] Async function return behavior explained.
- [x] Await suspension explained.
- [x] Promise relationship documented.
- [x] Sequential and concurrent execution explained.
- [x] Error propagation documented.
- [x] Return versus return await explained.
- [x] Try/catch/finally behavior documented.
- [x] Cancellation patterns included.
- [x] React integration explained.
- [x] Next.js integration explained.
- [x] TanStack Query integration explained.
- [x] SignalBoard applications identified.
- [x] Execution flow diagrams included.
- [x] Common mistakes documented.
- [x] Architectural alternatives discussed.
- [x] Performance considerations documented.
- [x] Edge cases identified.
- [x] Debugging strategies documented.
- [x] Automated testing examples provided.
- [x] Professional applications identified.
- [x] Interview questions and answers included.
- [x] Independent exercises included.
- [x] Related engineering patterns identified.
- [x] Official documentation references provided.
- [ ] Exact SignalBoard source references verified.
- [ ] Exact SignalBoard test references verified.
- [ ] Illustrative code examples executed and verified.
- [ ] Official documentation links verified.
- [ ] Final technical review completed.

---

[Return to Handbook Home](../README.md)

[View Engineering Pattern Index](../engineering-pattern-index.md)

[View Engineering Knowledge Inventory](../knowledge-inventory.md)

[View Handbook Roadmap](../roadmap.md)
