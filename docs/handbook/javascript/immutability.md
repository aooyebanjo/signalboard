
# Immutability

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Data Management and Language Fundamentals |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Implemented |
| Documentation Status | Draft |
| Applicable Features | Technology, Developers, Locations, Analytics, Discover |
| Future Applications | Bookmarks, Dashboard |
| Applicable Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query |
| Source Verification | Pending |
| Keywords | immutability, mutation, references, shallow copy, deep copy, structural sharing, Object.freeze, structuredClone, Immer |

---

# Part A — Quick Engineering Reference

## 1. Definition

Immutability is the practice of treating existing values and data
structures as unchangeable.

Instead of modifying an existing object or array, an immutable
update produces a new version containing the required changes
while preserving the original version.

Mutation changes an existing data structure.

Immutability creates a new representation of that data structure
when a change is required.

### Mutable update

```javascript
const user = {
  name: "Alex",
  age: 30,
};

user.age = 31;
```

The existing object has been modified.

### Immutable update

```javascript
const user = {
  name: "Alex",
  age: 30,
};

const updatedUser = {
  ...user,
  age: 31,
};
```

The original object remains unchanged.

```javascript
console.log(user.age);
// 30

console.log(updatedUser.age);
// 31

console.log(user === updatedUser);
// false
```

Immutability is not about preventing an application from changing.

It is about controlling how changes are represented and ensuring
that existing data is not unintentionally modified.

---

## 2. Problem Statement

JavaScript objects and arrays are mutable by default.

Multiple parts of an application can hold references to the same
object.

When one part modifies that object, other parts can observe the
change unexpectedly.

```javascript
const original = {
  name: "SignalBoard",
  stars: 100,
};

const repository = original;

repository.stars = 200;

console.log(original.stars);
// 200
```

Both variables refer to the same object.

This behavior can introduce problems involving:

- Unexpected changes to application state.
- React components failing to update as expected.
- Corrupted cached data.
- Unpredictable function behavior.
- Incorrect memoization.
- Difficult debugging.
- Inconsistent application snapshots.
- Broken undo and redo functionality.
- Unexpected changes across components.

These problems become more significant as applications grow and
data is shared across multiple components, hooks, services,
utilities, and state management systems.

Immutability provides a predictable approach to representing
changes without modifying existing shared data.

---

## 3. When to Use Immutability

Use immutable updates when working with:

- React state.
- React props.
- TanStack Query cached data.
- Redux or Zustand state.
- Shared application state.
- Domain model transformations.
- Derived data.
- Optimistic updates.
- Undo and redo functionality.
- Historical application snapshots.
- Reusable pure functions.
- Memoized calculations.
- Data passed between application layers.

Immutability is particularly important when data is owned by
another part of the application or when reference identity is
used to detect changes.

It is not necessary to prohibit every form of local mutation.

A newly created, privately owned object can often be safely
modified while constructing a result.

---

## 4. Quick Implementation

### 4.1 Updating an Object

```typescript
const repository = {
  id: 1,
  name: "SignalBoard",
  stars: 100,
};

const updatedRepository = {
  ...repository,
  stars: 150,
};
```

The spread operator copies the object's own enumerable properties
into a new object.

The stars property is subsequently replaced.

Property order matters:

```typescript
const updatedRepository = {
  stars: 150,
  ...repository,
};
```

In this version, repository.stars overwrites the value 150.

### 4.2 Adding an Array Element

```typescript
const technologies = ["React", "Vue"];

const updatedTechnologies = [
  ...technologies,
  "Next.js",
];
```

### 4.3 Removing an Array Element

```typescript
const technologies = [
  "React",
  "Vue",
  "Next.js",
];

const updatedTechnologies = technologies.filter(
  (technology) => technology !== "Vue"
);
```

### 4.4 Updating an Array Element

```typescript
const repositories = [
  { id: 1, stars: 100 },
  { id: 2, stars: 200 },
];

const updatedRepositories = repositories.map(
  (repository) =>
    repository.id === 1
      ? { ...repository, stars: 150 }
      : repository
);
```

### 4.5 Updating Nested Objects

```typescript
const developer = {
  id: 1,
  profile: {
    username: "octocat",
    location: "United States",
  },
};

const updatedDeveloper = {
  ...developer,
  profile: {
    ...developer.profile,
    location: "Canada",
  },
};
```

Every object along the modified path must be copied.

### 4.6 Sorting Without Mutation

```typescript
const numbers = [30, 10, 20];

const sorted = numbers.toSorted(
  (a, b) => a - b
);
```

Alternative for environments without toSorted():

```typescript
const sorted = [...numbers].sort(
  (a, b) => a - b
);
```

Sorting the newly created array does not reorder the original.

### 4.7 Mutable and Immutable Array Operations

| Requirement | Mutating Operation | Non-mutating Alternative |
|---|---|---|
| Append | push() | Spread or concat() |
| Prepend | unshift() | Spread |
| Remove last | pop() | slice(0, -1) |
| Remove first | shift() | slice(1) |
| Insert or remove | splice() | toSpliced() |
| Replace element | Direct assignment | with() or map() |
| Sort | sort() | toSorted() |
| Reverse | reverse() | toReversed() |
| Fill | fill() | Copy first, then fill() |
| Remove matching records | splice() | filter() |

Non-mutating array methods generally produce shallow copies.

They do not automatically clone nested objects.

---

## 5. SignalBoard Implementation

The following examples illustrate immutability patterns relevant
to SignalBoard.

They are educational implementations rather than verified
verbatim copies of the repository.

### 5.1 Technology

Hacker News responses are transformed into application-specific
story models.

```typescript
const stories = upstreamStories.map((story) => ({
  id: story.id,
  title: story.title,
  score: story.score,
  author: story.by,
}));
```

The external response remains unchanged.

The application creates new domain objects rather than modifying
provider-owned data.

This supports the adapter pattern and separation of concerns.

### 5.2 Developers

Developer repository statistics may require sorting repositories
by popularity or recent activity.

```typescript
const popularRepositories = repositories.toSorted(
  (a, b) => b.stars - a.stars
);
```

The original repository ordering remains available.

This matters when the same collection is used by multiple
consumers, such as:

- Repository lists.
- Developer insights.
- Popular repository rankings.
- Recently updated repository summaries.

Each consumer can derive its own representation without
unexpectedly changing another consumer's data.

### 5.3 Locations

Geocoding results can be normalized into new location models.

```typescript
const locations = response.results.map((location) => ({
  id: location.place_id,
  name: location.formatted,
  latitude: location.lat,
  longitude: location.lon,
}));
```

The transformation does not modify the external API response.

### 5.4 Analytics

Analytics components can derive chart datasets from existing
application data.

```typescript
const chartData = statistics.map((item) => ({
  name: item.category,
  value: item.total,
}));
```

The presentation-specific dataset is separate from the original
domain data.

Different charts can therefore consume different transformations
of the same underlying information.

### 5.5 Discover

Discover combines and deduplicates paginated search results.

An illustrative implementation is:

```typescript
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

The function mutates a newly created Map internally.

However, it does not mutate the original pages or their results.

This demonstrates an important distinction:

Local mutation can be compatible with an externally immutable
transformation.

The returned array is new, but its result objects are shared
with the original pages.

Those objects must still be treated as immutable.

### 5.6 Future Bookmarks Feature

Bookmarks will require operations such as:

- Adding a bookmark.
- Removing a bookmark.
- Updating bookmark information.
- Preventing duplicate bookmarks.
- Filtering bookmarks.
- Sorting bookmarks.
- Clearing bookmarks.
- Restoring persisted state.

An illustrative immutable removal operation is:

```typescript
function removeBookmark(
  bookmarks: readonly Bookmark[],
  key: string
): Bookmark[] {
  return bookmarks.filter(
    (bookmark) => bookmark.key !== key
  );
}
```

Immutable operations will help establish predictable state
management regardless of the eventual state management library.

The final Bookmarks architecture has not yet been selected.

### 5.7 Source Reference Areas

| Feature | Source Area | Relevant Pattern |
|---|---|---|
| Technology | features/stories/ | Response normalization |
| Developers | features/developers/ | Sorting and aggregation |
| Locations | features/locations/ | Response normalization |
| Analytics | features/analytics/ | Derived chart datasets |
| Discover | features/discover/utils/flatten-discover-results.ts | Local mutation and immutable output |
| Bookmarks | Planned | Shared state updates |

Exact implementation details and associated tests must be
verified during the final handbook review.

---

## 6. Common Mistakes

### 6.1 Assuming const Makes an Object Immutable

```javascript
const user = {
  name: "Alex",
};

user.name = "Sam";
```

This is valid JavaScript.

const prevents reassignment of the variable binding.

It does not prevent modification of the referenced object.

The following is prohibited:

```javascript
user = {
  name: "Sam",
};
```

### 6.2 Confusing Assignment with Copying

Incorrect:

```typescript
const copiedRepository = repository;

copiedRepository.stars = 200;
```

Both variables refer to the same object.

Correct:

```typescript
const copiedRepository = {
  ...repository,
  stars: 200,
};
```

### 6.3 Assuming Object Spread Creates a Deep Copy

```typescript
const original = {
  profile: {
    name: "Alex",
  },
};

const copied = {
  ...original,
};

copied.profile.name = "Sam";

console.log(original.profile.name);
// "Sam"
```

The outer object was copied.

The nested profile object was not copied.

Correct:

```typescript
const copied = {
  ...original,
  profile: {
    ...original.profile,
    name: "Sam",
  },
};
```

### 6.4 Copying an Array but Mutating Its Elements

Incorrect:

```typescript
const updated = [...repositories];

