
# React Derived State

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Description |
|---|---|
| Category | React |
| Topic | Derived State |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | Controlled Components, Pure Functions, Immutability, Array Transformations, TypeScript Fundamentals |
| Applicable Technologies | React, TypeScript, Next.js, TanStack Query |

---

# Part A — Fundamental Concepts

## 1. What Is Derived State?

Derived state is information that can be
calculated from existing state, props,
or other available application data.

Consider:

```tsx
const [firstName, setFirstName] = useState("John");
const [lastName, setLastName] = useState("Smith");

const fullName = `${firstName} ${lastName}`;
```

fullName is derived from firstName
and lastName.

It does not require its own state
variable because its value can be
calculated during rendering.

Whenever firstName or lastName changes,
React renders the component again
and recalculates fullName.

### Engineering Principle

> If a value can be calculated from existing
> state or props during rendering, it generally
> does not need to be stored as independent state.

---

## 2. Source State vs Derived State

Source state represents information
that the application must remember.

Derived state represents information
that can be calculated from existing
sources.

```tsx
const [repositories, setRepositories] =
  useState<Repository[]>([]);

const repositoryCount = repositories.length;
```

repositories is source state.

repositoryCount is derived information.

The repository count does not need
to be stored separately.

| Source State | Derived State |
|---|---|
| Search input | Normalized search input |
| Repository collection | Repository count |
| Selected repository ID | Selected repository object |
| Shopping cart items | Total price |
| Current page | Previous button availability |
| Form fields | Form validity |
| Search query and collection | Filtered collection |
| Sort preference and collection | Sorted collection |

The source contains the information
required to calculate the derived value.

---

## 3. Why Derived State Matters

Unnecessary state introduces additional
responsibilities.

Every independent state variable may
require:

- Initialization
- Updates
- Synchronization
- Resetting
- Validation
- Debugging
- Testing

Consider:

```tsx
const [repositories, setRepositories] =
  useState<Repository[]>([]);

const [repositoryCount, setRepositoryCount] =
  useState(0);
```

Whenever repositories changes,
repositoryCount must also be updated.

If one update is forgotten,
the values become inconsistent.

A simpler implementation is:

```tsx
const [repositories, setRepositories] =
  useState<Repository[]>([]);

const repositoryCount = repositories.length;
```

There is now only one authoritative
source of information.

The count cannot become independently
out of synchronization with the
collection during rendering.

---

## 4. Derived State Is Not Necessarily React State

The term derived state can be
slightly misleading.

Consider:

```tsx
const [query, setQuery] = useState("");

const normalizedQuery =
  query.trim().toLowerCase();
```

normalizedQuery is commonly described
as derived state.

However, it is an ordinary JavaScript
variable calculated during rendering.

It is not independently managed by
React's useState hook.

It has:

- No state setter
- No independent update lifecycle
- No synchronization effect
- No separate persistent state storage

It is recalculated whenever the
component renders.

---

## 5. Single Source of Truth

Derived state reinforces the principle
of maintaining one authoritative source
for each logical piece of information.

Incorrect:

```tsx
const [items, setItems] = useState<Item[]>([]);
const [isEmpty, setIsEmpty] = useState(true);
```

Better:

```tsx
const [items, setItems] = useState<Item[]>([]);

const isEmpty = items.length === 0;
```

isEmpty is completely determined
by items.

It does not represent an independent
application decision.

### Engineering Principle

Store the information required to
describe the application's state.

Calculate the remaining information
from that state whenever practical.

---

# Part B — Rendering and Derived Values

## 6. Calculating Values During Rendering

Consider:

```tsx
function RepositorySummary({
  repositories,
}: {
  repositories: Repository[];
}) {
  const totalRepositories =
    repositories.length;

  const totalStars = repositories.reduce(
    (total, repository) =>
      total + repository.stars,
    0
  );

  return (
    <div>
      <p>Repositories: {totalRepositories}</p>
      <p>Total stars: {totalStars}</p>
    </div>
  );
}
```

Both values are calculated during
rendering.

When repositories changes and the
component renders again, both values
are recalculated from the latest props.

There is no requirement for:

- useState
- useEffect
- Additional callbacks
- Manual synchronization

Ordinary JavaScript calculations
are often sufficient.

---

## 7. Derived State and the React Render Cycle

Consider:

```tsx
const [count, setCount] = useState(1);

const doubled = count * 2;
```

Initial render:

```text
count = 1
doubled = 2
```

After calling:

```tsx
setCount(5);
```

React schedules a new render.

During that render:

```text
count = 5
doubled = 10
```

The derived value belongs to the
same render snapshot as its source.

This allows the rendered output
to remain consistent with the
source state.

---

## 8. Derived State and Pure Functions

A pure function:

1. Produces the same result for
   the same inputs.
2. Does not introduce observable
   side effects.

Consider:

```typescript
function calculateTotalStars(
  repositories: readonly Repository[]
): number {
  return repositories.reduce(
    (total, repository) =>
      total + repository.stars,
    0
  );
}
```

React usage:

```tsx
const totalStars =
  calculateTotalStars(repositories);
```

The calculation depends only on
the provided repositories.

It does not mutate the collection,
perform network requests, or update
React state.

Pure functions are particularly
appropriate for deriving values
during rendering.

React may evaluate rendering logic
multiple times.

Render calculations should therefore
remain pure.

---

## 9. Derived State and Immutability

Consider:

```tsx
const sortedRepositories =
  repositories.sort(
    (a, b) => b.stars - a.stars
  );
```

Array.prototype.sort mutates the
original array.

If repositories comes from React
state, props, or a TanStack Query
cache, this mutation can introduce
unexpected behavior.

A safer implementation is:

```tsx
const sortedRepositories =
  [...repositories].sort(
    (a, b) => b.stars - a.stars
  );
```

Alternatively, when supported:

```tsx
const sortedRepositories =
  repositories.toSorted(
    (a, b) => b.stars - a.stars
  );
```

toSorted returns a new array
without mutating the original.

It requires an appropriate JavaScript
runtime and TypeScript library target.

### Engineering Concepts Reinforced

- Immutability
- Array transformations
- Object references
- Pure functions
- Referential equality

Derived calculations should not
modify their source data.

---

# Part C — Redundant State and Effects

## 10. The Redundant State Anti-Pattern

Consider:

```tsx
function Profile() {
  const [firstName, setFirstName] =
    useState("");

  const [lastName, setLastName] =
    useState("");

  const [fullName, setFullName] =
    useState("");

  useEffect(() => {
    setFullName(
      `${firstName} ${lastName}`
    );
  }, [firstName, lastName]);

  return <p>{fullName}</p>;
}
```

fullName is completely determined
by firstName and lastName.

However, the implementation stores
it as independent state and uses
an effect to synchronize it.

This introduces an unnecessary
state update and rendering cycle.

---

## 11. Refactoring Redundant State

The previous implementation can
be simplified:

```tsx
function Profile() {
  const [firstName, setFirstName] =
    useState("");

  const [lastName, setLastName] =
    useState("");

  const fullName =
    `${firstName} ${lastName}`;

  return <p>{fullName}</p>;
}
```

The derived value is calculated
during rendering.

There is no additional state
variable or synchronization effect.

### Benefits

- Fewer state variables
- Fewer dependencies
- Less synchronization logic
- Fewer opportunities for inconsistent values
- Avoidance of an unnecessary state update
- Simpler testing

---

## 12. Understanding the Additional Render Cycle

Consider:

```tsx
const [query, setQuery] = useState("");
const [filteredItems, setFilteredItems] =
  useState<Item[]>([]);

useEffect(() => {
  setFilteredItems(
    items.filter(item =>
      item.name.includes(query)
    )
  );
}, [items, query]);
```

When query changes, the conceptual
sequence is:

```text
Query changes
    |
    v
Component renders
    |
    v
Component commits
    |
    v
Effect executes
    |
    v
Filtered state is updated
    |
    v
Another render is scheduled
```

The initial render after the query
change can contain the previous
filteredItems value.

The effect subsequently requests
another update.

The exact rendering behavior depends
on React scheduling and whether
the state update can be skipped.

A better implementation is:

```tsx
const filteredItems = items.filter(
  item => item.name.includes(query)
);
```

Now the filtered collection is
calculated as part of the render
that uses the updated query.

---

## 13. Effects Are for Synchronization

React effects are primarily used
to synchronize a component with
systems outside React's rendering
process.

Examples include:

- Browser event subscriptions
- Timers
- WebSocket connections
- External libraries
- Imperative browser APIs
- Network requests when appropriate

An effect is not automatically
required whenever one value
depends on another value.

Consider:

```tsx
useEffect(() => {
  setIsEmpty(items.length === 0);
}, [items]);
```

This is unnecessary because
isEmpty is a synchronous calculation.

```tsx
const isEmpty = items.length === 0;
```

### Engineering Principle

> Do not introduce an effect merely
> to calculate information that is
> already available during rendering.

---

## 14. Derived Values vs External Synchronization

Consider:

```tsx
const documentTitle =
  `${username} | SignalBoard`;
```

documentTitle is derived information.

Updating the browser document title
is an external synchronization operation.

```tsx
useEffect(() => {
  document.title = documentTitle;
}, [documentTitle]);
```

The calculation itself does not
require an effect.

Synchronizing the calculated value
with the browser may require one.

In Next.js, framework metadata APIs
may be more appropriate for managing
route-level document titles.

### Important Distinction

Calculating a value and performing
an external side effect are two
different responsibilities.

---

## 15. Event Handlers vs Effects

Consider:

```tsx
useEffect(() => {
  setPage(1);
}, [username]);
```

This resets pagination after
username changes.

If username changes only through
a particular search submission,
the reset may belong in that
event handler instead.

```tsx
function handleSearch(nextUsername: string) {
  setUsername(nextUsername);
  setPage(1);
}
```

The event handler expresses the
complete application transition.

React can batch these updates
when appropriate.

### Important Limitation

This approach assumes that all
relevant username changes pass
through the coordinated transition.

If username can also change through
URL navigation, external props,
or another source, the architecture
must account for those changes.

Possible solutions include:

- A shared transition function
- A reducer
- URL-owned navigation state
- Resetting an appropriate component
  boundary using a key

The objective is to model the
transition explicitly rather than
automatically introduce an effect.

---

# Part D — Practical Derived State Patterns

## 16. Derived Boolean Values

Consider:

```tsx
const [username, setUsername] =
  useState("");

const canSearch =
  username.trim().length > 0;
```

Usage:

```tsx
<button disabled={!canSearch}>
  Search
</button>
```

There is no need for:

```tsx
const [canSearch, setCanSearch] =
  useState(false);
```

canSearch is completely determined
by username.

Other examples:

```tsx
const isEmpty = items.length === 0;

const hasSelection = selectedId !== null;

const isFirstPage = page === 1;

const canGoNext = hasMore && !isFetching;
```

These are derived boolean values.

---

## 17. Derived Collections

Consider:

```tsx
const [query, setQuery] = useState("");

const normalizedQuery =
  query.trim().toLowerCase();

const filteredRepositories =
  repositories.filter(repository =>
    repository.name
      .toLowerCase()
      .includes(normalizedQuery)
  );
```

The filtered collection depends on:

- repositories
- query

Neither input needs to be duplicated.

When either changes and the
component renders, the filtered
collection is recalculated.

This reinforces our previous
JavaScript Array Transformations
article.

---

## 18. Derived Sorted Collections

```tsx
type SortOrder =
  | "stars"
  | "name"
  | "updated";

const [sortOrder, setSortOrder] =
  useState<SortOrder>("stars");
```

A pure sorting function:

```typescript
function sortRepositories(
  repositories: readonly Repository[],
  sortOrder: SortOrder
): Repository[] {
  const result = [...repositories];

  switch (sortOrder) {
    case "stars":
      return result.sort(
        (a, b) => b.stars - a.stars
      );

    case "name":
      return result.sort(
        (a, b) =>
          a.name.localeCompare(b.name)
      );

    case "updated":
      return result.sort(
        (a, b) =>
          Date.parse(b.updatedAt) -
          Date.parse(a.updatedAt)
      );

    default:
      return assertNever(sortOrder);
  }
}

function assertNever(value: never): never {
  throw new Error(
    `Unexpected sort order: ${String(value)}`
  );
}
```

Usage:

```tsx
const sortedRepositories =
  sortRepositories(repositories, sortOrder);
```

This example assumes updatedAt
contains a valid date string.

External date values should be
validated at an appropriate
application boundary.

### Engineering Concepts Reinforced

- Pure functions
- Immutability
- Literal union types
- Exhaustive checking
- Type narrowing
- Array sorting

---

## 19. Composing Derived Values

Derived calculations can form
a sequence.

```tsx
const normalizedQuery =
  query.trim().toLowerCase();

const filteredRepositories =
  repositories.filter(repository =>
    repository.name
      .toLowerCase()
      .includes(normalizedQuery)
  );

const sortedRepositories =
  sortRepositories(
    filteredRepositories,
    sortOrder
  );

const visibleRepositories =
  sortedRepositories.slice(
    (page - 1) * pageSize,
    page * pageSize
  );
```

Conceptual data pipeline:

```text
Source repositories
        |
        v
Filter by query
        |
        v
Sort by preference
        |
        v
Select current page
        |
        v
Visible repositories
```

Each transformation receives
the output of the preceding
transformation.

The intermediate collections
do not require independent
React state variables.

This is an application of
function composition and
declarative data transformation.

---

## 20. Derived Aggregations

Consider:

```tsx
const totalStars = repositories.reduce(
  (total, repository) =>
    total + repository.stars,
  0
);

const totalForks = repositories.reduce(
  (total, repository) =>
    total + repository.forks,
  0
);

const averageStars =
  repositories.length === 0
    ? 0
    : totalStars / repositories.length;
```

These values are derived metrics.

The empty collection check avoids
division by zero.

For multiple related aggregations,
a single traversal may be appropriate:

```tsx
const summary = repositories.reduce(
  (result, repository) => ({
    totalStars:
      result.totalStars + repository.stars,

    totalForks:
      result.totalForks + repository.forks,
  }),
  {
    totalStars: 0,
    totalForks: 0,
  }
);
```

This example prioritizes clarity.

For large datasets, consider the
cost of creating intermediate
objects and measure performance
before optimizing.

---

## 21. Derived Form Validation

```tsx
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const isEmailPresent =
  email.trim().length > 0;

const isPasswordLongEnough =
  password.length >= 8;

const canSubmit =
  isEmailPresent && isPasswordLongEnough;
```

The validation flags are derived.

They do not need independent
state variables.

Usage:

```tsx
<button disabled={!canSubmit}>
  Submit
</button>
```

These checks are illustrative
form requirements, not comprehensive
email or password validation.

Actual submission data should be
validated against the application's
complete requirements.

---

## 22. Derived Validation with Zod

```tsx
import { z } from "zod";

const SearchSchema = z.object({
  username: z.string().trim().min(1),
  page: z.number().int().positive(),
});
```

Component state:

```tsx
const [username, setUsername] =
  useState("");

const [page, setPage] =
  useState(1);
```

Derived validation:

```tsx
const validation = SearchSchema.safeParse({
  username,
  page,
});

const isValid = validation.success;
```

The result can be narrowed:

```tsx
if (validation.success) {
  console.log(validation.data);
} else {
  console.log(validation.error.issues);
}
```

This reinforces:

- Runtime validation
- Discriminated unions
- Type narrowing
- Compile-time versus runtime

### Engineering Consideration

Validation during rendering should
be synchronous and free of side effects.

Expensive or asynchronous validation
may require a different architecture.

Also distinguish validation results
from independent interaction state,
such as whether a field has been
touched or a submission attempted.

---

## 23. Derived Display Values

Consider:

```tsx
const displayName =
  developer.name ?? developer.username;

const repositoryLabel =
  `${repositoryCount} ${
    repositoryCount === 1
      ? "repository"
      : "repositories"
  }`;
```

These are presentation values
derived from application data.

Other examples include:

- Formatted dates
- Formatted numbers
- Display labels
- Status descriptions
- Conditional CSS classes
- Accessibility descriptions

Avoid storing formatted presentation
values when the original information
is already available.

---

## 24. Derived Conditional Styling

```tsx
const canGoNext =
  hasMore && !isFetching;

const nextButtonClass = [
  "rounded-md px-4 py-2",
  "transition-colors",
  canGoNext
    ? "bg-blue-600 text-white"
    : "cursor-not-allowed bg-slate-200 text-slate-500",
].join(" ");
```

Usage:

```tsx
<button
  disabled={!canGoNext}
  className={nextButtonClass}
>
  Next
</button>
```

The button styling is derived
from its current availability.

There is no need to store
nextButtonClass as React state.

### Tailwind Explanation

