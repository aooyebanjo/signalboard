
# Promises

> Understanding asynchronous operation results,
> promise states, resolution, rejection, chaining,
> composition, and error propagation in JavaScript.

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
| Applicable Versions | Modern JavaScript, TanStack Query v5 |
| Source Verification | Pending |

### Keywords

Promise, asynchronous programming, pending, fulfilled,
rejected, settled, resolved, then, catch, finally,
executor, microtask, promise chaining, error propagation,
Promise.all, Promise.allSettled, Promise.race,
Promise.any, fetch, async/await, AbortController.

---

# Part A — Quick Engineering Reference

## 1. Definition

A Promise is a JavaScript object representing the
eventual completion or failure of an operation and
its resulting value or rejection reason.

A Promise provides a standardized mechanism for
consuming the result of an operation that may not
be immediately available.

Promises allow developers to register handlers that
execute when an operation fulfills or rejects.

### Important Distinction

A Promise represents the result of an operation.

It does not necessarily perform the operation itself.

For example, fetch initiates an HTTP request and
returns a Promise representing the eventual response.

---

## 2. Problem Statement

Many software operations cannot provide their results
immediately.

Examples include:

- HTTP requests.
- Database queries.
- File operations.
- Timers.
- External service integrations.
- Authentication requests.
- Background processing.

Applications need mechanisms to:

- Receive eventual results.
- Handle asynchronous failures.
- Execute dependent operations in sequence.
- Coordinate independent operations.
- Prevent deeply nested callbacks.
- Propagate errors consistently.

Promises provide a composable abstraction for
managing these requirements.

### Callback-Based Implementation

```javascript
getUser(userId, (error, user) => {
  if (error) {
    handleError(error);
    return;
  }

  getOrders(user.id, (error, orders) => {
    if (error) {
      handleError(error);
      return;
    }

    getOrderDetails(orders[0].id, (error, details) => {
      if (error) {
        handleError(error);
        return;
      }

      displayDetails(details);
    });
  });
});
```

As dependent operations increase, callback-based
implementations can become difficult to maintain.

This is commonly referred to as callback hell.

### Promise-Based Implementation

Assuming each API function returns a Promise:

```javascript
getUser(userId)
  .then((user) => getOrders(user.id))
  .then((orders) => getOrderDetails(orders[0].id))
  .then(displayDetails)
  .catch(handleError);
```

Promises provide a flatter execution structure
and centralized error propagation.

These examples assume that at least one order exists.
Production code must handle empty results.

---

## 3. When to Use Promises

Promises are appropriate when:

- An operation completes asynchronously.
- A result becomes available later.
- Multiple asynchronous operations must be coordinated.
- Errors must propagate through dependent operations.
- An API requires a Promise-returning function.
- A reusable asynchronous abstraction is required.

Modern JavaScript APIs frequently return Promises.

Examples include:

- fetch()
- response.json()
- navigator.clipboard.writeText()
- crypto.subtle.digest()
- Dynamic import()
- TanStack Query query functions
- Promise-based database clients

Developers should normally consume an existing
Promise rather than unnecessarily wrapping it
inside another Promise.

---

## 4. Quick Implementation

### Creating a Promise

```javascript
const promise = new Promise((resolve, reject) => {
  const successful = true;

  if (successful) {
    resolve("Operation completed");
  } else {
    reject(new Error("Operation failed"));
  }
});
```

### Consuming a Promise

```javascript
promise
  .then((result) => {
    console.log(result);
  })
  .catch((error) => {
    console.error(error.message);
  })
  .finally(() => {
    console.log("Operation finished");
  });
```

Expected output:

```text
Operation completed
Operation finished
```

### Responsibilities

| Method | Responsibility |
|---|---|
| resolve | Resolves the Promise with a value or another thenable |
| reject | Rejects the Promise with a reason |
| then | Registers fulfillment and optional rejection handlers |
| catch | Registers a rejection handler |
| finally | Registers a handler that executes after settlement |

### Delayed Promise

```javascript
function delay(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

delay(1000).then(() => {
  console.log("Delay completed");
});
```

The Promise remains pending until the timer callback
invokes resolve.

The timer is responsible for scheduling the operation.

The Promise represents its eventual completion.

---

## 5. SignalBoard Implementation

Promises are fundamental to the data-fetching
architecture used throughout SignalBoard.

### 5.1 Technology — Fetching Stories

Illustrative implementation:

```typescript
async function getStories(limit: number) {
  const response = await fetch(
    `/api/stories?limit=${limit}`
  );

  if (!response.ok) {
    throw new Error("Unable to retrieve stories");
  }

  return response.json();
}
```

Although this implementation uses async/await,
it remains Promise-based.

The following operations return Promises:

- fetch()
- response.json()
- getStories()

The async keyword guarantees that getStories
returns a Promise.

If an error is thrown, the returned Promise rejects.

### 5.2 Technology — TanStack Query Integration

```typescript
function useStories(limit: number) {
  return useQuery({
    queryKey: ["stories", limit],

    queryFn: () => getStories(limit),
  });
}
```

This is a simplified query example.

The actual Technology story list uses infinite
queries to accumulate pages.

TanStack Query consumes the Promise returned
by the query function.

When the Promise fulfills, TanStack Query can
store the returned data in its cache.

When the Promise rejects, TanStack Query handles
the failure according to its retry configuration
and query lifecycle.

### Query Execution Flow

```mermaid
flowchart TD
    A[Component renders] --> B[TanStack Query]
    B --> C[Execute query function when fetching is required]
    C --> D[Return Promise]
    D --> E{Promise outcome}
    E -->|Fulfilled| F[Store returned data]
    E -->|Rejected| G[Evaluate retry policy]
    G --> H{Retry permitted?}
    H -->|Yes| C
    H -->|No| I[Expose query error]
    F --> J[Notify query observers]
    I --> J
```

The Promise lifecycle and the TanStack Query
lifecycle are related but are not identical.

A query may retain previously fetched data while
another Promise representing a background fetch
remains pending.

### 5.3 Developers — GitHub API Integration

Illustrative implementation:

```typescript
async function getDeveloper(username: string) {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}`
  );

  if (!response.ok) {
    throw new Error(`GitHub returned ${response.status}`);
  }

  const data: unknown = await response.json();

  return developerSchema.parse(data);
}
```

This example assumes developerSchema has already
been defined and imported.

There are multiple potential failure points:

1. The HTTP request may fail.
2. The server may return an unsuccessful status.
3. JSON parsing may fail.
4. Runtime schema validation may fail.

Any uncaught error causes the Promise returned
by getDeveloper to reject.

### 5.4 Locations — External API Integration

A geographic search operation can involve:

- Constructing request parameters.
- Executing an external HTTP request.
- Parsing the response.
- Validating the external data.
- Mapping geographic records into application models.

The asynchronous function returns a Promise
representing the complete operation.

Successful HTTP communication alone does not
guarantee successful application-level processing.

### 5.5 Discover — Concurrent Requests

A simplified representation of the aggregate
Discover API operation:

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

Promise.all coordinates multiple independent
asynchronous operations.

It fulfills when all input Promises fulfill.

It rejects when an input Promise rejects.

The returned values preserve input order,
regardless of completion order.

### 5.6 Discover — Independent Queries

The Discover All-category interface uses independent
queries to support partial success and fault isolation.

Conceptually:

```typescript
const technologyQuery = useDiscoverInfinite({
  category: "technology",
  query,
});

