
# Map and Set

> Understanding JavaScript collection data structures,
> key-value storage, unique values, reference identity,
> efficient lookups, deduplication, grouping, indexing,
> weak collections, and immutable collection updates.

---

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Data Structures and Collections |
| Difficulty | Intermediate to Advanced |
| Professional Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Applied; additional patterns studied |
| Documentation Status | Draft |
| SignalBoard Features | Discover, Analytics, future Bookmarks |
| Applicable Versions | ES2015+, TypeScript, React, Next.js |
| Source Verification | Pending |

### Keywords

Map, Set, WeakMap, WeakSet, SameValueZero,
reference identity, key-value pairs, uniqueness,
deduplication, composite identifiers, indexing,
grouping, frequency counting, membership testing,
lookup complexity, insertion order, immutable
updates, serialization, garbage collection.

---

# Part A — Quick Engineering Reference

## 1. Definition

Map and Set are built-in JavaScript collection
data structures introduced in ECMAScript 2015.

They provide specialized capabilities for
storing, retrieving, organizing, and managing
collections of values.

### Map

A Map is a collection of key-value pairs
in which every key is unique.

A Map allows values to be retrieved,
updated, or removed using their associated
keys.

Unlike ordinary JavaScript objects, Map
supports keys of any JavaScript value type.

```javascript
const developers = new Map();

developers.set(101, "Alice");

developers.set(102, "David");

developers.set(103, "Sarah");

console.log(developers.get(102));

// David
```

### Set

A Set is a collection of unique values.

A value can occur only once within a Set
according to JavaScript's SameValueZero
equality semantics.

```javascript
const technologies = new Set([
  "React",
  "Vue",
  "React",
  "Next.js",
]);

console.log([...technologies]);

// ["React", "Vue", "Next.js"]
```

### Fundamental Difference

Map associates a key with a value.

Set stores unique values without requiring
separate associated values.

| Collection | Primary Responsibility |
|---|---|
| Map | Key-value association |
| Set | Uniqueness and membership |
| Array | Ordered indexed collection |
| Object | Named properties and structured records |

### Interview Definitions

Map is a JavaScript collection of unique
keys associated with values, supporting
arbitrary key types and insertion-order
iteration.

Set is a JavaScript collection of unique
values, supporting efficient membership
testing and insertion-order iteration.

---

## 2. Problem Statement

### 2.1 Duplicate API Results

Consider a paginated API returning:

```javascript
const page1 = [
  { id: 1, title: "React" },
  { id: 2, title: "Vue" },
];

const page2 = [
  { id: 2, title: "Vue" },
  { id: 3, title: "Next.js" },
];
```

Combining the pages:

```javascript
const results = [...page1, ...page2];
```

Produces:

```javascript
[
  { id: 1, title: "React" },
  { id: 2, title: "Vue" },
  { id: 2, title: "Vue" },
  { id: 3, title: "Next.js" },
]
```

The record with ID 2 appears twice.

A Map can associate each unique ID with
one record.

```javascript
const uniqueResults = new Map();

for (const result of results) {
  uniqueResults.set(result.id, result);
}

console.log([...uniqueResults.values()]);
```

Output:

```javascript
[
  { id: 1, title: "React" },
  { id: 2, title: "Vue" },
  { id: 3, title: "Next.js" },
]
```

This implementation uses a last-wins
deduplication policy.

### 2.2 Repeated Record Lookups

Consider:

```javascript
const players = [
  { id: 101, name: "Player A" },
  { id: 102, name: "Player B" },
  { id: 103, name: "Player C" },
];
```

An array lookup:

```javascript
const player = players.find(
  (player) => player.id === 102
);
```

The find method may inspect multiple
records before locating the requested
player.

For repeated lookups, construct an index:

```javascript
const playersById = new Map(
  players.map((player) => [
    player.id,
    player,
  ])
);

const player = playersById.get(102);
```

The Map allows direct key-based retrieval.

Building the index has an initial time
and memory cost.

The benefit becomes more significant
when many lookups are required.

### 2.3 Membership Testing

Consider tracking selected records:

```javascript
const selectedIds = [101, 102, 103];

const isSelected = selectedIds.includes(102);
```

An alternative:

```javascript
const selectedIds = new Set([
  101,
  102,
  103,
]);

const isSelected = selectedIds.has(102);
```

Set expresses the requirement directly:

Determine whether a unique value belongs
to a collection.

---

## 3. When to Use Map and Set

### Use Map When

- Records must be indexed by identifier.
- Keys are dynamically generated.
- Keys may be objects or other non-string values.
- Duplicate records must be resolved by key.
- Values must be grouped by category.
- Frequencies must be counted.
- In-flight requests must be tracked.
- Repeated key-based lookups are required.
- Insertion-order iteration is useful.

### Use Set When

- Duplicate primitive values must be removed.
- Membership testing is required.
- Selected identifiers must be tracked.
- Visited records must be tracked.
- Unique categories must be collected.
- Two collections must be compared.
- Duplicate operations must be prevented.
- Intersection, union, or difference is required.

### Use Array When

- Duplicate values are meaningful.
- Numeric indexing is required.
- Records must be sorted.
- Positional ordering is important.
- Array transformations are the primary concern.

### Use Object When

- Representing a structured domain record.
- Property names are known.
- JSON serialization is required.
- Destructuring named properties is useful.
- A conventional API response is being modeled.

The collection should communicate the
intent of the implementation.

---

## 4. Quick Implementation

### 4.1 Creating a Map

```javascript
const users = new Map();
```

Creating a Map with initial entries:

```javascript
const users = new Map([
  [101, "Alice"],
  [102, "David"],
  [103, "Sarah"],
]);
```

Each entry is represented as a
two-element key-value pair.

### 4.2 Map Methods and Properties

| Method or Property | Responsibility |
|---|---|
| set(key, value) | Add or update an entry |
| get(key) | Retrieve the associated value |
| has(key) | Determine whether a key exists |
| delete(key) | Remove an entry |
| clear() | Remove every entry |
| size | Number of entries |
| keys() | Iterator over keys |
| values() | Iterator over values |
| entries() | Iterator over key-value pairs |
| forEach() | Execute a callback for each entry |

### 4.3 Adding and Updating Entries

```javascript
const users = new Map();

users.set(101, "Alice");

users.set(102, "David");

users.set(101, "Alice Smith");
```

The final set operation updates the
existing entry.

It does not create a duplicate key.

```javascript
console.log(users.size);

// 2
```

### 4.4 Retrieving Values

```javascript
console.log(users.get(101));

// Alice Smith
```

A missing key returns undefined.

```javascript
console.log(users.get(999));

// undefined
```

### 4.5 Checking Key Existence

```javascript
console.log(users.has(101));

// true
```

Use has when determining whether a
key exists independently of its value.

### 4.6 Removing Entries

```javascript
users.delete(101);
```

delete returns true if an entry was
successfully removed.

It returns false if the key did not exist.

### 4.7 Method Chaining

Map.set returns the Map instance.

```javascript
const users = new Map()
  .set(101, "Alice")
  .set(102, "David")
  .set(103, "Sarah");
```

### 4.8 Creating a Set

```javascript
const technologies = new Set();
```

With initial values:

```javascript
const technologies = new Set([
  "React",
  "Vue",
  "Next.js",
]);
```

### 4.9 Set Methods and Properties

| Method or Property | Responsibility |
|---|---|
| add(value) | Add a unique value |
| has(value) | Determine whether a value exists |
| delete(value) | Remove a value |
| clear() | Remove every value |
| size | Number of unique values |
| values() | Iterator over values |
| keys() | Iterator over values |
| entries() | Iterator over value-value pairs |
| forEach() | Execute a callback for each value |

Modern JavaScript environments also
provide additional Set composition
methods, discussed later in this article.

### 4.10 Adding Values

```javascript
const technologies = new Set();

technologies.add("React");

technologies.add("Vue");

technologies.add("React");

console.log(technologies.size);

// 2
```

Adding an existing value does not
increase the Set's size.

### 4.11 Removing Duplicate Primitive Values

```javascript
const values = [
  1,
  2,
  2,
  3,
  3,
  4,
];

const uniqueValues = [...new Set(values)];

console.log(uniqueValues);

// [1, 2, 3, 4]
```

### 4.12 Removing Duplicate Records

```javascript
const records = [
  { id: 1, name: "Alice" },
  { id: 2, name: "David" },
  { id: 1, name: "Alice Updated" },
];

const uniqueRecords = [
  ...new Map(
    records.map((record) => [
      record.id,
      record,
    ])
  ).values(),
];
```

Output:

```javascript
[
  { id: 1, name: "Alice Updated" },
  { id: 2, name: "David" },
]
```

This is last-wins deduplication.

---

## 5. SignalBoard Implementation

The following implementations are
illustrative reconstructions of
SignalBoard's engineering patterns.

Exact repository source must be
verified during the final handbook
review.

### 5.1 Discover — Multi-Source Results

Discover retrieves results from:

- Hacker News.
- GitHub.
- Geoapify.

These results represent different
domain entities.

A technology story and a developer
may both have an identifier of 101.

They are not necessarily the same
logical record.

### 5.2 The Composite Identity Problem

Consider:

```typescript
const results = [
  {
    type: "technology",
    id: "101",
    title: "React Article",
  },
  {
    type: "developer",
    id: "101",
    username: "octocat",
  },
];
```

Using only the ID:

```typescript
const unique = new Map(
  results.map((result) => [
    result.id,
    result,
  ])
);
```

The Map contains only one entry.

The second record replaces the first
because both use the same key.

This is an identity collision.

### 5.3 Composite Identifiers

A composite identifier combines
multiple identity properties.

```typescript
const key = `${result.type}:${result.id}`;
```

Example keys:

```text
technology:101
developer:101
location:101
```

The category becomes part of the
record's logical identity.

This strategy assumes that the type
comes from a controlled set of values
that do not contain the delimiter.

For arbitrary string components,
consider structured encoding or
nested Maps.

### 5.4 Discover — Paginated Result Deduplication

Conceptual implementation:

```typescript
type DiscoverResult = {
  type: "technology" | "developer" | "location";
  id: string;
};

type DiscoverPage = {
  results: DiscoverResult[];
};

function flattenDiscoverResults(
  pages: readonly DiscoverPage[]
): DiscoverResult[] {
  const uniqueResults =
    new Map<string, DiscoverResult>();

  for (const page of pages) {
    for (const result of page.results) {
      const key = `${result.type}:${result.id}`;

      if (!uniqueResults.has(key)) {
        uniqueResults.set(key, result);
      }
    }
  }

  return Array.from(
    uniqueResults.values()
  );
}
```

Responsibilities:

1. Iterate through every loaded page.
2. Iterate through each page's results.
3. Construct a composite identity.
4. Determine whether that identity
   already exists.
5. Store previously unseen records.
6. Return an array of unique results.

### 5.5 Why First-Wins Deduplication?

The implementation checks has before
calling set.

```typescript
if (!uniqueResults.has(key)) {
  uniqueResults.set(key, result);
}
```

This preserves the first encountered
record for each identity.

Consider:

```typescript
const first = {
  type: "technology",
  id: "101",
  title: "Original title",
};

const second = {
  type: "technology",
  id: "101",
  title: "Updated title",
};
```

First-wins retains first.

Last-wins retains second.

The appropriate policy depends on
application requirements.

First-wins preserves the earliest
encountered record and its position.

Last-wins allows later encountered
records to replace earlier values.

Neither policy guarantees that the
retained record is chronologically
newest unless the input ordering
supports that assumption.

### 5.6 Discover — Integration With React

Conceptual implementation:

```tsx
const results = useMemo(
  () =>
    flattenDiscoverResults(
      data?.pages ?? []
    ),
  [data?.pages]
);
```

Responsibilities:

- TanStack Query manages paginated
  server state.
- The transformation function flattens
  and deduplicates loaded results.
- Map enforces identity uniqueness.
- useMemo can reuse the derived result
  while its dependency remains unchanged.
- React renders the resulting array.

The Map is created inside a pure
transformation function.

It is not stored as a separate
React state value.

This avoids maintaining duplicate
representations of the same data.

useMemo is a performance optimization,
not a correctness requirement.

### 5.7 Discover — React List Keys

The same domain identity may be useful
when rendering results:

```tsx
{results.map((result) => (
  <DiscoverCard
    key={`${result.type}:${result.id}`}
    result={result}
  />
))}
```

React keys identify sibling elements
during reconciliation.

Map keys identify entries in a
collection.