updated[0].stars = 500;
```

The array is new, but the first repository object is shared.

Correct:

```typescript
const updated = repositories.map(
  (repository, index) =>
    index === 0
      ? { ...repository, stars: 500 }
      : repository
);
```

### 6.5 Mutating React State

Incorrect:

```tsx
function addBookmark(bookmark: Bookmark) {
  bookmarks.push(bookmark);

  setBookmarks(bookmarks);
}
```

The original state array has been modified.

React receives the same array reference.

Correct:

```tsx
function addBookmark(bookmark: Bookmark) {
  setBookmarks((previous) => [
    ...previous,
    bookmark,
  ]);
}
```

### 6.6 Mutating TanStack Query Cached Data

Incorrect:

```typescript
const repositories = queryClient.getQueryData<
  Repository[]
>(["repositories", username]);

repositories?.push(newRepository);
```

This modifies the cached data directly without using the
appropriate cache update mechanism.

Correct:

```typescript
queryClient.setQueryData<Repository[]>(
  ["repositories", username],
  (previous) => [
    ...(previous ?? []),
    newRepository,
  ]
);
```

### 6.7 Deep Cloning Everything

```typescript
const updatedState = structuredClone(state);

updatedState.profile.name = "Sam";
```

This can produce the correct data for supported structures.

However, it unnecessarily clones unrelated parts of the state
when only one nested property needs to change.

Prefer targeted copying when appropriate.

### 6.8 Assuming Object.freeze() Is Deep

```typescript
const user = Object.freeze({
  profile: {
    name: "Alex",
  },
});

user.profile.name = "Sam";
```

The nested object remains mutable.

Object.freeze() only freezes the supplied object's own properties.

### 6.9 Using JSON Serialization as a Universal Clone

```typescript
const copied = JSON.parse(
  JSON.stringify(original)
);
```

This approach can lose information, change data types, or fail
for unsupported values.

It should not be treated as a general-purpose deep cloning
mechanism.

### 6.10 Creating New References When Nothing Changed

```typescript
function updateStars(
  repository: Repository,
  stars: number
): Repository {
  return {
    ...repository,
    stars,
  };
}
```

This creates a new object even when the stars value is unchanged.

When preserving reference identity is useful:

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

This avoids unnecessary changes to reference identity.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Primitive Values

JavaScript primitive types include:

- String.
- Number.
- BigInt.
- Boolean.
- Undefined.
- Null.
- Symbol.

Primitive values are immutable.

```javascript
let name = "Alex";

name = "Sam";
```

The string "Alex" has not been modified.

The variable now holds a different string value.

Similarly:

```javascript
let count = 10;

count += 1;
```

The number 10 has not been modified.

The variable now holds the number 11.

### 7.2 String Immutability

```javascript
const name = "signalboard";

const uppercaseName = name.toUpperCase();

console.log(name);
// "signalboard"

console.log(uppercaseName);
// "SIGNALBOARD"
```

String methods return new string values rather than modifying
the original string.

### 7.3 Objects and Reference Identity

Objects, arrays, functions, Map, and Set are objects in
JavaScript.

Consider:

```javascript
const first = {
  name: "SignalBoard",
};

const second = first;
```

The variables contain values that refer to the same object.

```javascript
console.log(first === second);
// true
```

Modifying the object through either variable affects the same
underlying object.

JavaScript passes arguments by value.

When the value refers to an object, copying that value allows
multiple variables or parameters to refer to the same object.

This is sometimes described informally as passing an object
by reference, but JavaScript does not pass variable bindings
themselves by reference.

### 7.4 Passing Objects to Functions

```javascript
function updateUser(user) {
  user.name = "Sam";
}

const user = {
  name: "Alex",
};

updateUser(user);

console.log(user.name);
// "Sam"
```

The function receives a copy of the object reference.

It can modify the referenced object.

However, reassigning the parameter does not reassign the
caller's variable.

```javascript
function replaceUser(user) {
  user = {
    name: "Sam",
  };
}

const user = {
  name: "Alex",
};

replaceUser(user);

console.log(user.name);
// "Alex"
```

The local parameter was reassigned, not the original variable.

### 7.5 Referential Equality

```javascript
const first = {
  id: 1,
};

const second = {
  id: 1,
};

console.log(first === second);
// false
```

The objects have equivalent property values but different
identities.

Compare:

```javascript
const second = first;

console.log(first === second);
// true
```

Reference equality is inexpensive because it does not require
recursively comparing every property.

React and other state management systems use reference identity
in various change-detection and optimization mechanisms.

### 7.6 Value Equality vs Reference Equality

| Comparison | Meaning |
|---|---|
| Primitive equality | Compare primitive values |
| Reference equality | Determine whether values refer to the same object |
| Shallow equality | Compare immediate properties or elements |
| Deep equality | Recursively compare nested values |

JavaScript does not provide general structural equality for
ordinary objects through the === operator.

Testing libraries provide structural comparison utilities.

For example, Vitest:

```typescript
expect(first).toEqual(second);
```

Compared with:

```typescript
expect(first).toBe(second);
```

toEqual() compares structure and values.

toBe() uses Object.is() semantics.

### 7.7 Shallow Copying

A shallow copy creates a new outer container while preserving
references to nested objects.

Common shallow copying operations include:

```typescript
const copiedObject = { ...originalObject };

const copiedArray = [...originalArray];

const copiedArray2 = originalArray.slice();

const copiedObject2 = Object.assign(
  {},
  originalObject
);
```

These operations do not recursively copy the entire object graph.

### 7.8 Deep Copying

A deep copy creates independent copies of supported nested
data structures.

```typescript
const original = {
  profile: {
    name: "Alex",
  },
};

const copied = structuredClone(original);

copied.profile.name = "Sam";

console.log(original.profile.name);
// "Alex"
```

Deep copying is useful when a completely independent snapshot
of supported data is required.

However, deep cloning is not automatically the best strategy
for routine state updates.

### 7.9 Structural Sharing

Structural sharing is the practice of reusing unchanged
portions of an existing data structure while creating new
objects for modified portions.

```typescript
const original = {
  profile: {
    name: "Alex",
  },
  preferences: {
    theme: "dark",
  },
};

const updated = {
  ...original,
  profile: {
    ...original.profile,
    name: "Sam",
  },
};
```

Reference comparisons:

```typescript
console.log(original === updated);
// false

console.log(original.profile === updated.profile);
// false

console.log(
  original.preferences === updated.preferences
);
// true
```

Only the changed path receives new object references.

The unchanged preferences object is shared.

Benefits include:

- Reduced unnecessary copying.
- Lower allocation requirements than full deep cloning.
- Preservation of unchanged object identities.
- Better support for reference-based memoization.
- Predictable state snapshots.

Structural sharing requires shared objects to remain immutable
after the update.

---

## 8. How It Works

### 8.1 Initial State

```typescript
const state = {
  developer: {
    username: "octocat",
    statistics: {
      stars: 100,
      forks: 20,
    },
  },
  preferences: {
    theme: "dark",
  },
};
```

Suppose the application needs to change stars from 100 to 150.

### 8.2 Incorrect Direct Mutation

```typescript
state.developer.statistics.stars = 150;
```

The existing statistics object has been modified.

The original state no longer represents the previous snapshot.

Every consumer referencing that statistics object can observe
the mutation.

### 8.3 Incorrect Shallow Copy

```typescript
const updatedState = {
  ...state,
};

updatedState.developer.statistics.stars = 150;
```

The outer state object is new.

However, developer and statistics remain shared.

The original state is still indirectly modified.

### 8.4 Correct Immutable Update

```typescript
const updatedState = {
  ...state,
  developer: {
    ...state.developer,
    statistics: {
      ...state.developer.statistics,
      stars: 150,
    },
  },
};
```

The following objects receive new references:

1. The root state object.
2. The developer object.
3. The statistics object.

The preferences object retains its original reference.

### 8.5 Reference Comparison

| Data Structure | Same Reference? |
|---|---|
| Root state | No |
| Developer | No |
| Statistics | No |
| Preferences | Yes |

The original state still contains stars: 100.

The updated state contains stars: 150.

This is a targeted immutable update using structural sharing.

### 8.6 Why Every Modified Ancestor Must Be Copied

A parent object contains references to its child objects.

When a nested child changes, its parent must contain a reference
to the new child.

If the parent is itself shared, modifying that reference would
mutate the original parent.

Therefore, every ancestor along the changed path must be copied
until the root of the updated data structure is reached.

Unrelated branches do not need to be copied.

---

## 9. Detailed Implementation

### 9.1 Immutable Object Updates

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
  forks: number;
}

function updateRepositoryStars(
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

This function:

- Does not mutate its input.
- Returns a new object when the value changes.
- Preserves the original reference for a no-op update.
- Can be tested independently.

### 9.2 Removing Object Properties

The delete operator mutates an object.

```typescript
delete user.email;
```

Use object destructuring when creating a new representation
without a property.

```typescript
const {
  email,
  ...publicUser
} = user;
```

publicUser contains the remaining own enumerable properties.

This is useful for presentation transformations.

Sensitive information must be removed at a trusted server
boundary before data is sent to the browser.

### 9.3 Immutable Array Insertion

```typescript
const items = ["A", "C"];

const updated = items.toSpliced(
  1,
  0,
  "B"
);

console.log(updated);
// ["A", "B", "C"]
```

Alternative:

```typescript
const updated = [
  ...items.slice(0, 1),
  "B",
  ...items.slice(1),
];
```

### 9.4 Immutable Array Replacement

```typescript
const items = ["A", "B", "C"];

const updated = items.with(1, "Updated");