const developerQuery = useDiscoverInfinite({
  category: "developers",
  query,
});

const locationQuery = useDiscover({
  category: "locations",
  query,
});
```

Each query manages its own asynchronous operation,
data, error state, and retry lifecycle.

If the developer query fails, successful technology
and location results can remain usable.

This demonstrates an important architectural
distinction:

- Promise.all coordinates a combined result.
- Independent queries manage independent resource
  lifecycles.

### 5.7 Source Reference Areas

| Feature | Source Area | Verification |
|---|---|---|
| Technology | features/stories/api/ | Pending |
| Technology | app/api/stories/ | Pending |
| Developers | features/developers/api/ | Pending |
| Locations | features/locations/api/ | Pending |
| Analytics | features/analytics/api/ | Pending |
| Discover | features/discover/api/ | Pending |
| Discover | features/discover/hooks/ | Pending |
| Discover | features/discover/utils/fetch-upstream.ts | Pending |
| Discover | app/api/discover/route.ts | Pending |
| Discover | app/api/discover/route.test.ts | Pending |

### Implementation Note

The examples are illustrative reconstructions based
on the project's engineering patterns.

They are not verified excerpts from the current
SignalBoard repository.

Exact signatures, query keys, paths, and associated
tests require source verification.

---

## 6. Common Mistakes

### Mistake 1 — Forgetting to Return a Promise

Incorrect:

```javascript
getUser()
  .then((user) => {
    getOrders(user.id);
  })
  .then((orders) => {
    console.log(orders);
  });
```

The first then callback does not return getOrders.

Consequently, the next Promise fulfills with undefined
without waiting for the orders request to complete.

Correct:

```javascript
getUser()
  .then((user) => {
    return getOrders(user.id);
  })
  .then((orders) => {
    console.log(orders);
  });
```

Alternatively:

```javascript
getUser()
  .then((user) => getOrders(user.id))
  .then(console.log);
```

Returning the Promise connects the asynchronous
operation to the surrounding chain.

### Mistake 2 — Assuming fetch Rejects on HTTP Errors

Incorrect:

```javascript
fetch("/api/developers/octocat")
  .then((response) => response.json())
  .then(console.log)
  .catch(console.error);
```

fetch does not normally reject merely because
the server returns HTTP 404 or HTTP 500.

Correct:

```javascript
fetch("/api/developers/octocat")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
  })
  .then(console.log)
  .catch(console.error);
```

HTTP failure and Promise rejection are different
concepts.

The application must translate unsuccessful HTTP
responses into rejected Promises when appropriate.

### Mistake 3 — Unintentionally Swallowing Errors

```javascript
getDeveloper("octocat")
  .catch((error) => {
    console.error(error);
  })
  .then((developer) => {
    console.log(developer);
  });
```

The catch callback completes normally and returns
undefined.

The Promise returned by catch therefore fulfills
with undefined.

The following then callback executes.

If the intention is to preserve the failure:

```javascript
getDeveloper("octocat")
  .catch((error) => {
    console.error(error);

    throw error;
  });
```

Logging an error does not automatically propagate it.

### Mistake 4 — Unnecessary Promise Wrapping

Incorrect or unnecessarily complicated:

```javascript
function getData() {
  return new Promise((resolve, reject) => {
    fetch("/api/data")
      .then(resolve)
      .catch(reject);
  });
}
```

Simpler:

```javascript
function getData() {
  return fetch("/api/data");
}
```

fetch already returns a Promise.

Additional wrapping is unnecessary unless the
implementation has a specific reason to introduce
a new Promise.

### Mistake 5 — Using an Async Promise Executor

Avoid:

```javascript
const promise = new Promise(async (resolve, reject) => {
  const result = await getData();

  resolve(result);
});
```

The Promise constructor does not consume the
Promise returned by an async executor.

An error inside that async executor may reject its
own Promise without rejecting the outer Promise.

Prefer:

```javascript
const promise = getData();
```

Or:

```javascript
async function loadData() {
  const result = await getData();

  return result;
}
```

### Mistake 6 — Assuming Promise.all Cancels Requests

```javascript
await Promise.all([
  getTechnology(),
  getDevelopers(),
  getLocations(),
]);
```

If getDevelopers rejects, Promise.all rejects.

The other operations are not automatically cancelled.

Cancellation requires explicit cooperation from
the underlying operations.

### Mistake 7 — Assuming Promises Are Lazy

```javascript
const request = fetch("/api/stories");
```

The request is initiated when fetch is called.

It does not wait until then or await is used.

To defer initiation, retain a function instead:

```javascript
const createRequest = () => fetch("/api/stories");
```

The request begins when createRequest is invoked.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Promise States

A Promise has one of three states.

| State | Description |
|---|---|
| Pending | The Promise has not fulfilled or rejected |
| Fulfilled | The Promise completed successfully with a value |
| Rejected | The Promise completed unsuccessfully with a reason |

A Promise is settled when it is either fulfilled
or rejected.

### State Transition Diagram

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Fulfilled: Successful completion
    Pending --> Rejected: Failure
    Fulfilled --> [*]
    Rejected --> [*]
```

Once settled, a Promise cannot transition into
another state.

### 7.2 Resolved Versus Fulfilled

Resolved and fulfilled are related but are not
always interchangeable.

A Promise can be resolved to another pending
Promise.

In that situation, its eventual outcome is locked
to the other Promise, but it may remain pending.

```javascript
const inner = new Promise((resolve) => {
  setTimeout(() => {
    resolve("Completed");
  }, 1000);
});

const outer = new Promise((resolve) => {
  resolve(inner);
});
```

outer adopts the eventual outcome of inner.

Immediately after resolve(inner), outer is resolved
but may still be pending.

When inner fulfills, outer fulfills.

If inner rejects, outer rejects.

A resolved Promise cannot be redirected to a
different outcome by subsequent resolve or reject
calls.

### 7.3 Promise Executor

The function passed to the Promise constructor
is called the executor.

```javascript
new Promise((resolve, reject) => {
  // Executor
});
```

The executor runs synchronously when the Promise
is constructed.

The registered Promise handlers execute
asynchronously.

### 7.4 Synchronous Executor Versus Asynchronous Handler

```javascript
console.log("A");

const promise = new Promise((resolve) => {
  console.log("B");

  resolve();
});

promise.then(() => {
  console.log("C");
});

console.log("D");
```

Output:

```text
A
B
D
C
```

Explanation:

1. A is logged.
2. The Promise executor executes immediately.
3. B is logged.
4. The Promise fulfills.
5. The then handler is scheduled.
6. D is logged.
7. The current synchronous execution completes.
8. The Promise handler executes and logs C.

The Promise constructor does not automatically
make its executor asynchronous.

### 7.5 Microtasks

Promise reaction handlers are scheduled as jobs
that are processed through the host environment's
microtask mechanism.

```javascript
console.log("Start");

setTimeout(() => {
  console.log("Timer");
}, 0);

Promise.resolve().then(() => {
  console.log("Promise");
});

console.log("End");
```

Typical browser output:

```text
Start
End
Promise
Timer
```

The current synchronous execution completes first.

The Promise reaction runs during microtask
processing before the next timer task.

The event loop article provides a more detailed
explanation of scheduling.

### 7.6 Thenables

A thenable is an object or function with a
callable then property.

```javascript
const thenable = {
  then(resolve) {
    resolve("Thenable result");
  },
};

Promise.resolve(thenable).then(console.log);
```

Output:

```text
Thenable result
```

Promise resolution adopts compatible thenables.

This supports interoperability with other
Promise-like implementations.

### 7.7 Closures and Promise Handlers

```javascript
function loadUser(username) {
  return getDeveloper(username).then((developer) => {
    console.log(username);

    return developer;
  });
}
```

The then callback retains access to username
through its surrounding lexical environment.

Closures preserve the context.

Promises coordinate the eventual result.

These are separate but complementary mechanisms.

---

## 8. How Promises Work

### 8.1 Promise Creation

```javascript
const promise = new Promise((resolve) => {
  setTimeout(() => {
    resolve(10);
  }, 1000);
});
```

The executor runs immediately and schedules
a timer.

The Promise remains pending while waiting for
the timer callback.

### 8.2 Handler Registration

```javascript
const nextPromise = promise.then((value) => {
  return value * 2;
});
```

The then method registers a fulfillment handler.

It also immediately returns a new Promise.

### 8.3 Settlement

After the timer delay, resolve(10) is invoked.

The original Promise fulfills with 10.

Its registered fulfillment handler becomes
eligible for microtask execution.

### 8.4 Handler Execution

The handler receives 10 and returns 20.

The new Promise fulfills with 20.

### 8.5 Continuing the Chain

```javascript
nextPromise.then((value) => {
  console.log(value);
});
```

Output:

```text
20
```

Each then call creates a new Promise.

### Promise Chain Diagram

```mermaid
flowchart TD
    A["Promise A fulfills with 10"]
    A --> B["then handler receives 10"]
    B --> C["Handler returns 20"]
    C --> D["Promise B fulfills with 20"]
    D --> E["Next then handler receives 20"]
```

### 8.6 Handler Return Behavior

| Handler Behavior | Outcome of Returned Promise |
|---|---|
| Returns a normal value | Fulfills with that value |
| Returns nothing | Fulfills with undefined |
| Returns a Promise | Adopts that Promise's outcome |
| Returns a thenable | Adopts the thenable's eventual outcome |
| Throws an error | Rejects with the thrown error |

These rules are fundamental to understanding
Promise chaining.

---

## 9. Detailed Implementation Patterns

### 9.1 Promise Chaining

```javascript
Promise.resolve(5)
  .then((value) => value * 2)
  .then((value) => value + 10)
  .then((value) => value / 2)
  .then(console.log);
```

Output:

```text
10
```

Execution:

| Stage | Input | Output |
|---|---|---|
| Initial Promise | 5 | 5 |
| First handler | 5 | 10 |
| Second handler | 10 | 20 |
| Third handler | 20 | 10 |

Each handler receives the fulfillment value
of the preceding Promise.

### 9.2 Returning Another Promise

```javascript
function doubleAfterDelay(value) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(value * 2);
    }, 1000);
  });
}

Promise.resolve(5)
  .then(doubleAfterDelay)
  .then(console.log);
```

Output after approximately one second:

```text
10
```

The Promise returned by then adopts the
outcome of doubleAfterDelay.

The next handler waits for that outcome.

### 9.3 Error Propagation

```javascript
Promise.resolve(10)
  .then((value) => {
    throw new Error("Processing failed");
  })
  .then((value) => {
    console.log("Success:", value);
  })
  .catch((error) => {
    console.log(error.message);
  });
```

Output:

```text
Processing failed
```

The thrown error rejects the Promise returned
by the first then.

The subsequent fulfillment handler is skipped.

The rejection propagates to catch.

### Error Propagation Diagram

```mermaid
flowchart TD
    A[Fulfilled Promise] --> B[then handler]
    B --> C[Throw Error]
    C --> D[Rejected Promise]
    D --> E[Skip fulfillment-only handler]
    E --> F[catch handler]
```

### 9.4 Recovering from Errors

```javascript
Promise.reject(new Error("Request failed"))
  .catch(() => {
    return [];
  })
  .then((results) => {
    console.log(results);
  });
```

Output:

```text
[]
```

The catch handler converts the rejection into
a successful fallback result.

This is appropriate only when the fallback
accurately represents acceptable application
behavior.

For example, returning an empty array after
an API failure may incorrectly communicate
that the API successfully returned no results.

Distinguish failure from a genuinely empty
successful response.

### 9.5 Rethrowing Errors

```javascript
getData()
  .catch((error) => {
    console.error("Data retrieval failed");

    throw error;
  });
```

The error remains available to downstream
consumers.

This is particularly important when a library
such as TanStack Query is responsible for
managing error states.

### 9.6 The Second Argument to then

```javascript
getData().then(
  (data) => {
    console.log(data);
  },
  (error) => {
    console.error(error);
  }
);
```

then accepts an optional rejection handler.

However, this rejection handler does not catch
errors thrown by the fulfillment handler passed
to the same then call.

Compare:

```javascript
getData()
  .then((data) => {
    throw new Error("Processing failed");
  })
  .catch(console.error);
```

The downstream catch can handle failures from
the original Promise and errors thrown during
the preceding fulfillment handler.

### 9.7 Using finally

```javascript
setLoading(true);

getData()
  .then(setData)
  .catch(setError)
  .finally(() => {
    setLoading(false);
  });
```

finally is useful for cleanup that must occur
regardless of success or failure.

Examples include:

- Resetting loading indicators.
- Releasing resources.
- Recording operation completion.
- Removing temporary subscriptions.

When finally completes successfully, it normally
preserves the original fulfillment value or
rejection reason.

```javascript
Promise.resolve(10)
  .finally(() => 100)
  .then(console.log);
```

Output:

```text
10
```

The value returned by finally does not normally
replace the original result.

However, if finally throws or returns a rejected
Promise, the resulting Promise rejects with
that new failure.

### 9.8 Promise.resolve

```javascript
const promise = Promise.resolve(100);

promise.then(console.log);
```

Output:

```text
100
```

Promise.resolve is useful for normalizing a
value or thenable into a Promise-based result.

### 9.9 Promise.reject