| Class | Responsibility |
|---|---|
| rounded-md | Applies a medium border radius |
| px-4 | Adds horizontal padding |
| py-2 | Adds vertical padding |
| transition-colors | Transitions color changes |
| bg-blue-600 | Applies an enabled background |
| text-white | Applies white text |
| cursor-not-allowed | Indicates unavailable interaction |
| bg-slate-200 | Applies a disabled background |
| text-slate-500 | Applies muted text |

The class names are complete
static strings, allowing Tailwind
to detect them during source scanning.

---

# Part E — State Normalization and Selection

## 25. Storing an Object vs Storing Its ID

Consider:

```tsx
const [repositories, setRepositories] =
  useState<Repository[]>([]);

const [selectedRepository, setSelectedRepository] =
  useState<Repository | null>(null);
```

selectedRepository may duplicate
an object already contained in
repositories.

If the repository collection
receives updated data, the selected
object may still reference the
previous version.

A normalized alternative is:

```tsx
const [selectedRepositoryId, setSelectedRepositoryId] =
  useState<number | null>(null);

const selectedRepository =
  repositories.find(
    repository =>
      repository.id === selectedRepositoryId
  ) ?? null;
```

The selected ID represents the
user's independent selection.

The selected object is derived
from the current collection.

---

## 26. Understanding State Normalization

State normalization involves
organizing application data to
reduce unnecessary duplication.

Consider:

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
}
```

Normalized representation:

```typescript
interface RepositoryState {
  byId: Record<number, Repository | undefined>;
  allIds: number[];
}
```

Selection:

```tsx
const [selectedId, setSelectedId] =
  useState<number | null>(null);

const selectedRepository =
  selectedId === null
    ? null
    : repositoryState.byId[selectedId] ?? null;
```

The entity is retrieved using
its identifier.

This pattern can be useful for:

- Shared entities
- Frequently updated collections
- Large collections
- Repeated entity lookups
- Relationships between entities

Normalization is not automatically
necessary for every collection.

A simple array may be sufficient
for small or straightforward datasets.

---

## 27. Derived Lookup Maps

Consider:

```tsx
const repositoriesById = new Map(
  repositories.map(repository => [
    repository.id,
    repository,
  ] as const)
);
```

Selection:

```tsx
const selectedRepository =
  selectedId === null
    ? null
    : repositoriesById.get(selectedId) ?? null;
```

The lookup map is derived from
repositories.

It does not need independent
state storage.

### Performance Consideration

Creating the map requires traversing
the collection and allocating memory.

For a single lookup, Array.find
may be simpler and sufficiently fast.

A map may be beneficial when
many lookups are required.

This reinforces the engineering
trade-offs discussed in the
Map and Set article.

---

## 28. Selection and Missing Entities

Consider:

```tsx
const selectedRepository =
  repositories.find(
    repository =>
      repository.id === selectedId
  ) ?? null;
```

The selected repository may be
missing because:

- The repository was deleted.
- The collection was refreshed.
- A filter excludes the repository.
- The repository belongs to another page.
- The relevant data has not loaded.

The application must decide what
a missing selected entity means.

Possible behaviors include:

- Display no selected repository.
- Preserve the selected ID.
- Clear the selection during an
  explicit application transition.
- Retrieve the entity separately.

### Important Distinction

The current selected ID and the
currently available selected object
are not necessarily equivalent.

For paginated data, an entity may
exist even when it is absent from
the current page.

---

# Part F — Derived State vs Independent State

## 29. Not Every Related Value Is Redundant

Consider:

```tsx
const [inputValue, setInputValue] =
  useState("");

const [submittedUsername, setSubmittedUsername] =
  useState("");
```

These values may sometimes match.

However, they represent different
application responsibilities.

inputValue represents the current
user editing state.

submittedUsername represents the
committed search.

Typing into the input should not
necessarily change the submitted
search.

Therefore, submittedUsername cannot
always be calculated from inputValue.

Both values may be legitimate
independent state.

---

## 30. Draft State vs Committed State

```tsx
function handleSubmit(
  event: React.FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  const nextUsername = inputValue.trim();

  if (!nextUsername) {
    return;
  }

  setSubmittedUsername(nextUsername);
}
```

Before submission:

```text
inputValue = "react"
submittedUsername = "octocat"
```

After submission:

```text
inputValue = "react"
submittedUsername = "react"
```

The submitted value represents
a historical user decision.

It cannot be reconstructed from
the current draft alone.

### Engineering Principle

A value requires independent state
when its current value depends on
information or events that cannot
be reconstructed from the current
available inputs.

---

## 31. Historical State

Consider:

```tsx
const [query, setQuery] = useState("");

const [previousSearch, setPreviousSearch] =
  useState("");
```

previousSearch may represent the
last submitted search before
the current one.

This information cannot necessarily
be derived from query.

It represents application history.

Other examples include:

- Undo history
- Previous selections
- Last successful submission
- Previously visited pages
- User interaction history

Historical information often
requires independent storage.

---

## 32. Interaction State vs Derived Validation

Consider:

```tsx
const [email, setEmail] = useState("");

const [touched, setTouched] =
  useState(false);

const isValid =
  email.trim().length > 0;

const showError =
  touched && !isValid;
```

email is source state.

touched is independent interaction
state.

isValid is derived from email.

showError is derived from touched
and isValid.

The application cannot determine
whether the field was previously
touched merely by inspecting
the current email value.

This demonstrates how independent
state and derived values can
work together.

---

## 33. Time-Dependent Values

Consider:

```tsx
const elapsedTime =
  Date.now() - startedAt;
```

The calculation depends on the
current time.

However, the passage of time
does not automatically cause
a React component to render.

A timer or external subscription
may be required to provide
an updated time snapshot.

```tsx
const [now, setNow] = useState(
  () => Date.now()
);

useEffect(() => {
  const intervalId = setInterval(() => {
    setNow(Date.now());
  }, 1000);

  return () => clearInterval(intervalId);
}, []);

const elapsedTime = now - startedAt;
```

The effect synchronizes React
with an external timer.

elapsedTime remains a derived value.

### Important Distinction

Some derived values depend on
external information that must
first be made available to React.

---

## 34. Debounced Values

Consider:

```tsx
const [query, setQuery] = useState("");

const [debouncedQuery, setDebouncedQuery] =
  useState("");
```

A debounced query depends on
both the input and the passage
of time.

```tsx
useEffect(() => {
  const timeoutId = setTimeout(() => {
    setDebouncedQuery(query);
  }, 400);

  return () => clearTimeout(timeoutId);
}, [query]);
```

debouncedQuery cannot be calculated
from the current query alone.

The timing behavior is part of
its meaning.

This is different from:

```tsx
const normalizedQuery =
  query.trim().toLowerCase();
```

normalizedQuery is a synchronous
derived calculation.

debouncedQuery is a time-dependent
value.

---

## 35. Derived State vs State Initialized from Props

Consider:

```tsx
function SearchInput({
  initialValue,
}: {
  initialValue: string;
}) {
  const [value, setValue] =
    useState(initialValue);

  return (
    <input
      value={value}
      onChange={event =>
        setValue(event.target.value)
      }
    />
  );
}
```

initialValue establishes the
initial local state.

Later changes to initialValue
do not automatically replace
the local state.

This may be intentional when
the component owns an editable draft.

However, consider:

```tsx
function SearchInput({
  value,
}: {
  value: string;
}) {
  const [localValue, setLocalValue] =
    useState(value);
}
```

If localValue must always equal
the controlling prop, the local
state is unnecessary.

Use the prop directly.

The distinction depends on the
component's ownership contract.

---

# Part G — Memoization and Derived State

## 36. Calculating During Every Render

Consider:

```tsx
const total = items.reduce(
  (sum, item) => sum + item.price,
  0
);
```

This calculation executes whenever
the component renders.

For small collections, this is
often entirely appropriate.

Do not assume that every derived
value requires memoization.

Ordinary calculations are usually
simpler to understand and maintain.

---

## 37. Using useMemo

React provides useMemo to cache
the result of a calculation
between renders when its dependencies
remain unchanged.

```tsx
import { useMemo } from "react";

