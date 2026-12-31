
# Debouncing

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Event Handling and Performance Optimization |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Implemented |
| Documentation Status | Draft |
| Applicable Features | Discover |
| Additional Applications | Developers, Locations, Bookmarks, Dashboard |
| Applicable Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query, Vitest |
| Source Verification | Pending |
| Keywords | debounce, throttle, leading edge, trailing edge, maxWait, closures, timers, search optimization, effect cleanup, stale closures, request cancellation, URL state |

---

# Part A — Quick Engineering Reference

## 1. Definition

Debouncing is a technique used to control how frequently
a function executes in response to repeated events.

In its most common form, trailing-edge debouncing delays
function execution until a specified period has passed
without another invocation.

Whenever the debounced function is called again before
the waiting period expires, the previous scheduled
execution is cancelled and a new waiting period begins.

### Example

Suppose a user enters the word "react" into a search field.

Without debouncing, the application might initiate a
search for every input change:

- r
- re
- rea
- reac
- react

With a 400ms trailing-edge debounce, the application waits
until the user stops typing for approximately 400ms before
executing the search.

If all five keystrokes occur within successive intervals
shorter than 400ms, only the final search is executed.

Debouncing does not prevent the input events themselves.

It controls when the operation associated with those
events executes.

---

## 2. Problem Statement

Many browser events can occur frequently within a short
period.

Examples include:

- Input changes.
- Window resizing.
- Scrolling.
- Mouse movement.
- Dragging.
- Map movement.
- Repeated button interactions.

Executing an expensive operation for every event can cause:

- Unnecessary network requests.
- Increased API usage.
- Rate-limit violations.
- Excessive calculations.
- Unnecessary URL updates.
- Increased server load.
- Unresponsive user interfaces.
- More overlapping asynchronous requests.

Consider:

```tsx
function SearchInput() {
  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    fetch(
      `/api/search?q=${encodeURIComponent(
        event.target.value
      )}`
    );
  }

  return <input onChange={handleChange} />;
}
```

Every input change initiates a request.

If the user enters ten characters, the application may
initiate ten requests.

Many of those intermediate requests may provide little
value because the user is still entering the intended
search query.

Debouncing reduces unnecessary work by waiting for a
suitable period of inactivity.

However, debouncing alone does not guarantee that
asynchronous requests complete in the correct order.

Request cancellation and request identity must be
considered separately.

---

## 3. When to Use Debouncing

Debouncing is appropriate when the application should
respond after a burst of activity has settled.

Common applications include:

| Use Case | Operation to Debounce |
|---|---|
| Search input | Search request |
| Autocomplete | Suggestion retrieval |
| URL-driven search | URL update |
| Form validation | Expensive validation |
| Window resizing | Layout recalculation |
| Map movement | Geographic data retrieval |
| Analytics filters | Expensive data aggregation |
| Document editing | Autosave |
| Product filtering | Server-side filter request |
| Data visualization | Expensive chart preparation |

Illustrative starting delays:

| Use Case | Possible Starting Delay |
|---|---|
| Autocomplete | 150–300ms |
| Search input | 250–500ms |
| Remote form validation | 300–600ms |
| Window resizing | 100–250ms |
| Autosave | 500–2000ms |

These values are not universal standards.

The appropriate delay depends on:

- User experience requirements.
- Network latency.
- Operation cost.
- API restrictions.
- Accessibility requirements.
- Product behavior.
- User testing.

SignalBoard's Discover feature uses a 400ms debounce
for its search URL update strategy.

---

## 4. Quick Implementation

### 4.1 Basic JavaScript Implementation

```javascript
function debounce(callback, delay) {
  let timer;

  return function (...args) {
    clearTimeout(timer);

    timer = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}
```

Usage:

```javascript
const debouncedSearch = debounce(
  (query) => {
    console.log("Searching:", query);
  },
  400
);

debouncedSearch("r");
debouncedSearch("re");
debouncedSearch("rea");
debouncedSearch("reac");
debouncedSearch("react");
```

Assuming these calls occur within the same short burst,
the expected output is:

```text
Searching: react
```

The earlier scheduled executions are cancelled.

### 4.2 Understanding the Timer

```javascript
let timer;
```

The timer variable belongs to the lexical environment
created when debounce() executes.

The returned function retains access to that variable
through a closure.

```javascript
clearTimeout(timer);
```

This cancels a previously scheduled timer if it has
not already executed.

```javascript
timer = setTimeout(() => {
  callback(...args);
}, delay);
```

This schedules a new execution and stores its timer
identifier.

### 4.3 Generic TypeScript Implementation

```typescript
function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number
): (...args: Args) => void {
  let timer:
    | ReturnType<typeof setTimeout>
    | undefined;

  return (...args: Args) => {
    clearTimeout(timer);

    timer = setTimeout(() => {
      timer = undefined;
      callback(...args);
    }, delay);
  };
}
```

Usage:

```typescript
const search = debounce(
  (query: string, page: number) => {
    console.log(query, page);
  },
  400
);

search("react", 1);
```

TypeScript preserves the callback's parameter types.

An invalid invocation is rejected during type checking:

```typescript
// Type error
search(123, "first");
```

### 4.4 Timer Types

Browser environments commonly return a numeric timer ID.

Node.js environments commonly return a Timeout object.

Using:

```typescript
ReturnType<typeof setTimeout>
```

allows TypeScript to derive the appropriate timer type
from the available environment declarations.

This is particularly useful in applications such as
Next.js that contain both browser and server code.

### 4.5 Debouncing a React Value

```tsx
import { useEffect, useState } from "react";

function useDebouncedValue<T>(
  value: T,
  delay: number
): T {
  const [debouncedValue, setDebouncedValue] =
    useState<T>(() => value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(() => value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

Usage:

```tsx
function SearchInput() {
  const [query, setQuery] = useState("");

  const debouncedQuery =
    useDebouncedValue(query, 400);

  return (
    <>
      <input
        value={query}
        onChange={(event) =>
          setQuery(event.target.value)
        }
      />

      <p>Committed query: {debouncedQuery}</p>
    </>
  );
}
```

The input updates immediately.

The debounced value updates after the waiting period.

This distinction is essential for responsive controlled
inputs.

---

## 5. SignalBoard Implementation

The following examples explain patterns relevant to
SignalBoard's Discover feature.

They are educational implementations and should not
be treated as verified copies of the repository.

### 5.1 Discover Search Requirements

The Discover feature searches multiple data sources:

- Technology: Hacker News.
- Developers: GitHub.
- Locations: Geoapify.

Search input is represented by two distinct values:

1. The immediate draft input.
2. The committed search query represented by the URL.

The draft input changes immediately as the user types.

The committed query changes after the debounce period
or an explicit search-related action.

TanStack Query uses the committed query to identify
and retrieve server data.

### 5.2 State Ownership

| State | Owner | Update Behavior |
|---|---|---|
| Draft search input | React local state | Immediate |
| Pending timer | Hook or debounce utility | Each relevant input change |
| Committed search query | URL search parameters | Debounced or explicit |
| Search category | URL search parameters | Explicit |
| Page | URL or query pagination state | According to pagination strategy |
| Search results | TanStack Query | Query lifecycle |

Separating these responsibilities prevents the application
from treating every keystroke as a committed search.

### 5.3 Discover Execution Flow

```mermaid
flowchart TD
    A[User types] --> B[Update draft input immediately]
    B --> C[Cancel previous timer]
    C --> D[Schedule 400ms timer]
    D --> E{Another input change?}
    E -->|Yes| B
    E -->|No| F[Normalize query]
    F --> G[Commit URL search parameters]
    G --> H[Update TanStack Query identity]
    H --> I[Retrieve or reuse search results]
    I --> J[Render results]
```

The query identity changes only after the committed
search value changes.

TanStack Query may retrieve data from its cache rather
than execute a new network request.

### 5.4 Pure URL Construction

The calculation of the next URL can be separated from
the navigation operation.

```typescript
type SearchCategory =
  | "all"
  | "technology"
  | "developers"
  | "locations";

interface DiscoverSearch {
  query: string;
  category: SearchCategory;
  page: number;
}

function createDiscoverHref(
  search: DiscoverSearch
): string {
  const params = new URLSearchParams();

  const query = search.query.trim();

  if (query) {
    params.set("q", query);
  }

  if (search.category !== "all") {
    params.set("category", search.category);
  }

  if (search.page > 1) {
    params.set("page", String(search.page));
  }

  const queryString = params.toString();

  return queryString
    ? `/discover?${queryString}`
    : "/discover";
}
```

The function creates a URL without navigating.

It uses a locally owned URLSearchParams instance.

Navigation remains an external operation:

```typescript
router.replace(
  createDiscoverHref({
    query: draftQuery,
    category,
    page: 1,
  })
);
```

This applies the Functional Core, Imperative Shell
principle documented in the Pure Functions article.

### 5.5 Why router.replace() Is Appropriate for Typing

Suppose a user pauses several times while entering
a query.

The committed queries might become:

```text
/discover?q=rea
/discover?q=react
/discover?q=react+hooks
```

Using router.push() for every debounced update would
create multiple browser history entries.

The user might need to press Back repeatedly to leave
the search page.

Using router.replace() updates the current history entry
instead of adding a new entry.

SignalBoard's design distinguishes between:

- Typing-driven URL updates using replace().
- Explicit category or pagination navigation using push()
  where appropriate.

This is a product-specific navigation policy rather
than a universal rule for every search interface.

### 5.6 Resetting Pagination

Suppose the user is viewing:

```text
/discover?q=react&category=developers&page=3
```

The user changes the query to "typescript".

Retaining page 3 may produce an incorrect or confusing
starting point for the new search.

The committed search should reset to its initial page:

```text
/discover?q=typescript&category=developers
```

For an infinite query, a new search identity starts a
different infinite-query cache entry with its configured
initial page parameter, unless that entry already exists.

Debouncing determines when the new query is committed.

Pagination policy determines which page belongs to that
new query.

These are separate responsibilities.

### 5.7 Category Changes During a Pending Debounce

Consider this sequence:

1. The committed query is "react".
2. The user types "typescript".
3. A debounce timer is pending.
4. The user selects the Developers category.
5. The original timer has not yet executed.

If the application does not cancel the pending timer,
the earlier scheduled operation might later overwrite
the category navigation.

SignalBoard's intended behavior is to:

- Cancel the pending search update.
- Normalize the latest draft query.
- Commit the selected category.
- Reset pagination.
- Navigate using the appropriate history policy.

The category selection should not accidentally commit
an obsolete search value.

### 5.8 Browser Back and Forward Navigation

Consider a pending search update followed by browser
Back navigation.

Without proper coordination, the pending timer may
execute after navigation and overwrite the restored URL.

A robust URL-state implementation must:

- Cancel obsolete pending work.
- Read the restored URL parameters.
- Synchronize the draft input with the restored query.
- Avoid scheduling an unnecessary replacement navigation.

The exact implementation depends on how the application
distinguishes user edits from external URL changes.

A generic debounced-value hook alone does not solve
all URL synchronization problems.

### 5.9 Debouncing and Independent Discover Queries

The Discover All view uses independent queries for its
different data sources.

Debouncing should occur before the committed query
is consumed by those queries.

Conceptually:

```text
Draft input
    |
    v
Debounced committed query
    |
    +--> Technology query
    |
    +--> Developers query
    |
    +--> Locations query
```

The three sources can then execute independently.

There is no need to introduce a separate debounce timer
inside each source's query function.

Centralizing the search commitment provides consistent
query identity across the source sections.

### 5.10 Source Reference Areas

| Source Area | Relevant Responsibility |
|---|---|
| features/discover/hooks/use-discover-url-state.ts | Draft and committed URL state |
| features/discover/hooks/use-discover-infinite.ts | Infinite-query identity and pagination |
| features/discover/ | Search components and query integration |
| app/api/discover/route.ts | Search request validation and execution |
| docs/adr/0001-discover-url-state.md | URL-state architectural decisions |
| docs/adr/0002-independent-discover-queries.md | Independent query architecture |

Exact implementation details and test references must
be verified during the final handbook review.

---

## 6. Common Mistakes

### 6.1 Creating a New Debounced Function for Every Event

Incorrect:

```typescript
function handleChange(query: string) {
  const search = debounce(
    executeSearch,
    400
  );

  search(query);
}
```

Every invocation creates a new lexical environment
and an independent timer.

The timers cannot cancel one another.

Correct:

```typescript
const search = debounce(
  executeSearch,
  400
);

