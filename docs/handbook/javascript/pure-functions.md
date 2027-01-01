
# Pure Functions

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Functional Programming and Software Design |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Implemented |
| Documentation Status | Draft |
| Applicable Features | Technology, Developers, Locations, Analytics, Discover |
| Future Applications | Bookmarks, Dashboard |
| Applicable Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query, Vitest |
| Source Verification | Pending |
| Keywords | pure functions, impure functions, side effects, determinism, referential transparency, function composition, dependency injection, functional core, imperative shell |

---

# Part A — Quick Engineering Reference

## 1. Definition

A pure function is a function that satisfies two fundamental
conditions:

1. Given the same inputs, it produces the same observable result.
2. It does not produce externally observable side effects.

A pure function does not modify externally owned data or depend
on changing external state that has not been provided as an input.

### Example

```typescript
function add(a: number, b: number): number {
  return a + b;
}
```

Every time the function receives 5 and 3, it returns 8.

```typescript
add(5, 3);
// 8

add(5, 3);
// 8
```

The function does not:

- Modify external variables.
- Modify its arguments.
- Perform network requests.
- Write to a database.
- Modify the DOM.
- Depend on the current time.
- Generate random values.

Its behavior can be understood entirely through its inputs
and implementation.

### Impure Function

```typescript
let total = 0;

function addToTotal(amount: number): number {
  total += amount;

  return total;
}
```

Calling the function repeatedly produces different results.

```typescript
addToTotal(5);
// 5

addToTotal(5);
// 10

addToTotal(5);
// 15
```

The function depends on and modifies external state.

It is therefore impure.

Impure functions are not inherently bad.

Real applications require side effects to communicate with
external systems and perform meaningful operations.

The engineering objective is to control where impurity exists
and separate it from logic that can remain pure.

---

## 2. Problem Statement

Applications become difficult to understand and maintain when
functions have hidden dependencies and unexpected side effects.

Consider:

```typescript
let discountRate = 0.1;

function calculatePrice(price: number): number {
  return price - price * discountRate;
}
```

Initially:

```typescript
calculatePrice(100);
// 90
```

After another part of the application changes discountRate:

```typescript
discountRate = 0.2;

calculatePrice(100);
// 80
```

The function receives the same argument but produces a different
result because it depends on changing external state.

A developer inspecting the function call cannot determine its
behavior from the argument alone.

A more predictable implementation is:

```typescript
function calculatePrice(
  price: number,
  discountRate: number
): number {
  return price - price * discountRate;
}
```

Now the dependency is explicit.

```typescript
calculatePrice(100, 0.1);
// 90

calculatePrice(100, 0.2);
// 80
```

This implementation is easier to:

- Understand.
- Reuse.
- Test.
- Debug.
- Compose with other functions.
- Execute independently.
- Reason about during code reviews.

### Engineering Problems Addressed by Pure Functions

Pure functions help reduce:

- Hidden dependencies.
- Unexpected state mutations.
- Order-dependent behavior.
- Difficult test setup.
- Excessive mocking.
- Unpredictable calculations.
- Shared-state bugs.
- Tight coupling between business logic and infrastructure.
- Unexpected behavior during repeated execution.

---

## 3. When to Use Pure Functions

Prefer pure functions for:

- Data transformations.
- API response normalization.
- Domain calculations.
- Validation rules.
- Filtering and sorting.
- Data aggregation.
- Derived state.
- Pagination calculations.
- Search parameter normalization.
- Query key construction.
- Error classification.
- Reducers.
- State transition logic.
- Formatting operations with explicit configuration.
- Chart dataset preparation.
- Deduplication.
- Business rules.

Pure functions are particularly valuable when a function's
responsibility is to calculate or transform information.

Impure functions are appropriate when the responsibility is
to interact with the external environment.

Examples include fetching data, saving bookmarks, navigating
between pages, logging errors, and updating a map instance.

---

## 4. Quick Implementation

### 4.1 Pure Calculation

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

The function calculates a result without modifying the input.

### 4.2 Pure Transformation

```typescript
function normalizeUsername(
  username: string
): string {
  return username.trim().toLowerCase();
}
```

### 4.3 Pure Filtering

```typescript
function getPopularRepositories(
  repositories: readonly Repository[],
  minimumStars: number
): Repository[] {
  return repositories.filter(
    (repository) =>
      repository.stars >= minimumStars
  );
}
```

The returned array is new.

The repository objects remain shared and must be treated as
immutable.

### 4.4 Pure Object Update

```typescript
function updateStars(
  repository: Repository,
  stars: number
): Repository {
  if (repository.stars === stars) {
    return repository;
  }

  return {
    ...repository,
    stars,
  };
}
```

The function returns an updated representation without
modifying the supplied repository.

### 4.5 Pure Sorting

Incorrect:

```typescript
function sortRepositories(
  repositories: Repository[]
): Repository[] {
  return repositories.sort(
    (a, b) => b.stars - a.stars
  );
}
```

sort() modifies the supplied array.

Correct:

```typescript
function sortRepositories(
  repositories: readonly Repository[]
): Repository[] {
  return repositories.toSorted(
    (a, b) => b.stars - a.stars
  );
}
```

For environments without toSorted():

```typescript
function sortRepositories(
  repositories: readonly Repository[]
): Repository[] {
  return [...repositories].sort(
    (a, b) => b.stars - a.stars
  );
}
```

Sorting a privately owned copy does not mutate the input.

### 4.6 Making Time an Explicit Dependency

Impure:

```typescript
function isExpired(expiresAt: number): boolean {
  return Date.now() >= expiresAt;
}
```

Pure:

```typescript
function isExpired(
  expiresAt: number,
  currentTime: number
): boolean {
  return currentTime >= expiresAt;
}
```

The caller supplies the current time.

```typescript
const expired = isExpired(
  expiresAt,
  Date.now()
);
```

The function remains pure even though the calling code obtains
a value from an impure source.

---

## 5. SignalBoard Implementation

The following implementations illustrate pure-function patterns
relevant to SignalBoard.

They are educational examples, not verified verbatim copies
of the repository.

### 5.1 Technology — Hacker News Response Normalization

External APIs frequently return data structures that differ
from the application's domain models.

```typescript
interface HackerNewsStory {
  id: number;
  title: string;
  by: string;
  score: number;
  time: number;
  url?: string;
}

interface Story {
  id: number;
  title: string;
  author: string;
  score: number;
  publishedAt: string;
  url: string | null;
}
```

A pure adapter:

```typescript
function mapHackerNewsStory(
  story: HackerNewsStory
): Story {
  return {
    id: story.id,
    title: story.title,
    author: story.by,
    score: story.score,
    publishedAt: new Date(
      story.time * 1000
    ).toISOString(),
    url: story.url ?? null,
  };
}
```

This function:

- Receives an external data model.
- Produces an application-specific model.
- Does not mutate the original response.
- Does not perform a network request.
- Does not depend on the current time.

Constructing a Date from an explicit valid timestamp is
deterministic.

Calling new Date() without an argument would instead introduce
a dependency on the current time.

This adapter assumes its input has already been validated.

### 5.2 Technology — Pagination Calculation

The Technology feature uses a limit-plus-one lookahead strategy
for locally controlled pagination.

An illustrative pure pagination utility:

```typescript
function createPage<T>(
  items: readonly T[],
  offset: number,
  limit: number
) {
  if (
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    !Number.isSafeInteger(limit) ||
    limit < 1
  ) {
    throw new RangeError(
      "Invalid pagination parameters"
    );
  }

  const hasMore = items.length > limit;

  return {
    items: items.slice(0, limit),
    pagination: {
      hasMore,
      nextOffset: hasMore
        ? offset + limit
        : null,
    },
  };
}
```

Example:

```typescript
createPage(
  [1, 2, 3, 4],
  0,
  3
);
```

Result:

```typescript
{
  items: [1, 2, 3],
  pagination: {
    hasMore: true,
    nextOffset: 3
  }
}
```

The utility does not retrieve the records.

It calculates pagination information from records that have
already been retrieved.

The caller must supply a collection obtained using the
limit-plus-one lookahead strategy.

This approach should not automatically be applied to APIs
that control their own pagination, such as GitHub.

### 5.3 Developers — Repository Insights

Repository insights involve calculating statistics from
existing repository data.

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
  forks: number;
  language: string | null;
}
```

A pure aggregation function:

```typescript
function calculateDeveloperInsights(
  repositories: readonly Repository[]
) {
  const languageCounts = new Map<string, number>();

  let totalStars = 0;
  let totalForks = 0;

  for (const repository of repositories) {
    totalStars += repository.stars;
    totalForks += repository.forks;

    if (repository.language) {
      const count =
        languageCounts.get(repository.language) ?? 0;

      languageCounts.set(
        repository.language,
        count + 1
      );
    }
  }

  return {
    totalRepositories: repositories.length,
    totalStars,
    totalForks,
    languages: [...languageCounts.entries()].map(
      ([language, count]) => ({
        language,
        count,
      })
    ),
  };
}
```

Although the function modifies local variables and a local Map,
it does not modify externally owned data.

Its observable behavior remains pure.

This example also demonstrates that pure functions do not
require the exclusive use of map(), filter(), and reduce().

A conventional for loop can be used inside a pure function.

### 5.4 Locations — Geocoding Response Normalization

```typescript
interface GeocodingResult {
  place_id: string;
  formatted: string;
  lat: number;
  lon: number;
  country?: string;
}

function mapLocation(
  location: GeocodingResult
) {
  return {
    id: location.place_id,
    name: location.formatted,
    latitude: location.lat,
    longitude: location.lon,
    country: location.country ?? null,
  };
}
```

The function separates the provider-specific response structure
from the application's location model.

A separate pure utility can prepare coordinates for MapLibre:

```typescript
function toMapCoordinates(
  location: {
    latitude: number;
    longitude: number;
  }
): [number, number] {
  return [
    location.longitude,
    location.latitude,
  ];
}
```

The actual operation that moves a map is impure:

```typescript
map.flyTo({
  center: toMapCoordinates(location),
});
```

The coordinate transformation is pure.

Updating the map instance is a side effect.

### 5.5 Analytics — Chart Data Preparation

```typescript
interface CategoryStatistic {
  category: string;
  total: number;
}

function createChartData(
  statistics: readonly CategoryStatistic[]
) {
  return statistics.map((item) => ({
    name: item.category,
    value: item.total,
  }));
}
```

The function transforms domain information into a representation
suitable for a charting library.

It does not render the chart or interact with the DOM.

This allows chart preparation logic to be tested independently
of the charting library.

### 5.6 Discover — Result Deduplication

```typescript
interface SearchResult {
  id: string;
  type: "technology" | "developer" | "location";
  title: string;
}