console.log(updated);
// ["A", "Updated", "C"]
```

The with() method returns a new array with the specified
element replaced.

It also supports negative indices.

```typescript
const updated = items.with(-1, "Updated");
```

An out-of-range index throws a RangeError.

Check runtime and TypeScript library compatibility before
adopting newer array methods.

### 9.5 Immutable Collection Updates with No-Op Detection

```typescript
function updateRepositoryInCollection(
  repositories: readonly Repository[],
  repositoryId: number,
  stars: number
): readonly Repository[] {
  const index = repositories.findIndex(
    (repository) => repository.id === repositoryId
  );

  if (index === -1) {
    return repositories;
  }

  const repository = repositories[index];

  if (repository.stars === stars) {
    return repositories;
  }

  return repositories.with(index, {
    ...repository,
    stars,
  });
}
```

This implementation preserves the original array when:

- The repository does not exist.
- The requested value is already present.

When an update occurs:

- The array receives a new reference.
- The modified repository receives a new reference.
- Unchanged repositories retain their references.

The function assumes repository identifiers are unique.

### 9.6 Immutable Map Updates

Map is mutable.

```typescript
const repositories = new Map([
  [1, { id: 1, stars: 100 }],
  [2, { id: 2, stars: 200 }],
]);
```

The following modifies the existing Map:

```typescript
repositories.set(3, {
  id: 3,
  stars: 300,
});
```

For an immutable update:

```typescript
const updatedRepositories = new Map(repositories);

updatedRepositories.set(3, {
  id: 3,
  stars: 300,
});
```

The Map container is new.

Existing values remain shared.

To update a nested value:

```typescript
const updatedRepositories = new Map(repositories);

const repository = repositories.get(1);

if (repository) {
  updatedRepositories.set(1, {
    ...repository,
    stars: 150,
  });
}
```

The modified value receives a new object reference.

### 9.7 Immutable Set Updates

```typescript
const selectedCategories = new Set([
  "technology",
  "developers",
]);

const updatedCategories = new Set(
  selectedCategories
);

updatedCategories.add("locations");
```

Removing a value:

```typescript
const updatedCategories = new Set(
  selectedCategories
);

updatedCategories.delete("developers");
```

The original Set remains unchanged.

This pattern is useful for selection state, membership tracking,
and multi-select filters.

### 9.8 Object.freeze()

Object.freeze() prevents changes to an object's own properties.

```typescript
const configuration = Object.freeze({
  pageSize: 10,
  timeout: 8000,
});
```

In strict mode, attempting to modify a frozen data property
throws a TypeError.

In non-strict mode, some prohibited assignments fail silently.

Object.freeze() prevents:

- Adding own properties.
- Removing own properties.
- Reconfiguring own properties.
- Reassigning existing own data properties.

It returns the same object rather than creating a copy.

```typescript
const original = {
  pageSize: 10,
};

const frozen = Object.freeze(original);

console.log(original === frozen);
// true
```

Object.freeze() modifies the object's property descriptors.

It does not produce a new immutable version of the object.

### 9.9 Limitations of Object.freeze()

Freezing is shallow.

```typescript
const configuration = Object.freeze({
  pagination: {
    pageSize: 10,
  },
});

configuration.pagination.pageSize = 20;
```

The nested pagination object is not frozen.

Object.freeze() also does not make every built-in object
internally immutable.

```typescript
const selected = Object.freeze(
  new Set(["React"])
);

selected.add("Vue");
```

The Set's internal collection can still change.

Similar considerations apply to Map and Date.

Freezing own properties is not equivalent to preventing all
possible changes to an object's internal state.

### 9.10 Deep Freezing Plain Data

For plain objects and arrays, a recursive utility can freeze
nested values.

```typescript
function deepFreeze<T>(
  value: T,
  visited = new WeakSet<object>()
): T {
  if (
    value === null ||
    typeof value !== "object"
  ) {
    return value;
  }

  const object = value as object;

  if (visited.has(object)) {
    return value;
  }

  visited.add(object);

  for (const key of Reflect.ownKeys(object)) {
    const descriptor =
      Object.getOwnPropertyDescriptor(object, key);

    if (descriptor && "value" in descriptor) {
      deepFreeze(descriptor.value, visited);
    }
  }

  return Object.freeze(value);
}
```

The WeakSet prevents infinite recursion when the data contains
circular references.

This implementation is intended for plain data objects and
arrays.

It is not a universal immutability mechanism for class instances,
Map, Set, typed arrays, accessor properties, or arbitrary
JavaScript objects.

Deep freezing can be useful in tests and development tools
to detect accidental mutations.

It introduces additional traversal and freezing work.

### 9.11 Object.freeze(), Object.seal(), and Object.preventExtensions()

| Operation | Add Properties | Delete Existing Properties | Modify Writable Values |
|---|---|---|---|
| Normal object | Yes | Usually | Yes |
| preventExtensions() | No | If configurable | Yes |
| seal() | No | No | Yes |
| freeze() | No | No | No, for own data properties |

These operations modify the supplied object.

They do not create new objects.

Accessor properties and internal object state require separate
consideration.

### 9.12 structuredClone()

structuredClone() creates a deep copy of data supported by
the structured clone algorithm.

```typescript
const original = {
  createdAt: new Date(),
  tags: new Set(["React", "TypeScript"]),
  repositories: new Map([
    [1, { name: "SignalBoard" }],
  ]),
};

const copied = structuredClone(original);
```

Supported data includes many common structures:

- Plain objects.
- Arrays.
- Date.
- Map.
- Set.
- ArrayBuffer.
- Typed arrays.
- Circular references.

Example:

```typescript
const original = {
  name: "SignalBoard",
  self: null as unknown,
};

original.self = original;

const copied = structuredClone(original);

console.log(copied.self === copied);
// true
```

Circular references are preserved within the cloned structure.

### 9.13 Limitations of structuredClone()

structuredClone() does not clone arbitrary JavaScript values.

Unsupported or restricted examples include:

- Functions.
- Symbol values.
- WeakMap.
- WeakSet.
- DOM nodes.
- Certain platform-specific objects.

Unsupported values can cause a DataCloneError.

Custom class prototypes, property descriptors, getters, setters,
and private class fields are not generally preserved as an
exact reproduction of the original object.

Therefore, structuredClone() is not a universal mechanism
for cloning class instances.

It also produces mutable copies.

Deep cloning and immutability are different concepts.

### 9.14 JSON Serialization vs structuredClone()

```typescript
const original = {
  createdAt: new Date("2026-01-01"),
  tags: new Set(["React", "Vue"]),
  optionalValue: undefined,
  score: NaN,
};
```

Using JSON serialization:

```typescript
const copied = JSON.parse(
  JSON.stringify(original)
);
```

Potential changes include:

- Date becomes a string.
- Set becomes an empty object by default.
- Undefined object properties are omitted.
- NaN becomes null.
- Infinity becomes null.
- BigInt causes an error unless specially handled.
- Circular references cause an error.

Comparison:

| Capability | JSON Round Trip | structuredClone() |
|---|---|---|
| Plain objects | Yes | Yes |
| Arrays | Yes | Yes |
| Date type preserved | No | Yes |
| Map | No, by default | Yes |
| Set | No, by default | Yes |
| Undefined preserved | No, generally | Yes |
| NaN preserved | No | Yes |
| BigInt | No, by default | Yes |
| Circular references | No | Yes |
| Functions | No | No |
| Custom class behavior preserved | No | Generally no |

JSON serialization is appropriate when the actual requirement
is producing JSON-compatible data.

It should not be selected merely because a deep copy is needed.

### 9.15 TypeScript readonly

TypeScript can express compile-time immutability constraints.

```typescript
interface Repository {
  readonly id: number;
  readonly name: string;
  readonly stars: number;
}
```

The following produces a TypeScript error:

```typescript
repository.stars = 200;
```

However, readonly is a compile-time restriction.

It does not freeze the JavaScript object at runtime.

### 9.16 Readonly<T>

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
}

type ReadonlyRepository = Readonly<Repository>;
```

Readonly<T> marks the immediate properties as readonly.

It is shallow.

```typescript
interface User {
  profile: {
    name: string;
  };
}

const user: Readonly<User> = {
  profile: {
    name: "Alex",
  },
};

user.profile.name = "Sam";
```

The nested name property remains writable.

### 9.17 Readonly Arrays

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

The readonly array type prevents the function from calling
mutating array methods through that reference.

For example:

```typescript
repositories.push(newRepository);
```

This produces a TypeScript error.

However, readonly Repository[] does not automatically make
each Repository object readonly.

For both levels:

```typescript
type RepositoryCollection =
  readonly Readonly<Repository>[];
```

Equivalent array syntax:

```typescript
type RepositoryCollection =
  ReadonlyArray<Readonly<Repository>>;
```

### 9.18 ReadonlyMap and ReadonlySet

```typescript
function getRepository(
  repositories: ReadonlyMap<number, Repository>,
  id: number
): Repository | undefined {
  return repositories.get(id);
}
```

ReadonlyMap does not expose set(), delete(), or clear().

Similarly:

```typescript
function isSelected(
  selected: ReadonlySet<string>,
  category: string
): boolean {
  return selected.has(category);
}
```

These types restrict operations available through the typed
reference.

They do not make the underlying Map or Set immutable at runtime.

### 9.19 const Assertions

```typescript
const configuration = {
  pageSize: 10,
  categories: [
    "technology",
    "developers",
    "locations",
  ],
} as const;
```

A const assertion preserves literal types and applies readonly
inference to the literal's properties and array elements.

It does not perform runtime freezing.

It also does not recursively freeze existing objects that
are referenced from the literal.

### 9.20 React State Snapshots

React state should be treated as a snapshot for a particular
render.

```tsx
const [repository, setRepository] = useState({
  name: "SignalBoard",
  stars: 100,
});
```

Incorrect:

```tsx
function incrementStars() {
  repository.stars += 1;

  setRepository(repository);
}
```

This modifies an existing state snapshot and passes the same
reference back to React.

React can skip an update when the new state is Object.is()
equal to the current state.

Correct:

```tsx
function incrementStars() {
  setRepository((previous) => ({
    ...previous,
    stars: previous.stars + 1,
  }));
}
```

