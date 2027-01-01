
# React Effect Cleanup

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Description |
|---|---|
| Category | React |
| Topic | Effect Cleanup |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | Closures, Scope, Event Loop, Promises, Async Await, Asynchronous Concurrency, Controlled Components, Derived State |
| Applicable Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query |

---

# Part A — Understanding Effects

## 1. What Is an Effect?

An effect is a mechanism that allows
a React component to synchronize
with an external system.

React provides the useEffect hook
for this purpose.

```tsx
import { useEffect } from "react";

useEffect(() => {
  // Synchronization logic
}, []);
```

Examples of external systems include:

- Browser event listeners
- Timers
- Network requests
- WebSocket connections
- Browser storage
- External subscriptions
- Third-party libraries
- Imperative DOM APIs

Effects allow a component to establish
and maintain synchronization with
these systems.

---

## 2. Rendering vs Effects

Rendering determines what the UI
should look like.

Effects synchronize the committed
component with external systems.

Consider:

```tsx
function Profile({
  username,
}: {
  username: string;
}) {
  const displayName =
    username.toUpperCase();

  useEffect(() => {
    document.title = displayName;
  }, [displayName]);

  return <h1>{displayName}</h1>;
}
```

Calculating displayName belongs
to rendering.

Updating document.title is an
external side effect.

This reinforces our Derived State
article.

### Engineering Principle

Rendering should remain pure.

External synchronization should
occur in the appropriate effect,
event handler, or framework mechanism.

---

## 3. What Is Effect Cleanup?

Effect cleanup is the process of
undoing, stopping, disconnecting,
or invalidating work established
by an effect.

An effect can return a function:

```tsx
useEffect(() => {
  // Setup

  return () => {
    // Cleanup
  };
}, []);
```

The returned function is called
the cleanup function.

The effect callback establishes
synchronization.

The cleanup function stops that
particular synchronization.

---

## 4. Setup and Cleanup Symmetry

Consider:

```tsx
useEffect(() => {
  const connection = createConnection();

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, []);
```

The setup establishes a connection.

The cleanup disconnects the
connection established by that setup.

| Setup | Cleanup |
|---|---|
| addEventListener | removeEventListener |
| setTimeout | clearTimeout |
| setInterval | clearInterval |
| WebSocket connection | Close connection |
| Subscribe | Unsubscribe |
| Observe | Disconnect observer |
| Start cancellable request | Abort request |
| Start asynchronous operation | Invalidate obsolete result |

### Engineering Principle

> An effect should take responsibility
> for the resources it establishes.

---

## 5. Does Every Effect Require Cleanup?

No.

Consider:

```tsx
useEffect(() => {
  document.title = username;
}, [username]);
```

This effect does not necessarily
establish an ongoing resource.

It may not require cleanup.

Compare:

```tsx
useEffect(() => {
  const intervalId = setInterval(() => {
    console.log("Running");
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, []);
```

The interval continues executing
until it is cleared.

Cleanup is necessary because
the effect establishes ongoing work.

Whether cleanup is required depends
on the synchronization contract.

Do not add empty cleanup functions
merely because useEffect supports them.

---

# Part B — The Effect Lifecycle

## 6. When Does an Effect Execute?

An effect's setup executes after
React commits the relevant render.

Consider:

```tsx
useEffect(() => {
  console.log("Effect setup");
}, []);
```

The effect executes after the
component is committed on the client.

Effects do not execute during
server rendering.

React generally allows the browser
to paint before passive effects
when they are not caused by an
interaction.

However, exact paint timing can
vary with scheduling and interactions.

Do not assume useEffect always
executes after the browser paints.

---

## 7. When Does Cleanup Execute?

Cleanup executes:

1. Before the effect is set up again
   because its dependencies changed.
2. When the component is unmounted.
3. During additional development
   lifecycle checks when applicable.

Consider:

```tsx
useEffect(() => {
  console.log("Setup:", username);

  return () => {
    console.log("Cleanup:", username);
  };
}, [username]);
```

If username changes from octocat
to react, the conceptual sequence is:

```text
Setup: octocat

Username changes

Cleanup: octocat
Setup: react
```

The previous synchronization is
stopped before the next synchronization
is established.

---

## 8. Effect Lifecycle vs Component Lifecycle

It is common to describe effects
using component lifecycle terminology:

- Mount
- Update
- Unmount

However, an individual effect has
its own synchronization lifecycle.

```tsx
useEffect(() => {
  const connection =
    createConnection(roomId);

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, [roomId]);
```

The component may remain mounted
while roomId changes several times.

Each roomId change can cause the
effect to stop synchronizing with
one room and start synchronizing
with another.

### Engineering Principle

Think of each effect as an independent
synchronization process rather than
only as a component lifecycle callback.

---

## 9. Effects Without a Dependency Array

```tsx
useEffect(() => {
  console.log("Setup");

  return () => {
    console.log("Cleanup");
  };
});
```

Without a dependency array,
the effect runs after every
committed render of the component.

Before a subsequent setup,
React executes the previous cleanup.

This may be appropriate in some
situations but can introduce
unnecessary synchronization.

---

## 10. Effects With an Empty Dependency Array

```tsx
useEffect(() => {
  console.log("Setup");

  return () => {
    console.log("Cleanup");
  };
}, []);
```

An empty dependency array indicates
that the effect does not depend on
changing reactive values.

In a normal production mount,
setup executes after the initial
commit and cleanup executes when
the component is unmounted.

However:

- The component can be remounted.
- Development Strict Mode can perform
  additional setup and cleanup checks.
- Framework development behavior
  can also cause remounting.

An empty dependency array does not
mean an effect is guaranteed to
execute only once for the entire
application lifetime.

---

## 11. Effects With Dependencies

```tsx
useEffect(() => {
  const connection =
    createConnection(username);

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, [username]);
```

React compares dependency values
between renders using Object.is.

If username changes:

1. React commits the relevant render.
2. React runs the previous cleanup.
3. React runs the new setup.

If username remains unchanged,
an unrelated render does not
normally restart this effect.

---

## 12. Dependency Comparison

Primitive example:

```typescript
Object.is("octocat", "octocat");
// true

Object.is("octocat", "react");
// false
```

Object example:

```typescript
Object.is(
  { username: "octocat" },
  { username: "octocat" }
);
// false
```

Objects with equivalent contents
can have different identities.

This explains why newly created
objects and functions can cause
effects to restart unnecessarily.

---

## 13. Unstable Object Dependencies

Consider:

```tsx
const options = {
  username,
  page,
};

useEffect(() => {
  const connection =
    createConnection(options);

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, [options]);
```

options is recreated during
every render.

Its reference changes even when
username and page remain unchanged.

A simpler implementation is:

```tsx
useEffect(() => {
  const options = {
    username,
    page,
  };

  const connection =
    createConnection(options);

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, [username, page]);
```

The dependency array now describes
the actual reactive inputs.

This reinforces our JavaScript
object identity and referential
equality concepts.

---

## 14. Missing Dependencies

Incorrect:

```tsx
useEffect(() => {
  const connection =
    createConnection(username);

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, []);
```

If username is a changing prop
or state variable, the effect
uses it without declaring it
as a dependency.

The component may remain connected
to an obsolete username.

Correct:

```tsx
useEffect(() => {
  const connection =
    createConnection(username);

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, [username]);
```

Dependencies should describe the
reactive values used by the effect.

Do not omit dependencies simply
to prevent an effect from restarting.

---

# Part C — Closures and Cleanup Functions

## 15. Reviewing JavaScript Closures

A closure allows a function to
retain access to variables in
its surrounding lexical environment.

Consider:

```typescript
function createCounter() {
  let count = 0;

  return function increment() {
    count++;

    return count;
  };
}

const counterA = createCounter();
const counterB = createCounter();

counterA(); // 1
counterA(); // 2

counterB(); // 1
```

Each createCounter invocation
creates an independent execution
environment.

counterA and counterB do not
share the same count binding.

---

## 16. Effect Cleanup Is a Closure

Consider:

```tsx
useEffect(() => {
  const currentUsername = username;

  return () => {
    console.log(
      "Cleaning up:",
      currentUsername
    );
  };
}, [username]);
```

The cleanup function retains
access to currentUsername from
its particular effect execution.

If username changes, React does
not rewrite the previous closure.

The previous cleanup still
references its original environment.

---

## 17. Independent Effect Executions

Consider:

```tsx
useEffect(() => {
  let ignore = false;

  console.log("Setup:", username);

  return () => {
    ignore = true;

    console.log(
      "Cleanup:",
      username,
      ignore
    );
  };
}, [username]);
```

Suppose the first execution uses:

```text
username = octocat
ignore = false
```

A later execution uses:

```text
username = react
ignore = false
```

These are independent lexical
environments.

The first cleanup modifies the
ignore binding belonging to
the first execution.

It does not modify the ignore
binding belonging to the second
execution.

---

## 18. Demonstrating Independent Closures

The same principle can be
demonstrated without React.

```typescript
function createRequest(name: string) {
  let ignore = false;

  return {
    cleanup() {
      ignore = true;
    },

    finish() {
      if (ignore) {
        return `${name}: ignored`;
      }

      return `${name}: accepted`;
    },
  };
}

const requestA = createRequest("A");
const requestB = createRequest("B");

requestA.cleanup();

console.log(requestA.finish());
// A: ignored

console.log(requestB.finish());
// B: accepted
```

Both objects contain functions
that close over an ignore binding.

However, those bindings belong
to different function invocations.

### Interview Principle

Variables with identical names
do not necessarily represent
the same variable binding.

Their lexical environments
determine their identity.

---

## 19. Closures Capture Bindings

