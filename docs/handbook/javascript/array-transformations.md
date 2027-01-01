
# Array Transformations

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Data Transformation |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Implemented |
| Documentation Status | Draft |
| Applicable Features | Technology, Developers, Locations, Analytics, Discover |
| Applicable Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query |
| Source Verification | Pending |
| Keywords | map, filter, reduce, flatMap, sort, find, aggregation, transformation, immutability |

---

# Part A — Quick Engineering Reference

## 1. Definition

Array transformation is the process of converting, filtering, combining,
reorganizing, or aggregating the elements of an array to produce data
that satisfies a particular application requirement.

JavaScript provides built-in array methods that allow developers to
perform these operations without manually managing iteration logic.

Common array transformation methods include:

| Method | Purpose | Return Value |
|---|---|---|
| map() | Transform each element | Array |
| filter() | Select matching elements | Array |
| reduce() | Accumulate elements into a result | Any value |
| flatMap() | Transform and flatten one level | Array |
| flat() | Flatten nested arrays | Array |
| sort() | Sort an array in place | Original array |
| toSorted() | Produce a sorted copy | Array |
| find() | Find the first matching element | Element or undefined |
| findIndex() | Find the first matching index | Number |
| some() | Determine whether any element matches | Boolean |
| every() | Determine whether all elements match | Boolean |
| slice() | Extract a portion of an array | Array |
| toReversed() | Produce a reversed copy | Array |
| toSpliced() | Produce a copy with elements inserted or removed | Array |
| with() | Produce a copy with an element replaced | Array |

Although methods such as find(), some(), and every() do not return
transformed arrays, they belong to the broader collection of array
processing operations commonly used in transformation pipelines.

---

## 2. Problem Statement

External data rarely arrives in exactly the format an application needs.

An API might return:

- Property names that differ from application conventions.
- Unnecessary properties.
- Nested data structures.
- Duplicate records.
- Unsorted results.
- Nullable values.
- Records that require calculated properties.
- Data that must be grouped or aggregated.

Consider the following GitHub-style API response:

```typescript
const repositories = [
  {
    id: 1,
    name: "signalboard",
    stargazers_count: 120,
    forks_count: 15,
    language: "TypeScript",
  },
  {
    id: 2,
    name: "sportmetrics",
    stargazers_count: 80,
    forks_count: 10,
    language: "Python",
  },
];
```

The frontend might require a different structure:

```typescript
[
  {
    id: 1,
    name: "signalboard",
    stars: 120,
    forks: 15,
  },
  {
    id: 2,
    name: "sportmetrics",
    stars: 80,
    forks: 10,
  },
]
```

Array transformations allow the application to convert the external
representation into its internal representation.

This separates the application from the structure of external data
providers.

---

## 3. When to Use Array Transformations

Use array transformations when:

- Normalizing external API responses.
- Preparing data for React components.
- Filtering search results.
- Sorting records.
- Calculating totals and averages.
- Grouping records by category.
- Removing duplicate records.
- Flattening paginated API responses.
- Creating chart datasets.
- Implementing derived state.
- Updating application state immutably.
- Creating reusable data-processing utilities.

The appropriate method should be selected according to the intended
operation rather than personal preference.

---

## 4. Quick Implementation

### 4.1 Transforming Elements with map()

```typescript
const numbers = [1, 2, 3, 4];

const doubled = numbers.map((number) => number * 2);

console.log(doubled);
// [2, 4, 6, 8]
```

map() produces a new array containing the transformed elements.

### 4.2 Selecting Elements with filter()

```typescript
const numbers = [1, 2, 3, 4, 5, 6];

const evenNumbers = numbers.filter(
  (number) => number % 2 === 0
);

console.log(evenNumbers);
// [2, 4, 6]
```

filter() retains elements for which the callback returns a truthy value.

### 4.3 Aggregating Elements with reduce()

```typescript
const numbers = [10, 20, 30];

const total = numbers.reduce(
  (accumulator, currentValue) =>
    accumulator + currentValue,
  0
);

console.log(total);
// 60
```

reduce() combines the elements into a single accumulated result.

### 4.4 Transforming and Flattening with flatMap()

```typescript
const pages = [
  { items: ["A", "B"] },
  { items: ["C", "D"] },
];

const items = pages.flatMap((page) => page.items);

console.log(items);
// ["A", "B", "C", "D"]
```

This is particularly useful when processing paginated API responses.

### 4.5 Sorting Without Mutation

```typescript
const numbers = [30, 10, 20];

const sorted = numbers.toSorted((a, b) => a - b);

console.log(sorted);
// [10, 20, 30]

console.log(numbers);
// [30, 10, 20]
```

Unlike sort(), toSorted() does not reorder the original array.

---

## 5. SignalBoard Implementation

Array transformations are relevant throughout SignalBoard.

The following examples describe known project patterns and illustrative
implementations. Exact source locations and implementations must be
verified against the repository.

### 5.1 Technology

Hacker News responses must be converted into application-specific
story models.

An illustrative normalization operation is:

```typescript
const stories = upstreamStories.map((story) => ({
  id: story.id,
  title: story.title,
  score: story.score,
  author: story.by,
  url: story.url ?? null,
}));
```

This demonstrates the adapter pattern.

The application works with its own domain model rather than depending
directly on Hacker News property names.

### 5.2 Developers

GitHub repository data can be transformed to calculate developer insights.

```typescript
const totalStars = repositories.reduce(
  (total, repository) => total + repository.stars,
  0
);
```

Other applicable transformations include:

- Grouping repositories by programming language.
- Sorting recently updated repositories.
- Finding the most popular repository.
- Filtering repositories by language.
- Calculating repository statistics.

These are relevant to the calculateDeveloperInsights utility.

The scope of the calculation must be understood. Calculating statistics
from one paginated response does not necessarily calculate statistics
across every repository belonging to a developer.

### 5.3 Locations

Geocoding responses can be normalized into location models.

```typescript
const locations = response.results.map((location) => ({
  id: location.place_id,
  name: location.formatted,
  latitude: location.lat,
  longitude: location.lon,
}));
```

The resulting model is independent of the external provider's
property naming conventions.

### 5.4 Analytics

Analytics features commonly use array transformations to:

- Calculate totals.
- Calculate averages.
- Group records.
- Generate chart series.
- Sort rankings.
- Prepare summary cards.
- Transform domain data into visualization data.

For example:

```typescript
const chartData = languageStatistics.map((language) => ({
  name: language.language,
  value: language.count,
}));
```

The chart component receives a presentation-friendly data structure.

### 5.5 Discover

Discover uses infinite queries for applicable search categories.

Multiple pages of results must be combined into a single collection.

```typescript
const results = data.pages.flatMap(
  (page) => page.results
);
```

Duplicate records can subsequently be removed using Map.

```typescript
const uniqueResults = new Map();

for (const result of results) {
  const key = `${result.type}:${result.id}`;

  if (!uniqueResults.has(key)) {
    uniqueResults.set(key, result);
  }
}

const normalizedResults = [...uniqueResults.values()];
```

This combines array transformations with the Map data structure.

The composite key prevents records from different categories with
identical identifiers from being incorrectly treated as duplicates.