interface SearchPage {
  results: readonly SearchResult[];
}
```

An illustrative implementation:

```typescript
function flattenDiscoverResults(
  pages: readonly SearchPage[]
): SearchResult[] {
  const uniqueResults =
    new Map<string, SearchResult>();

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

The function:

- Receives existing search pages.
- Flattens the result collections.
- Removes duplicate identities.
- Preserves the first occurrence.
- Does not modify the original pages.
- Does not modify TanStack Query cached data.

The Map is a locally owned implementation detail.

### 5.7 Discover — Retry Decision Logic

A retry decision can be separated from the mechanism that
actually schedules and executes retries.

```typescript
interface ApiFailure {
  status: number;
  code: string;
}

function shouldRetry(
  failureCount: number,
  error: ApiFailure
): boolean {
  if (failureCount >= 2) {
    return false;
  }

  if (error.code === "REQUEST_ABORTED") {
    return false;
  }

  return (
    error.status === 429 ||
    error.status >= 500
  );
}
```

The policy is illustrative and must be adapted to the actual
error model and retry requirements.

The function makes a decision.

It does not schedule a timer or initiate a request.

TanStack Query can consume the result as part of its retry
configuration.

### 5.8 Discover — Search Parameter Normalization

```typescript
function normalizeSearchQuery(
  query: string
): string {
  return query.trim();
}
```

This operation is pure.

Updating the browser URL is impure:

```typescript
router.replace(
  `/discover?q=${encodeURIComponent(
    normalizeSearchQuery(input)
  )}`
);
```

The calculation of the next query value can be separated
from the navigation operation.

### 5.9 Future Bookmarks — State Transition Logic

```typescript
interface Bookmark {
  key: string;
  title: string;
}

function addBookmark(
  bookmarks: readonly Bookmark[],
  bookmark: Bookmark
): readonly Bookmark[] {
  const exists = bookmarks.some(
    (item) => item.key === bookmark.key
  );

  if (exists) {
    return bookmarks;
  }

  return [...bookmarks, bookmark];
}
```

This function determines the next collection.

It does not:

- Update React state directly.
- Write to localStorage.
- Send a network request.
- Display a notification.

Those responsibilities can be handled separately.

The final Bookmarks architecture has not yet been selected.

### 5.10 Source Reference Areas

| Feature | Source Area | Relevant Pattern |
|---|---|---|
| Technology | features/stories/ | Response adapters and pagination |
| Developers | features/developers/ | Repository insight calculations |
| Locations | features/locations/ | Geocoding normalization |
| Analytics | features/analytics/ | Chart transformations |
| Discover | features/discover/utils/flatten-discover-results.ts | Deduplication |
| Discover | features/discover/utils/discover-retry.ts | Retry decisions |
| Bookmarks | Planned | Pure state transitions |

Exact source implementations, file locations, and associated
tests must be verified during the final handbook review.

---

## 6. Common Mistakes

### 6.1 Mutating Function Arguments

Incorrect:

```typescript
function increaseStars(
  repository: Repository
): Repository {
  repository.stars += 1;

  return repository;
}
```

Correct:

```typescript
function increaseStars(
  repository: Repository
): Repository {
  return {
    ...repository,
    stars: repository.stars + 1,
  };
}
```

Returning a value does not make a function pure if the
function also mutates its input.

### 6.2 Reading Changing Global State

Incorrect:

```typescript
let minimumStars = 100;

function isPopular(
  repository: Repository
): boolean {
  return repository.stars >= minimumStars;
}
```

Correct:

```typescript
function isPopular(
  repository: Repository,
  minimumStars: number
): boolean {
  return repository.stars >= minimumStars;
}
```

The changing dependency becomes explicit.

### 6.3 Logging Inside Business Logic

```typescript
function calculateTotal(
  prices: readonly number[]
): number {
  console.log("Calculating total");

  return prices.reduce(
    (total, price) => total + price,
    0
  );
}
```

The numerical result is deterministic.

However, logging is an externally observable side effect.

A cleaner separation:

```typescript
function calculateTotal(
  prices: readonly number[]
): number {
  return prices.reduce(
    (total, price) => total + price,
    0
  );
}

const total = calculateTotal(prices);

console.log("Calculated total:", total);
```

Temporary debugging logs can be useful during development.

They should not be confused with pure production logic.

### 6.4 Assuming Every Array Method Is Pure

```typescript
function getSortedItems(
  items: number[]
): number[] {
  return items.sort((a, b) => a - b);
}
```

sort() mutates its input.

Even a non-mutating array method can be used with an impure
callback.

```typescript
const result = repositories.map(
  (repository) => {
    repository.stars += 1;

    return repository;
  }
);
```

map() creates a new array, but its callback mutates the
existing repository objects.

Purity depends on the complete function behavior.

### 6.5 Generating Random Values Internally

```typescript
function createBookmark(
  title: string
) {
  return {
    id: crypto.randomUUID(),
    title,
  };
}
```

The generated ID is not determined solely by the title.

A pure alternative:

```typescript
function createBookmark(
  id: string,
  title: string
) {
  return {
    id,
    title,
  };
}
```

The caller generates the ID:

```typescript
const bookmark = createBookmark(
  crypto.randomUUID(),
  "React"
);
```

### 6.6 Assuming Async Functions Are Always Impure

```typescript
async function double(
  value: number
): Promise<number> {
  return value * 2;
}
```

This function performs a deterministic calculation and does
not modify external application state.

However, it returns a new Promise and introduces asynchronous
completion semantics.

It is more precise to describe the underlying calculation
as pure rather than assume that Promise identity and scheduling
are irrelevant in every context.

Network requests and other external asynchronous operations
remain impure.

### 6.7 Assuming Dependency Injection Automatically Creates Purity

```typescript
function calculate(
  value: number,
  getMultiplier: () => number
): number {
  return value * getMultiplier();
}
```

If getMultiplier() reads changing external state or generates
a random number, the result may be nondeterministic.

Passing a dependency explicitly improves testability, but
does not automatically make a function pure.

Prefer passing the already obtained value when the function
only needs that value.

```typescript
function calculate(
  value: number,
  multiplier: number
): number {
  return value * multiplier;
}
```

### 6.8 Using useMemo() to Hide Impure Calculations

Incorrect:

```tsx
const sortedRepositories = useMemo(
  () => repositories.sort(
    (a, b) => b.stars - a.stars
  ),
  [repositories]
);
```

The calculation mutates repositories.

useMemo() does not make a function pure.

Correct:

```tsx
const sortedRepositories = useMemo(
  () => repositories.toSorted(
    (a, b) => b.stars - a.stars
  ),
  [repositories]
);
```

### 6.9 Confusing Purity with Idempotency

A function can be pure without being idempotent.

```typescript
function increment(value: number): number {
  return value + 1;
}
```

The function is pure.

However:

```typescript
increment(increment(5));
// 7

increment(5);
// 6
```

Applying the function to its own result changes the value
again.

The function is not idempotent.

### 6.10 Treating Pure Functions as a Complete Architecture

An application consisting only of calculations would not
be able to communicate with external systems.

Applications still require:

- Network requests.
- Persistence.
- User interactions.
- Navigation.
- Rendering commits.
- Resource management.

The goal is not to eliminate side effects.

The goal is to organize them deliberately.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Determinism

A deterministic function produces the same result when
evaluated with the same inputs under the same relevant
execution conditions.

```typescript
function multiply(
  a: number,
  b: number
): number {
  return a * b;
}
```

A nondeterministic example:

```typescript
function getRandomScore(): number {
  return Math.random() * 100;
}
```

The function's result depends on an implicit random source.

Determinism is necessary for ordinary function purity, but
determinism alone is insufficient.

Consider:

```typescript
function double(value: number): number {
  console.log(value);

  return value * 2;
}
```

The returned value is deterministic.

The function is still impure because it performs logging.

### 7.2 Side Effects

A side effect is an externally observable operation beyond
producing the function's result.

Common side effects include:

| Operation | Side Effect? |
|---|---|
| Returning a calculated number | No |
| Creating a new local object | No |
| Mutating a privately owned accumulator | No, ordinarily |
| Modifying a function argument | Yes |
| Updating a global variable | Yes |
| Writing to localStorage | Yes |
| Performing a network request | Yes |
| Updating the DOM | Yes |
| Starting a timer | Yes |
| Logging to the console | Yes |
| Writing to a database | Yes |
| Sending an analytics event | Yes |
| Updating a TanStack Query cache | Yes |
| Registering an event listener | Yes |

Reading changing external state is a hidden dependency.

It can make a function impure even when the function does
not modify that external state.

### 7.3 Referential Transparency

An expression is referentially transparent when replacing
it with its evaluated result does not change the observable
behavior of the program.

```typescript
function add(a: number, b: number): number {
  return a + b;
}

const total = add(2, 3) * 4;
```

The expression add(2, 3) can be replaced with 5.

```typescript
const total = 5 * 4;
```

The result remains 20.

This property supports:

- Predictable reasoning.
- Function composition.
- Safe reuse of calculations.
- Certain memoization strategies.
- Independent testing.

JavaScript object identity introduces an important qualification.

```typescript
function createPoint(x: number, y: number) {
  return { x, y };
}

createPoint(1, 2) === createPoint(1, 2);
// false
```

Both calls produce structurally equivalent objects, but the
objects have different reference identities.

In practical frontend engineering, such a function is normally
described as pure because it creates equivalent data without
mutating external state.

Strict referential transparency must also consider observable
identity, mutation, and aliasing.

### 7.4 Explicit Dependencies

An explicit dependency is supplied through the function's
parameters or otherwise fixed as part of its configuration.

```typescript
function calculatePercentage(
  value: number,
  total: number
): number {
  return total === 0
    ? 0
    : (value / total) * 100;
}
```

All values required for the calculation are visible.

A hidden dependency is not apparent from the function's
arguments.

```typescript
let totalRepositories = 100;

function calculatePercentage(
  value: number
): number {
  return (value / totalRepositories) * 100;
}
```

Changing totalRepositories changes the result.

Explicit dependencies improve:

- Reusability.
- Test isolation.
- Maintainability.
- Debugging.
- Dependency management.

### 7.5 Pure Functions and Closures

Closures are not inherently pure or impure.

A closure can capture immutable configuration.

```typescript
function createMultiplier(
  multiplier: number
) {
  return function multiply(
    value: number
  ): number {
    return value * multiplier;
  };
}

const double = createMultiplier(2);

double(5);
// 10

double(5);
// 10
```

The captured multiplier remains stable.

The returned function is pure for its fixed configuration.

Compare this with a stateful closure:

```typescript
function createCounter() {
  let count = 0;

  return function increment(): number {
    count += 1;

    return count;
  };
}
```

```typescript
const counter = createCounter();

counter();
// 1

counter();
// 2
```

The returned function modifies captured state.

It is impure.

The distinction is whether the captured environment introduces
changing dependencies or externally observable state changes.

### 7.6 Pure Functions and Immutability

Immutability concerns how data changes are represented.

Purity concerns the observable behavior of a function.

The concepts are related but different.

```typescript
function createUpdatedRepository(
  repository: Repository
): Repository {
  return {
    ...repository,
    stars: repository.stars + 1,
  };
}
```

The function is pure and uses an immutable update.

However:

```typescript
function createUpdatedRepository(
  repository: Repository
): Repository {
  console.log(repository.id);

  return {
    ...repository,
    stars: repository.stars + 1,
  };
}
```

The update remains immutable.

The function is impure because of logging.

Immutability alone does not guarantee purity.

### 7.7 Pure Functions and Local Mutation

Consider:

```typescript
function calculateStatistics(
  values: readonly number[]
) {
  let total = 0;

  for (const value of values) {
    total += value;
  }

  return {
    total,
    count: values.length,
  };
}
```

The function modifies the local variable total.

This does not violate practical function purity.

The local variable cannot be observed by external consumers
while the calculation is being performed.

Similarly:

```typescript
function getUniqueValues<T>(
  values: readonly T[]
): T[] {
  const unique = new Set<T>();

  for (const value of values) {
    unique.add(value);
  }

  return [...unique];
}
```

The Set is newly created and privately owned.

The input collection remains unchanged.

### 7.8 Pure Functions and Idempotency

Idempotency means applying an operation again has no additional
effect after its initial application.

For a mathematical transformation:

```text
f(f(x)) = f(x)
```

Example:

```typescript
function normalizeUsername(
  username: string
): string {
  return username.trim().toLowerCase();
}
```

```typescript
normalizeUsername("  OCTOCAT  ");
// "octocat"

normalizeUsername(
  normalizeUsername("  OCTOCAT  ")
);
// "octocat"
```

This function is both pure and idempotent.

A pure function that is not idempotent:

```typescript
function double(value: number): number {
  return value * 2;
}
```

An impure operation can also be idempotent.

```typescript
function setThemeToDark(): void {
  localStorage.setItem("theme", "dark");
}
```

Repeated successful execution leaves the stored theme value
in the same final state.

The operation is still impure because it writes to external
storage.

| Concept | Main Question |
|---|---|
| Purity | Does the function avoid external side effects and hidden changing dependencies? |
| Determinism | Do the same inputs produce the same result? |
| Immutability | Is existing data preserved during an update? |
| Idempotency | Does repeating the operation produce no additional relevant change? |

### 7.9 First-Class Functions

JavaScript treats functions as first-class values.

Functions can be:

- Assigned to variables.
- Passed as arguments.
- Returned from other functions.
- Stored in objects and arrays.

```typescript
const double = (value: number) =>
  value * 2;

const values = [1, 2, 3];

const result = values.map(double);
```

This allows small pure functions to be reused and composed.

### 7.10 Higher-Order Functions

A higher-order function receives another function, returns
a function, or both.

```typescript
function applyOperation(
  value: number,
  operation: (value: number) => number
): number {
  return operation(value);
}
```

```typescript
applyOperation(5, (value) => value * 2);
// 10
```

Higher-order functions are not automatically pure.

Their behavior depends on the functions supplied to them.

### 7.11 Function Composition

Function composition combines smaller functions into a
larger transformation.

```typescript
function trim(value: string): string {
  return value.trim();
}

function lowercase(value: string): string {
  return value.toLowerCase();
}

function normalize(value: string): string {
  return lowercase(trim(value));
}
```

Each function has a focused responsibility.

The composed function remains pure when its constituent
operations are pure.

### 7.12 Total and Partial Functions

A total function produces a defined result for every value
in its declared mathematical domain.

A partial function is undefined or fails for some inputs.

Consider:

```typescript
function parseJson(value: string): unknown {
  return JSON.parse(value);
}
```

For valid JSON, the function returns parsed data.

For invalid JSON, it throws.

For ordinary string inputs, the operation is deterministic
and does not need to modify external state.

However, it is not a total function over all strings.

A function can be pure while still throwing deterministic
errors.

Purity does not automatically imply that a function handles
every possible input successfully.

---

## 8. How It Works

Consider a repository collection:

```typescript
const repositories = [
  {
    id: 1,
    name: "SignalBoard",
    stars: 100,
  },
  {
    id: 2,
    name: "SportMetrics",
    stars: 250,
  },
  {
    id: 3,
    name: "Utilities",
    stars: 50,
  },
];
```

The application needs to calculate the combined stars of
repositories with at least 100 stars.

### 8.1 Step 1 — Identify the Inputs

The calculation requires:

- The repository collection.
- The minimum number of stars.

These values should be provided explicitly.

### 8.2 Step 2 — Filter the Collection

```typescript
const popularRepositories =
  repositories.filter(
    (repository) => repository.stars >= 100
  );
```

Result:

```typescript
[
  {
    id: 1,
    name: "SignalBoard",
    stars: 100
  },
  {
    id: 2,
    name: "SportMetrics",
    stars: 250
  }
]
```

The original collection remains unchanged.

### 8.3 Step 3 — Calculate the Total

```typescript
const totalStars = popularRepositories.reduce(
  (total, repository) =>
    total + repository.stars,
  0
);
```

Result:

```text
350
```

### 8.4 Step 4 — Encapsulate the Calculation

```typescript
function calculatePopularRepositoryStars(
  repositories: readonly Repository[],
  minimumStars: number
): number {
  return repositories
    .filter(
      (repository) =>
        repository.stars >= minimumStars
    )
    .reduce(
      (total, repository) =>
        total + repository.stars,
      0
    );
}
```

### 8.5 Step 5 — Verify Repeatability

```typescript
calculatePopularRepositoryStars(
  repositories,
  100
);
// 350

calculatePopularRepositoryStars(
  repositories,
  100
);
// 350
```

As long as the input data remains equivalent, the result
remains equivalent.

### 8.6 Step 6 — Verify Input Preservation

```typescript
console.log(repositories.length);
// 3

console.log(repositories[2].stars);
// 50
```

The original collection has not been modified.

### 8.7 Step 7 — Use the Result at an Application Boundary

```tsx
function RepositorySummary({
  repositories,
}: {
  repositories: readonly Repository[];
}) {
  const total = calculatePopularRepositoryStars(
    repositories,
    100
  );

  return (
    <p>Popular repository stars: {total}</p>
  );
}
```

The business calculation is independent of React.

The same function could be used by:

- A React component.
- A Next.js Server Component.
- A Route Handler.
- A command-line application.
- A unit test.
- A scheduled reporting process.

This is one of the architectural benefits of separating
pure calculations from infrastructure.

---

## 9. Detailed Implementation

### 9.1 Separating Calculation from Execution

Consider a function that retrieves repositories, calculates
statistics, and logs the result.

```typescript
async function getDeveloperStatistics(
  username: string
) {
  const response = await fetch(
    `/api/developers/${encodeURIComponent(
      username
    )}/repositories`
  );

  if (!response.ok) {
    throw new Error("Request failed");
  }

  const data = await response.json();

  const totalStars = data.items.reduce(
    (total: number, repository: Repository) =>
      total + repository.stars,
    0
  );

  console.log("Total stars:", totalStars);

  return totalStars;
}
```

The function combines:

- Network communication.
- HTTP error handling.
- Response parsing.
- Business calculation.
- Logging.

This makes the calculation unnecessarily dependent on
network-related behavior.

Separate the calculation:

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

Then create the orchestration function:

```typescript
async function getDeveloperStatistics(
  username: string
): Promise<number> {
  const repositories =
    await fetchDeveloperRepositories(username);

  const totalStars =
    calculateTotalStars(repositories);

  console.log("Total stars:", totalStars);

  return totalStars;
}
```

fetchDeveloperRepositories() is assumed to perform HTTP
handling and runtime response validation.

The calculation can now be tested without mocking fetch().

### 9.2 Functional Core, Imperative Shell

Functional Core, Imperative Shell is an architectural pattern
that separates deterministic business logic from interactions
with the external environment.

The functional core contains:

- Calculations.
- Validation rules.
- Transformations.
- Decisions.
- State transitions.
- Domain policies.

The imperative shell contains:

- Network requests.
- Database access.
- Browser storage.
- Logging.
- Navigation.
- Timers.
- External resource management.

Example:

```typescript
function calculateDeveloperSummary(
  repositories: readonly Repository[]
) {
  return {
    repositoryCount: repositories.length,
    totalStars: repositories.reduce(
      (total, repository) =>
        total + repository.stars,
      0
    ),
  };
}
```

Imperative shell:

```typescript
async function loadDeveloperSummary(
  username: string
) {
  const repositories =
    await fetchDeveloperRepositories(username);

  return calculateDeveloperSummary(
    repositories
  );
}
```

The shell obtains the data.

The core determines what the data means.

### 9.3 Pure Decision Functions

Business decisions can be represented as pure functions.

```typescript
interface RetryDecision {
  retry: boolean;
  delay: number;
}

function calculateRetryDecision(
  failureCount: number,
  status: number
): RetryDecision {
  if (
    failureCount >= 2 ||
    (status !== 429 && status < 500)
  ) {
    return {
      retry: false,
      delay: 0,
    };
  }

  return {
    retry: true,
    delay: Math.min(
      1000 * 2 ** failureCount,
      10000
    ),
  };
}
```

The function determines:

- Whether retrying is appropriate.
- The delay to use.

It does not execute the retry.

The retry policy assumes a nonnegative failure count and
a valid HTTP status.

The policy can be tested independently from timers and
network requests.

### 9.4 Pure Validation Functions

```typescript
interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function validateSearchQuery(
  query: string
): ValidationResult {
  const normalized = query.trim();

  const errors: string[] = [];

  if (normalized.length === 0) {
    errors.push("Search query is required");
  }

  if (normalized.length > 200) {
    errors.push(
      "Search query cannot exceed 200 characters"
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
```

The function uses local mutation to build an error collection.

It does not modify the input or external state.

The UI can decide how to display the returned errors.

A Route Handler can decide which HTTP status to return.

The validation logic does not need to know either environment.

### 9.5 Pure Validation with Zod

```typescript
import { z } from "zod";

const SearchQuerySchema = z
  .string()
  .trim()
  .min(1)
  .max(200);

function validateSearchQuery(
  input: unknown
) {
  return SearchQuerySchema.safeParse(input);
}
```

For ordinary input data and a schema containing deterministic
validation rules, this is a predictable validation operation.

However, custom Zod refinements and transformations can
introduce side effects or external dependencies.

For example, a refinement that checks a database is not
a pure validation operation.

Separate structural validation from external verification
when appropriate.

### 9.6 Pure API Response Adapters

```typescript
interface GitHubRepository {
  id: number;
  name: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  html_url: string;
}

interface Repository {
  id: number;
  name: string;
  stars: number;
  forks: number;
  language: string | null;
  url: string;
}

function mapGitHubRepository(
  repository: GitHubRepository
): Repository {
  return {
    id: repository.id,
    name: repository.name,
    stars: repository.stargazers_count,
    forks: repository.forks_count,
    language: repository.language,
    url: repository.html_url,
  };
}
```

A collection transformation:

```typescript
function mapGitHubRepositories(
  repositories: readonly GitHubRepository[]
): Repository[] {
  return repositories.map(
    mapGitHubRepository
  );
}
```

The adapter is independent of:

- GitHub authentication.
- HTTP request execution.
- React components.
- TanStack Query.
- Browser state.
- Next.js routing.

This supports separation of concerns and makes the adapter
easy to test.

### 9.7 Pure Query Key Factories

```typescript
const developerKeys = {
  all: ["developers"] as const,

  profile: (username: string) =>
    [
      "developers",
      "profile",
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

Example:

```typescript
developerKeys.repositories(
  "octocat",
  2,
  10
);
```

Result:

```typescript
[
  "developers",
  "repositories",
  "octocat",
  2,
  10
]
```

The factory constructs a deterministic cache identity.

It does not create a query or update the cache.

The exact key structure must be coordinated with all
consumers of that query.

### 9.8 Pure Search Parameter Construction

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

function createDiscoverSearchParams(
  search: DiscoverSearch
): string {
  const params = new URLSearchParams();

  const query = search.query.trim();

  if (query) {
    params.set("q", query);
  }

  if (search.category !== "all") {
    params.set(
      "category",
      search.category
    );
  }

  if (search.page > 1) {
    params.set(
      "page",
      String(search.page)
    );
  }

  return params.toString();
}
```

URLSearchParams is mutable.

However, the instance is created inside the function and
is not shared externally.

The function returns a deterministic string.

Navigation remains separate:

```typescript
const queryString =
  createDiscoverSearchParams(search);

const href = queryString
  ? `/discover?${queryString}`
  : "/discover";

router.replace(href);
```

### 9.9 Pure Reducers

Reducers calculate the next state from the previous state
and an action.

```typescript
interface Bookmark {
  key: string;
  title: string;
}

interface BookmarkState {
  bookmarks: readonly Bookmark[];
}

type BookmarkAction =
  | {
      type: "bookmark/added";
      payload: Bookmark;
    }
  | {
      type: "bookmark/removed";
      payload: string;
    }
  | {
      type: "bookmarks/cleared";
    };
```

Reducer implementation:

```typescript
function bookmarkReducer(
  state: BookmarkState,
  action: BookmarkAction
): BookmarkState {
  switch (action.type) {
    case "bookmark/added": {
      const exists = state.bookmarks.some(
        (bookmark) =>
          bookmark.key === action.payload.key
      );

      if (exists) {
        return state;
      }

      return {
        ...state,
        bookmarks: [
          ...state.bookmarks,
          action.payload,
        ],
      };
    }

    case "bookmark/removed": {
      const bookmarks = state.bookmarks.filter(
        (bookmark) =>
          bookmark.key !== action.payload
      );

      if (
        bookmarks.length === state.bookmarks.length
      ) {
        return state;
      }

      return {
        ...state,
        bookmarks,
      };
    }

    case "bookmarks/cleared": {
      return state.bookmarks.length === 0
        ? state
        : {
            ...state,
            bookmarks: [],
          };
    }

    default: {
      const exhaustiveCheck: never = action;

      throw new Error(
        `Unsupported action: ${String(
          exhaustiveCheck
        )}`
      );
    }
  }
}
```

The reducer:

- Does not modify the existing state.
- Does not access browser storage.
- Does not initiate network requests.
- Does not generate random identifiers.
- Does not read the current time.
- Preserves state identity for no-op operations.

It determines the next state and leaves side effects to
another layer.

### 9.10 Separating Reducers from Persistence

Incorrect:

```typescript
function bookmarkReducer(
  state: BookmarkState,
  action: BookmarkAction
): BookmarkState {
  const nextState =
    calculateNextState(state, action);

  localStorage.setItem(
    "bookmarks",
    JSON.stringify(nextState.bookmarks)
  );

  return nextState;
}
```

The reducer performs an external storage write.

A better separation:

```tsx
const [state, dispatch] = useReducer(
  bookmarkReducer,
  initialState
);

useEffect(() => {
  localStorage.setItem(
    "bookmarks",
    JSON.stringify(state.bookmarks)
  );
}, [state.bookmarks]);
```

The reducer calculates state.

The effect synchronizes state with browser storage.

This is a simplified illustration.

A production persistence implementation must also handle:

- Initial hydration.
- Storage availability.
- Invalid persisted data.
- Storage exceptions.
- Data versioning.
- Avoiding overwriting saved data before restoration.

These requirements will be addressed in the state management
and persistence articles.

### 9.11 Pure React Components

React expects rendering logic to be pure.

```tsx
interface RepositoryCardProps {
  repository: Repository;
}

function RepositoryCard({
  repository,
}: RepositoryCardProps) {
  return (
    <article>
      <h2>{repository.name}</h2>
      <p>{repository.stars} stars</p>
    </article>
  );
}
```

The component calculates a UI description from its inputs.

React rendering also depends on state and context snapshots,
not only props.

Given equivalent props, state, and context, rendering should
produce equivalent UI output.

It should not modify external data during rendering.

### 9.12 Impure React Rendering

Incorrect:

```tsx
let renderedCards = 0;

function RepositoryCard({
  repository,
}: RepositoryCardProps) {
  renderedCards += 1;

  return (
    <article>
      <h2>{repository.name}</h2>
    </article>
  );
}
```

The component modifies an external variable during rendering.

React may render components multiple times, restart rendering,
or discard a render without committing it.

The counter would therefore not reliably represent the number
of committed or visible cards.

### 9.13 React Render Phase vs Commit Phase

The render phase determines what the UI should look like.

The commit phase applies the necessary changes to the host
environment, such as the browser DOM.

Conceptually:

```text
Props, state and context
          |
          v
Pure rendering calculation
          |
          v
UI description
          |
          v
React commit
          |
          v
DOM changes and effect synchronization
```

Rendering should remain pure because React needs the freedom
to evaluate rendering logic without committing every result.

Effects and event handlers provide appropriate locations
for many necessary side effects.

### 9.14 React Strict Mode

React Strict Mode performs additional development-only checks.

These can include calling certain functions more than once
to help reveal accidental impurity.

Relevant functions include:

- Component rendering functions.
- State updater functions.
- Reducer functions.
- State initializer functions.
- useMemo() calculations.

Incorrect updater:

```tsx
setRepositories((previous) => {
  previous.push(newRepository);

  return previous;
});
```

The updater mutates existing state.

Correct:

```tsx
setRepositories((previous) => [
  ...previous,
  newRepository,
]);
```

Repeated evaluation does not modify the previous state.

Strict Mode does not mean every function or event handler
is automatically executed twice.

Its checks depend on the React API and component configuration.

### 9.15 Pure Derived State

```tsx
function DeveloperStatistics({
  repositories,
}: {
  repositories: readonly Repository[];
}) {
  const totalStars = repositories.reduce(
    (total, repository) =>
      total + repository.stars,
    0
  );

  return <p>{totalStars} stars</p>;
}
```

The total is derived from existing data.

It does not require separate state.

Avoid unnecessary synchronization:

```tsx
const [totalStars, setTotalStars] =
  useState(0);

useEffect(() => {
  setTotalStars(
    calculateTotalStars(repositories)
  );
}, [repositories]);
```

When a value can be calculated from existing props or state,
calculating it during rendering is often simpler.

Memoization may be appropriate for expensive calculations.

### 9.16 Pure useMemo() Calculations

```tsx
const insights = useMemo(
  () => calculateDeveloperInsights(
    repositories
  ),
  [repositories]
);
```

The calculation should be pure.

React may reuse the previous calculated result when the
dependencies remain unchanged.

Important distinctions:

- Purity makes repeated calculation predictable.
- Immutability supports dependency change detection.
- Memoization attempts to avoid unnecessary calculation.

useMemo() is a performance optimization.

It is not required to make a function pure.

The application must remain correct even if React recalculates
the memoized value.

### 9.17 Pure Selectors

A selector derives information from existing state.

```typescript
interface ApplicationState {
  bookmarks: readonly Bookmark[];
}

function selectBookmarkCount(
  state: ApplicationState
): number {
  return state.bookmarks.length;
}
```

Another selector:

```typescript
function selectBookmarksByQuery(
  state: ApplicationState,
  query: string
): Bookmark[] {
  const normalized =
    query.trim().toLowerCase();

  return state.bookmarks.filter(
    (bookmark) =>
      bookmark.title
        .toLowerCase()
        .includes(normalized)
  );
}
```

Selectors should generally avoid modifying the supplied state.

Memoized selectors can additionally preserve result references
when their inputs have not changed.

### 9.18 TanStack Query select

TanStack Query provides a select option for transforming
or selecting part of successful query data.

```tsx
const selectTotalStars = (
  repositories: readonly Repository[]
): number => {
  return repositories.reduce(
    (total, repository) =>
      total + repository.stars,
    0
  );
};
```

Usage:

```tsx
const query = useQuery({
  queryKey: [
    "developers",
    username,
    "repositories",
  ],

  queryFn: () =>
    fetchDeveloperRepositories(username),

  select: selectTotalStars,
});
```

The responsibilities are different:

| Operation | Responsibility |
|---|---|
| queryFn | Obtain query data |
| select | Derive the observer's selected data |
| Query cache | Store query data |
| React component | Render query state and selected results |

select does not replace the original cached query data.

The selector should not mutate the cached data.

Keeping a stable selector function reference can also help
avoid unnecessary selector execution.

### 9.19 Pure TanStack Query Cache Updaters

```typescript
function updateRepositoryStars(
  repositories: readonly Repository[],
  id: number,
  stars: number
): Repository[] {
  return repositories.map((repository) =>
    repository.id === id
      ? {
          ...repository,
          stars,
        }
      : repository
  );
}
```

Integration:

```typescript
queryClient.setQueryData<Repository[]>(
  queryKey,
  (previous) => {
    if (!previous) {
      return undefined;
    }

    return updateRepositoryStars(
      previous,
      repositoryId,
      updatedStars
    );
  }
);
```

The transformation is pure.

Calling setQueryData() is an externally observable cache
update and is therefore impure.

Separating the two allows the transformation to be tested
without constructing a QueryClient.

### 9.20 Pure Error Classification

```typescript
type ErrorCode =
  | "RATE_LIMITED"
  | "UPSTREAM_UNAVAILABLE"
  | "UPSTREAM_FAILURE";

interface ClassifiedError {
  code: ErrorCode;
  status: number;
  retryable: boolean;
}

function classifyUpstreamStatus(
  status: number
): ClassifiedError {
  if (status === 429) {
    return {
      code: "RATE_LIMITED",
      status: 429,
      retryable: true,
    };
  }

  if (status >= 500) {
    return {
      code: "UPSTREAM_UNAVAILABLE",
      status: 503,
      retryable: true,
    };
  }

  return {
    code: "UPSTREAM_FAILURE",
    status: 502,
    retryable: false,
  };
}
```

The function assumes it receives a failed upstream HTTP status.

It classifies the failure without logging it or creating an
HTTP response.

A Route Handler can consume the classification:

```typescript
const failure = classifyUpstreamStatus(
  upstreamResponse.status
);

return Response.json(
  {
    error: {
      code: failure.code,
    },
  },
  {
    status: failure.status,
  }
);
```

The exact status mapping depends on the application's API
contract.

### 9.21 Dependency Injection

Dependency injection supplies required dependencies from
outside a function or object.

Consider:

```typescript
function createBookmark(
  title: string
) {
  return {
    id: crypto.randomUUID(),
    title,
    createdAt: Date.now(),
  };
}
```

The function has hidden dependencies on randomness and time.

An explicit-value implementation:

```typescript
interface BookmarkInput {
  id: string;
  title: string;
  createdAt: number;
}

function createBookmark(
  input: BookmarkInput
) {
  return {
    id: input.id,
    title: input.title.trim(),
    createdAt: input.createdAt,
  };
}
```

The shell supplies the values:

```typescript
const bookmark = createBookmark({
  id: crypto.randomUUID(),
  title: "React",
  createdAt: Date.now(),
});
```

Another approach injects the services themselves:

```typescript
interface BookmarkDependencies {
  generateId: () => string;
  now: () => number;
}

function createBookmarkService(
  dependencies: BookmarkDependencies
) {
  return function createBookmark(
    title: string
  ) {
    return {
      id: dependencies.generateId(),
      title,
      createdAt: dependencies.now(),
    };
  };
}
```

This service is easier to test because its dependencies can
be substituted.

However, it is not necessarily pure.

The injected functions may themselves be impure.

Dependency injection improves dependency control and
testability.

Purity requires additional guarantees about behavior.

### 9.22 Function Composition with Generics

```typescript
function compose<A, B, C>(
  outer: (value: B) => C,
  inner: (value: A) => B
): (value: A) => C {
  return (value) =>
    outer(inner(value));
}
```

Usage:

```typescript
const trim = (value: string) =>
  value.trim();

const lowercase = (value: string) =>
  value.toLowerCase();

const normalize = compose(
  lowercase,
  trim
);
```

```typescript
normalize("  OCTOCAT  ");
// "octocat"
```

compose() applies functions from right to left.

The inner function runs first.

The outer function receives its result.

### 9.23 Pipe-Style Composition

A pipe-style function applies transformations from left
to right.

```typescript
function pipe<A, B, C>(
  value: A,
  first: (value: A) => B,
  second: (value: B) => C
): C {
  return second(first(value));
}
```

Usage:

```typescript
const normalized = pipe(
  "  OCTOCAT  ",
  trim,
  lowercase
);
```

Result:

```text
octocat
```

Function composition can improve readability when several
independent transformations form a pipeline.

Do not introduce generic composition utilities when direct
function calls would be clearer.

### 9.24 Currying and Partial Application

Currying transforms a function that receives multiple
arguments into a sequence of functions that each receive
one argument.

```typescript
const multiply =
  (a: number) =>
  (b: number): number =>
    a * b;
```

Usage:

```typescript
const double = multiply(2);

double(5);
// 10
```

Partial application fixes some arguments of an existing
function to produce a more specialized function.

```typescript
function isPopular(
  minimumStars: number,
  repository: Repository
): boolean {
  return repository.stars >= minimumStars;
}

const isHighlyPopular = (
  repository: Repository
) => isPopular(1000, repository);
```

Usage:

```typescript
const popularRepositories =
  repositories.filter(isHighlyPopular);
```

These patterns can produce reusable predicates and
transformations.

They are useful when they make domain intent clearer.

### 9.25 Pure Functions and Result Types

A function can return an explicit success or failure
representation instead of throwing.

```typescript
type Result<T, E> =
  | {
      ok: true;
      value: T;
    }
  | {
      ok: false;
      error: E;
    };
```

Example:

```typescript
function parsePage(
  value: string
): Result<number, string> {
  if (!/^[1-9]\d*$/.test(value)) {
    return {
      ok: false,
      error: "Page must be a positive integer",
    };
  }

  const page = Number(value);

  if (!Number.isSafeInteger(page)) {
    return {
      ok: false,
      error: "Page exceeds the supported range",
    };
  }

  return {
    ok: true,
    value: page,
  };
}
```

Usage:

```typescript
const result = parsePage("3");

if (result.ok) {
  console.log(result.value);
} else {
  console.error(result.error);
}
```

The parser is pure.

The logging operations are outside the parser.

The discriminated union makes success and failure explicit
in the function's return type.

### 9.26 Pure State Machines

State transitions can be represented as pure functions.

```typescript
type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; message: string };

type RequestEvent =
  | { type: "START" }
  | { type: "SUCCESS"; data: string[] }
  | { type: "FAILURE"; message: string }
  | { type: "RESET" };
```

Transition function:

```typescript
function transition(
  state: RequestState,
  event: RequestEvent
): RequestState {
  if (event.type === "RESET") {
    return { status: "idle" };
  }

  switch (state.status) {
    case "idle":
    case "success":
    case "error": {
      if (event.type === "START") {
        return { status: "loading" };
      }

      return state;
    }

    case "loading": {
      if (event.type === "SUCCESS") {
        return {
          status: "success",
          data: event.data,
        };
      }

      if (event.type === "FAILURE") {
        return {
          status: "error",
          message: event.message,
        };
      }

      return state;
    }
  }
}
```

The function describes valid state transitions.

It does not execute the request.

This approach makes state behavior independently testable.

A production request state machine may also need request
identifiers, cancellation, retry states, and stale response
handling.

TanStack Query already manages many server-state concerns,
so this example is educational rather than a recommendation
to replace it.

### 9.27 Pure Functions in Next.js Server Modules

Purity is independent of whether a function executes on
the server or client.

A server-side function can be pure:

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

A server-side function can also be impure:

```typescript
async function getRepositories() {
  return fetch(
    "https://api.github.com/users/octocat/repos"
  );
}
```

The server-only import guard controls module boundaries.

It does not determine whether a function is pure.

Similarly:

- A Client Component can perform pure rendering.
- A Server Component can retrieve external data.
- A shared utility can contain pure calculations.
- A Route Handler can orchestrate pure and impure operations.

Do not confuse execution environment with function purity.

---

## 10. Execution Flow

### 10.1 Pure Function

```mermaid
flowchart LR
    A[Explicit inputs] --> B[Pure function]
    B --> C[Calculated result]
```

The function does not modify the external environment.

### 10.2 Impure Function with Hidden Dependencies

```mermaid
flowchart TD
    A[Explicit inputs] --> C[Impure function]
    B[Changing external state] --> C
    C --> D[Returned result]
    C --> E[External side effect]
```

The result cannot necessarily be understood from the explicit
inputs alone.

### 10.3 Functional Core, Imperative Shell

```mermaid
flowchart TD
    A[User request] --> B[Imperative shell]
    B --> C[Fetch external data]
    C --> D[Validate response]
    D --> E[Pure domain transformation]
    E --> F[Pure business calculation]
    F --> G[Imperative shell]
    G --> H[Return response or update UI]
```

The external interactions surround a core of predictable
business logic.

### 10.4 React State Transition

```mermaid
flowchart TD
    A[User interaction] --> B[Event handler]
    B --> C[Dispatch action]
    C --> D[Pure reducer]
    E[Previous state] --> D
    D --> F[Next state]
    F --> G[Pure rendering calculation]
    G --> H[React commit]
    H --> I[External synchronization if required]
```

### 10.5 API Adapter Pipeline

```mermaid
flowchart LR
    A[External API] --> B[Fetch]
    B --> C[Runtime validation]
    C --> D[Pure adapter]
    D --> E[Domain model]
    E --> F[Pure calculation]
    F --> G[Application response]
```

### 10.6 TanStack Query Data Flow

```mermaid
flowchart TD
    A[Query key] --> B[Query function]
    B --> C[External request]
    C --> D[Validated domain data]
    D --> E[Query cache]
    E --> F[Pure select function]
    F --> G[Selected observer data]
    G --> H[React rendering]
```

### 10.7 Function Composition

```mermaid
flowchart LR
    A[Raw input] --> B[Trim]
    B --> C[Lowercase]
    C --> D[Normalized result]
```

---

## 11. When Not to Use Pure Functions

Not every operation should be forced into a pure-function
implementation.

### 11.1 Network Communication

```typescript
async function fetchStories() {
  const response = await fetch("/api/stories");

  if (!response.ok) {
    throw new Error("Failed to fetch stories");
  }

  return response.json();
}
```

The function communicates with an external system.

Its response can change even when its arguments remain
unchanged.

This is an appropriate impure operation.

### 11.2 Browser Storage

```typescript
function persistBookmarks(
  bookmarks: readonly Bookmark[]
): void {
  localStorage.setItem(
    "bookmarks",
    JSON.stringify(bookmarks)
  );
}
```

Persistence necessarily modifies external state.

### 11.3 Navigation

```typescript
router.push("/bookmarks");
```

Navigation changes application and browser state.

### 11.4 Resource Management

Examples include:

- Creating an AbortController.
- Cancelling a request.
- Registering event listeners.
- Opening a WebSocket.
- Closing a database connection.
- Creating or destroying a map instance.
- Starting or clearing a timer.

These operations require interaction with external resources.

### 11.5 Stateful Utilities

A debounce utility intentionally maintains internal state.

```typescript
function debounce<T extends unknown[]>(
  callback: (...args: T) => void,
  delay: number
) {
  let timer: ReturnType<typeof setTimeout>
    | undefined;

  return (...args: T) => {
    clearTimeout(timer);

    timer = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}
```

The returned function:

- Retains timer state.
- Cancels existing timers.
- Schedules future execution.
- Invokes a supplied callback.

It is intentionally impure.

Its usefulness depends on managing side effects correctly.

### 11.6 Event Handlers

```tsx
function handleBookmarkClick() {
  dispatch({
    type: "bookmark/added",
    payload: bookmark,
  });
}
```

Event handlers are appropriate locations for operations
triggered by user interactions.

The reducer processing the action should remain pure.

### 11.7 Avoiding Excessive Fragmentation

Not every expression requires its own utility function.

```typescript
function addOne(value: number): number {
  return value + 1;
}
```

Extracting such a function is useful only when it provides
meaningful reuse, abstraction, or domain intent.

Excessive extraction can make code harder to navigate.

Purity should improve maintainability rather than introduce
unnecessary indirection.

---

## 12. Architectural Alternatives

| Approach | Appropriate Use |
|---|---|
| Pure function | Deterministic calculation or transformation |
| Pure reducer | Explicit state transitions |
| Pure selector | Derived state |
| Functional core, imperative shell | Separating business logic from infrastructure |
| Dependency injection | Controlling external dependencies |
| Stateful closure | Encapsulating evolving private state |
| Class with private state | Resource lifecycle or stateful domain behavior |
| Adapter | Translating between data representations |
| Service function | Coordinating external operations |
| Result type | Representing expected success and failure |
| State machine | Managing explicit transition rules |

### 12.1 Pure Functions vs Stateful Classes

Stateful class:

```typescript
class ShoppingCart {
  private items: CartItem[] = [];

  addItem(item: CartItem): void {
    this.items.push(item);
  }
}
```

Pure transformation:

```typescript
function addCartItem(
  items: readonly CartItem[],
  item: CartItem
): CartItem[] {
  return [...items, item];
}
```

The class owns and modifies internal state.

The pure function calculates a new collection.

Neither approach is universally superior.

The choice depends on:

- State ownership.
- Lifecycle requirements.
- Domain modeling.
- Integration requirements.
- Testing needs.
- Team conventions.

### 12.2 Pure Functions vs Services

A service often coordinates external operations.

```typescript
async function saveBookmark(
  bookmark: Bookmark
) {
  const response = await fetch(
    "/api/bookmarks",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bookmark),
    }
  );

  if (!response.ok) {
    throw new Error("Unable to save bookmark");
  }

  return response.json();
}
```

A pure function can prepare the data that the service sends.

```typescript
function prepareBookmarkPayload(
  bookmark: Bookmark
) {
  return {
    key: bookmark.key,
    title: bookmark.title.trim(),
  };
}
```

The service and pure utility solve different responsibilities.

### 12.3 Pure Functions vs Dependency Injection

Pure functions work well when all required values can be
provided directly.

Dependency injection is useful when a function must interact
with an external dependency but that dependency needs to be
replaceable.

For example:

```typescript
interface RepositoryGateway {
  getRepositories(
    username: string
  ): Promise<Repository[]>;
}
```

A service can receive the gateway rather than directly
depending on a specific HTTP implementation.

The service remains impure if it performs external operations,
but its dependencies are easier to control.

### 12.4 Declarative vs Imperative Implementation

Declarative:

```typescript
const total = repositories
  .filter((repository) => repository.stars >= 100)
  .reduce(
    (sum, repository) =>
      sum + repository.stars,
    0
  );
```

Imperative:

```typescript
let total = 0;

for (const repository of repositories) {
  if (repository.stars >= 100) {
    total += repository.stars;
  }
}
```

Both implementations can exist inside a pure function.

Declarative programming and functional purity are not
identical concepts.

Choose the implementation that provides suitable readability,
correctness, and performance.

---

## 13. Trade-offs and Limitations

### Advantages

- Predictable behavior.
- Explicit dependencies.
- Easier unit testing.
- Reduced mocking requirements.
- Improved reusability.
- Better separation of concerns.
- Easier function composition.
- Reduced accidental state mutation.
- More predictable React rendering.
- Better support for memoization.
- Easier reasoning during debugging and code reviews.

### Limitations

- Real applications still require impure operations.
- Passing many dependencies can make signatures verbose.
- Immutable transformations may introduce allocations.
- Excessive function composition can reduce readability.
- Pure functions can still contain incorrect business logic.
- Pure functions can still be computationally expensive.
- Purity does not automatically guarantee valid inputs.
- Purity does not automatically guarantee thread safety when
  externally shared mutable inputs are involved.
- Strict purity is difficult to enforce through JavaScript's
  type system alone.

### Security Considerations

Pure validation functions can help centralize application
rules.

However, purity does not provide:

- Authentication.
- Authorization.
- Protection against malicious input.
- Secure credential storage.
- Rate limiting.
- Trusted server-side enforcement.

Validation performed in the browser must not replace
validation at a trusted server boundary.

### Accessibility Considerations

Pure functions can help derive:

- Accessible labels.
- Validation messages.
- Selected states.
- Disabled states.
- Status descriptions.

For example:

```typescript
function getBookmarkButtonLabel(
  isBookmarked: boolean
): string {
  return isBookmarked
    ? "Remove bookmark"
    : "Add bookmark";
}
```

The function is predictable and independently testable.

However, accessibility also requires appropriate semantic
elements, keyboard interaction, focus management, and
communication of dynamic state changes.

---

## 14. Performance Considerations

### 14.1 Purity Does Not Guarantee Efficiency

```typescript
function findDuplicateValues(
  values: readonly number[]
): number[] {
  return values.filter(
    (value, index) =>
      values.indexOf(value) !== index
  );
}
```

This function does not mutate its input.

However, repeated indexOf() operations can produce quadratic
worst-case work.

A pure function can still use an inefficient algorithm.

### 14.2 Efficient Local Mutation

```typescript
function findDuplicateValues(
  values: readonly number[]
): number[] {
  const seen = new Set<number>();
  const duplicates = new Set<number>();

  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    } else {
      seen.add(value);
    }
  }

  return [...duplicates];
}
```

This implementation uses local mutation.

It typically performs linear expected work for ordinary
Set implementations.

Its output contract is slightly different from the previous
implementation: each duplicated value appears only once.

Always compare algorithms with equivalent required behavior.

### 14.3 Combining Transformations

Multiple transformations:

```typescript
function calculatePopularStars(
  repositories: readonly Repository[]
): number {
  return repositories
    .filter(
      (repository) => repository.stars >= 100
    )
    .reduce(
      (total, repository) =>
        total + repository.stars,
      0
    );
}
```

Single-pass transformation:

```typescript
function calculatePopularStars(
  repositories: readonly Repository[]
): number {
  let total = 0;

  for (const repository of repositories) {
    if (repository.stars >= 100) {
      total += repository.stars;
    }
  }

  return total;
}
```

Both functions are pure.

The single-pass implementation avoids creating an intermediate
filtered array.

Both have linear time complexity for ordinary dense arrays,
assuming constant-time predicate and arithmetic operations.

Choose according to workload and readability.

### 14.4 Memoization

Memoization stores a previously calculated result so it can
be reused for equivalent inputs.

Pure functions are good candidates because their results
are determined by their inputs.

Example:

```tsx
const insights = useMemo(
  () => calculateDeveloperInsights(
    repositories
  ),
  [repositories]
);
```

Memoization introduces its own costs:

- Dependency comparison.
- Cache storage.
- Cache invalidation.
- Retained references.
- Additional implementation complexity.

Memoizing a trivial calculation can be unnecessary.

### 14.5 Memoization and Reference Identity

A pure function can return a new object on every invocation.

```typescript
function createSummary(
  count: number
) {
  return { count };
}
```

```typescript
createSummary(5) === createSummary(5);
// false
```

Purity does not imply stable object identity.

Memoization can preserve a previously returned reference
when inputs remain unchanged.

This distinction matters for:

- React.memo().
- useMemo().
- Memoized selectors.
- Derived object props.
- State management subscriptions.

### 14.6 Large Dataset Processing

In a large sports analytics application, pure functions can
prepare:

- Player rankings.
- Team comparisons.
- Derived statistics.
- Chart datasets.
- Filtered result collections.

However, performing expensive calculations over hundreds of
thousands of records on the browser's main thread can block
user interactions.

Potential strategies include:

- Database aggregation.
- Server-side processing.
- Pagination.
- Web Workers.
- Precomputed metrics.
- Appropriate memoization.
- Incremental calculations.

Purity makes calculations easier to isolate and potentially
move between execution environments.

It does not automatically make them fast.

### 14.7 Performance Measurement

```typescript
const start = performance.now();

const result = calculateDeveloperInsights(
  repositories
);

const duration =
  performance.now() - start;

console.log({
  duration,
  result,
});
```

The timing and logging operations are impure.

The measured function can remain pure.

Use representative datasets and profiling tools before
making performance claims.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Empty Collections

```typescript
function calculateAverage(
  values: readonly number[]
): number | null {
  if (values.length === 0) {
    return null;
  }

  const total = values.reduce(
    (sum, value) => sum + value,
    0
  );

  return total / values.length;
}
```

Returning null explicitly represents the absence of an
average.

Returning zero could incorrectly suggest that an actual
average was calculated.

The appropriate behavior depends on the domain contract.

### 15.2 Division by Zero

```typescript
function calculatePercentage(
  value: number,
  total: number
): number | null {
  if (total === 0) {
    return null;
  }

  return (value / total) * 100;
}
```

Pure functions must still handle invalid or undefined
mathematical operations appropriately.

### 15.3 NaN and Infinity

```typescript
function calculateTotal(
  values: readonly number[]
): number {
  return values.reduce(
    (total, value) => total + value,
    0
  );
}
```

If values contains NaN, the result may be NaN.

Purity does not imply that input data is valid.

Runtime validation may be necessary.

### 15.4 Floating-Point Precision

```typescript
0.1 + 0.2;
// 0.30000000000000004
```

The calculation is deterministic but subject to binary
floating-point representation.

For financial calculations, integer minor units or an
appropriate decimal arithmetic library may be required.

### 15.5 Locale-Dependent Formatting

```typescript
function formatNumber(
  value: number
): string {
  return value.toLocaleString();
}
```

The result can depend on the runtime's default locale.

A more explicit implementation:

```typescript
function formatNumber(
  value: number,
  locale: string
): string {
  return new Intl.NumberFormat(locale)
    .format(value);
}
```

Explicit configuration reduces hidden environmental
dependencies.

Exact formatting can still vary across runtime versions
and internationalization data.

### 15.6 Time Zone Dependencies

```typescript
function formatDate(
  timestamp: number,
  locale: string,
  timeZone: string
): string {
  return new Intl.DateTimeFormat(
    locale,
    {
      timeZone,
      dateStyle: "medium",
    }
  ).format(new Date(timestamp));
}
```

The timestamp, locale, and time zone are explicit.

The function does not depend on the current time or default
local time zone.

### 15.7 Mutable Input Aliases

```typescript
const repository = {
  id: 1,
  stars: 100,
};

const result = calculateTotalStars([
  repository,
]);

repository.stars = 200;
```

The earlier result remains 100.

A subsequent call using the modified object produces 200.

This does not violate purity because the input data has
changed, even though the object reference is the same.

### 15.8 Hidden Side Effects in Getters

```typescript
const repository = {
  get stars() {
    console.log("Reading stars");

    return 100;
  },
};
```

A function that reads repository.stars can indirectly
produce a side effect.

The apparent purity of property access depends on the
behavior of the supplied object.

Proxies and custom coercion methods can introduce similar
considerations.

### 15.9 Impure Callbacks

```typescript
function transform<T, R>(
  values: readonly T[],
  mapper: (value: T) => R
): R[] {
  return values.map(mapper);
}
```

The function's observable behavior depends on mapper.

An impure callback can make the overall operation impure.

### 15.10 Module-Level Constants

```typescript
const PAGE_SIZE = 10;

function calculateOffset(
  page: number
): number {
  return (page - 1) * PAGE_SIZE;
}
```

A stable primitive constant does not introduce changing
external state.

However:

```typescript
const configuration = {
  pageSize: 10,
};

function calculateOffset(
  page: number
): number {
  return (page - 1) * configuration.pageSize;
}
```

configuration.pageSize remains mutable.

The const declaration does not guarantee that the captured
configuration is stable.

### 15.11 Deterministic Errors

```typescript
function divide(
  numerator: number,
  denominator: number
): number {
  if (denominator === 0) {
    throw new RangeError(
      "Denominator cannot be zero"
    );
  }

  return numerator / denominator;
}
```

The function deterministically rejects an invalid operation.

It does not need to modify external state.

For expected domain failures, returning a Result type may
make error handling more explicit.

### 15.12 Async Boundaries

```typescript
async function getRepositoryStars(
  username: string
): Promise<number> {
  const repositories =
    await fetchDeveloperRepositories(username);

  return calculateTotalStars(
    repositories
  );
}
```

The overall function is impure because it retrieves external
data.

The calculation inside it remains pure.

An impure orchestration function can contain multiple pure
operations.

### 15.13 Returning Shared Objects

```typescript
function findRepository(
  repositories: readonly Repository[],
  id: number
): Repository | undefined {
  return repositories.find(
    (repository) => repository.id === id
  );
}
```

The function does not mutate its input.

However, the returned repository is an existing object
reference.

If the caller mutates it, the original collection can be
affected.

Purity does not automatically transfer independent ownership
of returned data.

### 15.14 Infinite Recursion and Nontermination

```typescript
function recurse(): never {
  return recurse();
}
```

A function can avoid external state mutation and still fail
to produce a useful result.

Purity is not a substitute for algorithmic correctness,
termination, or resource management.

---

## 16. Debugging and Troubleshooting

### 16.1 Identifying Hidden Dependencies

When a function produces unexpected results, inspect whether
it reads:

- Global variables.
- Mutable module-level objects.
- Current time.
- Random values.
- Browser storage.
- Environment configuration.
- Mutable closure variables.
- External services.
- DOM state.
- Query cache state.

Ask:

Can the function's result be understood from its supplied
inputs and stable configuration?

### 16.2 Inspecting Input Mutation

```typescript
const original = structuredClone(
  repositories
);

const result =
  calculateDeveloperInsights(repositories);

console.log({
  original,
  repositories,
  result,
});
```

Compare the input before and after execution.

For automated tests, use structural equality assertions.

### 16.3 Reproducing a Calculation Independently

Suppose a Developer insights component displays an incorrect
total.

Instead of debugging the entire React component:

1. Capture the validated repository data.
2. Identify the calculation function.
3. Execute the function with the captured data.
4. Compare the actual result with the expected result.
5. Determine whether the problem is in the input or the
   calculation.

This reduces the number of interacting systems involved
in the investigation.

### 16.4 Debugging with IDE Breakpoints

Useful breakpoint locations include:

- Function entry.
- Input normalization.
- Filtering predicates.
- Aggregation loops.
- Conditional branches.
- State transition cases.
- Function return.

Inspect:

- Parameter values.
- Local variables.
- Intermediate collections.
- Calculated results.
- Object identities.
- Closure variables.

Pure functions are particularly convenient to debug because
they can often be executed repeatedly with the same captured
input.

### 16.5 Distinguishing Data Errors from Calculation Errors

Consider a total stars value that is unexpectedly low.

Possible causes include:

- The API returned incomplete repository data.
- Pagination retrieved only one page.
- The adapter mapped the wrong property.
- The calculation filtered out valid records.
- The calculation used an incorrect initial value.
- The UI displayed an outdated memoized result.

Separating retrieval, normalization, calculation, and rendering
helps identify the responsible layer.

### 16.6 Debugging React Strict Mode

If repeated rendering produces unexpected changes, inspect:

- State mutation.
- Props mutation.
- Global variable updates.
- Impure useMemo() calculations.
- Impure reducers.
- Side effects during rendering.

Do not disable Strict Mode merely to conceal an impurity
problem.

Identify why repeated evaluation changes observable behavior.

### 16.7 Troubleshooting Reference

| Symptom | Possible Cause |
|---|---|
| Same arguments produce different results | Hidden changing dependency |
| Original collection changes | Input mutation |
| Test passes only when executed alone | Shared external state |
| Calculation requires extensive mocking | Infrastructure mixed with business logic |
| Duplicate records appear in development | Impure updater or rendering logic |
| Memoized result becomes outdated | Mutated dependency or missing dependency |
| Unexpected logs during rendering | Side effects in render calculations |
| Different date formatting across environments | Implicit locale or time zone |
| Result changes between executions | Current time, randomness, or external data |
| Reducer writes to storage repeatedly | Persistence placed inside reducer |

---

## 17. Automated Testing

Pure functions are particularly suitable for unit testing
because they can often be tested without mocking external
systems.

### 17.1 Example Utility

```typescript
export interface Repository {
  id: number;
  name: string;
  stars: number;
  forks: number;
  language: string | null;
}

export function calculateDeveloperInsights(
  repositories: readonly Repository[]
) {
  let totalStars = 0;
  let totalForks = 0;

  const languageCounts =
    new Map<string, number>();

  for (const repository of repositories) {
    totalStars += repository.stars;
    totalForks += repository.forks;

    if (repository.language) {
      languageCounts.set(
        repository.language,
        (
          languageCounts.get(
            repository.language
          ) ?? 0
        ) + 1
      );
    }
  }

  return {
    repositoryCount: repositories.length,
    totalStars,
    totalForks,
    languages: [...languageCounts.entries()].map(
      ([language, count]) => ({
        language,
        count,
      })
    ),
  };
}
```

### 17.2 Unit Tests

```typescript
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  calculateDeveloperInsights,
  type Repository,
} from "./calculate-developer-insights";

describe("calculateDeveloperInsights", () => {
  function createRepositories(): Repository[] {
    return [
      {
        id: 1,
        name: "SignalBoard",
        stars: 100,
        forks: 20,
        language: "TypeScript",
      },
      {
        id: 2,
        name: "SportMetrics",
        stars: 200,
        forks: 30,
        language: "TypeScript",
      },
      {
        id: 3,
        name: "Utilities",
        stars: 50,
        forks: 10,
        language: "JavaScript",
      },
    ];
  }

  it("calculates the repository count", () => {
    const result = calculateDeveloperInsights(
      createRepositories()
    );

    expect(result.repositoryCount).toBe(3);
  });

  it("calculates total stars", () => {
    const result = calculateDeveloperInsights(
      createRepositories()
    );

    expect(result.totalStars).toBe(350);
  });

  it("calculates total forks", () => {
    const result = calculateDeveloperInsights(
      createRepositories()
    );

    expect(result.totalForks).toBe(60);
  });

  it("aggregates repositories by language", () => {
    const result = calculateDeveloperInsights(
      createRepositories()
    );

    expect(result.languages).toEqual([
      {
        language: "TypeScript",
        count: 2,
      },
      {
        language: "JavaScript",
        count: 1,
      },
    ]);
  });

  it("handles an empty collection", () => {
    const result =
      calculateDeveloperInsights([]);

    expect(result).toEqual({
      repositoryCount: 0,
      totalStars: 0,
      totalForks: 0,
      languages: [],
    });
  });

  it("excludes null languages", () => {
    const repositories: Repository[] = [
      {
        id: 1,
        name: "Unknown language",
        stars: 10,
        forks: 2,
        language: null,
      },
    ];

    const result =
      calculateDeveloperInsights(repositories);

    expect(result.languages).toEqual([]);
    expect(result.totalStars).toBe(10);
    expect(result.repositoryCount).toBe(1);
  });

  it("does not mutate the supplied collection", () => {
    const repositories = createRepositories();

    const original =
      structuredClone(repositories);

    calculateDeveloperInsights(repositories);

    expect(repositories).toEqual(original);
  });

  it("produces equivalent results for repeated inputs", () => {
    const repositories = createRepositories();

    const first =
      calculateDeveloperInsights(repositories);

    const second =
      calculateDeveloperInsights(repositories);

    expect(first).toEqual(second);
  });

  it("produces equivalent results for equivalent input data", () => {
    const first = createRepositories();
    const second = createRepositories();

    expect(
      calculateDeveloperInsights(first)
    ).toEqual(
      calculateDeveloperInsights(second)
    );
  });

  it("does not share mutable output collections between calls", () => {
    const repositories = createRepositories();

    const first =
      calculateDeveloperInsights(repositories);

    const second =
      calculateDeveloperInsights(repositories);

    expect(first.languages).not.toBe(
      second.languages
    );
  });
});
```

These tests verify:

- Calculation correctness.
- Empty collection behavior.
- Null handling.
- Input preservation.
- Repeatability.
- Independent output collections.

They do not require:

- Network mocks.
- Database connections.
- React rendering.
- Browser storage.
- Fake timers.

### 17.3 Testing Frozen Inputs

```typescript
it("calculates insights from frozen input", () => {
  const repository = Object.freeze({
    id: 1,
    name: "SignalBoard",
    stars: 100,
    forks: 20,
    language: "TypeScript",
  });

  const repositories = Object.freeze([
    repository,
  ]);

  const result =
    calculateDeveloperInsights(repositories);

  expect(result.totalStars).toBe(100);
  expect(result.totalForks).toBe(20);
});
```

Freezing the supplied data can reveal accidental mutation
during execution.

### 17.4 Parameterized Testing

Consider:

```typescript
function normalizeUsername(
  username: string
): string {
  return username.trim().toLowerCase();
}
```

Tests:

```typescript
describe("normalizeUsername", () => {
  it.each([
    ["OCTOCAT", "octocat"],
    ["  octocat  ", "octocat"],
    ["OctoCat", "octocat"],
    ["", ""],
    ["   ", ""],
  ])(
    "normalizes %j to %j",
    (input, expected) => {
      expect(
        normalizeUsername(input)
      ).toBe(expected);
    }
  );
});
```

Parameterized testing is effective for deterministic
input-output transformations.

### 17.5 Testing Explicit Time Dependencies

```typescript
function isExpired(
  expiresAt: number,
  currentTime: number
): boolean {
  return currentTime >= expiresAt;
}
```

Tests:

```typescript
describe("isExpired", () => {
  it.each([
    [1000, 999, false],
    [1000, 1000, true],
    [1000, 1001, true],
  ])(
    "evaluates expiration %i at time %i",
    (expiresAt, currentTime, expected) => {
      expect(
        isExpired(
          expiresAt,
          currentTime
        )
      ).toBe(expected);
    }
  );
});
```

These tests cover:

- Immediately before expiration.
- Exactly at expiration.
- Immediately after expiration.

No fake timers or Date.now() mocks are necessary.

### 17.6 Testing Pure Reducers

```typescript
it("adds a bookmark without modifying previous state", () => {
  const state: BookmarkState = {
    bookmarks: [],
  };

  const bookmark: Bookmark = {
    key: "technology:1",
    title: "React",
  };

  const action: BookmarkAction = {
    type: "bookmark/added",
    payload: bookmark,
  };

  const nextState =
    bookmarkReducer(state, action);

  expect(state.bookmarks).toEqual([]);

  expect(nextState.bookmarks).toEqual([
    bookmark,
  ]);

  expect(nextState).not.toBe(state);
});
```

Duplicate handling:

```typescript
it("preserves state when adding an existing bookmark", () => {
  const bookmark: Bookmark = {
    key: "technology:1",
    title: "React",
  };

  const state: BookmarkState = {
    bookmarks: [bookmark],
  };

  const nextState = bookmarkReducer(
    state,
    {
      type: "bookmark/added",
      payload: bookmark,
    }
  );

  expect(nextState).toBe(state);
});
```

Repeatability:

```typescript
it("produces equivalent state for the same action and state", () => {
  const state: BookmarkState = {
    bookmarks: [],
  };

  const action: BookmarkAction = {
    type: "bookmark/added",
    payload: {
      key: "technology:1",
      title: "React",
    },
  };

  expect(
    bookmarkReducer(state, action)
  ).toEqual(
    bookmarkReducer(state, action)
  );
});
```

### 17.7 Testing Idempotency

```typescript
it("normalization is idempotent", () => {
  const input = "  OCTOCAT  ";

  const normalized =
    normalizeUsername(input);

  expect(
    normalizeUsername(normalized)
  ).toBe(normalized);
});
```

Idempotency should only be tested when it is an intended
property of the operation.

Not every pure function is idempotent.

### 17.8 Testing Pure Error Classification

```typescript
describe("classifyUpstreamStatus", () => {
  it.each([
    [
      429,
      {
        code: "RATE_LIMITED",
        status: 429,
        retryable: true,
      },
    ],
    [
      503,
      {
        code: "UPSTREAM_UNAVAILABLE",
        status: 503,
        retryable: true,
      },
    ],
    [
      404,
      {
        code: "UPSTREAM_FAILURE",
        status: 502,
        retryable: false,
      },
    ],
  ])(
    "classifies upstream status %i",
    (status, expected) => {
      expect(
        classifyUpstreamStatus(status)
      ).toEqual(expected);
    }
  );
});
```

The classification policy can be tested without constructing
a Request or Response object.

### 17.9 Testing Functional Core and Imperative Shell

Pure calculation:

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

Orchestration service:

```typescript
async function loadTotalStars(
  username: string,
  getRepositories: (
    username: string
  ) => Promise<Repository[]>
): Promise<number> {
  const repositories =
    await getRepositories(username);

  return calculateTotalStars(
    repositories
  );
}
```

Test the calculation directly.

Test the orchestration with an injected dependency:

```typescript
import { vi } from "vitest";

it("loads repositories and calculates their total stars", async () => {
  const repositories: Repository[] = [
    {
      id: 1,
      name: "SignalBoard",
      stars: 100,
      forks: 20,
      language: "TypeScript",
    },
  ];

  const getRepositories = vi.fn(
    async (_username: string) =>
      repositories
  );

  const result = await loadTotalStars(
    "octocat",
    getRepositories
  );

  expect(getRepositories)
    .toHaveBeenCalledWith("octocat");

  expect(result).toBe(100);
});
```

The test does not need to mock global fetch().

A separate integration test should verify the real HTTP
gateway behavior.

### 17.10 Property-Based Testing

Property-based testing verifies general characteristics
across many generated inputs.

For example, the following properties may apply to a pure
deduplication function:

- The result contains no duplicate identities.
- Every output item originates from the input.
- Applying deduplication twice produces an equivalent result.
- The original input remains unchanged.

A library such as fast-check can generate many input cases.

Illustrative example:

```typescript
import fc from "fast-check";

function uniqueNumbers(
  values: readonly number[]
): number[] {
  return [...new Set(values)];
}

it("deduplication is idempotent", () => {
  fc.assert(
    fc.property(
      fc.array(fc.integer()),
      (values) => {
        const result =
          uniqueNumbers(values);

        expect(
          uniqueNumbers(result)
        ).toEqual(result);
      }
    )
  );
});
```

This example requires the optional fast-check dependency.

Property-based testing complements example-based tests.

It does not replace carefully selected domain-specific
boundary cases.

### 17.11 What Tests Can and Cannot Prove

Repeated execution tests provide evidence of determinism.

Input comparison tests provide evidence of input preservation.

Frozen inputs can reveal certain mutation attempts.

However, a finite set of tests cannot prove that an arbitrary
JavaScript function is pure for every possible input and
execution environment.

Code review, explicit dependency design, static analysis,
and architectural boundaries remain important.

### 17.12 Testing Strategy

| Requirement | Testing Approach |
|---|---|
| Correct calculation | Input-output assertions |
| Deterministic behavior | Repeated equivalent inputs |
| Input preservation | Before-and-after comparison |
| Mutation protection | Frozen input |
| Boundary conditions | Boundary value analysis |
| Multiple input classes | Parameterized tests |
| Idempotency | Repeated transformation |
| Structural sharing | Reference identity assertions |
| General invariants | Property-based testing |
| External orchestration | Dependency injection and mocks |
| Real infrastructure behavior | Integration testing |

---

## 18. Professional Use Cases

### 18.1 Enterprise Dashboards

Pure functions can calculate:

- Revenue totals.
- User counts.
- Percentage changes.
- Status distributions.
- Chart datasets.
- Ranking information.

The calculations can be shared across different UI components
without depending on rendering infrastructure.

### 18.2 E-commerce Applications

Pure business logic can handle:

- Discount calculations.
- Cart totals.
- Quantity validation.
- Shipping eligibility.
- Product filtering.
- Tax calculations with explicit rates and jurisdiction rules.

Payment execution, inventory reservation, and order persistence
remain external operations.

### 18.3 Search Applications

Pure functions can handle:

- Query normalization.
- Search parameter construction.
- Result deduplication.
- Category filtering.
- Ranking calculations.
- Pagination metadata.

The actual search request remains impure.

### 18.4 Sports Analytics Platforms

Pure functions can calculate:

- Points per game.
- Shooting percentages.
- Player efficiency metrics.
- Team rankings.
- Rolling averages.
- Derived comparison statistics.

For example:

```typescript
function calculateFieldGoalPercentage(
  made: number,
  attempted: number
): number | null {
  if (
    !Number.isSafeInteger(made) ||
    !Number.isSafeInteger(attempted) ||
    made < 0 ||
    attempted < 0 ||
    made > attempted
  ) {
    throw new RangeError(
      "Invalid field goal statistics"
    );
  }

  if (attempted === 0) {
    return null;
  }

  return (made / attempted) * 100;
}
```

The function can be tested independently from:

- PostgreSQL.
- Next.js.
- React.
- Charting libraries.
- Network requests.

The same calculation can be used wherever its domain
contract is appropriate.

For large datasets, the equivalent calculation may be better
performed through database queries or server-side processing.

### 18.5 Form Validation

Pure functions can determine whether form data satisfies
business rules.

```typescript
function validatePasswordLength(
  password: string,
  minimumLength: number
): boolean {
  return password.length >= minimumLength;
}
```

The UI decides how to communicate the validation result.

The server independently enforces the relevant rules.

### 18.6 Shared State Management

Pure reducers and selectors support:

- Predictable state transitions.
- Reusable derived data.
- Duplicate prevention.
- Undo and redo.
- State history.
- Independent unit testing.

### 18.7 API Integration

Pure adapters isolate provider-specific data structures
from application models.

If an external API changes its response field names, the
adapter may be updated without requiring changes throughout
the presentation layer.

### 18.8 Error Handling and Retry Policies

Pure decision functions can determine:

- Whether an error is retryable.
- Which error code to expose.
- Which status category applies.
- Which delay policy to use.

Logging, scheduling, and network execution remain separate.

### 18.9 Professional Code Review

When reviewing a function, consider:

- Are its dependencies explicit?
- Does it modify its arguments?
- Does it combine calculation with external operations?
- Can the business logic be tested independently?
- Does repeated execution change external state?
- Would separating a pure transformation improve clarity?
- Is the existing abstraction already sufficiently simple?

Pure functions are not a requirement for every function.

They are a tool for controlling complexity.

---

## 19. Interview Preparation

### Question 1

What is a pure function?

<details>
<summary>View answer</summary>

A pure function produces an equivalent result for equivalent
inputs and does not produce externally observable side effects.

Its behavior does not depend on hidden changing external
state.

Pure functions improve predictability, testability, and
reusability.

</details>

### Question 2

What are the two fundamental characteristics of a pure function?

<details>
<summary>View answer</summary>

1. Deterministic behavior for equivalent inputs.
2. Absence of externally observable side effects.

Both conditions are important.

A deterministic function that logs to the console is still
impure.

</details>

### Question 3

What is a side effect?

<details>
<summary>View answer</summary>

A side effect is an externally observable operation beyond
producing a function's result.

Examples include modifying external variables, mutating
arguments, writing to storage, performing network requests,
updating the DOM, and logging.

</details>

### Question 4

Is every deterministic function pure?

<details>
<summary>View answer</summary>

No.

A function can always return the same result for the same
inputs while also performing a side effect.

For example, a function that logs a value before returning
its square is deterministic but impure.

</details>

### Question 5

Can a pure function use a for loop?

<details>
<summary>View answer</summary>

Yes.

Purity is determined by observable behavior, not by whether
the implementation uses declarative array methods or
imperative loops.

A function can use a loop and mutate locally owned temporary
variables while remaining pure.

</details>

### Question 6

Can a pure function mutate a local variable?

<details>
<summary>View answer</summary>

Yes, provided the mutation is confined to privately owned
temporary data and does not create an externally observable
side effect.

For example, incrementing a local accumulator during a
calculation does not violate practical function purity.

</details>

### Question 7

What is the difference between purity and immutability?

<details>
<summary>View answer</summary>

Immutability concerns preserving existing data when producing
updates.

Purity concerns deterministic function behavior and the
absence of external side effects.

A function can perform an immutable update while also
logging to the console, making the function impure.

</details>

### Question 8

What is referential transparency?

<details>
<summary>View answer</summary>

An expression is referentially transparent when it can be
replaced with its evaluated result without changing observable
program behavior.

Pure calculations support this property.

JavaScript object identity and mutable references introduce
additional considerations when applying the strict definition.

</details>

### Question 9

Can a closure be pure?

<details>
<summary>View answer</summary>

Yes.

A closure that captures stable configuration and performs
a deterministic calculation can be pure.

A closure that reads or modifies changing captured state
is generally impure.

</details>

### Question 10

Why are pure functions easier to test?

<details>
<summary>View answer</summary>

Their behavior can often be verified directly through
input-output assertions.

They generally do not require network mocks, browser
storage, database connections, or complex environment setup.

</details>

### Question 11

Why does React require pure rendering?

<details>
<summary>View answer</summary>

React needs the freedom to evaluate, restart, or discard
rendering calculations without producing unintended external
changes.

Components should calculate UI output from their props,
state, and context without mutating external data during
rendering.

</details>

### Question 12

Why should reducers be pure?

<details>
<summary>View answer</summary>

Reducers calculate the next state from the previous state
and an action.

Pure reducers make state transitions predictable, repeatable,
and independently testable.

They should not perform network requests, storage writes,
random ID generation, or other external operations.

</details>

### Question 13

Does useMemo() make a function pure?

<details>
<summary>View answer</summary>

No.

useMemo() attempts to reuse a previously calculated result
when dependencies remain unchanged.

The calculation supplied to useMemo() should already be
pure.

Memoization does not remove side effects.

</details>

### Question 14

What is the relationship between pure functions and memoization?

<details>
<summary>View answer</summary>

Pure functions are good candidates for memoization because
their results are determined by their inputs.

However, memoization introduces caching and comparison costs.

Purity does not imply that every function should be memoized.

</details>

### Question 15

What is the difference between a pure function and an idempotent function?

<details>
<summary>View answer</summary>

A pure function is deterministic and has no external side
effects.

An idempotent transformation produces no additional change
when applied to its own result.

For example, incrementing a number is pure but not idempotent.

Trimming a string is both pure and idempotent.

</details>

### Question 16

Is Date.now() pure?

<details>
<summary>View answer</summary>

No.

Its result depends on the current time, which is not supplied
as an explicit input.

A calculation that receives the current timestamp as an
argument can remain pure.

</details>

### Question 17

Does dependency injection make a function pure?

<details>
<summary>View answer</summary>

Not necessarily.

Dependency injection makes dependencies explicit and
replaceable.

If an injected dependency performs a network request or
reads changing external state, the overall function can
still be impure.

</details>

### Question 18

What is function composition?

<details>
<summary>View answer</summary>

Function composition combines functions so that the output
of one becomes the input of another.

Composing pure functions can produce a larger pure
transformation.

It supports reusable and independently testable logic.

</details>

### Question 19

What is Functional Core, Imperative Shell?

<details>
<summary>View answer</summary>

It is an architectural pattern that places deterministic
business logic inside a functional core and external
interactions inside an imperative shell.

The shell obtains data and executes effects.

The core validates, transforms, calculates, and makes
decisions.

</details>

### Question 20

Can a pure function throw an error?

<details>
<summary>View answer</summary>

Yes.

A function can deterministically throw an error for an
invalid input without modifying external state.

Such a function may be partial over its declared input
domain.

Returning an explicit Result type is another approach to
representing expected failures.

</details>

### Question 21

Are impure functions bad?

<details>
<summary>View answer</summary>

No.

Real applications require impure operations such as network
requests, persistence, navigation, and resource management.

The engineering objective is to isolate and control side
effects rather than eliminate them.

</details>

### Question 22

How would you refactor a function that fetches data and calculates statistics?

<details>
<summary>View answer</summary>

Separate the responsibilities.

Create an impure function that retrieves and validates the
external data.

Create a pure function that calculates statistics from the
validated data.

An orchestration function can combine the two operations.

The calculation can then be tested without mocking the
network.

</details>

---

## 20. Independent Practice Exercises

These exercises are optional reference material.

They are not prerequisites for continuing the handbook.

### Exercise 1 — Identify Pure and Impure Functions

Review the following functions:

```typescript
function a(value: number) {
  return value * 2;
}

function b(value: number) {
  console.log(value);

  return value * 2;
}

function c() {
  return Date.now();
}

function d(values: number[]) {
  return values.sort((a, b) => a - b);
}

function e(values: readonly number[]) {
  return [...values].sort((a, b) => a - b);
}
```

Requirements:

- Classify each function.
- Identify any hidden dependencies.
- Identify any side effects.
- Refactor impure calculations where appropriate.
- Explain which impure operations cannot simply be eliminated.

### Exercise 2 — Refactor Developer Insights

Implement a function that initially:

- Fetches repository data.
- Calculates total stars.
- Calculates total forks.
- Aggregates repository languages.
- Logs the result.

Refactor it into:

- A data retrieval function.
- A response adapter.
- A pure statistics function.
- An orchestration function.

Acceptance criteria:

- The statistics function does not perform network requests.
- The statistics function does not mutate its input.
- The statistics function can be tested without mocks.
- The orchestration function can be tested with an injected
  repository gateway.

### Exercise 3 — Explicit Time Dependencies

Implement:

```typescript
calculateRemainingTime(
  expiresAt,
  currentTime
);
```

Requirements:

- Return zero when the expiration time has passed.
- Do not call Date.now() inside the calculation.
- Handle exact expiration.
- Write parameterized tests.
- Keep the time retrieval operation outside the calculation.

### Exercise 4 — Pure Bookmark Reducer

Implement state transitions for:

- Adding a bookmark.
- Removing a bookmark.
- Toggling a bookmark.
- Clearing bookmarks.

Acceptance criteria:

- No mutation of existing state.
- No browser storage access.
- No network requests.
- No duplicate identities.
- No-op operations preserve state identity.
- Equivalent state and action produce equivalent results.

### Exercise 5 — Function Composition

Implement:

```typescript
trimQuery(value);

normalizeWhitespace(value);

lowercaseQuery(value);

normalizeQuery(value);
```

Requirements:

- Each individual transformation must be pure.
- normalizeQuery() must compose the transformations.
- Test empty input.
- Test repeated whitespace.
- Test mixed casing.
- Verify whether the final normalization is idempotent.

### Exercise 6 — Pure Retry Policy

Implement:

```typescript
calculateRetryDecision(
  failureCount,
  status,
  errorCode
);
```

Requirements:

- Return whether the request should be retried.
- Return the calculated retry delay.
- Do not start timers.
- Do not execute requests.
- Do not log errors.
- Handle cancellation and non-retryable failures.
- Write boundary and parameterized tests.

### Exercise 7 — Sports Analytics Calculation

Implement a pure function that receives:

```typescript
interface PlayerGame {
  points: number;
  rebounds: number;
  assists: number;
  fieldGoalsMade: number;
  fieldGoalsAttempted: number;
}
```

The function should calculate:

- Total points.
- Average points.
- Average rebounds.
- Average assists.
- Overall field goal percentage.

Acceptance criteria:

- No mutation of input game records.
- No database dependencies.
- Empty collections handled explicitly.
- Zero field goal attempts handled explicitly.
- Overall field goal percentage calculated from combined
  made and attempted totals, not an unweighted average of
  individual game percentages.
- Automated tests cover normal and boundary cases.

### Exercise 8 — Functional Core, Imperative Shell

Design a bookmark persistence workflow.

Identify which operations belong in:

- The functional core.
- The imperative shell.

Consider:

- Bookmark validation.
- Identity generation.
- Duplicate detection.
- State transitions.
- Storage reads.
- Storage writes.
- Error reporting.
- UI notifications.

Explain the responsibility of each function and write unit
tests for the pure core.

---

## 21. Key Takeaways

- Pure functions produce predictable results from equivalent
  inputs.
- Pure functions do not produce externally observable side
  effects.
- Determinism alone does not guarantee purity.
- Hidden changing dependencies reduce predictability.
- Immutability and purity are related but distinct concepts.
- Local mutation can be compatible with practical purity.
- Closures can be pure or impure.
- Pure functions can return new objects with different
  reference identities.
- Purity does not imply idempotency.
- Pure functions can still throw deterministic errors.
- Pure functions can still contain inefficient algorithms.
- React rendering logic should remain pure.
- Reducers and state updaters should remain pure.
- useMemo() does not create purity.
- TanStack Query selectors should avoid mutating cached data.
- Pure cache transformations can be separated from cache
  update operations.
- Dependency injection improves dependency control but does
  not automatically create purity.
- Function composition supports reusable transformations.
- Functional Core, Imperative Shell separates business
  logic from external interactions.
- Pure functions often require fewer mocks during unit testing.
- Side effects are necessary and should be managed deliberately.
- Architectural decisions should prioritize correctness,
  readability, maintainability, and appropriate performance.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Promises](promises.md)
