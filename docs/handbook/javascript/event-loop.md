
# Event Loop

> Understanding JavaScript execution, the call stack,
> execution contexts, task queues, microtask queues,
> asynchronous scheduling, browser rendering, and
> responsive application architecture.

---

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Asynchronous Programming |
| Difficulty | Intermediate to Advanced |
| Professional Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Applied throughout application |
| Documentation Status | Draft |
| SignalBoard Features | Technology, Developers, Locations, Analytics, Discover |
| Applicable Versions | Modern JavaScript, TypeScript, React, Next.js, TanStack Query v5 |
| Source Verification | Pending |

### Keywords

Event loop, call stack, execution context,
JavaScript engine, runtime, Web APIs, task queue,
macrotask, microtask, Promise, async/await,
queueMicrotask, setTimeout, setInterval,
requestAnimationFrame, rendering, blocking,
concurrency, starvation, debouncing, scheduling,
React batching, asynchronous debugging.

---

# Part A — Quick Engineering Reference

## 1. Definition

The Event Loop is a scheduling mechanism provided
by the JavaScript host environment that coordinates
the execution of JavaScript tasks, microtasks,
asynchronous callbacks, and other runtime activities.

It allows JavaScript to handle asynchronous
operations without requiring the main JavaScript
thread to remain blocked while waiting for those
operations to complete.

The Event Loop coordinates activities involving:

- The JavaScript execution stack.
- Host environment APIs.
- Task queues.
- The microtask queue.
- Rendering opportunities in browsers.

JavaScript executes one piece of synchronous
JavaScript at a time within a given execution agent.

However, the host environment can perform or
coordinate other operations concurrently.

### Important Distinction

The Event Loop does not itself perform HTTP
requests, execute timers, or retrieve database
records.

Those operations are managed by the host environment
or other underlying systems.

The Event Loop coordinates when the corresponding
JavaScript work can execute.

### Interview Definition

The Event Loop is the runtime scheduling mechanism
that coordinates synchronous and asynchronous
JavaScript execution by processing tasks and
microtasks when the execution stack permits,
allowing asynchronous operations to be handled
without blocking the main thread while waiting.

---

## 2. Problem Statement

JavaScript applications frequently interact with
operations that take an unpredictable amount
of time.

Examples include:

- HTTP requests.
- User interactions.
- Timers.
- Database requests.
- File operations.
- Browser events.
- Asynchronous computations.

If JavaScript waited synchronously for every
operation to complete, applications would become
unresponsive.

For example, a browser might be unable to:

- Respond to mouse clicks.
- Process keyboard input.
- Update the interface.
- Render animations.
- Scroll a page smoothly.

The asynchronous execution model allows an
operation to be initiated while JavaScript
continues processing other available work.

When the operation produces a result, the
appropriate JavaScript continuation or callback
can be scheduled.

### Example

```javascript
console.log("Request started");

fetch("/api/stories")
  .then((response) => response.json())
  .then((data) => {
    console.log("Data received", data);
  });

console.log("Application continues");
```

Expected general output:

```text
Request started
Application continues
Data received ...
```

The application does not synchronously wait
for the HTTP response.

The Promise handlers execute when their
corresponding Promises settle.

---

## 3. When to Apply Event Loop Knowledge

Developers do not normally implement the
JavaScript Event Loop themselves.

Understanding its behavior is important when:

- Debugging asynchronous execution order.
- Implementing API requests.
- Working with Promises.
- Using async/await.
- Implementing timers.
- Building debounced search interfaces.
- Investigating race conditions.
- Diagnosing unresponsive interfaces.
- Working with React state updates.
- Investigating React effect execution.
- Understanding asynchronous test behavior.
- Optimizing expensive computations.
- Implementing animations.
- Coordinating request cancellation.
- Understanding browser rendering.
- Investigating server-side JavaScript performance.

Event Loop knowledge provides the foundation
for understanding many higher-level framework
and library behaviors.

---

## 4. Quick Implementation

### 4.1 Synchronous Execution

```javascript
console.log("A");

console.log("B");

console.log("C");
```

Output:

```text
A
B
C
```

Each statement executes in order.

### 4.2 Timer-Based Asynchronous Execution

```javascript
console.log("A");

setTimeout(() => {
  console.log("B");
}, 0);

console.log("C");
```

Output:

```text
A
C
B
```

A timeout of zero does not mean immediate
callback execution.

The callback becomes eligible to execute
after the timer requirements are satisfied.

It must still wait for the runtime to select
the corresponding task.

### 4.3 Promise-Based Execution

```javascript
console.log("A");

Promise.resolve().then(() => {
  console.log("B");
});

console.log("C");
```

Output:

```text
A
C
B
```

The Promise fulfillment handler is scheduled
as a microtask.

It does not execute in the middle of the
currently executing synchronous code.

### 4.4 Tasks Versus Microtasks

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

Output:

```text
Start
End
Promise
Timer
```

The synchronous statements execute first.

The Promise reaction executes during a
microtask checkpoint.

The timer callback executes in a subsequent
task.

### 4.5 Explicit Microtask Scheduling

```javascript
console.log("Start");

queueMicrotask(() => {
  console.log("Microtask");
});

console.log("End");
```

Output:

```text
Start
End
Microtask
```

queueMicrotask explicitly schedules a callback
in the microtask queue.

---

## 5. SignalBoard Implementation

The Event Loop is an underlying runtime mechanism
used throughout SignalBoard.

The following examples illustrate how Event Loop
behavior relates to the project's engineering
patterns.

They are educational reconstructions rather than
verified excerpts from the repository.

### 5.1 Technology — Asynchronous API Requests

```typescript
async function getStories() {
  console.log("Starting request");

  const response = await fetch("/api/stories");

  console.log("Response available");

  if (!response.ok) {
    throw new Error("Unable to retrieve stories");
  }

  const data: unknown = await response.json();

  console.log("JSON available");

  return data;
}

console.log("Before invocation");

const request = getStories();

console.log("After invocation");

request.then(() => {
  console.log("Request completed");
});
```

Expected general output for a successful request:

```text
Before invocation
Starting request
After invocation
Response available
JSON available
Request completed
```

Execution characteristics:

1. getStories begins executing synchronously.
2. fetch initiates an asynchronous operation.
3. await suspends the function continuation.
4. The caller continues executing.
5. The fetch Promise eventually fulfills.
6. The async function continuation is scheduled.
7. JSON body consumption introduces another
   asynchronous operation.
8. The final Promise fulfills.
9. The registered fulfillment handler executes.

The HTTP request is not performed by the
microtask queue.

The microtask queue coordinates the JavaScript
continuations associated with Promise settlement.

### 5.2 Technology — Prefetching

```tsx
function StoryCard({ storyId }: { storyId: number }) {
  const queryClient = useQueryClient();

  function handleMouseEnter() {
    void queryClient.prefetchQuery({
      queryKey: ["story", storyId],

      queryFn: () => getStoryById(storyId),

      staleTime: 60_000,
    });
  }

  return (
    <article onMouseEnter={handleMouseEnter}>
      Story {storyId}
    </article>
  );
}
```

When the pointer enters the component:

- The browser processes the interaction.
- React invokes the registered event handler.
- The handler calls prefetchQuery.
- TanStack Query evaluates the query's cache
  and lifecycle state.
- A request may be initiated if necessary.
- Promise-based processing occurs asynchronously.

The Event Loop explains how the event handler
and asynchronous continuation can execute.

TanStack Query determines whether a network
request is necessary.

Repeated event handler execution does not
necessarily mean repeated HTTP requests.

### 5.3 Technology — Infinite Scrolling

```typescript
function handleLoadMore() {
  if (hasNextPage && !isFetchingNextPage) {
    void fetchNextPage();
  }
}
```

A scroll-related event, intersection notification,
or user interaction can initiate another
asynchronous query operation.

The current handler does not need to block
until the next page becomes available.

TanStack Query manages the query lifecycle
and notifies its observers when relevant
state changes occur.

The Event Loop does not determine the next
page parameter.

Pagination calculations remain application
and library responsibilities.

### 5.4 Developers — Search and Pagination

```tsx
function handleNextPage() {
  setPage((previousPage) => previousPage + 1);
}
```

The event handler requests a React state update.

React determines when to render the component
with the updated state.

The new page value can become part of a
TanStack Query query key:

```typescript
queryKey: ["repositories", username, page]
```

The resulting query lifecycle may initiate
another asynchronous request.

Important distinctions:

- The browser schedules interaction-related work.
- React manages state updates and rendering.
- TanStack Query manages server-state retrieval.
- The Event Loop coordinates runtime execution.

These are related mechanisms but they do not
perform the same responsibilities.

### 5.5 Locations — Search Requests

```typescript
async function searchLocations(query: string) {
  const params = new URLSearchParams({
    q: query,
  });

  const response = await fetch(
    `/api/locations?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Location search failed");
  }

  return response.json();
}
```

While the request is pending, the browser can
continue processing other available work.

Examples include:

- Keyboard input.
- Map interactions.
- Scrolling.
- Rendering updates.

This responsiveness depends on the main thread
remaining available.

Expensive synchronous JavaScript can still
delay these activities.

### 5.6 Analytics — Synchronous Data Processing

```typescript
function calculateAverage(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  const total = values.reduce(
    (sum, value) => sum + value,
    0
  );

  return total / values.length;
}
```

The calculation executes synchronously.

If the dataset becomes sufficiently large,
synchronous aggregation can occupy the
JavaScript thread for a significant period.

Declaring the function async does not move
the calculation to a background thread.

```typescript
async function calculateAverage(values: number[]) {
  const total = values.reduce(
    (sum, value) => sum + value,
    0
  );

  return values.length === 0
    ? 0
    : total / values.length;
}
```

The second implementation still performs
the reduction synchronously.

For sufficiently expensive operations,
consider:

- Server-side aggregation.
- Database aggregation.
- Web Workers.
- Worker threads.
- Incremental processing.
- Appropriate data structures.

This principle is particularly important
when working with large analytics datasets.

### 5.7 Discover — Debouncing

A simplified debounce utility:

```typescript
function debounce<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  delay: number
) {
  let timeoutId:
    | ReturnType<typeof setTimeout>
    | undefined;

  return (...args: TArgs) => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      timeoutId = undefined;

      callback(...args);
    }, delay);
  };
}
```

Usage:

```typescript
const commitSearch = debounce(
  (query: string) => {
    console.log("Committed query:", query);
  },
  400
);