Although the same domain identifier
can serve both purposes, their
responsibilities are different.

### 5.8 Future Bookmarks — Membership Testing

A bookmark collection may need to
answer:

Is this result already bookmarked?

A Set can represent bookmarked
identities.

```typescript
const bookmarkedIds = new Set([
  "technology:101",
  "developer:202",
]);

const isBookmarked = bookmarkedIds.has(
  "technology:101"
);
```

This is an illustrative future
Bookmarks pattern.

It does not establish the final
Bookmarks architecture.

### 5.9 Future Bookmarks — Record Storage

A Map can associate a bookmark identity
with its complete record.

```typescript
type Bookmark = {
  type: string;
  id: string;
  title: string;
  savedAt: string;
};

const bookmarks = new Map<
  string,
  Bookmark
>();
```

Potential operations:

```typescript
bookmarks.set(key, bookmark);

bookmarks.get(key);

bookmarks.has(key);

bookmarks.delete(key);
```

If persistent JSON storage is required,
the collection must be serialized
explicitly.

The final decision between Map, Set,
arrays, and normalized objects should
consider persistence, state libraries,
selectors, and migration requirements.

### 5.10 Analytics — Grouping and Aggregation

A Map can accumulate counts by category.

```typescript
const counts = new Map<string, number>();

for (const repository of repositories) {
  const language =
    repository.language ?? "Unknown";

  const previousCount =
    counts.get(language) ?? 0;

  counts.set(
    language,
    previousCount + 1
  );
}
```

The result can be converted into
chart-compatible records.

```typescript
const chartData = Array.from(
  counts,
  ([language, count]) => ({
    language,
    count,
  })
);
```

This is a transferable analytics
pattern, not a verified excerpt of
SignalBoard's Analytics implementation.

### 5.11 Source Reference Areas

| Feature | Source Area | Verification |
|---|---|---|
| Discover | features/discover/utils/flatten-discover-results.ts | Pending |
| Discover | features/discover/hooks/use-discover-infinite.ts | Pending |
| Discover | features/discover/ | Pending |
| Analytics | features/analytics/ | Pending |
| Bookmarks | Future implementation | Planned |
| Architecture | docs/adr/0002-independent-discover-queries.md | Pending |

---

## 6. Common Mistakes

### Mistake 1 — Using Set to Deduplicate Objects by Property

```javascript
const users = [
  { id: 1, name: "Alice" },
  { id: 1, name: "Alice" },
];

const unique = [...new Set(users)];

console.log(unique.length);

// 2
```

The objects are separate references.

Set does not compare their properties.

Use a Map keyed by the logical identity.

```javascript
const unique = [
  ...new Map(
    users.map((user) => [
      user.id,
      user,
    ])
  ).values(),
];
```

### Mistake 2 — Using Object Property Syntax With Map

Incorrect:

```javascript
const users = new Map();

users["101"] = "Alice";
```

This adds an ordinary property to
the Map object.

It does not add a Map entry.

```javascript
console.log(users.size);

// 0
```

Correct:

```javascript
users.set("101", "Alice");
```

### Mistake 3 — Using length Instead of size

Incorrect:

```javascript
const values = new Set([1, 2, 3]);

console.log(values.length);

// undefined
```

Correct:

```javascript
console.log(values.size);

// 3
```

### Mistake 4 — Confusing get With has

```javascript
const settings = new Map();

settings.set("theme", undefined);

console.log(settings.get("theme"));

// undefined

console.log(settings.get("language"));

// undefined
```

Both get calls return undefined.

However:

```javascript
settings.has("theme");

// true

settings.has("language");

// false
```

Use has to determine key existence.

### Mistake 5 — Treating Falsy Values as Missing

Incorrect:

```javascript
if (!counts.get("React")) {
  // Assumes the key is missing.
}
```

The stored value could be:

- 0
- false
- ""
- null
- undefined

Correct when checking existence:

```javascript
if (!counts.has("React")) {
  // Key does not exist.
}
```

### Mistake 6 — Assuming Numeric and String Keys Are Equal

```javascript
const records = new Map();

records.set(101, "Numeric ID");

records.set("101", "String ID");

console.log(records.size);

// 2
```

Map does not automatically convert
numeric keys to strings.

Normalize identifiers when the domain
requires them to represent the same
logical identity.

### Mistake 7 — Assuming Map Automatically Sorts Keys

```javascript
const records = new Map([
  [3, "C"],
  [1, "A"],
  [2, "B"],
]);
```

Iteration order:

```text
3, 1, 2
```

Map preserves insertion order.

It does not automatically sort entries.

### Mistake 8 — Mutating React State Directly

Incorrect:

```tsx
const [selected, setSelected] = useState(
  new Set<number>()
);

function select(id: number) {
  selected.add(id);

  setSelected(selected);
}
```

The same Set reference is passed
back to React.

React may skip the state update
because the reference has not changed.

Correct:

```tsx
function select(id: number) {
  setSelected((previous) => {
    const next = new Set(previous);

    next.add(id);

    return next;
  });
}
```

### Mistake 9 — Assuming Map Copies Are Deep Copies

```javascript
const original = new Map([
  [1, { name: "Alice" }],
]);

const copy = new Map(original);

copy.get(1).name = "Updated";
```

The original Map's stored object
is also affected.

The Map container was copied.

The nested object reference was not.

### Mistake 10 — Serializing Map Directly

```javascript
JSON.stringify(
  new Map([[1, "Alice"]])
);

// "{}"
```

Map entries are not ordinary
enumerable object properties.

Convert entries explicitly:

```javascript
JSON.stringify(
  [...new Map([[1, "Alice"]])]
);

// '[[1,"Alice"]]'
```

### Mistake 11 — Assuming WeakMap Is Iterable

```javascript
const cache = new WeakMap();
```

WeakMap does not provide:

- size
- keys()
- values()
- entries()
- forEach()
- clear()

WeakMap is designed around weakly
held keys rather than enumerable
collection contents.

### Mistake 12 — Assuming Map Is Always Faster

A Map has construction and memory
costs.

For a small array and a single lookup,
Array.find may be simpler and entirely
adequate.

Evaluate the actual workload before
introducing an index.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Collection Data Structures

A collection is a structure used to
organize multiple values.

Different collections optimize
different operations.

Arrays emphasize ordered positions.

Objects emphasize named properties.

Maps emphasize key-value associations.

Sets emphasize uniqueness and
membership.

### 7.2 Key-Value Association

A Map associates each unique key
with one value.

Conceptually:

```text
Key 101 -> Alice
Key 102 -> David
Key 103 -> Sarah
```

The key is used to locate the
associated value.

The values themselves do not have
to be unique.

```javascript
const users = new Map([
  [101, "Alice"],
  [102, "Alice"],
]);

console.log(users.size);

// 2
```

Both entries are valid because
their keys differ.

### 7.3 Primitive Value Equality

Primitive values include:

- String.
- Number.
- Boolean.
- BigInt.
- Symbol.
- Undefined.
- Null.

For ordinary primitive values,
Map and Set generally compare the
values themselves.

```javascript
new Set([
  "React",
  "React",
]).size;

// 1
```

Symbols require particular attention.

Two independently created symbols
are different values even if they
have the same description.

```javascript
const first = Symbol("id");

const second = Symbol("id");

new Set([first, second]).size;

// 2
```

### 7.4 Reference Identity

Objects, arrays, and functions are
compared by identity.

```javascript
const first = {
  id: 101,
};

const second = {
  id: 101,
};

console.log(first === second);

// false
```

Although their properties match,
they are different objects.

```javascript
const records = new Set([
  first,
  second,
]);

console.log(records.size);

// 2
```

Using the same reference:

```javascript
const records = new Set([
  first,
  first,
]);

console.log(records.size);

// 1
```

### 7.5 SameValueZero Equality

Map key equality and Set value
equality use SameValueZero semantics.

SameValueZero behaves similarly to
strict equality, with a notable
difference involving NaN.

```javascript
console.log(NaN === NaN);

// false
```

However:

```javascript
const values = new Set([
  NaN,
  NaN,
]);

console.log(values.size);

// 1
```

SameValueZero treats NaN as equal
to NaN.

It also treats positive zero and
negative zero as equal.

```javascript
const values = new Set([
  +0,
  -0,
]);

console.log(values.size);

// 1
```

### 7.6 Equality Comparison

| Comparison | === | Object.is | SameValueZero |
|---|---|---|---|
| 1 and 1 | true | true | true |
| 1 and "1" | false | false | false |
| NaN and NaN | false | true | true |
| +0 and -0 | true | false | true |
| Same object reference | true | true | true |
| Different objects with equal properties | false | false | false |

React uses Object.is when comparing
state values for update bailout
decisions.

Map and Set use SameValueZero for
their key or value comparisons.

These are related but distinct
equality mechanisms.

### 7.7 Insertion Order

Map and Set preserve insertion order
during iteration.

```javascript
const values = new Set([
  "Vue",
  "React",
  "Next.js",
]);

console.log([...values]);

// ["Vue", "React", "Next.js"]
```

Adding an existing Set value does
not move it to the end.

Updating an existing Map key also
preserves its original position.

Deleting an entry and reinserting
it places it at the end.

### 7.8 Domain Identity

Domain identity is the application-level
definition of what makes two records
represent the same logical entity.

Examples:

- User ID.
- Product SKU.
- GitHub developer ID.
- Story ID.
- Composite source and record ID.
- Player ID and season.
- Order ID and line-item ID.

JavaScript reference identity and
domain identity are not necessarily
the same.

Two different objects may represent
the same domain entity.

```javascript
const first = {
  id: 101,
  name: "Alice",
};

const second = {
  id: 101,
  name: "Alice Updated",
};
```

These are different references but
may represent the same user.

Map allows the application to
enforce domain identity explicitly.

### 7.9 Indexing

An index is a secondary data
structure organized to support
efficient retrieval.

```typescript
const playersById = new Map(
  players.map((player) => [
    player.id,
    player,
  ])
);
```

The original collection may remain
an array for display and sorting.

The Map provides an alternative
representation for key-based lookup.

### 7.10 Normalized Data

Normalization can separate entity
identity from display ordering.

Conceptual representation:

```typescript
const state = {
  ids: [101, 102, 103],

  entities: new Map([
    [101, { id: 101, name: "Alice" }],
    [102, { id: 102, name: "David" }],
    [103, { id: 103, name: "Sarah" }],
  ]),
};
```

The ids array controls ordering.

The entities collection supports
key-based retrieval.

This pattern is useful in applications
with many related records.

The application must maintain
consistency between both structures.

### 7.11 Membership Testing

Membership testing answers whether
a value belongs to a collection.

```javascript
selectedIds.has(101);
```

This differs from retrieving a
record's associated data.

Set is often the most expressive
collection when only membership
matters.

### 7.12 Strong and Weak References

Ordinary Map and Set collections
hold strong references to their
stored objects.

As long as a reachable collection
retains an object, that reference
can prevent the object from becoming
eligible for garbage collection.

WeakMap and WeakSet provide different
retention behavior.

Their weakly held keys or members
do not, by themselves, prevent
garbage collection.

Garbage collection timing remains
controlled by the JavaScript runtime.

---

## 8. How Map and Set Work

### 8.1 Map Construction

```javascript
const records = new Map([
  [101, "Alice"],
  [102, "David"],
  [101, "Alice Updated"],
]);
```

Conceptual execution:

1. Create an empty Map.
2. Read the first entry.
3. Associate key 101 with Alice.
4. Read the second entry.
5. Associate key 102 with David.
6. Read the third entry.
7. Find the existing key 101.
8. Replace its associated value.

Final entries:

```javascript
[
  [101, "Alice Updated"],
  [102, "David"],
]
```

The position of key 101 remains
unchanged.

### 8.2 Set Construction

```javascript
const values = new Set([
  1,
  2,
  2,
  3,
]);
```

Conceptual execution:

1. Create an empty Set.
2. Add 1.
3. Add 2.
4. Encounter another 2.
5. Determine that 2 already exists.
6. Do not add a duplicate.
7. Add 3.

Final values:

```javascript
[1, 2, 3]
```

### 8.3 Map Lookup

```javascript
const value = records.get(102);
```

The Map uses its internal collection
mechanism to locate the associated
entry.

JavaScript engines are free to choose
their internal implementation.

The ECMAScript specification requires
average access times that are
sublinear relative to collection size.

It does not require a particular
hash table implementation or
guarantee constant-time access.

### 8.4 Hash Tables

