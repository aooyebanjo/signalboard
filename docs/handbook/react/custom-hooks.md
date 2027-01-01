
# React Custom Hooks

[← Back to Handbook](../README.md)

---

## 1. Article Information

| Property | Description |
|---|---|
| Category | React |
| Topic | Custom Hooks |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | JavaScript Closures, Pure Functions, TypeScript Generics, Controlled Components, Derived State, Effect Cleanup, Stale Closures |
| Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query, Vitest |

---

## 2. What Is a Custom Hook?

A custom hook is a JavaScript or TypeScript function that follows React's hook conventions and encapsulates reusable logic involving React hooks.

Custom hooks allow developers to extract stateful behavior from components without extracting their presentation.

A custom hook can encapsulate:

- State management
- Effects
- Subscriptions
- Event listeners
- Asynchronous operations
- Browser integrations
- Server-state queries
- Form behavior
- Pagination
- Debouncing
- Reusable application workflows

A custom hook does not need to return JSX.

It can return values, functions, objects, tuples or nothing.

Example:

```tsx
import { useState } from "react";

export function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);

  function increment() {
    setCount((previous) => previous + 1);
  }

  function decrement() {
    setCount((previous) => previous - 1);
  }

  return {
    count,
    increment,
    decrement,
  };
}
```

A component can consume the hook:

```tsx
function Counter() {
  const {
    count,
    increment,
    decrement,
  } = useCounter(0);

  return (
    <>
      <p>{count}</p>

      <button onClick={increment}>
        Increment
      </button>

      <button onClick={decrement}>
        Decrement
      </button>
    </>
  );
}
```

The component is responsible for presentation.

The custom hook is responsible for reusable counter behavior.

---

## 3. Why Custom Hooks Exist

Before extracting reusable logic, multiple components may contain similar implementations.

```tsx
function ComponentA() {
  const [isOpen, setIsOpen] = useState(false);

  function toggle() {
    setIsOpen((previous) => !previous);
  }

  return (
    <button onClick={toggle}>
      {isOpen ? "Close" : "Open"}
    </button>
  );
}
```

Another component might implement the same behavior.

```tsx
function ComponentB() {
  const [isOpen, setIsOpen] = useState(false);

  function toggle() {
    setIsOpen((previous) => !previous);
  }

  return (
    <button onClick={toggle}>
      {isOpen ? "Hide" : "Show"}
    </button>
  );
}
```

The presentation differs.

The stateful behavior is identical.

Extracting the behavior:

```tsx
export function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);

  function toggle() {
    setValue((previous) => !previous);
  }

  return {
    value,
    toggle,
  };
}
```

The components become:

```tsx
function ComponentA() {
  const { value, toggle } = useToggle();

  return (
    <button onClick={toggle}>
      {value ? "Close" : "Open"}
    </button>
  );
}
```

```tsx
function ComponentB() {
  const { value, toggle } = useToggle();

  return (
    <button onClick={toggle}>
      {value ? "Hide" : "Show"}
    </button>
  );
}
```

Benefits include:

- Reduced duplication
- Separation of concerns
- Consistent behavior
- Improved maintainability
- Reusable stateful logic
- More focused components
- Easier behavioral testing

Custom hooks are an abstraction mechanism.

They should improve the application's architecture rather than merely reduce the number of lines inside a component.

---

## 4. Custom Hooks Share Logic, Not State

Consider:

```tsx
function Dashboard() {
  const firstCounter = useCounter(0);
  const secondCounter = useCounter(0);

  return (
    <>
      <button onClick={firstCounter.increment}>
        First: {firstCounter.count}
      </button>

      <button onClick={secondCounter.increment}>
        Second: {secondCounter.count}
      </button>
    </>
  );
}
```

Both hook calls execute the same implementation.

However, each call has independent React state.

```text
Dashboard
    |
    |--- useCounter() instance A
    |       count = 0
    |
    |--- useCounter() instance B
            count = 0
```

Incrementing instance A does not increment instance B.

React associates hook state with the consuming component instance and the position of the hook call.

The custom hook implementation itself does not own a global state container.

This distinction is essential:

- Reusing a custom hook reuses its logic.
- Sharing state requires an appropriate shared state owner or external store.

Examples of shared state mechanisms include:

- Lifting state up
- React Context
- External stores
- TanStack Query's shared query cache

A custom hook can provide access to these shared mechanisms, but the hook itself is not what makes the state shared.

---

## 5. How Custom Hooks Execute

A custom hook is executed during the rendering of its consuming component.

```tsx
function useCounter(initialValue = 0) {
  console.log("Custom hook executed");

  const [count, setCount] = useState(initialValue);

  return {
    count,
    setCount,
  };
}
```

```tsx
function Counter() {
  console.log("Component rendered");

  const { count, setCount } = useCounter();

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
```

Conceptual output:

```text
Initial render:
Component rendered
Custom hook executed

After clicking:
Component rendered
Custom hook executed
```

The custom hook function executes again when its consuming component renders.

However, React preserves the state associated with its useState call.

A custom hook does not create an independent component lifecycle.

Its effects and state participate in the lifecycle of the component that consumes it.

---

## 6. How React Associates State with Hook Calls

Consider:

```tsx
function useCounter() {
  const [count, setCount] = useState(0);

  return {
    count,
    setCount,
  };
}

function Dashboard() {
  const first = useCounter();
  const second = useCounter();

  const [name, setName] = useState("");

  return null;
}
```

Conceptually, React encounters the following state hook calls:

```text
Hook position 1: first counter state
Hook position 2: second counter state
Hook position 3: name state
```

Custom hooks do not introduce a separate component identity.

Their internal hook calls participate in the consuming component's hook sequence.

React relies on consistent hook ordering across renders.

This is one of the reasons the Rules of Hooks exist.

The hook-position representation is a conceptual explanation rather than a guarantee about React's internal data structures.

---

## 7. Rules of Hooks

### 7.1 Call Hooks at the Top Level

Incorrect:

```tsx
function Dashboard({ enabled }: { enabled: boolean }) {
  if (enabled) {
    const counter = useCounter();
  }

  return null;
}
```

The hook call is conditional.

If enabled changes, the hook sequence can change between renders.

Correct:

```tsx
function Dashboard({ enabled }: { enabled: boolean }) {
  const counter = useCounter();

  if (!enabled) {
    return null;
  }

  return <p>{counter.count}</p>;
}
```

### 7.2 Do Not Call Hooks Inside Loops

Incorrect:

```tsx
for (const item of items) {
  const result = useItem(item.id);
}
```

The number of hook calls could change between renders.

A possible solution is to extract a component:

```tsx
function Item({ id }: { id: string }) {
  const result = useItem(id);

  return <p>{result.name}</p>;
}
```

```tsx
function ItemList({ items }: { items: ItemData[] }) {
  return (
    <>
      {items.map((item) => (
        <Item key={item.id} id={item.id} />
      ))}
    </>
  );
}
```

Each Item component has its own hook sequence.

For multiple dynamic server-state queries, TanStack Query's useQueries may also be appropriate.

### 7.3 Do Not Call Hooks Inside Event Handlers

Incorrect:

```tsx
function handleClick() {
  const result = useDeveloper("octocat");
}
```

Correct:

```tsx
function DeveloperSearch() {
  const [username, setUsername] = useState("");

  const developerQuery = useDeveloper(username);

  function handleClick() {
    setUsername("octocat");
  }

  return (
    <button onClick={handleClick}>
      Search
    </button>
  );
}
```

The hook is declared during rendering.

The event handler changes the input that controls the hook.

### 7.4 Call Hooks Only from React Functions

Hooks should be called from:

- React function components
- Other custom hooks

They should not be called from ordinary utility functions, class methods or arbitrary asynchronous callbacks.

React's special use API has different conditional-call rules, but those exceptions do not apply to ordinary hooks or custom hooks.

---

## 8. Conditional Behavior Inside Custom Hooks

Calling a hook conditionally is incorrect.

Implementing conditional behavior inside a hook is valid.

Incorrect:

```tsx
if (enabled) {
  useWindowResize(onResize);
}
```

Correct:

```tsx
useWindowResize(onResize, enabled);
```

Hook implementation:

```tsx
function useWindowResize(
  onResize: () => void,
  enabled: boolean
) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener(
        "resize",
        onResize
      );
    };
  }, [enabled, onResize]);
}
```

The useEffect call remains unconditional.

The effect's behavior is conditional.

This pattern is particularly useful when designing reusable subscriptions and data-fetching hooks.

---

## 9. Custom Hook Naming Conventions

Custom hook names should begin with use followed by an uppercase letter.

Examples:

```text
useCounter
useToggle
usePagination
useDebouncedValue
useDeveloper
useStories
useLocalStorage
useWindowSize
```

The naming convention communicates that the function follows React's hook rules.

It also enables React Hooks linting tools to recognize hook usage.

Incorrect naming:

```tsx
function getCounter() {
  const [count, setCount] = useState(0);

  return { count, setCount };
}
```

Correct naming:

```tsx
function useCounter() {
  const [count, setCount] = useState(0);

  return { count, setCount };
}
```

Do not add the use prefix to an ordinary utility function simply because it is called from a React component.

---

## 10. Custom Hooks vs Utility Functions

Consider a filtering operation.

```typescript
export function filterRepositories(
  repositories: Repository[],
  searchTerm: string
): Repository[] {
  const normalizedSearch = searchTerm
    .trim()
    .toLowerCase();

  return repositories.filter((repository) =>
    repository.name
      .toLowerCase()
      .includes(normalizedSearch)
  );
}
```

This function does not require React.

It is a pure utility function.

It can be used in:

- React components
- Server Components
- API routes
- Node.js scripts
- Unit tests
- Other utility functions

There is no need to name it useFilteredRepositories.

A custom hook becomes appropriate when the abstraction involves React-specific behavior.

```tsx
export function useRepositorySearch(
  repositories: Repository[]
) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRepositories =
    filterRepositories(repositories, searchTerm);

  return {
    searchTerm,
    setSearchTerm,
    filteredRepositories,
  };
}
```

The custom hook manages search state.