### 5.6 Future Bookmarks Feature

Array transformations will also be relevant when implementing:

- Adding bookmarks immutably.
- Removing bookmarks.
- Filtering bookmarks by category.
- Searching saved items.
- Sorting bookmarks by creation date.
- Updating bookmark properties.
- Grouping bookmarks by type.

These are planned applications rather than verified existing
implementations.

### 5.7 Source Reference Areas

| Feature | Source Area | Relevant Pattern |
|---|---|---|
| Technology | features/stories/ | Response normalization |
| Developers | features/developers/ | Aggregation and sorting |
| Locations | features/locations/ | Response normalization |
| Analytics | features/analytics/ | Chart preparation |
| Discover | features/discover/utils/flatten-discover-results.ts | Flattening and deduplication |
| Bookmarks | Planned | Immutable state transformations |

Exact function names, paths, and associated tests should be confirmed
during final handbook verification.

---

## 6. Common Mistakes

### 6.1 Using map() When filter() Is Required

Incorrect:

```typescript
const numbers = [1, 2, 3, 4];

const result = numbers.map((number) => {
  if (number > 2) {
    return number;
  }
});
```

Result:

```typescript
[undefined, undefined, 3, 4]
```

Correct:

```typescript
const result = numbers.filter((number) => number > 2);

// [3, 4]
```

map() transforms elements. It does not remove unwanted elements.

### 6.2 Forgetting to Return a Value

Incorrect:

```typescript
const doubled = numbers.map((number) => {
  number * 2;
});
```

Correct:

```typescript
const doubled = numbers.map((number) => {
  return number * 2;
});
```

Alternatively:

```typescript
const doubled = numbers.map((number) => number * 2);
```

Arrow functions with block bodies require an explicit return statement.

### 6.3 Incorrect Numeric Sorting

```typescript
const numbers = [100, 20, 3];

numbers.sort();

// [100, 20, 3]
```

Without a comparator, sort() compares string representations.

Correct:

```typescript
const sorted = numbers.toSorted((a, b) => a - b);

// [3, 20, 100]
```

### 6.4 Mutating React State

Incorrect:

```typescript
setRepositories((previous) => {
  previous.sort((a, b) => b.stars - a.stars);

  return previous;
});
```

Correct:

```typescript
setRepositories((previous) =>
  previous.toSorted((a, b) => b.stars - a.stars)
);
```

The corrected implementation returns a new array reference.

### 6.5 Forgetting the Initial reduce() Value

Potentially unsafe:

```typescript
const total = numbers.reduce((a, b) => a + b);
```

If numbers is empty, this throws a TypeError.

Safer:

```typescript
const total = numbers.reduce((a, b) => a + b, 0);
```

### 6.6 Using map() for Side Effects

Unnecessary:

```typescript
repositories.map((repository) => {
  console.log(repository.name);
});
```

Prefer:

```typescript
repositories.forEach((repository) => {
  console.log(repository.name);
});
```

Alternatively, use a for...of loop.

map() should generally be used when its returned array is needed.

### 6.7 Assuming map() Deeply Copies Objects

```typescript
const original = [{ name: "SignalBoard" }];

const copied = original.map((item) => item);

copied[0].name = "Changed";

console.log(original[0].name);
// "Changed"
```

The array is new, but both arrays reference the same object.

### 6.8 Using an Asynchronous filter() Callback

Incorrect:

```typescript
const validItems = items.filter(async (item) => {
  return await validateItem(item);
});
```

filter() does not await its callback.

A Promise object is truthy, so this implementation retains every
visited element regardless of the eventual validation result.

Correct:

```typescript
const validationResults = await Promise.all(
  items.map(async (item) => ({
    item,
    valid: await validateItem(item),
  }))
);

const validItems = validationResults
  .filter((result) => result.valid)
  .map((result) => result.item);
```

For large collections, concurrency may need to be limited.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Higher-Order Functions

A higher-order function is a function that accepts another function
as an argument or returns a function.

Array methods such as map(), filter(), and reduce() are higher-order
functions because they accept callback functions.

```typescript
const result = [1, 2, 3].map((number) => number * 2);
```

The callback describes the operation to perform on each element.

### 7.2 Declarative Programming

Declarative programming describes what should happen rather than
explicitly describing every iteration step.

Imperative implementation:

```typescript
const numbers = [1, 2, 3, 4];
const doubled: number[] = [];

for (let index = 0; index < numbers.length; index++) {
  doubled.push(numbers[index] * 2);
}
```

Declarative implementation:

```typescript
const doubled = numbers.map((number) => number * 2);
```

Both produce the same result for this input.

The declarative implementation expresses the transformation directly.

However, imperative implementations remain appropriate when explicit
iteration, early termination, or combined processing improves clarity.

### 7.3 Callback Parameters

Most array iteration callbacks receive:

1. The current element.
2. The current index.
3. The array being processed.

```typescript
const names = ["React", "Vue", "Next.js"];

const result = names.map((name, index, array) => ({
  name,
  position: index + 1,
  total: array.length,
}));
```

Result:

```typescript
[
  { name: "React", position: 1, total: 3 },
  { name: "Vue", position: 2, total: 3 },
  { name: "Next.js", position: 3, total: 3 },
]
```

reduce() has a different callback signature because it also receives
the accumulator.

```typescript
array.reduce(
  (accumulator, currentValue, currentIndex, array) => {
    return accumulator;
  },
  initialValue
);
```

### 7.4 Pure Functions

A pure function:

- Produces the same result for the same input.
- Does not cause externally observable side effects.

Array transformation callbacks should generally be pure.

```typescript
const prices = [10, 20, 30];

const discounted = prices.map((price) => price * 0.9);
```

This transformation does not modify prices or external state.

Impure example:

```typescript
let total = 0;

const result = prices.map((price) => {
  total += price;

  return price * 0.9;
});
```

This combines transformation with an external side effect.

Separate the operations when possible.

### 7.5 Immutability and References

A new array does not necessarily contain new objects.

```typescript
const original = [{ id: 1, stars: 10 }];

const copied = [...original];

console.log(original === copied);
// false

console.log(original[0] === copied[0]);
// true
```

This distinction is important when working with:

- React state.
- TanStack Query cached data.
- Shared state stores.
- Memoized components.
- Referential equality.
- Nested object structures.

To update an object immutably:

```typescript
const updated = original.map((repository) => ({
  ...repository,
  stars: repository.stars + 1,
}));
```

Object spread is also shallow. Nested objects must be copied separately
when they are modified.

### 7.6 Transformation Pipelines

A transformation pipeline is a sequence of operations where the
output of one operation becomes the input of the next.

```typescript
const result = repositories
  .filter((repository) => repository.stars >= 100)
  .toSorted((a, b) => b.stars - a.stars)
  .map((repository) => ({
    name: repository.name,
    stars: repository.stars,
  }));
```

Each operation has a distinct responsibility:

- filter(): selection.
- toSorted(): ordering.
- map(): normalization.

This supports readability and separation of concerns.

---

## 8. How It Works

### 8.1 Understanding map()

Conceptually, map() performs the following operation:

```typescript
function transform<T, R>(
  items: readonly T[],
  callback: (item: T, index: number) => R
): R[] {
  const result: R[] = [];

  for (let index = 0; index < items.length; index++) {
    result.push(callback(items[index], index));
  }

  return result;
}
```

This is an educational approximation for dense arrays, not a complete
implementation of the JavaScript specification.

Given:

```typescript
const result = [2, 4, 6].map((number) => number * 10);
```

Execution:

| Iteration | Current Value | Callback Result | Result Array |
|---|---:|---:|---|
| 1 | 2 | 20 | [20] |
| 2 | 4 | 40 | [20, 40] |
| 3 | 6 | 60 | [20, 40, 60] |

### 8.2 Understanding filter()

```typescript
const result = [10, 20, 30, 40].filter(
  (number) => number >= 30
);
```

| Iteration | Current Value | Predicate Result | Result Array |
|---|---:|---|---|
| 1 | 10 | false | [] |
| 2 | 20 | false | [] |
| 3 | 30 | true | [30] |
| 4 | 40 | true | [30, 40] |

A predicate is a function used to determine whether a condition is met.

### 8.3 Understanding reduce()

```typescript
const total = [10, 20, 30, 40].reduce(
  (accumulator, currentValue) =>
    accumulator + currentValue,
  0
);
```

| Iteration | Incoming Accumulator | Current Value | Returned Accumulator |
|---|---:|---:|---:|
| Initial | 0 | — | 0 |
| 1 | 0 | 10 | 10 |
| 2 | 10 | 20 | 30 |
| 3 | 30 | 30 | 60 |
| 4 | 60 | 40 | 100 |

Final result:

```typescript
100
```

The accumulator is the value carried forward between iterations.

It can be:

- A number.
- A string.
- An array.
- An object.
- A Map.
- A Set.
- A custom data structure.

reduce() does not have to return a number.

### 8.4 Understanding flatMap()

```typescript
const pages = [
  { results: [1, 2] },
  { results: [3, 4] },
];
```

Using map():

```typescript
pages.map((page) => page.results);

// [[1, 2], [3, 4]]
```

Using flatMap():

```typescript
pages.flatMap((page) => page.results);

// [1, 2, 3, 4]
```

flatMap() behaves like mapping followed by flattening one level.

```typescript
pages.map((page) => page.results).flat();
```

It does not recursively flatten every nested level.

### 8.5 Understanding Sorting Comparators

A comparator determines the relative ordering of two elements.

```typescript
(a, b) => a - b
```

The comparator result means:

| Result | Meaning |
|---|---|
| Negative | Place a before b |
| Zero | Treat a and b as equal for ordering |
| Positive | Place b before a |

Ascending:

```typescript
numbers.toSorted((a, b) => a - b);
```

Descending:

```typescript
numbers.toSorted((a, b) => b - a);
```

String sorting:

```typescript
names.toSorted((a, b) => a.localeCompare(b));
```

Multiple sorting criteria:

```typescript
repositories.toSorted(
  (a, b) =>
    b.stars - a.stars ||
    a.name.localeCompare(b.name)
);
```

Repositories are sorted by stars descending.

When two repositories have equal stars, their names determine
their relative ordering.

Modern JavaScript sorting is stable: elements considered equal by
the comparator retain their original relative order.

---

## 9. Detailed Implementation

### 9.1 API Response Normalization

Define separate types for external and internal data.

```typescript
interface GitHubRepositoryResponse {
  id: number;
  name: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  pushed_at: string | null;
}

interface Repository {
  id: number;
  name: string;
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string | null;
}
```

Create a reusable adapter:

```typescript
function mapRepository(
  repository: GitHubRepositoryResponse
): Repository {
  return {
    id: repository.id,
    name: repository.name,
    stars: repository.stargazers_count,
    forks: repository.forks_count,
    language: repository.language,
    pushedAt: repository.pushed_at,
  };
}
```

Transform the collection:

```typescript
const repositories = upstreamRepositories.map(
  mapRepository
);
```

Benefits:

- External property names remain within the API boundary.
- The adapter can be tested independently.
- UI components receive consistent domain models.
- Transformation logic is reusable.
- Changes to the external provider are easier to isolate.

TypeScript interfaces do not validate external data at runtime.

In production, validate the external response using a runtime
validation library such as Zod before relying on its structure.

### 9.2 Filtering and Searching

```typescript
function searchRepositories(
  repositories: readonly Repository[],
  query: string
): Repository[] {
  const normalizedQuery = query.trim().toLowerCase();

  return repositories.filter((repository) =>
    repository.name
      .toLowerCase()
      .includes(normalizedQuery)
  );
}
```

An empty normalized query matches every repository.

If the product requires different empty-query behavior, handle that
condition explicitly.

### 9.3 Aggregating Repository Statistics

```typescript
interface RepositoryTotals {
  totalRepositories: number;
  totalStars: number;
  totalForks: number;
}

function calculateRepositoryTotals(
  repositories: readonly Repository[]
): RepositoryTotals {
  return repositories.reduce<RepositoryTotals>(
    (totals, repository) => {
      totals.totalRepositories += 1;
      totals.totalStars += repository.stars;
      totals.totalForks += repository.forks;

      return totals;
    },
    {
      totalRepositories: 0,
      totalStars: 0,
      totalForks: 0,
    }
  );
}
```

The accumulator is an object.

Each iteration updates the accumulated statistics.

Mutating this accumulator is acceptable because it is newly created,
locally owned, and not shared with the input array or external state.

The function remains externally pure.

This demonstrates that immutability does not require avoiding every
local mutation.

### 9.4 Grouping Records with Map

```typescript
function groupRepositoriesByLanguage(
  repositories: readonly Repository[]
): Map<string, Repository[]> {
  const groups = new Map<string, Repository[]>();

  for (const repository of repositories) {
    const language = repository.language ?? "Unknown";

    const existingGroup = groups.get(language);

    if (existingGroup) {
      existingGroup.push(repository);
    } else {
      groups.set(language, [repository]);
    }
  }

  return groups;
}
```

Convert the grouped data into chart data:

```typescript
const groups = groupRepositoriesByLanguage(
  repositories
);

const chartData = Array.from(
  groups,
  ([language, items]) => ({
    name: language,
    value: items.length,
  })
);
```

Example result:

```typescript
[
  { name: "TypeScript", value: 5 },
  { name: "JavaScript", value: 3 },
  { name: "Python", value: 2 },
]
```

### 9.5 Counting Without Storing Entire Groups

If only the number of repositories per language is required,
storing arrays of repositories is unnecessary.

```typescript
function countRepositoriesByLanguage(
  repositories: readonly Repository[]
): Map<string, number> {
  const counts = new Map<string, number>();

  for (const repository of repositories) {
    const language = repository.language ?? "Unknown";

    counts.set(
      language,
      (counts.get(language) ?? 0) + 1
    );
  }

  return counts;
}
```

This uses less additional storage than retaining every repository
inside grouped arrays.

Select the data structure according to the information required
by the consumer.

### 9.6 Grouping with Object.groupBy()

Modern JavaScript also provides Object.groupBy().

```typescript
const grouped = Object.groupBy(
  repositories,
  (repository) => repository.language ?? "Unknown"
);
```

The result is an object whose properties contain arrays of
matching repositories.