A hash table is a common implementation
strategy for efficient key-based
collections.

Conceptually, a hashing mechanism
helps determine where a key's
associated entry should be located.

A collision occurs when different
keys map to the same internal
location or hash representation.

Hash table implementations require
collision-resolution strategies.

JavaScript developers do not directly
manage Map's internal hashing or
collision-resolution mechanisms.

Do not confuse an internal hash
collision with an application-level
identity collision.

### 8.5 Iteration

Map is iterable.

Its default iterator produces
key-value pairs.

```javascript
for (const [key, value] of records) {
  console.log(key, value);
}
```

Set is also iterable.

Its default iterator produces values.

```javascript
for (const value of values) {
  console.log(value);
}
```

Iteration order follows the
collection's insertion-order rules.

---

## 9. Detailed Implementation Patterns

### 9.1 Map With TypeScript Generics

```typescript
type Developer = {
  id: number;
  username: string;
};

const developers = new Map<
  number,
  Developer
>();

developers.set(101, {
  id: 101,
  username: "octocat",
});
```

The first generic parameter describes
the key type.

The second generic parameter describes
the value type.

```typescript
Map<KeyType, ValueType>
```

TypeScript prevents incompatible
keys and values at compile time.

```typescript
const developer = developers.get(101);
```

The inferred type is:

```typescript
Developer | undefined
```

A lookup can fail.

The application must account for
the missing-value case.

### 9.2 Set With TypeScript Generics

```typescript
const selectedIds = new Set<number>();

selectedIds.add(101);

selectedIds.add(102);
```

The generic parameter describes
the allowed value type.

```typescript
Set<ValueType>
```

### 9.3 ReadonlyMap and ReadonlySet

```typescript
function getDeveloper(
  developers: ReadonlyMap<number, Developer>,
  id: number
) {
  return developers.get(id);
}
```

ReadonlyMap prevents mutation through
that typed reference.

It does not freeze the underlying
Map at runtime.

Similarly:

```typescript
function isSelected(
  selectedIds: ReadonlySet<number>,
  id: number
) {
  return selectedIds.has(id);
}
```

ReadonlySet communicates that the
function should not mutate the
provided collection.

Stored objects may still be mutable.

### 9.4 Converting an Array Into a Map

```typescript
const developers = [
  { id: 101, username: "alice" },
  { id: 102, username: "david" },
];

const developersById = new Map(
  developers.map((developer) => [
    developer.id,
    developer,
  ])
);
```

This combines Array.map with the
Map constructor.

The intermediate array contains
key-value pairs.

Duplicate keys use last-wins
behavior.

### 9.5 Converting Map Into Arrays

Retrieve keys:

```javascript
const keys = [...developersById.keys()];
```

Retrieve values:

```javascript
const values = [...developersById.values()];
```

Retrieve entries:

```javascript
const entries = [...developersById.entries()];
```

Equivalent alternatives:

```javascript
const values = Array.from(
  developersById.values()
);
```

Transform entries while converting:

```javascript
const rows = Array.from(
  developersById,
  ([id, developer]) => ({
    id,
    username: developer.username,
  })
);
```

### 9.6 Converting Object Into Map

```javascript
const settings = {
  theme: "dark",
  language: "en",
};

const settingsMap = new Map(
  Object.entries(settings)
);
```

Object.entries returns enumerable
own string-keyed property entries.

It does not include symbol-keyed
properties.

### 9.7 Converting Map Into Object

```javascript
const settingsMap = new Map([
  ["theme", "dark"],
  ["language", "en"],
]);

const settings = Object.fromEntries(
  settingsMap
);
```

This is appropriate when keys can
be represented safely as object
property keys.

Map keys that are numbers or objects
may be converted to strings.

Different Map keys can therefore
collapse into the same object key.

### 9.8 First-Wins Deduplication

```typescript
function uniqueByFirst<T, K>(
  items: readonly T[],
  getKey: (item: T) => K
): T[] {
  const unique = new Map<K, T>();

  for (const item of items) {
    const key = getKey(item);

    if (!unique.has(key)) {
      unique.set(key, item);
    }
  }

  return [...unique.values()];
}
```

Usage:

```typescript
const uniqueDevelopers = uniqueByFirst(
  developers,
  (developer) => developer.id
);
```

The generic implementation separates
the deduplication algorithm from
the application's identity policy.

### 9.9 Last-Wins Deduplication

```typescript
function uniqueByLast<T, K>(
  items: readonly T[],
  getKey: (item: T) => K
): T[] {
  const unique = new Map<K, T>();

  for (const item of items) {
    unique.set(
      getKey(item),
      item
    );
  }

  return [...unique.values()];
}
```

The final encountered value for
each key is retained.

The original insertion position
of the key remains unchanged.

### 9.10 Last-Wins With Last-Occurrence Ordering

Sometimes the retained record should
also move to the position of its
last occurrence.

```typescript
function uniqueByLastOccurrence<T, K>(
  items: readonly T[],
  getKey: (item: T) => K
): T[] {
  const unique = new Map<K, T>();

  for (const item of items) {
    const key = getKey(item);

    unique.delete(key);

    unique.set(key, item);
  }

  return [...unique.values()];
}
```

Deleting and reinserting moves
the key to the end.

This demonstrates that duplicate
resolution and output ordering
are separate decisions.

### 9.11 Deduplication With Set

A Set can track identities while
an array retains the actual records.

```typescript
function uniqueBy<T, K>(
  items: readonly T[],
  getKey: (item: T) => K
): T[] {
  const seen = new Set<K>();

  return items.filter((item) => {
    const key = getKey(item);

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);

    return true;
  });
}
```

This is another first-wins
deduplication implementation.

Use Map when retaining and replacing
associated records is useful.

Use Set when tracking previously
encountered identities is sufficient.

### 9.12 Composite Identity With JSON Encoding

```typescript
function createIdentity(
  type: string,
  id: string
): string {
  return JSON.stringify([
    type,
    id,
  ]);
}
```

Example:

```typescript
createIdentity("technology", "101");

// '["technology","101"]'
```

For a pair of strings, structured
JSON encoding avoids ambiguous
delimiter combinations.

Do not generalize this technique
to arbitrary JavaScript values
without considering JSON's
serialization limitations.

### 9.13 Nested Maps

An alternative composite identity
structure:

```typescript
const resultsByType = new Map<
  string,
  Map<string, DiscoverResult>
>();
```

Adding a record:

```typescript
function addResult(result: DiscoverResult) {
  let records = resultsByType.get(
    result.type
  );

  if (!records) {
    records = new Map();

    resultsByType.set(
      result.type,
      records
    );
  }

  records.set(
    result.id,
    result
  );
}
```

Retrieval:

```typescript
const result = resultsByType
  .get("technology")
  ?.get("101");
```

Nested Maps preserve the identity
components independently.

They avoid string concatenation
ambiguity.

They also introduce an additional
collection structure and lookup step.

### 9.14 Why Arrays Are Not Structural Composite Keys

```javascript
const records = new Map();

records.set(
  ["technology", "101"],
  "React Article"
);

console.log(
  records.get(["technology", "101"])
);

// undefined
```

The two arrays are different references.

Map does not compare their elements.

A reusable reference would work:

```javascript
const key = ["technology", "101"];

records.set(key, "React Article");

records.get(key);

// React Article
```

For value-based composite identities,
use a canonical encoding or nested
Maps instead.

### 9.15 Grouping Records

```typescript
function groupBy<T, K>(
  items: readonly T[],
  getKey: (item: T) => K
): Map<K, T[]> {
  const groups = new Map<K, T[]>();

  for (const item of items) {
    const key = getKey(item);

    const existing = groups.get(key);

    if (existing) {
      existing.push(item);
    } else {
      groups.set(key, [item]);
    }
  }

  return groups;
}
```

Usage:

```typescript
const repositoriesByLanguage = groupBy(
  repositories,
  (repository) =>
    repository.language ?? "Unknown"
);
```

Possible result:

```text
TypeScript -> [repository1, repository3]
JavaScript -> [repository2, repository5]
Python     -> [repository4]
```

This function mutates locally created
arrays and a locally created Map.

It does not mutate the original
input collection.

Local mutation can be compatible
with pure-function design when it
does not produce external side effects.

The stored records themselves remain
shared references.

### 9.16 Native Map.groupBy

Modern JavaScript provides Map.groupBy.

```javascript
const groups = Map.groupBy(
  repositories,
  (repository) =>
    repository.language ?? "Unknown"
);
```

It returns a Map whose values are
arrays of grouped elements.

Map.groupBy can use arbitrary
JavaScript values as group keys.

Check runtime and TypeScript
library compatibility before use.

The manual groupBy implementation
remains useful for older environments
and for understanding the algorithm.

### 9.17 Object.groupBy Versus Map.groupBy

```javascript
const groups = Object.groupBy(
  repositories,
  (repository) =>
    repository.language ?? "Unknown"
);
```

Object.groupBy returns a null-prototype
object.

Map.groupBy returns a Map.

Choose Object.groupBy when property-key
grouping and object representation
are appropriate.

Choose Map.groupBy when arbitrary
key types or Map operations are
required.

### 9.18 Frequency Counting

```typescript
function countBy<T, K>(
  items: readonly T[],
  getKey: (item: T) => K
): Map<K, number> {
  const counts = new Map<K, number>();

  for (const item of items) {
    const key = getKey(item);

    const previous = counts.get(key) ?? 0;

    counts.set(
      key,
      previous + 1
    );
  }

  return counts;
}
```

Usage:

```typescript
const counts = countBy(
  ["React", "Vue", "React", "React"],
  (technology) => technology
);
```

Result:

```text
React -> 3
Vue   -> 1
```

Frequency counting is useful for:

- Analytics.
- Category summaries.
- Tag popularity.
- Event counts.
- Search statistics.
- Sports performance summaries.

### 9.19 Finding Duplicate Values

```typescript
function findDuplicates<T>(
  items: readonly T[]
): T[] {
  const seen = new Set<T>();

  const duplicates = new Set<T>();

  for (const item of items) {
    if (seen.has(item)) {
      duplicates.add(item);
    } else {
      seen.add(item);
    }
  }

  return [...duplicates];
}
```

Usage:

```typescript
findDuplicates([
  1,
  2,
  2,
  3,
  3,
  3,
]);

// [2, 3]
```

The second Set ensures each duplicate
value appears only once in the output.

### 9.20 Set Union

A union contains values appearing
in either collection.

```typescript
const first = new Set([1, 2, 3]);

const second = new Set([3, 4, 5]);

const union = new Set([
  ...first,
  ...second,
]);
```

Result:

```text
1, 2, 3, 4, 5
```

Modern equivalent:

```typescript
const union = first.union(second);
```

### 9.21 Set Intersection

An intersection contains values
present in both collections.

```typescript
const intersection = new Set(
  [...first].filter((value) =>
    second.has(value)
  )
);
```

Result:

```text
3
```

Modern equivalent:

```typescript
const intersection =
  first.intersection(second);
```

Native intersection iteration order
can differ from the manual version
because the native method may iterate
the smaller input collection.

### 9.22 Set Difference

A difference contains values in
the first collection that are not
present in the second.

```typescript
const difference = new Set(
  [...first].filter((value) =>
    !second.has(value)
  )
);
```

Result:

```text
1, 2
```

Modern equivalent:

```typescript
const difference =
  first.difference(second);
```

Difference is directional.

```text
A - B is not necessarily equal to B - A.
```

### 9.23 Symmetric Difference

A symmetric difference contains
values appearing in exactly one
of the two collections.

```typescript
const symmetricDifference = new Set([
  ...[...first].filter(
    (value) => !second.has(value)
  ),

  ...[...second].filter(
    (value) => !first.has(value)
  ),
]);
```

Result:

```text
1, 2, 4, 5
```

Modern equivalent:

```typescript
const symmetricDifference =
  first.symmetricDifference(second);
```

### 9.24 Subset Testing

A Set is a subset of another Set
when every value in the first
exists in the second.

```typescript
function isSubset<T>(
  first: ReadonlySet<T>,
  second: ReadonlySet<T>
): boolean {
  for (const value of first) {
    if (!second.has(value)) {
      return false;
    }
  }

  return true;
}
```

Modern equivalent:

```typescript
first.isSubsetOf(second);
```

### 9.25 Superset and Disjoint Testing

A superset contains every member
of another collection.

```typescript
first.isSupersetOf(second);
```

Two Sets are disjoint when they
have no values in common.

