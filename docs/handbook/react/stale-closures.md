
# React Stale Closures

[← Back to Handbook](../README.md)

---

## 1. Article Information

| Property | Description |
|---|---|
| Category | React |
| Topic | Stale Closures |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | JavaScript Closures, React State, Rendering, Effects, Effect Cleanup |
| Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query, Vitest |

---

## 2. What Is a Stale Closure?

A stale closure occurs when a function continues to reference values captured from an earlier execution or React render, even though newer values are available.

The function itself is not necessarily incorrect.

The problem is that the values it accesses no longer represent the state of the application that the developer intended it to access.

In React, stale closures commonly occur when callbacks outlive the render during which they were created.

Examples include:

- Timers
- Event listeners
- Asynchronous operations
- Effects
- Memoized callbacks
- Debounced functions
- WebSocket subscriptions
- Custom hooks

A stale closure is not a React-specific JavaScript mechanism.

It is a consequence of how JavaScript closures interact with React's rendering model.

---

## 3. Reviewing JavaScript Closures

A closure is the combination of a function and its surrounding lexical environment.

A function can continue accessing variables from its lexical environment even after the surrounding function has completed execution.

```typescript
function createCounter() {
  let count = 0;

  return function increment() {
    count++;

    return count;
  };
}

const counter = createCounter();

console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3
```

The increment function retains access to the count variable.

Closures capture lexical bindings, not necessarily frozen copies of values.

Consider the following example:

```typescript
function createMessage() {
  let count = 0;

  const message = `Count is ${count}`;

  function increment() {
    count++;
  }

  function log() {
    console.log(message);
  }

  return {
    increment,
    log,
  };
}

const { increment, log } = createMessage();

increment();
increment();
increment();

log();
```

Output:

```text
Count is 0
```

The count variable has changed.

However, message was calculated only once.

The log function continues accessing the original message binding.

One solution is to calculate the message when log executes.

```typescript
function createMessage() {
  let count = 0;

  function increment() {
    count++;
  }

  function log() {
    console.log(`Count is ${count}`);
  }

  return {
    increment,
    log,
  };
}
```

Output after three increments:

```text
Count is 3
```

This demonstrates how the placement and timing of a calculation can affect the values available to a closure.

---

## 4. React Render Snapshots

Every execution of a React function component creates a new lexical environment.

Consider:

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    console.log(count);
  }

  return (
    <button onClick={handleClick}>
      {count}
    </button>
  );
}
```

During the first render:

```text
count = 0
handleClick belongs to render 1
```

After updating state:

```text
count = 1
handleClick belongs to render 2
```

After another update:

```text
count = 2
handleClick belongs to render 3
```

Each render has its own count binding and handleClick function.

React does not modify the count variable inside a previously completed render.

Instead, React executes the component again with the updated state.

This is known as the state snapshot model.

---

## 5. Visualizing Render-Specific Closures

```text
Render 1
  count = 0
  callback A ────> count = 0

Render 2
  count = 1
  callback B ────> count = 1

Render 3
  count = 2
  callback C ────> count = 2
```

Callback A does not automatically begin accessing the lexical environment of render 3.

If callback A is retained by a timer, subscription or another external mechanism, it can continue accessing the values from render 1.

This is the foundation of stale closures in React.

---

## 6. State Updates Do Not Modify the Current Snapshot

Consider:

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

When the button is clicked during the initial render:

```text
Console: 0
Next render: 1
```

Calling setCount requests a state update.

It does not modify the count binding inside the currently executing event handler.

This behavior is not itself a bug or stale closure.

It is React's expected state snapshot behavior.

It becomes a stale closure problem when a callback uses an older snapshot when the intended behavior requires a newer value.

---

## 7. Stale Closures in Event Handlers

Consider an event handler that schedules a delayed operation.

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  function handleDelayedLog() {
    setTimeout(() => {
      console.log(count);
    }, 3000);
  }

  return (
    <>
      <p>{count}</p>

      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>

      <button onClick={handleDelayedLog}>
        Log after 3 seconds
      </button>
    </>
  );
}
```

Suppose the user performs the following operations:

1. Count is 0.
2. The user schedules the delayed log.
3. The user increments count three times.
4. The timer executes.

The console displays:

```text
0
```

The delayed callback belongs to the render in which the timer was scheduled.

It does not automatically access the latest count.

Whether this is a bug depends on the requirements.

If the requirement is to log the count when the button was clicked, the implementation is correct.

If the requirement is to log the latest count when the timer executes, the implementation is incorrect.

---

## 8. When Capturing an Older Value Is Desirable

Not every retained render snapshot is a problem.

Consider a message submission operation.

```tsx
function MessageForm() {
  const [message, setMessage] = useState("");

  async function handleSubmit() {
    const submittedMessage = message;

    await sendMessage(submittedMessage);

    console.log("Sent:", submittedMessage);
  }

  return (
    <>
      <input
        value={message}
        onChange={(event) =>
          setMessage(event.target.value)
        }
      />

      <button onClick={handleSubmit}>
        Send
      </button>
    </>
  );
}
```

The user might change the input while sendMessage is executing.

The operation should still reference the message that was originally submitted.

The original render snapshot is desirable.

Examples of intentional snapshot behavior include:

- Submitted form values
- Purchase details at checkout
- Search parameters associated with a request
- Analytics event information
- Confirmation dialogs
- Historical operation logs

Engineering principle:

Determine whether an operation requires the original value or the latest value before attempting to eliminate a closure.

---

## 9. Stale Closures in useEffect

A common stale closure occurs when an effect references a reactive value that is missing from its dependency array.

```tsx
function DeveloperLogger({
  username,
}: {
  username: string;
}) {
  useEffect(() => {
    const intervalId = setInterval(() => {
      console.log(username);
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return <p>{username}</p>;
}
```

Suppose username changes from:

```text
octocat
```

to:

```text
torvalds
```

The component displays torvalds.