This creates a new state snapshot.

The functional updater is appropriate because the next value
depends on the previous state.

### 9.21 Immutability and React.memo()

```tsx
interface RepositoryCardProps {
  repository: Repository;
}

const RepositoryCard = memo(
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
);
```

The parent renders:

```tsx
{repositories.map((repository) => (
  <RepositoryCard
    key={repository.id}
    repository={repository}
  />
))}
```

Update one repository:

```tsx
setRepositories((previous) =>
  previous.map((repository) =>
    repository.id === targetId
      ? {
          ...repository,
          stars: repository.stars + 1,
        }
      : repository
  )
);
```

The modified repository receives a new reference.

Unchanged repositories retain their references.

React.memo() can therefore skip rendering unchanged cards
when their other props and relevant state or context have
not changed.

Memoization is an optimization, not an absolute guarantee
that a component will never render again.

### 9.22 Immutability and useMemo()

```tsx
const totalStars = useMemo(
  () =>
    repositories.reduce(
      (total, repository) =>
        total + repository.stars,
      0
    ),
  [repositories]
);
```

If repositories is mutated in place:

```typescript
repositories[0].stars = 500;
```

The dependency reference remains unchanged.

On a subsequent render, React may reuse the previous memoized
calculation even though nested data has changed.

An immutable update produces a new array reference.

```tsx
setRepositories((previous) =>
  previous.map((repository, index) =>
    index === 0
      ? { ...repository, stars: 500 }
      : repository
  )
);
```

This allows the dependency change to be detected.

### 9.23 Immutability and useEffect()

```tsx
useEffect(() => {
  synchronizePreferences(preferences);
}, [preferences]);
```

React compares dependency values using Object.is().

Mutating preferences without replacing its reference does not
by itself cause this effect to rerun.

Immutable updates allow changes in the dependency reference
to be detected on a subsequent render.

However, unnecessarily recreating equivalent objects can
also cause effects to rerun.

Preserve reference identity when no meaningful change occurs.

### 9.24 Immutability and useReducer()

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

Reducer:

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
      if (state.bookmarks.length === 0) {
        return state;
      }

      return {
        ...state,
        bookmarks: [],
      };
    }

    default: {
      const exhaustiveCheck: never = action;

      return state;
    }
  }
}
```

This implementation demonstrates:

- Immutable state transitions.
- Discriminated unions.
- Duplicate prevention.
- No-op detection.
- Predictable reducer behavior.
- Exhaustive action checking at compile time.

The reducer treats the action payload as immutable data.

It is an illustrative architecture for the future Bookmarks
feature, not a final architecture decision.

### 9.25 TanStack Query Cache Updates

TanStack Query requires immutable updates when using
setQueryData().

Consider a cached repository collection:

```typescript
const queryKey = [
  "repositories",
  username,
];
```

Update one repository:

```typescript
queryClient.setQueryData<Repository[]>(
  queryKey,
  (previous) => {
    if (!previous) {
      return undefined;
    }

    return previous.map((repository) =>
      repository.id === targetId
        ? {
            ...repository,
            stars: updatedStars,
          }
        : repository
    );
  }
);
```

Returning undefined from the updater avoids creating or
updating cache data when no previous data exists.

The existing cached array is not mutated.

### 9.26 Updating Infinite Query Cache Data

Infinite queries contain both pages and pageParams.

```typescript
import type {
  InfiniteData,
} from "@tanstack/react-query";

interface Story {
  id: number;
  title: string;
  score: number;
}

interface StoryPage {
  items: Story[];
  pagination: {
    hasMore: boolean;
  };
}
```

Update a story across cached pages:

```typescript
queryClient.setQueryData<
  InfiniteData<StoryPage, number>
>(
  storyQueryKey,
  (previous) => {
    if (!previous) {
      return undefined;
    }

    let changed = false;

    const pages = previous.pages.map((page) => {
      let pageChanged = false;

      const items = page.items.map((story) => {
        if (
          story.id !== targetId ||
          story.score === updatedScore
        ) {
          return story;
        }

        pageChanged = true;
        changed = true;

        return {
          ...story,
          score: updatedScore,
        };
      });

      return pageChanged
        ? { ...page, items }
        : page;
    });

    return changed
      ? { ...previous, pages }
      : previous;
  }
);
```

This implementation preserves:

- The InfiniteData structure.
- Existing pageParams.
- Unchanged page references.
- Unchanged story references.
- Pagination metadata.

Only affected pages and stories receive new references.

This is an illustrative cache update pattern.

The actual SignalBoard query key and page response structure
must be verified before applying it.

### 9.27 TanStack Query Structural Sharing

TanStack Query uses structural sharing by default to preserve
references for unchanged portions of JSON-compatible query data.

Suppose a refetch returns:

```typescript
[
  { id: 1, stars: 100 },
  { id: 2, stars: 250 },
]
```

The previous data was:

```typescript
[
  { id: 1, stars: 100 },
  { id: 2, stars: 200 },
]
```

TanStack Query can preserve the previous object reference for
repository 1 while using a new object for repository 2.

This supports rendering optimizations.

Important distinctions:

- Structural sharing is enabled by default.
- It is designed for JSON-compatible data.
- It can be disabled or customized.
- It does not make cached objects immutable.
- It does not justify directly mutating cached data.

Application code must still treat cached data as immutable.

### 9.28 Optimistic Updates and Rollback

An optimistic update changes the local representation before
the server confirms a mutation.

An illustrative TanStack Query v5 implementation:

```typescript
const queryKey = [
  "bookmarks",
];

const mutation = useMutation({
  mutationFn: saveBookmark,

  onMutate: async (newBookmark: Bookmark) => {
    await queryClient.cancelQueries({
      queryKey,
    });

    const previous =
      queryClient.getQueryData<Bookmark[]>(
        queryKey
      );

    if (previous !== undefined) {
      queryClient.setQueryData<Bookmark[]>(
        queryKey,
        [
          ...previous,
          newBookmark,
        ]
      );
    }

    return {
      previous,
    };
  },

  onError: (_error, _bookmark, context) => {
    if (context?.previous !== undefined) {
      queryClient.setQueryData(
        queryKey,
        context.previous
      );
    }
  },

  onSettled: () => {
    return queryClient.invalidateQueries({
      queryKey,
    });
  },
});
```

The previous cached collection serves as a rollback snapshot.

If the optimistic update mutated that collection directly,
the rollback snapshot could also become corrupted.

This example assumes an existing cached collection and a
simple isolated mutation.

Concurrent optimistic mutations require additional coordination
because restoring an entire previous snapshot can overwrite
another mutation's changes.

Optimistic updates are relevant if Bookmarks eventually uses
server-backed persistence.

They are not required for purely local bookmark state.

### 9.29 Immer

Immer is a library that simplifies immutable state updates.

It allows developers to express changes using mutation-like
syntax while producing an immutable result.

Installation:

```bash
npm install immer
```

Example:

```typescript
import { produce } from "immer";

const original = {
  developer: {
    statistics: {
      stars: 100,
      forks: 20,
    },
  },
  preferences: {
    theme: "dark",
  },
};

const updated = produce(
  original,
  (draft) => {
    draft.developer.statistics.stars = 150;
  }
);
```

The original object remains unchanged.

Immer creates new references along the modified path and
preserves unchanged branches.

### 9.30 How Immer Works

Immer uses draft objects, typically implemented through
JavaScript Proxy objects.

The draft allows the library to observe changes made during
the producer function.

Conceptually:

1. Immer receives the original state.
2. It creates a draft representation.
3. The producer modifies the draft.
4. Immer records the relevant changes.
5. It produces the next immutable state.
6. Unchanged portions are structurally shared.

The developer writes:

```typescript
draft.profile.name = "Sam";
```

Rather than manually writing:

```typescript
{
  ...state,
  profile: {
    ...state.profile,
    name: "Sam",
  },
}
```

Immer also supports automatic freezing under its normal
configuration.

Its drafts should not be retained and used after the producer
has finished.

### 9.31 Immer and React

```tsx
import { produce } from "immer";

function incrementStars() {
  setDeveloper((previous) =>
    produce(previous, (draft) => {
      draft.statistics.stars += 1;
    })
  );
}
```

The existing React state remains unchanged.

Immer is particularly useful when state contains deeply nested
structures or complex update operations.

For simple updates, object spread and array methods may be
more straightforward.

### 9.32 Immer and Redux Toolkit

Redux Toolkit uses Immer internally in createSlice() and
createReducer().

```typescript
const bookmarkSlice = createSlice({
  name: "bookmarks",

  initialState: {
    bookmarks: [] as Bookmark[],
  },

  reducers: {
    addBookmark(state, action) {
      state.bookmarks.push(action.payload);
    },
  },
});
```

The apparent mutation is safe because state is an Immer draft
inside the Redux Toolkit case reducer.

The same syntax would not be safe in an ordinary React
useReducer() implementation without Immer.

This distinction is important when moving between different
state management libraries.

### 9.33 State Normalization

Deeply nested state can make immutable updates complicated.

Nested representation:

```typescript
const state = {
  developers: [
    {
      id: 1,
      repositories: [
        {
          id: 101,
          stars: 100,
        },
      ],
    },
  ],
};
```

Normalized representation:

```typescript
const state = {
  developersById: {
    1: {
      id: 1,
      repositoryIds: [101],
    },
  },

  repositoriesById: {
    101: {
      id: 101,
      stars: 100,
    },
  },
};
```

Updating a repository:

```typescript
const updatedState = {
  ...state,
  repositoriesById: {
    ...state.repositoriesById,
    101: {
      ...state.repositoriesById[101],
      stars: 150,
    },
  },
};
```

Normalization can reduce nesting and avoid maintaining
multiple independent copies of the same entity.

Trade-offs include:

- Additional lookup operations.
- Relationship management.
- More complex selectors.
- Maintaining entity consistency.

Normalization is useful when data contains many related
entities and repeated identity-based updates.

It is not necessary for every small state structure.

---

## 10. Execution Flow

### 10.1 Mutable Update

```mermaid
flowchart TD
    A[Original state] --> C[Shared object]
    B[Another consumer] --> C
    D[Mutation] --> C
    C --> E[Both consumers observe changed data]