```typescript
first.isDisjointFrom(second);
```

Modern Set composition methods
require compatible JavaScript
runtimes and TypeScript library
definitions.

### 9.26 Comparing Sets for Equality

JavaScript does not provide structural
Set equality through ===.

```typescript
function setsEqual<T>(
  first: ReadonlySet<T>,
  second: ReadonlySet<T>
): boolean {
  if (first.size !== second.size) {
    return false;
  }

  for (const value of first) {
    if (!second.has(value)) {
      return false;
    }
  }

  return true;
}
```

Usage:

```typescript
setsEqual(
  new Set([1, 2, 3]),
  new Set([3, 2, 1])
);

// true
```

This compares membership rather
than insertion order.

Object members still use reference
identity.

### 9.27 Efficient Record Joining

Consider two related datasets:

```typescript
const players = [
  { id: 101, name: "Player A" },
  { id: 102, name: "Player B" },
];

const statistics = [
  { playerId: 101, points: 25 },
  { playerId: 102, points: 18 },
];
```

Repeated array lookup:

```typescript
const results = statistics.map(
  (statistic) => ({
    ...statistic,

    player: players.find(
      (player) =>
        player.id === statistic.playerId
    ),
  })
);
```

Each statistics record performs
another array search.

An indexed implementation:

```typescript
const playersById = new Map(
  players.map((player) => [
    player.id,
    player,
  ])
);

const results = statistics.map(
  (statistic) => ({
    ...statistic,

    player: playersById.get(
      statistic.playerId
    ),
  })
);
```

This constructs the player index once.

The index is reused for every
statistics record.

For large relational datasets,
database-side joins may be more
appropriate than loading everything
into JavaScript memory.

### 9.28 One-to-Many Relationships

A Map can associate one key with
multiple related records.

```typescript
const gamesByPlayer = new Map<
  number,
  GameStatistics[]
>();
```

Adding a game:

```typescript
for (const game of games) {
  const existing = gamesByPlayer.get(
    game.playerId
  );

  if (existing) {
    existing.push(game);
  } else {
    gamesByPlayer.set(
      game.playerId,
      [game]
    );
  }
}
```

This is an in-memory one-to-many
index.

It resembles grouping records by
a foreign key.

### 9.29 In-Flight Request Deduplication

```typescript
function createRequestRegistry<K, V>(
  load: (key: K) => Promise<V>
) {
  const inFlight = new Map<
    K,
    Promise<V>
  >();

  function get(key: K): Promise<V> {
    const existing = inFlight.get(key);

    if (existing) {
      return existing;
    }

    const request = Promise.resolve()
      .then(() => load(key))
      .finally(() => {
        inFlight.delete(key);
      });

    inFlight.set(key, request);

    return request;
  }

  return { get };
}
```

When multiple callers request the
same key, they can share the same
pending Promise.

After settlement, the registry
removes the entry.

This is in-flight request
deduplication, not persistent
response caching.

This pattern combines:

- Closures.
- Map.
- Promises.
- Asynchronous concurrency.
- Request identity.
- Lifecycle cleanup.

TanStack Query provides query-level
coordination, so a custom registry
is generally unnecessary for ordinary
React server-state management.

### 9.30 A Simple Bounded LRU Cache

LRU means Least Recently Used.

A bounded LRU cache removes the
least recently accessed entry when
capacity is exceeded.

Map insertion order can support
a simple implementation.

```typescript
class LruCache<K, V> {
  private readonly entries =
    new Map<K, V>();

  constructor(
    private readonly capacity: number
  ) {
    if (
      !Number.isSafeInteger(capacity) ||
      capacity < 1
    ) {
      throw new RangeError(
        "Capacity must be a positive integer"
      );
    }
  }

  get(key: K): V | undefined {
    if (!this.entries.has(key)) {
      return undefined;
    }

    const value = this.entries.get(key) as V;

    this.entries.delete(key);

    this.entries.set(key, value);

    return value;
  }

  set(key: K, value: V): void {
    this.entries.delete(key);

    this.entries.set(key, value);

    if (this.entries.size > this.capacity) {
      const oldest =
        this.entries.keys().next();

      if (!oldest.done) {
        this.entries.delete(oldest.value);
      }
    }
  }

  has(key: K): boolean {
    return this.entries.has(key);
  }

  get size(): number {
    return this.entries.size;
  }
}
```

Usage:

```typescript
const cache = new LruCache<
  string,
  number
>(2);

cache.set("A", 1);

cache.set("B", 2);

cache.get("A");

cache.set("C", 3);
```

Key B is evicted because accessing
A moved A to the most recently
used position.

This educational implementation
limits entry count, not total
memory consumption.

Production caches may additionally
require expiration, byte limits,
observability, concurrency policies,
and distributed storage.

### 9.31 WeakMap

A WeakMap associates weakly held
keys with values.

```javascript
const metadata = new WeakMap();

const element = document.createElement(
  "div"
);

metadata.set(element, {
  initialized: true,
});
```

Retrieval:

```javascript
metadata.get(element);
```

If the key is no longer strongly
reachable, its WeakMap association
does not by itself keep the key alive.

Modern ECMAScript supports objects
and non-registered symbols as
WeakMap keys.

Object keys remain the most common
professional use case.

### 9.32 WeakMap Methods

| Method | Responsibility |
|---|---|
| set(key, value) | Associate metadata with a key |
| get(key) | Retrieve associated metadata |
| has(key) | Determine whether a key exists |
| delete(key) | Remove an association |

WeakMap is not enumerable.

It has no size property.

The application cannot observe
garbage collection by enumerating
its contents.

### 9.33 WeakMap-Based Memoization

```typescript
type RecordData = {
  values: readonly number[];
};

const cache = new WeakMap<
  RecordData,
  number
>();

function calculateTotal(
  record: RecordData
): number {
  const cached = cache.get(record);

  if (cached !== undefined) {
    return cached;
  }

  const total = record.values.reduce(
    (sum, value) => sum + value,
    0
  );

  cache.set(record, total);

  return total;
}
```

This cache associates a computed
result with a particular object
reference.

It assumes the record's relevant
data does not change while that
reference is reused.

Mutating record.values without
changing the reference can make
the cached result stale.

### 9.34 WeakSet

A WeakSet stores weakly held members.

```javascript
const processedObjects = new WeakSet();

const record = {
  id: 101,
};

processedObjects.add(record);

processedObjects.has(record);

// true
```

Modern ECMAScript supports objects
and non-registered symbols as
WeakSet members.

WeakSet does not expose enumeration
or collection size.

### 9.35 WeakSet — Tracking Object Traversal

```typescript
function visitObjectGraph(
  value: unknown,
  visited = new WeakSet<object>()
): void {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return;
  }

  if (visited.has(value)) {
    return;
  }

  visited.add(value);

  for (const child of Object.values(value)) {
    visitObjectGraph(child, visited);
  }
}
```

This simplified traversal prevents
revisiting object references.

It is useful for object graphs
that may contain cycles.

It traverses enumerable own
string-keyed property values.

It is not a complete general-purpose
JavaScript object graph serializer.

### 9.36 Immutable Set Updates in React

```tsx
const [selectedIds, setSelectedIds] =
  useState<Set<number>>(
    () => new Set()
  );

function toggleSelection(id: number) {
  setSelectedIds((previous) => {
    const next = new Set(previous);

    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }

    return next;
  });
}
```

The previous Set is not mutated.

A new Set reference is returned.

The functional updater receives
the latest pending state.

This is particularly important
when updates are queued or depend
on previous state.

### 9.37 Immutable Map Updates in React

```tsx
type Bookmark = {
  id: string;
  title: string;
};

const [bookmarks, setBookmarks] =
  useState<Map<string, Bookmark>>(
    () => new Map()
  );

function addBookmark(bookmark: Bookmark) {
  setBookmarks((previous) => {
    const next = new Map(previous);

    next.set(
      bookmark.id,
      bookmark
    );

    return next;
  });
}
```

Removing a bookmark:

```tsx
function removeBookmark(id: string) {
  setBookmarks((previous) => {
    if (!previous.has(id)) {
      return previous;
    }

    const next = new Map(previous);

    next.delete(id);

    return next;
  });
}
```

Returning the previous reference
for a no-op avoids an unnecessary
state identity change.

### 9.38 Updating Nested Map Values Immutably

```tsx
function updateBookmarkTitle(
  id: string,
  title: string
) {
  setBookmarks((previous) => {
    const existing = previous.get(id);

    if (!existing || existing.title === title) {
      return previous;
    }

    const next = new Map(previous);

    next.set(id, {
      ...existing,
      title,
    });

    return next;
  });
}
```

Two structures are copied:

1. The Map container.
2. The modified bookmark object.

Unchanged records retain their
existing references.

This is structural sharing.

### 9.39 Deriving a Map Instead of Storing It

```tsx
const developersById = useMemo(
  () =>
    new Map(
      developers.map((developer) => [
        developer.id,
        developer,
      ])
    ),
  [developers]
);
```

The developers array remains the
source of truth.

The Map is a derived index.

Avoid maintaining separate state
for both representations unless
there is a clear architectural
reason.

Duplicated state can become
inconsistent.

### 9.40 Map and Set Serialization

Map:

```typescript
const records = new Map([
  ["101", "Alice"],
  ["102", "David"],
]);

const serialized = JSON.stringify(
  [...records.entries()]
);
```

Restoration:

```typescript
const restored = new Map(
  JSON.parse(serialized)
);
```

Set:

```typescript
const selected = new Set([
  "101",
  "102",
]);

const serialized = JSON.stringify(
  [...selected]
);
```

Restoration:

```typescript
const restored = new Set(
  JSON.parse(serialized)
);
```

These examples assume trusted,
compatible serialized data.

Production applications must
validate parsed data before
constructing collections.

### 9.41 Validating Persisted Map Entries

Using Zod:

```typescript
import { z } from "zod";

const bookmarkSchema = z.object({
  id: z.string(),
  title: z.string(),
});

const entriesSchema = z.array(
  z.tuple([
    z.string(),
    bookmarkSchema,
  ])
);

function restoreBookmarks(
  serialized: string
) {
  const raw: unknown = JSON.parse(
    serialized
  );

  const entries = entriesSchema.parse(
    raw
  );

  return new Map(entries);
}
```

This validates the expected entry
structure.

Additional domain validation may
be required to ensure that each
entry key matches its bookmark ID.

Duplicate keys also require an
explicit persistence policy.

### 9.42 Versioned Persistence

A versioned storage representation:

```typescript
const persisted = {
  version: 1,

  entries: [...bookmarks.entries()],
};

localStorage.setItem(
  "bookmarks",
  JSON.stringify(persisted)
);
```

A production restoration workflow
should consider:

- Missing storage.
- Malformed JSON.
- Unsupported versions.
- Schema validation.
- Duplicate identities.
- Migration.
- Storage quota.
- Storage access failures.

Map is an in-memory data structure.

Persistence is a separate
architectural responsibility.

### 9.43 structuredClone

Compatible JavaScript environments
support structuredClone.

```javascript
const original = new Map([
  [1, { name: "Alice" }],
]);

const copy = structuredClone(original);
```

The structured clone algorithm
supports Map and Set.

It can clone nested supported
values and cyclic references.

However, not every JavaScript
value is cloneable.

Functions and weak collections,
for example, are not supported.

Object keys are cloned as well,
so original object references
cannot necessarily retrieve entries
from the cloned Map.

Do not use deep cloning automatically
for ordinary React updates.

Selective immutable updates are
often more appropriate.

---

## 10. Execution Flow

### 10.1 Map Entry Insertion

```mermaid
flowchart TD
    A["Receive key and value"]
    A --> B{"Key already exists?"}
    B -->|Yes| C["Replace associated value"]
    B -->|No| D["Insert new entry"]
    C --> E["Preserve existing position"]
    D --> F["Append to insertion order"]
```

### 10.2 Set Value Insertion

```mermaid
flowchart TD
    A["Receive value"]
    A --> B{"Value already exists?"}
    B -->|Yes| C["Keep existing collection"]
    B -->|No| D["Add unique value"]
    C --> E["Return Set"]
    D --> E
```

### 10.3 First-Wins Deduplication

```mermaid
flowchart TD
    A["Receive records"]
    A --> B["Create empty Map"]
    B --> C{"More records?"}
    C -->|Yes| D["Construct record identity"]
    D --> E{"Identity exists?"}
    E -->|Yes| F["Skip duplicate"]
    E -->|No| G["Store record"]
    F --> C
    G --> C
    C -->|No| H["Return Map values as array"]
```