- [Async/Await](async-await.md)
- [Map and Set](map-and-set.md)
- [Array Transformations](array-transformations.md)
- [Immutability](immutability.md)
- [Debouncing](debouncing.md)
- [Error Handling](error-handling.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Utility Types](../typescript/utility-types.md)
- [Type Assertions](../typescript/type-assertions.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)

### React

- [Controlled Components](../react/controlled-components.md)
- [Derived State](../react/derived-state.md)
- [Controlled Components](../react/controlled-components.md)
- [Stale Closures](../react/stale-closures.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Memoization](../react/memoization.md)
- [Component Composition](../react/component-composition.md)

### TanStack Query

- Query Keys — planned: ../tanstack-query/query-keys.md
- Caching and Freshness — planned: ../tanstack-query/caching-and-freshness.md
- Retry Strategies — planned: ../tanstack-query/retry-strategies.md

### API Engineering

- Runtime Validation — planned: ../api-engineering/runtime-validation.md
- Response Normalization — planned: ../api-engineering/response-normalization.md
- Structured API Errors — planned: ../api-engineering/structured-api-errors.md

### Architecture

- Separation of Concerns — planned: ../architecture/separation-of-concerns.md
- Single Responsibility — planned: ../architecture/single-responsibility.md
- Adapter Pattern — planned: ../architecture/adapter-pattern.md
- Abstraction — planned: ../architecture/abstraction.md