```

The previous state snapshot is lost.

### 10.2 Immutable Update

```mermaid
flowchart TD
    A[Original state] --> B[Create new version]
    B --> C[Apply required changes]
    C --> D[Return updated state]
    A --> E[Original remains unchanged]
```

### 10.3 Structural Sharing

```mermaid
flowchart TD
    A[Original root] --> B[Original profile]
    A --> C[Preferences]
    D[Updated root] --> E[Updated profile]
    D --> C
```

The preferences object is shared.

The modified profile and root objects are new.

### 10.4 React State Update

```mermaid
flowchart TD
    A[User interaction] --> B[State updater]
    B --> C[Previous state snapshot]
    C --> D[Calculate next state]
    D --> E{Same state identity?}
    E -->|Yes| F[React may skip update]
    E -->|No| G[Schedule state update]
    G --> H[Render with next snapshot]
```

### 10.5 Immer Update

```mermaid
flowchart TD
    A[Original state] --> B[Create draft]
    B --> C[Modify draft]
    C --> D[Track changes]
    D --> E[Produce next state]
    E --> F[Reuse unchanged branches]
    E --> G[Replace changed branches]
```

---

## 11. When Not to Use Immutability

Immutability is an important engineering practice, but it
should not be interpreted as a prohibition against all mutation.

### 11.1 Locally Owned Accumulators

```typescript
function calculateTotals(
  repositories: readonly Repository[]
) {
  const totals = {
    stars: 0,
    forks: 0,
  };

  for (const repository of repositories) {
    totals.stars += repository.stars;
    totals.forks += repository.forks;
  }

  return totals;
}
```

The totals object is newly created and locally owned.

Mutating it does not modify the input data.

This is an appropriate use of local mutation.

### 11.2 Building a New Collection

```typescript
function getPopularRepositories(
  repositories: readonly Repository[]
): Repository[] {
  const result: Repository[] = [];

  for (const repository of repositories) {
    if (repository.stars >= 100) {
      result.push(repository);
    }
  }

  return result;
}
```

The result array is created inside the function.

Using push() does not mutate the input collection.

### 11.3 Local Map and Set Operations

```typescript
function getUniqueLanguages(
  repositories: readonly Repository[]
): string[] {
  const languages = new Set<string>();

  for (const repository of repositories) {
    if (repository.language) {
      languages.add(repository.language);
    }
  }

  return [...languages];
}
```

The Set is privately owned by the function.

Its mutation is an implementation detail.

### 11.4 Mutable External Systems

Some APIs are inherently imperative and mutable.

Examples include:

- DOM APIs.
- Canvas rendering.
- MapLibre map instances.
- Media players.
- WebSocket connections.
- AbortController.
- Third-party visualization instances.

These objects often represent external resources rather than
immutable application data.

For example, a MapLibre map may be updated through its own
imperative API.

React state can still represent the application's desired
map configuration immutably while an effect synchronizes
that configuration with the map instance.

### 11.5 React Refs

```tsx
const requestCount = useRef(0);

requestCount.current += 1;
```

Refs are intentionally mutable containers.

Changing ref.current does not trigger a React render.

Refs are appropriate for values that must persist across
renders but are not themselves required to determine rendered
output.

They should not be used as a general replacement for
immutable React state.

### 11.6 Performance-Critical Algorithms

Some algorithms benefit from mutation of privately owned
working data.

Examples include:

- Sorting a newly allocated array.
- Building lookup indexes.
- Processing large binary buffers.
- Constructing aggregated datasets.
- Numerical calculations.

The important requirement is to avoid unintentionally mutating
shared or externally owned data.

---

## 12. Architectural Alternatives

| Approach | Suitable Use Case |
|---|---|
| Object spread | Simple object updates |
| Array spread | Adding elements or copying arrays |
| map() and filter() | Immutable collection updates |
| toSorted() and toSpliced() | Non-mutating array operations |
| Targeted nested copying | Updates requiring structural sharing |
| structuredClone() | Independent snapshots of supported data |
| Object.freeze() | Shallow runtime mutation protection |
| TypeScript readonly | Compile-time mutation restrictions |
| Immer | Complex nested immutable updates |
| Normalized state | Related entities and frequent identity-based updates |
| Persistent data structures | Specialized immutable collection requirements |
| Local mutation | Privately owned temporary data |

### 12.1 Manual Immutable Updates vs Immer

Manual update:

```typescript
const updated = {
  ...state,
  profile: {
    ...state.profile,
    name: "Sam",
  },
};
```

Immer:

```typescript
const updated = produce(state, (draft) => {
  draft.profile.name = "Sam";
});
```

Manual updates provide:

- No additional dependency.
- Explicit copying behavior.
- Straightforward behavior for simple structures.

Immer provides:

- Less repetitive nested copying.
- Mutation-like update syntax.
- Automatic structural sharing.
- Convenient handling of complex update logic.

Immer introduces a dependency and runtime draft-processing
overhead.

Select the approach according to state complexity and
maintainability requirements.

### 12.2 Immutable Updates vs Deep Cloning

Immutable updates normally copy only affected containers.

Deep cloning copies the supported reachable object graph.

Use targeted updates for ordinary state transitions.

Use deep cloning when independent ownership of the complete
supported structure is genuinely required.

### 12.3 Persistent Data Structures

Libraries such as Immutable.js provide specialized immutable
collections.

These collections can use tree-based internal structures to
share unchanged data between versions.

They may offer advantages for certain large collection
workloads.

Trade-offs include:

- Additional dependencies.
- Different collection APIs.
- Interoperability with ordinary JavaScript objects.
- Serialization considerations.
- Additional learning requirements.

These libraries should be adopted for demonstrated architectural
or performance needs rather than by default.

### 12.4 Immutability vs Encapsulation

Encapsulation restricts access to internal implementation details.

A class can expose a controlled public API while mutating
its private internal state.

```typescript
class Counter {
  #count = 0;

  increment() {
    this.#count += 1;
  }

  get value() {
    return this.#count;
  }
}
```

This is mutable but encapsulated.

Encapsulation and immutability solve related but different
problems.

A system can use both.

---

## 13. Trade-offs and Limitations

### Advantages

- Predictable state transitions.
- Preservation of previous snapshots.
- Easier reasoning about data ownership.
- Reduced accidental shared-state mutation.
- Better compatibility with reference-based optimizations.
- Easier unit testing.
- Improved debugging.
- Support for rollback and historical state.
- Clearer separation between input and output.

### Limitations

- Additional object and array allocations.
- Potential garbage collection overhead.
- Verbose nested updates.
- Increased memory usage when retaining historical snapshots.
- Shallow copying can leave shared mutable references.
- Deep cloning can be unnecessarily expensive.
- Runtime immutability is not guaranteed by TypeScript readonly.
- New references do not automatically improve performance.

### Security Considerations

Immutability is not a security boundary.

Object.freeze() and readonly types do not replace:

- Authentication.
- Authorization.
- Runtime validation.
- Input sanitization.
- Secure server-side data handling.

Sensitive data must still be protected at the appropriate
application boundary.

### Accessibility Considerations

Immutable updates can help preserve stable component identity
when combined with appropriate React keys.

This can reduce unnecessary remounting and help preserve:

- Keyboard focus.
- Input state.
- Expanded or collapsed UI state.
- User interaction continuity.

Immutability alone does not guarantee accessibility.

Stable keys, appropriate semantics, and deliberate focus
management remain necessary.

---

## 14. Performance Considerations

### 14.1 Copying Costs

For ordinary dense arrays and plain objects:

| Operation | Typical Cost |
|---|---|
| Reassigning one existing property | O(1) |
| Copying an array of n elements | O(n) |
| Copying an object with p properties | O(p) |
| Updating an array with map() | O(n) |
| Copying a Map with n entries | Typically O(n) expected |
| Deep cloning a data graph | Depends on reachable data size |
| Targeted nested copying | Sum of copied container sizes |

These are conceptual complexity estimates.

Actual behavior depends on the JavaScript engine, data shape,
callback cost, and implementation.

### 14.2 Structural Sharing Is Not Always O(depth)

Consider:

```typescript
const updated = {
  ...state,
  repositories: state.repositories.map(
    (repository) =>
      repository.id === targetId
        ? {
            ...repository,
            stars: 150,
          }
        : repository
  ),
};
```

Only one repository object is recreated.

However, map() still traverses the entire repository array
and allocates a new array.

Structural sharing reduces unnecessary copying of nested
objects.

It does not eliminate the cost of copying ordinary JavaScript
containers.

### 14.3 Deep Cloning vs Targeted Copying

Suppose a state object contains:

- 10,000 repository objects.
- A developer profile.
- User preferences.
- Chart configuration.

If only the theme changes, deep cloning the complete state
would copy all supported reachable data.

A targeted update is:

```typescript
const updated = {
  ...state,
  preferences: {
    ...state.preferences,
    theme: "light",
  },
};
```

The repository collection remains shared.

This avoids copying the 10,000 repository objects.

The example illustrates allocation differences rather than
a measured performance benchmark.

### 14.4 Avoiding Repeated Array Copying

Potentially inefficient:

```typescript
let result: Repository[] = [];

for (const repository of repositories) {
  result = [
    ...result,
    repository,
  ];
}
```

Each iteration copies the accumulated array.

The total copying work can become O(n²).

Prefer:

```typescript
const result: Repository[] = [];