The utility function performs the pure calculation.

This is a useful separation of responsibilities.

| Characteristic | Utility Function | Custom Hook |
|---|---|---|
| Requires React | No | Usually yes |
| Can call React hooks | No | Yes |
| Can be called conditionally | Yes | Generally no |
| Can manage React state | No | Yes |
| Can manage effects | No | Yes |
| Can perform pure calculations | Yes | Yes |
| Can be used in ordinary server-side code | Yes | Depends on its React APIs |

Engineering principle:

Prefer ordinary functions for ordinary calculations.

Use custom hooks when reusable logic genuinely depends on React behavior.

---

## 11. Designing a Custom Hook API

A custom hook has an API just like any other reusable abstraction.

Its API includes:

- Input parameters
- Configuration options
- Returned values
- Returned functions
- Default behavior
- Error behavior
- Lifecycle expectations

Consider:

```tsx
const {
  page,
  nextPage,
  previousPage,
  reset,
} = usePagination();
```

A consumer should be able to understand the hook's purpose without inspecting every internal implementation detail.

A well-designed hook should have:

- A clear responsibility
- Predictable inputs
- Meaningful return values
- Appropriate TypeScript types
- Minimal unnecessary configuration
- Documented behavior

Avoid exposing internal implementation details unless consumers genuinely need them.

---

## 12. Returning Objects vs Tuples

### 12.1 Object Return Values

```tsx
function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);

  function toggle() {
    setValue((previous) => !previous);
  }

  function enable() {
    setValue(true);
  }

  function disable() {
    setValue(false);
  }

  return {
    value,
    toggle,
    enable,
    disable,
  };
}
```

Usage:

```tsx
const {
  value: isSidebarOpen,
  toggle: toggleSidebar,
  disable: closeSidebar,
} = useToggle();
```

Object returns are useful when:

- Several values are returned.
- Consumers need descriptive property names.
- Consumers may use only some returned values.
- The hook may evolve over time.

### 12.2 Tuple Return Values

```tsx
function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);

  function toggle() {
    setValue((previous) => !previous);
  }

  return [value, toggle] as const;
}
```

Usage:

```tsx
const [isOpen, toggleOpen] = useToggle();
```

Tuple returns are useful when:

- The API contains a small number of related values.
- Consumers frequently rename the returned values.
- The abstraction resembles useState.

The as const assertion preserves tuple information.

Without an appropriate tuple type, TypeScript may infer an array containing a union of the returned element types.

This reinforces the TypeScript Type Assertions article.

---

## 13. Designing Explicit Return Types

Consider:

```tsx
interface UseToggleResult {
  value: boolean;
  toggle: () => void;
  enable: () => void;
  disable: () => void;
}
```

```tsx
export function useToggle(
  initialValue = false
): UseToggleResult {
  const [value, setValue] = useState(initialValue);

  return {
    value,

    toggle: () => {
      setValue((previous) => !previous);
    },

    enable: () => {
      setValue(true);
    },

    disable: () => {
      setValue(false);
    },
  };
}
```

Explicit return types can be useful for:

- Public library APIs
- Shared application abstractions
- Documenting contracts
- Preventing accidental API changes
- Complex generic hooks

However, TypeScript inference is often sufficient for small internal hooks.

Avoid unnecessary type annotations when inference already communicates the contract clearly.

---

## 14. Initial Values vs Reactive Inputs

Consider:

```tsx
function useCounter(initialValue: number) {
  const [count, setCount] = useState(initialValue);

  return {
    count,
    setCount,
  };
}
```

Usage:

```tsx
const counter = useCounter(initialCount);
```

If initialCount changes after mounting, count does not automatically reset.

The initialValue argument initializes state.

It is not a continuously synchronized input.

This follows the behavior of useState.

An incorrect assumption is that passing a new initial value automatically updates existing state.

Possible approaches include:

- Treat the input as an initial value only.
- Provide an explicit reset operation.
- Lift state to the parent.
- Design a controlled hook API.
- Reset the consuming component using an appropriate key.

Do not automatically add an effect to synchronize every changing input with internal state.

That can introduce redundant state and synchronization problems.

This reinforces the Controlled Components and Derived State articles.

---

## 15. Generic Custom Hooks

TypeScript generics allow a hook to preserve the types of its inputs and outputs.

Consider:

```tsx
export function usePrevious<T>(value: T) {
  const previous = useRef<T | undefined>(
    undefined
  );

  useEffect(() => {
    previous.current = value;
  }, [value]);

  return previous;
}
```

This version returns a ref that is synchronized after rendering.

Consumers can access the last synchronized value from event handlers or effects.

Avoid reading ref.current during rendering as a general pattern.

For rendered historical values, prefer a design that represents the necessary history in React state.

Another example is a generic list-management hook.

```tsx
export function useList<T>(
  initialItems: readonly T[] = []
) {
  const [items, setItems] = useState<T[]>(
    () => [...initialItems]
  );

  function add(item: T) {
    setItems((previous) => [
      ...previous,
      item,
    ]);
  }

  function removeAt(index: number) {
    setItems((previous) =>
      previous.filter(
        (_, currentIndex) =>
          currentIndex !== index
      )
    );
  }

  function clear() {
    setItems([]);
  }

  return {
    items,
    add,
    removeAt,
    clear,
  };
}
```

Usage:

```tsx
const numbers = useList<number>([1, 2, 3]);

numbers.add(4);
```

```tsx
const names = useList<string>(["Alice"]);

names.add("Bob");
```

TypeScript preserves the relationship between the item type and the add function.

Incorrect:

```tsx
numbers.add("four");
```

TypeScript reports an error.

This demonstrates reusable behavior without sacrificing type safety.

---

## 16. Generic Constraints in Custom Hooks

Sometimes a hook requires its generic type to contain particular properties.

```tsx
interface Identifiable {
  id: string;
}
```

```tsx
export function useSelection<
  T extends Identifiable
>(items: readonly T[]) {
  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selectedItem =
    items.find(
      (item) => item.id === selectedId
    ) ?? null;

  function select(id: string) {
    setSelectedId(id);
  }

  function clearSelection() {
    setSelectedId(null);
  }

  return {
    selectedId,
    selectedItem,
    select,
    clearSelection,
  };
}
```

The generic constraint guarantees that every item has an id property.

The hook stores only selectedId.

The selectedItem is derived from the current items and selectedId.

This avoids maintaining duplicate state.

Concepts reinforced:

- Generic constraints
- Array transformations
- Derived state
- Single source of truth
- Type safety

If an item disappears from the list, selectedItem becomes null.

Whether selectedId should also be cleared depends on the application's requirements.

---

## 17. Lazy State Initialization

Consider:

```tsx
function useExpensiveState() {
  const [value, setValue] = useState(
    calculateExpensiveInitialValue()
  );

  return { value, setValue };
}
```

JavaScript evaluates calculateExpensiveInitialValue whenever the custom hook executes.

React only uses the initial result when initializing the state.

A better implementation is:

```tsx
function useExpensiveState() {
  const [value, setValue] = useState(
    () => calculateExpensiveInitialValue()
  );

  return { value, setValue };
}
```

React calls the initializer when initializing the state rather than evaluating it during every ordinary render.

The initializer must remain pure.

React Strict Mode may call initializer functions more than once during development to detect accidental impurities.

Lazy initialization should not perform network requests, subscriptions or other side effects.

---

## 18. Custom Hooks and Derived State

Incorrect:

```tsx
function useRepositorySearch(
  repositories: Repository[]
) {
  const [searchTerm, setSearchTerm] = useState("");

  const [filteredRepositories, setFilteredRepositories] =
    useState<Repository[]>([]);

  useEffect(() => {
    setFilteredRepositories(
      repositories.filter((repository) =>
        repository.name.includes(searchTerm)
      )
    );
  }, [repositories, searchTerm]);

  return {
    searchTerm,
    setSearchTerm,
    filteredRepositories,
  };
}
```

The hook stores information that can be calculated from existing inputs.

This introduces:

- Redundant state
- Additional synchronization
- Additional renders
- Potential temporary inconsistencies

Correct:

```tsx
function useRepositorySearch(
  repositories: Repository[]
) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRepositories =
    repositories.filter((repository) =>
      repository.name.includes(searchTerm)
    );

  return {
    searchTerm,
    setSearchTerm,
    filteredRepositories,
  };
}
```

If profiling demonstrates that filtering is expensive, useMemo may be appropriate.

```tsx
const filteredRepositories = useMemo(
  () =>
    repositories.filter((repository) =>
      repository.name.includes(searchTerm)
    ),
  [repositories, searchTerm]
);
```

Memoization is an optimization.

It is not required to make derived state correct.

---

## 19. Custom Hooks and Effect Cleanup

Custom hooks are useful for encapsulating external synchronization.

Consider a browser event listener.

```tsx
export function useWindowResize(
  onResize: () => void
) {
  useEffect(() => {
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener(
        "resize",
        onResize
      );
    };
  }, [onResize]);
}
```

The hook manages:

- Listener registration
- Listener removal
- Dependency changes
- Component unmounting

The consuming component does not need to duplicate this lifecycle logic.

However, the effect still belongs to the consuming component's lifecycle.

Extracting the effect into a custom hook does not eliminate the need for cleanup.

---

## 20. A Generic useEventListener Hook

```tsx
export function useWindowEvent<
  K extends keyof WindowEventMap
>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  enabled = true
) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    window.addEventListener(
      eventName,
      handler
    );

    return () => {
      window.removeEventListener(
        eventName,
        handler
      );
    };
  }, [eventName, handler, enabled]);
}
```

Usage:

```tsx
function KeyboardShortcut() {
  useWindowEvent("keydown", (event) => {
    console.log(event.key);
  });

  return null;
}
```

TypeScript infers KeyboardEvent from the event name.

Another example:

```tsx
useWindowEvent("click", (event) => {
  console.log(event.clientX);
});
```

TypeScript infers the appropriate mouse event type.

This implementation reinforces:

- Generics
- Generic constraints
- keyof
- Indexed access types
- Effect dependencies
- Effect cleanup