const filteredRepositories = useMemo(
  () =>
    repositories.filter(repository =>
      repository.name.includes(query)
    ),
  [repositories, query]
);
```

React compares the dependencies
using Object.is.

When a dependency changes,
React recalculates the value.

When dependencies remain unchanged,
React can reuse the cached result.

### Important Distinction

useMemo does not introduce
independent application state.

The result remains derived from
repositories and query.

---

## 38. useMemo vs useState

| Characteristic | useMemo | useState |
|---|---|---|
| Primary purpose | Cache a calculation | Remember application state |
| Value source | Calculation and dependencies | Initial value and updates |
| Explicit setter | No | Yes |
| Recalculation | Dependency changes or cache invalidation | Not a derived calculation |
| Independent application state | No | Yes |
| Appropriate for expensive pure calculations | Yes, when beneficial | Generally not |
| Required for semantic correctness | No | Can be |

useMemo is a performance optimization.

React may discard its cache.

Application correctness should
not depend on the continued
existence of a memoized value.

---

## 39. When Should useMemo Be Used?

Consider useMemo when:

- A calculation is measurably expensive.
- A large collection is repeatedly
  filtered or sorted.
- Dependencies frequently remain unchanged.
- A stable derived reference helps
  an appropriately memoized child.
- Profiling identifies avoidable work.

Avoid unnecessary useMemo for
trivial calculations.

```tsx
const isEmpty = items.length === 0;
```

The following is usually unnecessary:

```tsx
const isEmpty = useMemo(
  () => items.length === 0,
  [items]
);
```

Memoization itself introduces
dependency management, comparisons,
memory usage and additional complexity.

---

## 40. Memoization and Referential Equality

Consider:

```tsx
const filteredItems =
  items.filter(item => item.active);
```

Array.filter returns a new array.

Even when the contents are
equivalent, the array reference
may be different on each render.

```typescript
[] === []; // false
```

If filteredItems is passed to
a memoized child, a new reference
may prevent that child from
skipping a render.

```tsx
const filteredItems = useMemo(
  () => items.filter(item => item.active),
  [items]
);
```

This can preserve the derived
array reference while items
remains unchanged and React
retains the cache.

This relationship will be examined
more deeply in the Memoization article.

---

## 41. Incorrect useMemo Dependencies

Incorrect:

```tsx
const filteredRepositories = useMemo(
  () =>
    repositories.filter(repository =>
      repository.name.includes(query)
    ),
  [repositories]
);
```

The calculation also depends on query.

Omitting query can cause the
memoized result to become outdated.

Correct:

```tsx
const filteredRepositories = useMemo(
  () =>
    repositories.filter(repository =>
      repository.name.includes(query)
    ),
  [repositories, query]
);
```

### Engineering Principle

Dependencies should describe the
reactive values used by the
calculation.

Do not omit dependencies merely
to reduce recalculations.

---

## 42. Unstable Dependencies

Consider:

```tsx
const options = {
  query,
  sortOrder,
};

const visibleRepositories = useMemo(
  () =>
    filterAndSort(repositories, options),
  [repositories, options]
);
```

options is recreated during
each render.

Its reference changes even when
query and sortOrder are unchanged.

A simpler implementation is:

```tsx
const visibleRepositories = useMemo(
  () =>
    filterAndSort(repositories, {
      query,
      sortOrder,
    }),
  [repositories, query, sortOrder]
);
```

The dependency array now describes
the actual reactive inputs.

This reinforces JavaScript object
identity and referential equality.

---

## 43. Memoization Does Not Fix Mutation

Consider:

```tsx
repositories.push(newRepository);
```

If the array reference remains
unchanged, a memoized calculation
depending on that reference may
not recalculate.

Correct:

```tsx
setRepositories(previous => [
  ...previous,
  newRepository,
]);
```

A new array reference represents
the updated collection.

Memoization depends on appropriate
state update practices.

It does not compensate for
incorrect mutation.

---

# Part H — Practical Applications in SignalBoard

## 44. Developers Page: Removing Redundant Synchronization

Consider the following illustrative
implementation:

```tsx
const [inputValue, setInputValue] =
  useState("");

const [username, setUsername] =
  useState("");

useEffect(() => {
  setInputValue(username);
}, [username]);
```

This effect forces the draft
input to follow the submitted
username whenever username changes.

However, if inputValue is already
updated through the controlled
input and the submitted username
changes through the search handler,
the effect may be unnecessary.

```tsx
<input
  value={inputValue}
  onChange={event =>
    setInputValue(event.target.value)
  }
/>
```

Submission:

```tsx
function handleSearch(
  event: React.FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  const nextUsername = inputValue.trim();

  if (!nextUsername) {
    return;
  }

  setUsername(nextUsername);
}
```

Each state variable has a clear
responsibility.

The input remains independently
editable.

The committed username changes
when the user submits a search.

### Engineering Consideration

If the application must also
synchronize the input with browser
navigation or externally initiated
username changes, that requirement
must be handled explicitly.

Removing an effect is appropriate
when the synchronization itself
is unnecessary, not simply because
effects should always be avoided.

---

## 45. Developers Page: Derived Pagination Availability

Consider:

```tsx
const [page, setPage] = useState(1);
```

The repository query provides
pagination information.

```tsx
const hasMore =
  data?.pagination.hasMore ?? false;
```

Button availability can be derived:

```tsx
const canGoPrevious = page > 1;

const canGoNext = hasMore;
```

Usage:

```tsx
<button
  disabled={!canGoPrevious}
  onClick={() =>
    setPage(previous =>
      Math.max(1, previous - 1)
    )
  }
>
  Previous
</button>

<button
  disabled={!canGoNext}
  onClick={() =>
    setPage(previous => previous + 1)
  }
>
  Next
</button>
```

The page is independent navigation
state.

hasMore comes from the repository
query result.

Button availability is derived
from these existing sources.

There is no need for independent
canGoPrevious and canGoNext state.

---

## 46. Developers Page: Deriving Repository Summaries

Consider:

```tsx
const repositories =
  data?.items ?? [];
```

A summary of the currently loaded
repositories can be calculated:

```tsx
const totalStars = repositories.reduce(
  (total, repository) =>
    total + repository.stars,
  0
);

const repositoryCount =
  repositories.length;
```

### Important Data Scope Consideration

If repositories contains only
the current API page, these
calculations describe that page.

They do not necessarily describe
all repositories belonging to
the developer.

A total calculated from one page
must not be presented as the
developer's complete repository total.

Complete developer insights may
require a dedicated server-side
aggregation or additional data.

This reinforces the importance
of understanding data scope
before deriving metrics.

---

## 47. Technology Page: Flattening Infinite Query Pages

TanStack Query's useInfiniteQuery
returns paginated data.

Conceptually:

```typescript
interface StoryPage {
  items: Story[];
  hasMore: boolean;
}
```

The query result contains pages.

```tsx
const stories =
  data?.pages.flatMap(
    page => page.items
  ) ?? [];
```

stories is derived from the
infinite query data.

There is no need to create
a separate state variable and
manually append query results.

Avoid:

```tsx
const [stories, setStories] =
  useState<Story[]>([]);

useEffect(() => {
  setStories(
    data?.pages.flatMap(
      page => page.items
    ) ?? []
  );
}, [data]);
```

This duplicates information
already managed by TanStack Query.

### SignalBoard Architecture

The Technology page can continue
using useInfiniteQuery.

The Developers page can continue
using Previous and Next pagination.

Derived state principles apply
to both pagination strategies.

---

## 48. Technology Page: Derived Loading Indicators

TanStack Query exposes information
about query state.

For an infinite query:

```tsx
const canLoadMore =
  hasNextPage && !isFetchingNextPage;
```

Usage:

```tsx
<button
  disabled={!canLoadMore}
  onClick={() => {
    if (canLoadMore) {
      void fetchNextPage();
    }
  }}
>
  Load more
</button>
```

The availability of the button
is derived from query state.

A separate local isLoadingMore
state variable is generally
unnecessary when the query already
provides isFetchingNextPage.

### Important Distinction

A background refetch and fetching
the next page are not necessarily
the same operation.

Use the appropriate query status
for the intended user interaction.

Depending on the application,
additional guards against concurrent
fetches may also be appropriate.

---

## 49. Locations Page: Derived Search Results

Consider:

```typescript
interface LocationResult {
  placeId: string;
  formatted: string;
  countryCode: string;
  resultType: string;
}
```

Source data:

```tsx
const locations =
  locationQuery.data?.results ?? [];
```

Independent filter state:

```tsx
const [countryFilter, setCountryFilter] =
  useState<string | null>(null);
```

Derived collection:

```tsx
const visibleLocations =
  countryFilter === null
    ? locations
    : locations.filter(
        location =>
          location.countryCode === countryFilter
      );
```

Derived count:

```tsx
const resultCount =
  visibleLocations.length;
