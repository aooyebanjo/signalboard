
# React Memoization

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Details |
|---|---|
| Category | React |
| Roadmap Reference | K.6.6 |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | Closures, Immutability, Pure Functions, Derived State, Stale Closures, Custom Hooks |
| Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query |

---

## 1. What Is Memoization?

Memoization is an optimization technique that caches the result of a previous computation so that the result can be reused when its relevant inputs have not changed.

Instead of repeatedly performing the same computation, an application can reuse a previously calculated result.

The fundamental principle is:

> Same inputs, reuse the previously calculated output.

Memoization generally trades additional memory and comparison work for potentially reduced computation.

In React, memoization can help reduce:

- Repeated expensive calculations.
- Unnecessary component rendering.
- Unnecessary changes in object references.
- Unnecessary changes in function references.
- Repeated transformations of large datasets.

Memoization is primarily a performance optimization, not a correctness mechanism.

An application should behave correctly without memoization.

---

## 2. Memoization in JavaScript

Before understanding React memoization, it is important to understand memoization in ordinary JavaScript.

Consider the following function:

```typescript
function square(value: number): number {
  console.log("Calculating square");

  return value * value;
}

square(5);
square(5);
square(5);
```

The calculation runs three times.

A memoized implementation could use a Map:

```typescript
function createMemoizedSquare() {
  const cache = new Map<number, number>();

  return function square(value: number): number {
    if (cache.has(value)) {
      return cache.get(value)!;
    }

    console.log("Calculating square");

    const result = value * value;

    cache.set(value, result);

    return result;
  };
}

const square = createMemoizedSquare();

square(5);
square(5);
square(5);
square(10);
```

Output:

```text
Calculating square
Calculating square
```

The calculation runs only for previously uncached inputs.

### Engineering concepts involved

- Closures preserve access to the cache.
- Map provides key-based storage.
- Pure functions produce predictable results.
- Memory is exchanged for reduced computation.

Unlike this Map-based implementation, React's useMemo generally retains the result associated with the most recent dependency values rather than maintaining a history of every input combination.

---

## 3. Why React Memoization Exists

React function components execute when React renders them.

Consider:

```tsx
function DeveloperDashboard() {
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  const repositories = calculateRepositories();

  return (
    <div>
      {/* Component content */}
    </div>
  );
}
```

When darkMode changes, React renders DeveloperDashboard again.

Consequently:

```typescript
calculateRepositories();
```

runs again, even if the calculation has nothing to do with darkMode.

This is not inherently a problem.

Most calculations are inexpensive.

However, repeatedly performing expensive calculations can become problematic when working with:

- Large datasets.
- Complex sorting operations.
- Statistical aggregations.
- Large component trees.
- Interactive dashboards.
- Frequently changing state.

Memoization allows React to potentially reuse previous work.

---

## 4. React Rendering Is Not the Same as DOM Updating

A common misconception is:

> Every React render causes the entire DOM to update.

This is incorrect.

React rendering involves executing components and determining what the UI should look like.

React then reconciles the new output with the previous output and commits necessary changes.

Conceptually:

```text
State or props change
        |
        v
React renders components
        |
        v
React reconciles the output
        |
        v
Necessary DOM changes are committed
```

A component can render without producing any DOM changes.

Memoization may reduce rendering work, but it is not required to prevent every unnecessary DOM mutation.

---

## 5. Referential Equality

Referential equality is fundamental to understanding React memoization.

Primitive values are compared according to their values.

```typescript
Object.is(10, 10); // true

Object.is("React", "React"); // true
```

Objects are compared according to their identity.

```typescript
const first = {
  username: "octocat",
};

const second = {
  username: "octocat",
};

Object.is(first, second); // false
```

Although both objects contain identical properties, they are different objects.

However:

```typescript
const first = {
  username: "octocat",
};

const second = first;

Object.is(first, second); // true
```

Both variables reference the same object.

The same principle applies to arrays and functions.

```typescript
Object.is([], []); // false

Object.is(
  () => 10,
  () => 10
); // false
```

React uses Object.is when comparing Hook dependencies.

React.memo also uses Object.is by default to compare individual props.

---

## 6. Objects and Functions Created During Rendering

Consider:

```tsx
function Dashboard() {
  const options = {
    page: 1,
    limit: 10,
  };

  const handleClick = () => {
    console.log("Clicked");
  };

  return (
    <RepositoryList
      options={options}
      onClick={handleClick}
    />
  );
}
```

Every execution of Dashboard creates:

- A new options object.
- A new handleClick function.

Even when their contents or behavior appear unchanged, their references are different.

This does not automatically constitute a performance problem.

It becomes relevant when another optimization or Hook depends on reference stability.

---

## 7. React Memoization APIs

React provides three commonly used manual memoization APIs.

| API | Purpose |
|---|---|
| useMemo | Cache a calculated value |
| useCallback | Cache a function reference |
| React.memo | Potentially skip component rendering when props remain unchanged |

These APIs solve related but different problems.

They should not be used interchangeably.

---

## 8. useMemo

useMemo caches the result of a calculation between renders.

Syntax:

```tsx
const cachedValue = useMemo(
  () => calculateValue(),
  [dependencies]
);
```

Example:

```tsx
const totalStars = useMemo(() => {
  return repositories.reduce(
    (total, repository) => {
      return total + repository.stars;
    },
    0
  );
}, [repositories]);
```

React can reuse the previous totalStars value when repositories retains the same reference.

When repositories changes, React recalculates the result.

### Important characteristics

- The calculation runs during rendering.
- The calculation must be pure.
- Every reactive value used by the calculation must be represented in its dependencies.
- React compares dependencies using Object.is.
- React may discard the cached value in certain circumstances.