### 10.4 Discover Data Transformation

```mermaid
flowchart TD
    A["TanStack Query pages"]
    A --> B["Flatten page results"]
    B --> C["Construct composite identity"]
    C --> D["Deduplicate using Map"]
    D --> E["Derived results array"]
    E --> F["Render Discover cards"]
```

### 10.5 Indexed Lookup

```mermaid
flowchart LR
    A["Original records array"]
    A --> B["Build Map index"]
    C["Requested identifier"]
    C --> D["Map.get"]
    B --> D
    D --> E["Associated record or undefined"]
```

### 10.6 Immutable React Update

```mermaid
flowchart TD
    A["User interaction"]
    A --> B["Functional state updater"]
    B --> C["Copy previous collection"]
    C --> D["Modify new collection"]
    D --> E["Return new reference"]
    E --> F["React evaluates state update"]
    F --> G["Render updated interface"]
```

### 10.7 In-Flight Request Registry

```mermaid
sequenceDiagram
    participant A as Caller A
    participant B as Caller B
    participant M as Map Registry
    participant API as API

    A->>M: Request key 101
    M->>API: Start request
    Note over M: Store pending Promise

    B->>M: Request key 101
    M-->>B: Return existing Promise

    API-->>M: Request settles
    Note over M: Remove registry entry

    M-->>A: Result
    M-->>B: Same result
```

---

## 11. When Not to Use Map and Set

### 11.1 Structured Domain Records

An ordinary object is more appropriate
for representing a user:

```typescript
const user = {
  id: 101,
  name: "Alice",
  email: "alice@example.com",
};
```

A Map would make this fixed property
structure less conventional.

### 11.2 Small One-Time Lookups

```typescript
const developer = developers.find(
  (developer) => developer.id === 101
);
```

Building an index for one lookup
may provide no meaningful benefit.

### 11.3 Positional Data

Use arrays when operations depend
on numeric positions.

Examples:

- Ranked lists.
- Ordered steps.
- Chart series.
- Paginated results.
- Sorted tables.

Map and Set preserve insertion
order but do not provide ordinary
numeric indexing.

### 11.4 Duplicate Values Are Meaningful

A Set is inappropriate when repeated
values represent meaningful events.

```typescript
const scores = [10, 10, 15, 20];
```

Removing duplicates would alter
the underlying dataset.

### 11.5 JSON-Based State Requirements

Some state-management and persistence
architectures expect serializable
plain objects and arrays.

Map and Set require additional
serialization handling.

Evaluate compatibility with:

- Redux middleware.
- State persistence.
- Developer tools.
- API responses.
- Server-to-client boundaries.

React Server Components support
a broader serialization model than
ordinary JSON.

Do not assume that JSON limitations
describe every framework boundary.

### 11.6 Database-Scale Processing

A JavaScript Map is not a replacement
for a database index.

When processing very large datasets,
consider:

- Database indexes.
- SQL joins.
- SQL grouping.
- Pagination.
- Streaming.
- Server-side aggregation.
- Materialized views.

Loading every record into application
memory may be unnecessary.

---

## 12. Architectural Alternatives

### 12.1 Map Versus Object

| Consideration | Map | Object |
|---|---|---|
| Key types | Any JavaScript value | Strings and symbols |
| Key coercion | No ordinary property-key coercion | Non-symbol keys converted to strings |
| Size | size property | Usually Object.keys().length |
| Iteration | Directly iterable | Requires property enumeration |
| Ordering | Insertion order | Defined property-order rules |
| JSON serialization | Explicit conversion | Native for compatible values |
| Primary purpose | Dynamic key-value collection | Structured records |
| Prototype key concerns | Entry storage avoids inherited property collisions | Must consider prototype and property ownership |

Object property ordering is defined.

However, integer-index property
names are ordered differently from
ordinary string properties.

Map provides straightforward
insertion-order iteration.

### 12.2 Set Versus Array

| Consideration | Set | Array |
|---|---|---|
| Duplicate values | Not allowed | Allowed |
| Membership | has() | includes() |
| Numeric indexing | No | Yes |
| Size | size | length |
| Sorting | Convert or use another representation | sort() or toSorted() |
| Transformation | Iteration or conversion | map(), filter(), reduce() |
| JSON serialization | Explicit conversion | Native for compatible values |

### 12.3 Map Versus WeakMap

| Consideration | Map | WeakMap |
|---|---|---|
| Keys | Any JavaScript value | Objects and non-registered symbols |
| Key retention | Strong | Weak |
| Enumeration | Supported | Not supported |
| Size | Available | Not available |
| Primary purpose | General key-value collection | Object-associated metadata |

### 12.4 Set Versus WeakSet

| Consideration | Set | WeakSet |
|---|---|---|
| Values | Any JavaScript value | Objects and non-registered symbols |
| Member retention | Strong | Weak |
| Enumeration | Supported | Not supported |
| Size | Available | Not available |
| Primary purpose | Unique collection | Object membership without strong retention |

### 12.5 Map Versus Normalized Object State

Map representation:

```typescript
const entities = new Map([
  [101, developer],
]);
```

Normalized object representation:

```typescript
const entities = {
  "101": developer,
};
```

Both can support identifier-based
retrieval.

Normalized objects may integrate
more naturally with JSON persistence
and state libraries.

Map provides explicit collection
operations and arbitrary key types.

### 12.6 Map Versus Record

TypeScript's Record is a utility
type, not a runtime data structure.

```typescript
type DevelopersById = Record<
  string,
  Developer
>;
```

At runtime, this describes an
ordinary object.

A Map is an actual JavaScript
runtime collection.

Record<string, Developer> can also
overstate key availability unless
the compiler configuration or type
explicitly accounts for missing keys.

Map.get naturally returns a value
or undefined.

### 12.7 Choosing the Appropriate Collection

| Requirement | Recommended Starting Point |
|---|---|
| Ordered records | Array |
| Structured entity | Object |
| Unique primitive values | Set |
| Repeated identity lookup | Map |
| Membership tracking | Set |
| Record deduplication by ID | Map or Set with filter |
| Group records by arbitrary key | Map |
| Object-associated metadata | WeakMap |
| Track visited object references | Set or WeakSet |
| JSON-compatible normalized state | Object and Array |
| Database-scale relational operations | Database |

---

## 13. Trade-offs and Limitations

### Advantages of Map

- Arbitrary key types.
- Explicit collection operations.
- Unique key enforcement.
- Insertion-order iteration.
- Convenient key-based retrieval.
- Flexible grouping and indexing.
- Useful for dynamic collections.

### Limitations of Map

- Additional memory consumption.
- No ordinary numeric indexing.
- Explicit JSON conversion required.
- Object keys use reference identity.
- Mutable by default.
- Not automatically sorted.
- Strong references can retain objects.

### Advantages of Set

- Enforces value uniqueness.
- Expressive membership testing.
- Convenient primitive deduplication.
- Supports mathematical set operations.
- Useful for selection and visited-state tracking.

### Limitations of Set

- Does not associate separate values.
- Object deduplication uses identity.
- No ordinary numeric indexing.
- Explicit JSON conversion required.
- Mutable by default.
- Does not automatically sort values.

### Security Considerations

Map entries avoid ordinary object
prototype-property collisions.

However, Map does not replace:

- Input validation.
- Authorization.
- Resource limits.
- Safe serialization.
- Protection against excessive
  user-controlled collection growth.

Unbounded caches can become a
resource-exhaustion concern.

### Accessibility Considerations

Collections used to track selection
must remain synchronized with the
interface's accessible state.

Examples include:

- Checkbox checked states.
- Selected table rows.
- Bookmark button state.
- Selection counts.
- aria-pressed on toggle buttons.

Collection correctness alone does
not guarantee accessible interaction.

---

## 14. Performance Considerations

### 14.1 Big O Notation

Big O notation describes how an
algorithm's resource requirements
grow as input size increases.

Common examples:

- O(1): Constant growth.
- O(n): Linear growth.
- O(n²): Quadratic growth.
- O(log n): Logarithmic growth.

Time complexity is not an exact
measurement of execution duration.

### 14.2 Array Lookup

```typescript
const result = records.find(
  (record) => record.id === id
);
```

In the worst case, find examines
every record.

Time complexity:

```text
O(n)
```

Array.includes has a similar
linear worst-case search.

### 14.3 Map and Set Lookup

```typescript
recordsById.get(id);

selectedIds.has(id);
```

Map and Set commonly provide
approximately constant-time
average lookup behavior in
modern JavaScript engines.

However, ECMAScript only requires
average access time to be sublinear.

Do not describe O(1) as a universal
language-level guarantee.

### 14.4 Complexity Comparison

The following Map and Set estimates
describe common hash-based
implementations.

| Operation | Typical Complexity |
|---|---|
| Array.find | O(n) worst case |
| Array.includes | O(n) worst case |
| Map.get | O(1) average, commonly |
| Map.has | O(1) average, commonly |
| Map.set | O(1) average/amortized, commonly |
| Set.has | O(1) average, commonly |
| Set.add | O(1) average/amortized, commonly |
| Iterate entire Map | O(n) |
| Iterate entire Set | O(n) |
| Copy Map or Set | O(n) under ordinary assumptions |

### 14.5 Nested Array Deduplication

```typescript
const unique = records.filter(
  (record, index, all) =>
    all.findIndex(
      (candidate) =>
        candidate.id === record.id
    ) === index
);
```

For every record, findIndex may
perform another linear search.

Worst-case complexity:

```text
O(n²)
```

### 14.6 Map-Based Deduplication

```typescript
const unique = new Map();

for (const record of records) {
  if (!unique.has(record.id)) {
    unique.set(record.id, record);
  }
}
```

Under typical constant-average-time
collection operations:

```text
Time: O(n)
Additional space: O(u)
```

Where:

- n is the number of input records.
- u is the number of unique identities.

Composite-key construction may
introduce additional string
processing costs.

### 14.7 Repeated Lookup Complexity

Assume:

- n records.
- m independent lookups.

Repeated array search:

```text
O(m × n) worst case
```

Map-based index under common
average-case assumptions:

```text
Index construction: O(n)
Lookups: O(m)
Combined: O(n + m)
```

This can be a substantial algorithmic
improvement for repeated lookups.

It also requires additional memory
for the index.

### 14.8 Index Construction Cost

Constructing a Map is not free.

```typescript
const index = new Map(
  records.map((record) => [
    record.id,
    record,
  ])
);
```

This implementation creates an
intermediate array of entries.

For large inputs, a direct loop
can avoid that intermediate array.

```typescript
const index = new Map();

for (const record of records) {
  index.set(record.id, record);
}
```

Both approaches are useful.

The appropriate choice depends on
readability and measured resource
requirements.

### 14.9 React Collection Copying

```typescript
const next = new Map(previous);
```

Copying a Map requires iterating
its entries.

The same applies to:

```typescript
const next = new Set(previous);
```

An immutable update involving
a large collection may therefore
have a linear copying cost.

For very large frequently updated
state collections, consider:

- More localized state.
- Normalized entities.
- Fine-grained subscriptions.
- Persistent data structures.
- Server-side storage.
- Alternative state architectures.

### 14.10 Memory Retention

```typescript
const cache = new Map();

function cacheRecord(id, record) {
  cache.set(id, record);
}
```

If entries are never removed,
the cache can continue growing.

A reachable Map retains references
to its keys and values.

Possible mitigation strategies:

- Maximum capacity.
- Expiration.
- Explicit cleanup.
- LRU eviction.
- Lifecycle-scoped collections.
- WeakMap when object-associated
  weak retention is appropriate.

### 14.11 WeakMap Is Not a General Cache Replacement

WeakMap cannot be used as an ordinary
string-ID cache.

It also cannot provide enumerable
entries, cache size, or conventional
LRU ordering.

Choose WeakMap when the lifetime
of cached metadata should be
associated with an eligible key.

### 14.12 Benchmarking Lookup Strategies

```typescript
const records = Array.from(
  { length: 100_000 },
  (_, id) => ({
    id,
    name: `Record ${id}`,
  })
);

const lookupIds = [
  100,
  50_000,
  99_999,
  75_000,
];

const arrayStartedAt = performance.now();

for (const id of lookupIds) {
  records.find(
    (record) => record.id === id
  );
}

console.log(
  "Array lookup duration:",
  performance.now() - arrayStartedAt
);

const indexStartedAt = performance.now();

const index = new Map(
  records.map((record) => [
    record.id,
    record,
  ])
);

console.log(
  "Index construction duration:",
  performance.now() - indexStartedAt
);

const mapStartedAt = performance.now();

for (const id of lookupIds) {
  index.get(id);
}

console.log(
  "Map lookup duration:",
  performance.now() - mapStartedAt
);
```