```

The country filter represents
an independent user preference.

The visible collection and result
count are derived information.

This example assumes the API
returns the complete collection
to which the local filter applies.

---

## 50. Bookmarks: Deriving Membership

Consider:

```tsx
const [bookmarkedIds, setBookmarkedIds] =
  useState<number[]>([]);
```

Membership can be derived:

```tsx
const isBookmarked =
  bookmarkedIds.includes(story.id);
```

For repeated membership checks:

```tsx
const bookmarkedIdSet = useMemo(
  () => new Set(bookmarkedIds),
  [bookmarkedIds]
);
```

Usage:

```tsx
const isBookmarked =
  bookmarkedIdSet.has(story.id);
```

The Set is derived from the
bookmark identifiers.

It does not require independent
state.

### Engineering Consideration

Constructing a Set has a cost.

For a small collection and a
single membership check, includes
may be entirely sufficient.

Choose the data structure based
on actual access patterns.

---

# Part I — TanStack Query and Server State

## 51. Avoid Duplicating Server State

Consider:

```tsx
const { data } = useQuery({
  queryKey: ["repositories", username],
  queryFn: () => fetchRepositories(username),
});

const [repositories, setRepositories] =
  useState<Repository[]>([]);

useEffect(() => {
  setRepositories(data?.items ?? []);
}, [data]);
```

TanStack Query already manages
the fetched data.

Copying that data into local
state introduces another owner.

A simpler implementation is:

```tsx
const repositories =
  data?.items ?? [];
```

The component consumes the query
data directly.

Additional local state may be
appropriate when creating an
independently editable draft,
but the distinction must be
intentional.

---

## 52. Transforming Query Data with select

TanStack Query supports a select
option for transforming the data
observed by a query consumer.

```tsx
const repositoryNamesQuery = useQuery({
  queryKey: ["repositories", username],

  queryFn: () =>
    fetchRepositories(username),

  select: data =>
    data.items.map(repository => ({
      id: repository.id,
      name: repository.name,
    })),
});
```

The query consumer receives the
selected representation.

The original query cache data
is not replaced by the selected
representation.

### Appropriate Use Cases

- Selecting a subset of query data
- Transforming query results
- Deriving presentation-friendly values
- Subscribing to a particular projection

select should remain a pure
transformation.

It should not perform unrelated
side effects or mutate query data.

---

## 53. select vs Component-Level Derivation

Component-level derivation:

```tsx
const { data } = useQuery({
  queryKey: ["repositories", username],
  queryFn: () => fetchRepositories(username),
});

const repositoryCount =
  data?.items.length ?? 0;
```

Query-level selection:

```tsx
const selectRepositoryCount = (
  data: RepositoryResponse
) => data.items.length;

const { data: repositoryCount } = useQuery({
  queryKey: ["repositories", username],

  queryFn: () =>
    fetchRepositories(username),

  select: selectRepositoryCount,
});
```

Both approaches can be valid.

### Component-Level Derivation

Useful when the calculation depends
on component state, props or
multiple data sources.

### Query select

Useful when the desired representation
can be calculated directly from
the query result.

A stable selector reference can
help avoid unnecessary selector
execution.

---

## 54. Stable Empty Collection References

Consider:

```tsx
const repositories =
  data?.items ?? [];
```

When data is unavailable, a new
empty array may be created
during every render.

This can matter if repositories
is used as a memoization dependency
or passed to a memoized child.

A stable fallback can be defined
outside the component:

```typescript
const EMPTY_REPOSITORIES:
  readonly Repository[] = [];
```

Usage:

```tsx
const repositories =
  data?.items ?? EMPTY_REPOSITORIES;
```

This avoids creating a new fallback
array on each render.

The fallback should not be mutated.

### Engineering Consideration

Do not introduce this optimization
automatically for every empty array.

It is particularly relevant when
reference stability has a concrete
purpose.

---

## 55. Derived Data and Query Keys

Consider:

```tsx
const normalizedUsername =
  inputValue.trim().toLowerCase();
```

For live search, a normalized
value may participate in a query key.

```tsx
const developerQuery = useQuery({
  queryKey: [
    "developer",
    normalizedUsername,
  ],

  queryFn: () =>
    fetchDeveloper(normalizedUsername),

  enabled: normalizedUsername.length > 0,
});
```

However, if the search should
only execute after submission,
the query key should use the
committed username instead.

```tsx
queryKey: ["developer", submittedUsername]
```

The query key must represent
the data requested by the
query function.

Changing a query key does not
guarantee a network request.

Cache availability, freshness
and query configuration determine
whether fetching is necessary.

---

# Part J — Next.js and Architectural Boundaries

## 56. Derived Values in Server Components

Derived values do not require
React client hooks.

A Server Component can calculate
information from server-fetched data.

```tsx
import "server-only";

export default async function RepositorySummary() {
  const repositories =
    await getRepositories();

  const totalStars =
    repositories.reduce(
      (total, repository) =>
        total + repository.stars,
      0
    );

  return (
    <section>
      <p>Total stars: {totalStars}</p>
    </section>
  );
}
```

The calculation occurs on the server.

There is no requirement for
useState, useEffect or useMemo.

### Engineering Principle

Perform calculations in the
appropriate architectural layer.

Do not introduce a Client Component
merely because a value needs
to be calculated.

---

## 57. Derived Values in Client Components

Consider:

```tsx
"use client";

import { useState } from "react";

interface RepositoryListProps {
  repositories: Repository[];
}

export function RepositoryList({
  repositories,
}: RepositoryListProps) {
  const [query, setQuery] =
    useState("");

  const filteredRepositories =
    repositories.filter(repository =>
      repository.name.includes(query)
    );

  return (
    <>
      <input
        value={query}
        onChange={event =>
          setQuery(event.target.value)
        }
      />

      <ul>
        {filteredRepositories.map(repository => (
          <li key={repository.id}>
            {repository.name}
          </li>
        ))}
      </ul>
    </>
  );
}
```

The Client Component is required
because it manages interactive state.

The derived collection is calculated
from the received repositories
and the current query.

---

## 58. Server and Client Composition Rule

A Server Component can render
a Client Component and pass
appropriate serializable data
to it.

A Server Component can also
pass rendered Server Component
content into a Client Component
through children or other
renderable props.

A Client Component should not
directly import a component that
must remain server-only.

### SignalBoard Application

Server-side responsibilities may
include:

- External API access
- Sensitive credentials
- Runtime validation
- Data aggregation
- Server-only business logic

Client-side responsibilities may
include:

- Controlled search inputs
- Interactive filters
- Local sorting
- Selection state
- Interactive pagination

Derived calculations may exist
on either side depending on
their inputs and responsibilities.

---

## 59. Choosing Where to Derive Data

Consider calculating developer
insights.

Possible approaches include:

### Server-Side Derivation

Appropriate when:

- The calculation requires private data.
- The dataset is too large to
  transfer efficiently.
- The result should represent
  the complete server-side dataset.
- The calculation depends on
  server-only resources.

### Client-Side Derivation

Appropriate when:

- The required data is already available.
- The calculation depends on
  interactive client state.
- The calculation is inexpensive.
- Immediate feedback is desirable.

### Query-Level Selection

Appropriate when:

- A consumer needs a particular
  projection of query data.
- The transformation depends
  primarily on the query result.

The correct architectural layer
depends on data ownership, data
scope and application requirements.

---

# Part K — Advanced State Modeling

## 60. Avoiding Contradictory State

Consider:

```tsx
const [isLoading, setIsLoading] =
  useState(false);

const [isSuccess, setIsSuccess] =
  useState(false);

const [isError, setIsError] =
  useState(false);
```

These independent booleans can
represent contradictory combinations.

For example:

```text
isLoading = true
isSuccess = true
isError = true
```

A discriminated union can model
a mutually exclusive request lifecycle.

```typescript
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```

State:

```tsx
const [requestState, setRequestState] =
  useState<RequestState<Repository[]>>({
    status: "idle",
  });
```

Derived booleans:

```tsx
const isLoading =
  requestState.status === "loading";

const isSuccess =
  requestState.status === "success";

const isError =
  requestState.status === "error";
```

The request status is authoritative.

The booleans are derived.

### Important Limitation

Some real query systems distinguish
data availability from fetch activity.

For example, successful cached
data can coexist with a background
refetch.

Model separate dimensions when
they represent genuinely independent
information.

---

## 61. Deriving State from a Reducer

Consider:

```typescript
interface SearchState {
  query: string;
  page: number;
  sortOrder: SortOrder;
}
```

Reducer actions:

```typescript
type SearchAction =
  | { type: "SET_QUERY"; query: string }
  | { type: "SET_PAGE"; page: number }
  | { type: "SET_SORT"; sortOrder: SortOrder };