A closure retains access to
variable bindings, not necessarily
immutable copies of their values.

Consider:

```typescript
function createExample() {
  let value = 0;

  const read = () => value;

  value = 10;

  return read;
}

const read = createExample();

console.log(read());
// 10
```

The closure observes the updated
value of its captured binding.

This explains why an asynchronous
callback can observe ignore becoming
true after cleanup executes.

---

## 20. React State Snapshots and Closures

Consider:

```tsx
useEffect(() => {
  console.log("Setup:", username);

  return () => {
    console.log("Cleanup:", username);
  };
}, [username]);
```

Each render provides a particular
snapshot of props and state.

The effect callback is associated
with that render.

Its cleanup retains access to
the corresponding lexical environment.

The previous cleanup does not
automatically receive the newest
username.

This behavior is intentional.

It allows cleanup to identify
and stop the resources created
by its corresponding setup.

---

## 21. Resource Ownership Through Closures

Consider:

```tsx
useEffect(() => {
  const controller =
    new AbortController();

  startRequest(controller.signal);

  return () => {
    controller.abort();
  };
}, [username]);
```

Each execution creates its own
AbortController instance.

The cleanup closes over that
particular controller.

Consequently, the previous cleanup
aborts the previous request rather
than the new request.

Closures provide a natural mechanism
for effect-specific resource ownership.

---

# Part D — Event Listeners and Subscriptions

## 22. Cleaning Up Event Listeners

Consider:

```tsx
useEffect(() => {
  function handleResize() {
    console.log(window.innerWidth);
  }

  window.addEventListener(
    "resize",
    handleResize
  );

  return () => {
    window.removeEventListener(
      "resize",
      handleResize
    );
  };
}, []);
```

Setup registers the listener.

Cleanup removes the same listener.

Without cleanup, repeated setup
can leave obsolete listeners
registered.

---

## 23. Function Identity Matters

Incorrect:

```tsx
useEffect(() => {
  window.addEventListener(
    "resize",
    () => console.log("Resized")
  );

  return () => {
    window.removeEventListener(
      "resize",
      () => console.log("Resized")
    );
  };
}, []);
```

The two arrow functions are
different function objects.

removeEventListener cannot remove
the original listener using a
different callback reference.

Correct:

```tsx
useEffect(() => {
  const handleResize = () => {
    console.log("Resized");
  };

  window.addEventListener(
    "resize",
    handleResize
  );

  return () => {
    window.removeEventListener(
      "resize",
      handleResize
    );
  };
}, []);
```

The cleanup retains the original
callback reference through a closure.

---

## 24. Event Listener Options

When removing an event listener,
the event type, callback reference,
and capture setting must match
the original registration.

```tsx
useEffect(() => {
  function handleClick(event: MouseEvent) {
    console.log(event.target);
  }

  document.addEventListener(
    "click",
    handleClick,
    { capture: true }
  );

  return () => {
    document.removeEventListener(
      "click",
      handleClick,
      { capture: true }
    );
  };
}, []);
```

The options object itself does
not need to have the same identity.

The capture setting must match.

---

## 25. Event Listeners With AbortSignal

Modern browser event listeners
can also use an AbortSignal.

```tsx
useEffect(() => {
  const controller =
    new AbortController();

  function handleResize() {
    console.log(window.innerWidth);
  }

  window.addEventListener(
    "resize",
    handleResize,
    {
      signal: controller.signal,
    }
  );

  return () => {
    controller.abort();
  };
}, []);
```

Aborting the signal removes
listeners registered with that
signal.

This can simplify cleanup when
an effect owns multiple listeners.

---

## 26. External Subscriptions

Consider an illustrative
subscription API:

```tsx
useEffect(() => {
  const unsubscribe =
    notificationService.subscribe(
      notification => {
        setNotification(notification);
      }
    );

  return () => {
    unsubscribe();
  };
}, []);
```

The subscription API returns
a function responsible for
removing the subscription.

React executes that function
when the synchronization ends.

The exact subscription contract
depends on the external library.

---

## 27. WebSocket Connections

```tsx
useEffect(() => {
  const socket = new WebSocket(url);

  function handleMessage(
    event: MessageEvent
  ) {
    console.log(event.data);
  }

  socket.addEventListener(
    "message",
    handleMessage
  );

  return () => {
    socket.removeEventListener(
      "message",
      handleMessage
    );

    socket.close();
  };
}, [url]);
```

The effect owns the socket
created during setup.

When url changes, the previous
socket is closed before the
new effect establishes another.

Production implementations should
also consider:

- Connection errors
- Reconnection strategies
- Runtime message validation
- Authentication
- Connection status
- Backoff policies

Cleanup is one part of the
complete connection lifecycle.

---

## 28. IntersectionObserver Cleanup

IntersectionObserver is useful
for infinite scrolling.

```tsx
useEffect(() => {
  const element = sentinelRef.current;

  if (!element) {
    return;
  }

  const observer =
    new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      }
    );

  observer.observe(element);

  return () => {
    observer.disconnect();
  };
}, [loadMore]);
```

The cleanup disconnects the
observer created by that setup.

This example assumes the observed
element remains associated with
the effect while it is active.

If the target DOM element can
change independently, use an
appropriate callback-ref or
reactive target strategy.

This pattern is relevant to
SignalBoard's Technology page.

---

## 29. External Stores

When subscribing to an external
store that exposes a snapshot
and subscription API, React
provides useSyncExternalStore.

```tsx
const value = useSyncExternalStore(
  store.subscribe,
  store.getSnapshot,
  store.getServerSnapshot
);
```

React manages the subscription
lifecycle using the supplied
subscription function.

The subscription function must
return an unsubscribe function.

The snapshot API must follow
React's consistency requirements.

Prefer an appropriate dedicated
hook when it already handles
the required synchronization.

---

# Part E — Timers and Debouncing

## 30. Cleaning Up setTimeout

```tsx
useEffect(() => {
  const timeoutId = setTimeout(() => {
    console.log("Timeout completed");
  }, 1000);

  return () => {
    clearTimeout(timeoutId);
  };
}, []);
```

If cleanup occurs before the
timeout callback executes,
the scheduled callback can
be cancelled.

Clearing a timeout does not
undo a callback that has
already executed.

---

## 31. Cleaning Up setInterval

```tsx
useEffect(() => {
  const intervalId = setInterval(() => {
    console.log("Interval tick");
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, []);
```

Without cleanup, the interval
can continue executing after
the component no longer needs it.

This can cause:

- Unnecessary CPU usage
- Unexpected callbacks
- Obsolete state updates
- Retained references
- Duplicate intervals

---

## 32. Functional State Updates With Timers

Consider:

```tsx
const [count, setCount] = useState(0);

useEffect(() => {
  const intervalId = setInterval(() => {
    setCount(count + 1);
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, []);
```

The interval callback captures
count from the initial render.

It may repeatedly request
the same state value.

A better implementation is:

```tsx
useEffect(() => {
  const intervalId = setInterval(() => {
    setCount(previous => previous + 1);
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, []);
```

The functional updater receives
the pending previous state
from React.

The effect no longer needs
to read count directly.

This avoids an unnecessary
dependency on count.

We will examine this problem
more deeply in Stale Closures.

---

## 33. Debouncing With Effect Cleanup

```tsx
const [query, setQuery] = useState("");

const [debouncedQuery, setDebouncedQuery] =
  useState("");

useEffect(() => {
  const timeoutId = setTimeout(() => {
    setDebouncedQuery(query);
  }, 400);

  return () => {
    clearTimeout(timeoutId);
  };
}, [query]);
```

Whenever query changes:

1. The previous timeout is cleared.
2. A new timeout is established.
3. The new callback waits for the
   specified delay.
4. If it executes, the debounced
   value is updated.

The debounce behavior depends
on effect cleanup.

---

## 34. Understanding the Debounce Timeline

Suppose the user types:

```text
0ms:    r
100ms:  re
200ms:  rea
300ms:  reac
400ms:  react
```

With a 400ms debounce:

```text
r      -> timeout cancelled
re     -> timeout cancelled
rea    -> timeout cancelled
reac   -> timeout cancelled
react  -> timeout completes
```

The final callback becomes
eligible to execute at approximately
800ms.

Actual execution may occur later
because timers depend on the
JavaScript event loop.

---

## 35. TypeScript Timer Types

When a timer identifier must
be explicitly typed:

```typescript
let timeoutId:
  ReturnType<typeof setTimeout>;
```

This derives the return type
from the available timer API.

Browser timer identifiers are
typically numbers.

Node.js timer APIs can return
timer objects.

ReturnType avoids unnecessarily
hardcoding one environment's type.

This reinforces our Utility Types
article.

---

# Part F — Asynchronous Effects and Race Conditions

## 36. What Is a Race Condition?

A race condition occurs when
the correctness of an operation
depends on the relative timing
or ordering of concurrent work.

Consider two requests:

```text
Request A: octocat
Request B: react
```

Request A starts first.

Request B starts later.

However, request B finishes first.

If request A subsequently finishes
and overwrites the displayed data,
the UI may display an obsolete
result.

The application must ensure that
the appropriate result wins.

---

## 37. An Unsafe Fetch Effect

```tsx
useEffect(() => {
  fetch(`/api/developers/${username}`)
    .then(response => {
      if (!response.ok) {
        throw new Error("Request failed");
      }

      return response.json();
    })
    .then(data => {
      setDeveloper(data);
    })
    .catch(error => {
      setError(error);
    });
}, [username]);
```

If username changes while a
request is pending, multiple
requests may remain active.

An older request can finish
after a newer request.

The older response can overwrite
the newer response.

The implementation also lacks
runtime response validation.

---

## 38. Preventing Obsolete Updates With an Ignore Flag