function handleChange(query: string) {
  search(query);
}
```

All calls share the same debounced function instance.

In React, that instance must also have an appropriate
lifecycle across renders.

### 6.2 Declaring the Timer Inside the Returned Function

Incorrect:

```javascript
function debounce(callback, delay) {
  return (...args) => {
    let timer;

    clearTimeout(timer);

    timer = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}
```

The timer variable is recreated for every invocation.

It cannot retain the previous timer identifier.

Correct:

```javascript
function debounce(callback, delay) {
  let timer;

  return (...args) => {
    clearTimeout(timer);

    timer = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}
```

The timer belongs to the enclosing lexical environment.

### 6.3 Debouncing Controlled Input State

Incorrect:

```tsx
<input
  value={query}
  onChange={(event) =>
    debouncedSetQuery(event.target.value)
  }
/>
```

The displayed value is controlled by query, but its
update has been delayed.

This can make typing feel unresponsive and may cause
React to restore the previous controlled value.

Correct:

```tsx
<input
  value={query}
  onChange={(event) =>
    setQuery(event.target.value)
  }
/>
```

Debounce the derived search operation instead.

### 6.4 Forgetting Cleanup

```tsx
useEffect(() => {
  setTimeout(() => {
    executeSearch(query);
  }, 400);
}, [query]);
```

Each query change schedules another timer.

No previous timer is cancelled.

Correct:

```tsx
useEffect(() => {
  const timer = setTimeout(() => {
    executeSearch(query);
  }, 400);

  return () => {
    clearTimeout(timer);
  };
}, [query, executeSearch]);
```

The executeSearch dependency should have an appropriate
stable identity or be defined within the effect.

### 6.5 Confusing Debouncing with Request Cancellation

```typescript
clearTimeout(timer);
```

This cancels a pending timer.

It does not cancel a network request that has already
started.

For an active fetch request, use an AbortSignal and
AbortController where appropriate.

### 6.6 Assuming Debouncing Eliminates Race Conditions

A user may pause long enough to initiate one search,
then continue typing and initiate another.

The first request may finish after the second request.

Debouncing reduces the number of requests but does
not guarantee completion order.

### 6.7 Debouncing Inside a TanStack Query queryFn

Incorrect architectural approach:

```tsx
useQuery({
  queryKey: ["search", query],
  queryFn: () =>
    delayedSearch(query),
});
```

If delayedSearch implements debouncing, every keystroke
can still create a new query identity.

Depending on the implementation, cancelled debounce
invocations may also leave unresolved promises.

Prefer debouncing the input that determines the
query key.

```tsx
const debouncedQuery =
  useDebouncedValue(query, 400);

useQuery({
  queryKey: ["search", debouncedQuery],
  queryFn: ({ signal }) =>
    search(debouncedQuery, signal),
});
```

### 6.8 Assuming setTimeout Guarantees Exact Timing

```typescript
setTimeout(callback, 400);
```

This does not guarantee execution at exactly 400ms.

The callback becomes eligible to execute after the
timer delay, subject to host scheduling and event-loop
availability.

### 6.9 Using Debouncing as a Security Control

Client-side debouncing can reduce ordinary request
frequency.

It cannot prevent a malicious client from sending
requests directly to an API.

Server-side rate limiting and authorization remain
necessary where applicable.

### 6.10 Using an Excessively Long Delay

A long debounce period may reduce request frequency,
but it can make search feel slow.

The delay should be evaluated together with network
latency and rendering time.

### 6.11 Passing Mutable Objects as Pending Arguments

```typescript
const filters = {
  category: "technology",
};

debouncedSearch(filters);

filters.category = "developers";
```

If the callback executes later, it may observe the
modified object.

Debouncing retains argument references, not automatic
deep copies.

Use immutable input values or create an appropriate
snapshot when scheduling.

### 6.12 Treating a Debounced Callback as an Immediate Result

```typescript
const result = debouncedSearch("react");
```

A typical trailing-edge debounce returns immediately
without executing the underlying callback.

Its return value is not the future search result.

Promise-returning debounce utilities require an explicit
contract for cancelled and superseded invocations.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Closures

A closure allows a function to retain access to variables
from its enclosing lexical environment.

```javascript
function debounce(callback, delay) {
  let timer;

  return function execute(...args) {
    clearTimeout(timer);

    timer = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}
```

The returned execute function retains access to:

- callback.
- delay.
- timer.

Even after debounce() has returned, those bindings
remain available while the returned function is reachable.

### 7.2 Independent Closure Instances

```javascript
const searchUsers = debounce(
  (query) => console.log("Users:", query),
  400
);

const searchProducts = debounce(
  (query) => console.log("Products:", query),
  400
);
```

Each call to debounce() creates an independent lexical
environment.

searchUsers and searchProducts do not share timer state.

Calling searchProducts does not cancel a pending
searchUsers operation.

### 7.3 Higher-Order Functions

debounce() is a higher-order function because it:

- Receives a function as an argument.
- Returns another function.

The returned function controls when the original
function executes.

This is an example of wrapping behavior without
changing the original function's business logic.

### 7.4 Timers and Host APIs

setTimeout() and clearTimeout() are host-provided APIs.

They are not defined by the core ECMAScript language
specification.

Browsers and Node.js provide timer implementations
with environment-specific behavior.

The JavaScript engine executes the callback when the
host schedules it and execution becomes available.

### 7.5 The Event Loop

A simplified sequence:

1. JavaScript executes the current input handler.
2. The handler schedules a timer.
3. The current synchronous execution completes.
4. The host tracks the timer delay.
5. Once eligible, the timer callback is scheduled.
6. The event loop allows the callback to execute when
   the relevant execution conditions are satisfied.

Promise microtasks can execute before an eligible
timer callback.

Long-running synchronous JavaScript can delay the
callback beyond its requested waiting period.

### 7.6 Task Scheduling vs Microtasks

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

Expected output in an ordinary browser script:

```text
Start
End
Promise
Timer
```

A zero-delay timer does not execute synchronously.

A debounce with a zero delay can still defer work
and combine certain synchronous bursts of calls.

### 7.7 Leading Edge

The leading edge is the beginning of a burst of
invocations.

A leading-edge debounce executes immediately when
the burst begins.

Subsequent invocations are suppressed until the
configured inactivity period has passed.

### 7.8 Trailing Edge

The trailing edge is the end of a burst of invocations.

A trailing-edge debounce executes after the configured
period of inactivity.

This is commonly used for search input.

### 7.9 Leading and Trailing Edges Together

Some implementations support both behaviors.

The first invocation executes immediately.

If additional invocations occur during the burst,
the latest invocation can execute after the burst
settles.

A common contract is to avoid executing a second
trailing call when the burst contains only one
invocation.

Exact behavior depends on the utility's documented
semantics.

### 7.10 Maximum Waiting Time

A pure trailing-edge debounce can postpone execution
indefinitely if events continue without a sufficiently
long pause.

A maxWait option places an additional bound on how
long execution may be postponed by repeated calls.

This is useful for:

- Autosave.
- Continuous editing.
- Long-running interaction streams.
- Periodic progress synchronization.

The actual execution time remains subject to host
scheduling.

### 7.11 Debouncing vs Throttling

Debouncing waits for a suitable period of inactivity.

Throttling limits execution frequency during continuing
activity.

For example:

- Debounce: search after typing stops.
- Throttle: update scroll progress periodically while
  scrolling continues.

| Characteristic | Debouncing | Throttling |
|---|---|---|
| Primary objective | Wait for activity to settle | Limit execution frequency |
| Continuous events | May postpone trailing execution | Can continue executing periodically |
| Search input | Commonly appropriate | Sometimes appropriate |
| Scroll progress | Often unsuitable alone | Commonly appropriate |
| Autosave | Useful with maxWait | Useful for periodic updates |
| Final event | Captured by trailing execution | Depends on trailing configuration |

### 7.12 Debouncing vs Delaying

A delay schedules every invocation for later execution.

```javascript
function delay(callback, duration) {
  return (...args) => {
    setTimeout(() => {
      callback(...args);
    }, duration);
  };
}
```

Three calls create three timers.

A trailing-edge debounce cancels superseded pending
invocations.

Three rapid calls may produce only one execution.

### 7.13 Debouncing and Purity

The debounce utility intentionally maintains state.

It schedules and cancels timers.

It may invoke a callback that performs side effects.

The returned debounced function is therefore stateful
and impure.

The operation being wrapped can still contain pure
business logic.

### 7.14 Debouncing and Reference Identity

A debounce instance has its own timer state.

Creating a new instance changes the identity of the
function and creates independent scheduling state.

This is particularly important in React because
component functions execute again during rendering.

---

## 8. How It Works

Assume:

```javascript
const search = debounce(
  executeSearch,
  400
);
```

The user enters "react".

### Step 1 — Time 0ms

```javascript
search("r");
```

A timer is scheduled for approximately 400ms.

### Step 2 — Time 100ms

```javascript
search("re");
```

The previous timer is cancelled.

A new timer is scheduled for approximately 500ms.

### Step 3 — Time 200ms

```javascript
search("rea");
```

The previous timer is cancelled.

A new timer is scheduled for approximately 600ms.

### Step 4 — Time 300ms

```javascript
search("reac");
```

The previous timer is cancelled.

A new timer is scheduled for approximately 700ms.

### Step 5 — Time 400ms

```javascript
search("react");
```

The previous timer is cancelled.

A new timer is scheduled for approximately 800ms.

### Step 6 — Time 800ms or Later

No additional invocation has occurred.

The callback executes with the latest arguments:

```javascript
executeSearch("react");
```

### Execution Table

| Invocation Time | Input | Previous Timer | New Target Time |
|---|---|---|---|
| 0ms | r | None | 400ms |
| 100ms | re | Cancelled | 500ms |
| 200ms | rea | Cancelled | 600ms |
| 300ms | reac | Cancelled | 700ms |
| 400ms | react | Cancelled | 800ms |
| 800ms or later | — | Executes | — |

Five input events occur.

Only one underlying search executes.

The exact execution time depends on event-loop
availability.

---

## 9. Detailed Implementation

### 9.1 Reusable Debounce with Cancellation and Flush

A professional debounce utility may need more than
basic trailing-edge behavior.

Useful operations include:

- execute: schedule the latest invocation.
- cancel: discard pending work.
- flush: execute pending work immediately.
- pending: determine whether work is scheduled.

```typescript
interface Debounced<Args extends unknown[]> {
  (...args: Args): void;

  cancel(): void;

  flush(): void;

  pending(): boolean;
}

export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number
): Debounced<Args> {
  if (!Number.isFinite(delay) || delay < 0) {
    throw new RangeError(
      "Delay must be a finite nonnegative number"
    );
  }

  let timer:
    | ReturnType<typeof setTimeout>
    | undefined;

  let latestArgs: Args | undefined;

  function cancelTimer(): void {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  }

  function invoke(): void {
    const args = latestArgs;

    latestArgs = undefined;

    if (args !== undefined) {
      callback(...args);
    }
  }

  function execute(...args: Args): void {
    cancelTimer();

    latestArgs = args;

    timer = setTimeout(() => {
      timer = undefined;

      invoke();
    }, delay);
  }

  execute.cancel = (): void => {
    cancelTimer();

    latestArgs = undefined;
  };

  execute.flush = (): void => {
    cancelTimer();

    invoke();
  };

  execute.pending = (): boolean => {
    return timer !== undefined;
  };

  return execute;
}
```

This implementation supports trailing-edge execution.

It does not implement leading-edge behavior, maxWait,
automatic Promise handling, or dynamic this preservation.

Those requirements should be considered separately.

### 9.2 Understanding cancel()

```typescript
const search = debounce(
  executeSearch,
  400
);

search("react");

search.cancel();
```

The pending timer is cleared.

The retained arguments are discarded.

executeSearch() does not run for the cancelled
invocation.

The debounced function remains reusable.

```typescript
search("typescript");
```

A new timer can be scheduled.

### 9.3 Understanding flush()

```typescript
search("react");

search.flush();
```

flush() cancels the pending timer and immediately
executes the latest pending invocation.

This is useful when a user:

- Presses Enter.
- Clicks a Search button.
- Explicitly saves a document.
- Completes an editing interaction.

Calling flush() when nothing is pending does nothing
in this implementation.

### 9.4 Understanding pending()

```typescript
search("react");

search.pending();
// true

search.cancel();

search.pending();
// false
```

pending() reports whether a timer is currently
scheduled.

It does not report whether an asynchronous operation
started by the callback is still running.

Those are separate states.

### 9.5 Why Retained Arguments Are Cleared Before Execution

```typescript
function invoke(): void {
  const args = latestArgs;

  latestArgs = undefined;

  if (args !== undefined) {
    callback(...args);
  }
}
```

Clearing the retained arguments before calling the
callback has two benefits.

First, the utility no longer retains the previous
argument references unnecessarily.

Second, if the callback invokes the debounced
function again, the new pending arguments are not
accidentally cleared after the callback returns.

This supports reentrant usage more safely.

### 9.6 Preserving this

The previous implementation is appropriate for
ordinary standalone callbacks.

However, some functions depend on their dynamic
this value.

```javascript
const service = {
  name: "Search Service",

  search(query) {
    console.log(this.name, query);
  },
};
```

Passing the method directly can lose its receiver:

```javascript
const search = debounce(
  service.search,
  400
);
```

One solution is explicit binding:

```javascript
const search = debounce(
  service.search.bind(service),
  400
);
```

Another solution is a wrapper:

```javascript
const search = debounce(
  (query) => service.search(query),
  400
);
```

A receiver-preserving debounce can use a regular
function and apply():

```typescript
function debounceMethod<
  This,
  Args extends unknown[]
>(
  callback: (this: This, ...args: Args) => void,
  delay: number
) {
  let timer:
    | ReturnType<typeof setTimeout>
    | undefined;

  return function (
    this: This,
    ...args: Args
  ): void {
    clearTimeout(timer);

    const context = this;

    timer = setTimeout(() => {
      timer = undefined;

      callback.apply(context, args);
    }, delay);
  };
}
```

The wrapper retains the receiver and arguments from
the latest invocation.

### 9.7 Leading-Edge Debounce

```typescript
function debounceLeading<
  Args extends unknown[]
>(
  callback: (...args: Args) => void,
  delay: number
): (...args: Args) => void {
  let timer:
    | ReturnType<typeof setTimeout>
    | undefined;

  return (...args: Args) => {
    const shouldExecute =
      timer === undefined;

    clearTimeout(timer);

    timer = setTimeout(() => {
      timer = undefined;
    }, delay);

    if (shouldExecute) {
      callback(...args);
    }
  };
}
```

The first call executes immediately.

Each subsequent call resets the inactivity timer.

The next immediate execution becomes available after
a complete inactivity period.

This implementation does not execute a trailing call.

It is an educational implementation without lifecycle
cancellation methods.

### 9.8 Leading and Trailing Debounce

```typescript
interface DebounceOptions {
  leading?: boolean;
  trailing?: boolean;
}

function debounceWithEdges<
  Args extends unknown[]
>(
  callback: (...args: Args) => void,
  delay: number,
  options: DebounceOptions = {}
) {
  const {
    leading = false,
    trailing = true,
  } = options;

  let timer:
    | ReturnType<typeof setTimeout>
    | undefined;

  let latestArgs: Args | undefined;

  function invoke(): void {
    const args = latestArgs;

    latestArgs = undefined;

    if (args !== undefined) {
      callback(...args);
    }
  }

  function execute(...args: Args): void {
    const firstCall =
      timer === undefined;

    latestArgs = args;

    clearTimeout(timer);

    timer = setTimeout(() => {
      timer = undefined;

      if (trailing) {
        invoke();
      } else {
        latestArgs = undefined;
      }
    }, delay);

    if (leading && firstCall) {
      invoke();
    }
  }

  execute.cancel = (): void => {
    clearTimeout(timer);

    timer = undefined;
    latestArgs = undefined;
  };

  return execute;
}
```

Usage:

```typescript
const search = debounceWithEdges(
  executeSearch,
  400,
  {
    leading: true,
    trailing: true,
  }
);
```

If the burst contains a single call, the leading
execution consumes the pending arguments.

The trailing timer therefore has nothing to execute.

If additional calls occur, their latest arguments
are retained for trailing execution.

This example does not implement maxWait or flush.

### 9.9 Maximum Wait Implementation

A simplified trailing-edge implementation can use
two timers:

- An inactivity timer.
- A maximum-wait timer.

```typescript
function debounceWithMaxWait<
  Args extends unknown[]
>(
  callback: (...args: Args) => void,
  delay: number,
  maxWait: number
) {
  if (
    !Number.isFinite(delay) ||
    !Number.isFinite(maxWait) ||
    delay < 0 ||
    maxWait < delay
  ) {
    throw new RangeError(
      "Expected 0 <= delay <= maxWait"
    );
  }

  let timer:
    | ReturnType<typeof setTimeout>
    | undefined;

  let maxTimer:
    | ReturnType<typeof setTimeout>
    | undefined;

  let latestArgs: Args | undefined;

  function clearTimers(): void {
    clearTimeout(timer);
    clearTimeout(maxTimer);

    timer = undefined;
    maxTimer = undefined;
  }

  function invoke(): void {
    const args = latestArgs;

    clearTimers();

    latestArgs = undefined;

    if (args !== undefined) {
      callback(...args);
    }
  }

  function execute(...args: Args): void {
    latestArgs = args;

    if (maxTimer === undefined) {
      maxTimer = setTimeout(
        invoke,
        maxWait
      );
    }

    clearTimeout(timer);

    timer = setTimeout(
      invoke,
      delay
    );
  }

  execute.cancel = (): void => {
    clearTimers();

    latestArgs = undefined;
  };

  execute.flush = invoke;

  return execute;
}
```

Example:

```typescript
const saveDocument = debounceWithMaxWait(
  persistDocument,
  500,
  3000
);
```

If editing stops, persistence occurs after approximately
500ms.

If editing continues without interruption, the
maximum-wait timer makes persistence eligible after
approximately 3000ms.

The next invocation starts a new scheduling window.

This is a simplified contract, not a complete
replacement for every behavior of an established
debounce library.

### 9.10 A Simple Throttle Implementation

```typescript
function throttleLeading<
  Args extends unknown[]
>(
  callback: (...args: Args) => void,
  interval: number
): (...args: Args) => void {
  if (
    !Number.isFinite(interval) ||
    interval < 0
  ) {
    throw new RangeError(
      "Invalid throttle interval"
    );
  }

  let lastExecution =
    Number.NEGATIVE_INFINITY;

  return (...args: Args) => {
    const now = performance.now();

    if (
      now - lastExecution >= interval
    ) {
      lastExecution = now;

      callback(...args);
    }
  };
}
```

Unlike leading-edge debouncing, repeated calls do not
reset the waiting period.

Once the interval has passed, another invocation
can execute.

This implementation does not guarantee a trailing
execution.

### 9.11 React Debounced Value Hook

```tsx
import {
  useEffect,
  useState,
} from "react";

export function useDebouncedValue<T>(
  value: T,
  delay: number
): T {
  const [debouncedValue, setDebouncedValue] =
    useState<T>(() => value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(() => value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

The initial debounced value is available immediately.

Subsequent changes are delayed.

The initializer and updater use functions so that T
can itself be a function value without React
interpreting it as an initializer or updater.

The delay is assumed to be valid.

### 9.12 React Effect Cleanup Execution

Suppose query changes from "rea" to "react".

The previous effect captured "rea" and scheduled
a timer.

React subsequently processes the changed dependencies.

Before running the replacement effect setup, React
runs the previous effect cleanup.

The previous timer is cancelled.

The new effect captures "react" and schedules
another timer.

This demonstrates the relationship between:

- React render snapshots.
- Closures.
- Effect dependencies.
- Cleanup functions.
- Timer cancellation.

Effect timing is controlled by React.

The debounce period in this implementation begins
when the effect setup executes, rather than at the
exact instant of the browser input event.

### 9.13 React Strict Mode

React Strict Mode can perform an additional development
setup and cleanup cycle for effects.

A correctly implemented timer effect should tolerate:

```text
Setup
Cleanup
Setup
```

The first cleanup cancels the first timer.

The replacement setup creates another timer.

Missing cleanup can cause unexpected duplicate
executions.

Strict Mode is revealing a lifecycle management
problem rather than creating a production requirement
to suppress all repeated renders.

### 9.14 Creating a Debounced Callback During Rendering

Problematic:

```tsx
function SearchInput() {
  const search = debounce(
    executeSearch,
    400
  );

  return (
    <input
      onChange={(event) =>
        search(event.target.value)
      }
    />
  );
}
```

Each render creates a new debounce instance.

If input changes cause rendering, subsequent events
may use different instances.

Older instances can retain pending timers.

### 9.15 Why useCallback Alone Is Not Always Enough

Consider:

```tsx
const search = useCallback(
  debounce(executeSearch, 400),
  [executeSearch]
);
```

JavaScript evaluates debounce(executeSearch, 400)
before calling useCallback().

A new wrapper is therefore constructed during each
render, even if React returns the previously cached
function.

If executeSearch changes identity, React may return
a different debounce instance.

Pending work associated with the old instance must
still be managed.

useCallback() does not automatically cancel timers.

### 9.16 useMemo with Explicit Cleanup

```tsx
const search = useMemo(
  () => debounce(executeSearch, 400),
  [executeSearch]
);

useEffect(() => {
  return () => {
    search.cancel();
  };
}, [search]);
```

useMemo() caches the constructed debounce instance
while its dependencies remain unchanged.

The effect cancels pending work when that instance
is replaced or the component unmounts.

This can be appropriate when executeSearch is stable
and cancelling pending work on replacement is the
desired behavior.

However, useMemo() is a performance optimization,
not a permanent resource-lifetime guarantee.

A value-based hook may be simpler for ordinary search
input.

### 9.17 A Reusable Debounced Callback Hook

```tsx
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";

export function useDebouncedCallback<
  Args extends unknown[]
>(
  callback: (...args: Args) => void,
  delay: number
): Debounced<Args> {
  const callbackRef = useRef(callback);

  useLayoutEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debounced = useMemo(
    () =>
      debounce(
        (...args: Args) => {
          callbackRef.current(...args);
        },
        delay
      ),
    [delay]
  );

  useEffect(() => {
    return () => {
      debounced.cancel();
    };
  }, [debounced]);

  return debounced;
}
```

The debounce instance is recreated when delay changes.

The callback reference is synchronized after a committed
render.

The timer invokes the latest synchronized callback.

Cleanup cancels pending work when the instance is
replaced or the component unmounts.

This is intended for client-side interaction logic.

Important lifecycle considerations:

- Changing delay cancels pending work through cleanup.
- Changing callback does not ordinarily reset the timer.
- The latest callback may observe newer state than
  the state present when scheduling occurred.
- Passive cleanup does not provide a universal
  guarantee against every timer-versus-commit ordering.
- Applications requiring stronger lifecycle guarantees
  should define and test those requirements explicitly.

### 9.18 Latest Callback vs Scheduled Snapshot

Consider:

```tsx
const search = useDebouncedCallback(
  (query: string) => {
    executeSearch(query, category);
  },
  400
);
```

The callback can observe the latest synchronized
category when it eventually executes.

That may be desirable.

However, some operations must preserve the category
that existed when scheduling occurred.

In that case, pass it explicitly:

```tsx
const search = useDebouncedCallback(
  (
    query: string,
    category: SearchCategory
  ) => {
    executeSearch(query, category);
  },
  400
);
```

Usage:

```tsx
search(draftQuery, category);
```

The intended semantics determine whether the
application needs:

- Latest callback state.
- Scheduling-time argument snapshots.
- Cancellation when dependencies change.

There is no universal answer for every debounced
operation.

### 9.19 TanStack Query Integration

```tsx
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

interface SearchResult {
  id: string;
  title: string;
}

async function search(
  query: string,
  signal: AbortSignal
): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    q: query,
  });

  const response = await fetch(
    `/api/search?${params.toString()}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(
      `Search failed: ${response.status}`
    );
  }

  return response.json();
}
```

For production use, validate the JSON response
against the expected runtime schema.

Component:

```tsx
function SearchPage() {
  const [draftQuery, setDraftQuery] =
    useState("");

  const debouncedQuery =
    useDebouncedValue(
      draftQuery.trim(),
      400
    );

  const searchQuery = useQuery({
    queryKey: [
      "search",
      debouncedQuery,
    ],

    queryFn: ({ signal }) =>
      search(debouncedQuery, signal),

    enabled: debouncedQuery.length > 0,

    staleTime: 60_000,
  });

  const isDebouncing =
    draftQuery.trim() !== debouncedQuery;

  return (
    <>
      <input
        aria-label="Search"
        value={draftQuery}
        onChange={(event) =>
          setDraftQuery(event.target.value)
        }
      />

      {isDebouncing && (
        <p role="status">
          Waiting for search input...
        </p>
      )}

      {!isDebouncing &&
        searchQuery.isFetching && (
          <p role="status">
            Searching...
          </p>
        )}

      {!isDebouncing &&
        searchQuery.isError && (
          <p role="alert">
            Unable to complete search.
          </p>
        )}

      {!isDebouncing &&
        searchQuery.data?.map((result) => (
          <p key={result.id}>
            {result.title}
          </p>
        ))}
    </>
  );
}
```

The example intentionally hides results associated
with the previous committed query while the user
is editing.

Another valid UX policy is to retain previous results
and label them clearly.

### 9.20 Debouncing State vs Query State

These states describe different stages:

| State | Meaning |
|---|---|
| Draft input changed | User has edited the input |
| Debounce pending | New input has not been committed |
| Query enabled | Query is eligible for execution |
| isFetching | Query function is currently fetching |
| isPending | Query does not yet have successful data |
| isLoading | Initial pending query is actively fetching |
| isError | Query is in an error state |
| isSuccess | Query has successful data |

A disabled query without cached data can have
status pending while fetchStatus is idle.

Therefore, isPending alone should not always be
used to indicate active network loading.

### 9.21 Debouncing and Query Keys

Incorrect:

```tsx
useQuery({
  queryKey: ["search"],
  queryFn: () =>
    search(debouncedQuery, signal),
});
```

Apart from the undefined signal in this example,
the query key omits a dependency that determines
the retrieved data.

Different search terms would share the same cache
identity.

Correct:

```tsx
useQuery({
  queryKey: [
    "search",
    debouncedQuery,
  ],

  queryFn: ({ signal }) =>
    search(debouncedQuery, signal),
});
```

Debouncing controls when the identity changes.

The query key describes what data is being requested.

### 9.22 Debouncing and Request Cancellation

Debouncing prevents certain operations from starting.

Cancellation attempts to stop operations that have
already started.

```typescript
const controller = new AbortController();

fetch("/api/search?q=react", {
  signal: controller.signal,
});

controller.abort();
```

The AbortController aborts its associated signal.

fetch() observes the signal and can reject the
operation.

Cancellation does not necessarily reverse work
already performed by the server.

### 9.23 Manual Search with Timer and Request Cancellation

```typescript
function createSearchController<T>(
  search: (
    query: string,
    signal: AbortSignal
  ) => Promise<T>,

  onResult: (result: T) => void,

  onError: (error: unknown) => void,

  delay: number
) {
  let controller:
    | AbortController
    | undefined;

  let requestVersion = 0;

  const schedule = debounce(
    async (
      query: string,
      version: number
    ) => {
      const currentController =
        new AbortController();

      controller = currentController;

      try {
        const result = await search(
          query,
          currentController.signal
        );

        if (
          version === requestVersion &&
          !currentController.signal.aborted
        ) {
          onResult(result);
        }
      } catch (error) {
        if (
          version === requestVersion &&
          !currentController.signal.aborted
        ) {
          onError(error);
        }
      } finally {
        if (
          controller === currentController
        ) {
          controller = undefined;
        }
      }
    },
    delay
  );

  function cancel(): void {
    requestVersion += 1;

    schedule.cancel();

    controller?.abort();

    controller = undefined;
  }

  return {
    execute(query: string): void {
      cancel();

      const normalized = query.trim();

      if (!normalized) {
        return;
      }

      schedule(
        normalized,
        requestVersion
      );
    },

    cancel,
  };
}
```

This implementation combines three separate mechanisms:

1. Debouncing prevents superseded pending searches
   from starting.

2. AbortController attempts to cancel the previous
   active request.

3. requestVersion prevents obsolete results from
   being published even if the underlying search
   ignores cancellation.

The result and error handlers are assumed not to
throw.

A production implementation must also define loading
state, error reporting, empty-input behavior, and
resource ownership.

When TanStack Query already manages the server-state
lifecycle, a separate manual request controller may
introduce unnecessary duplication.

### 9.24 TanStack Query Cancellation

TanStack Query provides an AbortSignal to query
functions.

```tsx
queryFn: ({ signal }) =>
  search(debouncedQuery, signal)
```

Passing that signal to fetch() allows the request
to participate in TanStack Query's cancellation
mechanism.

Important distinctions:

- Changing the draft input does not immediately
  change the committed query.
- The previous query can remain active during the
  debounce period.
- When the query becomes inactive or obsolete,
  cancellation behavior depends on its lifecycle
  and whether the signal is consumed.
- Other components may still observe the previous
  query.
- Different query keys keep different results in
  different cache entries.

Debouncing and query cancellation should not be
treated as interchangeable mechanisms.

### 9.25 URL-Driven Search Integration

For a URL-driven search, the conceptual pipeline is:

```text
Draft input
    |
    v
Debounced URL commitment
    |
    v
Committed URL parameters
    |
    v
TanStack Query key
    |
    v
Query function
```

Avoid introducing two independent debounce delays:

```text
Draft input
    |
    v
400ms URL debounce
    |
    v
400ms query debounce
    |
    v
Network request
```

Unless intentionally required, this adds unnecessary
latency.

Choose one authoritative commitment boundary.

SignalBoard uses the URL as the committed search
state.

### 9.26 Explicit Search Submission

An explicit search action may bypass the waiting
period.

```tsx
function handleSubmit(
  event: React.FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  debouncedCommit.cancel();

  commitSearch(draftQuery.trim());
}
```

Alternatively:

```typescript
debouncedCommit.flush();
```

flush() executes the currently retained invocation.

Direct commitment is more appropriate when the
explicit action must incorporate additional current
state that differs from the pending arguments.

### 9.27 Clearing Search Input

A user who clears a search field may expect the
results to disappear immediately.

Waiting another 400ms can be undesirable.

```typescript
function handleChange(value: string) {
  setDraftQuery(value);

  if (value.trim() === "") {
    debouncedCommit.cancel();

    commitSearch("");

    return;
  }

  debouncedCommit(value);
}
```

This implements an explicit product policy:

- Nonempty input is debounced.
- Empty input is committed immediately.

The query can then become disabled or return to
its empty-state behavior.

### 9.28 Established Debounce Libraries

A mature utility library may be preferable when
the application requires:

- Leading and trailing execution.
- maxWait.
- Cancellation.
- Flush.
- Receiver preservation.
- Well-documented edge cases.
- Compatibility across environments.

Example using Lodash:

```typescript
import debounce from "lodash/debounce";

const search = debounce(
  executeSearch,
  400,
  {
    leading: false,
    trailing: true,
    maxWait: 2000,
  }
);
```

Usage:

```typescript
search("react");

search.cancel();

search("typescript");

search.flush();
```

The dependency and corresponding TypeScript declarations
must be available in the project.

Lodash is an architectural alternative, not a required
new SignalBoard dependency.

### 9.29 Promise-Returning Debounced Functions

Consider:

```typescript
const result =
  await debouncedSearch("react");
```

What should happen if another invocation supersedes
this call before execution?

Possible contracts include:

- Reject the superseded promise with a cancellation
  error.
- Resolve all waiting promises with the final
  invocation's result.
- Return a distinct cancellation result.
- Expose no Promise for individual scheduled calls.

There is no universal contract.

A poorly designed implementation may leave superseded
promises pending forever.

If the caller does not need a result for each
invocation, a void-returning scheduling interface
is often simpler.

---

## 10. Execution Flow

### 10.1 Basic Trailing-Edge Debounce

```mermaid
flowchart TD
    A[Invoke debounced function] --> B{Existing timer?}
    B -->|Yes| C[Cancel timer]
    B -->|No| D[Retain latest arguments]
    C --> D
    D --> E[Schedule new timer]
    E --> F{Another invocation before execution?}
    F -->|Yes| A
    F -->|No| G[Execute callback]
    G --> H[Clear retained scheduling state]
```

### 10.2 Closure Lifecycle

```mermaid
flowchart TD
    A[Call debounce factory] --> B[Create lexical environment]
    B --> C[Store callback and delay]
    B --> D[Create timer binding]
    B --> E[Return wrapper function]
    E --> F[First invocation]
    E --> G[Second invocation]
    F --> D
    G --> D
```

Both invocations access the same retained timer binding.

### 10.3 React Effect Cleanup

```mermaid
sequenceDiagram
    participant User
    participant React
    participant Effect
    participant Timer

    User->>React: Enter rea
    React->>Effect: Run setup
    Effect->>Timer: Schedule timer A
    User->>React: Enter react
    React->>Effect: Run previous cleanup
    Effect->>Timer: Cancel timer A
    React->>Effect: Run new setup
    Effect->>Timer: Schedule timer B
    Timer->>React: Commit react after delay
```

### 10.4 Debouncing and Request Cancellation

```mermaid
flowchart TD
    A[New search input] --> B[Cancel pending timer]
    B --> C[Invalidate obsolete request identity]
    C --> D[Abort previous active request if required]
    D --> E[Schedule new timer]
    E --> F[Start new request]
    F --> G{Result still current?}
    G -->|Yes| H[Publish result]
    G -->|No| I[Ignore obsolete result]
```

### 10.5 URL-Driven Search

```mermaid
flowchart TD
    A[Draft input] --> B[Debounced commitment]
    B --> C[Construct URL]
    C --> D[Router replace or push]
    D --> E[Committed search parameters]
    E --> F[Query key]
    F --> G{Usable cached data?}
    G -->|Yes| H[Render cached data]
    G -->|No| I[Fetch data]
    I --> J[Update cache]
    J --> K[Render results]
```

Cached data may also be rendered while a background
refetch is active, depending on freshness and query
configuration.

### 10.6 Maximum Wait

```mermaid
flowchart TD
    A[First invocation] --> B[Start maximum-wait timer]
    A --> C[Start inactivity timer]
    D[Additional invocation] --> E[Reset inactivity timer]
    E --> C
    B --> F{Either timer executes}
    C --> F
    F --> G[Clear both timers]
    G --> H[Execute latest arguments]
```

---

## 11. When Not to Use Debouncing

### 11.1 Immediate User Feedback

Controlled input values should generally update
immediately.

Debounce expensive downstream operations rather
than the visible input state.

### 11.2 Continuous Progress Indicators

A scroll progress indicator should update while
scrolling occurs.

A trailing-edge debounce may update only after
scrolling stops.

Throttling or requestAnimationFrame() may be more
appropriate.

### 11.3 Animation

Animation generally requires updates coordinated
with rendering frames.

Debouncing is not a replacement for an animation
scheduler.

### 11.4 Critical Explicit Actions

Actions such as:

- Confirming a transaction.
- Submitting a completed form.
- Sending a message.
- Saving a critical record.

should not be delayed or silently discarded merely
because another invocation occurs.

Duplicate submission protection should be designed
explicitly.

### 11.5 Cheap Calculations

```typescript
const normalized = query.trim();
```

This calculation is usually inexpensive.

Introducing a debounce solely for such a transformation
would add complexity and latency without meaningful
benefit.

### 11.6 Every Event Must Be Preserved

Debouncing intentionally discards superseded pending
invocations.

It is unsuitable when every event must be processed.

Examples include:

- Audit records.
- Transaction events.
- Message delivery.
- Event ingestion.
- Certain telemetry requirements.

Batching or queuing may be more appropriate.

### 11.7 Server-Side Request Isolation

A module-level debounced function on a server can
accidentally combine calls from different users.

```typescript
const debouncedSearch =
  debounce(executeSearch, 400);
```

If this instance is shared across requests, one
user's invocation may cancel another user's work.

Server-side coalescing must have explicitly defined
ownership and identity boundaries.

---

## 12. Architectural Alternatives

| Technique | Primary Responsibility |
|---|---|
| Debouncing | Wait for activity to settle |
| Throttling | Limit execution frequency |
| requestAnimationFrame | Coordinate visual work with rendering |
| Request cancellation | Stop obsolete active operations |
| Request identity | Prevent obsolete results from being published |
| Caching | Reuse previously obtained results |
| Request deduplication | Share equivalent in-flight work |
| Batching | Combine multiple operations |
| Queuing | Preserve and schedule work |
| Rate limiting | Enforce request-frequency restrictions |
| Minimum query length | Avoid insufficient search input |
| Explicit submission | Search only after a deliberate action |
| useDeferredValue | Defer nonurgent React rendering |
| useTransition | Mark React updates as nonurgent |

### 12.1 Debouncing vs Caching

Debouncing controls when an operation starts.

Caching determines whether previously obtained data
can be reused.

A debounced search may still produce a network
request if no usable cached data exists.

A cached search may avoid a network request without
requiring debouncing.

The mechanisms complement each other.

### 12.2 Debouncing vs Request Deduplication

Request deduplication combines equivalent in-flight
requests.

Debouncing combines a burst of pending invocations
according to timing.

Searching for "react" and "typescript" represents
different request identities.

A debounce may discard the first pending invocation.

Request deduplication ordinarily should not combine
those two distinct searches.

### 12.3 Debouncing vs Batching

Debouncing typically retains only the latest pending
arguments.

Batching preserves multiple operations and processes
them together.

For example:

```text
Events: A, B, C

Debounce result: C

Batch result: [A, B, C]
```

The choice depends on whether earlier events may
be discarded.

### 12.4 Debouncing vs Rate Limiting

Debouncing is primarily a scheduling technique.

Rate limiting enforces an allowed frequency or
quota.

A debounce does not guarantee compliance with an
API's request quota across users, browser tabs,
components, or direct API clients.

### 12.5 Debouncing vs useDeferredValue

```tsx
const deferredQuery =
  useDeferredValue(query);
```

useDeferredValue() allows React to defer certain
rendering work.

It does not implement a fixed waiting period.

It does not inherently prevent a network request
for every input change.

Use debouncing when a timing-based commitment policy
is required.

Use deferred rendering when rendering priority is
the primary problem.

The techniques can be combined when both problems
exist.

### 12.6 Debouncing vs useTransition

useTransition() marks certain React updates as
nonurgent.

It allows urgent updates, such as typing, to remain
responsive while other rendering work is processed.

It does not implement timer-based debouncing or
automatic network request cancellation.

### 12.7 Debouncing vs Explicit Search

An explicit search interface might retrieve results
only when the user:

- Presses Enter.
- Clicks a Search button.
- Submits a form.

This provides predictable request behavior and may
be preferable for expensive or highly constrained
search operations.

Debounced live search is appropriate when immediate
discovery and interactive exploration are important.

---

## 13. Trade-offs and Limitations

### Advantages

- Reduces superseded pending operations.
- Can reduce unnecessary network requests.
- Can reduce server load.
- Can reduce API usage.
- Can reduce expensive repeated calculations.
- Supports responsive controlled input.
- Can reduce unnecessary URL updates.
- Provides a reusable event-handling pattern.

### Limitations

- Introduces intentional latency.
- Can discard intermediate invocations.
- Requires lifecycle management.
- Can introduce stale-closure problems.
- Does not automatically cancel active requests.
- Does not guarantee correct response ordering.
- Does not guarantee exact execution timing.
- Can postpone execution indefinitely without
  maxWait during continuous activity.
- Can make error and loading-state design more
  complicated.

### Security Considerations

Debouncing is not a security boundary.

Server-side controls may still need to enforce:

- Authentication.
- Authorization.
- Request validation.
- Rate limiting.
- Abuse prevention.
- Resource quotas.

Search values may contain sensitive information.

When search state is stored in the URL, consider
browser history, logs, analytics, referrer behavior,
and sharing.

### Accessibility Considerations

A debounced search interface should:

- Keep typing responsive.
- Provide an accessible input label.
- Communicate meaningful loading and error states.
- Avoid excessive live-region announcements.
- Support keyboard interaction.
- Preserve focus during result updates.
- Provide explicit submission where appropriate.

A screen reader should not be forced to announce
a complete new result collection for every keystroke.

---

## 14. Performance Considerations

### 14.1 Illustrative Request Reduction

Suppose a user enters ten characters at intervals
of 100ms.

Without debouncing:

```text
10 input changes
10 potential search requests
```

With a 400ms trailing-edge debounce:

```text
10 input changes
1 potential search request
```

Under these assumptions, the number of initiated
searches is reduced by 90%.

This is an illustrative calculation, not a measured
SignalBoard performance result.

Actual behavior depends on typing patterns, cache
state, query configuration, and network behavior.

### 14.2 End-to-End Search Latency

A search response may involve:

```text
Debounce delay
    +
Network and server processing
    +
Response validation and transformation
    +
Rendering
```

For example:

| Stage | Illustrative Duration |
|---|---|
| Debounce | 400ms |
| Network and server processing | 300ms |
| Transformation | 20ms |
| Rendering | 30ms |
| Total | 750ms |

These durations are illustrative.

Reducing network time does not eliminate the intentional
debounce delay.

### 14.3 Multiple Data Sources

For a search interface with three independent sources,
ten committed searches could potentially initiate
thirty source requests.

If debouncing reduces those ten commitments to one,
only three source requests may be needed.

Caching, cancellation, source-specific behavior, and
query deduplication can change the actual totals.

### 14.4 Memory Retention

A debounce instance may retain:

- Callback references.
- Latest arguments.
- Captured lexical variables.
- Timer identifiers.
- Objects referenced by the callback.

Large retained arguments can remain reachable until
execution or cancellation.

Clearing retained references after use helps avoid
unnecessary retention.

### 14.5 Main-Thread Blocking

Debouncing can reduce how often an expensive
calculation executes.

It does not reduce the cost of an individual
execution.

A calculation that blocks the main thread for 500ms
can still cause an unresponsive interface when it
finally runs.

Possible additional strategies include:

- More efficient algorithms.
- Memoization.
- Server-side aggregation.
- Web Workers.
- Incremental processing.
- Pagination.

### 14.6 Large Sports Datasets

For a sports analytics application such as SportMetrics,
debouncing may help control:

- Player search.
- Team search.
- Season filter changes.
- Statistical range filters.
- Expensive chart preparation.

However, retrieving hundreds of thousands of records
and filtering them repeatedly in the browser may
remain inefficient.

Database filtering, indexing, aggregation, and
pagination should be evaluated independently.

### 14.7 Measuring Effectiveness

Useful measurements include:

- Number of input events.
- Number of committed searches.
- Number of actual network requests.
- Number of cancelled requests.
- Cache hit behavior.
- Time from final input to displayed results.
- Server response latency.
- Main-thread processing time.
- API rate-limit consumption.

Browser Network and Performance panels can help
distinguish request reduction from rendering
improvements.

Do not assume that a lower request count automatically
produces a better user experience.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Empty Input

The application must define whether empty input:

- Clears results.
- Disables the query.
- Restores default results.
- Executes an unfiltered search.

The behavior may need to occur immediately rather
than after the debounce delay.

### 15.2 Whitespace-Only Input

```typescript
const normalized = query.trim();
```

Whitespace-only input can be treated as an empty
query when appropriate.

Normalization before commitment can prevent
unnecessary query identities.

### 15.3 Repeated Equivalent Input

```text
"react"
"react "
" react "
```

These values may normalize to the same committed
query.

Avoid unnecessary navigation or request execution
when the normalized committed state is unchanged.

### 15.4 Delay Changes

Changing the debounce delay while work is pending
requires an explicit policy.

Possible behaviors:

- Cancel the pending operation.
- Restart the timer using the new delay.
- Preserve the existing timer.
- Flush pending work immediately.

The useDebouncedValue example restarts scheduling
when delay changes.

### 15.5 Component Unmount

Pending work may outlive the component that created
it.

Cleanup should cancel timers when appropriate.

An already-started request may require separate
cancellation.

### 15.6 Navigation During Pending Work

A delayed URL update may execute after the user
navigates elsewhere.

The application should cancel work that no longer
belongs to the active navigation context.

### 15.7 Browser Background Tabs

Browsers may throttle timers in background tabs.

A 400ms timer can execute substantially later
than requested.

Do not use debounce timers as precise clocks.

### 15.8 Continuous Events

A trailing-edge debounce may never execute while
events continue more frequently than the delay.

Use maxWait, throttling, or another policy if
periodic execution is required.

### 15.9 Asynchronous Callback Rejection

```typescript
const search = debounce(
  async (query: string) => {
    await executeSearch(query);
  },
  400
);
```

If executeSearch() rejects, the timer does not
automatically handle the rejected Promise.

Handle failures explicitly:

```typescript
const search = debounce(
  (query: string) => {
    void executeSearch(query).catch(
      reportError
    );
  },
  400
);
```

The void operator does not handle rejection.

The attached catch() performs the error handling.

### 15.10 Exceptions Inside Timer Callbacks

```typescript
try {
  debouncedSearch("react");
} catch (error) {
  console.error(error);
}
```

The try/catch surrounds scheduling.

It does not catch an exception thrown later inside
the timer callback.

Error handling must exist within the eventual
execution path.

### 15.11 Input Method Editors

Some users enter text using input method editors
that produce intermediate composition values.

Searching every intermediate composition value
may be undesirable.

An application can track composition start and
composition end events and commit the completed
value according to its search policy.

The visible input should remain responsive during
composition.

### 15.12 Paste Operations

A paste can change the entire input in one event.

The debounce utility should operate on the latest
value rather than assume that input always changes
one character at a time.

### 15.13 Mutable Arguments

Objects passed to a debounce are retained by
reference.

If the object is modified before execution, the
callback may observe modified values.

Pass immutable values or create a deliberate
snapshot.

### 15.14 Multiple Independent Instances

A search field and an autosave operation should
not accidentally share a debounce instance.

Their scheduling policies and ownership are
different.

### 15.15 Invalid Timer Delays

Consider:

- Negative values.
- NaN.
- Infinity.
- Extremely large values.

Host timer APIs can normalize or constrain certain
invalid or unsupported delays differently.

Reusable utilities should define their accepted
delay range and validate it where appropriate.

### 15.16 Cancel After Execution Has Started

Calling cancel() after the callback has begun
cannot undo that callback's completed side effects.

Cancellation must be designed for the actual
operation being performed.

### 15.17 Autosave and Page Unload

A pending autosave timer may not execute before
the page closes.

Flushing a debounce during unmount does not
guarantee that an asynchronous network write
will finish.

Critical persistence requires a more reliable
saving strategy, potentially including local
draft persistence and explicit save confirmation.

### 15.18 Overlapping Writes

Debounced autosave can still initiate overlapping
write requests.

If an older write completes after a newer write,
the server may persist obsolete content.

Possible protections include:

- Sequential write queues.
- Version numbers.
- Conditional updates.
- Server-side concurrency control.
- Conflict detection.

Debouncing alone does not guarantee write ordering.

---

## 16. Debugging and Troubleshooting

### 16.1 Inspect the Timer Lifecycle

Temporary instrumentation:

```typescript
function debounceDebug<
  Args extends unknown[]
>(
  callback: (...args: Args) => void,
  delay: number
) {
  let timer:
    | ReturnType<typeof setTimeout>
    | undefined;

  return (...args: Args) => {
    console.log(
      "Invocation:",
      performance.now(),
      args
    );

    if (timer !== undefined) {
      console.log("Cancelling previous timer");

      clearTimeout(timer);
    }

    timer = setTimeout(() => {
      timer = undefined;

      console.log(
        "Executing:",
        performance.now(),
        args
      );

      callback(...args);
    }, delay);
  };
}
```

This allows a developer to observe:

- Invocation timing.
- Timer cancellation.
- Callback execution timing.
- Retained arguments.

Avoid logging sensitive search values in production.

### 16.2 IDE Breakpoints

Useful breakpoint locations include:

- The debounce factory.
- The returned wrapper.
- clearTimeout().
- setTimeout().
- The timer callback.
- cancel().
- flush().
- React effect cleanup.
- The query function.

Inspect the closure scope to determine whether
successive invocations share the same timer binding.

If the factory executes on every input change,
the application may be creating independent
debounce instances.

### 16.3 Browser Network Panel

A useful debugging procedure:

1. Open browser Developer Tools.
2. Select the Network panel.
3. Filter to Fetch/XHR requests.
4. Clear existing entries.
5. Type several characters rapidly.
6. Observe when requests begin.
7. Pause longer than the debounce delay.
8. Observe whether the committed query produces
   the expected request.

If multiple requests still occur, investigate:

- Whether the user paused longer than the delay.
- Whether multiple source queries are expected.
- Whether retries are enabled.
- Whether the debounce instance is recreated.
- Whether the query key uses the draft value.
- Whether another component independently fetches
  the same data.

### 16.4 React Developer Tools

Inspect:

- Draft input state.
- Debounced value.
- Committed search state.
- Component render frequency.
- Relevant effect dependencies.
- Callback identity.

Confirm that immediate input state changes do not
prematurely change the committed search identity.

### 16.5 TanStack Query Developer Tools

Inspect:

- Query keys.
- Query status.
- Fetch status.
- Cached search results.
- Query observers.
- Freshness.
- Inactive query entries.

A debounced commitment does not always produce
a network request because the corresponding data
may already be cached.

### 16.6 Debugging Stale Closures

Suppose the selected category changes, but a
delayed search uses the previous category.

Investigate:

- Which render created the callback.
- Which variables the callback captured.
- Whether dependencies are complete.
- Whether the debounce instance was replaced.
- Whether the previous timer was cancelled.
- Whether current values should be passed as
  arguments.

Do not remove dependencies merely to suppress
recreation of a callback.

Determine the intended scheduling semantics.

### 16.7 Debugging URL Navigation

For a URL-driven search, log or inspect:

```text
Draft query
Committed query
Selected category
Page
Pending debounce state
Current URL
Navigation operation
Query key
```

Check whether:

- Typing updates draft state immediately.
- The timer commits the latest normalized query.
- Explicit navigation cancels obsolete work.
- Pagination resets appropriately.
- Browser history restores the intended state.

### 16.8 Troubleshooting Reference

| Symptom | Possible Cause |
|---|---|
| Every keystroke produces a request | Draft value used directly by query |
| Multiple timers execute | Debounce instance recreated |
| Search input feels delayed | Controlled state is debounced |
| Previous category reappears | Obsolete pending URL update |
| Results arrive in the wrong order | Request race condition |
| Search never executes | Continuous calls without maxWait |
| Callback uses old state | Stale closure |
| Timer executes after navigation | Missing lifecycle cleanup |
| No request after debounce | Cache hit or disabled query |
| Search takes too long | Excessive or duplicated debounce delays |
| Unhandled Promise rejection | Async callback failure not handled |
| Autosave loses latest content | Pending work lost or writes reordered |

---

## 17. Automated Testing

Debounce behavior depends on time.

Testing with real waiting periods can make tests
slow and unreliable.

Vitest fake timers allow controlled advancement
of simulated time.

### 17.1 Test Setup

```typescript
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { debounce } from "./debounce";

describe("debounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });
});
```

The tests below assume the reusable trailing-edge
implementation from Section 9.1.

### 17.2 Does Not Execute Immediately

```typescript
it("does not execute immediately", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute("react");

  expect(callback).not.toHaveBeenCalled();
});
```

### 17.3 Executes After the Delay

```typescript
it("executes after the configured delay", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute("react");

  vi.advanceTimersByTime(399);

  expect(callback).not.toHaveBeenCalled();

  vi.advanceTimersByTime(1);

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "react"
    );
});
```

This tests the boundary immediately before and
at the scheduled execution time.

### 17.4 Resets the Waiting Period

```typescript
it("resets the timer after another invocation", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute("rea");

  vi.advanceTimersByTime(300);

  execute("react");

  vi.advanceTimersByTime(100);

  expect(callback).not.toHaveBeenCalled();

  vi.advanceTimersByTime(299);

  expect(callback).not.toHaveBeenCalled();

  vi.advanceTimersByTime(1);

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "react"
    );
});
```

The original timer would have become eligible
at 400ms.

The replacement timer becomes eligible at 700ms.

### 17.5 Uses the Latest Arguments

```typescript
it("executes only the latest pending arguments", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute("r");
  execute("re");
  execute("rea");
  execute("reac");
  execute("react");

  vi.advanceTimersByTime(400);

  expect(callback).toHaveBeenCalledTimes(1);

  expect(callback)
    .toHaveBeenCalledWith("react");
});
```

### 17.6 Supports Multiple Arguments

```typescript
it("preserves multiple callback arguments", () => {
  const callback = vi.fn<
    (
      query: string,
      category: string,
      page: number
    ) => void
  >();

  const execute = debounce(
    callback,
    400
  );

  execute(
    "react",
    "technology",
    1
  );

  execute(
    "typescript",
    "developers",
    2
  );

  vi.advanceTimersByTime(400);

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "typescript",
      "developers",
      2
    );
});
```

### 17.7 Cancels Pending Work

```typescript
it("cancels pending execution", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute("react");

  execute.cancel();

  vi.advanceTimersByTime(1000);

  expect(callback).not.toHaveBeenCalled();

  expect(execute.pending()).toBe(false);
});
```

### 17.8 Can Be Reused After Cancellation

```typescript
it("can schedule work after cancellation", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute("react");

  execute.cancel();

  execute("typescript");

  vi.advanceTimersByTime(400);

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "typescript"
    );
});
```

### 17.9 Flushes Pending Work

```typescript
it("flushes pending execution immediately", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute("react");

  execute.flush();

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "react"
    );

  expect(execute.pending()).toBe(false);

  vi.advanceTimersByTime(400);

  expect(callback).toHaveBeenCalledTimes(1);
});
```

The original timer must not execute again after
flush().

### 17.10 Flush Without Pending Work

```typescript
it("does nothing when flushing without pending work", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute.flush();

  expect(callback).not.toHaveBeenCalled();
});
```

### 17.11 Reports Pending State

```typescript
it("reports pending scheduling state", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  expect(execute.pending()).toBe(false);

  execute("react");

  expect(execute.pending()).toBe(true);

  vi.advanceTimersByTime(400);

  expect(execute.pending()).toBe(false);
});
```

### 17.12 Independent Debounce Instances

```typescript
it("maintains independent timer state", () => {
  const searchUsers = vi.fn();

  const searchProducts = vi.fn();

  const users = debounce(
    searchUsers,
    400
  );

  const products = debounce(
    searchProducts,
    400
  );

  users("octocat");

  vi.advanceTimersByTime(200);

  products("keyboard");

  vi.advanceTimersByTime(200);

  expect(searchUsers)
    .toHaveBeenCalledExactlyOnceWith(
      "octocat"
    );

  expect(searchProducts)
    .not.toHaveBeenCalled();

  vi.advanceTimersByTime(200);

  expect(searchProducts)
    .toHaveBeenCalledExactlyOnceWith(
      "keyboard"
    );
});
```

This test verifies closure-instance isolation.

### 17.13 Supports Separate Bursts

```typescript
it("executes once for each settled burst", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    400
  );

  execute("rea");
  execute("react");

  vi.advanceTimersByTime(400);

  execute("type");
  execute("typescript");

  vi.advanceTimersByTime(400);

  expect(callback.mock.calls).toEqual([
    ["react"],
    ["typescript"],
  ]);
});
```

### 17.14 Invalid Delay

```typescript
it.each([
  -1,
  NaN,
  Infinity,
  -Infinity,
])(
  "rejects invalid delay %s",
  (delay) => {
    expect(() =>
      debounce(vi.fn(), delay)
    ).toThrow(RangeError);
  }
);
```

### 17.15 Zero Delay

```typescript
it("supports zero-delay deferred execution", () => {
  const callback = vi.fn();

  const execute = debounce(
    callback,
    0
  );

  execute("first");
  execute("latest");

  expect(callback).not.toHaveBeenCalled();

  vi.advanceTimersByTime(0);

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "latest"
    );
});
```

Fake-timer scheduling is not identical to every
real host timer implementation.

The test verifies the utility's expected deferred
execution behavior under Vitest.

### 17.16 Reentrant Callback

```typescript
it("preserves work scheduled by the callback", () => {
  const calls: string[] = [];

  const execute = debounce(
    (value: string) => {
      calls.push(value);

      if (value === "first") {
        execute("second");
      }
    },
    400
  );

  execute("first");

  vi.advanceTimersByTime(400);

  expect(calls).toEqual(["first"]);

  expect(execute.pending()).toBe(true);

  vi.advanceTimersByTime(400);

  expect(calls).toEqual([
    "first",
    "second",
  ]);
});
```

This verifies that invoking the callback does not
accidentally discard newly scheduled arguments.

### 17.17 Testing Leading-Edge Behavior

Using the implementation from Section 9.7:

```typescript
it("executes immediately at the leading edge", () => {
  const callback = vi.fn();

  const execute = debounceLeading(
    callback,
    400
  );

  execute("first");

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "first"
    );

  vi.advanceTimersByTime(200);

  execute("second");

  vi.advanceTimersByTime(399);

  expect(callback).toHaveBeenCalledTimes(1);

  vi.advanceTimersByTime(1);

  execute("third");

  expect(callback.mock.calls).toEqual([
    ["first"],
    ["third"],
  ]);
});
```

### 17.18 Testing Both Edges

```typescript
it("executes first and latest calls in a burst", () => {
  const callback = vi.fn();

  const execute = debounceWithEdges(
    callback,
    400,
    {
      leading: true,
      trailing: true,
    }
  );

  execute("first");

  vi.advanceTimersByTime(100);

  execute("second");

  vi.advanceTimersByTime(100);

  execute("latest");

  vi.advanceTimersByTime(400);

  expect(callback.mock.calls).toEqual([
    ["first"],
    ["latest"],
  ]);
});
```

A separate test should verify that a single
invocation does not execute twice.

```typescript
it("does not duplicate an isolated leading call", () => {
  const callback = vi.fn();

  const execute = debounceWithEdges(
    callback,
    400,
    {
      leading: true,
      trailing: true,
    }
  );

  execute("only");

  vi.advanceTimersByTime(400);

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "only"
    );
});
```

### 17.19 Testing Maximum Wait

```typescript
it("executes despite continuous invocations", () => {
  const callback = vi.fn();

  const execute = debounceWithMaxWait(
    callback,
    400,
    1000
  );

  execute("0");

  for (let time = 200; time < 1000; time += 200) {
    vi.advanceTimersByTime(200);

    execute(String(time));
  }

  expect(callback).not.toHaveBeenCalled();

  vi.advanceTimersByTime(200);

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "800"
    );
});
```

The inactivity timer is repeatedly reset.

The maximum-wait timer remains associated with
the beginning of the burst.

### 17.20 Testing Asynchronous Callbacks

```typescript
it("supports an asynchronous callback", async () => {
  const complete = vi.fn();

  const callback = vi.fn(
    async (query: string) => {
      await Promise.resolve();

      complete(query);
    }
  );

  const execute = debounce(
    callback,
    400
  );

  execute("react");

  await vi.advanceTimersByTimeAsync(400);

  expect(callback)
    .toHaveBeenCalledExactlyOnceWith(
      "react"
    );

  expect(complete)
    .toHaveBeenCalledExactlyOnceWith(
      "react"
    );
});
```

advanceTimersByTimeAsync() is useful when timer
callbacks interact with Promise-based work.

### 17.21 Testing the Debounced Value Hook

```tsx
import {
  act,
  renderHook,
} from "@testing-library/react";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  useDebouncedValue,
} from "./use-debounced-value";