Map.groupBy() provides similar grouping functionality but returns
a Map and supports arbitrary key values.

Check runtime compatibility and TypeScript library configuration
before adopting these newer methods.

### 9.7 Flattening Infinite Query Results

An infinite query might return:

```typescript
const data = {
  pages: [
    {
      results: [
        { id: 1, title: "Story A" },
        { id: 2, title: "Story B" },
      ],
    },
    {
      results: [
        { id: 3, title: "Story C" },
        { id: 4, title: "Story D" },
      ],
    },
  ],
  pageParams: [1, 2],
};
```

Flatten the pages:

```typescript
const stories = data.pages.flatMap(
  (page) => page.results
);
```

Result:

```typescript
[
  { id: 1, title: "Story A" },
  { id: 2, title: "Story B" },
  { id: 3, title: "Story C" },
  { id: 4, title: "Story D" },
]
```

When data is initially unavailable:

```typescript
const stories =
  data?.pages.flatMap((page) => page.results) ?? [];
```

The UI can work with a flat collection while TanStack Query
continues to manage the original paginated structure.

### 9.8 Flattening and Deduplicating

```typescript
interface SearchResult {
  id: string | number;
  type: "technology" | "developer" | "location";
  title: string;
}

interface SearchPage {
  results: SearchResult[];
}

function flattenUniqueResults(
  pages: readonly SearchPage[]
): SearchResult[] {
  const uniqueResults = new Map<string, SearchResult>();

  for (const page of pages) {
    for (const result of page.results) {
      const key = `${result.type}:${result.id}`;

      if (!uniqueResults.has(key)) {
        uniqueResults.set(key, result);
      }
    }
  }

  return [...uniqueResults.values()];
}
```

This implementation:

- Traverses all loaded pages.
- Creates a composite identity for each result.
- Preserves the first occurrence.
- Removes duplicate identities.
- Preserves first-insertion order.
- Avoids creating an intermediate flattened array.

If the latest occurrence should replace the first occurrence,
remove the has() condition and call set() unconditionally.

Updating an existing Map key does not move it to the end of
the insertion order.

### 9.9 Immutable React State Updates

Adding an item:

```typescript
setBookmarks((previous) => [
  ...previous,
  newBookmark,
]);
```

Removing an item:

```typescript
setBookmarks((previous) =>
  previous.filter((bookmark) => bookmark.id !== id)
);
```

Updating an item:

```typescript
setBookmarks((previous) =>
  previous.map((bookmark) =>
    bookmark.id === id
      ? { ...bookmark, title: newTitle }
      : bookmark
  )
);
```

The update operation creates a new array and a new object only
for the matching bookmark.

Unchanged objects retain their existing references.

This is known as structural sharing.

It can help memoized consumers avoid unnecessary work.

These examples assume that id uniquely identifies a bookmark.
For a multi-category bookmark collection, use a composite identity
when identifiers can overlap.

### 9.10 Immutable Nested Updates

```typescript
interface User {
  id: number;
  profile: {
    name: string;
    email: string;
  };
}

function updateUserEmail(
  users: readonly User[],
  userId: number,
  email: string
): User[] {
  return users.map((user) =>
    user.id === userId
      ? {
          ...user,
          profile: {
            ...user.profile,
            email,
          },
        }
      : user
  );
}
```

Every object along the modified path receives a new reference.

Unmodified objects remain shared.

### 9.11 Derived State in React

Avoid storing data that can be calculated from existing state.

Unnecessary derived state:

```tsx
const [repositories, setRepositories] = useState<
  Repository[]
>([]);

const [query, setQuery] = useState("");

const [filteredRepositories, setFilteredRepositories] =
  useState<Repository[]>([]);

useEffect(() => {
  setFilteredRepositories(
    searchRepositories(repositories, query)
  );
}, [repositories, query]);
```

This introduces another state variable and a synchronization effect.

Prefer:

```tsx
const [repositories, setRepositories] = useState<
  Repository[]
>([]);

const [query, setQuery] = useState("");

const filteredRepositories = searchRepositories(
  repositories,
  query
);
```

The filtered collection is derived during rendering.

If the calculation is sufficiently expensive or stable reference
identity is important, consider useMemo():

```tsx
const filteredRepositories = useMemo(
  () => searchRepositories(repositories, query),
  [repositories, query]
);
```

useMemo() is a performance optimization, not a correctness requirement.

### 9.12 TanStack Query select

TanStack Query allows observers to select or transform returned data.

```typescript
function selectRepositoryNames(
  repositories: Repository[]
): string[] {
  return repositories.map(
    (repository) => repository.name
  );
}

const { data: repositoryNames } = useQuery({
  queryKey: ["repositories", username],
  queryFn: () => getRepositories(username),
  select: selectRepositoryNames,
});
```

The select function transforms the data exposed to this observer.

It does not replace the original cached query data.

Different consumers can select different representations of the
same cached dataset.

For example:

- A repository list selects full repository objects.
- A dropdown selects repository names.
- A summary component selects repository totals.

Use a stable selector reference when appropriate to avoid
unnecessary selector execution.

### 9.13 Asynchronous Array Transformations

Consider:

```typescript
const users = userIds.map(async (id) => {
  return await getUser(id);
});
```

The result is not an array of resolved users.

It is an array of promises:

```typescript
Promise<User>[]
```

Resolve the promises:

```typescript
const users = await Promise.all(
  userIds.map((id) => getUser(id))
);
```

Promise.all() preserves input order in the resulting array even
when individual requests complete in a different order.

It rejects if any input promise rejects.

It does not automatically cancel the remaining operations.

For independent outcomes:

```typescript
const outcomes = await Promise.allSettled(
  userIds.map((id) => getUser(id))
);

const users = outcomes.flatMap((outcome) =>
  outcome.status === "fulfilled"
    ? [outcome.value]
    : []
);
```

Rejected outcomes should be recorded or handled when failures
are relevant to the application.

For large input arrays, avoid starting an unbounded number of
network requests.

Use batching, a concurrency limiter, or an appropriate backend
aggregation endpoint.

### 9.14 Preparing Statistical Data

Array transformations are particularly useful in analytics applications.

```typescript
interface PlayerGame {
  playerId: number;
  playerName: string;
  points: number;
  rebounds: number;
  assists: number;
}
```

Calculate average points:

```typescript
function calculateAveragePoints(
  games: readonly PlayerGame[]
): number | null {
  if (games.length === 0) {
    return null;
  }

  const totalPoints = games.reduce(
    (total, game) => total + game.points,
    0
  );

  return totalPoints / games.length;
}
```

Returning null distinguishes an unavailable average from an
actual average of zero.

This pattern is transferable to sports analytics, financial
dashboards, business reporting, and other data-intensive systems.

For very large datasets, aggregation should generally be performed
closer to the database rather than transferring all raw records
to the browser.

---

## 10. Execution Flow

### 10.1 API Transformation Pipeline

```mermaid
flowchart TD
    A[External API response] --> B[Runtime validation]
    B --> C[Normalize domain models]
    C --> D[Filter relevant records]
    D --> E[Sort or aggregate]
    E --> F[Prepare presentation data]
    F --> G[React components]
```