```javascript
const promise = Promise.reject(
  new Error("Invalid request")
);

promise.catch(console.error);
```

Promise.reject creates a rejected Promise.

Prefer Error objects as rejection reasons
because they provide useful diagnostic information.

JavaScript nevertheless permits rejection with
other values, including strings and objects.

### 9.10 Promise.all

```javascript
const first = Promise.resolve("Technology");
const second = Promise.resolve("Developers");
const third = Promise.resolve("Locations");

Promise.all([first, second, third])
  .then(console.log);
```

Output:

```text
["Technology", "Developers", "Locations"]
```

Promise.all fulfills when every input fulfills.

The results preserve input order.

If an input rejects, the aggregate Promise
rejects without waiting for every other input
to finish.

This is commonly described as fail-fast behavior.

### 9.11 Promise.allSettled

```javascript
Promise.allSettled([
  Promise.resolve("Technology"),
  Promise.reject(new Error("GitHub unavailable")),
  Promise.resolve("Locations"),
]).then(console.log);
```

Conceptual output:

```javascript
[
  {
    status: "fulfilled",
    value: "Technology",
  },
  {
    status: "rejected",
    reason: new Error("GitHub unavailable"),
  },
  {
    status: "fulfilled",
    value: "Locations",
  },
]
```

Promise.allSettled waits for every input to settle.

It provides an outcome record for each input.

This is useful when partial success is acceptable
and a combined report is required.

### 9.12 Promise.race

```javascript
function delayedResult(value, delay) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), delay);
  });
}

Promise.race([
  delayedResult("First", 100),
  delayedResult("Second", 500),
]).then(console.log);
```

Output:

```text
First
```

Promise.race adopts the outcome of the first
input to settle.

That outcome may be fulfillment or rejection.

The other operations continue unless explicitly
cancelled.

### 9.13 Promise.any

```javascript
Promise.any([
  Promise.reject(new Error("Service A failed")),
  Promise.resolve("Service B succeeded"),
  Promise.resolve("Service C succeeded"),
]).then(console.log);
```

Output:

```text
Service B succeeded
```

Promise.any fulfills with the first successful
result.

It rejects with AggregateError only when all
inputs reject.

### 9.14 Promise Combinator Comparison

| Method | Fulfillment Condition | Rejection Condition |
|---|---|---|
| Promise.all | All inputs fulfill | Any input rejects |
| Promise.allSettled | All inputs settle | Not from individual input rejection |
| Promise.race | First settled input fulfills | First settled input rejects |
| Promise.any | First input fulfills | All inputs reject |

These methods coordinate Promise outcomes.

They do not automatically create threads,
cancel operations, or limit concurrency.

### 9.15 Promise-Based Request Timeout

A common but incomplete timeout implementation:

```javascript
function timeout(milliseconds) {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error("Request timed out"));
    }, milliseconds);
  });
}

const response = await Promise.race([
  fetch("/api/stories"),
  timeout(5000),
]);
```

The aggregate Promise rejects if the timeout
settles first.

However, the underlying fetch may continue.

The timeout timer may also continue after
fetch succeeds.

A more appropriate approach for a cancellable
fetch operation is:

```javascript
const response = await fetch("/api/stories", {
  signal: AbortSignal.timeout(5000),
});
```

This allows fetch to respond to the timeout
signal by aborting the operation.

Runtime support must be considered.

See the request-timeouts and request-cancellation
articles for complete implementations.

---

## 10. Execution Flow

### 10.1 Promise Lifecycle

```mermaid
sequenceDiagram
    participant C as Caller
    participant P as Promise
    participant O as Async Operation
    participant M as Microtask Queue
    participant H as Handler

    C->>P: Create Promise
    P->>O: Start operation through executor
    C->>P: Register then handler
    Note over P: Pending
    O->>P: resolve(value)
    Note over P: Fulfilled
    P->>M: Schedule reaction
    M->>H: Execute handler
    H-->>C: Result available through next Promise
```

### 10.2 SignalBoard API Request Flow

```mermaid
sequenceDiagram
    participant UI as Client Component
    participant TQ as TanStack Query
    participant QF as Query Function
    participant RH as Route Handler
    participant API as External API

    UI->>TQ: Subscribe to query
    TQ->>QF: Execute when fetch is required
    QF->>RH: fetch application endpoint
    RH->>API: fetch external data
    API-->>RH: HTTP response
    RH->>RH: Validate and normalize
    RH-->>QF: Application HTTP response
    QF->>QF: Check response and parse data
    QF-->>TQ: Fulfilled or rejected Promise
    TQ-->>UI: Notify observers
```

Several distinct Promises participate in this
execution flow.

The browser and server do not share the same
Promise object across an HTTP boundary.

### 10.3 Promise.all Failure Flow

```mermaid
flowchart TD
    A[Initiate three operations]
    A --> B[Technology Promise]
    A --> C[Developer Promise]
    A --> D[Location Promise]

    B --> E[Technology fulfills]
    C --> F[Developer rejects]
    D --> G[Location continues]

    F --> H[Aggregate Promise rejects]
    E --> I[Individual result remains fulfilled]
    G --> J[Operation eventually settles]
```

Aggregate rejection does not imply that every
underlying operation has failed or stopped.

---

## 11. When Not to Use Promises

Promises are not necessary for every operation.

### 11.1 Synchronous Calculations

Unnecessary:

```javascript
function calculateTotal(values) {
  return Promise.resolve(
    values.reduce((sum, value) => sum + value, 0)
  );
}
```

Prefer:

```javascript
function calculateTotal(values) {
  return values.reduce((sum, value) => sum + value, 0);
}
```

Wrapping a synchronous calculation in a Promise
does not make the calculation execute on another
thread.

### 11.2 Repeated Event Notifications

A Promise settles only once.

It is therefore not suitable by itself for
representing an ongoing sequence of events.

Examples include:

- WebSocket messages.
- Mouse movement.
- Continuous sensor updates.
- Repeated database notifications.

Consider event listeners, streams, subscriptions,
observables, or asynchronous iterators.

### 11.3 Existing Promise-Based APIs

Do not create a new Promise merely to consume
an existing Promise.

Use then, catch, finally, or async/await.

---

## 12. Architectural Alternatives

### 12.1 Callbacks Versus Promises

| Consideration | Callbacks | Promises |
|---|---|---|
| Result delivery | Callback invocation | Promise settlement |
| Error handling | API-specific convention | Rejection propagation |
| Composition | Manual coordination | Standard chaining and combinators |
| Repeated notifications | Supported | Single settlement |
| Interoperability | Depends on API | Standard Promise interface |

Callbacks remain appropriate for event-driven
operations.

Promises are generally more convenient for
composing one-time asynchronous results.

### 12.2 Promise Chaining Versus Async/Await

Promise chaining:

```javascript
function loadDeveloper(username) {
  return getDeveloper(username)
    .then((developer) => {
      return getRepositories(developer.username);
    });
}
```

Async/await:

```javascript
async function loadDeveloper(username) {
  const developer = await getDeveloper(username);

  return getRepositories(developer.username);
}
```

Both implementations return Promises.

Async/await provides syntax that often makes
sequential asynchronous code easier to read.

It does not replace the underlying Promise
mechanism.

### 12.3 Sequential Versus Concurrent Operations

Sequential:

```javascript
const technology = await getTechnology();
const developers = await getDevelopers();
const locations = await getLocations();
```

Concurrent:

```javascript
const [technology, developers, locations] =
  await Promise.all([
    getTechnology(),
    getDevelopers(),
    getLocations(),
  ]);
```

Sequential execution is appropriate when later
operations depend on earlier results or when
resource constraints require it.

Concurrent execution is appropriate when
operations are independent and overlapping
their execution is beneficial.

### 12.4 Promise.all Versus Independent Queries

| Consideration | Promise.all | Independent Queries |
|---|---|---|
| Result coordination | Combined result | Separate results |
| Failure handling | Aggregate rejection | Independent error states |
| Progressive rendering | Requires additional design | Naturally supported |
| Cache identity | Not provided by Promise.all | Separate query keys |
| Retry lifecycle | Must be implemented | Managed per query |
| Suitable usage | Combined operation | Independent resources |

The Discover feature illustrates why independent
query lifecycles may be preferable for multi-source
search interfaces.

### 12.5 Promises Versus Workers

Promises coordinate asynchronous results.

Workers can execute JavaScript in a separate
execution context, potentially on another thread.

A Promise does not automatically move CPU-intensive
work away from the main thread.

For computationally expensive operations,
consider Web Workers or an appropriate server-side
processing strategy.

---

## 13. Trade-offs and Limitations

### Advantages

- Standardized asynchronous result handling.
- Composable operation chains.
- Consistent error propagation.
- Built-in coordination methods.
- Integration with async/await.
- Compatibility with modern browser APIs.
- Support for reusable asynchronous abstractions.

### Limitations

- Single settlement.
- No built-in operation cancellation.
- No automatic concurrency limits.
- Potential unhandled rejections.
- Potentially complex chains.
- Memory retention through pending handlers.
- No automatic execution on background threads.

### Architectural Consideration

A Promise describes an eventual outcome.

Additional application requirements such as caching,
retrying, cancellation, rate limiting, and resource
ownership require separate mechanisms.

TanStack Query supplies several of these mechanisms
for server-state management.

---

## 14. Performance Considerations

### 14.1 Avoid Unnecessary Sequential Requests

Assume three independent operations require:

| Operation | Illustrative Duration |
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

These durations are illustrative, not measured
SignalBoard benchmarks.

Actual results depend on network conditions,
server capacity, scheduling, and resource limits.

### 14.2 Unbounded Concurrency

```javascript
await Promise.all(
  thousandsOfIds.map((id) => fetchRecord(id))
);
```

This implementation may initiate thousands
of operations in a short period.

Potential consequences include:

- API rate-limit violations.
- Excessive memory usage.
- Network contention.
- Database connection exhaustion.
- Increased upstream server load.

Consider bounded concurrency, batching,
pagination, or bulk API endpoints.

### 14.3 CPU-Intensive Promise Executors

```javascript
new Promise((resolve) => {
  let total = 0;

  for (let i = 0; i < 100000000; i++) {
    total += i;
  }

  resolve(total);
});
```

The executor runs synchronously.

The calculation can block the JavaScript
execution thread.

Wrapping the calculation in a Promise does
not solve the blocking problem.

### 14.4 Microtask Starvation

Repeatedly scheduling microtasks can delay
other work.

```javascript
function scheduleAgain() {
  Promise.resolve().then(scheduleAgain);
}
```

Do not execute this unbounded example.

It demonstrates how continuously adding
microtasks can prevent the event loop from
progressing normally.

### 14.5 Caching Promises Versus Caching Results

A cache can store either:

- An in-flight Promise.
- A completed result.
- A combination of result and lifecycle metadata.

Caching an in-flight Promise can help deduplicate
concurrent requests.

However, rejected Promises must be handled
appropriately to avoid permanently caching failures.

TanStack Query provides a more comprehensive
query lifecycle and caching abstraction.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Multiple Settlement Attempts

```javascript
const promise = new Promise((resolve, reject) => {
  resolve("First");

  resolve("Second");

  reject(new Error("Failure"));
});

promise.then(console.log);
```

Output:

```text
First
```

The first resolution determines the eventual
outcome.

Subsequent resolve and reject calls have no effect.

However, subsequent executor statements can
still execute.

Calling resolve does not return from the executor.

### 15.2 Synchronous Executor Errors

```javascript
new Promise(() => {
  throw new Error("Executor failed");
}).catch((error) => {
  console.log(error.message);
});
```

Output:

```text
Executor failed
```

A synchronous error thrown by the executor
rejects the Promise unless its outcome has
already been determined.

### 15.3 Errors in Timer Callbacks

Incorrect:

```javascript
new Promise((resolve, reject) => {
  setTimeout(() => {
    throw new Error("Timer failed");
  }, 1000);
});
```

The timer callback executes outside the
original synchronous executor execution.

The thrown error does not automatically
reject the outer Promise.

The Promise may remain pending while the
host reports an uncaught error.

Correct:

```javascript
new Promise((resolve, reject) => {
  setTimeout(() => {
    try {
      const result = performOperation();

      resolve(result);
    } catch (error) {
      reject(error);
    }
  }, 1000);
});
```

This example assumes performOperation is
a synchronous function.

### 15.4 Empty Promise Collections

| Expression | Outcome |
|---|---|
| Promise.all([]) | Fulfills with [] |
| Promise.allSettled([]) | Fulfills with [] |
| Promise.any([]) | Rejects with AggregateError |
| Promise.race([]) | Remains pending |

These behaviors are important when dynamically
constructing collections of asynchronous operations.

### 15.5 Asynchronous Array Mapping

```javascript
const results = ids.map(async (id) => {
  return getDeveloper(id);
});
```

results is an array of Promises.

It is not an array of completed developer objects.

Correct:

```javascript
const results = await Promise.all(
  ids.map((id) => getDeveloper(id))
);
```

This initiates the operations and waits for
their combined result.

Consider concurrency limits for large collections.

### 15.6 Async forEach

Incorrect when completion must be awaited:

```javascript
await ids.forEach(async (id) => {
  await processRecord(id);
});

console.log("Finished");
```

forEach returns undefined.

It does not wait for the Promises returned
by its callbacks.

Sequential alternative:

```javascript
for (const id of ids) {
  await processRecord(id);
}
```

Concurrent alternative:

```javascript
await Promise.all(
  ids.map((id) => processRecord(id))
);
```

### 15.7 Unhandled Promise Rejections

```javascript
getDeveloper("octocat");
```

If the returned Promise rejects and no consumer
handles the rejection, the host may report an
unhandled rejection.

Handle the operation appropriately:

```javascript
getDeveloper("octocat").catch(console.error);
```