describe("useDebouncedValue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("returns the initial value immediately", () => {
    const { result } = renderHook(() =>
      useDebouncedValue("react", 400)
    );

    expect(result.current).toBe("react");
  });

  it("delays subsequent value changes", () => {
    const {
      result,
      rerender,
    } = renderHook(
      ({ value }) =>
        useDebouncedValue(value, 400),
      {
        initialProps: {
          value: "react",
        },
      }
    );

    rerender({
      value: "typescript",
    });

    expect(result.current).toBe("react");

    act(() => {
      vi.advanceTimersByTime(399);
    });

    expect(result.current).toBe("react");

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current)
      .toBe("typescript");
  });

  it("commits only the latest pending value", () => {
    const {
      result,
      rerender,
    } = renderHook(
      ({ value }) =>
        useDebouncedValue(value, 400),
      {
        initialProps: {
          value: "",
        },
      }
    );

    rerender({ value: "rea" });

    act(() => {
      vi.advanceTimersByTime(200);
    });

    rerender({ value: "react" });

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(result.current).toBe("");

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(result.current).toBe("react");
  });
});
```

act() ensures that timer-triggered React updates
are processed before assertions.

### 17.22 Testing Unmount Cleanup

```tsx
it("clears its pending timer on unmount", () => {
  const {
    rerender,
    unmount,
  } = renderHook(
    ({ value }) =>
      useDebouncedValue(value, 400),
    {
      initialProps: {
        value: "",
      },
    }
  );

  rerender({
    value: "react",
  });

  expect(vi.getTimerCount()).toBe(1);

  unmount();

  expect(vi.getTimerCount()).toBe(0);
});
```

This test assumes an isolated fake-timer environment
without unrelated scheduled timers.

### 17.23 Testing Controlled Input Responsiveness

```tsx
import {
  act,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

function SearchExample() {
  const [draft, setDraft] =
    useState("");

  const committed =
    useDebouncedValue(draft, 400);

  return (
    <>
      <input
        aria-label="Search"
        value={draft}
        onChange={(event) =>
          setDraft(event.target.value)
        }
      />

      <output data-testid="committed">
        {committed}
      </output>
    </>
  );
}
```

Test:

```tsx
it("updates input immediately but delays commitment", () => {
  render(<SearchExample />);

  const input =
    screen.getByRole("textbox", {
      name: "Search",
    });

  fireEvent.change(input, {
    target: {
      value: "react",
    },
  });

  expect(input).toHaveValue("react");

  expect(
    screen.getByTestId("committed")
  ).toBeEmptyDOMElement();

  act(() => {
    vi.advanceTimersByTime(400);
  });

  expect(
    screen.getByTestId("committed")
  ).toHaveTextContent("react");
});
```

This example assumes the relevant jest-dom matchers
are configured for Vitest.

### 17.24 Testing Request Cancellation

For the manual search controller from Section 9.23:

```typescript
it("aborts an active search when input changes", async () => {
  const signals: AbortSignal[] = [];

  const search = vi.fn(
    (
      _query: string,
      signal: AbortSignal
    ): Promise<string> => {
      signals.push(signal);

      return new Promise(
        (_resolve, reject) => {
          signal.addEventListener(
            "abort",
            () => reject(signal.reason),
            { once: true }
          );
        }
      );
    }
  );

  const onResult = vi.fn();
  const onError = vi.fn();

  const controller =
    createSearchController(
      search,
      onResult,
      onError,
      400
    );

  controller.execute("react");

  await vi.advanceTimersByTimeAsync(400);

  expect(signals[0].aborted).toBe(false);

  controller.execute("typescript");

  expect(signals[0].aborted).toBe(true);

  await vi.advanceTimersByTimeAsync(400);

  expect(search).toHaveBeenCalledTimes(2);

  controller.cancel();

  await Promise.resolve();

  expect(signals[1].aborted).toBe(true);

  expect(onError).not.toHaveBeenCalled();
});
```

The test verifies cancellation signaling separately
from timer cancellation.

### 17.25 Testing Obsolete Results

A cancellation signal may be ignored by an
underlying operation.

Use controlled promises to verify that obsolete
results cannot overwrite newer results.

```typescript
function deferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>(
    (resolvePromise) => {
      resolve = resolvePromise;
    }
  );

  return {
    promise,
    resolve,
  };
}
```

Test:

```typescript
it("ignores an obsolete result even if abort is ignored", async () => {
  const first = deferred<string>();

  const second = deferred<string>();

  const search = vi.fn(
    (
      query: string,
      _signal: AbortSignal
    ) => {
      return query === "react"
        ? first.promise
        : second.promise;
    }
  );

  const onResult = vi.fn();

  const controller =
    createSearchController(
      search,
      onResult,
      vi.fn(),
      400
    );

  controller.execute("react");

  await vi.advanceTimersByTimeAsync(400);

  controller.execute("typescript");

  await vi.advanceTimersByTimeAsync(400);

  second.resolve("TypeScript results");

  await Promise.resolve();

  first.resolve("React results");

  await Promise.resolve();

  expect(onResult)
    .toHaveBeenCalledExactlyOnceWith(
      "TypeScript results"
    );

  controller.cancel();
});
```

The request identity provides an additional
correctness mechanism beyond AbortController.

### 17.26 Discover Integration Test Requirements

SignalBoard-specific integration tests should
verify the following behavior.

| Scenario | Expected Behavior |
|---|---|
| Rapid typing | Only latest query is committed |
| Before 400ms | No premature URL commitment |
| At debounce completion | Normalized query is committed |
| Explicit category selection | Pending search update is cancelled |
| Category selection during typing | Latest draft query is preserved |
| New search | Pagination resets |
| Browser Back | Restored URL is respected |
| Browser Forward | Restored URL is respected |
| Component unmount | Pending timer is cancelled |
| Empty input | Configured empty-state behavior |
| Equivalent normalized query | Unnecessary navigation avoided |
| Multiple independent sources | All use committed query identity |

Exact test implementations depend on the current
Discover hook and router integration.

### 17.27 Testing Strategy

| Requirement | Testing Technique |
|---|---|
| Waiting period | Fake timers |
| Latest arguments | Mock callback assertions |
| Timer cancellation | Advance time after cancel |
| Flush | Immediate invocation assertions |
| Independent instances | Multiple mock callbacks |
| Boundary timing | Delay minus one and exact delay |
| Leading and trailing edges | Controlled event sequences |
| Maximum wait | Continuous simulated events |
| React cleanup | renderHook and unmount |
| Controlled input | Component interaction tests |
| Request cancellation | AbortSignal assertions |
| Race protection | Controlled deferred promises |
| URL synchronization | Integration tests |
| Browser history | Browser-level tests where appropriate |

Fake timers verify scheduling logic under controlled
conditions.

Real-browser testing remains useful for navigation,
composition events, accessibility, and actual
user interaction behavior.

---

## 18. Professional Use Cases

### 18.1 Employee Directory

An enterprise employee directory may allow searching
by:

- Employee name.
- Department.
- Office location.
- Job title.

Debounce the committed search query while keeping
the input responsive.

Use request cancellation and query identity to
manage overlapping searches.

### 18.2 E-commerce Product Search

A product catalogue may retrieve suggestions
while the user types.

A suitable implementation can combine:

- Minimum query length.
- Debounced search commitment.
- Cached suggestions.
- Request cancellation.
- Accessible result navigation.

### 18.3 Form Validation

Some validation is inexpensive and should occur
immediately.

Examples:

- Required fields.
- Basic string length.
- Simple formatting.

External validation may benefit from debouncing.

Examples:

- Username availability.
- Coupon verification.
- Address lookup.

The server must still validate the final submitted
values.

### 18.4 Document Autosave

A document editor can debounce persistence after
the user stops typing.

A maxWait policy can prevent continuous editing
from postponing saves indefinitely.

Additional requirements include:

- Save status.
- Error handling.
- Write ordering.
- Conflict detection.
- Local draft recovery.

### 18.5 Geographic Search

A map application may retrieve locations based on
the visible map bounds.

Possible strategies include:

- Retrieve after map movement settles.
- Use the map library's movement-end event.
- Throttle updates during movement.
- Debounce requests after rapid filter changes.

Prefer an existing semantic event such as movement
completion when it already represents the required
behavior.

### 18.6 Analytics Dashboards

Users may rapidly change filters such as:

- Date range.
- Category.
- Region.
- Department.
- Statistical thresholds.

Debouncing can reduce repeated expensive requests.

Explicit Apply Filters behavior may be more
appropriate when a filter combination is complex
or costly.

### 18.7 SportMetrics

A sports analytics platform may provide:

- Player autocomplete.
- Team search.
- Season selection.
- Player comparison filters.
- Advanced statistical ranges.
- Historical performance charts.

Debouncing can reduce repeated database-backed
search requests while users refine their criteria.

The underlying PostgreSQL queries still require
appropriate indexing, pagination, and aggregation.

### 18.8 Professional Engineering Decision

Before implementing debouncing, determine:

- Which event is occurring frequently?
- Which operation is expensive?
- Can intermediate operations be discarded?
- Should execution occur immediately or after
  inactivity?
- Is periodic execution required?
- Does pending work need cancellation?
- Can active requests overlap?
- What owns the timer lifecycle?
- What should happen during navigation?
- What should happen during explicit submission?
- How will the behavior be tested?

The implementation should follow the answers to
these questions rather than introduce debouncing
automatically.

---

## 19. Interview Preparation

### Question 1

What is debouncing?

<details>
<summary>View answer</summary>

Debouncing is a scheduling technique that controls
function execution in response to repeated events.

A trailing-edge debounce waits until a configured
period of inactivity has passed before executing
the latest pending invocation.

</details>

### Question 2

How does debouncing differ from throttling?

<details>
<summary>View answer</summary>

Debouncing waits for activity to settle.

Throttling limits execution frequency while activity
continues.

A search input commonly uses debouncing, while
a continuous scroll progress indicator may use
throttling or frame-based scheduling.

</details>

### Question 3

Why are closures important in a debounce implementation?

<details>
<summary>View answer</summary>

A closure allows the returned wrapper to retain
access to the timer identifier across invocations.

Each invocation can cancel the timer scheduled
by a previous invocation.

Without retained state, each call would create
an independent timer.

</details>

### Question 4

Why is the timer declared outside the returned function?

<details>
<summary>View answer</summary>

Declaring the timer in the enclosing function
creates a shared lexical binding.

All invocations of the returned function access
that binding.

Declaring it inside the returned function would
recreate it for every invocation.

</details>

### Question 5

What happens when debounce() is called twice?

<details>
<summary>View answer</summary>

Each call creates an independent lexical environment
and an independent debounce instance.

The instances do not share timer state unless
the implementation deliberately introduces shared
external state.

</details>

### Question 6

What is leading-edge debouncing?

<details>
<summary>View answer</summary>

Leading-edge debouncing executes immediately at
the beginning of a burst of calls.

Further invocations are suppressed until the
configured inactivity period has passed.

</details>

### Question 7

What is trailing-edge debouncing?

<details>
<summary>View answer</summary>

Trailing-edge debouncing executes after a specified
period without another invocation.

The latest pending arguments are commonly used.

</details>

### Question 8

What is maxWait?

<details>
<summary>View answer</summary>

maxWait limits how long repeated invocations can
continue postponing a pending execution.

It is useful when continuous activity must still
produce periodic work, such as autosave.

Actual timing remains subject to host scheduling.

</details>

### Question 9

Does clearTimeout() cancel a fetch request?

<details>
<summary>View answer</summary>

No.

clearTimeout() cancels a pending timer.

An already-started fetch request requires its own
cancellation mechanism, such as AbortController.

</details>

### Question 10

Does debouncing eliminate race conditions?

<details>
<summary>View answer</summary>

No.

It reduces the number of operations that start.

Multiple asynchronous operations can still overlap
and complete out of order.

Cancellation, request identity, or another ordering
mechanism may be necessary.

</details>

### Question 11

Why should controlled input state not usually be debounced?

<details>
<summary>View answer</summary>

The displayed input value should reflect user
interaction immediately.

Debouncing controlled state can make the input
lag or restore an earlier value.

Debounce the expensive downstream operation
instead.

</details>

### Question 12

Why can creating a debounce inside a React component be problematic?

<details>
<summary>View answer</summary>

A component function executes again during rendering.

Creating a new debounce instance during each
render can create independent timer state.

Pending timers associated with older instances
may remain active.

The debounce lifecycle must be managed deliberately.

</details>

### Question 13

How does React effect cleanup support debouncing?

<details>
<summary>View answer</summary>

An effect can schedule a timer when its dependencies
change.

Its cleanup cancels the previous timer before
replacement setup and during unmount.

This prevents obsolete pending executions.

</details>

### Question 14

Does useCallback() automatically cancel debounce timers?

<details>
<summary>View answer</summary>

No.

useCallback() caches a function reference according
to its dependencies.

It does not manage the internal timers belonging
to that function.

Explicit cleanup may still be required.

</details>

### Question 15

What is a stale closure in a debounced callback?

<details>
<summary>View answer</summary>

A delayed callback may retain values from an
earlier React render or lexical environment.

When it eventually executes, those values may
no longer represent the intended current state.

Solutions include explicit arguments, appropriate
dependencies, latest-value references, and
cancellation of obsolete work.

</details>

### Question 16

Where should debouncing occur when using TanStack Query?

<details>
<summary>View answer</summary>

For search input, debouncing should generally
occur before the value is used to construct
the query identity.

The query function should retrieve data for
the committed query key.

Debouncing inside queryFn can introduce unnecessary
query identities and complicated Promise behavior.

</details>

### Question 17

What is the difference between cancel() and flush()?

<details>
<summary>View answer</summary>

cancel() discards pending execution.

flush() executes pending work immediately.

Their exact behavior depends on the debounce
utility's contract.

</details>

### Question 18

Is a debounced function pure?

<details>
<summary>View answer</summary>

Ordinarily, no.

It retains scheduling state and interacts with
host timer APIs.

The business calculation wrapped by the debounce
can still be pure.

</details>

### Question 19

Does setTimeout(callback, 400) guarantee execution at exactly 400ms?

<details>
<summary>View answer</summary>

No.

The delay determines when the timer becomes
eligible for execution under host scheduling.

Event-loop availability, long-running tasks,
background-tab restrictions, and other conditions
can delay execution.

</details>

### Question 20

How would you test a debounce utility?

<details>
<summary>View answer</summary>

Use fake timers and a mock callback.

Verify that the callback does not execute early,
that repeated invocations reset the waiting period,
and that the latest arguments are used.

Additional tests should cover cancellation,
flush, independent instances, and any supported
leading-edge or maximum-wait behavior.

</details>

### Question 21

What is the difference between debouncing and useDeferredValue()?

<details>
<summary>View answer</summary>

Debouncing implements a timing-based execution
policy.

useDeferredValue() allows React to defer certain
rendering work according to scheduling priorities.

It does not guarantee a fixed delay or automatically
reduce network request frequency.

</details>

### Question 22

Why might router.replace() be preferred for debounced search?

<details>
<summary>View answer</summary>

It updates the current browser history entry
instead of creating a new entry for each committed
typing change.

This can prevent the Back button from navigating
through numerous intermediate search queries.

The appropriate policy depends on product navigation
requirements.

</details>

### Question 23

Why is client-side debouncing not a replacement for rate limiting?

<details>
<summary>View answer</summary>

A client can bypass the debounce implementation
and call the API directly.

Multiple users, tabs, or components can also
produce requests independently.

Server-side rate limiting enforces restrictions
at the appropriate trusted boundary.

</details>

### Question 24

How would you handle a category change while a search debounce is pending?

<details>
<summary>View answer</summary>

Cancel the obsolete pending invocation.

Determine the latest intended search query and
selected category.

Reset pagination if required.

Commit the combined state using the appropriate
navigation policy.

This prevents an earlier timer from overwriting
the newer navigation decision.

</details>

---

## 20. Independent Practice Exercises

These exercises are optional reference material.

They are not prerequisites for continuing the
handbook.

### Exercise 1 — Basic Debounce

Implement a trailing-edge debounce utility
without using an external library.

Requirements:

- Accept a callback and delay.
- Preserve callback arguments.
- Retain timer state using a closure.
- Cancel superseded timers.
- Execute only the latest pending invocation.

### Exercise 2 — Cancellation and Flush

Extend the utility with:

```typescript
execute.cancel();