```

Reducer:

```typescript
function searchReducer(
  state: SearchState,
  action: SearchAction
): SearchState {
  switch (action.type) {
    case "SET_QUERY":
      return {
        ...state,
        query: action.query,
        page: 1,
      };

    case "SET_PAGE":
      return {
        ...state,
        page: Math.max(1, action.page),
      };

    case "SET_SORT":
      return {
        ...state,
        sortOrder: action.sortOrder,
        page: 1,
      };

    default:
      return assertNever(action);
  }
}
```

Component:

```tsx
const [state, dispatch] = useReducer(
  searchReducer,
  {
    query: "",
    page: 1,
    sortOrder: "stars",
  }
);
```

Derived values:

```tsx
const normalizedQuery =
  state.query.trim().toLowerCase();

const canGoPrevious =
  state.page > 1;
```

The reducer manages application
state transitions.

Derived values remain outside
the stored state unless there
is a specific reason to store them.

---

## 62. Derived State and Selectors

A selector is a function that
retrieves or calculates information
from existing state.

```typescript
interface AppState {
  repositories: readonly Repository[];
  selectedRepositoryId: number | null;
}
```

Selector:

```typescript
function selectCurrentRepository(
  state: AppState
): Repository | null {
  return state.repositories.find(
    repository =>
      repository.id === state.selectedRepositoryId
  ) ?? null;
}
```

Usage:

```tsx
const selectedRepository =
  selectCurrentRepository(state);
```

Selectors help separate state
representation from data consumption.

Benefits include:

- Reusable calculations
- Centralized derivation logic
- Easier testing
- Reduced duplication
- Clear data dependencies

Selectors are not automatically
memoized.

Memoized selectors can be useful
when expensive calculations or
reference stability justify them.

---

## 63. Generic Selectors

Consider:

```typescript
function selectById<
  T extends { id: string | number }
>(
  items: readonly T[],
  id: T["id"] | null
): T | null {
  return items.find(
    item => item.id === id
  ) ?? null;
}
```

Usage:

```tsx
const selectedRepository =
  selectById(
    repositories,
    selectedRepositoryId
  );
```

The generic parameter preserves
the relationship between the
collection type, identifier and
returned entity.

This reinforces:

- Generics
- Generic constraints
- Indexed access types
- Type inference
- Pure functions

---

# Part L — Common Mistakes and Anti-Patterns

## 64. Storing Collection Length Separately

Incorrect:

```tsx
const [items, setItems] = useState<Item[]>([]);
const [count, setCount] = useState(0);
```

Better:

```tsx
const [items, setItems] = useState<Item[]>([]);

const count = items.length;
```

The count is derived from items.

However, an API-provided total
count may represent the complete
dataset rather than the current
loaded collection.

In that case, totalCount and
items.length have different meanings.

---

## 65. Storing Filtered Data Separately

Incorrect:

```tsx
const [filteredItems, setFilteredItems] =
  useState<Item[]>([]);

useEffect(() => {
  setFilteredItems(
    items.filter(item => item.active)
  );
}, [items]);
```

Better:

```tsx
const filteredItems =
  items.filter(item => item.active);
```

Use memoization only if the
calculation or reference stability
requires optimization.

---

## 66. Mutating Source Data During Derivation

Incorrect:

```tsx
const sortedItems = items.sort(compareItems);
```

Better:

```tsx
const sortedItems =
  [...items].sort(compareItems);
```

Derived calculations should not
mutate source state, props or
query cache data.

---

## 67. Updating State During Rendering

Incorrect:

```tsx
function RepositoryList({ repositories }) {
  const [count, setCount] = useState(0);

  setCount(repositories.length);

  return <p>{count}</p>;
}
```

An unconditional state update
during rendering can cause
repeated rendering and an error.

Better:

```tsx
function RepositoryList({ repositories }) {
  const count = repositories.length;

  return <p>{count}</p>;
}
```

React has limited advanced patterns
for conditionally adjusting state
during rendering, but they are
not required for ordinary derived
calculations.

---

## 68. Treating useMemo as State Storage

Incorrect conceptual assumption:

```tsx
const result = useMemo(
  () => calculateResult(items),
  []
);
```

If items can change, the empty
dependency array does not describe
the calculation's inputs.

Correct:

```tsx
const result = useMemo(
  () => calculateResult(items),
  [items]
);
```

useMemo should not be used to
preserve application information
that must remain available
independently of its inputs.

Use appropriate state storage
for information that must be
remembered.

---

## 69. Introducing Side Effects into useMemo

Incorrect:

```tsx
const result = useMemo(() => {
  localStorage.setItem("query", query);

  return query.trim();
}, [query]);
```

The calculation performs an
external side effect.

Memoization callbacks execute
during rendering and must remain
pure.

Better:

```tsx
const normalizedQuery = query.trim();

useEffect(() => {
  localStorage.setItem(
    "query",
    normalizedQuery
  );
}, [normalizedQuery]);
```

The calculation and external
synchronization are separated.

---

## 70. Confusing Local Filtering with Server Filtering

Consider:

```tsx
const filteredRepositories =
  repositories.filter(repository =>
    repository.name.includes(query)
  );
```

If repositories contains only
the current page, the filter
only searches that page.

It does not search repositories
that have not been loaded.

For a complete dataset search,
the query may need to be sent
to the server.

Derived state is limited by
the information available to
the calculation.

---

## 71. Removing Legitimate Independent State

Incorrect assumption:

```text
inputValue and submittedUsername
sometimes contain the same string.

Therefore, one of them must be
unnecessary.
```

The values may represent
different workflow stages.

Removing submittedUsername could
change a submission-based search
into a live search.

Before removing state, understand
its semantic responsibility.

Do not optimize away information
that the application must remember.

---

# Part M — Debugging and Testing

## 72. Debugging Derived State

When derived information is
incorrect, inspect:

1. The authoritative source state.
2. The current props.
3. The transformation function.
4. Whether source data was mutated.
5. Whether the calculation uses
   the correct data scope.
6. Whether an unnecessary local
   state copy exists.
7. Whether an effect is synchronizing
   duplicated information.
8. Whether memoization dependencies
   are complete.
9. Whether external values require
   runtime validation.
10. Whether the component has
    rendered with the expected inputs.

Useful tools include:

- React Developer Tools
- React Profiler
- IDE breakpoints
- TanStack Query Devtools
- Unit tests
- Browser developer tools

---

## 73. Testing Pure Derived Calculations

Consider:

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
}
```

Pure function:

```typescript
export function filterRepositories(
  repositories: readonly Repository[],
  query: string
): Repository[] {
  const normalizedQuery =
    query.trim().toLowerCase();

  return repositories.filter(
    repository =>
      repository.name
        .toLowerCase()
        .includes(normalizedQuery)
  );
}
```

Vitest:

```typescript
import { describe, expect, it } from "vitest";
import { filterRepositories } from "./filter-repositories";

describe("filterRepositories", () => {
  const repositories = [
    { id: 1, name: "react", stars: 100 },
    { id: 2, name: "typescript", stars: 50 },
    { id: 3, name: "react-native", stars: 80 },
  ];

  it("filters repositories by name", () => {
    const result =
      filterRepositories(repositories, "react");

    expect(result.map(item => item.id))
      .toEqual([1, 3]);
  });

  it("normalizes the search query", () => {
    const result =
      filterRepositories(repositories, " REACT ");

    expect(result).toHaveLength(2);
  });

  it("returns all repositories for an empty query", () => {
    const result =
      filterRepositories(repositories, "");

    expect(result).toEqual(repositories);
  });

  it("returns an empty collection when no match exists", () => {
    const result =
      filterRepositories(repositories, "unknown");

    expect(result).toEqual([]);
  });
});
```

The transformation can be tested
without rendering a React component.

---

## 74. Testing Immutability

Pure sorting function:

```typescript
export function sortByStars<
  T extends { stars: number }
>(
  items: readonly T[]
): T[] {
  return [...items].sort(
    (a, b) => b.stars - a.stars
  );
}
```

Test:

```typescript
it("sorts without mutating the original array", () => {
  const items = [
    { id: 1, stars: 10 },
    { id: 2, stars: 50 },
  ];

  const result = sortByStars(items);

  expect(result.map(item => item.id))
    .toEqual([2, 1]);

  expect(items.map(item => item.id))
    .toEqual([1, 2]);

  expect(result).not.toBe(items);
});
```