### 10.2 Infinite Query Transformation

```mermaid
flowchart TD
    A[TanStack Query cache] --> B[Page 1]
    A --> C[Page 2]
    A --> D[Page 3]
    B --> E[Flatten results]
    C --> E
    D --> E
    E --> F[Deduplicate using Map]
    F --> G[Flat result collection]
    G --> H[Render result cards]
```

### 10.3 Derived State Transformation

```mermaid
flowchart TD
    A[Original repository data] --> C[Transformation function]
    B[Search and filter state] --> C
    C --> D[Derived repository collection]
    D --> E[React render]
```

The derived collection does not require a separate state
synchronization mechanism.

---

## 11. When Not to Use Array Transformations

Array methods are not always the best solution.

### 11.1 Repeated Identity Lookups

```typescript
repositories.find(
  (repository) => repository.id === targetId
);
```

For occasional lookups, find() is appropriate.

For frequent identity lookups against a large collection,
consider building a Map.

```typescript
const repositoryById = new Map(
  repositories.map((repository) => [
    repository.id,
    repository,
  ])
);

const repository = repositoryById.get(targetId);
```

The Map introduces additional storage and must remain synchronized
with the source data.

### 11.2 Complex Multi-Stage Processing

A complicated reduce() callback can become difficult to understand.

Prefer a conventional loop when it communicates the operation
more clearly.

### 11.3 Database-Level Operations

Avoid downloading an entire database table merely to:

- Filter records.
- Calculate totals.
- Sort rankings.
- Group records.
- Implement pagination.

Databases are designed to perform these operations efficiently,
especially when appropriate indexes and query strategies are used.

### 11.4 Extremely Large Collections

Standard array transformations are synchronous.

Processing extremely large collections on the browser's main thread
can delay rendering and user interaction.

Consider:

- Server-side processing.
- Database aggregation.
- Web Workers.
- Chunked processing.
- Streaming.
- Pagination.

### 11.5 Early Termination Requirements

map(), filter(), and reduce() do not provide a normal early
termination mechanism.

Use find(), some(), every(), or a loop with break when processing
should stop after a condition is satisfied.

---

## 12. Architectural Alternatives

| Requirement | Suitable Approach |
|---|---|
| Transform every element | map() |
| Retain matching elements | filter() |
| Calculate an accumulated result | reduce() |
| Find the first match | find() |
| Check whether a match exists | some() |
| Check whether every element matches | every() |
| Flatten transformed results | flatMap() |
| Group records | Map, Object.groupBy(), Map.groupBy() |
| Repeated identity lookup | Map |
| Membership lookup | Set |
| Immutable sorting | toSorted() |
| Complex iteration with early termination | for...of |
| Large-scale data aggregation | Database or backend |
| Expensive reusable React calculation | useMemo(), when justified |
| Observer-specific query transformation | TanStack Query select |

### 12.1 Chained Methods vs Single-Pass Iteration

Chained implementation:

```typescript
const names = repositories
  .filter((repository) => repository.stars >= 100)
  .map((repository) => repository.name);
```

Single-pass implementation:

```typescript
const names: string[] = [];

for (const repository of repositories) {
  if (repository.stars >= 100) {
    names.push(repository.name);
  }
}
```

Both are valid.

The chained implementation expresses distinct operations.

The single-pass implementation avoids an intermediate array.

Choose based on readability, performance requirements, and
measured behavior.

### 12.2 Client-Side vs Server-Side Transformation

Client-side transformation is appropriate for:

- Presentation formatting.
- Small local collections.
- Interactive filtering of loaded data.
- Derived UI state.

Server-side transformation is appropriate for:

- External API normalization.
- Sensitive data removal.
- Large-scale aggregation.
- Database queries.
- Business rules requiring trusted execution.

SignalBoard's server-side adapters demonstrate the importance of
keeping provider-specific transformation logic outside UI components.

---

## 13. Trade-offs and Limitations

### Advantages

- Expressive data-processing operations.
- Composable transformations.
- Improved readability.
- Reusable pure functions.
- Easier unit testing.
- Support for immutable state updates.
- Clear separation between data and presentation.

### Limitations

- Chained methods can allocate intermediate arrays.
- Callbacks introduce execution overhead.
- New arrays may retain references to existing objects.
- Excessive chaining can reduce readability.
- Large synchronous operations can block the main thread.
- Incorrect sorting comparators can produce unexpected ordering.
- Async callbacks require explicit promise handling.

### Security Considerations

Transformation is not a replacement for validation.

```typescript
const users = response.map(mapUser);
```

This assumes that response is a valid array containing correctly
structured records.

Validate untrusted data before transforming it.

Additionally, remove sensitive fields at a trusted server boundary.

Removing sensitive fields only after sending them to the browser
does not prevent their exposure.

### Accessibility Considerations

When transforming data for UI rendering:

- Preserve meaningful ordering.
- Use stable identifiers for React list keys.
- Provide appropriate empty-result states.
- Ensure sorting controls communicate their active state.
- Avoid unnecessary changes that disrupt keyboard focus.

---

## 14. Performance Considerations

### 14.1 Time Complexity

For typical dense arrays with n elements and constant-time callbacks:

| Operation | Typical Time Complexity |
|---|---|
| map() | O(n) |
| filter() | O(n) |
| reduce() | O(n) |
| find() | O(n) worst case |
| some() | O(n) worst case |
| every() | O(n) worst case |
| includes() | O(n) worst case |
| flatMap() | O(n + output size) for ordinary flattening |
| Sorting | Commonly O(n log n) |
| Map-based deduplication | Typically O(n) expected |

The ECMAScript specification does not require a particular sorting
algorithm or guarantee O(n log n) sorting complexity.

Callback complexity must also be considered.

### 14.2 Chained Transformations

```typescript
const result = items
  .filter(predicate)
  .map(transform)
  .reduce(aggregate, initialValue);
```

Assuming constant-time callbacks, the overall time complexity
remains O(n).

Three linear passes do not become O(n³).

However, additional passes and intermediate allocations can affect
actual execution time and memory usage.

### 14.3 Nested Array Searches

```typescript
const result = repositories.map((repository) => ({
  ...repository,
  owner: users.find(
    (user) => user.id === repository.ownerId
  ),
}));
```

If there are n repositories and m users, the worst-case time
complexity is O(n × m).

Improve repeated lookups by creating a Map:

```typescript
const usersById = new Map(
  users.map((user) => [user.id, user])
);

const result = repositories.map((repository) => ({
  ...repository,
  owner: usersById.get(repository.ownerId),
}));
```

Under typical Map performance assumptions, this approaches
O(n + m) expected time with O(m) additional storage.

### 14.4 Avoid Repeated Accumulator Copying

Potentially expensive:

```typescript
const result = items.reduce<Item[]>(
  (accumulator, item) => [
    ...accumulator,
    item,
  ],
  []
);
```

Every iteration copies the accumulated array.

For large collections, the total copying work can become O(n²).

Prefer:

```typescript
const result = items.reduce<Item[]>(
  (accumulator, item) => {
    accumulator.push(item);

    return accumulator;
  },
  []
);
```

Or simply:

```typescript
const result = [...items];
```

Use the simplest operation that satisfies the requirement.