for (const repository of repositories) {
  result.push(repository);
}
```

The result array is locally owned.

Or, if no transformation is required:

```typescript
const result = [...repositories];
```

### 14.5 Garbage Collection

Immutable updates allocate new objects.

When old objects are no longer reachable, the JavaScript
garbage collector can reclaim them.

However, old objects may remain reachable through:

- Closures.
- Cached query data.
- Historical state snapshots.
- Undo and redo stacks.
- Event handlers.
- Retained references.

Immutability does not automatically cause memory leaks.

Unnecessarily retaining previous versions can increase
memory consumption.

### 14.6 Memoization

Structural sharing can help memoized consumers recognize
unchanged data.

However, introducing useMemo(), React.memo(), or other
memoization mechanisms also introduces costs.

Use profiling to determine whether an optimization provides
a meaningful benefit.

### 14.7 Preserving No-Op References

Returning the original state when no meaningful change occurs
can avoid unnecessary downstream work.

```typescript
function updateTheme(
  preferences: Preferences,
  theme: string
): Preferences {
  if (preferences.theme === theme) {
    return preferences;
  }

  return {
    ...preferences,
    theme,
  };
}
```

This is particularly useful in reducers and shared state
management utilities.

### 14.8 Large Data Applications

In applications such as sports analytics platforms, repeatedly
cloning hundreds of thousands of records in the browser can
be expensive.

Consider:

- Server-side aggregation.
- Database queries.
- Pagination.
- Normalized entity storage.
- Targeted updates.
- Web Workers for appropriate CPU-intensive processing.
- Avoiding unnecessary duplication of query data.

The appropriate strategy depends on actual workload
measurements.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Nested Arrays

```typescript
const original = [
  [1, 2],
  [3, 4],
];

const copied = [...original];

copied[0].push(5);
```

The first nested array is shared.

Correct:

```typescript
const updated = original.map(
  (items, index) =>
    index === 0
      ? [...items, 5]
      : items
);
```

### 15.2 Date Objects

Date objects are mutable.

```typescript
const original = new Date("2026-01-01");

const copied = original;

copied.setUTCFullYear(2027);
```

The original Date has changed.

Create an independent Date:

```typescript
const copied = new Date(
  original.getTime()
);

copied.setUTCFullYear(2027);
```

### 15.3 Map Object Keys

```typescript
const key = {
  id: 1,
};

const original = new Map([
  [key, "SignalBoard"],
]);

const copied = new Map(original);

console.log(copied.has(key));
// true
```

The shallow Map copy preserves the original key reference.

With structuredClone():

```typescript
const copied = structuredClone(original);

console.log(copied.has(key));
// false
```

The cloned Map contains a cloned object key rather than the
original key object.

This matters when identity-based lookups are used.

### 15.4 Circular References

```typescript
const object: {
  self?: unknown;
} = {};

object.self = object;
```

A naive recursive clone or deep-freeze implementation may
recurse indefinitely.

Use an appropriate cloning mechanism or track visited
objects.

### 15.5 Class Instances

```typescript
class Repository {
  constructor(
    public name: string
  ) {}

  getLabel() {
    return this.name.toUpperCase();
  }
}

const repository = new Repository(
  "SignalBoard"
);

const copied = {
  ...repository,
};
```

The copied object does not inherit Repository.prototype.

It does not automatically retain getLabel().

Object spread is not a general-purpose class cloning
mechanism.

Use a constructor, factory, or explicit domain-specific
copy operation when class behavior must be preserved.

### 15.6 Getters and Property Descriptors

Object spread copies enumerable own property values.

It does not preserve all property descriptors or accessor
behavior.

Reading an enumerable getter during spreading can execute
the getter.

If exact property descriptors or prototype behavior matter,
use an appropriate specialized copying strategy.

### 15.7 Mutating Shared Action Payloads

```typescript
const bookmark = {
  key: "technology:1",
  title: "React",
};

setBookmarks((previous) => [
  ...previous,
  bookmark,
]);

bookmark.title = "Changed";
```

The stored bookmark and the external variable refer to the
same object.

The array update was immutable, but the object was later
mutated through another reference.

Treat inserted data as immutable after transferring it
into application state.

If independent ownership is required, create an appropriate
copy at the ownership boundary.

### 15.8 Concurrent Optimistic Updates

Consider:

1. Mutation A saves a rollback snapshot.
2. Mutation A applies an optimistic update.
3. Mutation B applies another optimistic update.
4. Mutation A fails.
5. Mutation A restores its original snapshot.

Restoring the entire snapshot may accidentally remove the
optimistic changes introduced by mutation B.

Immutability preserves the snapshots but does not solve
concurrency coordination.

Possible strategies include:

- Serializing related mutations.
- Applying targeted rollback operations.
- Tracking optimistic patches.
- Refetching authoritative server state.
- Coordinating mutation lifecycles.

### 15.9 Object.freeze() and External Ownership

```typescript
function processConfiguration(
  configuration: Configuration
) {
  Object.freeze(configuration);

  return configuration;
}
```

This freezes the caller's object.

Although freezing prevents certain future mutations, the
function has still modified an externally owned object.

Avoid unexpectedly freezing data supplied by callers.

### 15.10 Readonly Type Aliasing

```typescript
const mutable = {
  stars: 100,
};

const readonlyView: Readonly<
  typeof mutable
> = mutable;

mutable.stars = 200;

console.log(readonlyView.stars);
// 200
```

Readonly restricts writes through readonlyView.

It does not prevent another mutable reference from changing
the same object.

---

## 16. Debugging and Troubleshooting

### 16.1 Inspect Reference Identity

```typescript
console.log(
  previousState === nextState
);

console.log(
  previousState.profile === nextState.profile
);

console.log(
  previousState.preferences === nextState.preferences
);
```

Expected for a profile-only update:

```text
false
false
true
```

This confirms that the modified path was copied while an
unchanged branch was preserved.

### 16.2 Debugging React Components That Do Not Update

Possible investigation sequence:

1. Confirm that the event handler executes.
2. Inspect the state before the update.
3. Inspect the calculated next state.
4. Compare previous and next references.
5. Check whether nested objects were mutated.
6. Inspect memoized component props.
7. Inspect useMemo() and useEffect() dependencies.
8. Verify that the state update uses the appropriate setter.

Example:

```tsx
setRepositories((previous) => {
  const next = previous.map(
    (repository) =>
      repository.id === targetId
        ? {
            ...repository,
            stars: 150,
          }
        : repository
  );

  console.log({
    sameArray: previous === next,
    sameFirstItem: previous[0] === next[0],
  });

  return next;
});
```

Temporary debugging logs inside updater functions may appear
more than once in React development Strict Mode.

Updater functions should remain pure.

### 16.3 Debugging Unexpected Shared Changes

If modifying one object unexpectedly changes another:

```typescript
console.log(first === second);

console.log(
  first.profile === second.profile
);
```

Check references at each nesting level.

A different outer reference does not guarantee that nested
references are different.

### 16.4 Browser Console Live References

Developer tools may display an object's properties when the
logged object is expanded rather than preserving its exact
state at logging time.

```typescript
console.log("Before:", state);

state.profile.name = "Changed";
```

Expanding the earlier log can sometimes display the modified
value.

For supported data, capture an independent snapshot:

```typescript
console.log(
  "Before:",
  structuredClone(state)
);
```

Alternatively, log the specific primitive properties being
investigated.

### 16.5 Detecting Accidental Mutation with Object.freeze()

```typescript
const input = Object.freeze({
  stars: 100,
});

const result = updateRepository(input);
```

An attempted mutation of the frozen own data property can
throw in strict mode.

For nested plain data, use an appropriate deep-freeze
utility in tests.

### 16.6 Debugging TanStack Query Cache Updates

Inspect:

- The query key.
- Cached data before the update.
- Cached data after the update.
- Whether setQueryData() was called.
- Whether the original data was directly mutated.
- Whether the expected cache entry exists.
- Whether the InfiniteData structure was preserved.
- Whether a refetch overwrote the local update.

Useful tools include:

- TanStack Query Devtools.
- Browser DevTools.
- IDE breakpoints.
- queryClient.getQueryData().
- queryClient.getQueryState().

### 16.7 Troubleshooting Reference

| Symptom | Possible Cause |
|---|---|
| State changed but UI did not update | Same state reference |
| Original object unexpectedly changed | Shared nested reference |
| Memoized calculation is outdated | Mutated dependency |
| Effect does not rerun | Dependency identity unchanged |
| Effect reruns unnecessarily | Equivalent object recreated |
| Rollback does not restore previous data | Mutated snapshot |
| Frozen object still changes internally | Shallow freeze or internal state |
| Cloned object loses methods | Prototype not preserved |
| Deep clone throws | Unsupported value |
| Large memory consumption | Excessive cloning or retained snapshots |

---

## 17. Automated Testing

Immutability should be tested through both data correctness
and reference behavior.

### 17.1 Example Utility

```typescript
export interface Repository {
  id: number;
  name: string;
  statistics: {
    stars: number;
    forks: number;
  };
}

export function updateRepositoryStars(
  repositories: readonly Repository[],
  repositoryId: number,
  stars: number
): readonly Repository[] {
  const index = repositories.findIndex(
    (repository) =>
      repository.id === repositoryId
  );

  if (index === -1) {
    return repositories;
  }

  const repository = repositories[index];

  if (repository.statistics.stars === stars) {
    return repositories;
  }

  return repositories.with(index, {
    ...repository,
    statistics: {
      ...repository.statistics,
      stars,
    },
  });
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
  updateRepositoryStars,
  type Repository,
} from "./update-repository-stars";