An inline handler receives a new identity during each render, so the effect may remove and register the listener again.

That is not automatically incorrect.

Whether stable listener registration is necessary depends on the integration.

---

## 21. Stable Event Subscriptions with Effect Events

When supported by the installed React version, useEffectEvent can separate subscription lifecycle from non-reactive callback logic.

```tsx
import {
  useEffect,
  useEffectEvent,
} from "react";

export function useWindowEvent<
  K extends keyof WindowEventMap
>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  enabled = true
) {
  const onEvent = useEffectEvent(handler);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    function listener(event: WindowEventMap[K]) {
      onEvent(event);
    }

    window.addEventListener(
      eventName,
      listener
    );

    return () => {
      window.removeEventListener(
        eventName,
        listener
      );
    };
  }, [eventName, enabled]);
}
```

The subscription lifecycle depends on eventName and enabled.

The Effect Event accesses the latest committed handler.

This avoids recreating the subscription merely because the handler identity changes.

Use this approach only when changing the handler should not cause the subscription itself to resynchronize.

useEffectEvent is available as a stable API in React 19.2 and later compatible versions.

Projects using older React versions can use a dependency-based implementation or an appropriate synchronized-ref pattern.

---

## 22. Custom Hooks and Stale Closures

Custom hooks are not immune to stale closures.

Incorrect:

```tsx
function useSearch(username: string) {
  const search = useCallback(() => {
    return fetchDeveloper(username);
  }, []);

  return search;
}
```

The callback captures the initial username.

Correct:

```tsx
function useSearch(username: string) {
  const search = useCallback(() => {
    return fetchDeveloper(username);
  }, [username]);

  return search;
}
```

Another design makes username an explicit parameter.

```tsx
function useSearch() {
  const search = useCallback(
    (username: string) => {
      return fetchDeveloper(username);
    },
    []
  );

  return search;
}
```

However, the second implementation may not need to be a custom hook at all.

If no React-specific behavior or meaningful memoization requirement exists, an ordinary fetchDeveloper utility may be sufficient.

Do not introduce a hook merely to wrap a function in useCallback.

---

## 23. Functional State Updates in Custom Hooks

Incorrect:

```tsx
function useCounter() {
  const [count, setCount] = useState(0);

  const increment = useCallback(() => {
    setCount(count + 1);
  }, []);

  return {
    count,
    increment,
  };
}
```

Correct:

```tsx
function useCounter() {
  const [count, setCount] = useState(0);

  const increment = useCallback(() => {
    setCount((previous) => previous + 1);
  }, []);

  return {
    count,
    increment,
  };
}
```

The updater function removes the need to capture count.

The increment callback can retain a stable identity without accessing stale count state.

Functional updates are particularly useful in hooks that expose operations such as:

- Increment
- Decrement
- Toggle
- Add item
- Remove item
- Next page
- Previous page

State updater functions must remain pure.

---

## 24. Building a Generic useDebouncedValue Hook

```tsx
import {
  useEffect,
  useState,
} from "react";

export function useDebouncedValue<T>(
  value: T,
  delay: number = 300
): T {
  const [debouncedValue, setDebouncedValue] =
    useState<T>(() => value);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedValue(() => value);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

Usage:

```tsx
function SearchInput() {
  const [searchTerm, setSearchTerm] =
    useState("");

  const debouncedSearchTerm =
    useDebouncedValue(searchTerm, 500);

  return (
    <>
      <input
        value={searchTerm}
        onChange={(event) =>
          setSearchTerm(event.target.value)
        }
      />

      <p>{debouncedSearchTerm}</p>
    </>
  );
}
```

The input updates immediately.

The debounced value updates after the input remains unchanged for the configured delay.

Every new value causes the previous timer to be cleared.

The hook combines:

- Generics
- Closures
- Effects
- Cleanup
- Timers
- State management

The function wrappers passed to useState and setDebouncedValue allow the generic value itself to be a function without React interpreting that value as an initializer or updater.

For object inputs, dependency changes are determined by identity rather than deep equality.

---

## 25. Debounced Values vs Debounced Callbacks

A debounced value delays the propagation of a value.

```tsx
const debouncedSearchTerm =
  useDebouncedValue(searchTerm, 500);
```

A debounced callback delays the execution of an operation.

```tsx
debouncedSearch(searchTerm);
```

| Debounced Value | Debounced Callback |
|---|---|
| Returns a delayed value | Returns or provides a delayed function |
| Useful for query inputs | Useful for imperative operations |
| Integrates naturally with rendering | Integrates naturally with events |
| Often uses state and effects | Often uses timers and refs |

For TanStack Query search inputs, a debounced value is often a straightforward solution.

For saving drafts or responding to repeated browser events, a debounced callback may be more appropriate.

Both designs require correct cleanup and closure handling.

---

## 26. Building a Reusable usePagination Hook

```tsx
import { useState } from "react";

interface PaginationOptions {
  initialPage?: number;
}

export function usePagination(
  {
    initialPage = 1,
  }: PaginationOptions = {}
) {
  const [page, setPage] = useState(() =>
    Number.isSafeInteger(initialPage)
      ? Math.max(1, initialPage)
      : 1
  );

  function nextPage() {
    setPage((previous) => previous + 1);
  }

  function previousPage() {
    setPage((previous) =>
      Math.max(1, previous - 1)
    );
  }

  function goToPage(nextPageNumber: number) {
    if (
      !Number.isSafeInteger(nextPageNumber) ||
      nextPageNumber < 1
    ) {
      return;
    }

    setPage(nextPageNumber);
  }

  function reset() {
    setPage(1);
  }

  return {
    page,
    nextPage,
    previousPage,
    goToPage,
    reset,
    canGoPrevious: page > 1,
  };
}
```

Usage:

```tsx
const {
  page,
  nextPage,
  previousPage,
  canGoPrevious,
} = usePagination();
```

The hook encapsulates page navigation behavior.

It does not fetch repositories.

It does not know how many pages exist on a remote server.

Those responsibilities can be handled by another abstraction.

The hook validates explicitly requested page numbers at runtime.

TypeScript's number type does not guarantee that a value is a positive integer.

This reinforces Compile-Time vs Runtime.

---

## 27. Local Pagination State vs Server Pagination Metadata

Consider:

```tsx
const pagination = usePagination();

const repositoriesQuery = useRepositories(
  username,
  pagination.page,
  5
);
```

The pagination hook owns local navigation state.

The query hook owns the server-state interaction.

The server response provides pagination metadata.

```tsx
const hasMore =
  repositoriesQuery.data?.pagination.hasMore
  ?? false;
```

A component can combine them:

```tsx
<button
  disabled={!pagination.canGoPrevious}
  onClick={pagination.previousPage}
>
  Previous
</button>

<button
  disabled={
    !hasMore ||
    repositoriesQuery.isFetching
  }
  onClick={pagination.nextPage}
>
  Next
</button>
```

This separates three responsibilities:

```text
usePagination
    Local page navigation

useRepositories
    Server-state retrieval and caching

Component
    Presentation and interaction
```

Avoid duplicating server pagination metadata in local state when it can be derived directly from the query result.

---

## 28. Custom Hook Composition

Custom hooks can call other custom hooks.

```tsx
function useDeveloperRepositories(
  username: string
) {
  const pagination = usePagination();

  const repositoriesQuery = useRepositories(
    username,
    pagination.page,
    5
  );

  return {
    pagination,
    repositoriesQuery,
  };
}
```

The composed hook combines:

- Local pagination
- Server-state retrieval
- Developer-specific behavior

Composition allows small abstractions to be combined into feature-level abstractions.

However, combining hooks should provide meaningful value.

Avoid creating additional abstraction layers when they merely rename existing functions without improving the consumer's API.

---

## 29. State Ownership and Coordinated Updates

Consider a developer search feature.

The feature requires:

- An editable username
- A submitted username
- A page number
- Resetting pagination when a new username is submitted

These values represent different responsibilities.

```tsx
interface DeveloperSearchState {
  inputValue: string;
  username: string;
  page: number;
}
```

One possible feature hook is:

```tsx
export function useDeveloperSearchState() {
  const [inputValue, setInputValue] =
    useState("");

  const [username, setUsername] =
    useState("");

  const [page, setPage] =
    useState(1);

  function submitSearch() {
    const normalizedUsername =
      inputValue.trim();

    if (!normalizedUsername) {
      return;
    }

    setUsername(normalizedUsername);
    setPage(1);
  }

  function nextPage() {
    setPage((previous) => previous + 1);
  }

  function previousPage() {
    setPage((previous) =>
      Math.max(1, previous - 1)
    );
  }

  return {
    inputValue,
    setInputValue,
    username,
    page,
    submitSearch,
    nextPage,
    previousPage,
  };
}
```

The inputValue represents the editable text.

The username represents the committed search parameter.

These are not redundant state values because they represent different stages of user interaction.

Resetting page occurs directly within the search submission event.

An additional effect is unnecessary.

---

## 30. Avoiding Unnecessary Synchronization Effects

Consider:

```tsx
useEffect(() => {
  setPage(1);
}, [username]);
```

This resets pagination after username changes.

However, if username only changes through a known search submission operation, the reset can occur in that operation.

```tsx
function submitSearch() {
  setUsername(inputValue.trim());
  setPage(1);
}
```

Benefits:

- Related updates occur together.
- No additional synchronization effect.
- No temporary render with the new username and old page caused by this effect-based reset.
- The relationship between operations is explicit.

Effects are intended primarily for synchronization with external systems.

They should not automatically be used to coordinate every local state change.

This reinforces Derived State and Controlled Components.

---

## 31. Using useReducer Inside Custom Hooks

When multiple state transitions become closely related, useReducer can provide a clearer model.

```tsx
interface SearchState {
  inputValue: string;
  username: string;
  page: number;
}

type SearchAction =
  | {
      type: "SET_INPUT";
      value: string;
    }
  | {
      type: "SUBMIT_SEARCH";
    }
  | {
      type: "NEXT_PAGE";
    }
  | {
      type: "PREVIOUS_PAGE";
    }
  | {
      type: "RESET";
    };