This is an exploratory benchmark,
not a rigorous performance test.

A meaningful benchmark should:

- Consume lookup results.
- Use representative input distributions.
- Include successful and missing lookups.
- Repeat measurements.
- Account for runtime warmup.
- Separate construction and lookup costs.
- Measure memory where relevant.
- Avoid drawing conclusions from
  one execution.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Empty Collections

```javascript
const map = new Map();

const set = new Set();

map.size;

// 0

set.size;

// 0
```

Both are valid collections.

### 15.2 Undefined Values

```javascript
const map = new Map([
  ["theme", undefined],
]);

map.get("theme");

// undefined

map.has("theme");

// true
```

Missing keys and explicitly stored
undefined values must be distinguished
using has.

### 15.3 Null Values

```javascript
const values = new Set([
  null,
  null,
  undefined,
]);

console.log(values.size);

// 2
```

Null and undefined are different
values.

### 15.4 NaN Values

```javascript
const values = new Set([
  NaN,
  NaN,
]);

console.log(values.size);

// 1
```

SameValueZero treats NaN values
as equal.

### 15.5 Positive and Negative Zero

```javascript
const values = new Set([
  +0,
  -0,
]);

console.log(values.size);

// 1
```

### 15.6 Mixed Identifier Types

```javascript
const values = new Set([
  101,
  "101",
]);

console.log(values.size);

// 2
```

If these identifiers represent the
same domain entity, normalize them
at an appropriate application boundary.

### 15.7 Mutating Object Keys

```javascript
const key = {
  id: 101,
};

const map = new Map([
  [key, "Metadata"],
]);

key.id = 202;

map.get(key);

// Metadata
```

Changing an object's properties
does not change its reference identity.

However, mutating identity-related
properties can violate application
assumptions.

### 15.8 Composite Key Collisions

```javascript
const first = `${"a:b"}:${"c"}`;

const second = `${"a"}:${"b:c"}`;
```

Both produce:

```text
a:b:c
```

Use controlled delimiters, structured
encoding, or nested Maps.

### 15.9 Missing Identifiers

```javascript
const records = [
  { name: "Alice" },
  { name: "David" },
];

const unique = new Map(
  records.map((record) => [
    record.id,
    record,
  ])
);
```

Both records use undefined as
their key.

One record replaces the other.

Validate required identity fields
before deduplication.

### 15.10 Updating Existing Entries

```javascript
const map = new Map([
  ["A", 1],
  ["B", 2],
]);

map.set("A", 10);

console.log([...map.keys()]);

// ["A", "B"]
```

Updating does not change the
existing key's position.

### 15.11 Deleting and Reinserting

```javascript
map.delete("A");

map.set("A", 10);

console.log([...map.keys()]);

// ["B", "A"]
```

Reinsertion changes iteration order.

### 15.12 Mutation During Iteration

Map and Set iterators are not
immutable snapshots.

Entries added or removed during
iteration can affect which entries
are visited.

For example, repeatedly deleting
and reinserting the current entry
can create an unexpectedly long
or nonterminating iteration.

Avoid modifying the collection's
membership while iterating unless
the behavior is intentional and
well understood.

### 15.13 Shallow Copy Limitations

```javascript
const original = new Set([
  { id: 101 },
]);

const copy = new Set(original);
```

The Set containers are different.

Their stored object references
remain shared.

### 15.14 Object.freeze Does Not Freeze Map Entries

```javascript
const map = Object.freeze(
  new Map()
);

map.set("theme", "dark");
```

Object.freeze does not prevent
Map.set from modifying the Map's
internal collection data.

The same concern applies to Set.add.

Readonly TypeScript types and
Object.freeze do not automatically
provide deeply immutable collections.

### 15.15 Weak Collection Garbage Collection

Do not write application logic
that assumes a weakly held key
will be collected immediately.

Garbage collection timing is
nondeterministic.

Weak collections are useful for
retention behavior, not predictable
expiration scheduling.

### 15.16 Persistence Failures

Persisted collections can fail to
restore because of:

- Invalid JSON.
- Incorrect entry shapes.
- Missing fields.
- Duplicate keys.
- Unsupported storage versions.
- Storage access errors.

Restoration requires validation
and an explicit recovery policy.

---

## 16. Debugging and Troubleshooting

### 16.1 Common Symptoms

| Symptom | Possible Cause |
|---|---|
| Duplicate objects remain in Set | Different object references |
| Map lookup returns undefined | Missing key or incorrect key type |
| Records unexpectedly disappear | Identity collision |
| Old record is retained | First-wins policy |
| New record replaces old record | Last-wins policy |
| React interface does not update | Collection mutated in place |
| Unexpected record ordering | Insertion-order behavior |
| Persisted collection becomes empty | Incorrect JSON serialization |
| Cache memory grows continuously | Missing eviction or cleanup |
| WeakMap cannot be inspected by iteration | WeakMap is non-enumerable |
| Nested data changes unexpectedly | Shallow collection copy |
| Missing IDs collapse into one record | Undefined identity key |

### 16.2 Inspecting Map Contents

```typescript
console.log(recordsById);

console.table(
  [...recordsById.entries()]
);
```

For named table columns:

```typescript
console.table(
  Array.from(
    recordsById,
    ([id, record]) => ({
      id,
      record,
    })
  )
);
```

### 16.3 Inspecting Set Contents

```typescript
console.log(selectedIds);

console.log([...selectedIds]);

console.log(selectedIds.size);
```

### 16.4 Debugging Reference Identity

```typescript
console.log(first === second);

console.log(Object.is(first, second));
```

For objects, both checks determine
whether the references are identical.

They do not perform deep property
comparison.

### 16.5 Debugging Duplicate Identities

```typescript
const seen = new Set<string>();

for (const result of results) {
  const key = `${result.type}:${result.id}`;

  if (seen.has(key)) {
    console.log("Duplicate identity", key);
  }

  seen.add(key);
}
```

This can reveal overlapping API
pages or identity-normalization
problems.

Avoid logging sensitive identifiers
or records in production environments.

### 16.6 Debugging Key Types

```typescript
console.log({
  id,
  type: typeof id,
  exists: recordsById.has(id),
});
```

A numeric key and a string key
are different Map identities.

### 16.7 Debugging React Updates

Useful breakpoint locations:

- Before a collection is copied.
- After a new entry is inserted.
- Before returning from a state updater.
- Inside a derived transformation.
- Before rendering selected records.

Inspect:

- Previous collection reference.
- Next collection reference.
- Collection size.
- Expected identity.
- Stored value.
- Nested object references.

### 16.8 Debugging Discover Deduplication

Inspect:

1. Number of loaded pages.
2. Total records before deduplication.
3. Constructed composite identities.
4. Duplicate identities encountered.
5. Number of unique Map entries.
6. Output record ordering.
7. Retained record for each duplicate.

This helps distinguish pagination
problems from transformation problems.

### 16.9 Memory Investigation

When investigating a growing cache,
inspect:

- Collection size over time.
- Entry lifetime.
- Cache hit rate.
- Eviction behavior.
- Retained object references.
- Heap snapshots.
- Request completion cleanup.

Do not infer a memory leak solely
from temporary memory growth.

Investigate whether objects remain
reachable after they are no longer
needed.

---

## 17. Automated Testing

The following examples use Vitest.

The utility functions referenced
in these tests correspond to the
illustrative implementations in
this article.

### 17.1 Testing Primitive Deduplication

```typescript
import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

it("removes duplicate primitive values", () => {
  const result = [
    ...new Set([1, 2, 2, 3]),
  ];

  expect(result).toEqual([
    1,
    2,
    3,
  ]);
});
```

### 17.2 Testing Object Reference Identity

```typescript
it("retains distinct object references", () => {
  const first = { id: 101 };

  const second = { id: 101 };

  const result = new Set([
    first,
    second,
  ]);

  expect(result.size).toBe(2);
});
```

### 17.3 Testing Repeated References

```typescript
it("deduplicates repeated references", () => {
  const record = { id: 101 };

  const result = new Set([
    record,
    record,
  ]);

  expect(result.size).toBe(1);
});
```

### 17.4 Testing SameValueZero

```typescript
it("treats NaN values as equal", () => {
  const result = new Set([
    NaN,
    NaN,
  ]);

  expect(result.size).toBe(1);

  expect(result.has(NaN)).toBe(true);
});
```

### 17.5 Testing First-Wins Deduplication

```typescript
it("preserves the first record for an identity", () => {
  const first = {
    id: 101,
    name: "Original",
  };

  const second = {
    id: 101,
    name: "Updated",
  };

  const result = uniqueByFirst(
    [first, second],
    (record) => record.id
  );

  expect(result).toEqual([first]);

  expect(result[0]).toBe(first);
});
```

The toEqual assertion verifies
structural content.

The toBe assertion verifies that
the original object reference was
retained.

### 17.6 Testing Last-Wins Deduplication

```typescript
it("retains the last record for an identity", () => {
  const first = {
    id: 101,
    name: "Original",
  };

  const second = {
    id: 101,
    name: "Updated",
  };

  const result = uniqueByLast(
    [first, second],
    (record) => record.id
  );

  expect(result).toEqual([second]);

  expect(result[0]).toBe(second);
});
```

### 17.7 Testing Output Ordering

```typescript
it("preserves first insertion order with last-wins values", () => {
  const result = uniqueByLast(
    [
      { id: 1, name: "A" },
      { id: 2, name: "B" },
      { id: 1, name: "Updated A" },
    ],
    (record) => record.id
  );

  expect(result).toEqual([
    { id: 1, name: "Updated A" },
    { id: 2, name: "B" },
  ]);
});
```

### 17.8 Testing Composite Identities

```typescript
it("retains records with the same ID from different sources", () => {
  const results = [
    {
      type: "technology",
      id: "101",
    },
    {
      type: "developer",
      id: "101",
    },
  ];

  const unique = uniqueByFirst(
    results,
    (result) =>
      `${result.type}:${result.id}`
  );

  expect(unique).toEqual(results);
});
```

This is particularly relevant to
SignalBoard Discover.

### 17.9 Testing Discover Pagination Deduplication

```typescript
it("removes overlapping results across pages", () => {
  const first = {
    type: "technology",
    id: "101",
  } as const;

  const second = {
    type: "technology",
    id: "102",
  } as const;

  const third = {
    type: "technology",
    id: "103",
  } as const;

  const pages = [
    {
      results: [first, second],
    },
    {
      results: [second, third],
    },
  ];

  expect(
    flattenDiscoverResults(pages)
  ).toEqual([
    first,
    second,
    third,
  ]);
});
```

### 17.10 Testing Empty Inputs

```typescript
it("returns an empty array for empty input", () => {
  expect(
    uniqueByFirst<number, number>(
      [],
      (value) => value
    )
  ).toEqual([]);
});
```

### 17.11 Parameterized Deduplication Tests

```typescript
it.each([
  {
    input: [],
    expected: [],
  },
  {
    input: [1],
    expected: [1],
  },
  {
    input: [1, 1, 1],
    expected: [1],
  },
  {
    input: [1, 2, 3],
    expected: [1, 2, 3],
  },
  {
    input: [3, 1, 3, 2],
    expected: [3, 1, 2],
  },
])(
  "deduplicates $input",
  ({ input, expected }) => {
    expect(
      [...new Set(input)]
    ).toEqual(expected);
  }
);
```

This applies parameterized testing
and equivalence partitioning.

### 17.12 Testing Grouping

```typescript
it("groups records by language", () => {
  const repositories = [
    {
      id: 1,
      language: "TypeScript",
    },
    {
      id: 2,
      language: "JavaScript",
    },
    {
      id: 3,
      language: "TypeScript",
    },
  ];

  const groups = groupBy(
    repositories,
    (record) => record.language
  );

  expect(
    groups.get("TypeScript")
  ).toEqual([
    repositories[0],
    repositories[2],
  ]);

  expect(
    groups.get("JavaScript")
  ).toEqual([
    repositories[1],
  ]);

  expect(groups.size).toBe(2);
});
```

### 17.13 Testing Frequency Counting