commitSearch("r");
commitSearch("re");
commitSearch("react");
```

Expected output after the debounce delay:

```text
Committed query: react
```

Each invocation cancels the previously
scheduled timer and creates a replacement.

The closure preserves access to timeoutId.

The timer mechanism determines when the
callback becomes eligible to execute.

The Event Loop coordinates execution of
the eligible callback.

The 400 ms duration is a project-specific
choice, not a universal recommendation.

### 5.8 Discover — Debounced URL State

The Discover search architecture distinguishes
between:

- Draft input state.
- Committed URL search state.
- TanStack Query server state.

A conceptual implementation:

```tsx
useEffect(() => {
  const timeoutId = setTimeout(() => {
    commitQuery(draftQuery);
  }, 400);

  return () => {
    clearTimeout(timeoutId);
  };
}, [draftQuery, commitQuery]);
```

This example assumes commitQuery has a stable
identity where appropriate.

When draftQuery changes:

1. React schedules the relevant update.
2. React executes the previous effect cleanup.
3. The previous timer is cancelled.
4. The replacement effect schedules a timer.
5. The timer callback becomes eligible after
   the configured delay.
6. The committed query is updated.
7. The corresponding query lifecycle may change.

React determines effect scheduling and cleanup.

The timer API and Event Loop coordinate
the asynchronous callback.

The complete Discover implementation also
handles URL navigation, category changes,
pagination resets, and browser history.

### 5.9 Discover — Request Cancellation

```tsx
useEffect(() => {
  const controller = new AbortController();

  async function execute() {
    try {
      const results = await search(
        query,
        controller.signal
      );

      if (!controller.signal.aborted) {
        setResults(results);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error);
      }
    }
  }

  void execute();

  return () => {
    controller.abort();
  };
}, [query]);
```

This example assumes search is a stable imported
function and accepts an AbortSignal.

When the query changes, the previous effect's
cleanup communicates cancellation.

The underlying asynchronous operation must
support cancellation for its work to stop.

Calling abort() changes the signal's state
and dispatches its abort event synchronously.

Promise rejection handlers and async function
continuations associated with cancellation
execute asynchronously.

Cancellation and Event Loop scheduling are
different concepts.

### 5.10 Discover — Independent Requests

```typescript
const results = await Promise.all([
  searchTechnology(query),
  searchDevelopers(query),
  searchLocations(query),
]);
```

The operations are initiated before awaiting
their combined outcome.

Their network activity may overlap.

Their JavaScript continuations execute when
the runtime schedules them.

Promise.all does not require the operations
to finish in input order.

It preserves input order in the fulfillment
array.

It also does not automatically cancel the
remaining operations if one rejects.

The Discover interface uses independent
query lifecycles where partial success
and fault isolation are required.

### 5.11 Source Reference Areas

| Feature | Source Area | Verification |
|---|---|---|
| Technology | features/stories/api/ | Pending |
| Technology | features/stories/components/ | Pending |
| Developers | features/developers/hooks/ | Pending |
| Developers | features/developers/components/ | Pending |
| Locations | features/locations/hooks/ | Pending |
| Analytics | features/analytics/utils/ | Pending |
| Discover | features/discover/hooks/use-discover-url-state.ts | Pending |
| Discover | features/discover/hooks/use-discover-infinite.ts | Pending |
| Discover | features/discover/utils/fetch-upstream.ts | Pending |
| Discover | features/discover/utils/discover-retry.ts | Pending |
| Discover | app/api/discover/route.ts | Pending |
| Discover | app/api/discover/route.test.ts | Pending |

Exact source paths, function signatures,
query keys, and implementation details
must be verified against the repository
during the final handbook review.

---

## 6. Common Mistakes

### Mistake 1 — Assuming setTimeout Executes Immediately

```javascript
setTimeout(() => {
  console.log("Timer");
}, 0);

console.log("Synchronous");
```

Output:

```text
Synchronous
Timer
```

A zero-delay timer schedules future work.

It does not interrupt currently executing
JavaScript.

### Mistake 2 — Assuming Timer Durations Are Exact

```javascript
setTimeout(() => {
  console.log("Completed");
}, 1000);
```

The callback is not guaranteed to execute
at exactly 1000 milliseconds.

Execution can be delayed by:

- Main-thread activity.
- Other queued tasks.
- Microtask processing.
- Browser timer throttling.
- Runtime scheduling policies.

The delay represents a scheduling threshold,
subject to host behavior.

### Mistake 3 — Assuming Promises Execute Entirely Asynchronously

```javascript
console.log("A");