### 14.5 Filter Before Sorting When Appropriate

```typescript
const result = repositories
  .filter((repository) => repository.stars >= 100)
  .toSorted((a, b) => b.stars - a.stars);
```

Filtering first can reduce the number of records that require sorting.

This is appropriate when filtering does not depend on the
previous ordering.

### 14.6 React Rendering Performance

```tsx
const visibleItems = useMemo(
  () =>
    items
      .filter(predicate)
      .toSorted(comparator),
  [items, predicate, comparator]
);
```

Memoization can help avoid repeating expensive transformations
when dependencies remain unchanged.

However:

- Memoization consumes memory.
- Dependencies must be correct.
- Unstable dependency references can invalidate memoization.
- Cheap transformations may not benefit.
- React may discard memoized values.

Profile before introducing unnecessary optimizations.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Empty Arrays

```typescript
[].map((item) => item);
// []

[].filter(() => true);
// []

[].reduce((total, item) => total + item, 0);
// 0

[].find(() => true);
// undefined

[].some(() => true);
// false

[].every(() => false);
// true
```

every() returns true for an empty array because no element
violates the condition.

If at least one item is required:

```typescript
const allValid =
  items.length > 0 &&
  items.every((item) => item.valid);
```

### 15.2 Nullable Values

```typescript
const values = [10, null, 0, undefined, 20];
```

Potentially incorrect:

```typescript
const validValues = values.filter(Boolean);

// [10, 20]
```

This removes all falsy values, including the valid number zero.

Prefer:

```typescript
const validValues = values.filter(
  (value): value is number => value != null
);

// [10, 0, 20]
```

This removes null and undefined while preserving zero.

### 15.3 Missing Properties

```typescript
const names = users.map(
  (user) => user.profile?.name ?? "Unknown"
);
```

Optional chaining can handle expected missing properties.

It should not be used to conceal invalid data that ought to
be rejected during validation.

### 15.4 Sparse Arrays

```typescript
const values = [1, , 3];

const mapped = values.map((value) => value * 2);
```

map() skips empty slots and preserves holes in its result.

filter() skips empty slots and creates a dense result.

Some other methods treat empty slots differently.

Application data should generally use dense arrays to avoid
unexpected behavior.

### 15.5 Duplicate Identifiers

```typescript
const results = [
  { type: "technology", id: 1 },
  { type: "developer", id: 1 },
];
```

Deduplicating solely by id would incorrectly remove one result.

Use a composite identity:

```typescript
const key = `${result.type}:${result.id}`;
```

### 15.6 Invalid Sorting Values

A comparator should produce consistent numeric ordering.

If numeric properties contain NaN or unexpected values,
sorting may not produce the intended result.

Validate or normalize numeric properties before sorting.

### 15.7 Incorrect Average Calculations

```typescript
const average = total / items.length;
```

When items.length is zero, the result may be NaN or Infinity.

Define the application's empty-data policy explicitly.

### 15.8 Pagination and Incomplete Data

Filtering loaded pages does not necessarily search the complete
dataset.

Sorting loaded pages does not necessarily produce a global ranking.

Aggregating loaded pages does not necessarily produce complete
statistics.

The application must distinguish between:

- Loaded records.
- Filtered records.
- Total available records.
- Complete dataset statistics.

This distinction is especially important for infinite queries
and server-controlled pagination.

---

## 16. Debugging and Troubleshooting

### 16.1 Inspect the Input

```typescript
console.log("Input:", repositories);

console.table(repositories);
```

Verify:

- The input is an array.
- Expected properties exist.
- Property types are correct.
- Nullable values are handled.
- The dataset contains the expected number of records.

### 16.2 Inspect Intermediate Transformations

Instead of debugging an entire chain:

```typescript
const result = repositories
  .filter(predicate)
  .toSorted(comparator)
  .map(transform);
```

Temporarily separate the operations:

```typescript
const filtered = repositories.filter(predicate);

console.table(filtered);

const sorted = filtered.toSorted(comparator);

console.table(sorted);

const transformed = sorted.map(transform);

console.table(transformed);
```

This isolates the stage producing unexpected results.

### 16.3 Debugging reduce()

```typescript
const total = numbers.reduce(
  (accumulator, currentValue, index) => {
    const nextValue = accumulator + currentValue;

    console.log({
      index,
      accumulator,
      currentValue,
      nextValue,
    });

    return nextValue;
  },
  0
);
```

Set a breakpoint inside the callback to inspect:

- The incoming accumulator.
- The current element.
- The current index.
- The next accumulator.
- Relevant closure variables.

This is useful when debugging calculations such as developer
insights and analytics aggregations.

### 16.4 Debugging Referential Equality

```typescript
console.log(original === transformed);

console.log(original[0] === transformed[0]);
```

The first comparison determines whether the arrays share
the same reference.

The second comparison determines whether their first elements
share the same reference.

### 16.5 Debugging Sorting

```typescript
const sorted = repositories.toSorted((a, b) => {
  const comparison = b.stars - a.stars;

  console.log({
    first: a.name,
    second: b.name,
    comparison,
  });

  return comparison;
});
```

Do not assume that sorting compares every element exactly once
or in a particular order.

The comparison sequence depends on the sorting implementation.

### 16.6 Measuring Transformation Performance

```typescript
const start = performance.now();

const result = transformRepositories(repositories);

const end = performance.now();

console.log(`Duration: ${end - start}ms`);
```

For meaningful performance analysis:

- Use representative data sizes.
- Run repeated measurements.
- Account for runtime warm-up.
- Avoid logging inside measured loops.
- Compare equivalent implementations.
- Measure memory usage when relevant.

A single measurement is not sufficient to establish that one
implementation is consistently faster.

---

## 17. Automated Testing

Array transformation utilities are good candidates for unit testing
because they can often be implemented as pure functions.

### 17.1 Example Utility

```typescript
export interface RepositorySummary {
  id: number;
  name: string;
  stars: number;
}

export function getPopularRepositories(
  repositories: readonly RepositorySummary[],
  minimumStars: number
): RepositorySummary[] {
  return repositories
    .filter(
      (repository) =>
        repository.stars >= minimumStars
    )
    .toSorted(
      (a, b) =>
        b.stars - a.stars ||
        a.name.localeCompare(b.name)
    );
}
```

### 17.2 Unit Tests