```

```tsx
const initialState: SearchState = {
  inputValue: "",
  username: "",
  page: 1,
};
```

```tsx
function assertNever(value: never): never {
  throw new Error(
    `Unhandled action: ${JSON.stringify(value)}`
  );
}
```

```tsx
function searchReducer(
  state: SearchState,
  action: SearchAction
): SearchState {
  switch (action.type) {
    case "SET_INPUT":
      return {
        ...state,
        inputValue: action.value,
      };

    case "SUBMIT_SEARCH": {
      const username =
        state.inputValue.trim();

      if (!username) {
        return state;
      }

      return {
        ...state,
        username,
        page: 1,
      };
    }

    case "NEXT_PAGE":
      return {
        ...state,
        page: state.page + 1,
      };

    case "PREVIOUS_PAGE":
      return {
        ...state,
        page: Math.max(1, state.page - 1),
      };

    case "RESET":
      return initialState;

    default:
      return assertNever(action);
  }
}
```

Custom hook:

```tsx
export function useDeveloperSearchState() {
  const [state, dispatch] = useReducer(
    searchReducer,
    initialState
  );

  return {
    ...state,

    setInputValue: (value: string) =>
      dispatch({
        type: "SET_INPUT",
        value,
      }),

    submitSearch: () =>
      dispatch({
        type: "SUBMIT_SEARCH",
      }),

    nextPage: () =>
      dispatch({
        type: "NEXT_PAGE",
      }),

    previousPage: () =>
      dispatch({
        type: "PREVIOUS_PAGE",
      }),

    reset: () =>
      dispatch({
        type: "RESET",
      }),
  };
}
```

The reducer defines state transitions.

The custom hook exposes a consumer-friendly API.

The component does not need to know the internal action structure.

Concepts reinforced:

- Discriminated unions
- Exhaustive checking
- never
- Pure functions
- Immutability
- State ownership
- Separation of concerns

A reducer is not automatically better than useState.

Use it when the complexity of related state transitions justifies the abstraction.

---

## 32. Custom Hooks and Asynchronous State

An asynchronous operation may have several mutually exclusive states.

Incorrect design:

```tsx
const [data, setData] =
  useState<Developer | null>(null);

const [loading, setLoading] =
  useState(false);

const [error, setError] =
  useState<string | null>(null);
```

Separate state variables can represent combinations that are not intended by the application's state model.

A discriminated union can make the model explicit.

```tsx
type RequestState<T> =
  | {
      status: "idle";
    }
  | {
      status: "loading";
    }
  | {
      status: "success";
      data: T;
    }
  | {
      status: "error";
      error: Error;
    };
```

The state can now be represented by one value.

```tsx
const [state, setState] =
  useState<RequestState<Developer>>({
    status: "idle",
  });
```

This allows TypeScript to narrow the available properties.

```tsx
if (state.status === "success") {
  console.log(state.data);
}
```

This particular model assumes that loading, success and error are mutually exclusive.

Some server-state libraries support additional combinations, such as displaying existing data while a background request is fetching.

The state model should reflect the actual requirements.

---

## 33. Building a Generic Asynchronous Hook

The following is an educational implementation of a basic request hook.

```tsx
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: Error };
```

```tsx
export function useAsyncResource<T>(
  load: (signal: AbortSignal) => Promise<T>,
  enabled = true
) {
  const [state, setState] =
    useState<RequestState<T>>({
      status: "idle",
    });

  useEffect(() => {
    if (!enabled) {
      setState({ status: "idle" });
      return;
    }

    const controller =
      new AbortController();

    let ignore = false;

    setState({
      status: "loading",
    });

    async function execute() {
      try {
        const data = await load(
          controller.signal
        );

        if (!ignore) {
          setState({
            status: "success",
            data,
          });
        }
      } catch (error: unknown) {
        if (ignore) {
          return;
        }

        setState({
          status: "error",
          error:
            error instanceof Error
              ? error
              : new Error(
                  "An unexpected error occurred"
                ),
        });
      }
    }

    void execute();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [load, enabled]);

  return state;
}
```

The hook handles:

- Generic result types
- Asynchronous execution
- Loading state
- Error normalization
- Cancellation
- Obsolete results
- Effect cleanup

Usage:

```tsx
const loadDeveloper = useCallback(
  (signal: AbortSignal) =>
    fetchDeveloper(username, signal),
  [username]
);

const state = useAsyncResource(
  loadDeveloper,
  username.length > 0
);
```

The load function is an effect dependency.

Its identity determines when the resource is reloaded.

This simple implementation does not provide:

- Shared caching
- Request deduplication
- Automatic retries
- Background refetching
- Cache invalidation
- Prefetching
- Server rendering integration

It may also briefly retain the previous resource state until the effect processes a changed input.

For production server-state management in SignalBoard, TanStack Query is generally a more appropriate abstraction.

This example is intended to demonstrate the underlying engineering concepts.

---

## 34. Function Identity as a Hook Dependency

Consider:

```tsx
const state = useAsyncResource(
  (signal) => fetchDeveloper(username, signal)
);
```

The inline function is recreated whenever the component renders.

The hook's effect depends on that function.

A possible sequence is:

```text
Component renders
    |
New load function
    |
Effect executes
    |
Loading state changes
    |
Component renders
    |
Another new load function
    |
Effect executes again
```

This can cause repeated requests.

A possible correction is:

```tsx
const loadDeveloper = useCallback(
  (signal: AbortSignal) =>
    fetchDeveloper(username, signal),
  [username]
);

const state =
  useAsyncResource(loadDeveloper);
```

Alternatively, redesign the hook to accept the actual resource parameters instead of a caller-created function.

```tsx
const state = useDeveloper(username);
```

This can make the dependency contract simpler.

A well-designed hook should avoid placing unnecessary dependency-management burdens on its consumers.

---

## 35. Custom Hooks and TanStack Query

TanStack Query provides specialized hooks for server-state management.

Examples include:

```text
useQuery
useInfiniteQuery
useMutation
useQueries
useQueryClient
```

Application-specific custom hooks can encapsulate query configuration.

```tsx
export function useDeveloper(username: string) {
  return useQuery({
    queryKey: ["developer", username],

    queryFn: ({ signal }) =>
      fetchDeveloper(username, signal),

    enabled: username.length > 0,
  });
}
```

The component becomes:

```tsx
const developerQuery =
  useDeveloper(username);
```

Benefits:

- Consistent query keys
- Centralized query functions
- Reusable query configuration
- Type inference
- Reduced component responsibilities
- Consistent caching behavior

The custom hook is an application-level abstraction over TanStack Query.

TanStack Query remains responsible for managing the server-state lifecycle.

---

## 36. SignalBoard — API Fetcher Separation

A useful architecture separates data retrieval from React integration.

```text
API fetcher
    |
Query configuration
    |
Custom query hook
    |
React component
```

Example API fetcher:

```typescript
import { z } from "zod";

const DeveloperSchema = z.object({
  username: z.string(),
  followers: z.number(),
});

type Developer =
  z.infer<typeof DeveloperSchema>;

export async function fetchDeveloper(
  username: string,
  signal?: AbortSignal
): Promise<Developer> {
  const response = await fetch(
    `/api/developers/${encodeURIComponent(username)}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status}`
    );
  }

  const data: unknown =
    await response.json();

  return DeveloperSchema.parse(data);
}
```

The fetcher handles:

- HTTP communication
- Response status checking
- Runtime validation
- Cancellation signaling
- Typed results

It does not depend on React.

The custom hook handles React integration:

```tsx
export function useDeveloper(username: string) {
  return useQuery({
    queryKey: ["developer", username],

    queryFn: ({ signal }) =>
      fetchDeveloper(username, signal),

    enabled: username.length > 0,
  });
}
```

The component handles presentation:

```tsx
function DeveloperProfile({
  username,
}: {
  username: string;
}) {
  const query = useDeveloper(username);

  if (!username) {
    return <p>Enter a username.</p>;
  }

  if (query.isPending) {
    return <p>Loading developer...</p>;
  }

  if (query.isError) {
    return <p>{query.error.message}</p>;
  }

  return (
    <div>
      <h2>{query.data.username}</h2>

      <p>
        Followers: {query.data.followers}
      </p>
    </div>
  );
}
```

The schema and field names are simplified educational examples.

They should be adapted to SignalBoard's actual API response contracts.

---

## 37. Query Key Factories

Centralized query keys reduce inconsistencies between:

- Query hooks
- Prefetching
- Cache invalidation
- Cache updates

```typescript
export const developerKeys = {
  all: ["developers"] as const,

  detail: (username: string) =>
    [
      "developers",
      "detail",
      username,
    ] as const,

  repositories: (
    username: string,
    page: number,
    limit: number
  ) =>
    [
      "developers",
      "repositories",
      username,
      page,
      limit,
    ] as const,
};
```

Usage:

```tsx
useQuery({
  queryKey: developerKeys.detail(username),

  queryFn: ({ signal }) =>
    fetchDeveloper(username, signal),
});
```

The query key factory is an ordinary utility.

It does not require React hooks.

This is another example of separating reusable pure logic from reusable stateful logic.

---

## 38. Query Options Factories

TanStack Query provides queryOptions for defining reusable query configurations.

```typescript
import {
  queryOptions,
} from "@tanstack/react-query";