This verifies:

- Correct sorting
- Preservation of the source array
- Creation of a new array reference

---

## 75. Testing Derived UI

Consider:

```tsx
function RepositoryCount({
  repositories,
}: {
  repositories: Repository[];
}) {
  return (
    <p>
      Repositories: {repositories.length}
    </p>
  );
}
```

React Testing Library:

```tsx
it("updates the count when repositories change", () => {
  const { rerender } = render(
    <RepositoryCount repositories={[]} />
  );

  expect(
    screen.getByText("Repositories: 0")
  ).toBeInTheDocument();

  rerender(
    <RepositoryCount
      repositories={[
        {
          id: 1,
          name: "react",
          stars: 100,
        },
      ]}
    />
  );

  expect(
    screen.getByText("Repositories: 1")
  ).toBeInTheDocument();
});
```

This test assumes React Testing
Library, Vitest, a DOM environment
and jest-dom matchers are configured.

The test verifies observable
behavior rather than implementation
details such as the number of
state variables.

---

## 76. Testing Draft and Committed State

A submission-based search should
verify that editing the draft
does not immediately change
the committed search.

Example test requirements:

- Typing updates the input.
- Typing does not update the
  submitted username.
- Submitting updates the committed
  username.
- Invalid submissions are rejected.
- Pagination resets when appropriate.
- Existing search results remain
  associated with the committed query.

These tests protect the semantic
distinction between independent
state and derived information.

---

# Part N — Performance and Engineering Decisions

## 77. Computational Complexity

Different derived calculations
have different costs.

| Operation | Typical Complexity |
|---|---|
| Array length | O(1) |
| Boolean comparison | O(1) |
| Array.find | O(n) worst case |
| Array.includes | O(n) worst case |
| Array.filter | O(n) |
| Array.map | O(n) |
| Array.reduce | O(n) |
| Creating a Map or Set | Commonly O(n) |
| Comparison-based sorting | Commonly O(n log n) |

Actual performance depends on
the JavaScript implementation,
data distribution and callback cost.

ECMAScript does not prescribe
one particular sorting algorithm
or its exact time complexity.

For large datasets, consider:

- Avoiding repeated expensive work
- Memoization
- Appropriate data structures
- Server-side filtering
- Server-side aggregation
- Pagination
- Virtualized rendering

Derived state simplifies ownership.

It does not automatically make
every calculation inexpensive.

---

## 78. Derived State Decision Guide

Ask the following questions:

1. Can the value be calculated
   from current state or props?

2. Does the calculation require
   historical information?

3. Does it depend on an external
   system or the passage of time?

4. Can the calculation remain
   pure and synchronous?

5. Is the calculation expensive?

6. Does the result require stable
   reference identity for optimization?

7. Does the available dataset
   represent the intended data scope?

8. Is the value already managed
   by TanStack Query or another
   authoritative source?

These questions help determine
whether to use a calculation,
state, memoization, an effect
or another architectural approach.

---

## 79. Engineering Decision Table

| Requirement | Recommended Approach |
|---|---|
| Collection count | Calculate during rendering |
| Form validity | Derive from form values |
| Filtered collection | Pure transformation |
| Expensive filtered collection | Consider useMemo |
| Selected entity | Store ID and derive entity |
| Current draft input | useState |
| Submitted search value | Independent state |
| Historical search values | Appropriate state storage |
| Debounced search value | Timer-based synchronization |
| External browser subscription | Effect or appropriate external-store API |
| Remote server data | TanStack Query |
| Projection of query data | select or component-level derivation |
| Complete dataset aggregation | Appropriate server-side calculation |
| URL-controlled navigation | Derive from validated URL state |
| Editable copy of server data | Intentional local draft state |

---

# Part O — Interview Preparation

## 80. Interview Questions and Answers

### Question 1

What is derived state in React?

**Answer:**

Derived state is information
that can be calculated from
existing state, props or other
available application data.

It generally does not need
independent React state storage.

---

### Question 2

Why should redundant state be avoided?

**Answer:**

Redundant state introduces
multiple representations of
the same information.

These representations can become
inconsistent and require additional
synchronization, updates and tests.

---

### Question 3

Does every derived value require useState?

**Answer:**

No.

Most synchronous derived values
can be calculated directly during
rendering.

---

### Question 4

Why is useEffect unnecessary for
many derived calculations?

**Answer:**

The required information is
already available during rendering.

An effect that updates another
state variable can introduce
an additional rendering cycle
and temporary inconsistency.

---

### Question 5

What is the difference between
derived state and independent state?

**Answer:**

Derived state can be reconstructed
from currently available inputs.

Independent state represents
information that must be remembered
and cannot necessarily be
reconstructed from those inputs.

---

### Question 6

Why are pure functions appropriate
for deriving state?

**Answer:**

They calculate results from
their inputs without introducing
observable side effects.

This makes rendering predictable
and calculations easier to test.

---

### Question 7

Why should we avoid sorting
React state directly?

**Answer:**

Array.sort mutates the original
array.

Mutating state can violate React's
state update expectations and
introduce referential equality
problems.

Create a new array or use
toSorted when supported.

---

### Question 8

What is the difference between
useMemo and useState?

**Answer:**

useMemo caches a derived calculation
as a performance optimization.

useState stores independent
application information that
can be updated through a setter.

---

### Question 9

Should every derived calculation
be wrapped in useMemo?

**Answer:**

No.

Simple calculations generally
do not justify memoization.

Use memoization when measured
performance or meaningful
reference stability requirements
justify its cost.

---

### Question 10

What happens when a useMemo
dependency is omitted?

**Answer:**

React may reuse a cached result
even though an input used by
the calculation has changed.

This can produce outdated
derived information.

---

### Question 11

Why might storing a selected
entity ID be preferable to
storing the complete entity?

**Answer:**

The complete entity may duplicate
information already contained
in a collection.

Storing its ID allows the current
entity to be derived from the
authoritative collection.

---

### Question 12

What is state normalization?

**Answer:**

State normalization organizes
application data to reduce
unnecessary duplication and
improve access to related entities.

Entities can be stored by
identifier and referenced using
those identifiers.

---

### Question 13

Are draft state and committed
state necessarily redundant?

**Answer:**

No.

They may represent different
workflow stages.

The current draft can change
without changing the committed
application decision.

---

### Question 14

Why is a debounced value different
from an ordinary derived value?

**Answer:**

A debounced value depends on
the current input and the
passage of time.

It cannot necessarily be
calculated from the current
input alone.

---

### Question 15

How does derived state relate
to TanStack Query?

**Answer:**

TanStack Query already manages
remote server data.

Components can derive filtered
collections, summaries and
availability flags directly from
that data without copying it
into independent local state.

---

### Question 16

What does the TanStack Query
select option do?

**Answer:**

It transforms the query data
observed by a particular consumer.

It does not replace the original
query cache data with the
selected representation.

---

### Question 17

Why can filtering a paginated
collection produce misleading results?

**Answer:**

The loaded collection may represent
only part of the complete dataset.

A local filter only evaluates
the information currently available.

A complete search may require
server-side filtering.

---

### Question 18

Can a Server Component calculate
derived values?

**Answer:**

Yes.

Derived calculations do not
require client-side React hooks.

A Server Component can calculate
values from server-fetched data.

---

### Question 19

How can discriminated unions
reduce redundant state?

**Answer:**

A discriminated union can represent
valid application states using
one authoritative status.

Boolean flags can then be
derived from that status rather
than independently maintained.

---

### Question 20

What is a selector?

**Answer:**

A selector is a function that
retrieves or derives information
from existing state.

Selectors can centralize reusable
calculations and improve testability.

---

### Question 21

How would you identify unnecessary
state in an existing React component?

**Answer:**

I would inspect each state variable
and determine whether its value
can be reconstructed from existing
state, props or query data.

I would also examine effects that
only synchronize one React state
variable with another.

I would preserve independent
workflow, interaction and historical
state where required.

---

### Question 22

What is the relationship between
derived state and rendering performance?

**Answer:**

Deriving values during rendering
can eliminate unnecessary state
updates and synchronization renders.

However, expensive calculations
may still require optimization.

The objective is correct state
ownership first, followed by
measured performance optimization.

---

# Part P — Practical Exercises

## 81. Practical Exercises

### Exercise 1 — Remove Redundant State