```tsx
useEffect(() => {
  let ignore = false;

  async function loadDeveloper() {
    try {
      const response = await fetch(
        `/api/developers/${
          encodeURIComponent(username)
        }`
      );

      if (!response.ok) {
        throw new Error(
          `Request failed: ${response.status}`
        );
      }

      const raw: unknown =
        await response.json();

      const developer =
        DeveloperSchema.parse(raw);

      if (!ignore) {
        setDeveloper(developer);
      }
    } catch (error: unknown) {
      if (!ignore) {
        setError(getErrorMessage(error));
      }
    }
  }

  void loadDeveloper();

  return () => {
    ignore = true;
  };
}, [username]);
```

The cleanup marks the current
effect execution as obsolete.

When its asynchronous operation
finishes, it checks ignore
before updating state.

DeveloperSchema and getErrorMessage
are assumed to be defined elsewhere.

---

## 39. Why the Ignore Flag Works

Each effect execution creates
a new lexical environment.

```text
Effect A environment

username = octocat
ignore = false
```

After cleanup:

```text
Effect A environment

username = octocat
ignore = true
```

The next effect creates:

```text
Effect B environment

username = react
ignore = false
```

The asynchronous continuation
of effect A still has access
to effect A's ignore binding.

The asynchronous continuation
of effect B has access to
effect B's ignore binding.

The two bindings are independent.

---

## 40. Does the Ignore Flag Cancel the Request?

No.

The ignore flag prevents obsolete
results from updating application
state.

The network request may continue.

The response may still be received
and processed.

| Responsibility | Ignore Flag |
|---|---|
| Prevent obsolete state updates | Yes, when checked |
| Cancel network activity | No |
| Stop server processing | No |
| Automatically stop promises | No |
| Support non-cancellable work | Yes |

Ignoring an obsolete result and
cancelling an operation are
different responsibilities.

---

## 41. Why the Effect Callback Should Not Be Async

Incorrect:

```tsx
useEffect(async () => {
  const response = await fetch("/api/data");

  return () => {
    console.log("Cleanup");
  };
}, []);
```

An async function always returns
a Promise.

React expects the effect callback
to return either:

- Nothing
- A cleanup function

It does not expect a Promise
containing a cleanup function.

Correct:

```tsx
useEffect(() => {
  async function loadData() {
    try {
      const response =
        await fetch("/api/data");

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const data = await response.json();

      console.log(data);
    } catch (error) {
      console.error(error);
    }
  }

  void loadData();

  return () => {
    // Cancel or invalidate work as appropriate.
  };
}, []);
```

The outer effect callback remains
synchronous.

The asynchronous work is performed
by an inner function.

---

## 42. Cleanup Does Not Await Asynchronous Work

React does not wait for an
asynchronous cleanup operation
to finish before starting the
next effect setup.

Consider:

```tsx
return async () => {
  await disconnectFromService();
};
```

This should not be treated as
an awaited lifecycle barrier.

When an external resource requires
ordered asynchronous shutdown and
startup, use an explicit lifecycle
manager or coordination mechanism.

The effect cleanup can initiate
shutdown, but React does not
provide asynchronous sequencing
through its return value.

---

# Part G — AbortController

## 43. What Is AbortController?

AbortController is a web API
that allows compatible asynchronous
operations to receive cancellation
signals.

```typescript
const controller =
  new AbortController();
```

Its signal is accessed through:

```typescript
controller.signal;
```

Cancellation is requested through:

```typescript
controller.abort();
```

AbortController and AbortSignal
are separate objects with
different responsibilities.

---

## 44. AbortController vs AbortSignal

| API | Responsibility |
|---|---|
| AbortController | Requests cancellation |
| AbortSignal | Communicates cancellation |
| controller.abort() | Triggers cancellation |
| signal.aborted | Reports whether cancellation occurred |
| signal.reason | Provides the cancellation reason |
| signal.throwIfAborted() | Throws when the signal is aborted |

The controller owns the ability
to request cancellation.

The signal can be passed to
operations that should observe it.

---

## 45. Cancelling a Fetch Request

```typescript
const controller =
  new AbortController();

const request = fetch("/api/developers", {
  signal: controller.signal,
});

controller.abort();
```

fetch supports AbortSignal.

When an active fetch is aborted,
the pending operation rejects.

Aborting can also interrupt
response body consumption.

Cancellation does not guarantee
that work already performed
by the remote server is undone.

---

## 46. AbortController With useEffect

```tsx
useEffect(() => {
  const controller =
    new AbortController();

  async function loadDeveloper() {
    try {
      const response = await fetch(
        `/api/developers/${
          encodeURIComponent(username)
        }`,
        {
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error(
          `Request failed: ${response.status}`
        );
      }

      const raw: unknown =
        await response.json();

      const developer =
        DeveloperSchema.parse(raw);

      if (!controller.signal.aborted) {
        setDeveloper(developer);
      }
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return;
      }

      setError(getErrorMessage(error));
    }
  }

  void loadDeveloper();

  return () => {
    controller.abort();
  };
}, [username]);
```

Each execution creates its own
controller.

Cleanup aborts the operation
associated with that execution.

The aborted check also prevents
subsequent obsolete state updates.

---

## 47. Handling Cancellation Separately From Errors

Cancellation is often an expected
application lifecycle event.

For example, a user changing
their search query may make
the previous request obsolete.

```typescript
catch (error: unknown) {
  if (signal.aborted) {
    return;
  }

  setError(getErrorMessage(error));
}
```

The cancellation does not
necessarily need to be presented
as an application failure.

When diagnosing errors, consider
whether the operation failed
independently or was deliberately
cancelled.

Checking signal.aborted here
implements a policy of ignoring
errors from obsolete work.

It does not prove that every
caught error was caused by
the cancellation itself.

---

## 48. Identifying AbortError

A default fetch cancellation
commonly rejects with a DOMException
named AbortError.

```typescript
function isAbortError(
  error: unknown
): boolean {
  return (
    error instanceof DOMException &&
    error.name === "AbortError"
  );
}
```

Usage:

```typescript
catch (error: unknown) {
  if (isAbortError(error)) {
    return;
  }

  throw error;
}
```

Custom abort reasons and different
APIs can produce other error values.

Do not assume every cancellation
must have the same error shape.

This reinforces:

- Unknown types
- Type narrowing
- Runtime type checking
- Error handling

---

## 49. AbortController Is Single-Use

Consider:

```typescript
const controller =
  new AbortController();

controller.abort();

console.log(
  controller.signal.aborted
);
// true
```

The signal remains aborted.

It cannot be reset.

An operation started with an
already aborted signal may
reject immediately.

Create a new controller for
each independent cancellation
lifecycle.

---

## 50. Sharing an AbortSignal

Multiple related operations can
share a cancellation signal.

```typescript
const controller =
  new AbortController();

const profileRequest = fetch(
  "/api/profile",
  { signal: controller.signal }
);

const repositoriesRequest = fetch(
  "/api/repositories",
  { signal: controller.signal }
);

const results = await Promise.all([
  profileRequest,
  repositoriesRequest,
]);
```

Calling controller.abort() can
request cancellation of both
pending operations.

This is appropriate when the
operations belong to the same
logical lifecycle.

Do not share a controller across
unrelated operations that require
independent cancellation.

---

## 51. Promise.all Does Not Cancel Other Promises

Consider:

```typescript
await Promise.all([
  fetchProfile(),
  fetchRepositories(),
]);
```

If one promise rejects,
Promise.all rejects.

However, the other operations
do not automatically stop.

Promise.all coordinates promise
settlement.

It does not provide cancellation.

A shared AbortSignal can be
used when the underlying
operations support cancellation.

This reinforces our Asynchronous
Concurrency article.

---

## 52. AbortController Does Not Cancel Every Promise

Consider:

```typescript
const result =
  await performCustomOperation();
```

Creating an AbortController
does not automatically make
performCustomOperation cancellable.

The operation must observe
the supplied signal.

```typescript
const result =
  await performCustomOperation(
    controller.signal
  );
```

Even then, the implementation
must cooperate with cancellation.

Cancellation is a contract between
the caller and the operation.

---

## 53. Implementing a Cancellable Delay

```typescript
function delay(
  milliseconds: number,
  signal?: AbortSignal
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    function handleAbort() {
      clearTimeout(timeoutId);

      signal?.removeEventListener(
        "abort",
        handleAbort
      );

      reject(signal?.reason);
    }

    const timeoutId = setTimeout(() => {
      signal?.removeEventListener(
        "abort",
        handleAbort
      );

      resolve();
    }, milliseconds);

    signal?.addEventListener(
      "abort",
      handleAbort,
      { once: true }
    );
  });
}
```

Usage:

```typescript
const controller =
  new AbortController();

const operation =
  delay(3000, controller.signal);

controller.abort();

try {
  await operation;
} catch (error) {
  console.log("Delay cancelled");
}
```

The operation explicitly observes
the abort signal.

It clears its timer and rejects
when cancellation is requested.

It also removes its event listener
when the delay completes.

---

## 54. AbortSignal.throwIfAborted

```typescript
async function loadData(
  signal: AbortSignal
) {
  signal.throwIfAborted();

  const response = await fetch(
    "/api/data",
    { signal }
  );

  if (!response.ok) {
    throw new Error("Request failed");
  }

  const data = await response.json();

  signal.throwIfAborted();

  return data;
}
```

throwIfAborted is useful at
appropriate cancellation checkpoints.

It throws the signal's reason
if cancellation has already
been requested.

It cannot interrupt arbitrary
synchronous JavaScript that is
currently executing.

---

## 55. Request Timeouts

Modern runtimes may support:

```typescript
const signal =
  AbortSignal.timeout(5000);

const response = await fetch(
  "/api/data",
  { signal }
);
```

The signal automatically aborts
after its timeout.

Multiple cancellation sources
can also be combined:

```typescript
const controller =
  new AbortController();

const signal = AbortSignal.any([
  controller.signal,
  AbortSignal.timeout(5000),
]);
```

The combined signal aborts
when one of its source signals
aborts.

Check browser and runtime
compatibility before relying
on these APIs.

A timeout and a user-initiated
cancellation may require
different application handling.

---

## 56. Ignore Flag vs AbortController

| Characteristic | Ignore Flag | AbortController |
|---|---|---|
| Invalidates obsolete results | Yes | With appropriate checks |
| Requests network cancellation | No | Yes, for compatible APIs |
| Works with arbitrary promises | Can ignore their results | Only cooperative operations |
| Reduces unnecessary network work | No | Potentially |
| Uses effect-specific closures | Yes | Yes |
| Can be reused after cancellation | New flag per lifecycle | New controller required |

These approaches are not
necessarily mutually exclusive.

Cancellation can stop compatible
work.

An ignore flag or signal check
can prevent obsolete continuations
from updating application state.

---

## 57. Should AbortController Always Be Used?

No.

AbortController is appropriate
when:

- An operation supports cancellation.
- Pending work can become obsolete.
- Cancelling work provides a benefit.
- A lifecycle requires explicit
  cancellation.
- A request timeout is needed.

It is not necessary for:

- Ordinary derived calculations
- Synchronous pure functions
- Every event handler
- Operations without cancellation
  support
- Work whose lifecycle is already
  managed appropriately by a library

The appropriate cancellation
strategy depends on the operation
and application requirements.

---

# Part H — JavaScript Asynchronous Execution

## 58. Cleanup and the Event Loop

Consider:

```tsx
useEffect(() => {
  let ignore = false;

  async function run() {
    const result = await loadData();

    if (!ignore) {
      setData(result);
    }
  }

  void run();

  return () => {
    ignore = true;
  };
}, [id]);
```

When loadData returns a pending
promise, the async function
suspends at await.

Other JavaScript work can execute
while the operation is pending.

If cleanup executes before the
async continuation resumes,
ignore becomes true.

The continuation later observes
the updated binding.

This combines:

- Closures
- Promises
- Async await
- Microtasks
- React effect lifecycles

---

## 59. Cancellation Is Not Thread Interruption

JavaScript cancellation APIs
do not generally interrupt
arbitrary synchronous code.

Consider:

```typescript
function expensiveCalculation() {
  let total = 0;

  for (let i = 0; i < 10000000; i++) {
    total += i;
  }

  return total;
}
```

Calling abort from another
callback cannot interrupt this
function while it occupies
the same JavaScript thread.

The other callback must first
get an opportunity to execute.

Long-running CPU-intensive work
may require:

- Chunked processing
- Cooperative cancellation
- Web Workers
- Server-side processing

AbortController is not a
general-purpose thread termination API.

---

## 60. Guarding Every Obsolete State Update

Consider:

```tsx
try {
  const result = await loadData();

  if (!ignore) {
    setData(result);
  }
} catch (error) {
  setError(error);
} finally {
  setLoading(false);
}
```

Only the success update is
protected.

An obsolete request could still
update the error or loading state.

Better:

```tsx
try {
  const result = await loadData();

  if (!ignore) {
    setData(result);
  }
} catch (error) {
  if (!ignore) {
    setError(error);
  }
} finally {
  if (!ignore) {
    setLoading(false);
  }
}
```

Every asynchronous state update
must respect the intended
request lifecycle.

---

## 61. Why a Shared Ref Flag Can Be Incorrect

Consider:

```tsx
const activeRef = useRef(false);

useEffect(() => {
  activeRef.current = true;

  async function load() {
    const result = await loadData(id);

    if (activeRef.current) {
      setData(result);
    }
  }

  void load();

  return () => {
    activeRef.current = false;
  };
}, [id]);
```

The next effect sets the shared
ref back to true.

An older request can then finish
and observe true.

The ref does not distinguish
the old execution from the
new execution.

An effect-local flag is simpler:

```tsx
useEffect(() => {
  let active = true;

  async function load() {
    const result = await loadData(id);

    if (active) {
      setData(result);
    }
  }

  void load();

  return () => {
    active = false;
  };
}, [id]);
```

These examples assume loadData
handles rejection or that error
handling is added separately.

The local binding belongs to
one particular effect execution.

---

## 62. Request Identifiers

Another approach is to assign
each request an identifier.

```tsx
const latestRequestId = useRef(0);

async function handleSearch(
  username: string
) {
  const requestId =
    ++latestRequestId.current;

  try {
    const result =
      await fetchDeveloper(username);

    if (
      requestId === latestRequestId.current
    ) {
      setDeveloper(result);
    }
  } catch (error: unknown) {
    if (
      requestId === latestRequestId.current
    ) {
      setError(getErrorMessage(error));
    }
  }
}
```

Only the latest request can
update the corresponding state.

This can be useful for concurrent
event-driven requests.

However, request identifiers
do not automatically cancel work.

Component unmounting and other
lifecycle requirements may still
need explicit handling.

---

# Part I — React Strict Mode

## 63. Why an Effect May Execute Twice in Development

React Strict Mode performs
additional development checks
to help identify unsafe code.

For effects, an applicable
development check can execute:

```text
Setup
Cleanup
Setup
```

This tests whether setup and
cleanup are correctly paired.

It is not the normal production
initial-mount sequence.

The exact checks depend on
the Strict Mode configuration
and where it is enabled.

---

## 64. Strict Mode and Missing Cleanup

Consider:

```tsx
useEffect(() => {
  const connection =
    createConnection();

  connection.connect();
}, []);
```

An additional setup can create
another connection without
disconnecting the first.

Correct:

```tsx
useEffect(() => {
  const connection =
    createConnection();

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, []);
```

The development check now
exercises:

```text
Connect
Disconnect
Connect
```

Only the appropriate active
connection remains.

---

## 65. Avoiding Strict Mode Workarounds

Incorrect:

```tsx
const hasRun = useRef(false);

useEffect(() => {
  if (hasRun.current) {
    return;
  }

  hasRun.current = true;

  const connection =
    createConnection();

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, []);
```

During an additional development
cleanup, the connection can
be disconnected.

The next setup is then skipped.

The component may remain
without the required connection.

Do not suppress effect execution
merely to hide a lifecycle bug.

Implement correct setup and
cleanup instead.

---

## 66. Repeatable Synchronization

A correctly designed effect
should tolerate appropriate
setup and cleanup repetition.

```text
Setup
Cleanup
Setup
Cleanup
Setup
```

Each setup establishes the
required synchronization.

Each cleanup releases the
resources established by
its corresponding setup.

The user should not experience
incorrect behavior merely because
React exercises the lifecycle.

---

## 67. Duplicate Network Requests in Development

An effect-based fetch can
start more than once during
Strict Mode development checks.

Cleanup may abort or invalidate
the first request.

The next setup starts another.

The first request may already
have reached the server.

For reads, a data-fetching
library may provide caching,
deduplication, and lifecycle
management.

For writes, avoid placing
user-triggered mutations inside
effects unnecessarily.

---

## 68. Event-Driven Mutations vs Effects

Incorrect architectural choice:

```tsx
useEffect(() => {
  if (submitted) {
    void createOrder();
  }
}, [submitted]);
```

If the operation represents
a user action, an event handler
may be the appropriate owner.

```tsx
async function handleSubmit(
  event: React.FormEvent
) {
  event.preventDefault();

  await createOrder();
}
```

This does not automatically
guarantee exactly-once execution.

Production mutation handling
may also require:

- Duplicate submission prevention
- Idempotency keys
- Server-side validation
- Transaction management
- Retry policies

Effect cleanup cannot undo a
completed server mutation.

---

# Part J — Resource Management and Memory Leaks

## 69. What Is a Memory Leak?

A memory leak occurs when
memory remains retained even
though the application no
longer needs the associated
objects or resources.

In JavaScript, reachable objects
are generally not eligible for
garbage collection.

An external subscription or
event listener can retain
references through a closure.

If the subscription is never
removed, those references may
remain reachable unnecessarily.

---

## 70. Cleanup and Garbage Collection

Consider:

```tsx
useEffect(() => {
  const largeCollection =
    createLargeCollection();

  function handleResize() {
    console.log(
      largeCollection.length
    );
  }

  window.addEventListener(
    "resize",
    handleResize
  );

  return () => {
    window.removeEventListener(
      "resize",
      handleResize
    );
  };
}, []);
```

The browser event listener
retains the callback.

The callback retains access
to its lexical environment.

That environment can retain
the collection.

Removing the listener allows
those objects to become eligible
for garbage collection when no
other references remain.

Cleanup does not force immediate
garbage collection.

---

## 71. Not Every Obsolete Update Is a Memory Leak

A finite asynchronous request
that finishes after unmounting
does not automatically represent
a permanent memory leak.

React versions starting with
React 18 removed the older
warning about state updates
on unmounted components.

Nevertheless, obsolete work
can still cause:

- Wasted network activity
- Incorrect request ordering
- Unnecessary processing
- Confusing application behavior

Long-lived subscriptions, timers,
and listeners can create genuine
resource retention problems
when cleanup is missing.

Distinguish correctness issues
from actual memory retention.

---

## 72. Resource Leaks vs Memory Leaks

| Problem | Example |
|---|---|
| Memory leak | Obsolete listener retains a large collection |
| Resource leak | WebSocket remains connected |
| Timer leak | Interval continues executing |
| Race condition | Old request overwrites new data |
| Wasted work | Obsolete request continues downloading |
| Duplicate synchronization | Multiple listeners handle one event |