Or:

```javascript
try {
  await getDeveloper("octocat");
} catch (error) {
  console.error(error);
}
```

The void operator does not handle rejection.

```javascript
void getDeveloper("octocat");
```

It only discards the expression's result.

Use it for intentionally unawaited operations
only when rejection is handled appropriately.

### 15.8 Race Conditions

```javascript
search("react").then(setResults);
search("typescript").then(setResults);
```

If the React request completes after the
TypeScript request, it may overwrite the
newer results.

Promises do not guarantee completion order
across independent operations.

Possible solutions include:

- Request cancellation.
- Request identifiers.
- Ignoring obsolete results.
- Correct query key design.
- Appropriate server-state management.

### 15.9 Promise Rejection With Non-Error Values

```javascript
Promise.reject("Request failed")
  .catch((error) => {
    console.log(typeof error);
  });
```

Output:

```text
string
```

A rejection reason is not guaranteed to be
an Error object.

Defensive TypeScript handling:

```typescript
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred";
}
```

This principle is relevant to structured
API error handling in SignalBoard.

---

## 16. Debugging and Troubleshooting

### 16.1 Common Symptoms

| Symptom | Possible Cause |
|---|---|
| Next handler receives undefined | Missing return statement |
| HTTP 500 does not enter catch | response.ok was not checked |
| Error state unexpectedly disappears | Rejection was swallowed |
| Request appears permanently pending | Promise never settled |
| Multiple requests execute unexpectedly | Operations were initiated eagerly |
| Promise.all rejects but requests continue | No underlying cancellation |
| Results contain Promise objects | Async mapping was not awaited |
| Completion message appears too early | Async forEach or missing await |
| UI becomes unresponsive | Synchronous CPU-intensive work |
| Unexpected stale results | Race condition |
| Unhandled rejection warning | Missing rejection handling |

### 16.2 Debugging Workflow

1. Identify where the asynchronous operation starts.
2. Identify the Promise returned by the operation.
3. Determine whether the Promise settles.
4. Inspect its fulfillment value or rejection reason.
5. Verify that dependent handlers return their results.
6. Verify that nested Promises are returned or awaited.
7. Inspect HTTP status codes and response bodies.
8. Determine whether errors are swallowed.
9. Check cancellation and retry behavior.
10. Verify whether multiple operations overlap.
11. Add a regression test for the identified defect.

### 16.3 IDE Breakpoints

```typescript
async function getDeveloper(username: string) {
  const response = await fetch(
    `/api/developers/${encodeURIComponent(username)}`
  );

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data: unknown = await response.json();

  return data;
}
```

Recommended breakpoint locations:

1. Before fetch.
2. After the awaited fetch.
3. Inside the unsuccessful HTTP status branch.
4. After response.json().
5. Before returning the data.
6. Inside the consuming error handler.

Inspect:

- Request parameters.
- HTTP response status.
- response.ok.
- Parsed response data.
- Error objects.
- Async call stacks.
- Execution order.

### 16.4 Browser Network Inspection

Use browser developer tools to distinguish:

- JavaScript function invocation.
- Actual HTTP request initiation.
- HTTP response completion.
- Promise handler execution.
- Application-level data processing.
- TanStack Query cache updates.

Repeated function calls do not necessarily
indicate repeated HTTP requests.

This distinction was particularly relevant
when investigating Technology prefetching.

### 16.5 TanStack Query Debugging

When debugging a query, inspect:

- queryKey
- queryFn
- status
- fetchStatus
- isPending
- isFetching
- isError
- failureCount
- dataUpdatedAt
- staleTime

A pending background-fetch Promise does not
necessarily mean the query has no usable data.

Previously cached data may remain available
during the new asynchronous operation.

---

## 17. Automated Testing

Promise-based behavior should be verified by
testing fulfillment values, rejection reasons,
execution order, and relevant side effects.

### 17.1 Test Utility

Create an illustrative utility:

```typescript
export async function fetchJson(
  url: string,
  signal?: AbortSignal
): Promise<unknown> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}
```