```typescript
import { describe, expect, it } from "vitest";

import {
  getPopularRepositories,
  type RepositorySummary,
} from "./get-popular-repositories";

describe("getPopularRepositories", () => {
  const createRepositories =
    (): RepositorySummary[] => [
      { id: 1, name: "React", stars: 200 },
      { id: 2, name: "Vue", stars: 100 },
      { id: 3, name: "Next.js", stars: 150 },
      { id: 4, name: "Utility", stars: 10 },
    ];

  it("filters and sorts popular repositories", () => {
    const repositories = createRepositories();

    const result = getPopularRepositories(
      repositories,
      100
    );

    expect(result.map((item) => item.id)).toEqual([
      1, 3, 2,
    ]);
  });

  it("includes the minimum boundary value", () => {
    const repositories = createRepositories();

    const result = getPopularRepositories(
      repositories,
      100
    );

    expect(result).toContainEqual({
      id: 2,
      name: "Vue",
      stars: 100,
    });
  });

  it("returns an empty array when no items match", () => {
    const repositories = createRepositories();

    expect(
      getPopularRepositories(repositories, 1000)
    ).toEqual([]);
  });

  it("handles empty input", () => {
    expect(
      getPopularRepositories([], 100)
    ).toEqual([]);
  });

  it("does not mutate the original collection", () => {
    const repositories = createRepositories();
    const original = structuredClone(repositories);

    const result = getPopularRepositories(
      repositories,
      100
    );

    expect(repositories).toEqual(original);
    expect(result).not.toBe(repositories);
  });

  it("uses names to break equal-star ties", () => {
    const repositories = [
      { id: 1, name: "Vue", stars: 100 },
      { id: 2, name: "React", stars: 100 },
    ];

    const result = getPopularRepositories(
      repositories,
      100
    );

    expect(result.map((item) => item.name)).toEqual([
      "React",
      "Vue",
    ]);
  });
});
```

### 17.3 Parameterized Testing

```typescript
it.each([
  { minimum: 0, expected: 4 },
  { minimum: 100, expected: 3 },
  { minimum: 101, expected: 2 },
  { minimum: 200, expected: 1 },
  { minimum: 201, expected: 0 },
])(
  "returns $expected items for minimum $minimum",
  ({ minimum, expected }) => {
    const repositories = createRepositories();

    const result = getPopularRepositories(
      repositories,
      minimum
    );

    expect(result).toHaveLength(expected);
  }
);
```

Place this test inside the preceding describe() block so that
createRepositories() remains accessible.

This demonstrates:

- Parameterized testing.
- Boundary value analysis.
- Equivalence partitioning.
- Reusable fixture factories.

### 17.4 Testing Structural Sharing

```typescript
it("preserves unchanged object references", () => {
  const repositories = [
    { id: 1, stars: 10 },
    { id: 2, stars: 20 },
  ];

  const updated = repositories.map((repository) =>
    repository.id === 1
      ? {
          ...repository,
          stars: repository.stars + 1,
        }
      : repository
  );

  expect(updated).not.toBe(repositories);

  expect(updated[0]).not.toBe(repositories[0]);

  expect(updated[1]).toBe(repositories[1]);

  expect(repositories[0].stars).toBe(10);
  expect(updated[0].stars).toBe(11);
});
```

### 17.5 Testing Deduplication

Important test cases include:

- Empty pages.
- A single page.
- Multiple pages.
- Duplicate records within one page.
- Duplicate records across different pages.
- Identical identifiers across different categories.
- Preservation of the selected duplicate policy.
- Preservation of expected ordering.

### 17.6 Testing Strategy

Test the transformation's observable behavior rather than
whether a particular built-in array method was called.

A test should generally not fail merely because a developer
replaces filter() and map() with an equivalent for...of loop.

---

## 18. Professional Use Cases

### 18.1 E-commerce Applications

- Filtering products by category.
- Sorting by price.
- Calculating shopping cart totals.
- Grouping products by brand.
- Transforming product API responses.

### 18.2 Enterprise Employee Management

- Searching employees.
- Grouping employees by department.
- Sorting by employment date.
- Calculating departmental statistics.
- Preparing dropdown options.

### 18.3 Financial Dashboards

- Grouping transactions.
- Calculating balances.
- Preparing chart datasets.
- Filtering transaction history.
- Calculating category totals.

### 18.4 Sports Analytics

- Calculating player averages.
- Ranking players.
- Grouping game statistics by team.
- Preparing historical performance charts.
- Comparing player and team statistics.
- Transforming database query results.

### 18.5 Content Management Systems

- Filtering published content.
- Sorting articles by publication date.
- Grouping articles by category.
- Removing duplicate search results.
- Preparing navigation structures.

### 18.6 Multi-Source Search Platforms

- Normalizing heterogeneous API responses.
- Combining search results.
- Flattening paginated responses.
- Deduplicating records.
- Sorting by relevance.
- Preparing category-specific result collections.

---

## 19. Interview Preparation

### Question 1

What is the difference between map(), filter(), and reduce()?

<details>
<summary>View answer</summary>

map() transforms individual elements into a new array.

filter() creates a new array containing elements that satisfy
a predicate.

reduce() accumulates elements into a single result, which may
be a number, object, array, Map, or another value.

</details>

### Question 2

Does map() mutate the original array?

<details>
<summary>View answer</summary>

map() itself creates a new array without directly replacing
elements in the original array.

However, its callback can mutate the original array or objects
referenced by its elements.

A new array does not imply a deep copy.

</details>

### Question 3

What is the difference between map() and forEach()?

<details>
<summary>View answer</summary>

map() returns an array containing callback results.

forEach() returns undefined and is generally used to perform
side effects.

Neither method automatically awaits asynchronous callbacks.

</details>

### Question 4

Why should an initial value generally be provided to reduce()?

<details>
<summary>View answer</summary>

An initial value defines the starting accumulator and allows
reduce() to handle empty arrays.

Without an initial value, reduce() uses the first available
element as the accumulator and throws when no element exists.

</details>

### Question 5

What is the difference between sort() and toSorted()?

<details>
<summary>View answer</summary>

sort() reorders the original array and returns that array.

toSorted() creates a new sorted array without reordering
the original array.

Both are shallow operations.

toSorted() is particularly useful for immutable React state
transformations.

</details>

### Question 6

What is the difference between find() and filter()?

<details>
<summary>View answer</summary>

find() returns the first matching element or undefined.

filter() returns an array containing all matching elements.

find() stops when it encounters the first matching element.

</details>

### Question 7

What is the difference between some() and every()?

<details>
<summary>View answer</summary>

some() returns true if at least one element satisfies the
predicate.

every() returns true if every visited element satisfies the
predicate.

Both can terminate early.

For an empty array, some() returns false and every()
returns true.

</details>

### Question 8

What is the difference between map().flat() and flatMap()?

<details>
<summary>View answer</summary>

flatMap() combines mapping and flattening one level into a
single operation.

For ordinary dense arrays and pure callbacks, it produces
the same result as map() followed by flat() with its default
depth.

It avoids the need to explicitly create a mapped nested array.

</details>

### Question 9

What happens when an async callback is passed to map()?

<details>
<summary>View answer</summary>

map() returns an array of promises because an async function
always returns a promise.

Use Promise.all() to obtain all fulfilled results or
Promise.allSettled() to inspect individual outcomes.

map() does not wait for promises to resolve.

</details>

### Question 10

Is chaining three O(n) array operations O(n³)?

<details>
<summary>View answer</summary>

No.

Sequential linear operations produce O(n + n + n), which
simplifies to O(n).

Nested operations can multiply complexity, but sequential
operations generally add their costs.

This assumes constant-time callbacks and no significant
increase in output size.

</details>

### Question 11

Why might a Map be preferable to repeatedly calling find()?

<details>
<summary>View answer</summary>

find() performs a linear search in the worst case.

Building a Map allows repeated lookups by identity with
typically much lower lookup cost.

The trade-off is additional storage, initial construction,
and maintaining consistency with the original data.

</details>

### Question 12

Should filtered data be stored in React state?