These problems can overlap,
but they are not identical.

Cleanup should address the
specific lifecycle problem.

---

# Part K — TanStack Query Integration

## 73. Avoid Manually Reimplementing Query Lifecycles

Consider:

```tsx
useEffect(() => {
  // Fetch data
  // Set loading state
  // Set error state
  // Handle cancellation
  // Prevent obsolete updates
}, [username]);
```

Manual fetching requires careful
management of several concerns.

TanStack Query already provides
mechanisms for:

- Query identity
- Server-state caching
- Request lifecycle management
- Retries
- Query cancellation
- Refetching
- Query status
- Observer management

For SignalBoard's existing
server-state architecture,
prefer the query abstraction
when it meets the requirement.

---

## 74. TanStack Query and AbortSignal

TanStack Query supplies an
AbortSignal to query functions.

```tsx
const developerQuery = useQuery({
  queryKey: ["developer", username],

  queryFn: ({ signal }) =>
    fetchDeveloper(username, signal),

  enabled: username.length > 0,
});
```

The query function receives
a signal associated with its
query lifecycle.

The signal must be passed
to compatible operations for
network cancellation to occur.

---

## 75. Implementing a Cancellable Query Function

```typescript
async function fetchDeveloper(
  username: string,
  signal?: AbortSignal
): Promise<Developer> {
  const response = await fetch(
    `/api/developers/${
      encodeURIComponent(username)
    }`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status}`
    );
  }

  const raw: unknown =
    await response.json();

  return DeveloperSchema.parse(raw);
}
```

React Query usage:

```tsx
const query = useQuery({
  queryKey: ["developer", username],

  queryFn: ({ signal }) =>
    fetchDeveloper(username, signal),
});
```

The query function handles:

- Request construction
- HTTP error handling
- Runtime validation
- Cancellation signal forwarding

TanStack Query manages the
associated query lifecycle.

---

## 76. What Happens When a Query Becomes Unused?

By default, a pending query
that becomes unused does not
necessarily have its underlying
promise cancelled.

Its result may still populate
the cache.

When the query function consumes
the provided AbortSignal,
TanStack Query can cancel the
compatible operation when its
cancellation lifecycle requires it.

Cancellation can revert the
query to its previous state.

This distinction is important:

Receiving a signal does not
automatically cancel the
underlying network request.

The query function must use it.

---

## 77. Query Keys and Request Identity

Consider:

```tsx
queryKey: ["developer", username]
```

When username changes from
octocat to react, the query
identity changes.

The old response belongs to:

```typescript
["developer", "octocat"]
```

The new response belongs to:

```typescript
["developer", "react"]
```

These are separate cache entries.

The previous result does not
normally overwrite the new
query's cache entry.

An incomplete query key can
break this identity relationship.

Incorrect:

```tsx
useQuery({
  queryKey: ["developer"],

  queryFn: () =>
    fetchDeveloper(username),
});
```

The key does not describe
the changing request input.

Correct:

```tsx
useQuery({
  queryKey: ["developer", username],

  queryFn: ({ signal }) =>
    fetchDeveloper(username, signal),
});
```

Query identity and cancellation
are related but distinct concerns.

---

## 78. Manual Query Cancellation

TanStack Query supports explicit
query cancellation.

```tsx
const queryClient =
  useQueryClient();

async function handleCancel() {
  await queryClient.cancelQueries({
    queryKey: ["developer", username],
    exact: true,
  });
}
```

This is useful when the
application explicitly needs
to cancel matching queries.

The exact option limits the
operation to the specified
query key.

Be aware that a query may
be shared by multiple observers.

Cancelling a shared query can
affect other consumers.

---

## 79. Developers Page: Repository Pagination

Consider:

```tsx
const repositoriesQuery = useQuery({
  queryKey: [
    "developers",
    username,
    "repositories",
    page,
    limit,
  ],

  queryFn: ({ signal }) =>
    fetchRepositories({
      username,
      page,
      limit,
      signal,
    }),

  enabled: username.length > 0,
});
```

Each page has its own query
identity.

When the user changes pages,
TanStack Query can manage the
corresponding request lifecycle.

The query function forwards
the cancellation signal.

There is no need to introduce
a separate useEffect solely
to duplicate this fetching logic.

---

## 80. Technology Page: Infinite Query Cancellation

```tsx
const storiesQuery = useInfiniteQuery({
  queryKey: ["stories", limit],

  initialPageParam: 0,

  queryFn: ({ pageParam, signal }) =>
    fetchStories({
      offset: pageParam,
      limit,
      signal,
    }),

  getNextPageParam: lastPage =>
    lastPage.hasMore
      ? lastPage.nextOffset
      : undefined,
});
```

This example assumes the page
response exposes nextOffset.

Adapt it to the actual pagination
contract used by the application.

The query function forwards
the provided signal to fetch.

The infinite query continues
to own the loaded pages.

The flattened story collection
can remain derived data:

```tsx
const stories =
  storiesQuery.data?.pages.flatMap(
    page => page.items
  ) ?? [];
```

This reinforces our Derived State
article.

---

## 81. Technology Page: Infinite Scroll Observer

```tsx
const {
  hasNextPage,
  isFetching,
  fetchNextPage,
} = storiesQuery;

useEffect(() => {
  const element = sentinelRef.current;

  if (!element) {
    return;
  }

  const observer =
    new IntersectionObserver(
      entries => {
        const isVisible =
          entries[0]?.isIntersecting;

        if (
          isVisible &&
          hasNextPage &&
          !isFetching
        ) {
          void fetchNextPage({
            cancelRefetch: false,
          });
        }
      }
    );

  observer.observe(element);

  return () => {
    observer.disconnect();
  };
}, [
  hasNextPage,
  isFetching,
  fetchNextPage,
]);
```

There are two separate lifecycle
responsibilities:

1. The effect owns the browser
   IntersectionObserver.
2. TanStack Query owns the
   query and fetch lifecycle.

The observer cleanup does not
need to manually duplicate
TanStack Query's responsibilities.

The fetching guard and
cancelRefetch option help
avoid competing page fetches.

The observed element's lifecycle
must also be accounted for
if the DOM target changes.

---

## 82. Locations Page: Debounced Query

```tsx
const [inputValue, setInputValue] =
  useState("");

const [debouncedValue, setDebouncedValue] =
  useState("");

useEffect(() => {
  const timeoutId = setTimeout(() => {
    setDebouncedValue(
      inputValue.trim()
    );
  }, 400);

  return () => {
    clearTimeout(timeoutId);
  };
}, [inputValue]);
```

Query:

```tsx
const locationsQuery = useQuery({
  queryKey: [
    "locations",
    debouncedValue,
  ],

  queryFn: ({ signal }) =>
    fetchLocations(
      debouncedValue,
      signal
    ),

  enabled:
    debouncedValue.length > 0,
});
```

The effect manages the debounce
timer.

TanStack Query manages remote
data.

The query function forwards
the cancellation signal.

Each responsibility has an
appropriate owner.

---

## 83. Avoid Cancelling Shared Queries Unnecessarily

Consider:

```tsx
useEffect(() => {
  return () => {
    void queryClient.cancelQueries({
      queryKey: ["developer", username],
    });
  };
}, [queryClient, username]);
```

This should not be added
automatically to every component.

The query may be shared by
other mounted consumers.

TanStack Query already manages
query observers and cancellation
behavior.

Manual cancellation should
represent a deliberate application
requirement.

---

# Part L — Next.js Architectural Boundaries

## 84. Effects Execute on the Client

React effects do not execute
during server rendering.

In the Next.js App Router,
components using useEffect
must belong to the client
component module graph.

```tsx
"use client";

import { useEffect } from "react";