describe("updateRepositoryStars", () => {
  function createRepositories(): Repository[] {
    return [
      {
        id: 1,
        name: "SignalBoard",
        statistics: {
          stars: 100,
          forks: 20,
        },
      },
      {
        id: 2,
        name: "SportMetrics",
        statistics: {
          stars: 200,
          forks: 30,
        },
      },
    ];
  }

  it("updates the matching repository", () => {
    const repositories = createRepositories();

    const result = updateRepositoryStars(
      repositories,
      1,
      150
    );

    expect(
      result[0].statistics.stars
    ).toBe(150);
  });

  it("preserves unrelated property values", () => {
    const repositories = createRepositories();

    const result = updateRepositoryStars(
      repositories,
      1,
      150
    );

    expect(result[0]).toEqual({
      id: 1,
      name: "SignalBoard",
      statistics: {
        stars: 150,
        forks: 20,
      },
    });
  });

  it("does not mutate the original data", () => {
    const repositories = createRepositories();

    const original = structuredClone(
      repositories
    );

    updateRepositoryStars(
      repositories,
      1,
      150
    );

    expect(repositories).toEqual(original);
  });

  it("returns a new array when data changes", () => {
    const repositories = createRepositories();

    const result = updateRepositoryStars(
      repositories,
      1,
      150
    );

    expect(result).not.toBe(repositories);
  });

  it("creates a new modified repository", () => {
    const repositories = createRepositories();

    const result = updateRepositoryStars(
      repositories,
      1,
      150
    );

    expect(result[0]).not.toBe(
      repositories[0]
    );
  });

  it("creates a new nested statistics object", () => {
    const repositories = createRepositories();

    const result = updateRepositoryStars(
      repositories,
      1,
      150
    );

    expect(result[0].statistics).not.toBe(
      repositories[0].statistics
    );
  });

  it("preserves unchanged repository references", () => {
    const repositories = createRepositories();

    const result = updateRepositoryStars(
      repositories,
      1,
      150
    );

    expect(result[1]).toBe(
      repositories[1]
    );
  });

  it("returns the original array for an unknown id", () => {
    const repositories = createRepositories();

    const result = updateRepositoryStars(
      repositories,
      999,
      150
    );

    expect(result).toBe(repositories);
  });

  it("returns the original array for a no-op update", () => {
    const repositories = createRepositories();

    const result = updateRepositoryStars(
      repositories,
      1,
      100
    );

    expect(result).toBe(repositories);
  });

  it("handles an empty collection", () => {
    const repositories: Repository[] = [];

    const result = updateRepositoryStars(
      repositories,
      1,
      150
    );

    expect(result).toBe(repositories);
    expect(result).toEqual([]);
  });
});
```

These tests verify:

- Correct transformed values.
- Preservation of original data.
- New references for modified containers.
- Structural sharing for unchanged records.
- No-op behavior.
- Empty collection handling.

### 17.3 Testing with Frozen Input

```typescript
it("supports frozen input without mutation", () => {
  const repository = Object.freeze({
    id: 1,
    name: "SignalBoard",
    statistics: Object.freeze({
      stars: 100,
      forks: 20,
    }),
  });

  const repositories = Object.freeze([
    repository,
  ]);

  const result = updateRepositoryStars(
    repositories,
    1,
    150
  );

  expect(
    result[0].statistics.stars
  ).toBe(150);

  expect(
    repository.statistics.stars
  ).toBe(100);
});
```

Freezing the input can expose accidental mutation during
test execution.

### 17.4 Testing Reducer Immutability

```typescript
it("adds a bookmark without mutating state", () => {
  const state: BookmarkState = {
    bookmarks: [],
  };

  const bookmark: Bookmark = {
    key: "technology:1",
    title: "React",
  };

  const result = bookmarkReducer(state, {
    type: "bookmark/added",
    payload: bookmark,
  });

  expect(state.bookmarks).toEqual([]);

  expect(result.bookmarks).toEqual([
    bookmark,
  ]);

  expect(result).not.toBe(state);

  expect(result.bookmarks).not.toBe(
    state.bookmarks
  );
});
```

Test duplicate prevention:

```typescript
it("preserves state when a bookmark already exists", () => {
  const bookmark: Bookmark = {
    key: "technology:1",
    title: "React",
  };

  const state: BookmarkState = {
    bookmarks: [bookmark],
  };

  const result = bookmarkReducer(state, {
    type: "bookmark/added",
    payload: bookmark,
  });

  expect(result).toBe(state);
});
```

### 17.5 Testing TanStack Query Cache Immutability

```typescript
import {
  QueryClient,
} from "@tanstack/react-query";

it("preserves the previous cache snapshot", () => {
  const queryClient = new QueryClient();

  const queryKey = ["repositories", "octocat"];

  const original = [
    { id: 1, stars: 100 },
    { id: 2, stars: 200 },
  ];

  queryClient.setQueryData(
    queryKey,
    original
  );

  const previous =
    queryClient.getQueryData<
      typeof original
    >(queryKey);

  queryClient.setQueryData<typeof original>(
    queryKey,
    (current) =>
      current?.map((repository) =>
        repository.id === 1
          ? {
              ...repository,
              stars: 150,
            }
          : repository
      )
  );

  const updated =
    queryClient.getQueryData<
      typeof original
    >(queryKey);

  expect(previous?.[0].stars).toBe(100);

  expect(updated?.[0].stars).toBe(150);

  expect(updated).not.toBe(previous);

  expect(updated?.[1]).toBe(previous?.[1]);

  queryClient.clear();
});
```

Each test should use an isolated QueryClient when cache
behavior is being tested.

### 17.6 Testing Strategy

Do not test implementation details unnecessarily.

For example, a test should not require object spread if
another implementation provides the same correct behavior.

Test reference identity when preserving or changing that
identity is an intentional part of the function's contract.

Relevant assertions:

| Assertion | Purpose |
|---|---|
| toEqual() | Verify structural data equality |
| toBe() | Verify identity or primitive equality |
| not.toBe() | Verify distinct references |
| toThrow() | Verify expected mutation protection |
| toHaveLength() | Verify collection size |

---

## 18. Professional Use Cases

### 18.1 E-commerce Shopping Carts

Immutable operations support:

- Adding products.
- Removing products.
- Updating quantities.
- Calculating totals.
- Preserving previous cart snapshots.
- Optimistic server synchronization.

### 18.2 Enterprise Dashboards

Multiple widgets may consume the same underlying dataset.

Immutable transformations allow each widget to:

- Filter records.
- Sort results.
- Calculate summaries.
- Prepare chart data.

One widget should not unexpectedly modify another widget's
source data.

### 18.3 Document Editors

Immutable state snapshots can support:

- Undo.
- Redo.
- Change history.
- Version comparisons.
- Predictable editing operations.

Large document histories may require specialized data
structures or patch-based storage.

### 18.4 Sports Analytics

Immutable transformations are useful when:

- Preparing player rankings.
- Calculating derived metrics.
- Comparing teams.
- Filtering historical game records.
- Generating chart datasets.
- Preserving original statistical data.

Large statistical aggregations should generally be performed
closer to the database when appropriate.

### 18.5 Shared Application Preferences

Immutable state updates can manage:

- Theme preferences.
- Display settings.
- Saved filters.
- Selected categories.
- Dashboard configuration.

No-op detection can prevent unnecessary updates when a
preference already has the requested value.

### 18.6 Multi-Source Search

Different result categories may share cached data across
multiple consumers.

Immutable transformations help preserve:

- Original API responses.
- Query cache integrity.
- Independent filtered representations.
- Predictable pagination results.

### 18.7 Optimistic User Interfaces

Applications can preserve previous snapshots while displaying
optimistic changes.

Examples include:

- Saving bookmarks.
- Liking content.
- Updating tasks.
- Editing profile information.
- Changing notification preferences.

Rollback and concurrent mutation handling must be designed
according to the application's requirements.

---

## 19. Interview Preparation

### Question 1

What is immutability?

<details>
<summary>View answer</summary>

Immutability is the practice of preserving existing data
rather than modifying it directly.

When a change is required, a new representation is created
while the previous version remains unchanged.

It supports predictable state management, debugging, and
reference-based change detection.

</details>

### Question 2

Does const make an object immutable?

<details>
<summary>View answer</summary>

No.

const prevents reassignment of the variable binding.

It does not prevent modification of the object's properties
or internal state.

</details>

### Question 3

What is the difference between a shallow copy and a deep copy?

<details>
<summary>View answer</summary>

A shallow copy creates a new outer container while retaining
references to nested objects.

A deep copy creates independent copies of supported nested
data structures.

Object spread and array spread are shallow copying operations.

structuredClone() supports deep cloning of many common
JavaScript data structures.

</details>

### Question 4

What is structural sharing?

<details>
<summary>View answer</summary>

Structural sharing reuses unchanged portions of a data
structure while creating new references for modified portions.

It avoids unnecessarily copying unrelated data and supports
reference-based optimizations.

Shared branches must continue to be treated as immutable.

</details>

### Question 5

Why is immutability important in React?

<details>
<summary>View answer</summary>

React treats state as snapshots and uses Object.is() comparisons
in state updates and dependency checking.

Mutating existing state can preserve its reference and prevent
changes from being detected through these mechanisms.

Immutable updates create new references for changed data
while preserving previous state snapshots.

</details>

### Question 6

Does React perform a deep comparison of state?

<details>
<summary>View answer</summary>

React does not generally perform recursive deep comparisons
to determine whether state values have changed.

State equality checks use Object.is() semantics.

React.memo() compares individual props using Object.is()
by default.

This is why reference identity is important.

</details>

### Question 7

Why can mutating an object cause useMemo() to return outdated data?

<details>
<summary>View answer</summary>

useMemo() compares its dependency values using Object.is().

If an object is mutated without changing its reference,
React may consider that dependency unchanged and reuse the
previous memoized result.

</details>

### Question 8

Is Object.freeze() a deep immutability mechanism?

<details>
<summary>View answer</summary>

No.

Object.freeze() freezes an object's own properties.

Nested objects remain mutable unless separately frozen.

It also does not necessarily prevent changes to internal
state, such as Map or Set entries.

</details>

### Question 9

Does TypeScript readonly guarantee runtime immutability?

<details>
<summary>View answer</summary>

No.

readonly provides compile-time restrictions.

The generated JavaScript object remains mutable unless
runtime protection is separately applied.

Other mutable aliases can also modify the same object.

</details>

### Question 10

Why should JSON serialization not be used as a universal deep clone?

<details>
<summary>View answer</summary>

JSON serialization does not preserve all JavaScript data types.

It can change Date objects into strings, omit undefined
properties, lose Map and Set data, and fail for circular
references or BigInt values.

structuredClone() supports more data structures but also
has limitations.

</details>

### Question 11

Is mutation always bad?

<details>
<summary>View answer</summary>

No.

Mutation of privately owned temporary data can be appropriate
and efficient.

The primary concern is unintended mutation of shared,
externally owned, or previously published data.

A function can mutate a locally created accumulator while
remaining externally pure.

</details>

### Question 12

How does Immer simplify immutable updates?

<details>
<summary>View answer</summary>

Immer provides draft objects that allow mutation-like syntax.

It tracks changes made to the draft and produces a new
immutable state representation with structural sharing.

The original state remains unchanged.

</details>

### Question 13

Why can Redux Toolkit reducers use mutation-like syntax?

<details>
<summary>View answer</summary>

Redux Toolkit uses Immer internally in createSlice() and
createReducer().

The reducer receives a draft state.

Immer converts draft modifications into immutable updates.

Ordinary reducers without Immer must not directly mutate
existing state.

</details>

### Question 14

Why must TanStack Query cache updates be immutable?

<details>
<summary>View answer</summary>

Cached data can be shared by multiple observers.

Direct mutation can corrupt previous snapshots and interfere
with change detection or rendering optimizations.

setQueryData() should return a new representation when
cached data changes.

</details>

### Question 15

What is the relationship between immutability and optimistic updates?

<details>
<summary>View answer</summary>

Optimistic updates often preserve a previous state snapshot
for rollback.

Immutable updates allow the optimistic representation to
change without corrupting the previous snapshot.

Additional coordination is necessary when multiple optimistic
mutations overlap.

</details>

### Question 16

Why might a reducer return the original state?

<details>
<summary>View answer</summary>

When an action does not produce a meaningful change,
returning the original state preserves reference identity.

This can avoid unnecessary rendering and recalculation.

Examples include adding an existing bookmark or updating a
property to its current value.

</details>

### Question 17

Does structural sharing eliminate all copying costs?

<details>
<summary>View answer</summary>

No.

Structural sharing avoids copying unchanged nested objects.

However, ordinary JavaScript arrays and objects along the
modified path must still be copied.

Updating one item in a large array can therefore still
require linear traversal or copying.

</details>

---

## 20. Independent Practice Exercises

These exercises are optional reference material.

They are not prerequisites for continuing the handbook.

### Exercise 1 — Nested State Update

Given:

```typescript
const state = {
  developer: {
    username: "octocat",
    statistics: {
      stars: 100,
      forks: 20,
    },
  },
  preferences: {
    theme: "dark",
  },
};
```

Requirements:

- Update stars to 150.
- Preserve the original state.
- Preserve the preferences reference.
- Create new references only along the modified path.
- Write reference identity assertions.

### Exercise 2 — Immutable Bookmark Collection

Given:

```typescript
const bookmarks = [
  {
    key: "technology:1",
    title: "React",
  },
  {
    key: "developer:1",
    title: "octocat",
  },
];
```

Implement:

```typescript
addBookmark(bookmarks, bookmark);