execute.flush();

execute.pending();
```

Acceptance criteria:

- Cancellation prevents pending execution.
- Flush executes pending work immediately.
- Flushing does not cause duplicate execution.
- Pending state accurately represents scheduling.
- The instance remains reusable.

### Exercise 3 — Leading and Trailing Edges

Implement configurable leading and trailing
execution.

Test:

- Leading only.
- Trailing only.
- Both enabled.
- A single invocation.
- Multiple invocations.
- Separate bursts of activity.

Document the behavior when both options are
disabled.

### Exercise 4 — Maximum Wait

Implement a maxWait option.

Requirements:

- Continuous invocations must not indefinitely
  postpone execution.
- Inactivity should still trigger normal trailing
  execution.
- Cancellation must clear all associated timers.
- The latest arguments must be used.

### Exercise 5 — React Debounced Value Hook

Implement:

```typescript
useDebouncedValue<T>(
  value: T,
  delay: number
): T
```

Acceptance criteria:

- Initial value is available immediately.
- Subsequent changes are delayed.
- Previous timers are cancelled.
- Unmount cancels pending work.
- Generic value types are supported.
- Tests use fake timers.

### Exercise 6 — React Debounced Callback

Implement a reusable callback hook.

Consider:

- Function reference identity.
- Latest callback behavior.
- Scheduling-time argument snapshots.
- Changing delay.
- Component unmount.
- Strict Mode.
- Cancellation and flush.

Document the intended behavior when the callback
changes while a timer is pending.

### Exercise 7 — TanStack Query Search

Build a search interface that uses:

- Controlled input.
- Debounced search commitment.
- Query keys containing the committed query.
- Conditional query execution.
- AbortSignal forwarding.
- Loading and error states.
- Runtime response validation.

Verify the request behavior in the Network panel.

### Exercise 8 — URL-Driven Search

Build a search interface with:

- Local draft input.
- Committed URL query.
- Debounced router.replace().
- Explicit category navigation.
- Pagination reset.
- Pending timer cancellation.
- Browser Back and Forward synchronization.

Write tests for category changes and browser
navigation during pending search updates.

### Exercise 9 — Race Condition Protection

Implement a manual search controller using:

- Debouncing.
- AbortController.
- Request version identifiers.

Simulate two overlapping requests.

Make the older request complete after the newer
request.

Verify that the obsolete result is ignored even
when the underlying operation does not honor
cancellation.

### Exercise 10 — SportMetrics Player Search

Design a player search feature for a large sports
database.

Requirements:

- Immediate controlled input updates.
- Minimum search length.
- Debounced search commitment.
- Server-side filtering.
- Paginated results.
- Request cancellation.
- Cached query identities.
- Accessible loading and empty states.

Explain which responsibilities belong to:

- React local state.
- URL state.
- TanStack Query.
- Next.js Route Handler.
- PostgreSQL.

### Exercise 11 — Autosave Architecture

Design a document autosave feature.

Consider:

- Trailing-edge debounce.
- Maximum waiting time.
- Pending save state.
- Active save state.
- Explicit save.
- Navigation.
- Network failure.
- Write ordering.
- Version conflicts.
- Local draft recovery.

Explain why debouncing alone is insufficient
for reliable persistence.

---

## 21. Key Takeaways

- Debouncing controls when repeated invocations
  execute.
- Trailing-edge debouncing waits for inactivity.
- Leading-edge debouncing executes at the beginning
  of a burst.
- maxWait limits postponement during continuous
  activity.
- Closures retain timer state across invocations.
- Independent debounce instances retain independent
  scheduling state.
- setTimeout() does not guarantee exact execution
  timing.
- clearTimeout() cancels pending timer execution.
- Timer cancellation does not cancel an active
  network request.
- Debouncing does not eliminate asynchronous race
  conditions.
- Controlled input state should remain responsive.
- Debounce the expensive downstream operation.
- React effect cleanup can cancel obsolete timers.
- Function identity matters when retaining debounce
  instances across renders.
- Stale closures can introduce obsolete state.
- useMemo() and useCallback() do not automatically
  manage timer cleanup.
- TanStack Query should use committed search values
  in query keys.
- Query keys, caching, debouncing, and cancellation
  solve different problems.
- URL-driven search requires explicit navigation
  and synchronization policies.
- Explicit navigation should cancel obsolete
  pending URL updates.
- Avoid duplicate debounce delays across application
  layers.
- Debouncing is not server-side rate limiting.
- Debouncing does not make expensive calculations
  individually faster.
- Fake timers support deterministic scheduling tests.
- Request cancellation and request identity should
  be tested independently.
- Established utility libraries may be preferable
  for complex scheduling requirements.
- Choose debounce behavior according to product
  requirements rather than applying it universally.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Promises](promises.md)
- [Async/Await](async-await.md)
- [Event Loop](event-loop.md)
- [Asynchronous Concurrency](asynchronous-concurrency.md)
- [Map and Set](map-and-set.md)
- [Array Transformations](array-transformations.md)
- [Immutability](immutability.md)
- [Pure Functions](pure-functions.md)
- [Error Handling](error-handling.md)

### TypeScript

- Generics — planned: `../typescript/generics.md`
- Utility Types — planned: `../typescript/utility-types.md`
- Type Narrowing — planned: `../typescript/type-narrowing.md`

### React

- Controlled Components — planned: `../react/controlled-components.md`
- Derived State — planned: `../react/derived-state.md`
- Effect Cleanup — planned: `../react/effect-cleanup.md`
- Stale Closures — planned: `../react/stale-closures.md`
- Custom Hooks — planned: `../react/custom-hooks.md`
- Memoization — planned: `../react/memoization.md`

### Next.js

- URL-Driven State — planned: `../nextjs/url-driven-state.md`
- Suspense and Search Parameters — planned: `../nextjs/suspense-and-search-params.md`

### TanStack Query

- Query Keys — planned: `../tanstack-query/query-keys.md`
- Caching and Freshness — planned: `../tanstack-query/caching-and-freshness.md`
- Request Cancellation — planned: `../tanstack-query/request-cancellation.md`
- Independent Queries — planned: `../tanstack-query/independent-queries.md`

### API Engineering

- Request Timeouts — planned: `../api-engineering/request-timeouts.md`
- Rate Limiting — planned: `../api-engineering/rate-limiting.md`
- Runtime Validation — planned: `../api-engineering/runtime-validation.md`

### Architecture

- Separation of Concerns — planned: `../architecture/separation-of-concerns.md`
- Single Responsibility — planned: `../architecture/single-responsibility.md`
- Abstraction — planned: `../architecture/abstraction.md`

### State Management

- State Ownership — planned: `../state-management/state-ownership.md`
- Client vs Server State — planned: `../state-management/client-vs-server-state.md`

### Testing

- Mocking — planned: `../testing/mocking.md`
- Test Isolation — planned: `../testing/test-isolation.md`
- Asynchronous Testing — planned: `../testing/asynchronous-testing.md`
- Component Testing — planned: `../testing/component-testing.md`
- Boundary Value Analysis — planned: `../testing/boundary-value-analysis.md`

### SignalBoard Architecture Decisions

- [Discover URL State](../../adr/0001-discover-url-state.md)
- [Independent Discover Queries](../../adr/0002-independent-discover-queries.md)
- [Discover API Boundary](../../adr/0003-discover-api-boundary.md)

---

## 23. Official Documentation

### JavaScript and Browser APIs

- [MDN — Debounce](https://developer.mozilla.org/en-US/docs/Glossary/Debounce)
- [MDN — Throttle](https://developer.mozilla.org/en-US/docs/Glossary/Throttle)
- [MDN — setTimeout()](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)
- [MDN — clearTimeout()](https://developer.mozilla.org/en-US/docs/Web/API/Window/clearTimeout)
- [MDN — Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)
- [MDN — AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN — AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)
- [MDN — URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)
- [MDN — requestAnimationFrame()](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)

### React

- [React — useEffect](https://react.dev/reference/react/useEffect)
- [React — useRef](https://react.dev/reference/react/useRef)
- [React — useCallback](https://react.dev/reference/react/useCallback)
- [React — useMemo](https://react.dev/reference/react/useMemo)
- [React — useDeferredValue](https://react.dev/reference/react/useDeferredValue)
- [React — useTransition](https://react.dev/reference/react/useTransition)
- [React — State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React — Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [React — StrictMode](https://react.dev/reference/react/StrictMode)

### Next.js

- [Next.js — useRouter](https://nextjs.org/docs/app/api-reference/functions/use-router)
- [Next.js — useSearchParams](https://nextjs.org/docs/app/api-reference/functions/use-search-params)

### TanStack Query

- [TanStack Query — Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [TanStack Query — Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [TanStack Query — Disabling Queries](https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries)
- [TanStack Query — useQuery](https://tanstack.com/query/latest/docs/framework/react/reference/useQuery)

### TypeScript

- [TypeScript — Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript — Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

### Utility Libraries

- [Lodash — debounce](https://lodash.com/docs/#debounce)
- [Lodash — throttle](https://lodash.com/docs/#throttle)

### Testing

- [Vitest — Mocking Timers](https://vitest.dev/guide/mocking/timers)
- [Vitest — vi API](https://vitest.dev/api/vi.html)
- [React Testing Library — API](https://testing-library.com/docs/react-testing-library/api/)
- [React — act](https://react.dev/reference/react/act)

---

## Article Review Checklist

- [x] Debouncing fundamentals documented.
- [x] Debouncing and throttling compared.
- [x] Closures and timer retention documented.
- [x] Event-loop behavior documented.
- [x] Generic TypeScript implementation documented.
- [x] Leading-edge behavior documented.
- [x] Trailing-edge behavior documented.
- [x] Maximum-wait behavior documented.
- [x] Cancellation documented.
- [x] Flush behavior documented.
- [x] Pending state documented.
- [x] React debounced value hook documented.
- [x] React debounced callback hook documented.
- [x] Effect cleanup documented.
- [x] Stale closures documented.
- [x] React Strict Mode documented.
- [x] TanStack Query integration documented.
- [x] Request cancellation documented.
- [x] Request race protection documented.
- [x] URL-driven search documented.
- [x] Browser history considerations documented.
- [x] Architectural alternatives documented.
- [x] Performance considerations documented.
- [x] Security and accessibility documented.
- [x] Edge cases documented.
- [x] Debugging techniques documented.
- [x] Fake-timer testing documented.
- [x] React hook testing documented.
- [x] Professional use cases documented.
- [x] Interview questions and answers documented.
- [x] Independent practice exercises documented.
- [ ] Exact SignalBoard source references verified.
- [ ] Existing project test references verified.
- [ ] Example implementations executed and verified.
- [ ] Internal and external links verified.
- [ ] Final technical review completed.

---

[Return to Handbook Home](../README.md)