However, the interval continues logging octocat.

The effect was established using the initial render's username.

The empty dependency array prevents the effect from resynchronizing when username changes.

---

## 10. Fixing Missing Effect Dependencies

The effect can be corrected by including username.

```tsx
useEffect(() => {
  const intervalId = setInterval(() => {
    console.log(username);
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, [username]);
```

When username changes:

1. React commits the updated render.
2. React executes the previous effect cleanup.
3. The previous interval is cleared.
4. React establishes the new effect.
5. The new interval captures the updated username.

```text
Effect A
  username = octocat
        |
        v
Cleanup A
        |
        v
Effect B
  username = torvalds
```

This implementation is appropriate when changing username should restart the interval.

The dependency array describes the reactive values used by the effect.

It should not be treated as an arbitrary scheduling configuration.

---

## 11. The Classic setInterval Stale Closure

Consider:

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount(count + 1);
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return <p>{count}</p>;
}
```

Expected behavior:

```text
0 → 1 → 2 → 3 → 4
```

Actual behavior:

```text
0 → 1 → 1 → 1 → 1
```

The interval callback captures count from the initial render.

That value is 0.

Every execution requests:

```typescript
setCount(0 + 1);
```

React repeatedly receives the same state value.

React can skip unnecessary updates when the next state is equal to the current state.

---

## 12. Solution 1 — Include the State Dependency

One possible solution is:

```tsx
useEffect(() => {
  const intervalId = setInterval(() => {
    setCount(count + 1);
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, [count]);
```

This produces increasing values.

However, the interval is destroyed and recreated whenever count changes.

The timer's lifecycle becomes coupled to count.

This may be undesirable when the requirement is to maintain a continuous interval.

A better solution exists when the next state depends only on the previous state.

---

## 13. Solution 2 — Functional State Updates

React state setters support updater functions.

```tsx
setCount((previousCount) => previousCount + 1);
```

The complete implementation becomes:

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount((previousCount) => previousCount + 1);
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return <p>{count}</p>;
}
```

The interval no longer reads count from its render snapshot.

Instead, it submits an updater function to React.

React supplies the appropriate pending state when processing the update.

Benefits:

- No stale count dependency.
- No interval recreation on every increment.
- Correct handling of queued state updates.
- Simpler effect dependencies.

Use functional updates when the next state is calculated from the previous state.

---

## 14. Functional Updates and React Batching

Consider:

```tsx
function handleClick() {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1);
}
```

If count is 0, all three calls request the value 1.

The final count is 1.

Now consider:

```tsx
function handleClick() {
  setCount((previous) => previous + 1);
  setCount((previous) => previous + 1);
  setCount((previous) => previous + 1);
}
```

React processes the updater functions in order.

```text
Initial state: 0

Updater 1: 0 + 1 = 1
Updater 2: 1 + 1 = 2
Updater 3: 2 + 1 = 3

Final state: 3
```

Functional updates work with React's state update queue rather than repeatedly calculating values from the same render snapshot.

---

## 15. Functional Updates Do Not Solve Every Stale Closure

Consider:

```tsx
const [count, setCount] = useState(0);
const [step, setStep] = useState(1);

useEffect(() => {
  const intervalId = setInterval(() => {
    setCount((previous) => previous + step);
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, []);
```

The count value is handled correctly through the updater function.

However, step is still captured from the initial render.

If step changes from 1 to 5, the interval continues incrementing by 1.

A correct implementation is:

```tsx
useEffect(() => {
  const intervalId = setInterval(() => {
    setCount((previous) => previous + step);
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, [step]);
```

Functional updates remove the need to read the previous value of the state being updated.

They do not automatically provide the latest values of unrelated state or props.

---

## 16. Stale Closures in useCallback

Consider:

```tsx
function DeveloperSearch() {
  const [username, setUsername] = useState("");

  const handleSearch = useCallback(() => {
    console.log(username);
  }, []);

  return (
    <>
      <input
        value={username}
        onChange={(event) =>
          setUsername(event.target.value)
        }
      />

      <button onClick={handleSearch}>
        Search
      </button>
    </>
  );
}
```

The callback captures the initial username.

Because the dependency array is empty, React can reuse that callback across subsequent renders.

The callback does not receive an updated username merely because the component renders again.

Correct implementation:

```tsx
const handleSearch = useCallback(() => {
  console.log(username);
}, [username]);
```

Alternatively, if memoization is unnecessary:

```tsx
function handleSearch() {
  console.log(username);
}
```

A normal function is created during each render and accesses that render's values.

Do not use useCallback merely because a function exists inside a component.

Use it when stable function identity provides a meaningful benefit.

---

## 17. Removing Callback Dependencies with Functional Updates

Consider:

```tsx
const addBookmark = useCallback(
  (bookmark: Bookmark) => {
    setBookmarks([...bookmarks, bookmark]);
  },
  [bookmarks]
);
```

The callback must depend on bookmarks because it reads bookmarks.

A functional update can remove that dependency.

```tsx
const addBookmark = useCallback(
  (bookmark: Bookmark) => {
    setBookmarks((previous) => [
      ...previous,
      bookmark,
    ]);
  },
  []
);
```

The callback no longer reads bookmarks from its surrounding render.

This implementation reinforces several engineering concepts:

- Closures
- Functional state updates
- Immutability
- Referential equality
- Memoization
- Dependency management

---

## 18. Stale Values in useMemo

useMemo caches the result of a calculation.

Incorrect implementation:

```tsx
const filteredRepositories = useMemo(() => {
  return repositories.filter((repository) =>
    repository.name.includes(searchTerm)
  );
}, [repositories]);
```

The calculation also depends on searchTerm.

If searchTerm changes while repositories retains the same identity, React may reuse the previously calculated result.

Correct implementation:

```tsx
const filteredRepositories = useMemo(() => {
  return repositories.filter((repository) =>
    repository.name.includes(searchTerm)
  );
}, [repositories, searchTerm]);
```

Although this problem is related to stale closures, the observable problem here is a stale memoized result.

Comparison:

```text
useCallback
  Memoizes a function identity.

useMemo
  Memoizes a calculated value.
```

Both require accurate dependency management.

Neither should be required for the basic correctness of a component.

---

## 19. Stale Closures in Event Listeners

Consider:

```tsx
function SearchShortcut() {
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Enter") {
        console.log(searchTerm);
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  return (
    <input
      value={searchTerm}
      onChange={(event) =>
        setSearchTerm(event.target.value)
      }
    />
  );
}
```

The event listener captures the initial searchTerm.

A straightforward correction is:

```tsx
useEffect(() => {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      console.log(searchTerm);
    }
  }

  window.addEventListener(
    "keydown",
    handleKeyDown
  );

  return () => {
    window.removeEventListener(
      "keydown",
      handleKeyDown
    );
  };
}, [searchTerm]);
```

React removes the previous listener and registers a new listener whenever searchTerm changes.

This is correct, but frequent resubscription may not always be desirable.

---

## 20. Understanding useRef as a Mutable Container

Unlike ordinary local variables, a ref object persists across renders of the same mounted component.

```tsx
const latestValue = useRef(0);
```

The ref has the following conceptual structure:

```typescript
{
  current: 0
}
```

Its current property can be updated without requesting a React render.

```tsx
latestValue.current = 10;
```

A callback can capture the stable ref object and later access its current property.

```text
Render 1 callback ──┐
                    |
Render 2 callback ──┼──> Same ref object
                    |       current = 10
Render 3 callback ──┘
```

The callback retains the ref object rather than an individual render's state binding.

---

## 21. Accessing the Latest Committed Value with a Ref

Consider:

```tsx
function SearchShortcut() {
  const [searchTerm, setSearchTerm] = useState("");

  const latestSearchTerm = useRef(searchTerm);

  useEffect(() => {
    latestSearchTerm.current = searchTerm;
  }, [searchTerm]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Enter") {
        console.log(latestSearchTerm.current);
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  return (
    <input
      value={searchTerm}
      onChange={(event) =>
        setSearchTerm(event.target.value)
      }
    />
  );
}
```

The event listener remains registered.

A separate effect synchronizes the ref with searchTerm.

When the listener executes, it reads the ref's current value.

Important timing consideration:

The ref is synchronized when the synchronization effect executes. It is not updated immediately when setSearchTerm is called.

This approach is useful for imperative integrations that need access to recent committed values without repeatedly recreating subscriptions.

---

## 22. State vs Ref

| Characteristic | State | Ref |
|---|---|---|
| Persists across renders | Yes | Yes |
| Updating requests a render | Yes | No |
| Represents a render snapshot | Yes | No |
| Mutable current property | No | Yes |
| Suitable for rendered information | Yes | Generally no |
| Suitable for timer identifiers | No | Yes |
| Suitable for imperative integrations | Sometimes | Yes |

Do not replace state with refs simply to avoid stale closures.

If a value determines what the component displays, it should generally remain state.

Refs are escape hatches for information that does not directly participate in rendering.

Avoid reading or writing ref.current during rendering except for permitted predictable initialization patterns.

---

## 23. Separating Reactive and Non-Reactive Effect Logic

Consider a connection that depends on a selected room.

```tsx
useEffect(() => {
  const connection = createConnection(roomId);

  connection.on("connected", () => {
    showNotification("Connected", theme);
  });

  connection.connect();

  return () => {
    connection.disconnect();
  };
}, [roomId, theme]);
```

The connection should be recreated when roomId changes.

However, changing theme should not necessarily disconnect and reconnect the connection.

The notification needs the latest theme.

The connection lifecycle depends on roomId.

These are different responsibilities.

Removing theme from the dependency array without restructuring the effect would introduce a stale closure.

---

## 24. useEffectEvent

React 19.2 introduced the stable useEffectEvent API.

It allows developers to extract non-reactive logic from effects while accessing the latest committed props and state.

```tsx
import {
  useEffect,
  useEffectEvent,
} from "react";

function ChatRoom({
  roomId,
  theme,
}: {
  roomId: string;
  theme: string;
}) {
  const onConnected = useEffectEvent(() => {
    showNotification("Connected", theme);
  });

  useEffect(() => {
    const connection = createConnection(roomId);

    connection.on("connected", () => {
      onConnected();
    });

    connection.connect();

    return () => {
      connection.disconnect();
    };
  }, [roomId]);

  return <p>Room: {roomId}</p>;
}
```

The effect reacts to roomId.

The Effect Event reads the latest committed theme.

Changing theme does not recreate the connection.

Effect Events are intentionally excluded from effect dependency arrays.

Use useEffectEvent only when the logic genuinely belongs to an effect but should not cause that effect to resynchronize.

Do not use it as a general-purpose mechanism for hiding dependencies.

Effect Events should not be called from ordinary UI event handlers or passed to other components as general-purpose callbacks.

Projects using older React versions must use an appropriate alternative, such as restructuring the effect or synchronizing a ref.

---

## 25. Choosing Between Dependencies, Refs and Effect Events

| Requirement | Preferred Approach |
|---|---|
| Restart synchronization when a value changes | Effect dependencies |
| Calculate next state from previous state | Functional state update |
| Preserve values from the original operation | Render snapshot |
| Access recent values in an imperative integration | Ref when appropriate |
| Read latest committed values in non-reactive effect logic | useEffectEvent |
| Cache a function identity | useCallback |
| Cache a calculated value | useMemo |
| Avoid unnecessary synchronization entirely | Remove or restructure the effect |

The correct solution depends on the lifecycle and responsibilities of the operation.

---

## 26. Stale Closures in Asynchronous Operations

Consider:

```tsx
async function handleSearch() {
  console.log("Before:", username);

  await fetchDeveloper(username);

  console.log("After:", username);
}
```

Suppose username is octocat when the function starts.

While the request is pending, the user changes username to torvalds.

The original function still accesses octocat after await.

The await keyword does not replace the function's lexical environment.

The function resumes execution using the bindings from its original invocation.

This behavior is useful when the operation should remain associated with the original request.

It is problematic when the operation incorrectly assumes that its captured value represents the current application state.

---

## 27. Stale Closures vs Race Conditions

Consider:

```tsx
useEffect(() => {
  async function loadDeveloper() {
    const developer = await fetchDeveloper(username);

    setDeveloper(developer);
  }

  loadDeveloper();
}, [username]);
```

The user searches for octocat.

Before the request completes, the user searches for torvalds.

Two asynchronous operations are now pending.

```text
Request A: octocat
Request B: torvalds

Request B completes first.
Request A completes last.
```

The result from request A can overwrite the result from request B.

This is a race condition.

The username captured by request A is not necessarily incorrect.

Request A should fetch octocat.

The problem is that its result is no longer relevant when it completes.

A stale closure concerns captured values.

A race condition concerns the timing or ordering of operations.

The two problems can occur together, but they are not identical.

---

## 28. Using Effect Cleanup to Prevent Obsolete Results

```tsx
useEffect(() => {
  let ignore = false;

  async function loadDeveloper() {
    try {
      const developer = await fetchDeveloper(username);

      if (!ignore) {
        setDeveloper(developer);
      }
    } catch (error: unknown) {
      if (!ignore) {
        setError(
          error instanceof Error
            ? error.message
            : "An unexpected error occurred"
        );
      }
    }
  }

  void loadDeveloper();

  return () => {
    ignore = true;
  };
}, [username]);
```

Each effect execution creates its own ignore variable.

```text
Effect A
  username = octocat
  ignore = false

Effect B
  username = torvalds
  ignore = false
```

When effect A is cleaned up:

```text
Effect A: ignore = true
Effect B: ignore = false
```

The asynchronous callback associated with effect A retains access to its own ignore binding.

When request A completes, it observes the updated value of that binding.

This is an example of closures being used to solve a race condition.

Closures capture bindings, which can remain mutable within their lexical environment.

---

## 29. Using AbortController

```tsx
useEffect(() => {
  const controller = new AbortController();

  async function loadDeveloper() {
    try {
      const response = await fetch(
        `/api/developers/${encodeURIComponent(username)}`,
        {
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load developer");
      }

      const developer = await response.json();

      if (!controller.signal.aborted) {
        setDeveloper(developer);
      }
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return;
      }

      setError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred"
      );
    }
  }

  void loadDeveloper();

  return () => {
    controller.abort();
  };
}, [username]);
```

AbortController communicates cancellation to operations that support AbortSignal.

It can cancel fetch requests and response body consumption.

It does not automatically cancel every arbitrary asynchronous operation.

Additional checks may be required before committing results from asynchronous processing that does not support cancellation.

AbortController solves cancellation concerns.

It does not automatically fix missing dependencies or incorrect closure behavior.

---

## 30. Stale Closures in Debounced Functions

Consider a custom hook.

```tsx
function useDebouncedValue<T>(
  value: T,
  delay: number
): T {
  const [debouncedValue, setDebouncedValue] =
    useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

Each effect captures the value associated with that execution.

When value changes, cleanup cancels the previous timer.

A new timer captures the updated value.

This implementation combines:

- JavaScript closures
- Timers
- Effect dependencies
- Effect cleanup
- Generics
- Custom hooks
- Debouncing

An incorrect empty dependency array would cause the hook to retain its initial value.

---

## 31. Stale Closures in Custom Hooks

Consider:

```tsx
function useDeveloperSearch(username: string) {
  const search = useCallback(() => {
    return fetchDeveloper(username);
  }, []);

  return search;
}
```

The returned search function captures the initial username.

Correct implementation:

```tsx
function useDeveloperSearch(username: string) {
  const search = useCallback(() => {
    return fetchDeveloper(username);
  }, [username]);

  return search;
}
```

Another design is to accept username as an argument.

```tsx
function useDeveloperSearch() {
  const search = useCallback((username: string) => {
    return fetchDeveloper(username);
  }, []);

  return search;
}
```

The second design removes username from the callback's surrounding dependencies.

The caller supplies the required value explicitly.

This illustrates the difference between implicit closure dependencies and explicit function parameters.

---

## 32. Explicit Parameters vs Captured Values

Closure-based design:

```typescript
function createSearch(username: string) {
  return function search() {
    return fetchDeveloper(username);
  };
}
```

Parameter-based design:

```typescript
function search(username: string) {
  return fetchDeveloper(username);
}
```

Both designs are valid.

Closure-based functions can intentionally preserve configuration.

Parameter-based functions make required inputs explicit.

Explicit parameters can improve:

- Testability
- Reusability
- Dependency visibility
- Separation of concerns
- Reasoning about asynchronous operations

However, explicit parameters do not automatically guarantee that the caller supplies the latest value.

---

## 33. SignalBoard — Developer Pagination

Consider the Developers page.

```tsx
const [page, setPage] = useState(1);

const handleNextPage = useCallback(() => {
  setPage(page + 1);
}, []);
```

The callback captures the initial page.

Clicking Next repeatedly can leave the page stuck at 2.

Correct implementation:

```tsx
const handleNextPage = useCallback(() => {
  setPage((previousPage) => previousPage + 1);
}, []);
```

The Previous button can use the same approach.

```tsx
const handlePreviousPage = useCallback(() => {
  setPage((previousPage) =>
    Math.max(1, previousPage - 1)
  );
}, []);
```

The updater functions are independent of the page snapshot.

If the Next button also checks whether another page exists, that additional value must be handled correctly.

```tsx
const hasMore = data?.pagination.hasMore ?? false;

const handleNextPage = useCallback(() => {
  if (!hasMore) {
    return;
  }

  setPage((previousPage) => previousPage + 1);
}, [hasMore]);
```

The functional update removes page as a dependency.

It does not remove hasMore as a dependency.

---

## 34. SignalBoard — Bookmark Management

Consider:

```typescript
interface Bookmark {
  id: string;
  title: string;
}
```

Incorrect implementation:

```tsx
const removeBookmark = useCallback(
  (bookmarkId: string) => {
    setBookmarks(
      bookmarks.filter(
        (bookmark) => bookmark.id !== bookmarkId
      )
    );
  },
  []
);
```

Correct implementation:

```tsx
const removeBookmark = useCallback(
  (bookmarkId: string) => {
    setBookmarks((previousBookmarks) =>
      previousBookmarks.filter(
        (bookmark) => bookmark.id !== bookmarkId
      )
    );
  },
  []
);
```

The corrected implementation uses the latest pending bookmark state.

It also preserves immutability by creating a new array.

This reinforces the relationship between React state management and JavaScript array transformations.

---

## 35. SignalBoard — Technology Story Prefetching

Consider a memoized prefetch callback.

```tsx
const prefetchStory = useCallback(() => {
  return queryClient.prefetchQuery({
    queryKey: ["story", storyId],
    queryFn: () => getStoryById(storyId),
  });
}, [queryClient]);
```

The callback reads storyId but does not declare it as a dependency.

If storyId changes, the callback may continue prefetching the original story.

Correct implementation:

```tsx
const prefetchStory = useCallback(() => {
  return queryClient.prefetchQuery({
    queryKey: ["story", storyId],
    queryFn: () => getStoryById(storyId),
  });
}, [queryClient, storyId]);
```

An alternative is to accept the story identifier explicitly.

```tsx
const prefetchStory = useCallback(
  (id: number) => {
    return queryClient.prefetchQuery({
      queryKey: ["story", id],
      queryFn: () => getStoryById(id),
    });
  },
  [queryClient]
);
```

The story identifier becomes an explicit input.

This approach is useful when a shared callback prefetches different stories.

---

## 36. SignalBoard — TanStack Query Dependencies

TanStack Query query keys describe the identity of server-state data.

Consider:

```tsx
const repositoriesQuery = useQuery({
  queryKey: ["repositories", username],
  queryFn: () =>
    fetchRepositories(username, page, limit),
});
```

The query function depends on:

- username
- page
- limit

However, the query key does not include page or limit.

Different pages can incorrectly share the same cache identity.

Correct implementation:

```tsx
const repositoriesQuery = useQuery({
  queryKey: [
    "repositories",
    username,
    page,
    limit,
  ],
  queryFn: () =>
    fetchRepositories(username, page, limit),
});
```

This problem is related to dependency management, but it is not necessarily a stale closure.

It is primarily an incorrect query key design.

Every variable that determines the identity of fetched data should be represented in the query key.

---

## 37. Deriving Query Parameters from the Query Key

TanStack Query provides the query key through the query function context.

```tsx
const repositoriesQuery = useQuery({
  queryKey: [
    "repositories",
    username,
    page,
    limit,
  ] as const,

  queryFn: ({ queryKey, signal }) => {
    const [
      ,
      currentUsername,
      currentPage,
      currentLimit,
    ] = queryKey;

    return fetchRepositories(
      currentUsername,
      currentPage,
      currentLimit,
      signal
    );
  },
});
```

This implementation explicitly associates request parameters with the query's cache identity.

It also allows the fetcher to consume TanStack Query's AbortSignal.

Benefits include:

- Clear query dependencies.
- Consistent cache identity.
- Explicit request parameters.
- Reduced reliance on surrounding closures.
- Cancellation support when the fetcher consumes the signal.

The as const assertion preserves tuple information for TypeScript inference.

This reinforces concepts from the TypeScript Type Assertions article.

---

## 38. Stale Closures vs Stale Cached Data

These concepts must not be confused.

| Concept | Description |
|---|---|
| Stale closure | A callback uses values from an older lexical environment |
| Stale memoized result | A cached calculation no longer represents its intended inputs |
| Stale query data | Cached server data is considered eligible for revalidation |
| Incorrect query key | Different server-state inputs share an inappropriate cache identity |
| Race condition | Results depend incorrectly on operation ordering |

TanStack Query's staleTime controls when cached data becomes stale according to its freshness policy.

It does not change JavaScript closure behavior.

Increasing staleTime cannot fix a stale React callback.

Similarly, adding React effect dependencies cannot correct an improperly designed query key.

---

## 39. SignalBoard — Next.js Server and Client Boundaries

React client-side state, effects and browser event listeners belong in Client Components.

```tsx
"use client";

import {
  useEffect,
  useState,
} from "react";

export function DeveloperSearch() {
  const [username, setUsername] = useState("");

  useEffect(() => {
    console.log(username);
  }, [username]);

  return (
    <input
      value={username}
      onChange={(event) =>
        setUsername(event.target.value)
      }
    />
  );
}
```

Server Components can retrieve server-side data and compose Client Components.

```tsx
export default async function DevelopersPage() {
  const initialDeveloper =
    await getDeveloper("octocat");

  return (
    <DeveloperSearch
      initialDeveloper={initialDeveloper}
    />
  );
}
```

The DeveloperSearch component in this example would need to declare the corresponding serializable prop.

Architectural reminder:

A Client Component should not directly import a Server Component implementation into its client module graph.

A Server Component can compose server-rendered content and pass that content to a Client Component through children or another renderable prop.

Server-only data access modules should remain outside the client module graph.

JavaScript closures exist in both server and client environments.

However, React client state snapshots, effects and browser subscriptions introduce the particular stale closure scenarios discussed in this article.

---

## 40. React Strict Mode and Stale Closures

React Strict Mode performs additional development-only checks.

These can include:

- Additional component rendering.
- Additional effect setup and cleanup.
- Additional calls to state updater functions.

The purpose is to expose unsafe assumptions and missing cleanup.

Strict Mode does not cause the underlying stale closure problem.

Disabling Strict Mode may hide symptoms without correcting the implementation.

State updater functions must remain pure.

Incorrect:

```tsx
setCount((previous) => {
  sendAnalyticsEvent();

  return previous + 1;
});
```

Correct:

```tsx
function handleClick() {
  sendAnalyticsEvent();

  setCount((previous) => previous + 1);
}
```

Side effects should not be performed inside state updater functions.

---

## 41. The exhaustive-deps ESLint Rule

The React Hooks ESLint plugin provides the exhaustive-deps rule.

It checks whether reactive values referenced by hooks are represented in their dependency arrays.

Examples include:

- useEffect
- useCallback
- useMemo

Incorrect:

```tsx
useEffect(() => {
  console.log(username);
}, []);
```

The rule can identify username as a missing dependency.

Avoid suppressing the warning merely to prevent an effect from executing again.

```tsx
// eslint-disable-next-line react-hooks/exhaustive-deps
```

Instead, investigate why the dependency exists.

Possible solutions include:

- Adding the dependency.
- Using a functional state update.
- Moving a calculation outside the effect.
- Moving an effect-specific function inside the effect.
- Removing unnecessary effects.
- Using an Effect Event for non-reactive effect logic.
- Redesigning the operation.

The rule is a valuable safeguard, but it cannot detect every possible stale closure or incorrect application behavior.

---

## 42. Common Anti-Patterns

### 42.1 Empty Dependency Arrays Everywhere

```tsx
useCallback(() => {
  search(username);
}, []);
```

An empty dependency array does not make captured values current.

### 42.2 Disabling Dependency Warnings

Suppressing the linter can conceal incorrect synchronization.

### 42.3 Replacing All State with Refs

Refs do not request rendering and can cause the UI to become inconsistent with application data.

### 42.4 Assuming useCallback Always Improves Performance

Memoization introduces complexity and does not automatically improve application performance.

### 42.5 Assuming await Refreshes State

An asynchronous function retains its lexical environment across await.

### 42.6 Assuming AbortController Fixes Closures

Cancellation and lexical value capture are separate concerns.

### 42.7 Using Functional Updates with Other Stale Values

```tsx
setCount((previous) => previous + step);
```

The updater receives pending count state, but step still comes from the surrounding closure.

### 42.8 Treating Every Old Snapshot as Incorrect

Some operations must preserve their original inputs.

### 42.9 Using useEffectEvent to Hide Reactive Dependencies

Values that should trigger effect resynchronization must remain reactive.

### 42.10 Mutating State Objects

Mutating a captured object can undermine React's snapshot model and make application behavior difficult to reason about.

---

## 43. Debugging Stale Closures

### Step 1 — Identify the Incorrect Value

Determine which value is outdated.

Examples:

- username
- page
- searchTerm
- selectedStory
- count
- authentication information

### Step 2 — Identify the Callback

Determine where the outdated value is accessed.

Examples:

- Timer callback
- Event listener
- Effect
- Promise continuation
- Memoized callback

### Step 3 — Identify When the Callback Was Created

Determine which render established the callback.

### Step 4 — Identify Who Retains the Callback

Examples:

- Browser timer system
- Event target
- Subscription
- React memoization
- Third-party library

### Step 5 — Inspect Dependencies

Determine whether all required reactive values are declared.

### Step 6 — Identify the Intended Value

Should the callback use:

- The original render snapshot?
- The latest committed value?
- The pending state from React's update queue?
- An explicit function argument?

### Step 7 — Select the Appropriate Solution

Use dependencies, functional updates, refs, Effect Events or explicit parameters according to the requirement.

### Step 8 — Verify Cleanup

Ensure obsolete subscriptions, timers and asynchronous operations cannot produce unintended results.

---

## 44. Debugging with Browser Developer Tools

Consider:

```tsx
useEffect(() => {
  console.log("Effect setup:", username);

  const intervalId = setInterval(() => {
    console.log("Interval callback:", username);
  }, 1000);

  return () => {
    console.log("Effect cleanup:", username);

    clearInterval(intervalId);
  };
}, [username]);
```

Expected output after changing username:

```text
Effect setup: octocat
Interval callback: octocat
Effect cleanup: octocat
Effect setup: torvalds
Interval callback: torvalds
```

Set breakpoints inside:

- The component function.
- The effect setup.
- The interval callback.
- The effect cleanup.

Inspect the Scope panel in browser developer tools.

The Closure scope can reveal which username binding the callback accesses.

Comparing callback scopes across different executions helps explain why older callbacks continue accessing earlier values.

Remember that Strict Mode can produce additional development-only setup and cleanup logs.

---

## 45. Testing Stale Closures with Vitest

The following test verifies that a timer continues incrementing beyond the initial state.

### Component

```tsx
import { useEffect, useState } from "react";

export function IntervalCounter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount((previous) => previous + 1);
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return <p role="status">{count}</p>;
}
```

### Test

```tsx
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  act,
  cleanup,
  render,
  screen,
} from "@testing-library/react";

import { IntervalCounter } from "./interval-counter";

describe("IntervalCounter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();

    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("continues incrementing across timer executions", () => {
    render(<IntervalCounter />);

    expect(
      screen.getByRole("status").textContent
    ).toBe("0");

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(
      screen.getByRole("status").textContent
    ).toBe("3");
  });

  it("clears the interval when unmounted", () => {
    const { unmount } = render(
      <IntervalCounter />
    );

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
```

The first test detects incorrect closure behavior.

The second test verifies effect cleanup.

These tests require React Testing Library and an appropriate DOM test environment.

---

## 46. Testing the Latest Prop Value

### Component

```tsx
export function DeveloperListener({
  username,
  onLog,
}: {
  username: string;
  onLog: (username: string) => void;
}) {
  useEffect(() => {
    const intervalId = setInterval(() => {
      onLog(username);
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [username, onLog]);

  return null;
}
```

### Test

```tsx
it("uses the updated username after rerendering", () => {
  const onLog = vi.fn();

  const { rerender } = render(
    <DeveloperListener
      username="octocat"
      onLog={onLog}
    />
  );

  act(() => {
    vi.advanceTimersByTime(1000);
  });

  expect(onLog).toHaveBeenLastCalledWith(
    "octocat"
  );

  rerender(
    <DeveloperListener
      username="torvalds"
      onLog={onLog}
    />
  );

  act(() => {
    vi.advanceTimersByTime(1000);
  });

  expect(onLog).toHaveBeenLastCalledWith(
    "torvalds"
  );

  expect(onLog).toHaveBeenCalledTimes(2);
});
```

This test verifies that changing a prop establishes the appropriate updated synchronization.

It assumes the same fake-timer setup and cleanup configuration from the preceding test suite.

---

## 47. Performance Considerations

Correctness should come before memoization.

Potential performance considerations include:

- Recreating expensive subscriptions.
- Reconnecting WebSocket connections.
- Reinitializing third-party libraries.
- Restarting timers unnecessarily.
- Recalculating expensive derived values.
- Passing unstable callbacks to memoized children.

Adding a dependency is not automatically a performance problem.

Creating a new function during rendering is not automatically expensive.

The cost depends on what happens because the function or dependency changes.

Use React DevTools Profiler and appropriate browser performance tools to investigate measurable performance problems.

Avoid introducing refs or complex memoization merely to eliminate ordinary function creation.

---

## 48. Engineering Decision Guide

Ask the following questions:

### Does the operation require the original value?

Preserve the render snapshot.

### Does the next state depend on previous state?

Use a functional state update.

### Should changing a value restart synchronization?

Declare the value as an effect dependency.

### Does an external integration need a recent value without resubscribing?

Consider a synchronized ref.

### Does non-reactive effect logic require the latest committed value?

Consider useEffectEvent when supported.

### Does a function unnecessarily depend on surrounding state?

Consider accepting the value as an explicit parameter.

### Can an asynchronous operation become obsolete?

Use cleanup, cancellation or an appropriate server-state library.

### Does a callback need stable identity for a demonstrated reason?

Consider useCallback with correct dependencies.

---

## 49. Senior-Level Interview Questions and Answers

### Question 1

What is a stale closure in React?

Answer:

A stale closure occurs when a retained callback accesses values from an earlier lexical environment or render snapshot when the intended behavior requires newer values.

### Question 2

Why does React make stale closures particularly noticeable?

Answer:

Every execution of a function component creates a new lexical environment. Previously created callbacks can continue accessing the bindings from earlier executions.

### Question 3

Do JavaScript closures capture values or variables?

Answer:

Closures retain access to lexical bindings. Those bindings may be mutable. React state bindings are render-specific, which is why older callbacks can observe earlier state snapshots.

### Question 4

Why does an interval using setCount(count + 1) sometimes stop at 1?

Answer:

If the interval captures the initial count of 0, every execution requests the value 1.

### Question 5

How does a functional state update solve this problem?

Answer:

React supplies the pending state to the updater function, eliminating the need to read count from the surrounding render snapshot.

### Question 6

Does a functional state update solve stale props?

Answer:

No. It provides pending state for the state variable being updated. Other captured props and state values still require appropriate handling.

### Question 7

Can useCallback introduce stale closures?

Answer:

Yes. Missing dependencies can cause React to reuse a callback that references older render values.

### Question 8

Does useCallback guarantee that a callback always accesses the latest state?

Answer:

No. It memoizes function identity according to its dependencies.

### Question 9

What is the difference between stale closures and stale memoized values?

Answer:

A stale closure involves a retained function accessing older bindings. A stale memoized value involves reusing a previously calculated result when its intended inputs have changed.

### Question 10

Why can a ref help solve stale closures?

Answer:

A callback can retain a stable ref object and access its mutable current property when it executes.

### Question 11

Why should refs not replace all state?

Answer:

Ref mutations do not request rendering and therefore cannot reliably represent reactive UI state.

### Question 12

What happens to captured values after await?

Answer:

The function resumes using its existing lexical environment. Await does not replace captured values with values from a newer React render.

### Question 13

What is the difference between a stale closure and a race condition?

Answer:

A stale closure concerns captured values. A race condition concerns incorrect behavior resulting from operation timing or ordering.

### Question 14

How does the ignore-variable cleanup pattern work?

Answer:

Each effect execution has its own lexical binding. Cleanup updates the binding belonging to the obsolete execution, and its asynchronous callback observes that updated binding.

### Question 15

Does AbortController solve stale closures?

Answer:

No. It provides cancellation signaling to supported operations. Correct closure dependencies remain a separate responsibility.

### Question 16

What is useEffectEvent?

Answer:

It is a React API for extracting non-reactive effect logic that needs access to the latest committed props and state without causing the surrounding effect to resynchronize.

### Question 17

When is an older render snapshot desirable?

Answer:

When an operation must preserve the values associated with its original invocation, such as submitted form data or request parameters.

### Question 18

Does TanStack Query staleTime affect stale closures?

Answer:

No. StaleTime describes cached server-data freshness, not JavaScript lexical environments.

### Question 19

Why is exhaustive-deps important?

Answer:

It helps identify missing reactive dependencies that can cause incorrect effect synchronization or memoization.

### Question 20

How would you debug a stale closure?

Answer:

Identify the outdated value, locate the callback, determine which render created it, inspect its lexical scope and dependencies, and determine whether the operation requires an original snapshot or a newer value.

---

## 50. Practical Exercises

### Exercise 1 — Predict the Output

```tsx
const [count, setCount] = useState(0);

function handleClick() {
  setTimeout(() => {
    console.log(count);
  }, 2000);

  setCount(count + 1);
}
```

Questions:

- What does the timer log after the first click?
- What does the component display?
- Why are the values different?

### Exercise 2 — Repair the Interval

```tsx
useEffect(() => {
  const id = setInterval(() => {
    setCount(count + 1);
  }, 1000);

  return () => clearInterval(id);
}, []);
```

Fix the implementation without recreating the interval every time count changes.

### Exercise 3 — Identify the Remaining Dependency

```tsx
useEffect(() => {
  const id = setInterval(() => {
    setCount((previous) => previous + step);
  }, 1000);

  return () => clearInterval(id);
}, []);
```

Explain why the functional update does not completely solve the problem.

### Exercise 4 — Repair a Memoized Callback

```tsx
const search = useCallback(() => {
  return fetchDeveloper(username);
}, []);
```

Provide two solutions:

- A dependency-based solution.
- An explicit-parameter solution.

### Exercise 5 — Repair a Memoized Calculation

```tsx
const filtered = useMemo(() => {
  return repositories.filter((repository) =>
    repository.name.includes(searchTerm)
  );
}, [repositories]);
```

Identify the missing dependency and explain the observable problem.

### Exercise 6 — Implement a Stable Event Listener

Create a component that registers a keyboard event listener.

Requirements:

- Register the listener once per mount.
- Read the latest committed search term after synchronization.
- Remove the listener during cleanup.
- Explain why a ref is useful.

### Exercise 7 — Distinguish Two Problems

Create two asynchronous requests that complete in a different order from their initiation order.

Explain whether the resulting bug is a stale closure, a race condition or both.

### Exercise 8 — Repair Pagination

Implement Previous and Next page handlers using functional state updates.

Ensure the page never becomes less than 1.

### Exercise 9 — Repair a Query Key

```tsx
useQuery({
  queryKey: ["repositories", username],
  queryFn: () =>
    fetchRepositories(username, page, limit),
});
```

Identify why different pages can share the same cache entry.

Provide a corrected query key.

### Exercise 10 — Separate Effect Responsibilities

Implement a connection that:

- Reconnects when roomId changes.
- Uses the latest theme for notifications.
- Does not reconnect when only theme changes.

Use useEffectEvent if supported by the installed React version.

### Exercise 11 — Write a Regression Test

Write a Vitest test that fails when an interval captures the initial count and passes when a functional state update is used.

### Exercise 12 — Intentional Snapshot Behavior

Create an asynchronous form submission operation.

Demonstrate why preserving the original submitted value is preferable to reading the latest input value after the operation completes.

---

## 51. Key Takeaways

- Closures retain access to lexical bindings.
- Every React render creates a new lexical environment.
- React state behaves as a render snapshot.
- Previously created callbacks can retain earlier render values.
- State setters do not mutate the currently executing render.
- Functional updates provide pending state to updater functions.
- Functional updates do not automatically refresh unrelated captured values.
- Effects require accurate reactive dependencies.
- useCallback memoizes function identity, not state freshness.
- useMemo memoizes calculated values.
- Refs provide persistent mutable containers.
- Effect Events separate reactive synchronization from non-reactive effect logic.
- Cleanup prevents obsolete effects from continuing unintended work.
- Race conditions and stale closures are related but distinct.
- TanStack Query cache freshness is not JavaScript closure freshness.
- Correct query keys describe server-state identity.
- Not every older snapshot represents a bug.
- Correctness should precede performance optimization.

---

## 52. Related Engineering Patterns

### JavaScript

- [Scope](../javascript/scope.md)
- [Closures](../javascript/closures.md)
- [Event Loop](../javascript/event-loop.md)
- [Promises](../javascript/promises.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Error Handling](../javascript/error-handling.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Type Assertions](../typescript/type-assertions.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Effect Cleanup](effect-cleanup.md)
- [Custom Hooks](custom-hooks.md)
- [Memoization](memoization.md)
- [Component Composition](component-composition.md)

---

## 53. Official Documentation

- [State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
- [Removing Effect Dependencies](https://react.dev/learn/removing-effect-dependencies)
- [Separating Events from Effects](https://react.dev/learn/separating-events-from-effects)
- [useEffect](https://react.dev/reference/react/useEffect)
- [useCallback](https://react.dev/reference/react/useCallback)
- [useMemo](https://react.dev/reference/react/useMemo)
- [useRef](https://react.dev/reference/react/useRef)
- [useEffectEvent](https://react.dev/reference/react/useEffectEvent)
- [exhaustive-deps](https://react.dev/reference/eslint-plugin-react-hooks/lints/exhaustive-deps)
- [MDN JavaScript Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)
- [TanStack Query Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [TanStack Query Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)

---

## 54. Knowledge Checklist

- [ ] Explain JavaScript closures.
- [ ] Explain React render snapshots.
- [ ] Distinguish lexical bindings from frozen values.
- [ ] Identify stale closures in timers.
- [ ] Identify stale closures in event handlers.
- [ ] Identify missing effect dependencies.
- [ ] Explain functional state updates.
- [ ] Explain React's state update queue.
- [ ] Identify stale values in useCallback.
- [ ] Identify stale values in useMemo.
- [ ] Explain persistent ref objects.
- [ ] Explain useEffectEvent.
- [ ] Distinguish reactive and non-reactive effect logic.
- [ ] Explain closure behavior across await.
- [ ] Distinguish stale closures from race conditions.
- [ ] Explain the ignore-variable cleanup pattern.
- [ ] Explain AbortController limitations.
- [ ] Implement a debounced value hook.
- [ ] Identify stale closures in custom hooks.
- [ ] Apply functional updates to pagination.
- [ ] Apply immutable bookmark updates.
- [ ] Design correct TanStack Query keys.
- [ ] Distinguish stale query data from stale closures.
- [ ] Explain exhaustive-deps warnings.
- [ ] Debug captured values using developer tools.
- [ ] Write regression tests for stale closures.
- [ ] Recognize intentional render snapshot behavior.
- [ ] Select the appropriate stale closure solution.

---