export function developerOptions(
  username: string
) {
  return queryOptions({
    queryKey: developerKeys.detail(username),

    queryFn: ({ signal }) =>
      fetchDeveloper(username, signal),

    staleTime: 60_000,
  });
}
```

The custom hook consumes the configuration:

```tsx
export function useDeveloper(username: string) {
  return useQuery({
    ...developerOptions(username),

    enabled: username.length > 0,
  });
}
```

Prefetching can reuse the same configuration:

```tsx
await queryClient.prefetchQuery(
  developerOptions(username)
);
```

Benefits:

- Shared query identity
- Shared fetcher
- Consistent freshness configuration
- Improved TypeScript inference
- Reduced duplication

The queryOptions factory is not a custom hook.

It can be called outside React rendering.

This distinction is particularly important when prefetching data from a Next.js Server Component.

---

## 39. SignalBoard — Developer Repository Queries

```tsx
export function useRepositories(
  username: string,
  page: number,
  limit: number
) {
  return useQuery({
    queryKey:
      developerKeys.repositories(
        username,
        page,
        limit
      ),

    queryFn: ({ signal }) =>
      fetchRepositories(
        username,
        page,
        limit,
        signal
      ),

    enabled: username.length > 0,
  });
}
```

Every variable that determines the identity of the fetched data is represented in the query key.

Incorrect:

```tsx
queryKey: ["repositories", username]
```

If page and limit are omitted, different requests can share an inappropriate cache identity.

Correct:

```tsx
queryKey: [
  "repositories",
  username,
  page,
  limit,
]
```

The query hook should receive pagination inputs explicitly.

It does not need to maintain a second copy of page state internally.

---

## 40. SignalBoard — Infinite Queries with useStories

The Technology page uses infinite scrolling.

A simplified custom hook can encapsulate the infinite-query configuration.

```tsx
interface StoriesPage {
  items: Story[];
  nextOffset: number | null;
}
```

```tsx
export function useStories(limit = 20) {
  return useInfiniteQuery({
    queryKey: ["stories", limit],

    initialPageParam: 0,

    queryFn: ({ pageParam, signal }) =>
      fetchStories({
        offset: pageParam,
        limit,
        signal,
      }),

    getNextPageParam: (lastPage) =>
      lastPage.nextOffset ?? undefined,
  });
}
```

The component consumes the hook:

```tsx
const {
  data,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
} = useStories(20);
```

The combined list is derived from the query data:

```tsx
const stories =
  data?.pages.flatMap(
    (page) => page.items
  ) ?? [];
```

There is no need to maintain another state variable containing the flattened stories.

This reinforces:

- Array transformations
- Derived state
- Generic inference
- Query key design
- Custom hooks
- Infinite pagination

The nextOffset contract is illustrative.

If the existing SignalBoard endpoint returns hasMore and offset metadata instead, getNextPageParam should use that actual contract.

Do not change an established API response merely to match an educational example.

---

## 41. Infinite Pagination vs Previous/Next Pagination

SignalBoard uses different pagination strategies for different features.

| Technology Stories | Developer Repositories |
|---|---|
| useInfiniteQuery | useQuery |
| Accumulates pages | Retrieves a selected page |
| Infinite scrolling | Previous/Next controls |
| getNextPageParam | Explicit page state |
| Multiple pages in query data | One selected page per query result |

Custom hooks can encapsulate both approaches.

However, they should not unnecessarily force both pagination models into a single generic abstraction.

Different domain requirements may justify different hook designs.

---

## 42. SignalBoard — Prefetching Hooks

A reusable hook can provide a prefetch operation.

```tsx
export function usePrefetchDeveloper() {
  const queryClient = useQueryClient();

  const prefetchDeveloper = useCallback(
    (username: string) => {
      return queryClient.prefetchQuery(
        developerOptions(username)
      );
    },
    [queryClient]
  );

  return prefetchDeveloper;
}
```

Usage:

```tsx
function DeveloperLink({
  username,
}: {
  username: string;
}) {
  const prefetchDeveloper =
    usePrefetchDeveloper();

  return (
    <Link
      href={`/developers/${encodeURIComponent(username)}`}
      onMouseEnter={() => {
        void prefetchDeveloper(username);
      }}
      onFocus={() => {
        void prefetchDeveloper(username);
      }}
    >
      {username}
    </Link>
  );
}
```

The username is passed explicitly.

The prefetch callback does not capture a particular username.

The query options factory ensures that prefetching and the consuming query use the same cache identity.

Calling prefetchQuery repeatedly does not necessarily mean that a network request occurs each time.

TanStack Query considers existing cache data, freshness and query state.

This reinforces the distinction between function execution and actual network activity.

---

## 43. Custom Hooks and Shared Server State

Consider two components.

```tsx
function DeveloperHeader() {
  const query = useDeveloper("octocat");

  return <h1>{query.data?.username}</h1>;
}
```

```tsx
function DeveloperStatistics() {
  const query = useDeveloper("octocat");

  return (
    <p>
      Followers: {query.data?.followers}
    </p>
  );
}
```

Both components call the same custom hook.

Unlike independent useState calls, these components can observe the same cached server data.

Why?

Because both query hooks use:

- The same QueryClient
- The same query key

```text
DeveloperHeader
       |
useDeveloper("octocat")
       |
       +------ Shared query cache entry
       |
useDeveloper("octocat")
       |
DeveloperStatistics
```

Each useQuery call creates its own observation of the query.

The underlying query cache entry is shared.

Observer-specific options and selected results can still differ.

The shared cache is provided by TanStack Query, not by the custom hook naming convention.

---

## 44. Custom Hooks and React Context

Custom hooks can provide a convenient interface to shared context state.

```tsx
interface ThemeContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
}
```

```tsx
const ThemeContext =
  createContext<ThemeContextValue | null>(
    null
  );
```

```tsx
export function useTheme() {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error(
      "useTheme must be used within ThemeProvider"
    );
  }

  return context;
}
```

Usage:

```tsx
const { theme, toggleTheme } = useTheme();
```

The custom hook:

- Encapsulates context access.
- Provides a consistent consumer API.
- Checks for a missing provider.
- Narrows the context type.

The context provider owns the shared value.

The custom hook exposes access to that value.

This is different from a hook that creates independent local state using useState.

---

## 45. Custom Hooks and External Stores

React provides useSyncExternalStore for subscribing to external state.

```tsx
function subscribe(
  onStoreChange: () => void
) {
  window.addEventListener(
    "online",
    onStoreChange
  );

  window.addEventListener(
    "offline",
    onStoreChange
  );

  return () => {
    window.removeEventListener(
      "online",
      onStoreChange
    );

    window.removeEventListener(
      "offline",
      onStoreChange
    );
  };
}
```

```tsx
function getSnapshot() {
  return navigator.onLine;
}

function getServerSnapshot() {
  return true;
}
```

```tsx
export function useOnlineStatus() {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
}
```

Usage:

```tsx
function NetworkStatus() {
  const isOnline = useOnlineStatus();

  return (
    <p>
      {isOnline ? "Online" : "Offline"}
    </p>
  );
}
```

The custom hook provides React-compatible access to browser-managed state.

The server snapshot is an initial assumption used during server rendering and hydration.

The browser snapshot determines the actual client-side status.

navigator.onLine is a browser connectivity indication and does not guarantee that a particular API or internet service is reachable.

useSyncExternalStore is particularly useful for external subscriptions that need to integrate correctly with React's rendering model.

---

## 46. Custom Hooks and Next.js Server/Client Boundaries

Custom hooks using client state, effects or browser APIs must execute within the Client Component environment.

Example:

```tsx
"use client";

import { useState } from "react";

export function useToggle() {
  const [value, setValue] = useState(false);

  return {
    value,
    toggle: () =>
      setValue((previous) => !previous),
  };
}
```

A Client Component can consume the hook:

```tsx
"use client";

import { useToggle } from "./use-toggle";

export function SidebarToggle() {
  const { value, toggle } = useToggle();

  return (
    <button onClick={toggle}>
      {value ? "Close" : "Open"}
    </button>
  );
}
```

A Server Component can render the Client Component:

```tsx
export default function DashboardPage() {
  return (
    <main>
      <SidebarToggle />
    </main>
  );
}
```

The Server Component should not call useToggle directly.

The hook depends on client-side React state.

Not every hook module needs its own "use client" directive if it is already imported exclusively through a client module boundary.

The directive establishes a client entry point and affects the module graph.

---

## 47. Server-Only Modules and Custom Hooks

Consider a server-side data access module.

```typescript
import "server-only";

export async function getDeveloperFromGitHub(
  username: string
) {
  // Access server-only credentials.
  // Retrieve data from GitHub.
}
```

Incorrect:

```tsx
"use client";

import {
  getDeveloperFromGitHub,
} from "@/lib/server/github";

export function useDeveloper(username: string) {
  return useQuery({
    queryKey: ["developer", username],

    queryFn: () =>
      getDeveloperFromGitHub(username),
  });
}
```

The client hook imports a server-only implementation.

This violates the intended module boundary.

Correct architecture:

```text
Client Component
    |
Custom query hook
    |
Client-compatible fetcher
    |
Next.js Route Handler
    |
Server-only data access module
    |
External API
```

Client hook:

```tsx
export function useDeveloper(username: string) {
  return useQuery({
    queryKey: ["developer", username],

    queryFn: ({ signal }) =>
      fetchDeveloper(username, signal),
  });
}
```

The fetchDeveloper function communicates with a Next.js API route.

The Route Handler accesses the server-only implementation.

Architectural reminder:

A Client Component should not directly import a Server Component implementation or server-only data access module into its client module graph.

A Server Component can compose server-rendered content and pass it into a Client Component through children or another renderable prop.

Extracting logic into a custom hook does not bypass these architectural boundaries.

---

## 48. Organizing Custom Hooks

One possible application structure is:

```text
src/
├── hooks/
│   ├── use-toggle.ts
│   ├── use-debounced-value.ts
│   └── use-pagination.ts
│
├── features/
│   ├── developers/
│   │   ├── hooks/
│   │   │   ├── use-developer.ts
│   │   │   ├── use-repositories.ts
│   │   │   └── use-developer-search-state.ts
│   │   ├── api/
│   │   ├── queries/
│   │   └── components/
│   │
│   └── technology/
│       ├── hooks/
│       │   └── use-stories.ts
│       ├── api/
│       └── components/
│
└── lib/
    ├── schemas/
    ├── utilities/
    └── server/