new Promise((resolve) => {
  console.log("B");

  resolve();
}).then(() => {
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

The Promise executor executes synchronously.

The fulfillment handler executes
asynchronously as a microtask.

### Mistake 4 — Assuming Async Functions Start Asynchronously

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

An async function begins executing
synchronously.

Its continuation after await is asynchronous.

### Mistake 5 — Assuming Async/Await Creates Another Thread

```javascript
async function calculate() {
  let total = 0;

  for (let index = 0; index < 100_000_000; index++) {
    total += index;
  }

  return total;
}
```

The calculation still executes on the
current JavaScript thread.

Async/await does not automatically provide
parallel computation.

### Mistake 6 — Assuming Every Queue Has Equal Priority

```javascript
setTimeout(() => {
  console.log("Task");
}, 0);

queueMicrotask(() => {
  console.log("Microtask");
});
```

Output:

```text
Microtask
Task
```

Microtasks scheduled during the current
synchronous execution are processed at
the microtask checkpoint before the
subsequent timer task.

### Mistake 7 — Assuming All Asynchronous Callbacks Are Microtasks

Different mechanisms schedule different
types of work.

| Mechanism | Scheduling Behavior |
|---|---|
| Promise.then | Microtask |
| Promise.catch | Microtask |
| Promise.finally | Microtask |
| Async continuation after await | Promise-related microtask |
| queueMicrotask | Microtask |
| setTimeout | Task |
| setInterval | Task |
| User interaction | Host event processing, generally task-based |
| requestAnimationFrame | Browser rendering update callback |

requestAnimationFrame callbacks should not
be classified as ordinary Promise microtasks
or timer tasks.

### Mistake 8 — Assuming the Event Loop Prevents Race Conditions

```typescript
async function handleSearch(query: string) {
  const results = await search(query);

  setResults(results);
}
```

Separate invocations can overlap.

An older request can complete after a newer
request and overwrite the newer results.

The Event Loop coordinates execution.

It does not determine which result is
logically current.

### Mistake 9 — Assuming React State Updates Are Ordinary Microtasks

```tsx
setCount(count + 1);

console.log(count);
```

The logged value can remain unchanged
because count belongs to the current
render's state snapshot.

This is not adequately explained by saying
that setCount simply adds a microtask.

React has its own scheduling, batching,
rendering, and commit mechanisms.

### Mistake 10 — Assuming One Global FIFO Task Queue

Browsers can maintain multiple task queues
associated with different task sources.

The browser selects eligible work according
to its scheduling rules.

A simplified single task queue is useful
for introductory explanations but does not
fully describe the browser's implementation.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 JavaScript Engine Versus Runtime

A JavaScript engine executes JavaScript code.

Examples include:

- V8.
- SpiderMonkey.
- JavaScriptCore.

A host environment provides additional
capabilities around the engine.

Examples include:

- Web browsers.
- Node.js.

The browser provides APIs such as:

- DOM APIs.
- fetch.
- setTimeout.
- setInterval.
- requestAnimationFrame.
- Web Workers.

Node.js provides its own runtime facilities,
including filesystem APIs and server networking.

ECMAScript defines JavaScript language semantics
and Promise-related jobs.

Host specifications and runtime implementations
define how those jobs integrate with timers,
events, rendering, and other asynchronous work.

### 7.2 Execution Context

An execution context represents the information
required to execute JavaScript code.

Relevant concepts include:

- Local bindings.
- Lexical environments.
- Function arguments.
- Execution state.
- References to surrounding environments.

Function invocation creates an execution
context associated with that invocation.

Execution contexts are managed through the
execution context stack.

### 7.3 Call Stack

The call stack tracks active function execution.

It follows a Last In, First Out structure.

```javascript
function third() {
  console.log("Third");
}

function second() {
  third();
}

function first() {
  second();
}

first();
```

Conceptual stack at the deepest invocation:

```text
Top
third()
second()
first()
Script execution
Bottom
```

When third completes, its active execution
context is removed.

Execution returns to second, then first,
and finally the surrounding script.

### 7.4 Heap

The heap is a conceptual memory area used
for dynamically allocated objects and
other runtime-managed data.

Examples include:

- Objects.
- Arrays.
- Functions.
- Promise objects.

The heap is not a scheduling queue.

The JavaScript engine manages memory
allocation and garbage collection.

Exact memory representation is
implementation-dependent.

### 7.5 Run-to-Completion

Ordinary synchronous JavaScript execution
follows run-to-completion semantics.

A scheduled callback does not normally
interrupt another currently executing
JavaScript callback in the same agent.

```javascript
setTimeout(() => {
  console.log("Timer");
}, 0);

for (let index = 0; index < 3; index++) {
  console.log(index);
}
```

Output:

```text
0
1
2
Timer
```

The timer cannot interrupt the loop.

This property simplifies reasoning about
synchronous execution but also means that
long-running code can delay other work.

### 7.6 Tasks

A task represents a unit of host-scheduled
work.

Common browser examples include:

- Initial script execution.
- Timer callbacks.
- User interaction processing.
- Certain asynchronous event dispatches.

The term macrotask is commonly used in
educational material.

The HTML specification generally uses
the term task.

### 7.7 Microtasks

A microtask represents work scheduled
for processing at a microtask checkpoint.

Examples include:

- Promise reaction handlers.
- Async function continuations.
- queueMicrotask callbacks.
- MutationObserver notification processing.

Microtasks can schedule additional
microtasks.

The runtime generally continues processing
microtasks until the microtask queue is
empty before proceeding beyond that
checkpoint.

### 7.8 Microtask Checkpoint

A microtask checkpoint is a point at which
the host processes queued microtasks.

A simplified browser execution model:

1. Execute a selected task.
2. Perform a microtask checkpoint.
3. Process eligible rendering work when
   a rendering opportunity exists.
4. Select further work.

The HTML specification also defines
additional situations in which microtask
checkpoints can occur.

Therefore, the simplified model should
not be interpreted as the complete
browser scheduling specification.

### 7.9 Host APIs

Consider:

```javascript
setTimeout(callback, 1000);
```

The JavaScript call registers a timer
with the host environment.

The host manages the timer requirements.

When those requirements are satisfied,
the callback can be scheduled as a task.

The JavaScript call stack does not retain
an actively executing timer function for
the entire waiting period.

### 7.10 Promise Jobs

```javascript
const promise = Promise.resolve(10);

promise.then((value) => {
  console.log(value);
});
```

The Promise is already fulfilled.

However, the fulfillment handler does
not execute synchronously inside then.

A Promise reaction job is scheduled.

In browser environments, Promise reaction
jobs are integrated with microtask
processing.

### 7.11 Async Function Continuations

```javascript
async function execute() {
  const value = await Promise.resolve(10);

  console.log(value);
}
```

The function continuation after await
is scheduled through Promise-related
mechanisms.

The function's local execution state is
preserved across suspension and resumption.

### 7.12 Concurrency Versus Parallelism

| Concept | Meaning |
|---|---|
| Synchronous | Execution proceeds directly before returning control |
| Asynchronous | Completion can occur later without synchronous waiting |
| Concurrent | Multiple operations make progress during overlapping periods |
| Parallel | Multiple operations execute simultaneously |

JavaScript can coordinate concurrent
operations even when its main execution
agent processes JavaScript sequentially.

The host may use other threads, operating
system facilities, or external services.

### 7.13 Browser Main Thread

The browser main thread is responsible
for substantial portions of:

- JavaScript execution.
- DOM interaction.
- Style calculation.
- Layout.
- Rendering coordination.
- User interaction processing.

Browsers also use other threads and
processes for various activities.

Blocking the main thread can prevent
timely interaction and visual updates.

---

## 8. How the Event Loop Works

Consider:

```javascript
console.log("Start");

setTimeout(() => {
  console.log("Timer");
}, 0);

Promise.resolve().then(() => {
  console.log("Promise");
});

queueMicrotask(() => {
  console.log("Microtask");
});

console.log("End");
```

Expected output:

```text
Start
End
Promise
Microtask
Timer
```

### Step 1 — Execute the Initial Script

The host begins executing the script.

```javascript
console.log("Start");
```

Start is logged.

### Step 2 — Register the Timer

```javascript
setTimeout(callback, 0);
```

The timer is registered with the host.

Its callback becomes eligible for task
processing when the timer requirements
are satisfied.

It cannot interrupt the current script.

### Step 3 — Schedule the Promise Reaction

```javascript
Promise.resolve().then(callback);
```

The Promise is fulfilled.

Its reaction handler is scheduled as
a microtask.

Conceptual microtask queue:

```text
[Promise callback]
```

### Step 4 — Schedule Another Microtask

```javascript
queueMicrotask(callback);
```

Conceptual microtask queue:

```text
[Promise callback, explicit microtask]
```

### Step 5 — Complete Synchronous Execution

```javascript
console.log("End");
```

End is logged.

The current script finishes.

### Step 6 — Process Microtasks

The Promise callback executes.

```text
Promise
```

The explicitly scheduled microtask executes.

```text
Microtask
```

The microtask queue becomes empty.

### Step 7 — Process Subsequent Work

When the timer task is selected,
its callback executes.

```text
Timer
```

### Conceptual Execution Diagram

```mermaid
flowchart TD
    A["Select an eligible task"]
    A --> B["Execute JavaScript"]
    B --> C["Current execution completes"]
    C --> D["Perform microtask checkpoint"]
    D --> E{"Microtasks available?"}
    E -->|Yes| F["Execute next microtask"]
    F --> E
    E -->|No| G{"Rendering opportunity?"}
    G -->|Yes| H["Process rendering work"]
    G -->|No| I["Continue event loop"]
    H --> I
    I --> A
```

This diagram represents a simplified
browser Event Loop model.

It does not represent every host-specific
scheduling rule.

---

## 9. Detailed Implementation Patterns

### 9.1 Nested Microtasks

```javascript
console.log("Start");

Promise.resolve().then(() => {
  console.log("Microtask 1");

  queueMicrotask(() => {
    console.log("Microtask 3");
  });
});

queueMicrotask(() => {
  console.log("Microtask 2");
});

setTimeout(() => {
  console.log("Timer");
}, 0);

console.log("End");
```

Output:

```text
Start
End
Microtask 1
Microtask 2
Microtask 3
Timer
```

Initially, the microtask queue contains:

```text
[Microtask 1, Microtask 2]
```

Microtask 1 schedules Microtask 3.

The queue then contains:

```text
[Microtask 2, Microtask 3]
```

The newly scheduled microtask is appended
behind the already queued microtask.

The checkpoint continues until the queue
is empty.

### 9.2 Promise Chaining

```javascript
Promise.resolve()
  .then(() => {
    console.log("First");
  })
  .then(() => {
    console.log("Second");
  });

queueMicrotask(() => {
  console.log("Independent");
});
```

Output:

```text
First
Independent
Second
```

The second then handler depends on the
Promise returned by the first then.

It becomes eligible after that Promise
fulfills.

It is not necessarily queued at the same
time as the first handler.

### 9.3 Async/Await and Promise Ordering

```javascript
async function execute() {
  console.log("Async start");

  await Promise.resolve();

  console.log("Async continuation");
}

console.log("Start");

execute();

Promise.resolve().then(() => {
  console.log("Promise callback");
});

console.log("End");
```

Output:

```text
Start
Async start
End
Async continuation
Promise callback
```

The continuation associated with the
await expression is scheduled before
the explicitly registered Promise callback
in this particular example.

Ordering depends on when each microtask
is scheduled.

### 9.4 Promise Executors and Reaction Handlers

```javascript
console.log("Start");

const promise = new Promise((resolve) => {
  console.log("Executor");

  resolve("Result");
});

promise.then(console.log);

console.log("End");
```

Output:

```text
Start
Executor
End
Result
```

The executor is synchronous.

The reaction handler is asynchronous.

### 9.5 Timer Callback Scheduling

```javascript
const startedAt = performance.now();

setTimeout(() => {
  const elapsed = performance.now() - startedAt;

  console.log(`Elapsed: ${elapsed} ms`);
}, 100);
```

The measured duration may exceed the
requested delay.

A timer does not guarantee an exact
execution timestamp.

Use performance.now for elapsed-time
measurements where a monotonic clock
is appropriate.

### 9.6 Blocking the Main Thread

```javascript
const startedAt = performance.now();

setTimeout(() => {
  console.log("Timer executed");
}, 0);

while (performance.now() - startedAt < 200) {
  // Deliberately block for demonstration.
}

console.log("Synchronous work completed");
```

Expected output:

```text
Synchronous work completed
Timer executed
```

The timer cannot execute while the
synchronous loop occupies the thread.

This example intentionally blocks the
thread for educational purposes.

It should not be used as a production
waiting mechanism.

### 9.7 Microtask Starvation

A microtask can schedule another microtask.

If this continues indefinitely, the
microtask queue may never become empty.

Conceptual example:

```javascript
function scheduleAgain() {
  queueMicrotask(scheduleAgain);
}

// Do not invoke this function in production.
```

If invoked without a termination condition,
the recursive scheduling can prevent
subsequent tasks and rendering opportunities
from being processed.

A bounded example:

```javascript
let count = 0;

function processMicrotask() {
  count++;

  if (count < 100) {
    queueMicrotask(processMicrotask);
  }
}

queueMicrotask(processMicrotask);
```

Even though this example terminates,
large amounts of microtask work can
delay other runtime activities.

### 9.8 Why Await Does Not Necessarily Yield to Rendering

```javascript
async function processItems(items) {
  for (const item of items) {
    processItem(item);

    await Promise.resolve();
  }
}
```

Each await introduces an asynchronous
continuation.

However, the continuation is scheduled
through microtask processing.

If the microtask queue remains occupied,
the browser may not reach a rendering
opportunity.

Therefore:

```javascript
await Promise.resolve();
```

is not a reliable mechanism for allowing
the browser to paint.

### 9.9 Yielding Between Tasks

A simple task-based yield:

```typescript
function yieldToHost(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}
```

Usage:

```typescript
async function processInChunks<T>(
  items: T[],
  process: (item: T) => void,
  chunkSize = 100
): Promise<void> {
  if (
    !Number.isSafeInteger(chunkSize) ||
    chunkSize <= 0
  ) {
    throw new Error("Invalid chunk size");
  }

  for (
    let index = 0;
    index < items.length;
    index += chunkSize
  ) {
    const chunk = items.slice(
      index,
      index + chunkSize
    );

    for (const item of chunk) {
      process(item);
    }

    if (index + chunkSize < items.length) {
      await yieldToHost();
    }
  }
}
```

This implementation divides synchronous
work into smaller chunks.

Between chunks, the host can process
other eligible work.

Limitations:

- Rendering is not guaranteed between
  every chunk.
- Timer scheduling adds overhead.
- Fixed item counts do not guarantee
  fixed execution durations.
- Total processing time may increase.
- Individual expensive items can still
  block the thread.

Where supported, scheduler.yield may
provide a more appropriate scheduling
primitive.

For substantial CPU-intensive processing,
consider a worker instead.

### 9.10 Browser Rendering and requestAnimationFrame

```javascript
const element = document.querySelector(".box");

requestAnimationFrame(() => {
  if (element) {
    element.style.transform = "translateX(100px)";
  }
});
```

requestAnimationFrame schedules a callback
associated with a browser rendering update.

It is useful for coordinating visual
changes with rendering opportunities.

It does not guarantee a fixed frame rate.

Callbacks can be delayed by main-thread
activity or throttled in background tabs.

### 9.11 Time-Based Animation

```javascript
function animate(element, duration) {
  let startedAt;

  function frame(timestamp) {
    if (startedAt === undefined) {
      startedAt = timestamp;
    }

    const elapsed = timestamp - startedAt;

    const progress = Math.min(
      elapsed / duration,
      1
    );

    element.style.transform =
      `translateX(${progress * 200}px)`;

    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}
```

This example assumes duration is positive.

Animation progress is calculated using
elapsed time rather than assuming that
every frame arrives at a fixed interval.

For many interface animations, CSS
transitions or animations may be simpler.

### 9.12 Debouncing and Closure-Based Timer Ownership

```typescript
function createDebouncedCallback<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  delay: number
) {
  let timeoutId:
    | ReturnType<typeof setTimeout>
    | undefined;

  function cancel() {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);

      timeoutId = undefined;
    }
  }

  function execute(...args: TArgs) {
    cancel();

    timeoutId = setTimeout(() => {
      timeoutId = undefined;

      callback(...args);
    }, delay);
  }

  return {
    execute,
    cancel,
  };
}
```

The implementation combines:

- Lexical scope.
- Closures.
- Timer registration.
- Timer cancellation.
- Deferred callback execution.

Each factory invocation owns its
independent timeoutId binding.

The returned functions share access
to that binding.

### 9.13 React State Snapshots

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);

    console.log(count);
  }

  return (
    <button onClick={handleClick}>
      {count}
    </button>
  );
}
```

The handler captures count from the
render that created it.

Calling setCount requests another render.

It does not mutate the captured count
binding.

The Event Loop alone does not explain
this behavior.

The relevant concepts are:

- React state snapshots.
- Closures.
- React update scheduling.
- Rendering and commit phases.

### 9.14 React Automatic Batching

```tsx
function handleClick() {
  setCount((previous) => previous + 1);

  setVisible(true);
}
```

React can batch multiple state updates
to reduce unnecessary rendering work.

Modern React also supports automatic
batching in many asynchronous contexts.

```tsx
setTimeout(() => {
  setCount((previous) => previous + 1);

  setVisible(true);
}, 0);
```

The timer callback is host-scheduled work.

React determines how its state updates
are batched and rendered.

Do not assume every React update maps
directly to one task or one microtask.

### 9.15 React Effects and Cleanup

```tsx
useEffect(() => {
  const timeoutId = setTimeout(() => {
    console.log("Delayed operation");
  }, 400);

  return () => {
    clearTimeout(timeoutId);
  };
}, [query]);
```

React manages the effect lifecycle.

The host manages the timer.

Cleanup cancels the timer when the
effect is replaced or removed.

Effect execution should not be described
as universally occurring in a specific
task or microtask.

Its timing depends on React's scheduling
and the circumstances of the update.

### 9.16 TanStack Query Notifications

```typescript
const query = useQuery({
  queryKey: ["developer", username],

  queryFn: ({ signal }) =>
    getDeveloper(username, signal),
});
```

TanStack Query coordinates:

- Query function execution.
- Promise settlement.
- Query cache updates.
- Observer notifications.
- Retry behavior.
- Refetching.
- Cancellation.

React then manages rendering associated
with observed state changes.

The library may batch or schedule
notifications through internal mechanisms.

Do not assume that Promise fulfillment
immediately causes a synchronous
component render.

### 9.17 Race Condition Prevention

```typescript
function createSearchHandler(
  updateResults: (results: unknown) => void
) {
  let latestRequestId = 0;

  return async function execute(query: string) {
    const requestId = ++latestRequestId;

    const results = await search(query);

    if (requestId === latestRequestId) {
      updateResults(results);
    }
  };
}
```

Separate asynchronous invocations can
complete in different orders.

The request identifier determines
whether a result remains current.

This mechanism does not depend on
forcing the Event Loop to execute
requests in initiation order.

It also does not cancel obsolete
network operations.

Production implementations must protect
error and loading updates as well.

### 9.18 Node.js Event Loop

SignalBoard executes JavaScript in both
browser and server environments.

When Next.js uses the Node.js runtime,
server-side execution follows Node.js
scheduling behavior.

Node.js organizes Event Loop processing
around phases commonly described as:

- Timers.
- Pending callbacks.
- Idle and prepare.
- Poll.
- Check.
- Close callbacks.

Node.js also processes Promise-related
microtasks and its next-tick queue.

The exact scheduling behavior depends
on execution context and runtime version.

Modern Node.js versions include changes
to timer processing associated with
libuv.

Browser Event Loop diagrams should not
be treated as exact descriptions of
Node.js scheduling.

### 9.19 process.nextTick

Node.js provides:

```javascript
process.nextTick(() => {
  console.log("Next tick");
});
```

process.nextTick schedules work in
Node.js's next-tick queue.

It is not a browser API.

In ordinary CommonJS top-level execution,
next-tick callbacks are generally processed
before Promise microtasks.

However, execution context matters,
including ES module evaluation.

Recursive next-tick scheduling can
starve other Event Loop activities.

For portable microtask scheduling,
queueMicrotask is often preferable.

### 9.20 setImmediate Versus setTimeout

Node.js provides setImmediate:

```javascript
setImmediate(() => {
  console.log("Immediate");
});