```typescript
it("counts occurrences by key", () => {
  const counts = countBy(
    ["React", "Vue", "React"],
    (value) => value
  );

  expect(counts.get("React")).toBe(2);

  expect(counts.get("Vue")).toBe(1);

  expect(counts.has("Angular")).toBe(false);
});
```

### 17.14 Testing Missing and Undefined Values

```typescript
it("distinguishes missing keys from undefined values", () => {
  const map = new Map<
    string,
    undefined
  >();

  map.set("existing", undefined);

  expect(map.get("existing"))
    .toBeUndefined();

  expect(map.get("missing"))
    .toBeUndefined();

  expect(map.has("existing"))
    .toBe(true);

  expect(map.has("missing"))
    .toBe(false);
});
```

### 17.15 Testing Immutable Set Updates

Extract a pure transformation:

```typescript
function toggleSelection<T>(
  previous: ReadonlySet<T>,
  value: T
): Set<T> {
  const next = new Set(previous);

  if (next.has(value)) {
    next.delete(value);
  } else {
    next.add(value);
  }

  return next;
}
```

Test:

```typescript
it("returns a new Set without mutating the previous Set", () => {
  const previous = new Set([1, 2]);

  const next = toggleSelection(
    previous,
    3
  );

  expect(next).not.toBe(previous);

  expect([...previous]).toEqual([
    1,
    2,
  ]);

  expect([...next]).toEqual([
    1,
    2,
    3,
  ]);
});
```

### 17.16 Testing Removal Through Toggle

```typescript
it("removes an already selected value", () => {
  const previous = new Set([1, 2]);

  const next = toggleSelection(
    previous,
    2
  );

  expect(next.has(2)).toBe(false);

  expect(previous.has(2)).toBe(true);
});
```

### 17.17 Testing Set Equality

```typescript
it("compares membership independently of insertion order", () => {
  expect(
    setsEqual(
      new Set([1, 2, 3]),
      new Set([3, 2, 1])
    )
  ).toBe(true);
});
```

### 17.18 Testing Serialization

```typescript
it("restores JSON-compatible Map entries", () => {
  const original = new Map([
    ["101", "Alice"],
    ["102", "David"],
  ]);

  const serialized = JSON.stringify(
    [...original.entries()]
  );

  const restored = new Map(
    JSON.parse(serialized)
  );

  expect(
    [...restored.entries()]
  ).toEqual(
    [...original.entries()]
  );
});
```

Production restoration tests should
also verify malformed and unsupported
data.

### 17.19 Testing In-Flight Deduplication

```typescript
it("shares an in-flight request for the same key", async () => {
  let resolve!: (value: string) => void;

  const pending = new Promise<string>(
    (resolvePromise) => {
      resolve = resolvePromise;
    }
  );

  const load = vi.fn(
    (_key: string) => pending
  );

  const registry =
    createRequestRegistry(load);

  const first = registry.get("101");

  const second = registry.get("101");

  expect(first).toBe(second);

  await Promise.resolve();

  expect(load).toHaveBeenCalledTimes(1);

  resolve("Result");

  await expect(first).resolves.toBe(
    "Result"
  );

  await expect(second).resolves.toBe(
    "Result"
  );
});
```

A separate test should verify that
settled entries are removed and
subsequent requests can start new work.

### 17.20 Testing LRU Eviction

```typescript
it("evicts the least recently used entry", () => {
  const cache = new LruCache<
    string,
    number
  >(2);

  cache.set("A", 1);

  cache.set("B", 2);

  cache.get("A");

  cache.set("C", 3);

  expect(cache.has("A")).toBe(true);

  expect(cache.has("B")).toBe(false);

  expect(cache.has("C")).toBe(true);

  expect(cache.size).toBe(2);
});
```

### 17.21 Testing Invalid Cache Capacity

```typescript
it.each([
  0,
  -1,
  1.5,
  NaN,
  Infinity,
])(
  "rejects invalid capacity %s",
  (capacity) => {
    expect(
      () => new LruCache(capacity)
    ).toThrow(RangeError);
  }
);
```

### 17.22 Testing Guidelines

- Verify identity semantics.
- Verify first-wins and last-wins policies.
- Verify output ordering.
- Verify empty collections.
- Verify duplicate primitive values.
- Verify duplicate object identities.
- Verify composite-key behavior.
- Verify missing-key behavior.
- Verify immutable updates.
- Verify nested reference behavior.
- Verify serialization.
- Verify cache cleanup.
- Verify eviction policies.
- Avoid nondeterministic garbage
  collection timing assertions.

These tests are educational examples.

They have not been executed against
the current SignalBoard repository.

---

## 18. Professional Use Cases

### 18.1 Multi-Source Search

Search applications may combine
results from multiple APIs.

Map-based composite identities can
prevent unrelated records from
overwriting one another.

Deduplication is especially useful
when paginated results overlap.

### 18.2 Data Tables

Set can track selected row IDs.

```typescript
const selectedRows = new Set<string>();
```

This supports:

- Individual row selection.
- Bulk selection.
- Selection counts.
- Bulk deletion.
- Exporting selected records.

### 18.3 E-Commerce

Map can associate product identifiers
with shopping cart entries.

Set can track:

- Favorite product IDs.
- Selected product filters.
- Recently encountered categories.
- Applied unique promotion identifiers.

Business validation must still
determine whether those operations
are permitted.

### 18.4 Dashboards and Analytics

Map supports:

- Frequency counting.
- Category grouping.
- Aggregation.
- Chart data preparation.
- Entity indexing.
- Joining related datasets.

### 18.5 Sports Analytics

Consider player records and
historical game statistics.

```typescript
const playersById = new Map(
  players.map((player) => [
    player.id,
    player,
  ])
);
```

Statistics records can retrieve
associated player metadata using
the player identifier.

Set can collect unique:

- Team IDs.
- Player IDs.
- Seasons.
- Game IDs.
- Competition identifiers.

Map can group statistics by:

- Player.
- Team.
- Season.
- Opponent.
- Position.

For large historical datasets,
PostgreSQL should generally perform
filtering, joins, and aggregation
when appropriate.

In-memory collections remain useful
for transforming reasonably sized
query results.

### 18.6 Data Import Validation

```typescript
const importedIds = new Set<string>();

for (const record of records) {
  if (importedIds.has(record.id)) {
    // Report duplicate identity.
  }

  importedIds.add(record.id);
}
```

This detects duplicate identities
within the current import collection.

Database uniqueness constraints
remain necessary when uniqueness
must be enforced across concurrent
imports or persistent records.

### 18.7 Comparing Permissions

Set operations can compare required
and available permissions.

```typescript
const required = new Set([
  "read",
  "write",
]);

const available = new Set([
  "read",
  "write",
  "delete",
]);

const allowed = isSubset(
  required,
  available
);
```

This can support application logic.

Security-sensitive authorization
must be enforced by a trusted
server, not merely by frontend
membership checks.

### 18.8 Request Coordination

Map can associate a request identity
with its pending Promise.

This prevents unnecessary duplicate
work within the registry's scope.

### 18.9 Object Metadata

WeakMap can associate metadata with
objects without requiring additional
properties on those objects.

Examples:

- DOM element metadata.
- Object-specific calculation caches.
- Library-managed internal state.

### 18.10 Graph Traversal

Set and WeakSet can track visited
nodes or object references.

This prevents repeated processing
and can help avoid infinite traversal
through cyclic structures.

### Transferable Engineering Principle

Before selecting a collection,
determine:

1. What represents logical identity?
2. Are duplicate values meaningful?
3. Is membership testing required?
4. Are associated values required?
5. Does ordering matter?
6. Must records be retrieved repeatedly?
7. Will the collection be persisted?
8. Will React observe collection updates?
9. How large can the collection become?
10. How long should references be retained?
11. Is the data already indexed by a database?
12. What duplicate-resolution policy is required?

The correct collection depends on
the engineering problem.

---

## 19. Interview Preparation

### Question 1 — What is a Map?

<details>
<summary>View answer</summary>

Map is a JavaScript collection
that associates unique keys with
values.

It supports arbitrary JavaScript
key types and insertion-order
iteration.

</details>

### Question 2 — What is a Set?

<details>
<summary>View answer</summary>

Set is a JavaScript collection
of unique values.

It supports membership testing
and insertion-order iteration.

</details>

### Question 3 — What is the difference between Map and Object?

<details>
<summary>View answer</summary>

Map supports arbitrary key types,
explicit collection methods,
direct iteration, and a size
property.

Objects represent named properties
and structured records using string
or symbol property keys.

Objects also integrate naturally
with JSON serialization.

</details>

### Question 4 — What is the difference between Set and Array?

<details>
<summary>View answer</summary>

Set enforces value uniqueness and
provides membership testing through
has.

Array supports duplicate values,
numeric indexing, sorting, and
array transformation methods.

</details>

### Question 5 — How do Map and Set determine equality?

<details>
<summary>View answer</summary>

They use SameValueZero semantics.

NaN equals NaN, positive and negative
zero are treated as equal, and
objects are compared by reference
identity.

</details>

### Question 6 — Why does Set not remove duplicate objects with identical properties?

<details>
<summary>View answer</summary>

Objects are compared by reference
identity rather than structural
property equality.

Two separately created objects
remain different values even when
their properties match.

Use a domain identifier for
property-based deduplication.

</details>

### Question 7 — Does Map preserve insertion order?

<details>
<summary>View answer</summary>

Yes.

Updating an existing key preserves
its original position.

Deleting and reinserting a key
moves it to the end.

</details>

### Question 8 — What is the difference between Map.get and Map.has?

<details>
<summary>View answer</summary>

get retrieves the associated value.

has determines whether the key exists.

A stored undefined value and a
missing key both produce undefined
from get, but has distinguishes them.

</details>

### Question 9 — Is Map lookup guaranteed to be O(1)?

<details>
<summary>View answer</summary>

No.

Common hash-based implementations
provide approximately constant-time
average lookup.

ECMAScript requires average access
times that are sublinear, but it
does not mandate O(1) lookup or
a particular implementation.

</details>

### Question 10 — What is a composite identifier?

<details>
<summary>View answer</summary>

A composite identifier combines
multiple identity properties to
identify a logical entity.

For example, combining source type
and record ID prevents unrelated
records from different sources
from sharing the same identity.

</details>

### Question 11 — What is first-wins deduplication?

<details>
<summary>View answer</summary>

First-wins deduplication retains
the first encountered record for
each logical identity.

Later duplicates are ignored.

</details>

### Question 12 — What is last-wins deduplication?

<details>
<summary>View answer</summary>

Last-wins deduplication replaces
an existing record whenever another
record with the same identity
is encountered.

With Map, updating the value does
not automatically change the key's
original insertion position.

</details>

### Question 13 — Why can Map improve repeated lookup performance?

<details>
<summary>View answer</summary>

An array search may inspect many
records for every lookup.

A Map index organizes records by
key and can provide efficient
repeated retrieval.

Building the index introduces
initial processing and memory
costs.

</details>

### Question 14 — What is WeakMap?

<details>
<summary>View answer</summary>

WeakMap associates eligible keys
with values without strongly
retaining those keys.

It is useful for object-associated
metadata and certain identity-based
caches.

It does not support enumeration
or a size property.

</details>

### Question 15 — Why does WeakMap not support iteration?

<details>
<summary>View answer</summary>

Enumeration could expose collection
contents that depend on nondeterministic
garbage collection behavior.

WeakMap intentionally does not
provide enumerable key collections.

</details>

### Question 16 — What is WeakSet?

<details>
<summary>View answer</summary>

WeakSet tracks eligible values
without strongly retaining them.

It is commonly used to track object
membership or visited references.

It does not provide enumeration
or collection size.

</details>

### Question 17 — How do you update a Map or Set in React state?

<details>
<summary>View answer</summary>

Create a new collection from the
previous collection, modify the
new collection, and return its
new reference.

Use a functional state updater
when the next value depends on
previous state.

</details>

### Question 18 — Does new Map(previousMap) perform a deep copy?

<details>
<summary>View answer</summary>

No.

It creates a new Map container,
but object keys and values retain
their existing references.

Nested objects must be copied
separately when immutable updates
require it.

</details>

### Question 19 — How do you serialize Map and Set to JSON?

<details>
<summary>View answer</summary>

Convert Map entries or Set values
into JSON-compatible arrays.

Serialize those arrays using
JSON.stringify.

Validate the parsed representation
before reconstructing the collection.

</details>

### Question 20 — What is the difference between Record and Map?

<details>
<summary>View answer</summary>

Record is a TypeScript utility
type describing an object shape.