export function WindowListener() {
  useEffect(() => {
    function handleResize() {
      console.log(window.innerWidth);
    }

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, []);

  return null;
}
```

The effect executes in the
browser after the relevant
client commit.

---

## 85. Do Not Convert Server Components Unnecessarily

Consider a server-side
repository summary.

```tsx
import "server-only";

export default async function Summary() {
  const repositories =
    await getRepositories();

  const totalStars =
    repositories.reduce(
      (total, repository) =>
        total + repository.stars,
      0
    );

  return <p>{totalStars}</p>;
}
```

This calculation does not
require useEffect.

It can remain a Server Component.

Do not introduce a client
boundary merely because data
must be fetched or transformed.

Choose the architectural layer
according to the responsibility.

---

## 86. Server and Client Composition Rule

A Server Component can render
a Client Component.

A Server Component can also
pass rendered Server Component
content into a Client Component
through children or another
renderable prop.

A Client Component should not
directly import a component
that must remain server-only.

For example:

```tsx
// Server Component

export default function Page() {
  return (
    <InteractivePanel>
      <ServerSummary />
    </InteractivePanel>
  );
}
```

InteractivePanel can own browser
effects and their cleanup.

ServerSummary remains part of
the server-rendered composition.

This preserves the separation
between server-side and
client-side responsibilities.

---

## 87. Client Cancellation vs Server Cancellation

Consider:

```typescript
fetch("/api/developers/octocat", {
  signal,
});
```

Aborting this client request
does not guarantee that all
server-side processing stops.

The server may already have:

- Received the request
- Started a database query
- Contacted an external API
- Completed an operation

End-to-end cancellation requires
support across the relevant
runtime and operation boundaries.

A route handler can forward
a request signal where supported:

```typescript
export async function GET(
  request: Request
) {
  const response = await fetch(
    "https://api.example.com/data",
    {
      signal: request.signal,
    }
  );

  return Response.json(
    await response.json()
  );
}
```

This is a simplified illustration.

Actual client-disconnect propagation
depends on the server runtime,
framework, hosting environment,
and downstream operation.

Do not assume that aborting
a browser request automatically
cancels database or server work.

---

# Part M — Advanced State Modeling

## 88. Modeling Request State

Consider:

```typescript
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```

This discriminated union
represents mutually exclusive
request states.

It avoids maintaining unrelated
boolean variables that can
become contradictory.

---

## 89. Combining Cleanup With Request State

```tsx
const [state, setState] =
  useState<RequestState<Developer>>({
    status: "idle",
  });

useEffect(() => {
  if (!username) {
    setState({ status: "idle" });
    return;
  }

  const controller =
    new AbortController();

  setState({ status: "loading" });

  async function load() {
    try {
      const developer =
        await fetchDeveloper(
          username,
          controller.signal
        );

      if (!controller.signal.aborted) {
        setState({
          status: "success",
          data: developer,
        });
      }
    } catch (error: unknown) {
      if (!controller.signal.aborted) {
        setState({
          status: "error",
          message:
            getErrorMessage(error),
        });
      }
    }
  }

  void load();

  return () => {
    controller.abort();
  };
}, [username]);
```

The effect manages an illustrative
manual request lifecycle.

The discriminated union models
valid request states.

The controller manages compatible
cancellation.

For production server-state
fetching, TanStack Query may
provide a more appropriate
abstraction.

---

## 90. Cleanup Should Not Automatically Reset State

Consider:

```tsx
return () => {
  controller.abort();
  setDeveloper(null);
  setLoading(false);
};
```

Cleanup is primarily responsible
for stopping the previous
synchronization.

Resetting application state
during every cleanup can
introduce unnecessary updates
or interfere with the next
lifecycle.

State transitions should be
modeled according to the
application's requirements.

Do not automatically reset
every state variable during
cleanup.

---

# Part N — Common Mistakes

## 91. Forgetting to Return Cleanup

Incorrect:

```tsx
useEffect(() => {
  const id = setInterval(run, 1000);
}, []);
```

Correct:

```tsx
useEffect(() => {
  const id = setInterval(run, 1000);

  return () => {
    clearInterval(id);
  };
}, []);
```

This assumes run is a stable
function that does not depend
on changing reactive values.

---

## 92. Executing Cleanup Immediately

Incorrect:

```tsx
useEffect(() => {
  const id = setTimeout(run, 1000);

  return clearTimeout(id);
}, []);
```

clearTimeout executes immediately.

The effect does not return
a cleanup function.

Correct:

```tsx
useEffect(() => {
  const id = setTimeout(run, 1000);

  return () => {
    clearTimeout(id);
  };
}, []);
```

React needs a function that
it can execute later.

---

## 93. Creating Controllers Outside Their Lifecycle

Incorrect:

```typescript
const controller =
  new AbortController();
```

```tsx
useEffect(() => {
  void fetch(url, {
    signal: controller.signal,
  });

  return () => {
    controller.abort();
  };
}, [url]);
```

The controller is shared
across effect executions.

After the first cleanup,
its signal remains aborted.

Create the controller inside
the effect setup.

Also handle expected rejection
from aborted requests.

---

## 94. Suppressing Dependency Warnings

Incorrect:

```tsx
useEffect(() => {
  connect(username);

  // eslint-disable-next-line
}, []);
```

Suppressing dependency warnings
can conceal stale closures
and incorrect synchronization.

Instead:

- Identify reactive dependencies.
- Move unnecessary objects inside
  the effect.
- Use functional state updates
  when appropriate.
- Separate unrelated effects.
- Refactor unnecessary effects.

The dependency array should
describe the implementation,
not an arbitrarily desired
execution frequency.

---

## 95. Combining Unrelated Synchronization

Consider:

```tsx
useEffect(() => {
  const connection =
    connectToRoom(roomId);

  const intervalId =
    setInterval(refreshClock, 1000);

  return () => {
    connection.disconnect();
    clearInterval(intervalId);
  };
}, [roomId]);
```

The clock restarts whenever
roomId changes, even if the
clock does not depend on roomId.

A better architecture may use
two independent effects.

```tsx
useEffect(() => {
  const connection =
    connectToRoom(roomId);

  return () => {
    connection.disconnect();
  };
}, [roomId]);

useEffect(() => {
  const intervalId =
    setInterval(refreshClock, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, []);
```

This assumes refreshClock is
stable and does not depend
on changing reactive values.

Each effect describes one
independent synchronization process.

---

## 96. Using Effects for Derived State

Incorrect:

```tsx
useEffect(() => {
  setCount(items.length);

  return () => {
    setCount(0);
  };
}, [items]);
```

Better:

```tsx
const count = items.length;
```

The original implementation
introduces both unnecessary
synchronization and unnecessary
cleanup.

The value is already available
during rendering.

---

## 97. Assuming Cleanup Reverses Completed Work

Consider:

```typescript
await createOrder();
```

Once the server completes
the operation, aborting the
client request does not
automatically reverse it.

Cancellation and rollback
are different concepts.

Business operations may require:

- Transactions
- Compensation operations
- Idempotency
- Explicit cancellation endpoints

Effect cleanup is not a
general-purpose rollback mechanism.

---

# Part O — Debugging and Testing

## 98. Debugging Effect Lifecycles

Add diagnostic logs:

```tsx
useEffect(() => {
  console.log(
    "Effect setup:",
    username
  );

  return () => {
    console.log(
      "Effect cleanup:",
      username
    );
  };
}, [username]);
```

Observe:

- Initial setup
- Dependency changes
- Previous cleanup
- New setup
- Component unmounting
- Strict Mode development checks

Remove unnecessary diagnostic
logs before production deployment.

---

## 99. Debugging Asynchronous Requests

Useful breakpoint locations:

```tsx
useEffect(() => {
  const controller =
    new AbortController();

  async function load() {
    try {
      // Breakpoint 1: request starts

      const response = await fetch(url, {
        signal: controller.signal,
      });

      // Breakpoint 2: response received

      const data = await response.json();

      // Breakpoint 3: before state update

      if (!controller.signal.aborted) {
        setData(data);
      }
    } catch (error) {
      // Breakpoint 4: error or cancellation

      console.log(error);
    }
  }

  void load();

  return () => {
    // Breakpoint 5: cleanup

    controller.abort();
  };
}, [url]);
```

Inspect:

- The current url
- Captured variables
- Controller identity
- signal.aborted
- Request completion order
- The call stack
- Asynchronous stack traces

This is particularly useful
when investigating race conditions.

---

## 100. Browser Network Debugging

Browser developer tools can
help inspect request lifecycles.

Useful techniques include:

- Network throttling
- Preserving the network log
- Inspecting request initiators
- Observing cancelled requests
- Comparing response completion order
- Inspecting request timing

Network cancellation indicators
do not prove that server-side
work was cancelled.

---

## 101. Testing Independent Closure Environments

```typescript
import { describe, expect, it } from "vitest";

function createRequest() {
  let ignore = false;

  return {
    cleanup() {
      ignore = true;
    },

    shouldAcceptResult() {
      return !ignore;
    },
  };
}

describe("request lifecycle", () => {
  it("invalidates only its own execution", () => {
    const requestA = createRequest();
    const requestB = createRequest();

    requestA.cleanup();

    expect(
      requestA.shouldAcceptResult()
    ).toBe(false);

    expect(
      requestB.shouldAcceptResult()
    ).toBe(true);
  });
});
```

This tests the JavaScript
closure principle independently
of React.

---

## 102. Testing AbortController

```typescript
import { expect, it } from "vitest";

it("aborts only its own signal", () => {
  const controllerA =
    new AbortController();

  const controllerB =
    new AbortController();

  controllerA.abort();

  expect(
    controllerA.signal.aborted
  ).toBe(true);

  expect(
    controllerB.signal.aborted
  ).toBe(false);
});
```

Each controller owns an
independent cancellation lifecycle.

---

## 103. Testing Timer Cleanup

Consider:

```tsx
function useDelayedAction(
  action: () => void,
  delay: number
) {
  useEffect(() => {
    const id = setTimeout(action, delay);

    return () => {
      clearTimeout(id);
    };
  }, [action, delay]);
}
```

Vitest and React Testing Library:

```tsx
import {
  act,
  renderHook,
} from "@testing-library/react";

import {
  afterEach,
  expect,
  it,
  vi,
} from "vitest";

afterEach(() => {
  vi.useRealTimers();
});

it("cancels the timeout on unmount", () => {
  vi.useFakeTimers();

  const action = vi.fn();

  const { unmount } = renderHook(() =>
    useDelayedAction(action, 1000)
  );

  unmount();

  act(() => {
    vi.advanceTimersByTime(1000);
  });

  expect(action).not.toHaveBeenCalled();
});
```

The test verifies observable
cleanup behavior.

It does not depend on an
exact React render count.

---

## 104. Testing Cleanup on Dependency Changes

```tsx
function useConnection(
  roomId: string,
  connect: (
    roomId: string
  ) => () => void
) {
  useEffect(() => {
    return connect(roomId);
  }, [roomId, connect]);
}
```

Test:

```tsx
it("disconnects the previous room", () => {
  const disconnectA = vi.fn();
  const disconnectB = vi.fn();

  const connect = vi.fn(
    (roomId: string) =>
      roomId === "A"
        ? disconnectA
        : disconnectB
  );

  const { rerender, unmount } =
    renderHook(
      ({ roomId }) =>
        useConnection(roomId, connect),
      {
        initialProps: {
          roomId: "A",
        },
      }
    );

  rerender({ roomId: "B" });

  expect(disconnectA)
    .toHaveBeenCalled();

  expect(disconnectB)
    .not.toHaveBeenCalled();

  unmount();

  expect(disconnectB)
    .toHaveBeenCalled();
});
```

This example assumes the test
is not wrapped in a Strict Mode
configuration that performs
additional initial effect checks.

Test lifecycle invariants rather
than fragile execution counts.

---

## 105. Testing Race Conditions With Deferred Promises

A deferred promise allows a
test to control when an
asynchronous operation resolves.

```typescript
function createDeferred<T>() {
  let resolve!: (
    value: T | PromiseLike<T>
  ) => void;

  let reject!: (
    reason?: unknown
  ) => void;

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

An illustrative hook:

```tsx
function useLatestResult(
  id: string,
  load: (id: string) => Promise<string>
) {
  const [result, setResult] =
    useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    void load(id).then(
      value => {
        if (!ignore) {
          setResult(value);
        }
      },
      error => {
        if (!ignore) {
          console.error(error);
        }
      }
    );

    return () => {
      ignore = true;
    };
  }, [id, load]);

  return result;
}
```

Test:

```tsx
it("ignores an obsolete response", async () => {
  const requestA =
    createDeferred<string>();

  const requestB =
    createDeferred<string>();

  const load = vi.fn(
    (id: string) =>
      id === "A"
        ? requestA.promise
        : requestB.promise
  );

  const { result, rerender } =
    renderHook(
      ({ id }) =>
        useLatestResult(id, load),
      {
        initialProps: { id: "A" },
      }
    );

  rerender({ id: "B" });

  await act(async () => {
    requestB.resolve("Result B");
    await requestB.promise;
  });

  expect(result.current)
    .toBe("Result B");

  await act(async () => {
    requestA.resolve("Result A");
    await requestA.promise;
  });

  expect(result.current)
    .toBe("Result B");
});
```

The test deliberately completes
the requests out of order.

It verifies that the obsolete
result cannot overwrite the
current result.

---

## 106. Testing Strict Mode Compatibility

```tsx
import { StrictMode } from "react";
import { render } from "@testing-library/react";

it("maintains one active subscription", () => {
  let activeSubscriptions = 0;

  function Example() {
    useEffect(() => {
      activeSubscriptions++;

      return () => {
        activeSubscriptions--;
      };
    }, []);

    return null;
  }

  const { unmount } = render(
    <StrictMode>
      <Example />
    </StrictMode>
  );

  expect(activeSubscriptions).toBe(1);

  unmount();

  expect(activeSubscriptions).toBe(0);
});
```

The test verifies the resource
ownership invariant.

Regardless of additional
development checks, the mounted
component should maintain the
required active subscription.

After unmounting, no subscription
should remain.

---

# Part P — Engineering Decision Guide

## 107. Choosing the Appropriate Cleanup Strategy

| Requirement | Appropriate Strategy |
|---|---|
| Browser event listener | Remove listener or abort listener signal |
| Timeout | clearTimeout |
| Interval | clearInterval |
| External subscription | Unsubscribe |
| WebSocket | Remove handlers and close owned connection |
| IntersectionObserver | Disconnect or unobserve |
| Cancellable fetch | AbortController |
| Non-cancellable promise | Ignore obsolete result |
| Concurrent event-driven requests | Request identity and optional cancellation |
| TanStack Query fetch | Forward supplied AbortSignal |
| Debounced input | Clear previous timeout |
| Derived calculation | No effect required |
| External store | Appropriate subscription hook |
| Completed server mutation | Explicit business-level compensation if needed |

---

## 108. Questions to Ask Before Writing an Effect

1. Is an effect actually necessary?

2. What external system is being
   synchronized?

3. What resource does setup create?

4. Who owns that resource?

5. How is the resource released?

6. Which reactive values determine
   when synchronization must restart?

7. Can pending work become obsolete?

8. Does the operation support
   cancellation?

9. Can asynchronous results arrive
   out of order?

10. Does a library already manage
    this lifecycle?

11. Will setup and cleanup remain
    correct under Strict Mode?

12. How can the lifecycle behavior
    be tested?

---

# Part Q — Interview Preparation

## 109. Interview Questions and Answers

### Question 1

What is effect cleanup in React?

**Answer:**

Effect cleanup is the process of
stopping, releasing, disconnecting,
or invalidating synchronization
established by an effect.

React executes the cleanup
function returned by useEffect.

---

### Question 2

When does React execute cleanup?

**Answer:**

Before restarting an effect
whose dependencies changed,
when the component unmounts,
and during applicable additional
development lifecycle checks.

---

### Question 3

Does cleanup execute only on unmount?

**Answer:**

No.

Cleanup also executes before
the next setup when an effect's
dependencies change.

---

### Question 4

Does every effect require cleanup?

**Answer:**

No.

Cleanup is necessary when the
effect establishes resources,
ongoing synchronization, or
work that must be stopped
or invalidated.

---

### Question 5

Why does a cleanup function
retain old prop values?

**Answer:**

The cleanup is a closure
associated with a particular
effect execution and render
snapshot.

It retains access to that
execution's lexical environment.

---

### Question 6

Why do two effect executions
have independent ignore variables?

**Answer:**

Each effect callback invocation
creates an independent execution
environment.

Variables declared within those
invocations have separate bindings.

The cleanup of one invocation
modifies its own binding.

---

### Question 7

Does a closure capture a
variable's value or binding?

**Answer:**

A closure retains access to
bindings in its lexical environment.

A mutable captured binding
can change, and the closure
can observe that change.

---

### Question 8

What is a race condition
in asynchronous fetching?

**Answer:**

A race condition occurs when
request completion order affects
application correctness.

For example, an obsolete request
may finish after a newer request
and overwrite its result.

---

### Question 9

Does an ignore flag cancel
a network request?

**Answer:**

No.

It prevents obsolete results
from being accepted when
the flag is checked.

The underlying operation may
continue.

---

### Question 10

What is AbortController?

**Answer:**

AbortController is an API
that requests cancellation
through an associated AbortSignal.

Compatible operations can
observe that signal and stop
their work.

---

### Question 11

What is the difference between
AbortController and AbortSignal?

**Answer:**

AbortController requests
cancellation.

AbortSignal communicates the
cancellation state to compatible
operations.

---

### Question 12

Can an aborted controller
be reused?

**Answer:**

Its signal cannot be reset.

A new independent cancellation
lifecycle requires a new
controller.

---

### Question 13

Does AbortController cancel
every Promise?

**Answer:**

No.

The underlying asynchronous
operation must support and
cooperate with cancellation.

---

### Question 14

Does Promise.all cancel remaining
operations when one rejects?

**Answer:**

No.

Promise.all rejects when an
input promise rejects, but
the remaining operations
continue unless they are
cancelled separately.

---

### Question 15

Why should useEffect not receive
an async callback directly?

**Answer:**

An async callback returns
a Promise.

React expects the effect
callback to return either
nothing or a cleanup function.

---

### Question 16

Why can a shared useRef flag
fail to prevent race conditions?

**Answer:**

A later effect can reset
the shared flag.

An older asynchronous operation
may then observe the new
flag value and incorrectly
accept its obsolete result.

Effect-local bindings avoid
this particular problem.

---

### Question 17

Why does Strict Mode perform
additional effect checks?

**Answer:**

To help identify synchronization
logic that does not correctly
handle setup and cleanup.

Correct effects should tolerate
the applicable setup-cleanup-setup
development sequence.

---

### Question 18

Why must removeEventListener
receive the original callback?

**Answer:**

Listener removal depends on
the event type, callback
identity, and capture setting.

A newly created function is
a different function object.

---

### Question 19

What is the relationship between
effect cleanup and memory leaks?

**Answer:**

Cleanup can release external
references such as listeners
and subscriptions.

This can allow objects to
become eligible for garbage
collection when they are
no longer reachable.

Not every obsolete asynchronous
update is a memory leak.

---

### Question 20

How does effect cleanup
implement debouncing?

**Answer:**

Each input change cleans up
the previous timeout and
establishes a new timeout.

Only a timeout that survives
the required delay updates
the debounced value.

---

### Question 21

How does TanStack Query support
request cancellation?

**Answer:**

TanStack Query supplies an
AbortSignal to query functions.

The query function can forward
the signal to compatible
operations such as fetch.

---

### Question 22

Why is a complete query key
important for request correctness?

**Answer:**

The query key identifies the
data represented by a query.

Changing request inputs should
be represented in the key
so distinct requests have
appropriate cache identities.

---

### Question 23

Does aborting a browser request
guarantee that server processing stops?

**Answer:**

No.

The server may already have
started or completed its work.

End-to-end cancellation requires
support across the relevant
runtime and operation boundaries.

---

### Question 24

Should cleanup always reset
component state?

**Answer:**

No.

Cleanup primarily stops the
previous synchronization.

Application state transitions
should be modeled according
to the actual requirements.

---

### Question 25

How would you debug an effect
that restarts unnecessarily?

**Answer:**

I would inspect its dependency
array, reactive inputs, object
and function identities, and
the effect's synchronization
responsibilities.

I would also check whether
the effect is necessary at all.

---

### Question 26

What is the difference between
effect cleanup and rollback?

**Answer:**

Cleanup stops or invalidates
a synchronization lifecycle.

Rollback reverses completed
business operations according
to an explicit transaction or
compensation mechanism.

They are not equivalent.

---

### Question 27

Should AbortController be used
for every asynchronous operation?

**Answer:**

No.

It is appropriate when the
operation supports cancellation
and cancellation serves a
meaningful lifecycle requirement.

Some operations only require
obsolete-result protection,
while others are already
managed by a library.

---

# Part R — Practical Exercises

## 110. Practical Exercises

### Exercise 1 — Effect Lifecycle

Create a component containing
a username state variable.

Add an effect that logs:

- Setup
- Cleanup
- Captured username

Change the username several
times.

Unmount the component.

Predict the output before
running the implementation.

---

### Exercise 2 — Independent Closures

Implement createRequest without
using React.

Each request should expose:

- finish()
- cleanup()
- isActive()

Create three independent
requests.

Clean up the second request.

Verify that the first and
third requests remain active.

Explain the lexical environments.

---

### Exercise 3 — Event Listener Cleanup

Create a component that
displays the browser window width.

Register a resize listener.

Implement correct cleanup.

Mount and unmount the component
several times.

Investigate whether obsolete
listeners remain registered.

---

### Exercise 4 — Timer Cleanup

Create a counter that increments
every second.

Use setInterval and a
functional state updater.

Implement cleanup.

Add a button that mounts
and unmounts the counter.

Explain why count does not
need to be an effect dependency
in this implementation.

---

### Exercise 5 — Debounced Search

Create a controlled search input.

Requirements:

- Display the immediate input.
- Display the debounced value.
- Use a 500ms delay.
- Cancel previous timeouts.
- Clean up when unmounted.

Explain the relationship between
effect cleanup and the event loop.

---

### Exercise 6 — Race Condition

Create two simulated requests:

```text
Request A: 2000ms
Request B: 500ms
```

Start A first.

Start B shortly afterward.

Observe which result is
displayed when both finish.

Implement an ignore flag
to prevent obsolete updates.

---

### Exercise 7 — AbortController

Implement a cancellable
asynchronous delay.

Requirements:

- Accept an AbortSignal.
- Reject when aborted.
- Clear the pending timeout.
- Remove the abort listener.
- Handle an already aborted signal.

Write Vitest tests for both
completion and cancellation.

---

### Exercise 8 — Shared Ref Bug

Implement the shared activeRef
example from this article.

Create overlapping requests.

Demonstrate how the previous
request can observe the flag
reset by the next effect.

Refactor using an effect-local
binding.

Explain why the ref and
local variable behave differently.

---

### Exercise 9 — TanStack Query Cancellation

Create a query function
that receives an AbortSignal.

Forward the signal to fetch.

Use browser network throttling.

Change the query key while
a request is pending.

Investigate the query cache
and network request behavior.

Repeat without forwarding
the signal.

Explain the differences.

---

### Exercise 10 — Infinite Scroll Cleanup

Create an IntersectionObserver
for a sentinel element.

Implement cleanup.

Change the observer's reactive
inputs.

Verify that the previous
observer is disconnected.

Explain the separation between
observer ownership and query
ownership.

---

### Exercise 11 — Strict Mode

Create a component that
establishes a simulated
subscription.

Count active subscriptions.

First omit cleanup.

Then implement correct cleanup.

Compare the behavior under
React Strict Mode.

Explain why suppressing setup
with a ref is not the correct
solution.

---

### Exercise 12 — Deferred Promise Testing

Create two deferred promises.

Start request A before request B.

Resolve B first.

Resolve A afterward.

Write a test proving that
request A cannot overwrite
the accepted result of request B.

Do not rely on real network
requests or arbitrary timer delays.

---

### Exercise 13 — Resource Ownership Audit

Inspect an existing React
component in SignalBoard.

Identify:

- Each effect
- Its external system
- Its reactive dependencies
- Resources created by setup
- Cleanup responsibilities
- Potential race conditions
- Existing library lifecycle management

Determine whether any effect
is unnecessary.

Do not change working application
code without first understanding
its responsibilities.

---

## 111. Key Takeaways

- Effects synchronize React
  with external systems.
- Cleanup stops or invalidates
  the previous synchronization.
- Cleanup executes before
  dependency-driven setup and
  during unmounting.
- Every effect has its own
  synchronization lifecycle.
- Not every effect requires
  cleanup.
- Setup and cleanup should
  have appropriate symmetry.
- Cleanup functions are closures.
- Separate effect executions
  have independent lexical
  environments.
- Closures retain access to
  variable bindings.
- Event listener cleanup requires
  appropriate callback identity.
- Timers must be cleared when
  their lifecycle ends.
- Debouncing depends on cancelling
  obsolete timers.
- Race conditions can occur when
  asynchronous work finishes
  out of order.
- Ignore flags invalidate
  obsolete results.
- AbortController requests
  cooperative cancellation.
- AbortController instances
  cannot be reset.
- Promise.all does not automatically
  cancel its remaining operations.
- Async effect callbacks cannot
  directly return cleanup functions.
- Cleanup does not await asynchronous
  shutdown automatically.
- Shared refs can introduce
  incorrect request ownership.
- Strict Mode helps expose
  lifecycle bugs.
- Not every obsolete state update
  is a memory leak.
- TanStack Query provides
  query lifecycle management.
- Query functions should forward
  cancellation signals when
  appropriate.
- Query identity and cancellation
  solve different problems.
- Server-side cancellation is
  not guaranteed by client abort.
- Effects execute on the client.
- Cleanup is not business rollback.
- Lifecycle invariants should
  be verified through testing.

---

## 112. Related Engineering Patterns

### JavaScript

- [Scope](../javascript/scope.md)
- [Closures](../javascript/closures.md)
- [Execution Context and Call Stack](../javascript/execution-context-and-call-stack.md)
- [Event Loop](../javascript/event-loop.md)
- [Promises](../javascript/promises.md)
- [Async Await](../javascript/async-await.md)
- [Asynchronous Concurrency](../javascript/asynchronous-concurrency.md)
- [Debouncing](../javascript/debouncing.md)
- [Error Handling](../javascript/error-handling.md)
- [Pure Functions](../javascript/pure-functions.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Utility Types](../typescript/utility-types.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Controlled Components](controlled-components.md)
- [Derived State](derived-state.md)
- [Stale Closures](stale-closures.md)
- [Custom Hooks](custom-hooks.md)
- [Memoization](memoization.md)
- [Component Composition](component-composition.md)

---

## 113. Official Documentation

- [React useEffect](https://react.dev/reference/react/useEffect)
- [React Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [React Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
- [React Removing Effect Dependencies](https://react.dev/learn/removing-effect-dependencies)
- [React You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React StrictMode](https://react.dev/reference/react/StrictMode)
- [React State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore)
- [MDN Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)
- [MDN AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)
- [MDN removeEventListener](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener)
- [MDN IntersectionObserver](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver)
- [MDN Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [TanStack Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [TanStack Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [TanStack Query Infinite Queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Vitest Timer Mocking](https://vitest.dev/guide/mocking/timers)

---

## 114. Knowledge Checklist

- [ ] I understand the purpose of effects.
- [ ] I understand rendering versus synchronization.
- [ ] I understand effect cleanup.
- [ ] I understand setup and cleanup symmetry.
- [ ] I know when cleanup is unnecessary.
- [ ] I understand the effect lifecycle.
- [ ] I understand cleanup on dependency changes.
- [ ] I understand cleanup on unmounting.
- [ ] I understand empty dependency arrays.
- [ ] I understand Object.is dependency comparison.
- [ ] I can identify unstable dependencies.
- [ ] I can identify missing dependencies.
- [ ] I understand cleanup functions as closures.
- [ ] I understand independent execution environments.
- [ ] I understand captured variable bindings.
- [ ] I understand React render snapshots.
- [ ] I understand effect-specific resource ownership.
- [ ] I can clean up event listeners.
- [ ] I understand callback identity.
- [ ] I can clean up external subscriptions.
- [ ] I can clean up WebSocket connections.
- [ ] I can clean up IntersectionObserver instances.
- [ ] I can clean up timeouts.
- [ ] I can clean up intervals.
- [ ] I understand functional state updates.
- [ ] I can implement debouncing.
- [ ] I understand asynchronous race conditions.
- [ ] I can prevent obsolete state updates.
- [ ] I understand ignore flags.
- [ ] I understand why async effect callbacks are inappropriate.
- [ ] I understand asynchronous cleanup limitations.
- [ ] I understand AbortController.
- [ ] I understand AbortSignal.
- [ ] I can cancel compatible fetch requests.
- [ ] I can distinguish cancellation from failure.
- [ ] I understand AbortError.
- [ ] I understand single-use cancellation signals.
- [ ] I can share signals across related operations.
- [ ] I understand Promise.all cancellation limitations.
- [ ] I can implement cooperative cancellation.
- [ ] I understand cancellation checkpoints.
- [ ] I understand request timeouts.
- [ ] I understand ignore flags versus AbortController.
- [ ] I understand cleanup and the event loop.
- [ ] I understand shared ref cancellation problems.
- [ ] I understand request identifiers.
- [ ] I understand Strict Mode effect checks.
- [ ] I can avoid Strict Mode workarounds.
- [ ] I understand resource leaks versus memory leaks.
- [ ] I understand garbage collection eligibility.
- [ ] I understand TanStack Query cancellation.
- [ ] I can forward query cancellation signals.
- [ ] I understand query identity.
- [ ] I understand shared query cancellation.
- [ ] I can manage infinite scroll observer cleanup.
- [ ] I understand Next.js effect boundaries.
- [ ] I understand client versus server cancellation.
- [ ] I can model request state with discriminated unions.
- [ ] I understand cleanup versus rollback.
- [ ] I can debug effect lifecycles.
- [ ] I can debug asynchronous race conditions.
- [ ] I can test timer cleanup.
- [ ] I can test dependency-driven cleanup.
- [ ] I can test obsolete asynchronous responses.
- [ ] I can test Strict Mode lifecycle invariants.
- [ ] I can explain effect cleanup during interviews.