setTimeout(() => {
  console.log("Timer");
}, 0);
```

The relative execution order is not
universally guaranteed.

It depends on where the callbacks
are scheduled and the runtime's
Event Loop state.

setImmediate callbacks execute in
Node.js's check phase.

Timer callbacks are processed through
the timer mechanism.

Do not write application logic that
depends on an unspecified ordering
between these two callbacks.

### 9.21 Web Workers

A Web Worker provides a separate
JavaScript execution environment.

Main thread:

```typescript
const worker = new Worker(
  new URL("./analytics.worker.ts", import.meta.url),
  { type: "module" }
);

worker.postMessage([10, 20, 30]);

worker.onmessage = (event) => {
  console.log(event.data);

  worker.terminate();
};
```

Worker:

```typescript
self.onmessage = (
  event: MessageEvent<number[]>
) => {
  const total = event.data.reduce(
    (sum, value) => sum + value,
    0
  );

  self.postMessage(total);
};
```

The worker can perform the calculation
without occupying the main JavaScript
thread.

This example requires a compatible
browser and bundler configuration.

Worker-related considerations include:

- Message serialization.
- Structured cloning.
- Transferable objects.
- Worker initialization cost.
- Memory usage.
- Error handling.
- Cancellation and termination.
- Limited access to browser APIs.

Workers should be introduced when
their benefits justify their overhead.

This is a potential engineering pattern,
not a confirmed SignalBoard implementation.

---

## 10. Execution Flow

### 10.1 Runtime Architecture

```mermaid
flowchart TD
    A["JavaScript execution"]
    A --> B["Call stack"]
    B --> C["Host API invocation"]
    C --> D["Host-managed asynchronous operation"]
    D --> E["Task scheduling"]
    D --> F["Promise settlement"]
    F --> G["Microtask scheduling"]
    E --> H["Host event loop"]
    G --> H
    H --> B
    H --> I["Browser rendering opportunities"]
```

This is a conceptual architecture diagram.

Not every asynchronous operation follows
every path shown.

### 10.2 Synchronous and Asynchronous Scheduling

```mermaid
sequenceDiagram
    participant S as Script
    participant H as Host APIs
    participant M as Microtask Queue
    participant T as Timer Task
    participant E as Event Loop

    S->>S: Log Start
    S->>H: Register timer
    S->>M: Schedule Promise reaction
    S->>S: Log End
    S-->>E: Current script completes
    H->>T: Timer becomes eligible
    E->>M: Perform microtask checkpoint
    M->>S: Execute Promise callback
    E->>T: Select eligible timer task
    T->>S: Execute timer callback
```

The timer eligibility and Promise scheduling
are represented conceptually.

Actual timer readiness depends on host timing.

### 10.3 Async Function Execution

```mermaid
sequenceDiagram
    participant C as Caller
    participant A as Async Function
    participant H as Host Operation
    participant M as Microtask Queue

    C->>A: Invoke function
    A->>A: Execute synchronous statements
    A->>H: Start asynchronous operation
    Note over A: Await suspends continuation
    A-->>C: Return Promise
    C->>C: Continue execution
    H->>M: Promise settlement schedules continuation
    M->>A: Resume function
    A->>A: Process result
    Note over A: Returned Promise settles
```

### 10.4 Discover Debouncing

```mermaid
sequenceDiagram
    participant U as User
    participant R as React
    participant H as Timer API
    participant Q as Committed Query
    participant T as TanStack Query

    U->>R: Type r
    R->>H: Schedule timer A

    U->>R: Type re
    R->>H: Cancel timer A
    R->>H: Schedule timer B

    U->>R: Type react
    R->>H: Cancel timer B
    R->>H: Schedule timer C

    Note over H: Debounce delay expires

    H->>Q: Execute eligible callback
    Q->>T: Query identity changes
    T->>T: Evaluate cache and fetching requirements
```

### 10.5 Main-Thread Blocking

```mermaid
flowchart TD
    A["Start expensive synchronous work"]
    A --> B["Main JavaScript thread occupied"]
    B --> C["Timer becomes eligible"]
    B --> D["User interaction arrives"]
    B --> E["Rendering opportunity arises"]
    C --> F["Work waits"]
    D --> F
    E --> F
    B --> G["Synchronous work completes"]
    G --> H["Runtime can process further work"]
```

### 10.6 Microtask Starvation

```mermaid
flowchart TD
    A["Execute microtask"]
    A --> B["Schedule another microtask"]
    B --> C{"Microtask queue empty?"}
    C -->|No| A
    C -->|Yes| D["Continue event loop"]
    D --> E["Other tasks and rendering opportunities"]
```

If microtasks continue scheduling themselves
without termination, the runtime may not
reach the next stage.

---

## 11. When Not to Use Explicit Scheduling

### 11.1 Ordinary Synchronous Operations

Unnecessary:

```javascript
queueMicrotask(() => {
  const total = 10 + 20;

  console.log(total);
});
```

Prefer:

```javascript
const total = 10 + 20;

console.log(total);
```

Explicit scheduling is unnecessary when
there is no requirement to defer work.

### 11.2 Fixing React State With Arbitrary Timers

Avoid:

```tsx
setCount(count + 1);

setTimeout(() => {
  console.log(count);
}, 100);
```

The callback can still capture the
old render's count value.

An arbitrary timer does not resolve
a stale closure.

Use the appropriate React state,
effect, or ref pattern instead.

### 11.3 Waiting for API Requests With Timers

Avoid:

```javascript
let result;

fetchData().then((data) => {
  result = data;
});

setTimeout(() => {
  console.log(result);
}, 1000);
```

There is no guarantee that the
request completes within one second.

Prefer:

```javascript
const result = await fetchData();