useMemo is a performance optimization, not permanent storage.

---

## 9. Understanding the useMemo Lifecycle

Consider:

```tsx
const filteredRepositories = useMemo(() => {
  console.log("Filtering repositories");

  return repositories.filter((repository) =>
    repository.name.includes(search)
  );
}, [repositories, search]);
```

Assume repositories retains the same reference.

| Render | Search | Theme | Calculation |
|---|---|---|---|
| Initial | react | light | Runs |
| Second | react | dark | Can reuse result |
| Third | next | dark | Runs |
| Fourth | next | light | Can reuse result |
| Fifth | react | light | Runs again |

Notice that returning to the original search value does not necessarily restore the original cached result.

useMemo is not a multi-entry historical cache.

---

## 10. useMemo and Derived State

Consider the following implementation:

```tsx
const [filteredRepositories, setFilteredRepositories] =
  useState<Repository[]>([]);

useEffect(() => {
  setFilteredRepositories(
    repositories.filter((repository) =>
      repository.name.includes(search)
    )
  );
}, [repositories, search]);
```

This introduces redundant state.

filteredRepositories can be calculated directly from repositories and search.

A better implementation is:

```tsx
const filteredRepositories = repositories.filter(
  (repository) =>
    repository.name.includes(search)
);
```

If profiling demonstrates that the calculation is expensive:

```tsx
const filteredRepositories = useMemo(() => {
  return repositories.filter((repository) =>
    repository.name.includes(search)
  );
}, [repositories, search]);
```

The progression should generally be:

```text
Calculate derived values directly
              |
              v
Identify a performance problem
              |
              v
Memoize the expensive calculation
```

Memoization does not change who owns the underlying state.

---

## 11. useCallback

useCallback caches a function reference between renders.

Syntax:

```tsx
const cachedFunction = useCallback(
  () => {
    // Function implementation
  },
  [dependencies]
);
```

Example:

```tsx
const handleRepositorySelect = useCallback(
  (repositoryId: number) => {
    setSelectedRepositoryId(repositoryId);
  },
  []
);
```

React can return the previously cached function when its dependencies have not changed.

### Important distinction

useCallback does not cache the result of calling the function.

It caches the function itself.

The function body still executes whenever the function is called.

---

## 12. useMemo vs useCallback

The following implementations are conceptually equivalent:

```tsx
const handleClick = useCallback(() => {
  console.log("Clicked");
}, []);
```

```tsx
const handleClick = useMemo(() => {
  return () => {
    console.log("Clicked");
  };
}, []);
```

useCallback provides a more convenient syntax for caching function references.

| Characteristic | useMemo | useCallback |
|---|---|---|
| Caches a calculated value | Yes | No |
| Caches a function reference | Can | Yes |
| Executes calculation during render | Yes, when needed | Does not invoke the supplied callback |
| Uses dependencies | Yes | Yes |
| Prevents parent rendering | No | No |
| Automatically prevents child rendering | No | No |

---

## 13. Does useCallback Prevent Function Creation?

Consider:

```tsx
const handleClick = useCallback(() => {
  console.log("Clicked");
}, []);
```

JavaScript still evaluates the function expression during rendering.

React can return the previously cached function reference instead of the newly supplied function.

Therefore, the primary benefit of useCallback is reference stability.

It should not be described simply as preventing JavaScript from creating functions.

---

## 14. React.memo

React.memo creates a memoized component.

```tsx
import { memo } from "react";

interface RepositoryCardProps {
  name: string;
  stars: number;
}

const RepositoryCard = memo(
  function RepositoryCard({
    name,
    stars,
  }: RepositoryCardProps) {
    console.log("Rendering RepositoryCard");

    return (
      <article>
        <h2>{name}</h2>
        <p>{stars} stars</p>
      </article>
    );
  }
);
```

When the parent renders again, React can skip rendering RepositoryCard if its props remain unchanged.

By default, React compares each prop using Object.is.

React.memo is a performance optimization, not a guarantee that a component will never render again.

---

## 15. React.memo Does Not Prevent All Rendering

A memoized component can still render when:

- Its own state changes.
- A context it consumes changes.
- One or more props change.
- React otherwise needs to render it.

Example:

```tsx
const Counter = memo(function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button
      onClick={() => setCount(count + 1)}
    >
      {count}
    </button>
  );
});
```

Counter still renders when count changes.

React.memo primarily helps with rendering caused by a parent rendering with unchanged props.

---

## 16. Combining React.memo and useCallback

Consider:

```tsx
const RepositoryCard = memo(
  function RepositoryCard({
    id,
    name,
    onSelect,
  }: {
    id: number;
    name: string;
    onSelect: (id: number) => void;
  }) {
    return (
      <button onClick={() => onSelect(id)}>
        {name}
      </button>
    );
  }
);
```

The parent:

```tsx
function RepositoryDashboard() {
  const [theme, setTheme] = useState("light");

  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  const handleSelect = (id: number) => {
    setSelectedId(id);
  };

  return (
    <RepositoryCard
      id={1}
      name="SignalBoard"
      onSelect={handleSelect}
    />
  );
}
```

Whenever RepositoryDashboard renders, handleSelect receives a new reference.

This prevents the default prop comparison from identifying all props as unchanged.

A memoized callback can help:

```tsx
const handleSelect = useCallback(
  (id: number) => {
    setSelectedId(id);
  },
  []
);
```

Now RepositoryCard can potentially skip rendering when the parent theme changes.

The state setter has a stable identity, so it does not need to be included in this dependency array.

---

## 17. Combining React.memo and useMemo

Consider:

```tsx
const RepositoryList = memo(
  function RepositoryList({
    repositories,
  }: {
    repositories: Repository[];
  }) {
    return (
      <ul>
        {repositories.map((repository) => (
          <li key={repository.id}>
            {repository.name}
          </li>
        ))}
      </ul>
    );
  }
);
```

The parent calculates:

```tsx
const visibleRepositories = repositories.filter(
  (repository) => repository.stars > 100
);
```

Array.filter creates a new array.

Even if its elements are unchanged, the array reference is different.

A memoized calculation can preserve the array reference:

```tsx
const visibleRepositories = useMemo(() => {
  return repositories.filter(
    (repository) => repository.stars > 100
  );
}, [repositories]);
```

This can help RepositoryList skip rendering when unrelated parent state changes.

The benefit depends on both:

- The stability of repositories.
- The cost of rendering RepositoryList.

---

## 18. Dependency Arrays

Dependency arrays describe the reactive values used by a memoized calculation or callback.

Consider:

```tsx
const filteredRepositories = useMemo(() => {
  return repositories.filter((repository) =>
    repository.name.includes(search)
  );
}, [repositories, search]);
```

The calculation depends on:

- repositories
- search

Both must be represented.

An incorrect implementation:

```tsx
const filteredRepositories = useMemo(() => {
  return repositories.filter((repository) =>
    repository.name.includes(search)
  );
}, [repositories]);
```

When search changes without repositories changing, the cached result may remain outdated.

Dependency arrays should describe the implementation's reactive dependencies, not merely the developer's preferred execution schedule.

---

## 19. Memoization and Stale Closures

Consider:

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  const increment = useCallback(() => {
    setCount(count + 1);
  }, []);

  return (
    <button onClick={increment}>
      {count}
    </button>
  );
}
```

The callback captures count from the initial render.

Repeated clicks may continue setting count to 1.

This is a stale closure.

### Solution 1: Include the dependency

```tsx
const increment = useCallback(() => {
  setCount(count + 1);
}, [count]);
```

### Solution 2: Use a functional state update

```tsx
const increment = useCallback(() => {
  setCount((previousCount) => {
    return previousCount + 1;
  });
}, []);
```

The second implementation does not need to capture count.

React supplies the pending state to the updater function.

This demonstrates the relationship between:

- Closures.
- Render snapshots.
- State updates.
- Dependency arrays.
- Referential equality.

Never remove necessary dependencies merely to preserve a function reference.

---

## 20. Object Dependencies

Consider:

```tsx
const options = {
  search,
  minimumStars,
};

const results = useMemo(() => {
  return filterRepositories(
    repositories,
    options
  );
}, [repositories, options]);
```

options is recreated during every render.

Consequently, useMemo recalculates whenever the component renders.

One solution is to memoize options:

```tsx
const options = useMemo(() => {
  return {
    search,
    minimumStars,
  };
}, [search, minimumStars]);
```

However, a simpler solution may be to create options inside the calculation:

```tsx
const results = useMemo(() => {
  const options = {
    search,
    minimumStars,
  };

  return filterRepositories(
    repositories,
    options
  );
}, [repositories, search, minimumStars]);
```

Prefer the simpler implementation when the options object is not needed elsewhere.

---

## 21. Memoization and Immutability

Memoization relies on reliable change detection.

Consider:

```tsx
const sortedRepositories = useMemo(() => {
  return repositories.sort(
    (first, second) =>
      second.stars - first.stars
  );
}, [repositories]);
```

Array.sort mutates the original array.

This can:

- Mutate props or state.
- Affect other components.
- Produce misleading reference comparisons.
- Introduce unpredictable rendering behavior.

A safer implementation:

```tsx
const sortedRepositories = useMemo(() => {
  return [...repositories].sort(
    (first, second) =>
      second.stars - first.stars
  );
}, [repositories]);
```

Alternatively, when supported:

```tsx
const sortedRepositories = useMemo(() => {
  return repositories.toSorted(
    (first, second) =>
      second.stars - first.stars
  );
}, [repositories]);
```

Immutability ensures that meaningful changes can produce new references.

---

## 22. Memoization and Pure Functions

A memoized calculation should be pure.

Incorrect:

```tsx
const result = useMemo(() => {
  analytics.track("Repositories calculated");

  return calculateRepositories(repositories);
}, [repositories]);
```

The calculation performs an external side effect.

React may execute render calculations more than once, particularly during development.

The memoization cache may also be discarded.

Do not use useMemo for:

- Network requests.
- Subscriptions.
- Timers.
- Analytics events.
- DOM mutations.
- State synchronization.

useMemo is intended for calculations.

Side effects should be placed in appropriate event handlers or Effects.

---

## 23. Memoization and useEffect

Sometimes an Effect depends on an object created during rendering.

```tsx
const options = {
  roomId,
  serverUrl,
};