### State Management

- State Ownership — planned: ../state-management/state-ownership.md
- State Selectors — planned: ../state-management/state-selectors.md
- State Persistence — planned: ../state-management/state-persistence.md

### Testing

- Testing Fundamentals — planned: ../testing/testing-fundamentals.md
- Mocking — planned: ../testing/mocking.md
- Test Isolation — planned: ../testing/test-isolation.md
- Parameterized Testing — planned: ../testing/parameterized-testing.md
- Boundary Value Analysis — planned: ../testing/boundary-value-analysis.md

---

## 23. Official Documentation

### JavaScript

- [MDN — Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions)
- [MDN — Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)
- [MDN — Array.map()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)
- [MDN — Array.reduce()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce)
- [MDN — Array.filter()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)
- [MDN — Array.toSorted()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted)

### React

- [React — Keeping Components Pure](https://react.dev/learn/keeping-components-pure)
- [React — Components and Hooks Must Be Pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)
- [React — You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React — State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React — useReducer](https://react.dev/reference/react/useReducer)
- [React — useMemo](https://react.dev/reference/react/useMemo)
- [React — StrictMode](https://react.dev/reference/react/StrictMode)

### TypeScript

- [TypeScript — More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html)
- [TypeScript — Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

### TanStack Query

- [TanStack Query — Render Optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations)
- [TanStack Query — useQuery](https://tanstack.com/query/latest/docs/framework/react/reference/useQuery)
- [TanStack Query — QueryClient](https://tanstack.com/query/latest/docs/reference/QueryClient)

### Zod

- [Zod — Documentation](https://zod.dev/)

### Testing

- [Vitest — Documentation](https://vitest.dev/guide/)
- [Vitest — Expect API](https://vitest.dev/api/expect.html)
- [Vitest — Mocking](https://vitest.dev/guide/mocking.html)
- [fast-check — Property-Based Testing](https://fast-check.dev/)

---

## Article Review Checklist

- [x] Pure function definition documented.
- [x] Determinism documented.
- [x] Side effects documented.
- [x] Referential transparency documented.
- [x] Explicit and hidden dependencies documented.
- [x] Closures and purity documented.
- [x] Immutability and purity documented.
- [x] Local mutation documented.
- [x] Idempotency documented.
- [x] Function composition documented.
- [x] Functional Core, Imperative Shell documented.
- [x] Dependency injection documented.
- [x] API response adapters documented.
- [x] React rendering purity documented.
- [x] Pure reducers documented.
- [x] Pure selectors documented.
- [x] TanStack Query integration documented.
- [x] Architectural alternatives documented.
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