```

General-purpose hooks can live in a shared hooks directory.

Feature-specific hooks can remain close to their feature.

Pure utilities can remain separate from React hooks.

This structure is illustrative rather than a requirement to reorganize an existing application.

Prefer the project's established conventions unless a change provides a clear architectural benefit.

---

## 49. Stable Function Identity in Custom Hooks

Consider:

```tsx
function useCounter() {
  const [count, setCount] = useState(0);

  function increment() {
    setCount((previous) => previous + 1);
  }

  return {
    count,
    increment,
  };
}
```

The increment function receives a new identity when the hook executes again.

This is normally acceptable.

If consumers benefit from stable callback identity, useCallback may be appropriate.

```tsx
const increment = useCallback(() => {
  setCount((previous) => previous + 1);
}, []);
```

Possible reasons include:

- Passing callbacks to memoized children.
- Using callbacks as effect dependencies.
- Integrating with external subscription APIs.
- Providing a documented stability contract.

However, memoizing every returned function introduces unnecessary complexity when identity is irrelevant.

Correctness should not depend on useCallback being a permanent function identity guarantee.

React may discard memoized values in certain circumstances.

---

## 50. Returned Object Identity

Consider:

```tsx
function useCounter() {
  const [count, setCount] = useState(0);

  const increment = useCallback(() => {
    setCount((previous) => previous + 1);
  }, []);

  return {
    count,
    increment,
  };
}
```

Even though increment is memoized, the returned object is newly created during each execution.

```tsx
const counter = useCounter();

useEffect(() => {
  console.log(counter.count);
}, [counter]);
```

The effect depends on the entire object.

It may execute even when the relevant count value has not changed.

A more focused dependency is:

```tsx
const { count } = useCounter();

useEffect(() => {
  console.log(count);
}, [count]);
```

Do not automatically memoize every returned object.

First determine whether consumers actually require stable object identity.

This reinforces referential equality and prepares us for the Memoization article.

---

## 51. Custom Hooks Do Not Automatically Optimize Rendering

Moving state into a custom hook does not create a new rendering boundary.

```tsx
function Dashboard() {
  const counter = useCounter();

  return (
    <>
      <ExpensiveChart />

      <button onClick={counter.increment}>
        {counter.count}
      </button>
    </>
  );
}
```

Updating the counter requests a render of Dashboard.

The custom hook's state belongs to Dashboard.

Extracting useCounter does not isolate Dashboard from that state update.

If rendering isolation is required, a component boundary may be more appropriate.

```tsx
function CounterPanel() {
  const counter = useCounter();

  return (
    <button onClick={counter.increment}>
      {counter.count}
    </button>
  );
}
```

```tsx
function Dashboard() {
  return (
    <>
      <ExpensiveChart />
      <CounterPanel />
    </>
  );
}
```

Counter state now belongs to CounterPanel.

A state update originating in CounterPanel does not by itself require Dashboard to render again.

Custom hooks provide logic reuse.

Components provide rendering and state-ownership boundaries.

---

## 52. Custom Hooks vs Components

| Custom Hook | Component |
|---|---|
| Encapsulates reusable behavior | Encapsulates UI and behavior |
| Usually returns values and functions | Returns renderable content |
| Participates in consumer lifecycle | Has its own component lifecycle |
| Does not create a component boundary | Creates a component boundary |
| Reuses stateful logic | Reuses presentation and behavior |
| Can compose other hooks | Can compose components and hooks |

Choose a custom hook when different presentations need the same behavior.

Choose a component when the presentation itself should be reused or state ownership should be isolated.

Often the best architecture uses both.

---

## 53. Avoiding Premature Abstraction

Consider:

```tsx
function useUsername() {
  return useState("");
}
```

This hook may provide little value if it only renames useState.

A more meaningful abstraction might encapsulate:

- Input normalization
- Search submission
- Validation
- Reset behavior
- Related state transitions

Avoid extracting a custom hook solely because:

- A component contains several lines of code.
- A useState call exists.
- A useEffect call exists.
- Every feature must have a hook.
- Another component might theoretically need the logic someday.

Extract a hook when it establishes a meaningful responsibility or simplifies a reusable workflow.

A hook can be useful even with one consumer if it provides a clear separation of concerns.

Reuse is not the only justification for extraction.

---

## 54. Avoiding Lifecycle Wrapper Hooks

Consider:

```tsx
function useMount(callback: () => void) {
  useEffect(() => {
    callback();
  }, []);
}
```

This abstraction hides the effect's reactive dependencies.

It can introduce stale closures and make synchronization requirements difficult to understand.

Prefer purpose-specific hooks.

```tsx
useWindowResize(onResize);
```

```tsx
useOnlineStatus();
```

```tsx
useDeveloper(username);
```

```tsx
useDebouncedValue(searchTerm, 500);
```

These names describe what the hook accomplishes rather than attempting to imitate component lifecycle methods.

A custom hook should communicate its domain responsibility.

---

## 55. Common Anti-Patterns

### 55.1 Calling Custom Hooks Conditionally

```tsx
if (enabled) {
  useDeveloper(username);
}
```

Use an unconditional hook call with conditional behavior.

### 55.2 Assuming Custom Hooks Share Local State

Two useCounter calls normally have independent state.

### 55.3 Hiding Missing Dependencies

Extracting an effect does not make its dependencies optional.

### 55.4 Returning Unnecessary Internal State

Expose the smallest useful consumer API.

### 55.5 Storing Derived Values

Calculate values from existing state and inputs when possible.

### 55.6 Overusing useCallback

Stable identity should provide a meaningful benefit.

### 55.7 Creating Hooks for Pure Calculations

Prefer ordinary utility functions.

### 55.8 Building Overly Generic Hooks

A hook with many configuration flags can become harder to understand than separate domain-specific hooks.

### 55.9 Mixing Server-Only and Client Logic

Custom hooks must respect Next.js module boundaries.

### 55.10 Duplicating Server State

Avoid copying TanStack Query results into local state without a specific requirement.

### 55.11 Performing Side Effects During Rendering

Subscriptions, timers and network requests should not be started directly in ordinary hook rendering logic.

### 55.12 Assuming Hooks Create Rendering Boundaries

Custom hooks do not isolate their consuming components from state-driven renders.

### 55.13 Mutating State

Incorrect:

```tsx
items.push(newItem);
setItems(items);
```

Correct:

```tsx
setItems((previous) => [
  ...previous,
  newItem,
]);
```

### 55.14 Using useEffect to Synchronize Everything

Prefer direct event-driven updates and derived values when appropriate.

---

## 56. Testing Custom Hooks with Vitest

React Testing Library provides renderHook for testing hook behavior.

The following examples require:

- Vitest
- React Testing Library
- A DOM environment such as jsdom

Install the additional testing dependencies if they are not already present.

```bash
npm install -D @testing-library/react jsdom
```

Example test file environment:

```tsx
// @vitest-environment jsdom
```

This allows hook tests to use a DOM environment without requiring every pure utility test to use one.

---

## 57. Testing useCounter

Hook:

```tsx
export function useCounter(initialValue = 0) {
  const [count, setCount] =
    useState(initialValue);

  return {
    count,

    increment: () =>
      setCount((previous) => previous + 1),

    decrement: () =>
      setCount((previous) => previous - 1),
  };
}
```

Test:

```tsx
// @vitest-environment jsdom

import {
  afterEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  act,
  cleanup,
  renderHook,
} from "@testing-library/react";

import { useCounter } from "./use-counter";

afterEach(cleanup);

describe("useCounter", () => {
  it("uses the initial value", () => {
    const { result } = renderHook(
      () => useCounter(5)
    );

    expect(result.current.count).toBe(5);
  });

  it("increments the counter", () => {
    const { result } = renderHook(
      () => useCounter(0)
    );

    act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(1);
  });

  it("decrements the counter", () => {
    const { result } = renderHook(
      () => useCounter(5)
    );

    act(() => {
      result.current.decrement();
    });

    expect(result.current.count).toBe(4);
  });

  it("processes multiple functional updates", () => {
    const { result } = renderHook(
      () => useCounter(0)
    );

    act(() => {
      result.current.increment();
      result.current.increment();
      result.current.increment();
    });

    expect(result.current.count).toBe(3);
  });
});
```

renderHook renders a test component that consumes the hook.

result.current represents the hook's latest committed return value.

act ensures that relevant React updates are processed before assertions.

---

## 58. Testing Independent Hook State

```tsx
it("creates independent state for each hook call", () => {
  const { result } = renderHook(() => ({
    first: useCounter(0),
    second: useCounter(0),
  }));

  act(() => {
    result.current.first.increment();
  });

  expect(result.current.first.count).toBe(1);

  expect(result.current.second.count).toBe(0);
});
```

This test verifies that custom hooks reuse logic without automatically sharing local state.

---

## 59. Testing Initial Values and Rerendering

```tsx
it("does not reset state when the initial value changes", () => {
  const { result, rerender } = renderHook(
    ({ initialValue }) =>
      useCounter(initialValue),

    {
      initialProps: {
        initialValue: 5,
      },
    }
  );

  expect(result.current.count).toBe(5);

  rerender({
    initialValue: 10,
  });

  expect(result.current.count).toBe(5);
});
```

The initialValue argument is used to initialize state.

Changing it does not automatically replace existing state.

This test documents the hook's intended API contract.

---

## 60. Testing usePagination

```tsx
describe("usePagination", () => {
  it("starts at page one", () => {
    const { result } = renderHook(
      () => usePagination()
    );

    expect(result.current.page).toBe(1);
  });

  it("moves to the next page", () => {
    const { result } = renderHook(
      () => usePagination()
    );

    act(() => {
      result.current.nextPage();
    });

    expect(result.current.page).toBe(2);
  });

  it("does not navigate below page one", () => {
    const { result } = renderHook(
      () => usePagination()
    );

    act(() => {
      result.current.previousPage();
    });

    expect(result.current.page).toBe(1);
  });

  it("rejects invalid page numbers", () => {
    const { result } = renderHook(
      () => usePagination()
    );

    act(() => {
      result.current.goToPage(-5);
      result.current.goToPage(2.5);
      result.current.goToPage(NaN);
    });

    expect(result.current.page).toBe(1);
  });

  it("resets pagination", () => {
    const { result } = renderHook(
      () => usePagination()
    );

    act(() => {
      result.current.goToPage(5);
    });

    expect(result.current.page).toBe(5);

    act(() => {
      result.current.reset();
    });

    expect(result.current.page).toBe(1);
  });
});
```

These tests verify behavior rather than internal implementation details.

The hook could later use useReducer instead of useState without changing the public behavior.

---

## 61. Testing useDebouncedValue

```tsx
// @vitest-environment jsdom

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
  renderHook,
} from "@testing-library/react";