This utility deliberately omits application-specific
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

  it("fulfills with parsed response data", async () => {
    // Arrange
    const data = { username: "octocat" };

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      })
    );

    vi.stubGlobal("fetch", fetchMock);

    // Act and Assert
    await expect(
      fetchJson("/api/developers/octocat")
    ).resolves.toEqual(data);
  });
});
```

The resolves matcher verifies the fulfillment
value of the Promise.

### 17.3 Testing HTTP Failure

Add the following test inside the same describe:

```typescript
it("rejects when the response status is unsuccessful", async () => {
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

Notice that fetch itself fulfills with a
Response object.

The utility translates the unsuccessful HTTP
status into a rejected Promise.

### 17.4 Testing Network Failure

```typescript
it("propagates a network rejection", async () => {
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

This scenario differs from an unsuccessful
HTTP response.

The fetch Promise itself rejects.

### 17.5 Testing Invalid JSON

```typescript
it("rejects when the response contains invalid JSON", async () => {
  // Arrange
  const fetchMock = vi.fn().mockResolvedValue(
    new Response("Invalid JSON", {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    })
  );

  vi.stubGlobal("fetch", fetchMock);

  // Act and Assert
  await expect(
    fetchJson("/api/stories")
  ).rejects.toBeInstanceOf(SyntaxError);
});
```

A successful HTTP status does not guarantee
successful JSON parsing.

### 17.6 Testing Promise Chaining

```typescript
it("passes fulfillment values through a chain", async () => {
  const result = Promise.resolve(5)
    .then((value) => value * 2)
    .then((value) => value + 10);

  await expect(result).resolves.toBe(20);
});
```

### 17.7 Testing Error Propagation

```typescript
it("propagates errors and skips fulfillment handlers", async () => {
  // Arrange
  const successHandler = vi.fn();

  // Act
  const result = Promise.resolve(10)
    .then(() => {
      throw new Error("Processing failed");
    })
    .then(successHandler);

  // Assert
  await expect(result).rejects.toThrow(
    "Processing failed"
  );

  expect(successHandler).not.toHaveBeenCalled();
});
```

### 17.8 Testing Promise.all Result Order

```typescript
it("preserves input order regardless of completion order", async () => {
  // Arrange
  let resolveFirst!: (value: string) => void;
  let resolveSecond!: (value: string) => void;

  const first = new Promise<string>((resolve) => {
    resolveFirst = resolve;
  });

  const second = new Promise<string>((resolve) => {
    resolveSecond = resolve;
  });

  // Act
  const result = Promise.all([first, second]);

  resolveSecond("Second");
  resolveFirst("First");

  // Assert
  await expect(result).resolves.toEqual([
    "First",
    "Second",
  ]);
});
```

The Promise executors run synchronously.

Therefore, both resolver functions have been
assigned before they are invoked.

The second Promise fulfills first, but the
aggregate preserves input order.

### 17.9 Testing Aggregate Failure

```typescript
it("rejects when an input Promise rejects", async () => {
  const result = Promise.all([
    Promise.resolve("Technology"),
    Promise.reject(new Error("GitHub unavailable")),
    Promise.resolve("Locations"),
  ]);

  await expect(result).rejects.toThrow(
    "GitHub unavailable"
  );
});
```

This verifies aggregate rejection.

It does not verify cancellation of the
remaining operations.

Cancellation requires a separate behavioral test.

### 17.10 Testing finally

```typescript
it("executes cleanup and preserves the fulfillment value", async () => {
  const cleanup = vi.fn();

  const result = Promise.resolve(100)
    .finally(cleanup);

  await expect(result).resolves.toBe(100);

  expect(cleanup).toHaveBeenCalledTimes(1);
});
```

### 17.11 Testing Guidelines

- Await or return asynchronous assertions.
- Verify fulfillment values with resolves.
- Verify rejection reasons with rejects.
- Distinguish network errors from HTTP errors.
- Verify observable behavior.
- Avoid arbitrary delays in asynchronous tests.
- Use controlled Promises when testing ordering.
- Restore mocked global dependencies.
- Test cancellation separately from rejection.
- Do not confuse mocked behavior with verification
  of the real dependency.

These examples are educational and have not
been executed against the SignalBoard repository.

---

## 18. Professional Use Cases

### 18.1 API Integration

Promises represent the eventual outcomes of
HTTP requests, parsing, validation, and data
transformation.

Applicable systems include:

- REST API clients.
- Authentication services.
- Payment integrations.
- Search interfaces.
- Data dashboards.

### 18.2 Dashboard Data Loading

Independent dashboard resources can be
retrieved concurrently.

```typescript
const [summary, activity, notifications] =
  await Promise.all([
    getSummary(),
    getActivity(),
    getNotifications(),
  ]);
```

If partial success is required, consider
independent queries or Promise.allSettled.

### 18.3 Dependent Operations

```typescript
const user = await getUser(userId);

const permissions = await getPermissions(user.id);
```

The second operation requires the result of
the first.

Sequential execution is appropriate.

### 18.4 Batch Processing

Promises can coordinate multiple asynchronous
operations and collect their results.

Large batches should use appropriate concurrency
limits and resource management.

### 18.5 Data Fetching Libraries

TanStack Query uses Promise-returning query
functions as part of its server-state lifecycle.

The application supplies the asynchronous
operation.

The library manages concerns such as:

- Query identity.
- Caching.
- Freshness.
- Retries.
- Observer notifications.
- Background refetching.
- Cancellation signals.

### 18.6 Server-Side Aggregation

Next.js Route Handlers can coordinate multiple
upstream requests before returning a normalized
application response.

The chosen aggregation strategy should reflect
the required failure semantics.

### Transferable Engineering Principle

When designing an asynchronous operation,
determine:

- What initiates the operation?
- What represents its eventual result?
- What constitutes successful completion?
- What constitutes failure?
- Which operations depend on other results?
- Which operations can execute concurrently?
- Is partial success acceptable?
- Who owns cancellation and cleanup?
- How will errors reach the consumer?

These questions apply across frameworks and
application architectures.

---

## 19. Interview Preparation

### Question 1 — What is a Promise?

<details>
<summary>View answer</summary>

A Promise is an object representing the eventual
completion or failure of an operation and its
resulting value or rejection reason.

</details>

### Question 2 — What are the three Promise states?

<details>
<summary>View answer</summary>

Pending, fulfilled, and rejected.

A fulfilled or rejected Promise is considered
settled.

</details>

### Question 3 — What is the difference between resolved and fulfilled?

<details>
<summary>View answer</summary>

A fulfilled Promise has successfully completed
with a value.

A resolved Promise has an outcome that is locked
in, possibly by adopting another pending Promise.

A resolved Promise can therefore remain pending
until the adopted Promise settles.

</details>

### Question 4 — Does the Promise executor run asynchronously?

<details>
<summary>View answer</summary>

No.

The executor runs synchronously when the Promise
is constructed.

Promise reaction handlers registered through then,
catch, or finally execute asynchronously.

</details>

### Question 5 — What does then return?

<details>
<summary>View answer</summary>

then returns a new Promise.

Its outcome depends on the return value or thrown
error of the corresponding handler.

</details>

### Question 6 — What happens when a then handler returns another Promise?

<details>
<summary>View answer</summary>

The Promise returned by then adopts the outcome
of the returned Promise.

Subsequent handlers wait for that outcome.

</details>

### Question 7 — What happens when catch returns a normal value?

<details>
<summary>View answer</summary>

The Promise returned by catch fulfills with that
value.

The rejection has been handled and converted into
a successful result.

To preserve the rejection, the handler must throw
or return a rejected Promise.

</details>

### Question 8 — Does fetch reject when the server returns HTTP 404?

<details>
<summary>View answer</summary>

Not normally.

fetch generally fulfills with a Response object
for HTTP error statuses.

The application should inspect response.ok or
response.status and throw when appropriate.

</details>

### Question 9 — What is the difference between Promise.all and Promise.allSettled?

<details>
<summary>View answer</summary>

Promise.all fulfills when all inputs fulfill and
rejects when an input rejects.

Promise.allSettled waits for all inputs to settle
and returns an outcome record for each one.

</details>

### Question 10 — What is the difference between Promise.race and Promise.any?

<details>
<summary>View answer</summary>

Promise.race adopts the first settled outcome,
whether fulfillment or rejection.

Promise.any fulfills with the first successful
outcome and rejects only when all inputs reject.

</details>

### Question 11 — Does Promise.all cancel remaining operations when one fails?

<details>
<summary>View answer</summary>

No.

Promise.all coordinates the aggregate outcome.

Underlying operations continue unless they support
and receive an explicit cancellation mechanism.

</details>

### Question 12 — Do Promises execute on separate threads?

<details>
<summary>View answer</summary>

Not automatically.

Promises coordinate eventual results and schedule
reaction handlers.

A synchronous CPU-intensive calculation inside
a Promise executor can still block the JavaScript
execution thread.

</details>

### Question 13 — What is the relationship between Promises and async/await?

<details>
<summary>View answer</summary>

Async/await is syntax for working with
Promise-based asynchronous operations.

An async function always returns a Promise.

await suspends the continuation of the surrounding
async function until the awaited value is resolved
or rejected.

It does not block the entire JavaScript thread.

</details>

### Question 14 — Why does TanStack Query require a rejected Promise to represent failure?

<details>
<summary>View answer</summary>

TanStack Query uses the query function's outcome
to determine whether fetching succeeded or failed.

If the function catches an error and returns a
valid fallback value, TanStack Query may treat
the operation as successful.

The query function should reject or throw when
the operation genuinely fails.

Returning undefined is also invalid as successful
query data in TanStack Query.

</details>

### Question 15 — What is an unhandled Promise rejection?

<details>
<summary>View answer</summary>

An unhandled rejection occurs when a Promise
rejects without an appropriate rejection handler
being attached within the host's handling window.

The host may report the failure through warnings,
events, or process termination depending on the
runtime and configuration.

</details>

---

## 20. Independent Practice Exercises

### Exercise 1 — Predict the Execution Order

```javascript
console.log("A");

const promise = new Promise((resolve) => {
  console.log("B");

  resolve("C");
});

promise.then((value) => {
  console.log(value);
});

console.log("D");

setTimeout(() => {
  console.log("E");
}, 0);
```

<details>
<summary>View answer</summary>

```text
A
B
D
C
E
```

The executor runs synchronously.

The Promise handler executes during microtask
processing before the next timer task.

</details>

### Exercise 2 — Predict Promise Chain Results

```javascript
Promise.resolve(10)
  .then((value) => value * 2)
  .then(() => {
    throw new Error("Failed");
  })
  .catch(() => 5)
  .then((value) => value + 3)
  .then(console.log);
```

<details>
<summary>View answer</summary>

```text
8
```

The catch handler recovers from the rejection
by returning 5.

The next handler receives 5 and returns 8.

</details>

### Exercise 3 — Identify the Missing Return

```javascript
getDeveloper("octocat")
  .then((developer) => {
    getRepositories(developer.username);
  })
  .then((repositories) => {
    console.log(repositories);
  });
```

Requirements:

- Explain why repositories is undefined.
- Correct the Promise chain.
- Rewrite the corrected implementation using
  async/await.
- Add error handling.

### Exercise 4 — Multi-Source Dashboard

Implement three Promise-returning functions:

```typescript
getTechnologyStats();
getDeveloperStats();
getLocationStats();
```

Requirements:

- Each function must complete after a different delay.
- At least one function must support simulated failure.
- Implement a combined operation using Promise.all.
- Implement an outcome report using Promise.allSettled.
- Compare their failure behavior.
- Verify that output ordering follows input ordering.
- Demonstrate that aggregate rejection does not
  automatically cancel remaining operations.

### Exercise 5 — API Response Handling

Implement a reusable fetchJson function.

Requirements:

- Return parsed JSON for successful HTTP responses.
- Reject for unsuccessful HTTP responses.
- Propagate network errors.
- Propagate JSON parsing errors.
- Accept an optional AbortSignal.
- Do not unnecessarily wrap fetch in a new Promise.

Write automated tests covering each requirement.

### Exercise 6 — Promise-Based Delay

Implement:

```typescript
function delay(milliseconds: number): Promise<void>
```

Requirements:

- Return a Promise.
- Fulfill after the requested delay.
- Reject invalid delay values.
- Test the implementation using Vitest fake timers.

These exercises are available for future revision
and are not prerequisites for continuing through
the handbook.

---

## 21. Key Takeaways

1. A Promise represents an eventual operation outcome.

2. Promise states are pending, fulfilled, and rejected.

3. Fulfilled and rejected Promises are settled.

4. Resolved does not always mean fulfilled.

5. Promise executors execute synchronously.

6. Promise reaction handlers execute asynchronously.

7. Every then call returns a new Promise.

8. Returning a Promise connects its eventual outcome
   to the surrounding chain.

9. Throwing inside a Promise handler rejects the
   Promise returned by that handler.

10. A catch handler can recover from a rejection
    or propagate the failure.

11. finally supports cleanup while normally
    preserving the original outcome.

12. fetch does not normally reject for HTTP
    error statuses.

13. Promise.all preserves input order and
    rejects when an input rejects.

14. Promise.allSettled collects every input outcome.

15. Promise.race adopts the first settled outcome.

16. Promise.any fulfills with the first successful
    outcome.

17. Promise combinators do not automatically
    cancel underlying operations.

18. Promises do not automatically create threads.

19. Async/await is built on Promise-based behavior.

20. TanStack Query manages additional asynchronous
    concerns beyond Promise settlement.

21. Correct asynchronous architecture requires
    explicit decisions about concurrency, errors,
    cancellation, caching, and resource ownership.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Async/Await](async-await.md)
- [Event Loop](event-loop.md)
- [Asynchronous Concurrency](asynchronous-concurrency.md)
- [Error Handling](error-handling.md)
- [Debouncing](debouncing.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Utility ](../typescript/utility-types.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)

### React

- [Effect Cleanup](../react/effect-cleanup.md)
- [Stale Closures](../react/stale-closures.md)
- [Custom Hooks](../react/custom-hooks.md)

### Next.js

- `../nextjs/route-handlers.md`
- `../nextjs/server-client-boundaries.md`

### TanStack Query

- `../tanstack-query/caching-and-freshness.md`
- `../tanstack-query/query-keys.md`
- `../tanstack-query/prefetching.md`
- `../tanstack-query/infinite-queries.md`
- `../tanstack-query/request-cancellation.md`
- `../tanstack-query/retry-strategies.md`
- `../tanstack-query/independent-queries.md`

### API Engineering

- `../api-engineering/http-semantics.md`
- `../api-engineering/request-timeouts.md`
- `../api-engineering/structured-api-errors.md`
- `../api-engineering/runtime-validation.md`

### Architecture

- `../architecture/fault-isolation.md`
- `../architecture/separation-of-concerns.md`

### Automated Testing

- `../testing/asynchronous-testing.md`
- `../testing/mocking.md`
- `../testing/test-isolation.md`
- `../testing/route-handler-testing.md`

### Debugging

- `../debugging/asynchronous-debugging.md`
- `../debugging/react-query-debugging.md`
- `../debugging/network-inspection.md`

Planned article paths will become clickable links
as the corresponding articles are completed.

---

## 23. Official Documentation

### JavaScript

- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [MDN — Using Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [MDN — Promise.then](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then)
- [MDN — Promise.catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch)
- [MDN — Promise.finally](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally)
- [MDN — Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [MDN — Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
- [MDN — Promise.race](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race)
- [MDN — Promise.any](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any)
- [MDN — Async Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [ECMAScript Language Specification](https://tc39.es/ecma262/)

### Web APIs

- [MDN — Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN — AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN — AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)
- [MDN — Microtask Guide](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide)

### TanStack Query

- [Query Functions](https://tanstack.com/query/latest/docs/framework/react/guides/query-functions)
- [Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [Query Retries](https://tanstack.com/query/latest/docs/framework/react/guides/query-retries)
- [Parallel Queries](https://tanstack.com/query/latest/docs/framework/react/guides/parallel-queries)

### Vitest

- [Vitest Expect API](https://vitest.dev/api/expect)
- [Vitest Mocking](https://vitest.dev/guide/mocking)
- [Vitest Mocking Timers](https://vitest.dev/guide/mocking/timers)

---

## Article Review Checklist

- [x] Definition documented.
- [x] Promise states explained.
- [x] Resolution and fulfillment distinguished.
- [x] Executor behavior explained.
- [x] Promise chaining documented.
- [x] Error propagation explained.
- [x] Promise combinators documented.
- [x] Execution flow diagrams included.
- [x] SignalBoard applications identified.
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