removeBookmark(bookmarks, key);

updateBookmarkTitle(bookmarks, key, title);

clearBookmarks(bookmarks);
```

Acceptance criteria:

- No input mutation.
- No duplicate bookmark keys.
- Unchanged records retain their references.
- No-op operations preserve the original collection reference.
- Empty collections are handled.
- Each operation has automated tests.

### Exercise 3 — Identify Reference Relationships

Given:

```typescript
const first = {
  profile: {
    name: "Alex",
  },
};

const second = {
  ...first,
};

const third = {
  ...first,
  profile: {
    ...first.profile,
  },
};

second.profile.name = "Sam";
```

Determine:

- first.profile.name.
- second.profile.name.
- third.profile.name.
- Whether first === second.
- Whether first.profile === second.profile.
- Whether first.profile === third.profile.

Explain the result of every comparison.

### Exercise 4 — TanStack Query Cache Update

Create a QueryClient containing three cached repository records.

Implement an immutable cache update that changes the stars
property of one repository.

Acceptance criteria:

- The previous cached snapshot remains unchanged.
- The updated repository contains the new value.
- The modified repository receives a new reference.
- Unchanged repositories retain their references.
- Missing cache data is handled safely.

### Exercise 5 — Manual Updates vs Immer

Implement the same deeply nested state update using:

1. Object spread.
2. Immer.

Compare:

- Readability.
- Reference identity.
- Structural sharing.
- Dependency requirements.
- Behavior for no-op updates.
- Suitability for simple and complex state structures.

### Exercise 6 — Cloning Behavior

Create an object containing:

- A Date.
- A Map.
- A Set.
- An undefined property.
- A nested array.
- A circular reference.

Investigate the behavior of:

- Object spread.
- JSON serialization.
- structuredClone().

Document which operations preserve each data structure and
which operations fail or lose information.

---

## 21. Key Takeaways

- Immutability preserves existing data when producing changes.
- Primitive JavaScript values are immutable.
- Objects and arrays are mutable by default.
- const prevents reassignment, not object mutation.
- Copying an object reference does not copy the object.
- Object spread and array spread produce shallow copies.
- Nested immutable updates require copying the modified path.
- Structural sharing preserves unchanged references.
- Deep cloning is not necessary for every state update.
- structuredClone() supports many common data structures but
  does not clone arbitrary JavaScript objects.
- Object.freeze() is shallow and has internal-state limitations.
- TypeScript readonly is a compile-time restriction.
- React state should be treated as immutable snapshots.
- Reference identity affects React state updates, memoization,
  and effect dependencies.
- TanStack Query cache updates must be immutable.
- TanStack Query structural sharing does not prevent mutation.
- Immer simplifies complex immutable updates.
- Local mutation can be safe when data is privately owned.
- Returning the original reference for a no-op can be useful.
- Immutable state updates do not automatically solve concurrency.
- Performance decisions should consider allocation, traversal,
  memory usage, and actual measurements.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Map and Set](map-and-set.md)
- [Array Transformations](array-transformations.md)
- [Pure Functions](pure-functions.md)

### TypeScript

- [Utility Types](../typescript/utility-types.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Assertions](../typescript/type-assertions.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Controlled Components](../react/controlled-components.md)
- [Derived State](../react/derived-state.md)
- [Stale Closures](../react/stale-closures.md)
- [Memoization](../react/memoization.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Component Composition](../react/component-composition.md)

### TanStack Query

- Caching and Freshness — planned: ../tanstack-query/caching-and-freshness.md
- Infinite Queries — planned: ../tanstack-query/infinite-queries.md

### State Management

- State Ownership — planned: ../state-management/state-ownership.md
- Local vs Shared State — planned: ../state-management/local-vs-shared-state.md
- State Selectors — planned: ../state-management/state-selectors.md
- State Persistence — planned: ../state-management/state-persistence.md

### Architecture

- Separation of Concerns — planned: ../architecture/separation-of-concerns.md
- Single Responsibility — planned: ../architecture/single-responsibility.md

### Testing

- Testing Fundamentals — planned: ../testing/testing-fundamentals.md
- Test Isolation — planned: ../testing/test-isolation.md
- Regression Testing — planned: ../testing/regression-testing.md

---

## 23. Official Documentation

### JavaScript

- [MDN — JavaScript Data Types and Data Structures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures)
- [MDN — const](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const)
- [MDN — Spread Syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax)
- [MDN — Object.freeze()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze)
- [MDN — Object.seal()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/seal)
- [MDN — structuredClone()](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone)
- [MDN — Array.toSorted()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted)
- [MDN — Array.toSpliced()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSpliced)
- [MDN — Array.with()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/with)

### TypeScript

- [TypeScript — Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html)
- [TypeScript — Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

### React

- [React — Updating Objects in State](https://react.dev/learn/updating-objects-in-state)
- [React — Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)
- [React — State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React — useState](https://react.dev/reference/react/useState)
- [React — useReducer](https://react.dev/reference/react/useReducer)
- [React — useMemo](https://react.dev/reference/react/useMemo)
- [React — memo](https://react.dev/reference/react/memo)

### TanStack Query

- [TanStack Query — QueryClient](https://tanstack.com/query/latest/docs/reference/QueryClient)
- [TanStack Query — Render Optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations)
- [TanStack Query — Optimistic Updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates)

### Immer and Redux Toolkit

- [Immer — Documentation](https://immerjs.github.io/immer/)
- [Redux Toolkit — Writing Reducers with Immer](https://redux-toolkit.js.org/usage/immer-reducers)

### Testing

- [Vitest — Documentation](https://vitest.dev/guide/)
- [Vitest — Expect API](https://vitest.dev/api/expect.html)

---

## Article Review Checklist

- [x] Immutability definition documented.
- [x] Mutation and data ownership documented.
- [x] Primitive and reference values documented.
- [x] Shallow and deep copying documented.
- [x] Structural sharing documented.
- [x] Immutable object and array operations documented.
- [x] Map and Set updates documented.
- [x] Runtime freezing documented.
- [x] TypeScript readonly documented.
- [x] React state integration documented.
- [x] React memoization integration documented.
- [x] TanStack Query integration documented.
- [x] Optimistic updates documented.
- [x] Immer documented.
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