console.log(result);
```

Coordinate asynchronous operations
through their actual completion signals.

### 11.4 CPU-Intensive Processing With Microtasks

Do not assume that dividing a large
calculation into microtasks automatically
improves browser responsiveness.

Microtask processing can delay rendering
and subsequent tasks.

Consider task-based yielding, workers,
or server-side processing.

### 11.5 Duplicating Framework Scheduling

Avoid manually scheduling work merely
to reproduce behavior already provided
by React or TanStack Query.

Use the library's supported lifecycle
and scheduling abstractions.

---

## 12. Architectural Alternatives

### 12.1 Scheduling Mechanism Comparison

| Mechanism | Primary Purpose | Execution Context |
|---|---|---|
| Direct function call | Immediate synchronous execution | Current stack |
| queueMicrotask | Defer short work to a microtask checkpoint | Microtask |
| Promise.then | Consume Promise settlement | Microtask |
| async/await | Coordinate asynchronous continuations | Promise-related microtask |
| setTimeout | Schedule work after a delay threshold | Task |
| setInterval | Schedule recurring timer work | Tasks |
| requestAnimationFrame | Coordinate visual updates | Rendering update |
| scheduler.yield | Cooperatively yield execution where supported | Host scheduling |
| Web Worker | Move suitable work to a separate execution environment | Worker agent |

Choose a mechanism according to its
actual scheduling contract.

### 12.2 queueMicrotask Versus Promise.resolve().then

```javascript
queueMicrotask(() => {
  performOperation();
});
```

Alternative:

```javascript
Promise.resolve().then(() => {
  performOperation();
});
```

Both schedule microtask-based work.

However, error behavior differs.

If a queueMicrotask callback throws,
the exception is reported through
the host's exception handling.

If a Promise reaction throws, the
Promise returned by then rejects.

queueMicrotask also avoids creating
a Promise chain solely for scheduling.

### 12.3 setTimeout Versus requestAnimationFrame

setTimeout is useful for:

- Debouncing.
- Delayed execution.
- Timer-based scheduling.

requestAnimationFrame is useful for:

- Frame-based animation.
- Coordinating visual updates.
- Measuring animation progress.

Neither mechanism guarantees immediate
execution.

### 12.4 Chunking Versus Workers

| Consideration | Main-Thread Chunking | Web Worker |
|---|---|---|
| Execution environment | Main thread | Separate worker agent |
| UI responsiveness | Improved when chunks are short | Can isolate substantial CPU work |
| Data access | Direct access to local data | Message-based communication |
| Complexity | Usually lower | Usually higher |
| Communication overhead | Low | Serialization or transfer costs |
| DOM access | Available | Generally unavailable |

Chunking distributes work over time.

Workers can move suitable work away
from the main thread.

### 12.5 Manual Scheduling Versus Library Abstractions

React provides rendering and update
scheduling.

TanStack Query provides asynchronous
server-state management.

These abstractions reduce the need
to manually coordinate every task
and Promise continuation.

Understanding the Event Loop remains
important when debugging their
observable behavior.

---

## 13. Trade-offs and Limitations

### Advantages of the Asynchronous Execution Model

- Allows responsive interfaces during
  asynchronous waiting.
- Supports concurrent I/O operations.
- Enables event-driven applications.
- Supports asynchronous composition
  through Promises.
- Simplifies coordination of many
  external operations.
- Provides predictable synchronous
  run-to-completion behavior.

### Limitations

- Long-running synchronous work can
  block the thread.
- Excessive microtasks can delay other
  activities.
- Timer execution is not exact.
- Asynchronous completion order may
  differ from initiation order.
- Race conditions remain possible.
- Host scheduling behavior can vary.
- Async/await does not create workers.
- Unbounded asynchronous operations
  can consume excessive resources.

### Architectural Consideration

The Event Loop enables asynchronous
coordination.

It does not replace application-level
decisions about:

- State ownership.
- Data dependencies.
- Concurrency limits.
- Request cancellation.
- Error handling.
- Caching.
- Resource management.
- Rendering performance.

---

## 14. Performance Considerations

### 14.1 Long Tasks

A long task occupies the browser's
main thread for a significant period.

The Long Tasks API generally identifies
tasks lasting 50 milliseconds or more.

Such tasks can delay:

- User interaction.
- Rendering.
- Timer callbacks.
- Other asynchronous continuations.

The 50 ms threshold is a diagnostic
definition, not a guarantee that shorter
tasks are always acceptable.

### 14.2 Frame Budget

At a refresh rate of 60 Hz, the time
between display refreshes is approximately:

```text
1000 / 60 = 16.67 ms
```

At 120 Hz:

```text
1000 / 120 = 8.33 ms
```

JavaScript does not own the entire
frame interval.

Style calculation, layout, painting,
and other browser work may also need
to occur.

These values are illustrative display
intervals, not guaranteed JavaScript
execution budgets.

### 14.3 Measuring Synchronous Work

```typescript
const startedAt = performance.now();

const result = calculateAnalytics(data);

const elapsed = performance.now() - startedAt;

console.log(`Calculation: ${elapsed} ms`);
```

Measure expensive operations before
introducing complex optimizations.

A large dataset does not automatically
require a worker.

The decision should consider measured
execution duration and user experience.

### 14.4 Observing Long Tasks

Where supported:

```javascript
if (
  typeof PerformanceObserver !== "undefined" &&
  PerformanceObserver.supportedEntryTypes
    ?.includes("longtask")
) {
  const observer = new PerformanceObserver(
    (list) => {
      for (const entry of list.getEntries()) {
        console.log(
          "Long task:",
          entry.duration
        );
      }
    }
  );

  observer.observe({
    entryTypes: ["longtask"],
  });
}
```

This example requires browser support
for long-task performance entries.

Production instrumentation should
manage observer lifetime and avoid
excessive logging.

### 14.5 Avoid Excessive Microtask Scheduling

```javascript
for (let index = 0; index < 100_000; index++) {
  queueMicrotask(() => {
    processItem(index);
  });
}
```

This can create substantial queued work.

The runtime may spend a long period
processing the microtask queue.

Consider batching or another scheduling
strategy.

### 14.6 Avoid Unnecessary Request Waterfalls

```typescript
const technology = await getTechnology();

const developers = await getDevelopers();

const locations = await getLocations();
```

Independent requests can often be
initiated concurrently:

```typescript
const [technology, developers, locations] =
  await Promise.all([
    getTechnology(),
    getDevelopers(),
    getLocations(),
  ]);
```

This can reduce accumulated waiting
time.

However, concurrency should be bounded
according to resource constraints.

### 14.7 Debouncing and Request Frequency

Debouncing can reduce how frequently
search-related work is initiated.

It can reduce:

- Network request frequency.
- URL updates.
- Repeated validation.
- Unnecessary server processing.

It does not make an individual request
execute faster.

It introduces an intentional delay
before committing the operation.

### 14.8 Avoid Overlapping Timer-Based Requests

```typescript
setInterval(async () => {
  await refreshData();
}, 1000);
```

If refreshData takes longer than the
interval, multiple invocations may
overlap.

A completion-based scheduling approach:

```typescript
function startPolling(
  refreshData: () => Promise<void>,
  delay: number,
  onError: (error: unknown) => void
) {
  let stopped = false;

  let timeoutId:
    | ReturnType<typeof setTimeout>
    | undefined;

  async function poll() {
    try {
      await refreshData();
    } catch (error) {
      onError(error);
    } finally {
      if (!stopped) {
        timeoutId = setTimeout(() => {
          void poll();
        }, delay);
      }
    }
  }

  void poll();

  return () => {
    stopped = true;

    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  };
}
```

This schedules the next operation
after the previous one settles.

The onError callback is assumed not
to throw.

Stopping the polling loop prevents
future scheduling but does not cancel
an already active request.

An AbortSignal could be added for
active request cancellation.

TanStack Query provides polling
capabilities through refetchInterval,
which may be preferable for server
state.

### 14.9 Server-Side Event Loop Blocking

A long-running synchronous calculation
inside a Node.js Route Handler can
delay other requests handled by the
same execution thread.

```typescript
export async function GET() {
  const result = performExpensiveCalculation();

  return Response.json(result);
}
```

The async declaration does not move
performExpensiveCalculation to another
thread.

Potential alternatives include:

- Worker threads.
- Database-side aggregation.
- Background jobs.
- Incremental processing.
- Caching computed results.
- Separate processing services.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Microtasks Scheduled Inside Timer Callbacks

```javascript
setTimeout(() => {
  console.log("Timer 1");

  Promise.resolve().then(() => {
    console.log("Microtask");
  });
}, 0);

setTimeout(() => {
  console.log("Timer 2");
}, 0);
```

In an ordinary browser execution of
this example, the expected output is:

```text
Timer 1
Microtask
Timer 2
```

The first timer callback schedules
a microtask.

A microtask checkpoint processes that
work before the subsequent timer task.

### 15.2 Timers Scheduled Inside Microtasks

```javascript
Promise.resolve().then(() => {
  console.log("Microtask");

  setTimeout(() => {
    console.log("Timer");
  }, 0);
});

console.log("Synchronous");
```

Output:

```text
Synchronous
Microtask
Timer
```

The timer is registered while the
microtask executes.

Its callback is scheduled as future
task-based work.

### 15.3 Cancelling a Pending Timer

```javascript
const timeoutId = setTimeout(() => {
  console.log("Timer executed");
}, 1000);

clearTimeout(timeoutId);
```

The pending callback is cancelled.

However, clearTimeout cannot reverse
work that has already executed.

It also cannot cancel an HTTP request
started by a previously executed
timer callback.

### 15.4 Cancelling a Request Versus Cancelling a Timer

```typescript
const controller = new AbortController();

const timeoutId = setTimeout(() => {
  controller.abort();
}, 5000);

try {
  await fetch("/api/data", {
    signal: controller.signal,
  });
} finally {
  clearTimeout(timeoutId);
}
```

The timer schedules the cancellation
request.

AbortController communicates cancellation
to fetch.

clearTimeout cancels the pending
timeout callback.

These are separate cancellation
responsibilities.

### 15.5 Stale Closures in Timer Callbacks

```tsx
function handleClick() {
  setTimeout(() => {
    console.log(count);
  }, 1000);
}
```

The callback retains access to count
from the render that created it.

If another render occurs before the
timer executes, the captured binding
does not automatically change.

The Event Loop determines when the
callback executes.

Lexical scope determines which
bindings it can access.

React determines the state snapshot
associated with that render.

### 15.6 Unhandled Promise Rejections

```javascript
Promise.resolve().then(() => {
  throw new Error("Operation failed");
});
```

The Promise returned by then rejects.

If no rejection handler is attached,
the host may report an unhandled
rejection.

Correct:

```javascript
Promise.resolve()
  .then(() => {
    throw new Error("Operation failed");
  })
  .catch((error) => {
    console.error(error);
  });
```

### 15.7 Errors in queueMicrotask

```javascript
queueMicrotask(() => {
  throw new Error("Microtask failed");
});
```

This is not automatically converted
into a rejected Promise.

Handle errors explicitly when
appropriate:

```javascript
queueMicrotask(() => {
  try {
    performOperation();
  } catch (error) {
    console.error(error);
  }
});
```

### 15.8 Promise That Never Settles

```javascript
const pending = new Promise(() => {
  // Neither resolve nor reject is called.
});
```

A pending Promise does not inherently
block the JavaScript thread.

However, any continuation waiting
for its settlement remains suspended.

A permanently pending Promise alone
does not necessarily keep a Node.js
process running.

### 15.9 Timer Throttling

Browsers may delay or throttle timers,
particularly in background tabs.

Therefore, timers should not be used
as precise clocks.

For countdowns, calculate remaining
time from a target timestamp rather
than assuming each interval callback
occurs exactly on schedule.

```javascript
const deadline = Date.now() + 60_000;

function getRemainingTime() {
  return Math.max(
    0,
    deadline - Date.now()
  );
}
```

### 15.10 Nested Timer Clamping

Browsers can impose minimum delays
on sufficiently nested timers.

A repeatedly nested zero-delay timer
is not guaranteed to execute with
zero delay between callbacks.

The exact behavior depends on the
host specification and runtime
policies.

### 15.11 React Strict Mode

In development, React Strict Mode
can perform additional render and
effect setup/cleanup cycles to expose
incorrect assumptions.

An effect that registers a timer
should clean up that timer.

```tsx
useEffect(() => {
  const timeoutId = setTimeout(
    performOperation,
    400
  );

  return () => {
    clearTimeout(timeoutId);
  };
}, []);
```

This example assumes performOperation
is a stable imported function.

Repeated effect execution in
development is not evidence of an
Event Loop malfunction.

### 15.12 Independent Execution Agents

A browser main thread and a Web Worker
have separate JavaScript execution
environments.

A browser client and a Next.js server
also execute in separate environments.

There is no single shared call stack
or microtask queue across these
boundaries.

Communication occurs through mechanisms
such as:

- HTTP requests.
- Worker messages.
- WebSocket messages.
- Other runtime-supported channels.

### 15.13 Synchronous Event Dispatch

Not every event handler is necessarily
invoked through a future task.

For example:

```javascript
const target = new EventTarget();