<details>
<summary>View answer</summary>

Usually not when the filtered data can be calculated from
existing state and props.

It is derived state and can be calculated during rendering.

useMemo() may be appropriate for expensive calculations
or when stable reference identity provides a meaningful benefit.

</details>

### Question 13

Does TanStack Query select modify the cached query data?

<details>
<summary>View answer</summary>

No.

select transforms the data returned to the query observer.

The original cached query data remains unchanged, allowing
different observers to consume different representations.

</details>

### Question 14

Is it always wrong to mutate an accumulator inside reduce()?

<details>
<summary>View answer</summary>

No.

Mutating a newly created, locally owned accumulator can be
appropriate when the mutation is not externally observable.

Repeatedly copying a growing accumulator may introduce
unnecessary allocations and quadratic copying costs.

The important distinction is between local mutation and
mutation of shared or externally owned data.

</details>

---

## 20. Independent Practice Exercises

These exercises are optional reference material for future practice.

They are not prerequisites for continuing the handbook.

### Exercise 1 — Repository Analytics

Given:

```typescript
const repositories = [
  {
    id: 1,
    name: "SignalBoard",
    language: "TypeScript",
    stars: 120,
    forks: 15,
  },
  {
    id: 2,
    name: "SportMetrics",
    language: "Python",
    stars: 80,
    forks: 10,
  },
  {
    id: 3,
    name: "Dashboard",
    language: "TypeScript",
    stars: 200,
    forks: 30,
  },
  {
    id: 4,
    name: "Utilities",
    language: "JavaScript",
    stars: 40,
    forks: 5,
  },
  {
    id: 5,
    name: "API Client",
    language: "TypeScript",
    stars: 60,
    forks: 8,
  },
];
```

Requirements:

1. Calculate the total number of stars.
2. Calculate the total number of forks.
3. Calculate the average number of stars.
4. Find the repository with the most stars.
5. Group repositories by programming language.
6. Generate chart data showing repository counts per language.
7. Return repositories with at least 100 stars.
8. Sort repositories by stars in descending order.

Constraints:

- Do not mutate the original array.
- Separate independent calculations into reusable functions.
- Handle empty arrays.
- Use appropriate TypeScript types.

### Exercise 2 — Paginated Search Results

Given:

```typescript
const pages = [
  {
    results: [
      { id: 1, type: "technology", title: "React" },
      { id: 2, type: "technology", title: "Vue" },
    ],
  },
  {
    results: [
      { id: 2, type: "technology", title: "Vue" },
      { id: 1, type: "developer", title: "Alex" },
    ],
  },
];
```

Requirements:

1. Flatten the pages.
2. Remove duplicate records.
3. Preserve records from different categories.
4. Preserve the first occurrence of each identity.
5. Return a flat array.

Acceptance criteria:

- The final collection contains three records.
- Technology id 1 and developer id 1 are both retained.
- Technology id 2 appears only once.
- The original pages remain unchanged.

### Exercise 3 — Player Performance Analytics

Given:

```typescript
const games = [
  {
    playerId: 1,
    playerName: "Player A",
    points: 25,
    rebounds: 8,
    assists: 5,
  },
  {
    playerId: 2,
    playerName: "Player B",
    points: 30,
    rebounds: 6,
    assists: 7,
  },
  {
    playerId: 1,
    playerName: "Player A",
    points: 20,
    rebounds: 10,
    assists: 4,
  },
  {
    playerId: 2,
    playerName: "Player B",
    points: 35,
    rebounds: 5,
    assists: 9,
  },
];
```

Requirements:

- Group games by player identity.
- Calculate games played.
- Calculate total points, rebounds, and assists.
- Calculate per-game averages.
- Rank players by average points.
- Generate chart-friendly output.

The transformation should return a collection of player
performance summaries rather than modifying the game records.

### Exercise 4 — Complexity Refactoring

Given:

```typescript
const enrichedOrders = orders.map((order) => ({
  ...order,
  customer: customers.find(
    (customer) => customer.id === order.customerId
  ),
}));
```

Requirements:

- Identify the worst-case time complexity.
- Refactor the implementation using Map.
- Handle missing customers.
- Explain the additional memory requirement.
- Write tests verifying equivalent behavior.

---

## 21. Key Takeaways

- Array transformations are fundamental to data-driven applications.
- Select array methods according to their intended operation.
- map() transforms elements.
- filter() selects elements.
- reduce() accumulates values.
- flatMap() transforms and flattens one level.
- find(), some(), and every() support early termination.
- toSorted() supports non-mutating sorting.
- New arrays do not necessarily contain new objects.
- Pure transformation utilities are easier to test and reuse.
- Local mutation is different from shared-state mutation.
- Derived data generally does not require separate React state.
- TanStack Query select transforms observer data without replacing
  the cached representation.
- Async map() callbacks produce promises.
- Map and Set complement array transformation operations.
- Chained linear operations remain linear under ordinary assumptions.
- Large datasets may require server-side or database-level processing.
- Performance decisions should be supported by measurement.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Promises](promises.md)
- [Async/Await](async-await.md)
- [Event Loop](event-loop.md)
- [Asynchronous Concurrency](asynchronous-concurrency.md)
- [Map and Set](map-and-set.md)
- [Immutability](immutability.md)
- [Pure Functions](pure-functions.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Controlled Components](../react/controlled-components.md)
- [Derived State](../react/derived-state.md)
- [Stale Closures](../react/stale-closures.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Memoization](../react/memoization.md)
- [Component Composition](../react/component-composition.md)

### TanStack Query

- Infinite Queries — planned: ../tanstack-query/infinite-queries.md
- Caching and Freshness — planned: ../tanstack-query/caching-and-freshness.md

### API Engineering

- Response Normalization — planned: ../api-engineering/response-normalization.md
- Runtime Validation — planned: ../api-engineering/runtime-validation.md

### Architecture

- Adapter Pattern — planned: ../architecture/adapter-pattern.md
- Separation of Concerns — planned: ../architecture/separation-of-concerns.md

### Testing

- Parameterized Testing — planned: ../testing/parameterized-testing.md
- Boundary Value Analysis — planned: ../testing/boundary-value-analysis.md

---

## 23. Official Documentation

- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
- [MDN — Array.map()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)
- [MDN — Array.filter()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)
- [MDN — Array.reduce()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce)
- [MDN — Array.flatMap()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap)
- [MDN — Array.sort()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
- [MDN — Array.toSorted()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted)
- [MDN — Object.groupBy()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy)
- [React — Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)
- [React — You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React — useMemo](https://react.dev/reference/react/useMemo)
- [TanStack Query — Render Optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations)
- [TanStack Query — Infinite Queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries)
- [Vitest — Documentation](https://vitest.dev/guide/)

---

## Article Review Checklist

- [x] Definition documented.
- [x] Problem statement documented.
- [x] Common transformation methods documented.
- [x] SignalBoard application patterns documented.
- [x] Underlying JavaScript concepts documented.
- [x] React integration documented.
- [x] TanStack Query integration documented.
- [x] Performance considerations documented.
- [x] Edge cases documented.
- [x] Debugging techniques documented.
- [x] Automated testing examples documented.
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