Refactor:

```tsx
const [price, setPrice] = useState(20);
const [quantity, setQuantity] = useState(2);
const [total, setTotal] = useState(40);

useEffect(() => {
  setTotal(price * quantity);
}, [price, quantity]);
```

Requirements:

- Remove unnecessary state.
- Remove unnecessary effects.
- Preserve the calculated total.
- Explain the render behavior.

---

### Exercise 2 — Derived Form Validation

Create a form containing:

- Username
- Email
- Password
- Confirmation password

Derive:

- Whether each field is valid.
- Whether passwords match.
- Whether the form can be submitted.

Do not store validation booleans
as independent state.

Add a touched state to demonstrate
the difference between validation
and interaction history.

---

### Exercise 3 — Repository Filtering

Create a repository collection.

Implement:

- Controlled search input
- Case-insensitive filtering
- Derived result count
- Empty result message

Do not store the filtered
collection as independent state.

---

### Exercise 4 — Filtering, Sorting and Pagination

Using a complete local collection,
implement the following pipeline:

```text
Repositories
    -> Filter
    -> Sort
    -> Paginate
    -> Render
```

Store only the independent
application inputs.

Derive each intermediate collection.

Explain why the order of the
transformations matters.

---

### Exercise 5 — Selected Repository

Create a collection of repositories.

Store the selected repository ID.

Derive the selected repository
object from the collection.

Update a repository's stars
immutably.

Verify that the selected repository
displays the updated information.

---

### Exercise 6 — Map-Based Lookup

Create a repository lookup Map
from an array.

Compare:

```typescript
repositories.find(
  repository => repository.id === id
);
```

With:

```typescript
repositoriesById.get(id);
```

Explain:

- Construction cost
- Lookup behavior
- Memory usage
- When each approach is appropriate

---

### Exercise 7 — Draft vs Committed State

Create a controlled search form.

Requirements:

- Store the draft input.
- Store the submitted query.
- Derive the normalized draft.
- Derive the Search button availability.
- Update the committed query only
  after submission.

Identify every independent and
derived value.

---

### Exercise 8 — Infinite Query Data

Given:

```typescript
const pages = [
  { items: [{ id: 1 }, { id: 2 }] },
  { items: [{ id: 3 }, { id: 4 }] },
  { items: [{ id: 5 }] },
];
```

Derive:

- The flattened collection.
- The total loaded item count.
- The number of loaded pages.

Do not introduce additional state.

Explain how this relates to
TanStack Query's useInfiniteQuery.

---

### Exercise 9 — Memoization Experiment

Create a large repository collection.

Implement an expensive filtering
calculation.

Compare:

1. Direct calculation during rendering.
2. Calculation using useMemo.

Introduce an unrelated state
variable that triggers rendering.

Use React Profiler to investigate
whether memoization reduces work.

Do not assume the result before
measuring.

---

### Exercise 10 — Debug Unnecessary Effects

Implement a component that stores
a derived value using useState
and useEffect.

Use breakpoints to observe:

- Source state updates
- Component rendering
- Effect execution
- Derived state updates

Refactor the component to calculate
the value during rendering.

Compare the two implementations.

Account for additional development
checks performed by React Strict Mode.

---

### Exercise 11 — Discriminated Union State

Replace three independent
boolean state variables:

```typescript
isLoading
isSuccess
isError
```

With a discriminated union.

Derive the boolean flags from
the authoritative status.

Use exhaustive checking when
rendering the request states.

Explain when background fetching
may require an additional
independent state dimension.

---

### Exercise 12 — Unit Testing Derived Values

Write pure functions for:

- Repository filtering
- Repository sorting
- Total stars
- Selected repository lookup

Write Vitest tests covering:

- Normal inputs
- Empty collections
- Missing identifiers
- Case-insensitive matching
- Source array immutability

Explain why these calculations
can be tested without React.

---

## 82. Key Takeaways

- Derived state is information
  calculated from existing sources.
- Derived values do not necessarily
  require React state storage.
- Each logical piece of information
  should have one authoritative source.
- Ordinary JavaScript calculations
  are often sufficient.
- Derived calculations should remain pure.
- Source state and props should
  not be mutated.
- Redundant state creates synchronization
  responsibilities.
- Effects should not be introduced
  merely to calculate existing information.
- Event handlers can coordinate
  related application transitions.
- Collection filtering, sorting and
  aggregation are common derived patterns.
- Selected entities can often be
  derived from stored identifiers.
- State normalization reduces duplication.
- Draft and committed state can
  represent independent responsibilities.
- Historical and time-dependent
  information may require storage.
- useMemo caches calculations rather
  than storing independent application state.
- Memoization is an optimization,
  not a correctness requirement.
- Memoization dependencies must
  describe the calculation's inputs.
- TanStack Query data should not
  be unnecessarily copied into local state.
- Query select transforms the
  consumer's observed data.
- Derived calculations must respect
  the available dataset's scope.
- Server Components can calculate
  derived values without client hooks.
- Discriminated unions can reduce
  contradictory state combinations.
- Selectors improve reuse and testability.
- State ownership should be established
  before performance optimization.

---

## 83. Related Engineering Patterns

### JavaScript

- [Closures](../javascript/closures.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Map and Set](../javascript/map-and-set.md)
- [Debouncing](../javascript/debouncing.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Utility Types](../typescript/utility-types.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Controlled Components](controlled-components.md)
- [Effect Cleanup](effect-cleanup.md)
- [Custom Hooks](custom-hooks.md)
- [Memoization](memoization.md)
- [Component Composition](component-composition.md)

---

## 84. Official Documentation

- [React Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [React You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React Keeping Components Pure](https://react.dev/learn/keeping-components-pure)
- [React State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)
- [React Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
- [React useMemo](https://react.dev/reference/react/useMemo)
- [React useState](https://react.dev/reference/react/useState)
- [React useEffect](https://react.dev/reference/react/useEffect)
- [React Profiler](https://react.dev/reference/react/Profiler)
- [TanStack Query useQuery](https://tanstack.com/query/latest/docs/framework/react/reference/useQuery)
- [TanStack Query Render Optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations)
- [TanStack Query Infinite Queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)

---

## 85. Knowledge Checklist

- [ ] I understand derived state.
- [ ] I can distinguish source state from derived values.
- [ ] I understand why redundant state is problematic.
- [ ] I can calculate values during rendering.
- [ ] I understand the relationship between derived state and pure functions.
- [ ] I can derive values without mutating source data.
- [ ] I can identify unnecessary synchronization effects.
- [ ] I understand additional rendering cycles caused by redundant state.
- [ ] I understand external synchronization.
- [ ] I can coordinate related state transitions in event handlers.
- [ ] I can derive boolean values.
- [ ] I can derive filtered collections.
- [ ] I can derive sorted collections.
- [ ] I can compose multiple transformations.
- [ ] I can calculate derived aggregations.
- [ ] I can derive form validation results.
- [ ] I can derive presentation values.
- [ ] I can derive conditional Tailwind styles.
- [ ] I understand storing entity IDs instead of duplicate objects.
- [ ] I understand state normalization.
- [ ] I can derive lookup Maps and Sets.
- [ ] I can handle missing selected entities.
- [ ] I understand draft versus committed state.
- [ ] I understand historical state.
- [ ] I understand time-dependent values.
- [ ] I understand debounced values.
- [ ] I understand state initialized from props.
- [ ] I understand useMemo versus useState.
- [ ] I understand when memoization is appropriate.
- [ ] I understand referential equality.
- [ ] I can identify incorrect memoization dependencies.
- [ ] I can identify unstable dependency references.
- [ ] I understand why memoization does not fix mutation.
- [ ] I can derive pagination availability.
- [ ] I can derive repository summaries.
- [ ] I can flatten infinite query pages.
- [ ] I can derive query loading indicators.
- [ ] I understand derived data scope.
- [ ] I can avoid duplicating TanStack Query data.
- [ ] I understand the select option.
- [ ] I understand stable empty collection references.
- [ ] I understand derived values in query keys.
- [ ] I understand server-side and client-side derivation.
- [ ] I understand Next.js component boundaries.
- [ ] I can derive flags from discriminated unions.
- [ ] I can use derived values with reducers.
- [ ] I understand selectors.
- [ ] I can implement generic selectors.
- [ ] I can debug derived state problems.
- [ ] I can test pure derived calculations.
- [ ] I can test derived UI behavior.
- [ ] I can evaluate calculation complexity.
- [ ] I can explain derived state during interviews.