target.addEventListener("example", () => {
  console.log("Handler");
});

console.log("Before");

target.dispatchEvent(new Event("example"));

console.log("After");
```

Output:

```text
Before
Handler
After
```

dispatchEvent invokes applicable
event listeners synchronously.

This distinction is important when
reasoning about event-driven code.

### 15.14 Cancellation Event Versus Rejection Handler

```javascript
const controller = new AbortController();

controller.signal.addEventListener(
  "abort",
  () => {
    console.log("Abort event");
  }
);

console.log("Before");

controller.abort();

console.log("After");
```

Output:

```text
Before
Abort event
After
```

The abort event is dispatched
synchronously by abort().

If cancellation also causes a
Promise to reject, its registered
rejection handlers execute
asynchronously.

---

## 16. Debugging and Troubleshooting

### 16.1 Common Symptoms

| Symptom | Possible Cause |
|---|---|
| Timer executes later than expected | Main-thread activity or timer throttling |
| Promise callback executes before timer | Microtask checkpoint ordering |
| Interface becomes unresponsive | Long synchronous task |
| Animation appears inconsistent | Main-thread blocking or rendering delays |
| Search displays outdated results | Overlapping asynchronous requests |
| Timer uses old state | Stale closure |
| Repeated network requests | Timer, effect, or query lifecycle behavior |
| Loading state ends prematurely | Incorrect Promise coordination |
| Browser does not paint | Long task or excessive microtask processing |
| Server requests become slow | Server-side Event Loop blocking |
| Unhandled rejection warning | Missing rejection handling |
| Test finishes too early | Asynchronous work was not awaited |

### 16.2 Debugging Workflow

1. Identify the currently executing function.
2. Determine whether the code is synchronous.
3. Locate host API invocations.
4. Identify timer callbacks.
5. Identify Promise reaction handlers.
6. Identify async function continuations.
7. Determine when each callback is scheduled.
8. Determine which lexical bindings are captured.
9. Inspect overlapping operations.
10. Inspect cancellation behavior.
11. Investigate long-running synchronous work.
12. Inspect React or library-specific scheduling.
13. Verify the observed execution order.
14. Add regression tests.

### 16.3 Logging Execution Order

```javascript
console.log("1: Script started");

setTimeout(() => {
  console.log("4: Timer callback");
}, 0);

Promise.resolve().then(() => {
  console.log("3: Promise callback");
});

console.log("2: Script completed");
```

Expected output:

```text
1: Script started
2: Script completed
3: Promise callback
4: Timer callback
```

Numbered logs can make execution
relationships easier to inspect.

### 16.4 IDE Breakpoints

Consider:

```typescript
async function getData() {
  const response = await fetch("/api/data");

  const data = await response.json();

  return data;
}
```

Recommended breakpoint locations:

- Before invoking getData.
- Before fetch.
- After the first await.
- Before response.json.
- After JSON parsing.
- Before returning the result.
- Inside the consuming Promise handler.

Inspect:

- Active call stack.
- Async stack traces.
- Local variables.
- Promise state.
- Request timing.
- Returned values.

An async stack trace can reconstruct
relationships between asynchronous
operations.

It does not mean all displayed
functions are simultaneously active
on the synchronous call stack.

Debugger pauses can also affect
observed timing.

### 16.5 Browser Performance Panel

Use the browser's Performance panel
to investigate:

- Main-thread activity.
- Long-running JavaScript.
- Event handlers.
- Timer callbacks.
- Rendering work.
- Layout calculations.
- Frame timing.
- User interaction delays.

Recommended workflow:

1. Open browser developer tools.
2. Open the Performance panel.
3. Begin recording.
4. Reproduce the slow interaction.
5. Stop recording.
6. Inspect the main-thread timeline.
7. Identify expensive function calls.
8. Determine whether rendering was delayed.
9. Apply a targeted improvement.
10. Record again and compare.

### 16.6 Browser Network Panel

The Network panel helps distinguish:

- JavaScript function invocation.
- Actual HTTP request initiation.
- Request completion.
- Request cancellation.
- Cached responses.
- Overlapping network operations.

This distinction is particularly
important when debugging prefetching
and TanStack Query.

### 16.7 React Developer Tools

Use React Developer Tools and the
Profiler to investigate:

- Component rendering.
- Render frequency.
- Commit duration.
- State and prop changes.
- Expensive component trees.

The browser Performance panel
explains runtime and rendering activity.

React Developer Tools provides
framework-specific information.

Use both when investigating complex
performance problems.

### 16.8 TanStack Query Developer Tools

Inspect:

- Query keys.
- Query status.
- Fetch status.
- Cached data.
- Freshness.
- Observer state.
- Background refetching.

The Event Loop does not determine
whether cached data is fresh.

TanStack Query's freshness and
invalidation policies determine
that behavior.

### 16.9 Node.js Event Loop Diagnostics

Node.js provides performance tools
for investigating server-side
Event Loop behavior.

Illustrative example:

```typescript
import {
  monitorEventLoopDelay,
} from "node:perf_hooks";

const histogram = monitorEventLoopDelay({
  resolution: 20,
});

histogram.enable();

const timeoutId = setTimeout(() => {
  histogram.disable();

  console.log({
    meanDelayMs: histogram.mean / 1_000_000,
    maxDelayMs: histogram.max / 1_000_000,
  });
}, 5000);
```

The histogram reports delay measurements
in nanoseconds.

The example converts them to milliseconds.

Production instrumentation should
manage monitoring lifetime, sampling
overhead, and reporting.

This is a diagnostic technique,
not a confirmed SignalBoard feature.

---

## 17. Automated Testing

Event Loop-related behavior can be
tested through observable execution
order, timer behavior, Promise
settlement, and cancellation.

The following examples use Vitest.

### 17.1 Testing Synchronous Versus Microtask Execution

```typescript
import {
  describe,
  expect,
  it,
} from "vitest";

describe("microtask scheduling", () => {
  it("executes synchronous work before a Promise handler", async () => {
    // Arrange
    const events: string[] = [];

    // Act
    events.push("start");

    const operation = Promise.resolve().then(() => {
      events.push("microtask");
    });

    events.push("end");

    // Assert intermediate state
    expect(events).toEqual([
      "start",
      "end",
    ]);

    await operation;

    // Assert final state
    expect(events).toEqual([
      "start",
      "end",
      "microtask",
    ]);
  });
});
```

The intermediate assertion verifies
that the Promise reaction does not
interrupt synchronous execution.

### 17.2 Testing Promise Executors

```typescript
it("executes a Promise executor synchronously", async () => {
  const events: string[] = [];

  const promise = new Promise<void>((resolve) => {
    events.push("executor");

    resolve();
  });

  const reaction = promise.then(() => {
    events.push("reaction");
  });

  events.push("outside");

  expect(events).toEqual([
    "executor",
    "outside",
  ]);

  await reaction;

  expect(events).toEqual([
    "executor",
    "outside",
    "reaction",
  ]);
});
```

### 17.3 Testing Async Function Suspension

```typescript
it("suspends an async function at await", async () => {
  const events: string[] = [];

  async function execute() {
    events.push("before await");

    await Promise.resolve();

    events.push("after await");
  }

  const operation = execute();

  events.push("outside");

  expect(events).toEqual([
    "before await",
    "outside",
  ]);

  await operation;

  expect(events).toEqual([
    "before await",
    "outside",
    "after await",
  ]);
});
```

### 17.4 Testing Timers With Fake Timers

```typescript
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