import {
  useDebouncedValue,
} from "./use-debounced-value";

describe("useDebouncedValue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("delays updating the returned value", () => {
    const { result, rerender } = renderHook(
      ({ value }) =>
        useDebouncedValue(value, 500),

      {
        initialProps: {
          value: "a",
        },
      }
    );

    rerender({
      value: "ab",
    });

    expect(result.current).toBe("a");

    act(() => {
      vi.advanceTimersByTime(499);
    });

    expect(result.current).toBe("a");

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current).toBe("ab");
  });

  it("cancels an obsolete debounce timer", () => {
    const { result, rerender } = renderHook(
      ({ value }) =>
        useDebouncedValue(value, 500),

      {
        initialProps: {
          value: "",
        },
      }
    );

    rerender({
      value: "a",
    });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    rerender({
      value: "ab",
    });

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(result.current).toBe("");

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(result.current).toBe("ab");
  });

  it("clears its timer when unmounted", () => {
    const { unmount } = renderHook(
      () => useDebouncedValue("test", 500)
    );

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
```

These tests reinforce:

- Effect dependencies
- Cleanup
- Timer behavior
- Closures
- Observable hook behavior

---

## 62. Testing TanStack Query Custom Hooks

Query hooks require a QueryClientProvider.

Create an isolated QueryClient for each test.

```tsx
// @vitest-environment jsdom

import type {
  PropsWithChildren,
} from "react";

import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";

import {
  cleanup,
  renderHook,
  waitFor,
} from "@testing-library/react";

import {
  afterEach,
  expect,
  it,
  vi,
} from "vitest";

afterEach(cleanup);

it("returns the developer data", async () => {
  const fetchDeveloper = vi.fn(
    async () => ({
      username: "octocat",
      followers: 100,
    })
  );

  function useTestDeveloper(
    username: string
  ) {
    return useQuery({
      queryKey: ["developer", username],
      queryFn: fetchDeveloper,
      enabled: username.length > 0,
    });
  }

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
      },
    },
  });

  function Wrapper({
    children,
  }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  const { result, unmount } = renderHook(
    () => useTestDeveloper("octocat"),

    {
      wrapper: Wrapper,
    }
  );

  try {
    await waitFor(() => {
      expect(result.current.isSuccess)
        .toBe(true);
    });

    expect(result.current.data).toEqual({
      username: "octocat",
      followers: 100,
    });

    expect(fetchDeveloper)
      .toHaveBeenCalledTimes(1);
  } finally {
    unmount();
    queryClient.clear();
  }
});
```

This example demonstrates the provider setup required for testing query hooks.

In a real application test, import the actual custom hook and mock its network boundary rather than recreating its implementation inside the test.

Disable retries when testing predictable failure behavior.

Avoid sharing query caches across unrelated tests.

---

## 63. Type Testing Generic Hooks

TypeScript hook contracts can also be tested.

```tsx
import {
  expectTypeOf,
} from "vitest";
```

```tsx
it("preserves the generic item type", () => {
  const { result } = renderHook(
    () => useList<number>([1, 2, 3])
  );

  expectTypeOf(result.current.items)
    .toEqualTypeOf<number[]>();

  expectTypeOf(result.current.add)
    .toEqualTypeOf<
      (item: number) => void
    >();
});
```

Runtime tests verify behavior.

Type tests verify compile-time contracts.

Use an appropriate TypeScript type-checking command or Vitest type-checking configuration.

Ordinary Vitest transpilation does not automatically guarantee that all TypeScript errors have been checked.

---

## 64. Debugging Custom Hooks

### Step 1 — Identify the Consumer

Determine which component calls the hook.

### Step 2 — Inspect the Inputs

Verify the hook receives the expected arguments.

Examples:

- username
- page
- limit
- enabled
- searchTerm
- delay

### Step 3 — Inspect the Returned Values

Determine whether the hook's state and derived values are correct.

### Step 4 — Inspect State Ownership

Determine whether the value belongs to:

- The consuming component
- A context provider
- A query cache
- An external store

### Step 5 — Inspect Dependencies

Identify missing or unstable effect dependencies.

### Step 6 — Inspect Cleanup

Verify timers, subscriptions and asynchronous operations are cleaned up appropriately.

### Step 7 — Inspect Closures

Determine which render created a retained callback.

### Step 8 — Inspect Query Identity

For TanStack Query hooks, verify:

- Query key
- Query function
- Enabled configuration
- Freshness
- Cache state
- Fetch status

### Step 9 — Inspect Runtime Data

Verify external data matches the expected schema.

### Step 10 — Reproduce with a Focused Test

Create a regression test that captures the incorrect behavior.

---

## 65. Debugging with Breakpoints

Consider:

```tsx
export function useDeveloper(username: string) {
  console.log("Hook execution:", username);

  return useQuery({
    queryKey: ["developer", username],

    queryFn: ({ signal }) => {
      console.log(
        "Query function execution:",
        username
      );

      return fetchDeveloper(
        username,
        signal
      );
    },

    enabled: username.length > 0,
  });
}
```

Set breakpoints in:

1. The consuming component.
2. The custom hook function.
3. The query function.
4. The API fetcher.
5. The response validation function.
6. The Next.js Route Handler.

The custom hook can execute during rendering without its query function making a network request.

TanStack Query decides when the query function needs to execute.

A breakpoint in the hook function does not prove that a network request occurred.

Similarly, a breakpoint in prefetchQuery does not prove that the network was accessed.

Inspect the browser Network panel and TanStack Query Devtools to distinguish:

- Component rendering
- Hook execution
- Query observation
- Cache lookup
- Query function execution
- Network communication

This distinction is important when debugging SignalBoard.

---

## 66. React Strict Mode

Custom hooks participate in React Strict Mode checks.

During development, React may perform additional:

- Component executions
- State initializer calls
- State updater calls
- Effect setup and cleanup cycles

A custom hook should tolerate these checks.

Incorrect:

```tsx
function useResource() {
  const connection = createConnection();

  connection.connect();

  return connection;
}
```

The connection is established during rendering.

Correct:

```tsx
function useResource() {
  useEffect(() => {
    const connection =
      createConnection();

    connection.connect();

    return () => {
      connection.disconnect();
    };
  }, []);
}
```

The effect establishes synchronization after commit.

Cleanup reverses the synchronization.

Strict Mode helps expose unsafe rendering behavior and missing cleanup.

Disabling Strict Mode does not correct the underlying implementation.

---

## 67. Performance Considerations

Custom hooks are not inherently performance optimizations.

Potential performance concerns include:

- Expensive calculations during rendering
- Unnecessary state updates
- Redundant derived state
- Unstable effect dependencies
- Repeated subscriptions
- Repeated network requests
- Incorrect query keys
- Unnecessary memoization
- Overly broad context subscriptions
- State ownership at an unnecessarily high component level

Possible improvements include:

- Removing redundant state
- Separating pure calculations
- Moving state closer to its consumers
- Correcting dependency arrays
- Using appropriate query caching
- Using memoization when justified
- Extracting component boundaries
- Designing smaller hook APIs

Measure the actual problem before introducing optimization complexity.

---

## 68. Engineering Decision Guide

### Does the logic require React state or effects?

Consider a custom hook.

### Is the logic only a pure calculation?

Use an ordinary utility function.

### Does the logic represent reusable UI?

Consider a component.

### Do multiple consumers need independent behavior?

A custom hook with local state may be appropriate.

### Do multiple consumers need the same state?

Consider lifting state, Context, an external store or a shared query cache.

### Does the logic retrieve remote server data?

Consider a TanStack Query custom hook.

### Does the logic subscribe to external state?

Consider useSyncExternalStore or a correctly managed effect.

### Does the logic contain several related state transitions?

Consider useReducer inside a custom hook.

### Does the logic need generic input and output types?

Use TypeScript generics and appropriate constraints.

### Does the hook return functions?

Determine whether consumers genuinely require stable identities.

### Does extracting the hook improve the API?

If not, keep the implementation simple.

---

## 69. Senior-Level Interview Questions and Answers

### Question 1

What is a custom hook?

Answer:

A custom hook is a function following React's hook conventions that encapsulates reusable logic involving React hooks.

### Question 2

Do custom hooks share state between components?

Answer:

Not automatically. Each invocation of a local-state hook has independent state. Shared state requires a shared owner, context, external store or cache.

### Question 3

Does a custom hook execute on every render?

Answer:

The hook function executes whenever its consuming component executes. React preserves the state associated with its internal hook calls.

### Question 4

Why must custom hooks follow the Rules of Hooks?

Answer:

Their internal hook calls participate in the consuming component's hook sequence. React requires consistent ordering for ordinary hooks.

### Question 5

Can custom hooks call other custom hooks?

Answer:

Yes. Hook composition is a common way to build larger abstractions from smaller reusable behaviors.

### Question 6

What is the difference between a custom hook and a utility function?

Answer:

A custom hook encapsulates React-specific behavior. A utility function does not depend on React and can generally be called from arbitrary JavaScript contexts.

### Question 7

Should every useEffect be extracted into a custom hook?

Answer:

No. Extraction should establish a meaningful abstraction or separation of responsibilities.

### Question 8

Does extracting state into a custom hook prevent component rerendering?

Answer:

No. The state still belongs to the consuming component.

### Question 9

Can custom hooks introduce stale closures?

Answer:

Yes. Missing dependencies and retained callbacks can produce stale closures just as they can inside components.

### Question 10

Why use functional state updates inside custom hooks?

Answer:

They calculate the next state from React's pending state and can remove unnecessary dependencies on captured state.

### Question 11

When should a custom hook use useReducer?

Answer:

When related state transitions become complex enough that an explicit reducer provides a clearer state model.

### Question 12

Should a custom hook return an object or tuple?

Answer:

Objects are useful for descriptive APIs containing several values. Tuples are useful for small, ordered APIs whose consumers frequently rename values.

### Question 13

How do TypeScript generics improve custom hooks?

Answer:

They preserve relationships between input and output types while allowing the same behavior to support different data types.

### Question 14

Does changing a hook's initialValue argument reset its state?

Answer:

Not automatically. useState uses its initial value during state initialization.

### Question 15

Can custom hooks be called inside event handlers?

Answer:

No. Declare the hook during rendering and call an operation returned by the hook from the event handler.

### Question 16

Why use a custom hook around useQuery?

Answer:

It centralizes domain-specific query configuration, query identity, fetchers and reusable server-state behavior.

### Question 17

Why can two useDeveloper calls observe the same server data?

Answer:

They can observe the same query cache entry when they use the same QueryClient and query key.

### Question 18

Should custom hooks memoize all returned functions?

Answer:

No. Memoization should provide a meaningful identity or performance benefit.

### Question 19

Does memoizing a returned callback stabilize the entire returned object?

Answer:

No. An object literal returned by the hook can still receive a new identity on every execution.

### Question 20

How should custom hooks handle cleanup?

Answer:

Effects inside the hook should return cleanup functions that reverse subscriptions, clear timers or cancel obsolete operations.

### Question 21

Can a custom hook import server-only modules into a Client Component?

Answer:

No. Custom hooks must respect Next.js server and client module boundaries.

### Question 22

How do you test a custom hook?

Answer:

Use renderHook or a consuming test component, perform interactions using act where appropriate, and assert observable behavior.

### Question 23

What is the difference between queryOptions and useQuery?

Answer:

queryOptions defines reusable query configuration. useQuery integrates that configuration with React and TanStack Query's observation lifecycle.

### Question 24

Why should derived state generally not be stored inside a custom hook?

Answer:

It can introduce redundant state, synchronization effects and inconsistent intermediate values.

### Question 25

How would you decide whether to extract a custom hook?

Answer:

Determine whether the logic has a clear reusable responsibility, benefits from React integration and provides a simpler consumer API without unnecessary abstraction.

---

## 70. Practical Exercises

### Exercise 1 — Implement useToggle

Requirements:

- Accept an initial boolean value.
- Return the current value.
- Provide toggle, enable and disable operations.
- Use functional state updates where appropriate.

### Exercise 2 — Independent Hook State

Create a component containing two useToggle calls.

Demonstrate that changing one does not change the other.

Explain why.

### Exercise 3 — Implement a Generic useList Hook

Requirements:

- Support any item type.
- Add an item.
- Remove an item by index.
- Clear the list.
- Preserve immutability.
- Preserve TypeScript type safety.

### Exercise 4 — Identify a Rules of Hooks Violation

```tsx
function Dashboard({ enabled }) {
  if (enabled) {
    const developer = useDeveloper("octocat");
  }

  return null;
}
```

Correct the implementation without calling the hook conditionally.

### Exercise 5 — Implement useDebouncedValue

Requirements:

- Support generic values.
- Accept a configurable delay.
- Cancel obsolete timers.
- Clean up on unmount.

Explain how closures and effect cleanup work together.

### Exercise 6 — Repair a Stale Closure

```tsx
function useCounter() {
  const [count, setCount] = useState(0);

  const increment = useCallback(() => {
    setCount(count + 1);
  }, []);

  return {
    count,
    increment,
  };
}
```

Correct the implementation without adding count as a callback dependency.

### Exercise 7 — Implement usePagination

Requirements:

- Start at page one.
- Navigate forward.
- Navigate backward.
- Prevent page numbers below one.
- Reject invalid page numbers.
- Provide a reset operation.

### Exercise 8 — Remove Redundant State

Create a repository search hook.

Store only the editable search term.

Derive the filtered repositories from the current repositories and search term.

Do not use an effect to synchronize filtered results.

### Exercise 9 — Build a Developer Query Hook

Requirements:

- Accept a username.
- Use TanStack Query.
- Use a consistent query key.
- Disable automatic fetching when the username is empty.
- Pass the AbortSignal to the fetcher.
- Validate the response using Zod.

### Exercise 10 — Create a Query Options Factory

Extract the developer query configuration into an ordinary function.

Reuse it for:

- useQuery
- prefetchQuery

Explain why the options factory should not be a custom hook.

### Exercise 11 — Build a Search State Reducer

Represent search actions using a discriminated union.

Support:

- Updating the input
- Submitting the search
- Resetting pagination
- Navigating forward
- Navigating backward

Use exhaustive checking.

### Exercise 12 — Test a Custom Hook

Write Vitest tests for usePagination.

Test:

- Initial state
- Next page
- Previous page
- Invalid inputs
- Reset

### Exercise 13 — Test Debounce Cleanup

Use fake timers to verify that an obsolete debounce timer does not update the returned value.

### Exercise 14 — Investigate Rendering Boundaries

Create a parent component containing a counter hook and an expensive child component.

Move the counter hook into a separate child component.

Use React DevTools Profiler to investigate the difference in rendering behavior.

### Exercise 15 — Review SignalBoard

Inspect the existing custom query hooks.

For each hook, identify:

- Input parameters
- Query key
- Fetcher
- Return value
- State owner
- Error handling
- Runtime validation
- Cancellation behavior

Determine whether any responsibilities are unnecessarily duplicated.

Do not refactor working implementations without identifying a concrete improvement.

---

## 71. Key Takeaways

- Custom hooks encapsulate reusable React behavior.
- Custom hooks share logic rather than automatically sharing state.
- Each ordinary local-state hook invocation has independent state.
- Custom hooks execute as part of their consuming component's rendering.
- Custom hooks do not create component boundaries.
- The Rules of Hooks apply inside custom hooks.
- Conditional behavior should be implemented inside unconditional hook calls.
- Pure calculations should generally remain ordinary utility functions.
- Generics enable reusable and type-safe hook APIs.
- Initial state arguments are not automatically reactive.
- Derived values should generally be calculated rather than duplicated in state.
- Effects inside hooks require correct dependencies and cleanup.
- Functional updates help prevent stale state dependencies.
- Custom hooks can compose other custom hooks.
- Reducers can encapsulate complex state transitions.
- TanStack Query custom hooks centralize server-state behavior.
- Query options factories can be reused outside React rendering.
- Shared query state comes from the query cache.
- Custom hooks must respect Next.js architectural boundaries.
- Memoization should provide a meaningful benefit.
- Custom hooks should be tested through observable behavior.
- Good abstractions improve responsibilities and consumer APIs.

---

## 72. Related Engineering Patterns

### JavaScript

- [Scope](../javascript/scope.md)
- [Closures](../javascript/closures.md)
- [Event Loop](../javascript/event-loop.md)
- [Promises](../javascript/promises.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Debouncing](../javascript/debouncing.md)
- [Error Handling](../javascript/error-handling.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Utility Types](../typescript/utility-types.md)
- [Type Assertions](../typescript/type-assertions.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Controlled Components](controlled-components.md)
- [Derived State](derived-state.md)
- [Effect Cleanup](effect-cleanup.md)
- [Stale Closures](stale-closures.md)
- [Memoization](memoization.md)
- [Component Composition](component-composition.md)

---

## 73. Official Documentation

- [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)
- [useState](https://react.dev/reference/react/useState)
- [useReducer](https://react.dev/reference/react/useReducer)
- [useEffect](https://react.dev/reference/react/useEffect)
- [useEffectEvent](https://react.dev/reference/react/useEffectEvent)
- [useRef](https://react.dev/reference/react/useRef)
- [useCallback](https://react.dev/reference/react/useCallback)
- [useMemo](https://react.dev/reference/react/useMemo)
- [useContext](https://react.dev/reference/react/useContext)
- [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)
- [TanStack Query Options](https://tanstack.com/query/latest/docs/framework/react/guides/query-options)
- [TanStack Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [TanStack Query Testing](https://tanstack.com/query/latest/docs/framework/react/guides/testing)
- [React Testing Library API](https://testing-library.com/docs/react-testing-library/api/)
- [Vitest](https://vitest.dev/)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)

---

## 74. Knowledge Checklist

- [ ] Define a custom hook.
- [ ] Explain why custom hooks exist.
- [ ] Distinguish shared logic from shared state.
- [ ] Explain custom hook execution during rendering.
- [ ] Explain how React associates state with hook calls.
- [ ] Follow the Rules of Hooks.
- [ ] Implement conditional behavior inside hooks.
- [ ] Distinguish custom hooks from utility functions.
- [ ] Design clear custom hook APIs.
- [ ] Choose between object and tuple return values.
- [ ] Explain initial values versus reactive inputs.
- [ ] Implement generic custom hooks.
- [ ] Apply generic constraints.
- [ ] Explain lazy state initialization.
- [ ] Avoid redundant derived state.
- [ ] Implement effect cleanup inside hooks.
- [ ] Build a reusable event listener hook.
- [ ] Explain Effect Events in custom hooks.
- [ ] Prevent stale closures.
- [ ] Apply functional state updates.
- [ ] Implement a debounced value hook.
- [ ] Implement a pagination hook.
- [ ] Compose multiple custom hooks.
- [ ] Coordinate related state updates.
- [ ] Use reducers inside custom hooks.
- [ ] Model asynchronous states with discriminated unions.
- [ ] Explain function identity as a dependency.
- [ ] Build TanStack Query custom hooks.
- [ ] Design query key factories.
- [ ] Design reusable query options factories.
- [ ] Implement infinite-query hooks.
- [ ] Implement reusable prefetching behavior.
- [ ] Explain shared query cache state.
- [ ] Encapsulate React Context access.
- [ ] Explain useSyncExternalStore.
- [ ] Respect Next.js server/client boundaries.
- [ ] Distinguish hook abstractions from component boundaries.
- [ ] Avoid premature abstraction.
- [ ] Test hooks using renderHook.
- [ ] Test asynchronous hooks.
- [ ] Test effect cleanup using fake timers.
- [ ] Verify generic hook types.
- [ ] Debug custom hooks using breakpoints.
- [ ] Explain Strict Mode behavior.
- [ ] Identify meaningful performance improvements.

---