useEffect(() => {
  const connection = createConnection(options);

  connection.connect();

  return () => connection.disconnect();
}, [options]);
```

Because options receives a new reference on every render, the Effect may reconnect unnecessarily.

Although useMemo could stabilize options, a simpler solution is:

```tsx
useEffect(() => {
  const options = {
    roomId,
    serverUrl,
  };

  const connection = createConnection(options);

  connection.connect();

  return () => connection.disconnect();
}, [roomId, serverUrl]);
```

This removes the unnecessary object dependency.

Do not introduce memoization when restructuring the implementation solves the underlying problem more directly.

---

## 24. Memoization in Custom Hooks

A custom Hook may return functions that consumers use in dependency arrays or pass to memoized components.

```tsx
function usePagination(initialPage = 1) {
  const [page, setPage] = useState(initialPage);

  const nextPage = useCallback(() => {
    setPage((previousPage) => previousPage + 1);
  }, []);

  const previousPage = useCallback(() => {
    setPage((previousPage) =>
      Math.max(1, previousPage - 1)
    );
  }, []);

  const resetPage = useCallback(() => {
    setPage(initialPage);
  }, [initialPage]);

  return {
    page,
    nextPage,
    previousPage,
    resetPage,
  };
}
```

The returned functions can maintain stable references while their dependencies remain unchanged.

However, the returned object itself is recreated during each render.

If consumers specifically require a stable object reference, the Hook could return:

```tsx
return useMemo(
  () => ({
    page,
    nextPage,
    previousPage,
    resetPage,
  }),
  [page, nextPage, previousPage, resetPage]
);
```

Do not memoize the returned object automatically unless its stability provides a meaningful benefit.

---

## 25. Memoization and Context

Consider a Context provider:

```tsx
function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState("light");

  const value = {
    theme,
    setTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
```

The value object is recreated whenever ThemeProvider renders.

A memoized provider value can avoid context updates caused solely by a new object reference:

```tsx
const value = useMemo(() => {
  return {
    theme,
    setTheme,
  };
}, [theme]);
```

When theme changes, context consumers still receive the new value.

React.memo does not prevent a component from receiving updated context.

For more complex applications, splitting contexts according to responsibility and update frequency may be more effective than memoizing one large context value.

---

## 26. Custom Comparison Functions

React.memo accepts an optional comparison function.

```tsx
const RepositoryCard = memo(
  function RepositoryCard({
    repository,
  }: {
    repository: Repository;
  }) {
    return (
      <article>
        <h2>{repository.name}</h2>
        <p>{repository.stars}</p>
      </article>
    );
  },
  (previousProps, nextProps) => {
    return (
      previousProps.repository.name ===
        nextProps.repository.name &&
      previousProps.repository.stars ===
        nextProps.repository.stars
    );
  }
);
```

The comparison function returns:

- true when the previous output can be reused.
- false when React should render the component again.

### Risks

- Comparison may cost more than rendering.
- Relevant properties may be accidentally ignored.
- Function props may capture outdated state.
- Deep comparisons can become expensive.

Prefer the default comparison unless profiling demonstrates a need for a custom comparator.

---

## 27. Custom Comparators and Stale Closures

Consider:

```tsx
const SearchButton = memo(
  function SearchButton({
    label,
    onSearch,
  }: {
    label: string;
    onSearch: () => void;
  }) {
    return (
      <button onClick={onSearch}>
        {label}
      </button>
    );
  },
  (previousProps, nextProps) => {
    return previousProps.label === nextProps.label;
  }
);
```

The comparator ignores onSearch.

If the parent supplies a new callback that captures updated state, SearchButton may retain the previous callback.

This can introduce stale closure bugs.

A custom comparator must account for all props that affect the component's output or behavior, including functions.

---

## 28. Memoization vs Debouncing

Memoization and debouncing solve different problems.

Memoization:

- Reuses previous calculations.
- Depends on unchanged inputs.
- Does not introduce a deliberate delay.

Debouncing:

- Delays execution until activity settles.
- Reduces execution frequency.
- Is commonly used for search inputs and resize events.

Example:

```tsx
const debouncedSearch = useDebounce(search, 300);

const filteredRepositories = useMemo(() => {
  return repositories.filter((repository) =>
    repository.name.includes(debouncedSearch)
  );
}, [repositories, debouncedSearch]);
```

Debouncing reduces how frequently the search value changes.

Memoization can avoid recalculation when the relevant dependencies remain unchanged.

Neither technique replaces the other.

---

## 29. Memoization vs Throttling

Throttling limits how frequently an operation can execute within a specified interval.

Common use cases include:

- Scroll events.
- Pointer movement.
- Window resizing.
- High-frequency updates.

Memoization instead avoids repeating calculations for unchanged inputs.

Throttling controls execution frequency.

Memoization controls reuse of previous work.

---

## 30. Memoization vs TanStack Query Caching

React memoization and TanStack Query caching operate at different levels.

| Characteristic | React Memoization | TanStack Query |
|---|---|---|
| Primary purpose | Rendering and computation optimization | Server-state management |
| Cached information | Values or function references | Query data |
| Cache identity | Hook dependencies | Query keys |
| Freshness management | No | Yes |
| Background refetching | No | Yes |
| Request deduplication | No | Yes |
| Sharing across components | Not a general shared cache | Yes, through QueryClient |
| Historical cache entries | Not generally | Multiple query keys |

Consider:

```tsx
const { data } = useQuery({
  queryKey: ["repositories", username, page],
  queryFn: () =>
    fetchRepositories(username, page),
});
```

TanStack Query manages the server response.

React useMemo can optimize a local transformation:

```tsx
const totalStars = useMemo(() => {
  return (
    data?.items.reduce(
      (total, repository) =>
        total + repository.stars,
      0
    ) ?? 0
  );
}, [data?.items]);
```

TanStack Query caching and React memoization can complement each other.

useMemo should not be used as a replacement for server-state caching.

---

## 31. TanStack Query Structural Sharing

TanStack Query uses structural sharing by default for compatible JSON data.

When a new response contains unchanged portions of previous data, TanStack Query can preserve references to those portions.

This helps reference-based optimizations.

However, the top-level object returned by useQuery is not generally referentially stable.

Avoid:

```tsx
const query = useQuery({
  queryKey: ["repositories"],
  queryFn: fetchRepositories,
});

const totalStars = useMemo(() => {
  return (
    query.data?.items.reduce(
      (total, repository) =>
        total + repository.stars,
      0
    ) ?? 0
  );
}, [query]);
```

Prefer depending on the actual data:

```tsx
const { data } = useQuery({
  queryKey: ["repositories"],
  queryFn: fetchRepositories,
});

const totalStars = useMemo(() => {
  return (
    data?.items.reduce(
      (total, repository) =>
        total + repository.stars,
      0
    ) ?? 0
  );
}, [data?.items]);
```

Depend on the specific values required by the calculation.

---

## 32. TanStack Query Select Transformations

TanStack Query supports a select option for transforming query data.

```tsx
function selectTotalStars(
  response: RepositoryResponse
): number {
  return response.items.reduce(
    (total, repository) =>
      total + repository.stars,
    0
  );
}

const { data: totalStars } = useQuery({
  queryKey: ["repositories", username, page],
  queryFn: () =>
    fetchRepositories(username, page),
  select: selectTotalStars,
});
```

Because selectTotalStars is declared outside the component, its reference is stable.

If the selector requires reactive component values, useCallback may be useful:

```tsx
const selectPopularRepositories = useCallback(
  (response: RepositoryResponse) => {
    return response.items.filter(
      (repository) =>
        repository.stars >= minimumStars
    );
  },
  [minimumStars]
);
```

The selector can run again when its reference changes or the underlying query data changes.

The select option transforms the data observed by the consumer without replacing the original query data stored in the cache.

---

## 33. SignalBoard: Developers Page

Consider the following repository model:

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
  forks: number;
  language: string | null;
}
```

A repository insights calculation:

```typescript
function calculateRepositoryInsights(
  repositories: readonly Repository[]
) {
  const languages = new Map<string, number>();

  let totalStars = 0;
  let totalForks = 0;

  for (const repository of repositories) {
    totalStars += repository.stars;
    totalForks += repository.forks;

    if (repository.language) {
      const count =
        languages.get(repository.language) ?? 0;

      languages.set(
        repository.language,
        count + 1
      );
    }
  }

  return {
    totalStars,
    totalForks,
    languages: Array.from(
      languages,
      ([language, count]) => ({
        language,
        count,
      })
    ),
  };
}
```

This calculation combines:

- Pure functions.
- Map.
- Array transformations.
- Immutability.
- TypeScript interfaces.

A Client Component could memoize this calculation when operating on a sufficiently large local dataset:

```tsx
const insights = useMemo(() => {
  return calculateRepositoryInsights(repositories);
}, [repositories]);
```

However, if repositories contains only the current paginated page, these insights represent that page rather than every repository belonging to the developer.

Application-wide insights may be better calculated by the server.

---

## 34. SignalBoard: Repository Filtering and Sorting

Define the supported sorting options:

```typescript
type RepositorySort =
  | "name"
  | "stars"
  | "forks";
```

Create a pure transformation function:

```typescript
function filterAndSortRepositories(
  repositories: readonly Repository[],
  search: string,
  sortBy: RepositorySort
): Repository[] {
  const normalizedSearch =
    search.trim().toLowerCase();

  const filtered = repositories.filter(
    (repository) =>
      repository.name
        .toLowerCase()
        .includes(normalizedSearch)
  );

  switch (sortBy) {
    case "name":
      return filtered.sort((first, second) =>
        first.name.localeCompare(second.name)
      );

    case "stars":
      return filtered.sort(
        (first, second) =>
          second.stars - first.stars
      );

    case "forks":
      return filtered.sort(
        (first, second) =>
          second.forks - first.forks
      );

    default: {
      const exhaustiveCheck: never = sortBy;

      throw new Error(
        `Unsupported sort: ${exhaustiveCheck}`
      );
    }
  }
}
```

Although sort mutates filtered, filtered is a new array created by filter.

The original repositories array remains unchanged.

Inside a Client Component:

```tsx
const visibleRepositories = useMemo(() => {
  return filterAndSortRepositories(
    repositories,
    search,
    sortBy
  );
}, [repositories, search, sortBy]);
```

This example reinforces:

- Derived state.
- Pure functions.
- Array transformations.
- TypeScript union types.
- Exhaustive checking.
- Referential equality.
- Memoization.

For server-controlled pagination, global sorting and filtering should generally be performed by the server rather than only on the currently loaded page.

---

## 35. SignalBoard: Technology Page

The Technology page uses infinite pagination.

A common transformation is flattening the loaded pages:

```tsx
const stories = useMemo(() => {
  return (
    data?.pages.flatMap((page) => page.items)
    ?? []
  );
}, [data?.pages]);
```

When additional pages arrive, data.pages changes and the flattened collection is recalculated.

When unrelated component state changes, React can reuse the previous flattened collection.

This may become useful as the number of loaded stories grows.

However, memoization does not solve every performance issue associated with very large lists.

Other techniques include:

- Pagination.
- Infinite scrolling.
- List virtualization.
- Reducing component complexity.
- Moving expensive transformations to appropriate server boundaries.

---

## 36. Next.js Server and Client Components

React useMemo and useCallback are Client Component Hooks.

Consider a server-only insights module:

```typescript
import "server-only";

export function calculateDeveloperInsights(
  repositories: readonly Repository[]
) {
  // Server-side calculation
}
```

Do not add useMemo to this ordinary server-side function.

Server-side computation and caching require different mechanisms.

Also remember the component composition boundary:

> A Client Component should not directly import a Server Component or a server-only module.

A Server Component can pass server-rendered content into a Client Component through children or another renderable prop.

Example:

```tsx
export default async function DeveloperPage() {
  const insights = await getDeveloperInsights();

  return (
    <DeveloperDashboard>
      <DeveloperInsights insights={insights} />
    </DeveloperDashboard>
  );
}
```

DeveloperDashboard can be a Client Component while DeveloperInsights remains server-rendered content passed by the parent.

Memoization does not change the Server Component and Client Component boundary.

---

## 37. React Cache vs useMemo

React also provides cache for supported Server Component environments.

```tsx
import { cache } from "react";

export const getDeveloper = cache(
  async (username: string) => {
    return fetchDeveloper(username);
  }
);
```

React cache can memoize function calls across components within a server request.

It is different from useMemo.

| Characteristic | useMemo | React cache |
|---|---|---|
| Typical environment | Client Component | Server Component |
| Identity | Dependencies | Function arguments |
| Scope | Component instance | Server request |
| Purpose | Reuse render calculations | Reuse server function results |

React cache is also different from persistent application caching or framework-specific data caching.

Do not assume that every React cache result persists across separate server requests.

---

## 38. React Compiler

React Compiler is designed to automate many memoization optimizations.

When enabled and supported by the application configuration, it can reduce the need for manually applying:

- useMemo.
- useCallback.
- React.memo.

This does not eliminate the importance of understanding memoization.

Developers still need to understand:

- Referential equality.
- Pure rendering.
- Immutability.
- State ownership.
- Dependency correctness.
- Performance profiling.

Do not assume React Compiler is enabled merely because an application uses a recent version of React or Next.js.

Verify the project's configuration.

---

## 39. Memoization and Strict Mode

In development, React Strict Mode may execute certain rendering logic more than once to help detect impure implementations.

For example:

```tsx
const totalStars = useMemo(() => {
  console.log("Calculating stars");

  return repositories.reduce(
    (total, repository) =>
      total + repository.stars,
    0
  );
}, [repositories]);
```

The calculation may appear to execute twice during development.

This does not necessarily indicate that memoization is broken.

React uses development checks to help expose unexpected side effects.

Keep calculations pure rather than attempting to suppress these checks.

---

## 40. Memoization Has a Cost

Memoization introduces its own work.

Potential costs include:

- Dependency comparisons.
- Retaining cached values.
- Retaining function closures.
- Additional memory usage.
- Increased implementation complexity.
- Custom prop comparison work.
- Maintenance of dependency arrays.

Consider:

```tsx
const fullName = useMemo(() => {
  return `${firstName} ${lastName}`;
}, [firstName, lastName]);
```

This calculation is inexpensive.

A simpler implementation is usually preferable:

```tsx
const fullName = `${firstName} ${lastName}`;
```

Memoization should provide more benefit than the overhead it introduces.

---

## 41. Time Complexity and Memoization

Suppose filtering a dataset requires examining n items.

The calculation has approximately O(n) time complexity.

If the component renders repeatedly with unchanged dependencies, memoization can avoid repeating the O(n) calculation.

However, when dependencies change, the calculation still has O(n) complexity.

Memoization does not improve the underlying algorithm's complexity when recalculation is required.

Similarly, memoizing an O(n log n) sorting operation does not turn sorting into an O(1) algorithm.

It avoids repeating the sorting operation when the previous result can be reused.

---

## 42. When Should useMemo Be Used?

Consider useMemo when:

- A calculation is measurably expensive.
- The calculation frequently receives unchanged dependencies.
- A derived array or object is passed to a memoized child.
- A stable calculated reference provides a meaningful optimization.

Avoid useMemo when:

- The calculation is trivial.
- Dependencies change on nearly every render.
- It is being used to perform side effects.
- It is required to make incorrect state logic behave correctly.
- A simpler implementation solves the problem.

---

## 43. When Should useCallback Be Used?

Consider useCallback when:

- Passing a function to a memoized child.
- Returning functions from a reusable custom Hook.
- A stable callback is needed by another Hook.
- Profiling identifies reference instability as a performance problem.

Avoid useCallback when:

- No consumer benefits from a stable reference.
- The function is only used as an ordinary local event handler.
- Dependencies change frequently.
- It introduces incorrect dependency arrays.

Creating an ordinary event handler during rendering is normal React behavior.

---

## 44. When Should React.memo Be Used?

Consider React.memo when:

- A component renders frequently with unchanged props.
- Rendering the component is expensive.
- The parent frequently updates unrelated state.
- The component receives stable props.

Avoid React.memo when:

- The component is inexpensive.
- Its props change on nearly every render.
- Comparison costs outweigh rendering costs.
- The real problem is poorly structured state or component architecture.

---

## 45. Common Anti-Patterns

### 45.1 Memoizing everything

```tsx
const isEmpty = useMemo(
  () => items.length === 0,
  [items]
);
```

Prefer:

```tsx
const isEmpty = items.length === 0;
```

### 45.2 Missing dependencies

```tsx
const result = useMemo(
  () => calculate(items, search),
  [items]
);
```

Include search.

### 45.3 Mutating dependencies

```tsx
repositories.push(newRepository);
```

Use immutable updates when working with React state.

### 45.4 Using useMemo for fetching

```tsx
const data = useMemo(
  () => fetch("/api/repositories"),
  []
);
```

Use an appropriate data-fetching mechanism.

### 45.5 Assuming useCallback caches function results

useCallback caches a function reference, not the result of invoking it.

### 45.6 Using memoization as permanent storage

React may discard memoization caches.

Use state or refs when the application requires persistent component-instance information.

### 45.7 Ignoring function props in custom comparators

This can introduce stale closures.

### 45.8 Memoizing unstable dependencies

Memoization provides limited reuse when dependencies receive new references every render.

---

## 46. Debugging Memoization

When memoization appears ineffective, investigate:

1. Which component is rendering?
2. What triggered the render?
3. Which props changed?
4. Which dependencies changed?
5. Are objects or functions being recreated?
6. Is context changing?
7. Is the component updating its own state?
8. Is Strict Mode affecting development logs?
9. Is a custom comparator incorrect?
10. Does the optimization actually reduce measurable work?

Use console logging to understand execution:

```tsx
const filteredRepositories = useMemo(() => {
  console.log("Filtering repositories");

  return filterRepositories(
    repositories,
    search
  );
}, [repositories, search]);
```

Use breakpoints to observe:

- Component execution.
- Calculation execution.
- Event handler execution.
- Changes in dependency values.

Use React DevTools Profiler to measure rendering performance.

---

## 47. Measuring Calculation Performance

The Performance API can provide a rough measurement of calculation cost.

```typescript
const start = performance.now();

const result = calculateRepositoryInsights(
  repositories
);

const end = performance.now();

console.log(
  `Calculation took ${end - start}ms`
);
```

Measurements can vary depending on:

- Dataset size.
- Hardware.
- Browser.
- Development or production mode.
- Other running operations.
- JavaScript engine optimizations.

Measure realistic workloads rather than relying on a single execution.

---

## 48. React Profiler

React provides a Profiler component.

```tsx
import { Profiler } from "react";

<Profiler
  id="RepositoryList"
  onRender={(
    id,
    phase,
    actualDuration,
    baseDuration
  ) => {
    console.log({
      id,
      phase,
      actualDuration,
      baseDuration,
    });
  }}
>
  <RepositoryList repositories={repositories} />
</Profiler>
```

Important measurements include:

### actualDuration

The time spent rendering the profiled subtree for the current update.

### baseDuration

An estimate of the cost of rendering the entire subtree without benefiting from memoization.

Compare representative updates before and after introducing memoization.

Development profiling has limitations and overhead. Production profiling requires appropriate build support.

---

## 49. Testing Memoized Calculations

The business logic should generally be extracted into pure functions.

Example:

```typescript
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  filterAndSortRepositories,
} from "./repository-utils";

describe("filterAndSortRepositories", () => {
  const repositories = [
    {
      id: 1,
      name: "react",
      stars: 500,
      forks: 20,
      language: "JavaScript",
    },
    {
      id: 2,
      name: "next.js",
      stars: 300,
      forks: 15,
      language: "TypeScript",
    },
  ];

  it("filters repositories by name", () => {
    const result = filterAndSortRepositories(
      repositories,
      "react",
      "name"
    );

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("react");
  });

  it("sorts repositories by stars", () => {
    const result = filterAndSortRepositories(
      repositories,
      "",
      "stars"
    );

    expect(result.map((item) => item.id))
      .toEqual([1, 2]);
  });

  it("does not mutate the original array", () => {
    const original = [...repositories];

    filterAndSortRepositories(
      repositories,
      "",
      "name"
    );

    expect(repositories).toEqual(original);
  });
});
```

These tests verify application behavior independently of React memoization.

Component tests should generally verify observable behavior rather than depending on exact render counts or React's internal caching decisions.

Performance optimizations should additionally be evaluated using profiling.

---

## 50. Senior Engineering Decision Guide

| Situation | Preferred Approach |
|---|---|
| Simple derived value | Calculate directly |
| Expensive derived value | Consider useMemo |
| Unstable callback passed to memoized child | Consider useCallback |
| Expensive child with unchanged props | Consider React.memo |
| Redundant derived state | Remove redundant state |
| Effect repeatedly runs due to object dependency | Restructure dependencies |
| Stale callback | Correct dependencies or use functional updates |
| Server response caching | TanStack Query or appropriate server caching |
| Large rendered list | Consider virtualization |
| High-frequency search requests | Consider debouncing |
| Expensive server-side calculation | Optimize or cache at the server boundary |
| Unknown performance bottleneck | Profile first |

---

## 51. Interview Questions and Answers

### 51.1 What is memoization?

Memoization is an optimization technique that caches previous work so that it can be reused when the relevant inputs have not changed.

### 51.2 What is the difference between useMemo and useCallback?

useMemo caches a calculated value. useCallback caches a function reference.

### 51.3 What is React.memo?

React.memo creates a component that React can skip rendering when its props remain unchanged.

### 51.4 Does useMemo prevent component rendering?

No. It can avoid recalculating a value during rendering.

### 51.5 Does useCallback prevent component rendering?

No. It can provide a stable function reference that supports other optimizations.

### 51.6 Does React.memo prevent state-driven rendering?

No. A memoized component can still render when its own state changes.

### 51.7 How does React compare dependencies?

React uses Object.is to compare each dependency with its previous value.

### 51.8 Why can an object break memoization?

An object created during rendering receives a new reference, even if its contents are unchanged.

### 51.9 Can useCallback cause stale closures?

An incorrectly specified dependency array can cause React to reuse a callback that captures outdated render values.

### 51.10 How can functional updates help memoized callbacks?

They allow the callback to calculate the next state from the pending previous state without capturing the current state variable.

### 51.11 Should every function be wrapped in useCallback?

No. Reference stability should provide a meaningful benefit.

### 51.12 Should every derived value be wrapped in useMemo?

No. Inexpensive calculations are usually better calculated directly.

### 51.13 Is useMemo a replacement for useState?

No. State stores application information, while useMemo caches a derived calculation.

### 51.14 Is useMemo a replacement for useEffect?

No. useMemo performs pure calculations during rendering. useEffect synchronizes with external systems.

### 51.15 Is useMemo a replacement for TanStack Query?

No. TanStack Query manages server state, query caching, freshness and fetching behavior.

### 51.16 Why is immutability important for memoization?

Immutable updates produce new references when data changes, supporting reliable reference-based comparisons.

### 51.17 Can React discard a useMemo result?

Yes. Memoization is an optimization rather than a semantic guarantee.

### 51.18 What is the danger of custom React.memo comparators?

They may ignore meaningful prop changes, introduce stale closures or perform more work than rendering the component.

### 51.19 How do you determine whether memoization is beneficial?

Measure rendering and calculation performance before and after applying the optimization.

### 51.20 Does memoization improve algorithmic complexity?

It can avoid repeating work, but it does not improve the underlying algorithm's complexity when that algorithm must execute.

### 51.21 How does React Compiler affect manual memoization?

When enabled, React Compiler can automatically apply many memoization optimizations, reducing the need for manual memoization.

### 51.22 What is the most important principle of React memoization?

Correctness comes first. Optimize measured performance problems without introducing unnecessary complexity.

---

## 52. Practical Exercises

### Exercise 1 — Referential Equality

Predict the output:

```typescript
const first = { page: 1 };
const second = { page: 1 };
const third = first;

console.log(Object.is(first, second));
console.log(Object.is(first, third));
```

Explain why each result occurs.

### Exercise 2 — Derived State

Create a component that filters repositories based on a search input.

Implement the filtering directly during rendering.

Do not use useEffect or redundant state.

### Exercise 3 — useMemo

Extend Exercise 2 by adding unrelated theme state.

Memoize the filtering operation.

Use console logs and breakpoints to determine when filtering executes.

### Exercise 4 — React.memo

Create a memoized RepositoryCard component.

Render it from a parent containing unrelated state.

Observe the effect of changing primitive and object props.

### Exercise 5 — useCallback

Pass a callback to RepositoryCard.

Compare an ordinary callback with a memoized callback.

Explain how the callback reference affects React.memo.

### Exercise 6 — Stale Closures

Identify the problem:

```tsx
const increment = useCallback(() => {
  setCount(count + 1);
}, []);
```

Provide two correct solutions.

### Exercise 7 — Object Dependencies

Refactor:

```tsx
const options = {
  search,
  minimumStars,
};

const result = useMemo(() => {
  return filterRepositories(items, options);
}, [items, options]);
```

Remove the unnecessary unstable dependency without adding another useMemo.

### Exercise 8 — Immutability

Create a memoized repository sorting calculation.

Ensure the original array is never mutated.

Write a Vitest test verifying that requirement.

### Exercise 9 — TanStack Query

Create a query selector that calculates the total stars of returned repositories.

Compare the responsibilities of the select option and useMemo.

### Exercise 10 — Performance Profiling

Create a large local repository dataset.

Measure filtering and rendering performance before and after introducing memoization.

Explain whether the optimization provides a meaningful improvement.

### Exercise 11 — Custom Hook

Create a usePagination Hook that returns:

- page
- nextPage
- previousPage
- resetPage

Use functional state updates and appropriate callback dependencies.

### Exercise 12 — Custom Comparator

Create a memoized component with a custom comparator that incorrectly ignores a callback prop.

Demonstrate the resulting stale callback behavior and correct the implementation.

---

## 53. Key Takeaways

- Memoization is a performance optimization.
- useMemo caches calculated values.
- useCallback caches function references.
- React.memo can skip component rendering with unchanged props.
- Referential equality is central to manual React memoization.
- Dependency arrays must accurately describe reactive dependencies.
- Incorrect dependencies can introduce stale closures.
- Memoized calculations must be pure.
- Immutability supports reliable change detection.
- Memoization does not replace state management.
- Memoization does not replace server-state caching.
- Memoization introduces memory and comparison costs.
- React Compiler can automate many memoization optimizations.
- Profiling should guide performance decisions.
- Correct architecture is more important than excessive memoization.

---

## 54. Related Engineering Patterns

### JavaScript

- [Closures](../javascript/closures.md)
- [Map and Set](../javascript/map-and-set.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Debouncing and Throttling](../javascript/debouncing-and-throttling.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Utility Types](../typescript/utility-types.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Controlled Components](controlled-components.md)
- [Derived State](derived-state.md)
- [Effect Cleanup](effect-cleanup.md)
- [Stale Closures](stale-closures.md)
- [Custom Hooks](custom-hooks.md)
- [Component Composition](component-composition.md)

---

## 55. Official Documentation

- [React useMemo](https://react.dev/reference/react/useMemo)
- [React useCallback](https://react.dev/reference/react/useCallback)
- [React memo](https://react.dev/reference/react/memo)
- [React cache](https://react.dev/reference/react/cache)
- [React Profiler](https://react.dev/reference/react/Profiler)
- [React Strict Mode](https://react.dev/reference/react/StrictMode)
- [React Compiler](https://react.dev/learn/react-compiler)
- [Removing Effect Dependencies](https://react.dev/learn/removing-effect-dependencies)
- [TanStack Query Render Optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations)
- [MDN Object.is](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)

---

## 56. Knowledge Checklist

- [ ] Understand JavaScript memoization.
- [ ] Understand referential equality.
- [ ] Understand React rendering and reconciliation.
- [ ] Understand useMemo.
- [ ] Understand useCallback.
- [ ] Understand React.memo.
- [ ] Understand dependency comparisons.
- [ ] Understand stable object references.
- [ ] Understand stable function references.
- [ ] Understand memoization and derived state.
- [ ] Understand memoization and stale closures.
- [ ] Understand memoization and immutability.
- [ ] Understand memoization and pure functions.
- [ ] Understand memoization in custom Hooks.
- [ ] Understand memoization and context.
- [ ] Understand custom prop comparators.
- [ ] Understand TanStack Query structural sharing.
- [ ] Understand TanStack Query selectors.
- [ ] Understand client and server caching differences.
- [ ] Understand React Compiler.
- [ ] Understand Strict Mode behavior.
- [ ] Understand memoization overhead.
- [ ] Understand performance profiling.
- [ ] Know when not to use memoization.
- [ ] Be able to explain memoization during an interview.

---

> A senior engineer does not optimize every calculation.
> A senior engineer understands where optimization provides
> measurable value and where simplicity is more valuable.