describe("timer scheduling", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("executes a callback after the configured delay", () => {
    // Arrange
    vi.useFakeTimers();

    const callback = vi.fn();

    // Act
    setTimeout(callback, 400);

    vi.advanceTimersByTime(399);

    // Assert
    expect(callback).not.toHaveBeenCalled();

    // Act
    vi.advanceTimersByTime(1);

    // Assert
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
```

Fake timers allow deterministic testing
without waiting for real elapsed time.

They simulate timer behavior.

They do not establish actual browser
timer precision.

### 17.5 Testing Timer Cancellation

```typescript
it("does not execute a cancelled timer", () => {
  vi.useFakeTimers();

  const callback = vi.fn();

  const timeoutId = setTimeout(
    callback,
    400
  );

  clearTimeout(timeoutId);

  vi.advanceTimersByTime(400);

  expect(callback).not.toHaveBeenCalled();
});
```

This test belongs inside a suite that
restores real timers after each test.

### 17.6 Testing Debouncing

Assume createDebouncedCallback is
exported from a utility module.

```typescript
import {
  createDebouncedCallback,
} from "./debounce";

it("executes only the latest debounced invocation", () => {
  // Arrange
  vi.useFakeTimers();

  const callback = vi.fn();

  const { execute } =
    createDebouncedCallback(callback, 400);

  // Act
  execute("r");

  vi.advanceTimersByTime(100);

  execute("re");

  vi.advanceTimersByTime(100);

  execute("react");

  vi.advanceTimersByTime(399);

  // Assert intermediate state
  expect(callback).not.toHaveBeenCalled();

  // Act
  vi.advanceTimersByTime(1);

  // Assert final state
  expect(callback).toHaveBeenCalledTimes(1);

  expect(callback).toHaveBeenCalledWith("react");
});
```

This verifies that earlier timers
are replaced and that the final
invocation receives the latest
arguments.

### 17.7 Testing Debounce Instance Isolation

```typescript
it("maintains independent timers for separate instances", () => {
  vi.useFakeTimers();

  const firstCallback = vi.fn();

  const secondCallback = vi.fn();

  const first = createDebouncedCallback(
    firstCallback,
    400
  );

  const second = createDebouncedCallback(
    secondCallback,
    400
  );

  first.execute("first");

  second.execute("second");

  vi.advanceTimersByTime(400);

  expect(firstCallback).toHaveBeenCalledWith(
    "first"
  );

  expect(secondCallback).toHaveBeenCalledWith(
    "second"
  );
});
```

This test combines closure isolation
and timer scheduling.

### 17.8 Testing Asynchronous Timer Callbacks

```typescript
it("processes asynchronous work initiated by a timer", async () => {
  vi.useFakeTimers();

  const callback = vi.fn();

  setTimeout(async () => {
    await Promise.resolve();

    callback();
  }, 100);

  await vi.advanceTimersByTimeAsync(100);

  expect(callback).toHaveBeenCalledTimes(1);
});
```

Asynchronous timer advancement is
useful when timer callbacks initiate
Promise-based work.

Advancing timers synchronously does
not necessarily complete every
asynchronous continuation.

### 17.9 Testing Overlapping Request Completion

```typescript
it("ignores an obsolete request result", async () => {
  // Arrange
  let resolveFirst!: (value: string) => void;

  let resolveSecond!: (value: string) => void;

  const first = new Promise<string>((resolve) => {
    resolveFirst = resolve;
  });

  const second = new Promise<string>((resolve) => {
    resolveSecond = resolve;
  });

  const updateResults = vi.fn();

  let latestRequestId = 0;

  async function execute(
    operation: Promise<string>
  ) {
    const requestId = ++latestRequestId;

    const result = await operation;

    if (requestId === latestRequestId) {
      updateResults(result);
    }
  }

  // Act
  const firstRequest = execute(first);

  const secondRequest = execute(second);

  resolveSecond("New result");

  await secondRequest;

  resolveFirst("Old result");

  await firstRequest;

  // Assert
  expect(updateResults).toHaveBeenCalledTimes(1);

  expect(updateResults).toHaveBeenCalledWith(
    "New result"
  );
});
```

Controlled Promises make completion
ordering deterministic.

The test does not depend on arbitrary
timer durations.

### 17.10 Testing Synchronous Abort Events

```typescript
it("dispatches the abort event during abort()", () => {
  const controller = new AbortController();

  const events: string[] = [];

  controller.signal.addEventListener(
    "abort",
    () => {
      events.push("abort");
    },
    { once: true }
  );

  events.push("before");

  controller.abort();

  events.push("after");

  expect(events).toEqual([
    "before",
    "abort",
    "after",
  ]);
});
```

### 17.11 Testing Guidelines

- Await asynchronous assertions.
- Prefer controlled Promises for ordering tests.
- Use fake timers for timer-based behavior.
- Restore real timers after tests.
- Use asynchronous timer advancement when needed.
- Test timer cancellation separately.
- Test request cancellation separately.
- Verify intermediate and final states.
- Avoid arbitrary sleep durations.
- Do not assume fake timers reproduce every
  browser scheduling detail.
- Test application behavior rather than
  undocumented framework scheduling internals.
- Use browser integration tests for actual
  rendering and interaction behavior.

These examples are educational tests.

They have not been executed against
the current SignalBoard repository.

---

## 18. Professional Use Cases

### 18.1 Responsive Search Interfaces

Search interfaces frequently combine:

- Controlled input state.
- Debouncing.
- Timer cancellation.
- Asynchronous HTTP requests.
- Request cancellation.
- Query caching.
- Race-condition prevention.

Understanding the Event Loop helps
explain the interaction between
these mechanisms.

### 18.2 Large Data Tables

Large data tables can involve:

- Filtering.
- Sorting.
- Aggregation.
- Formatting.
- Pagination.
- Virtualization.

Expensive synchronous transformations
can delay user interactions.

Potential solutions include:

- Efficient algorithms.
- Memoization where justified.
- Virtualization.
- Server-side filtering.
- Database pagination.
- Worker-based processing.

### 18.3 Analytics Dashboards

Dashboards often retrieve independent
resources concurrently.

They may also perform expensive
calculations and chart transformations.

The asynchronous retrieval process
and synchronous calculation process
have different performance characteristics.

Both must be evaluated.

### 18.4 Financial and Administrative Applications

Professional applications frequently
contain:

- Searchable customer records.
- Transaction histories.
- Report generation.
- Permission checks.
- Data exports.
- Background synchronization.

Event Loop knowledge helps prevent
unresponsive interfaces and incorrect
assumptions about completion order.

### 18.5 Animation and Interactive Interfaces

Visual applications can use:

- CSS transitions.
- CSS animations.
- requestAnimationFrame.
- Browser rendering diagnostics.

The objective is to coordinate visual
updates without unnecessarily occupying
the main thread.

### 18.6 Backend API Services

Server-side JavaScript applications
must avoid unnecessary Event Loop
blocking.

CPU-intensive operations may require:

- Worker threads.
- Database processing.
- Background job queues.
- Separate processing services.

### 18.7 Automated Testing

Understanding scheduling helps
developers test:

- Debouncing.
- Polling.
- Promise ordering.
- Effect cleanup.
- Request cancellation.
- Concurrent request completion.
- Intermediate loading states.

### Transferable Engineering Principle

When investigating asynchronous
behavior, determine:

- What code is executing synchronously?
- What operation is managed by the host?
- What schedules the continuation?
- Is the callback a task or microtask?
- Which execution environment owns it?
- Which lexical bindings does it capture?
- Can other operations overlap?
- Can obsolete work still complete?
- Can the work block rendering?
- Who owns cancellation?
- Does a framework provide a higher-level
  scheduling abstraction?
- How can the behavior be tested?

These questions apply beyond SignalBoard,
React, Next.js, and TanStack Query.

---

## 19. Interview Preparation

### Question 1 — What is the Event Loop?

<details>
<summary>View answer</summary>

The Event Loop is the host runtime's
scheduling mechanism that coordinates
JavaScript tasks, microtasks, and other
runtime activities.

It enables asynchronous operations to
be handled without requiring JavaScript
to wait synchronously for their completion.

</details>

### Question 2 — Is JavaScript single-threaded?

<details>
<summary>View answer</summary>

A given JavaScript execution agent
normally executes one piece of
synchronous JavaScript at a time.

However, the host environment can
coordinate concurrent operations and
provide additional execution agents,
such as Web Workers.

Therefore, single-threaded JavaScript
does not imply that the entire runtime
uses only one thread.

</details>

### Question 3 — What is the call stack?

<details>
<summary>View answer</summary>

The call stack tracks active JavaScript
execution contexts.

It follows a Last In, First Out structure.

When a function completes, execution
returns to its caller.

</details>

### Question 4 — What is the difference between a task and a microtask?

<details>
<summary>View answer</summary>

Tasks represent host-scheduled work,
such as timer callbacks and user
interaction processing.

Microtasks represent work processed
during microtask checkpoints, such
as Promise reactions.

Microtasks queued during an ordinary
task are generally processed before
the next task is selected.

</details>

### Question 5 — Why does setTimeout with zero delay not execute immediately?

<details>
<summary>View answer</summary>

setTimeout registers a timer with
the host environment.

Its callback becomes eligible for
future task processing.

It cannot interrupt currently
executing synchronous JavaScript.

</details>

### Question 6 — Does a Promise executor execute asynchronously?

<details>
<summary>View answer</summary>

No.

The executor passed to the Promise
constructor executes synchronously.

Registered Promise reaction handlers
execute asynchronously.

</details>

### Question 7 — What is microtask starvation?

<details>
<summary>View answer</summary>

Microtask starvation occurs when
microtasks continue scheduling
additional microtasks, delaying or
preventing the runtime from processing
subsequent tasks and rendering work.

</details>

### Question 8 — Does await block the JavaScript thread?

<details>
<summary>View answer</summary>

No.

Await suspends the continuation of
the surrounding async function.

The runtime can process other work
while the awaited operation remains
pending.

</details>

### Question 9 — Does await Promise.resolve() allow the browser to paint?

<details>
<summary>View answer</summary>

Not necessarily.

The continuation is scheduled as
Promise-related microtask work.

The browser may continue processing
microtasks before reaching a rendering
opportunity.

</details>

### Question 10 — Why can an async function still block the browser?

<details>
<summary>View answer</summary>

Synchronous operations inside an
async function still execute on the
current JavaScript thread.

The async keyword does not automatically
move expensive calculations to a
background thread.

</details>

### Question 11 — What is the difference between queueMicrotask and setTimeout?

<details>
<summary>View answer</summary>

queueMicrotask schedules work for
microtask processing.

setTimeout schedules a timer callback
as future task-based work.

They have different scheduling and
ordering semantics.

</details>

### Question 12 — What is requestAnimationFrame used for?

<details>
<summary>View answer</summary>

requestAnimationFrame schedules a
callback associated with a browser
rendering update.

It is useful for coordinating visual
changes and frame-based animations.

</details>

### Question 13 — How does debouncing relate to the Event Loop?

<details>
<summary>View answer</summary>

Debouncing repeatedly cancels and
replaces a pending timer.

When the final timer becomes eligible,
the runtime can execute its callback.

Closures can preserve timer ownership
across invocations.

</details>

### Question 14 — Does the Event Loop prevent race conditions?

<details>
<summary>View answer</summary>

No.

Separate asynchronous operations can
complete in different orders.

Application-level mechanisms such as
request identifiers, cancellation,
and query identity are required to
prevent obsolete results from
overwriting current state.

</details>

### Question 15 — What is run-to-completion?

<details>
<summary>View answer</summary>

Run-to-completion means that ordinary
synchronous JavaScript execution
completes without being interrupted
by another scheduled JavaScript
callback in the same execution agent.

Long-running synchronous work can
therefore delay other callbacks.

</details>

### Question 16 — Why can React state appear unchanged after setState?

<details>
<summary>View answer</summary>

React state belongs to a particular
render snapshot.

A state setter requests another render.

It does not mutate the state binding
captured by the current handler.

React scheduling and closures explain
this behavior more accurately than
simply calling it an Event Loop issue.

</details>

### Question 17 — What is the difference between browser and Node.js Event Loops?

<details>
<summary>View answer</summary>

Both coordinate asynchronous
JavaScript execution.

However, browsers integrate scheduling
with user interaction and rendering.

Node.js uses runtime-specific Event
Loop phases and provides mechanisms
such as process.nextTick and
setImmediate.

Their detailed scheduling rules
are not identical.

</details>

### Question 18 — How can CPU-intensive work be prevented from blocking the main thread?

<details>
<summary>View answer</summary>

Potential approaches include:

- Efficient algorithms.
- Smaller processing chunks.
- Cooperative yielding.
- Web Workers.
- Server-side processing.
- Database aggregation.

The appropriate approach depends on
measured performance and application
requirements.

</details>

### Question 19 — Are all event listeners executed asynchronously?

<details>
<summary>View answer</summary>

No.

Programmatic dispatchEvent invokes
applicable listeners synchronously.

Host-generated events can be
scheduled through runtime mechanisms.

The event source and dispatch mechanism
determine the behavior.

</details>

### Question 20 — Does AbortController.abort execute asynchronously?

<details>
<summary>View answer</summary>

Calling abort changes the signal's
state and dispatches its abort event
synchronously.

Promise rejection handlers associated
with cancelled asynchronous operations
execute asynchronously.

These are distinct execution stages.

</details>

---

## 20. Independent Practice Exercises

### Exercise 1 — Basic Execution Order

```javascript
console.log("A");

setTimeout(() => {
  console.log("B");
}, 0);

Promise.resolve().then(() => {
  console.log("C");
});

console.log("D");
```

<details>
<summary>View answer</summary>

```text
A
D
C
B
```

Synchronous execution completes first.

The Promise reaction executes during
microtask processing.

The timer executes in a subsequent
task.

</details>

### Exercise 2 — Promise Executor

```javascript
console.log("A");

new Promise((resolve) => {
  console.log("B");

  resolve();
}).then(() => {
  console.log("C");
});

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

The Promise executor executes
synchronously.

The then handler executes
asynchronously.

</details>

### Exercise 3 — Nested Microtasks

```javascript
queueMicrotask(() => {
  console.log("A");

  queueMicrotask(() => {
    console.log("C");
  });
});

queueMicrotask(() => {
  console.log("B");
});

console.log("D");
```

<details>
<summary>View answer</summary>

```text
D
A
B
C
```

The nested microtask is appended
behind the already queued microtask.

</details>

### Exercise 4 — Async/Await Ordering

```javascript
async function execute() {
  console.log("A");

  await Promise.resolve();

  console.log("B");
}

console.log("C");

execute();

Promise.resolve().then(() => {
  console.log("D");
});

console.log("E");
```

<details>
<summary>View answer</summary>

```text
C
A
E
B
D
```

The async function starts synchronously.

Its continuation is scheduled before
the explicitly registered Promise
reaction in this example.

</details>

### Exercise 5 — Combined Execution Challenge

```javascript
console.log("1");

setTimeout(() => {
  console.log("2");

  queueMicrotask(() => {
    console.log("3");
  });
}, 0);

Promise.resolve().then(() => {
  console.log("4");

  queueMicrotask(() => {
    console.log("5");
  });
});

async function execute() {
  console.log("6");

  await Promise.resolve();

  console.log("7");
}

execute();

console.log("8");
```

<details>
<summary>View answer</summary>

```text
1
6
8
4
7
5
2
3
```

Synchronous execution produces:

```text
1
6
8
```

The initial microtask queue contains
the Promise reaction followed by the
async function continuation.

The Promise reaction schedules another
microtask behind the continuation.

Microtask processing therefore produces:

```text
4
7
5
```

The timer callback then produces 2
and schedules another microtask,
which produces 3.

</details>

### Exercise 6 — Implement a Debounce Utility

Requirements:

- Accept a callback.
- Accept a delay.
- Preserve callback arguments.
- Cancel previously scheduled timers.
- Support explicit cancellation.
- Preserve independent timer ownership
  across separate factory invocations.
- Test using fake timers.

### Exercise 7 — Diagnose Main-Thread Blocking

Create an educational browser example
that performs a bounded expensive
synchronous calculation.

Investigate:

- Whether timer callbacks are delayed.
- Whether user interactions are delayed.
- Whether rendering is delayed.
- Whether declaring the function async
  changes the result.
- Whether chunking improves responsiveness.
- Whether a Web Worker is appropriate.

Use browser performance tools to
compare the implementations.

### Exercise 8 — Test Asynchronous Ordering

Implement automated tests that verify:

- Promise executors execute synchronously.
- Promise reactions execute asynchronously.
- Async functions suspend at await.
- Cancelled timers do not execute.
- Nested microtasks preserve scheduling order.
- Obsolete requests cannot overwrite
  newer results.

### Exercise 9 — Compare Browser and Node.js Scheduling

Investigate:

- setTimeout.
- Promise.then.
- queueMicrotask.
- process.nextTick.
- setImmediate.

Explain which mechanisms are portable
and which are runtime-specific.

Do not assume that every observed
execution order is guaranteed across
all execution contexts.

### Exercise 10 — Professional Engineering Scenario

A dashboard retrieves a large dataset
and calculates several statistics.

Users report that the interface
becomes unresponsive after the
response arrives.

Investigate:

- Whether the network request is
  responsible for the blocking.
- Whether JSON processing contributes.
- Whether synchronous aggregation
  occupies the main thread.
- Whether rendering contributes.
- Whether database aggregation is
  possible.
- Whether a worker would be useful.
- How to measure improvements.
- How to prevent regressions.

These exercises are available for
future independent revision.

They are not prerequisites for
continuing through the handbook.

---

## 21. Key Takeaways

1. The Event Loop is a host runtime
   scheduling mechanism.

2. The JavaScript engine and host
   environment have different responsibilities.

3. The call stack tracks active execution.

4. Ordinary synchronous JavaScript
   follows run-to-completion semantics.

5. Host APIs coordinate operations such
   as timers and network requests.

6. Tasks and microtasks have different
   scheduling semantics.

7. Promise reaction handlers execute
   asynchronously.

8. Promise executors execute synchronously.

9. Async functions begin executing
   synchronously.

10. Await suspends a function continuation,
    not the entire JavaScript thread.

11. Microtask checkpoints generally
    process queued microtasks until empty.

12. Microtasks can schedule additional
    microtasks.

13. Excessive microtask processing can
    delay other tasks and rendering.

14. A zero-delay timer is not immediate.

15. Timer execution times are not exact.

16. requestAnimationFrame is associated
    with browser rendering updates.

17. Async/await does not automatically
    create another thread.

18. Long synchronous operations can
    block browser or server execution.

19. Concurrent asynchronous operations
    can complete in different orders.

20. The Event Loop does not automatically
    prevent race conditions.

21. Timer cancellation and request
    cancellation are separate mechanisms.

22. Closures determine captured bindings;
    scheduling determines execution timing.

23. React has its own update, rendering,
    and commit mechanisms.

24. TanStack Query has its own caching,
    notification, and fetching policies.

25. Browser and Node.js scheduling
    details are not identical.

26. Workers can isolate suitable
    CPU-intensive work.

27. Fake timers help test scheduling
    without real waiting periods.

28. Controlled Promises help test
    asynchronous completion ordering.

29. Performance optimization should
    be based on measured behavior.

30. Event Loop knowledge is essential
    for debugging modern asynchronous
    applications.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Promises](promises.md)
- [Async/Await](async-await.md)
- [Asynchronous Concurrency](asynchronous-concurrency.md)
- [Debouncing](debouncing.md)
- [Array Transfornmation](array-transformations.md)
- [Error Handling](error-handling.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Utility Types](../typescript/utility-types.md)
- [Type Narrowing](../typescript/type-narrowing.md)

### React

- [Stale Closures](../react/stale-closures.md)
- [Effect Cleanup](../react/effect-cleanup.md)
- [Controlled Components](../react/controlled-components.md)
- [Derived State](../react/derived-state.md)
- [Custom Hooks](../react/custom-hooks.md)
- `../react/memoization.md`

### Next.js

- `../nextjs/server-client-boundaries.md`
- `../nextjs/server-only-modules.md`
- `../nextjs/route-handlers.md`
- `../nextjs/url-driven-state.md`

### TanStack Query

- `../tanstack-query/query-keys.md`
- `../tanstack-query/caching-and-freshness.md`
- `../tanstack-query/prefetching.md`
- `../tanstack-query/request-cancellation.md`
- `../tanstack-query/retry-strategies.md`
- `../tanstack-query/infinite-queries.md`
- `../tanstack-query/independent-queries.md`

### API Engineering

- `../api-engineering/request-timeouts.md`
- `../api-engineering/rate-limiting.md`
- `../api-engineering/http-semantics.md`

### Architecture

- `../architecture/separation-of-concerns.md`
- `../architecture/fault-isolation.md`

### Automated Testing

- `../testing/asynchronous-testing.md`
- `../testing/mocking.md`
- `../testing/test-isolation.md`
- `../testing/regression-testing.md`

### Debugging

- `../debugging/asynchronous-debugging.md`
- `../debugging/browser-devtools.md`
- `../debugging/ide-breakpoints.md`
- `../debugging/network-inspection.md`
- `../debugging/react-query-debugging.md`

Planned article paths will become
clickable links as the corresponding
articles are completed.

---

## 23. Official Documentation

### JavaScript and Browser Runtime

- [MDN — JavaScript Execution Model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
- [MDN — Microtask Guide](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide)
- [MDN — In-Depth Microtask Guide](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide/In_depth)
- [MDN — queueMicrotask](https://developer.mozilla.org/en-US/docs/Web/API/Window/queueMicrotask)
- [MDN — setTimeout](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)
- [MDN — setInterval](https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval)
- [MDN — requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [MDN — Async Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN — Await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)

### Specifications

- [HTML Standard — Event Loops](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops)
- [HTML Standard — Timers](https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers)
- [ECMAScript Language Specification](https://tc39.es/ecma262/)

### Performance and Workers

- [MDN — Performance.now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now)
- [MDN — PerformanceObserver](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceObserver)
- [MDN — PerformanceLongTaskTiming](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming)
- [MDN — Scheduler.yield](https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield)
- [MDN — Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers)
- [Chrome DevTools — Performance](https://developer.chrome.com/docs/devtools/performance/)
- [web.dev — Optimize Long Tasks](https://web.dev/articles/optimize-long-tasks)

### Node.js

- [Node.js — Event Loop, Timers, and nextTick](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Node.js — Understanding process.nextTick](https://nodejs.org/en/learn/asynchronous-work/understanding-processnexttick)
- [Node.js — Understanding setImmediate](https://nodejs.org/en/learn/asynchronous-work/understanding-setimmediate)
- [Node.js — Performance Hooks](https://nodejs.org/api/perf_hooks.html)
- [Node.js — Worker Threads](https://nodejs.org/api/worker_threads.html)

### React

- [React — State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React — Queueing State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [React — Render and Commit](https://react.dev/learn/render-and-commit)
- [React — useEffect](https://react.dev/reference/react/useEffect)
- [React — StrictMode](https://react.dev/reference/react/StrictMode)

### TanStack Query

- [Query Functions](https://tanstack.com/query/latest/docs/framework/react/guides/query-functions)
- [Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [Important Defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)
- [Notify Manager](https://tanstack.com/query/latest/docs/reference/notifyManager)

### Vitest

- [Vitest — Mocking Timers](https://vitest.dev/guide/mocking/timers)
- [Vitest — vi API](https://vitest.dev/api/vi)
- [Vitest — Expect API](https://vitest.dev/api/expect)

---

## Article Review Checklist

- [x] Definition documented.
- [x] JavaScript engine and runtime distinguished.
- [x] Execution contexts explained.
- [x] Call stack explained.
- [x] Run-to-completion explained.
- [x] Tasks and microtasks documented.
- [x] Microtask checkpoints explained.
- [x] Promise executor behavior explained.
- [x] Async function continuation documented.
- [x] Timer scheduling explained.
- [x] Browser rendering explained.
- [x] Microtask starvation documented.
- [x] Main-thread blocking explained.
- [x] Browser and Node.js differences documented.
- [x] React scheduling distinguished.
- [x] TanStack Query behavior distinguished.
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