Map is a runtime JavaScript
collection.

Record does not provide runtime
collection methods.

</details>

### Question 21 — What is a Set intersection?

<details>
<summary>View answer</summary>

An intersection contains values
that are present in both input
collections.

It is useful for comparing
permissions, filters, selections,
and shared identifiers.

</details>

### Question 22 — Can Map cause memory retention problems?

<details>
<summary>View answer</summary>

Yes.

A reachable Map strongly retains
its keys and values.

An unbounded cache can retain
objects that are no longer needed.

Capacity limits, expiration, and
explicit cleanup can control
retention.

</details>

### Question 23 — How can Map be used for request deduplication?

<details>
<summary>View answer</summary>

Associate each request identity
with its pending Promise.

Subsequent requests for the same
identity reuse the existing Promise.

Remove the entry after settlement.

</details>

### Question 24 — Why might a Set be preferable for tracking selected rows?

<details>
<summary>View answer</summary>

Selection is a membership problem.

A Set prevents duplicate selected
identifiers and provides explicit
add, delete, and has operations.

</details>

### Question 25 — Does Object.freeze make a Map immutable?

<details>
<summary>View answer</summary>

No.

Object.freeze affects ordinary
object properties.

It does not prevent Map.set,
Map.delete, or Map.clear from
changing internal collection entries.

</details>

---

## 20. Independent Practice Exercises

### Exercise 1 — Primitive Deduplication

Given:

```typescript
const values = [
  5,
  2,
  5,
  3,
  2,
  8,
  8,
];
```

Requirements:

- Remove duplicates.
- Preserve first insertion order.
- Use Set.
- Return an array.

### Exercise 2 — Object Deduplication

Given:

```typescript
const developers = [
  { id: 1, name: "Alice" },
  { id: 2, name: "David" },
  { id: 1, name: "Alice Updated" },
  { id: 3, name: "Sarah" },
];
```

Implement:

- First-wins deduplication.
- Last-wins deduplication.
- Last-occurrence ordering.

Explain the differences between
their outputs.

### Exercise 3 — Composite Identities

Create records representing:

- Technology stories.
- Developers.
- Locations.

Include identical IDs across
different categories.

Implement a deduplication strategy
that preserves distinct domain
entities.

### Exercise 4 — Grouping

Given repository records containing
language and star-count properties,
group them by language.

Requirements:

- Use Map.
- Preserve the original records.
- Handle missing languages.
- Return grouped records.
- Add automated tests.

### Exercise 5 — Frequency Counting

Given a collection of technology
names, calculate the number of
occurrences of each technology.

Convert the resulting Map into
chart-compatible records.

### Exercise 6 — Set Operations

Given:

```typescript
const frontend = new Set([
  "JavaScript",
  "TypeScript",
  "React",
  "Vue",
]);

const backend = new Set([
  "JavaScript",
  "TypeScript",
  "Python",
  "SQL",
]);
```

Calculate:

- Union.
- Intersection.
- Frontend-only technologies.
- Backend-only technologies.
- Symmetric difference.

Implement both manual and native
Set composition versions where
supported.

### Exercise 7 — Indexed Record Lookup

Create 10,000 developer records.

Implement:

- Repeated Array.find lookups.
- A Map-based index.
- Repeated Map.get lookups.

Measure index construction separately
from lookup duration.

Explain the time and memory trade-offs.

### Exercise 8 — React Selection State

Create a React component containing
a list of selectable records.

Requirements:

- Store selected IDs in a Set.
- Toggle individual selections.
- Display the selected count.
- Support clearing selections.
- Do not mutate previous state.
- Preserve accessible checkbox state.

### Exercise 9 — Immutable Bookmark Collection

Implement bookmark operations using
a Map.

Requirements:

- Add a bookmark.
- Remove a bookmark.
- Check bookmark membership.
- Update bookmark metadata.
- Preserve previous collection state.
- Prevent identity collisions.
- Test no-op operations.

### Exercise 10 — Persistent Collections

Implement serialization and
restoration for a Map of bookmarks.

Requirements:

- Versioned representation.
- Runtime schema validation.
- Invalid JSON handling.
- Duplicate identity policy.
- Unsupported version handling.
- Empty storage handling.

### Exercise 11 — In-Flight Request Registry

Implement a Map-based request registry.

Requirements:

- Identical keys share pending work.
- Different keys start independent work.
- Fulfilled entries are removed.
- Rejected entries are removed.
- Synchronous loader exceptions
  become Promise rejections.
- Add deterministic tests.

### Exercise 12 — Sports Analytics

Given player and game statistics
collections:

- Build a player index.
- Group statistics by player ID.
- Collect unique team IDs.
- Calculate game counts per player.
- Identify missing player references.
- Convert summaries into arrays.

Explain which operations should
instead be performed in PostgreSQL
when processing a large historical
dataset.

### Exercise 13 — WeakMap Metadata

Create a WeakMap that associates
metadata with objects.

Requirements:

- Add metadata.
- Retrieve metadata.
- Check membership.
- Remove metadata.
- Explain why enumeration is unavailable.

Do not rely on deterministic
garbage collection timing.

### Exercise 14 — Bounded LRU Cache

Implement a Map-based LRU cache.

Requirements:

- Configurable maximum capacity.
- Add entries.
- Retrieve entries.
- Update recency.
- Evict the least recently used entry.
- Validate capacity.
- Test eviction order.

These exercises are available for
future independent revision.

They are not prerequisites for
continuing through the handbook.

---

## 21. Key Takeaways

1. Map stores unique keys associated
   with values.

2. Set stores unique values.

3. Map supports arbitrary JavaScript
   key types.

4. Map and Set use SameValueZero
   equality semantics.

5. Objects are compared by reference
   identity.

6. Reference identity and domain
   identity are different concepts.

7. Set does not automatically remove
   structurally identical objects.

8. Map can deduplicate records using
   application-defined identifiers.

9. Composite identifiers prevent
   collisions across different
   entity categories.

10. First-wins and last-wins are
    explicit duplicate-resolution
    policies.

11. Duplicate resolution and output
    ordering are separate decisions.

12. Map and Set preserve insertion
    order.

13. Updating an existing Map key
    does not move its position.

14. Deleting and reinserting an entry
    changes its position.

15. Map.get retrieves a value.

16. Map.has determines key existence.

17. Set.has performs membership
    testing.

18. Map and Set use size rather
    than length.

19. Map supports grouping, indexing,
    and frequency counting.

20. Set supports union, intersection,
    difference, and membership
    comparisons.

21. Efficient repeated lookups can
    justify the cost of building
    an index.

22. Map and Set lookup complexity
    is not universally guaranteed
    to be O(1).

23. Map and Set are mutable by default.

24. React collection updates should
    preserve previous state.

25. Collection copies are shallow
    unless nested values are copied
    separately.

26. Derived indexes do not necessarily
    require separate state.

27. JSON serialization requires
    explicit collection conversion.

28. Persisted data requires runtime
    validation.

29. WeakMap supports weakly held
    key associations.

30. WeakSet supports weakly held
    membership.

31. Weak collections are not
    enumerable.

32. Ordinary Maps can retain objects
    and require cache lifecycle
    management.

33. Map-based request registries
    can deduplicate pending work.

34. Large database workloads should
    not automatically be moved into
    JavaScript memory.

35. The collection should express
    the engineering requirement.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Promises](promises.md)
- [Async/Await](async-await.md)
- [Event Loop](event-loop.md)
- [Asynchronous Concurrency](asynchronous-concurrency.md)
- [Array Transformations](array-transformations.md)
- [Immutability](immutability.md)
- [Pure Functions](pure-functions.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Utility Types](../typescript/utility-types.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Type Assertion](../typescript/type-assertions.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Derived State](../react/derived-state.md)
- [Memoization](../react/memoization.md)
- [Custom Hooks](../react/custom-hooks.md)

### TanStack Query

- `../tanstack-query/query-keys.md`
- `../tanstack-query/caching-and-freshness.md`
- `../tanstack-query/infinite-queries.md`
- `../tanstack-query/independent-queries.md`

### Architecture

- `../architecture/abstraction.md`
- `../architecture/single-responsibility.md`
- `../architecture/separation-of-concerns.md`

### State Management

- `../state-management/state-ownership.md`
- `../state-management/state-persistence.md`
- `../state-management/state-selectors.md`
- `../state-management/data-versioning-and-migration.md`

### API Engineering

- `../api-engineering/runtime-validation.md`
- `../api-engineering/response-normalization.md`

### Testing

- `../testing/parameterized-testing.md`
- `../testing/equivalence-partitioning.md`
- `../testing/boundary-value-analysis.md`
- `../testing/regression-testing.md`

### SignalBoard Architecture

- [Independent Discover Queries](../../adr/0002-independent-discover-queries.md)

Planned article paths will become
clickable links as the corresponding
articles are completed.

---

## 23. Official Documentation

### JavaScript Collections

- [MDN — Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
- [MDN — Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
- [MDN — WeakMap](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap)
- [MDN — WeakSet](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet)
- [MDN — Keyed Collections](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections)
- [MDN — Equality Comparisons and Sameness](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness)

### Grouping and Set Operations

- [MDN — Map.groupBy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/groupBy)
- [MDN — Object.groupBy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy)
- [MDN — Set.union](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/union)
- [MDN — Set.intersection](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/intersection)
- [MDN — Set.difference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/difference)
- [MDN — Set.symmetricDifference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/symmetricDifference)
- [MDN — Set.isSubsetOf](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/isSubsetOf)

### Serialization and Memory

- [MDN — JSON.stringify](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify)
- [MDN — Object.fromEntries](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries)
- [MDN — structuredClone](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone)
- [MDN — Memory Management](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management)

### React

- [React — useState](https://react.dev/reference/react/useState)
- [React — useMemo](https://react.dev/reference/react/useMemo)
- [React — Updating Objects in State](https://react.dev/learn/updating-objects-in-state)
- [React — Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)
- [React — Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [React — Rendering Lists](https://react.dev/learn/rendering-lists)

### TypeScript

- [TypeScript — Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript — Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript — lib Configuration](https://www.typescriptlang.org/tsconfig/lib.html)

### Language Specification

- [ECMAScript — Keyed Collections](https://tc39.es/ecma262/multipage/keyed-collections.html)

### Automated Testing

- [Vitest — Expect API](https://vitest.dev/api/expect)
- [Vitest — Test API](https://vitest.dev/api/test)
- [Vitest — Mocking](https://vitest.dev/guide/mocking)

---

## Article Review Checklist

- [x] Map defined.
- [x] Set defined.
- [x] Collection methods documented.
- [x] Map and Object compared.
- [x] Set and Array compared.
- [x] SameValueZero explained.
- [x] Reference identity explained.
- [x] Domain identity explained.
- [x] Insertion order documented.
- [x] Primitive deduplication documented.
- [x] Object deduplication documented.
- [x] First-wins policy explained.
- [x] Last-wins policy explained.
- [x] Composite identifiers documented.
- [x] Nested Maps documented.
- [x] Grouping patterns provided.
- [x] Frequency counting documented.
- [x] Set composition operations documented.
- [x] Modern grouping methods documented.
- [x] TypeScript generics applied.
- [x] ReadonlyMap and ReadonlySet explained.
- [x] Record indexing documented.
- [x] In-memory joins explained.
- [x] In-flight request registry documented.
- [x] LRU cache example provided.
- [x] WeakMap documented.
- [x] WeakSet documented.
- [x] Memory retention explained.
- [x] Immutable React updates documented.
- [x] Serialization and restoration documented.
- [x] Runtime validation discussed.
- [x] SignalBoard applications identified.
- [x] Execution flow diagrams provided.
- [x] Architectural alternatives compared.
- [x] Performance considerations documented.
- [x] Edge cases documented.
- [x] Debugging strategies provided.
- [x] Automated testing examples provided.
- [x] Professional use cases documented.
- [x] Interview preparation included.
- [x] Independent exercises included.
- [x] Related engineering patterns identified.
- [x] Official documentation references provided.
- [ ] Exact SignalBoard source references verified.
- [ ] Exact SignalBoard test references verified.
- [ ] Illustrative implementations executed and verified.
- [ ] Official documentation links verified.
- [ ] Final technical review completed.

---

[Return to Handbook Home](../README.md)

[View Engineering Pattern Index](../engineering-pattern-index.md)

[View Engineering Knowledge Inventory](../knowledge-inventory.md)

[View Handbook Roadmap](../roadmap.md)
