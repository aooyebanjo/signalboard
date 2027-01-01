
# Generics

[Return to Handbook Home](../README.md)

## Article Metadata

| Property | Value |
|---|---|
| Category | TypeScript |
| Subcategory | Type System and Reusable Abstractions |
| Difficulty | Beginner to Advanced |
| Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Applied throughout the application |
| Documentation Status | Draft |
| Source Verification | Pending |
| Related Features | Technology, Developers, Locations, Analytics, Discover |
| Applicable Technologies | TypeScript, React, Next.js, TanStack Query v5, Zod |
| Keywords | Generics, type parameters, constraints, inference, keyof, reusable types, type safety |

---

# Part A — Quick Engineering Reference

## 1. Definition

Generics are a TypeScript feature that allows functions, interfaces, type aliases, classes and other abstractions to operate with different types while preserving type safety and relationships between those types.

Instead of defining a separate implementation for every possible data type, generics allow an implementation to accept a type as a parameter.

```typescript
function identity<T>(value: T): T {
  return value;
}
```

In this example:

- `T` is a type parameter.
- `value: T` means the argument must conform to the supplied or inferred type.
- The return type `T` establishes a relationship between the input and output.
- TypeScript determines the concrete type when the function is used.

```typescript
const name = identity<string>("SignalBoard");
const count = identity<number>(100);
const enabled = identity<boolean>(true);
```

The same function operates on different types without sacrificing type information.

Generics provide compile-time type safety. They do not perform runtime validation.

---

## 2. Problem Statement

Consider a function that returns the first item from an array.

Without generics, separate functions might be created for different types.

```typescript
function getFirstString(items: string[]): string | undefined {
  return items[0];
}

function getFirstNumber(items: number[]): number | undefined {
  return items[0];
}

function getFirstBoolean(items: boolean[]): boolean | undefined {
  return items[0];
}
```

These functions perform the same operation.

The only difference is the type of data they accept.

### 2.1 Using any

One possible solution is to use `any`.

```typescript
function getFirst(items: any[]): any {
  return items[0];
}

const result = getFirst([10, 20, 30]);

result.toUpperCase();
```

TypeScript does not report an error for `toUpperCase()` because the result is typed as `any`.

However, the value is a number.

This can produce a runtime error.

Using `any` has removed the type relationship between the array and its returned item.

### 2.2 Using unknown

```typescript
function getFirst(items: unknown[]): unknown {
  return items[0];
}

const result = getFirst([10, 20, 30]);
```

This is safer than `any` because TypeScript requires the result to be narrowed before it can be used.

However, TypeScript no longer knows that the returned value originated from a number array.

### 2.3 Using generics

```typescript
function getFirst<T>(
  items: readonly T[]
): T | undefined {
  return items[0];
}

const number = getFirst([10, 20, 30]);
const name = getFirst(["React", "Vue", "Flutter"]);
```

TypeScript infers:

```typescript
// number: number | undefined

// name: string | undefined
```

The generic implementation:

- Avoids duplication.
- Preserves type information.
- Prevents incompatible operations.
- Handles multiple data types.
- Explicitly represents the possibility of an empty array.

### 2.4 Engineering principle

Generics allow an abstraction to remain reusable without becoming unnecessarily permissive.

---

## 3. When to Use Generics

Generics are useful when an operation or structure remains consistent but the type of data varies.

| Engineering Problem | Generic Application |
|---|---|
| Reusable API responses | `ApiResponse<T>` |
| Paginated results | `PaginatedResponse<T>` |
| Reusable collection utilities | `findById<T>()` |
| Reusable React components | `DataList<T>` |
| Custom React hooks | `useDebouncedValue<T>()` |
| Server-state management | `useQuery<T>()` |
| Runtime schema parsing | Schema-dependent return types |
| Data transformation | `transform<TInput, TOutput>()` |
| Object property access | `getProperty<T, K>()` |
| Reusable test factories | `createFixture<T>()` |
| Shared state structures | `AsyncState<T>` |
| Caching mechanisms | `Cache<TKey, TValue>` |

Generics should represent meaningful relationships between types rather than simply making every implementation accept arbitrary data.

---

## 4. Quick Implementation

### 4.1 Generic function

```typescript
function wrap<T>(value: T): T[] {
  return [value];
}

const numbers = wrap(10);
const strings = wrap("SignalBoard");
```

### 4.2 Generic interface

```typescript
interface ApiResponse<T> {
  data: T;
  message: string;
}
```

```typescript
interface Developer {
  id: number;
  username: string;
}

const response: ApiResponse<Developer> = {
  data: {
    id: 1,
    username: "octocat",
  },
  message: "Developer retrieved successfully",
};
```

### 4.3 Generic type alias

```typescript
type Nullable<T> = T | null;

type DeveloperName = Nullable<string>;
type DeveloperId = Nullable<number>;
```

### 4.4 Multiple type parameters

```typescript
function createPair<TFirst, TSecond>(
  first: TFirst,
  second: TSecond
): [TFirst, TSecond] {
  return [first, second];
}

const pair = createPair("React", 19);
```

The inferred type is:

```typescript
[string, number]
```

### 4.5 Generic constraint

```typescript
function getLength<T extends { length: number }>(
  value: T
): number {
  return value.length;
}

getLength("SignalBoard");
getLength([1, 2, 3]);

// Compilation error:
// getLength(100);
```

The constraint guarantees that the supplied value has a numeric `length` property.

---

## 5. SignalBoard Implementation

Generics are relevant throughout SignalBoard because the application processes different domain models through similar engineering patterns.

The following implementations illustrate how those patterns apply to SignalBoard.

They are representative examples rather than verified copies of the current repository source.

### 5.1 Technology feature

Technology stories can be represented using a reusable paginated response structure.

```typescript
interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    hasMore: boolean;
  };
}
```

```typescript
interface TechnologyStory {
  id: number;
  title: string;
  score: number;
}

type TechnologyResponse =
  PaginatedResponse<TechnologyStory>;
```

The pagination structure can be reused without losing information about the individual story items.

### 5.2 Developers feature

The same generic structure can represent GitHub repositories.

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
}

type RepositoryResponse =
  PaginatedResponse<Repository>;
```

Both features can share a response abstraction while retaining their domain-specific types.

However, sharing a generic response structure does not mean that both features must use the same pagination algorithm.

SignalBoard's Technology feature uses an offset-based lookahead strategy, while the Developers feature uses upstream-controlled page-based pagination.

The type abstraction and pagination implementation are separate engineering concerns.

### 5.3 Locations feature

A generic transformation function can convert external API results into internal application models.

```typescript
function transformItems<TInput, TOutput>(
  items: readonly TInput[],
  transform: (item: TInput) => TOutput
): TOutput[] {
  return items.map(transform);
}
```

```typescript
interface ExternalLocation {
  formatted: string;
  lat: number;
  lon: number;
}

interface Location {
  name: string;
  latitude: number;
  longitude: number;
}
```

```typescript
function normalizeLocation(
  item: ExternalLocation
): Location {
  return {
    name: item.formatted,
    latitude: item.lat,
    longitude: item.lon,
  };
}
```

```typescript
const locations = transformItems(
  externalLocations,
  normalizeLocation
);
```

TypeScript infers:

```typescript
Location[]
```

This demonstrates the relationship between an external input type and a normalized output type.

### 5.4 Analytics feature

Generic aggregation utilities can operate on different datasets.

```typescript
function sumBy<T>(
  items: readonly T[],
  selector: (item: T) => number
): number {
  return items.reduce(
    (total, item) => total + selector(item),
    0
  );
}
```

```typescript
const totalStars = sumBy(
  repositories,
  repository => repository.stars
);

const totalScore = sumBy(
  stories,
  story => story.score
);
```

The aggregation algorithm remains the same.

The selector determines which numeric property is aggregated.

### 5.5 Discover feature

Discover combines results from multiple external sources.

A generic deduplication utility can preserve the type of its input collection.

```typescript
function uniqueBy<T, TKey>(
  items: readonly T[],
  getKey: (item: T) => TKey
): T[] {
  const seen = new Map<TKey, T>();

  for (const item of items) {
    const key = getKey(item);

    if (!seen.has(key)) {
      seen.set(key, item);
    }
  }

  return [...seen.values()];
}
```

Example usage:

```typescript
const uniqueResults = uniqueBy(
  results,
  result => `${result.type}:${result.id}`
);
```

This implementation uses a first-occurrence-wins strategy.

The composite key prevents unrelated result categories from being treated as duplicates merely because they share an identifier.

### 5.6 TanStack Query

TanStack Query uses generics to represent query data, errors, selected data and query keys.

```typescript
async function fetchRepositories():
  Promise<Repository[]> {
  // Fetch and validate repository data.
  return [];
}
```

```typescript
const query = useQuery({
  queryKey: ["repositories"],
  queryFn: fetchRepositories,
});
```

Because `fetchRepositories` has a defined return type, TanStack Query can infer the type of `query.data`.

```typescript
// query.data:
// Repository[] | undefined
```

This demonstrates why well-typed API functions are important.

Type information flows from the API function into the query hook and subsequently into the UI.

### 5.7 Source verification

| Feature | Source Area | Verification |
|---|---|---|
| Technology | Story models and query hooks | Pending |
| Developers | Repository models and pagination | Pending |
| Locations | Geocoding response normalization | Pending |
| Analytics | Aggregation utilities | Pending |
| Discover | Result models, deduplication and query hooks | Pending |
| Shared | API types and reusable utilities | Pending |

Exact source references should be established during the handbook verification milestone.

---

## 6. Common Mistakes

### 6.1 Using any instead of a generic

Incorrect:

```typescript
function first(items: any[]): any {
  return items[0];
}
```

Preferred:

```typescript
function first<T>(
  items: readonly T[]
): T | undefined {
  return items[0];
}
```

### 6.2 Accessing properties without constraints

Incorrect:

```typescript
function getId<T>(item: T) {
  return item.id;
}
```

TypeScript cannot guarantee that `T` has an `id` property.

Correct:

```typescript
function getId<T extends { id: string | number }>(
  item: T
): T["id"] {
  return item.id;
}
```

### 6.3 Introducing unnecessary type parameters

Unnecessary:

```typescript
function printMessage<T extends string>(
  message: T
): void {
  console.log(message);
}
```

Simpler:

```typescript
function printMessage(message: string): void {
  console.log(message);
}
```

The generic parameter does not establish a useful relationship in this implementation.

### 6.4 Assuming generics validate API responses

```typescript
async function fetchData<T>(
  url: string
): Promise<T> {
  const response = await fetch(url);

  return response.json();
}
```

The generic return type does not guarantee that the response contains the expected structure.

Runtime validation is still required.

### 6.5 Assuming two values of T must have identical contents

```typescript
function compare<T>(first: T, second: T) {
  return first === second;
}
```

The generic type establishes type compatibility.

It does not guarantee value equality, reference equality or structural equality.

### 6.6 Overconstraining a generic

```typescript
function getName<T extends Developer>(
  item: T
): string {
  return item.username;
}
```

If the function only requires a username, a narrower constraint is more reusable.

```typescript
function getName<T extends { username: string }>(
  item: T
): string {
  return item.username;
}
```

If preserving `T` is unnecessary, an ordinary parameter type may be even simpler.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Type parameters versus value parameters

Consider:

```typescript
function identity<T>(value: T): T {
  return value;
}
```

There are two different kinds of parameters.

| Parameter | Kind | Purpose |
|---|---|---|
| `T` | Type parameter | Represents a type |
| `value` | Value parameter | Represents runtime data |

When calling:

```typescript
identity<string>("React");
```

- `string` is a type argument.
- `"React"` is a value argument.

Type arguments are used during type checking.

Value arguments exist when JavaScript executes.

### 7.2 Type inference

TypeScript can often determine a generic type argument automatically.

```typescript
function createArray<T>(value: T): T[] {
  return [value];
}

const result = createArray(100);
```

TypeScript infers `T` as `number` in this example.

Explicit type arguments are not always necessary.

```typescript
const result = createArray<number>(100);
```

Both implementations produce a number array.

Prefer inference when it is accurate and readable.

### 7.3 Parametric polymorphism

Generics are an example of parametric polymorphism.

Parametric polymorphism allows an implementation to operate over multiple types using a consistent algorithm.

```typescript
function reverse<T>(
  items: readonly T[]
): T[] {
  return [...items].reverse();
}
```

The implementation does not need to know whether the array contains:

- Numbers.
- Strings.
- Developers.
- Technology stories.
- Locations.
- Other objects.

It only needs to know that it is operating on an array.

### 7.4 Type relationships

The most important characteristic of generics is their ability to express relationships.

```typescript
function identity<T>(value: T): T {
  return value;
}
```

The relationship is:

```text
Input type = Output type
```

Another example:

```typescript
function mapItems<TInput, TOutput>(
  items: readonly TInput[],
  mapper: (item: TInput) => TOutput
): TOutput[] {
  return items.map(mapper);
}
```

The relationships are:

```text
Array element type = Mapper input type

Mapper return type = Output array element type
```

This is more meaningful than simply accepting multiple types.

### 7.5 Structural typing

TypeScript primarily uses structural typing.

A value satisfies a type when its structure is compatible with that type.

```typescript
interface Identifiable {
  id: number;
}

function getId<T extends Identifiable>(
  item: T
): number {
  return item.id;
}
```

```typescript
getId({
  id: 1,
  title: "Technology story",
});

getId({
  id: 2,
  username: "octocat",
});
```

Both objects satisfy the constraint even though they represent different domain models.

### 7.6 Type erasure

TypeScript removes generic type information when generating JavaScript.

TypeScript:

```typescript
function identity<T>(value: T): T {
  return value;
}
```

Generated JavaScript:

```javascript
function identity(value) {
  return value;
}
```

The JavaScript runtime does not know what `T` represents.

Consequently, the following is not valid:

```typescript
function createValue<T>(): T {
  // Invalid: T is not a runtime constructor.
  return new T();
}
```

A constructor or factory must be supplied when runtime object creation is required.

### 7.7 Generics versus union types

A union represents one of several possible types.

```typescript
function process(
  value: string | number
): string | number {
  return value;
}
```

The caller receives a union.

```typescript
const result = process("React");

// string | number
```

A generic can preserve the relationship with the supplied argument.

```typescript
function processGeneric<T extends string | number>(
  value: T
): T {
  return value;
}

const result = processGeneric("React");
```

Here, the result retains the inferred string literal type.

Use unions to represent alternatives.

Use generics to preserve type relationships across an abstraction.

### 7.8 Generics versus function overloads

Overloads describe multiple supported call signatures.

```typescript
function convert(value: string): number;
function convert(value: number): string;

function convert(
  value: string | number
): string | number {
  return typeof value === "string"
    ? Number(value)
    : String(value);
}
```

Overloads are appropriate when different input types require different return types or behaviors.

Generics are often preferable when the relationship can be described by a single reusable type pattern.

---

## 8. How Generics Work

Consider the following implementation:

```typescript
function getProperty<T, K extends keyof T>(
  object: T,
  key: K
): T[K] {
  return object[key];
}
```

Usage:

```typescript
const developer = {
  id: 1,
  username: "octocat",
  followers: 500,
};

const username = getProperty(
  developer,
  "username"
);
```

### Step 1 — Infer the object type

TypeScript determines `T` from the first argument.

```typescript
type T = {
  id: number;
  username: string;
  followers: number;
};
```

### Step 2 — Determine the valid keys

```typescript
keyof T
```

Produces:

```typescript
"id" | "username" | "followers"
```

### Step 3 — Infer the key type

The supplied key is `"username"`.

Therefore:

```typescript
type K = "username";
```

### Step 4 — Validate the constraint

TypeScript checks whether:

```typescript
K extends keyof T
```

The key is valid because `"username"` exists in `T`.

### Step 5 — Resolve the indexed access type

```typescript
T[K]
```

Becomes:

```typescript
T["username"]
```

Which resolves to:

```typescript
string
```

### Step 6 — Determine the return type

```typescript
const username: string =
  getProperty(developer, "username");
```

An invalid property is rejected during type checking.

```typescript
// Compilation error:
getProperty(developer, "salary");
```

This is a practical example of dependent generic constraints.

The valid values of `K` depend on the inferred type of `T`.

---

## 9. Detailed Implementation Patterns

### 9.1 Generic functions

```typescript
function findFirst<T>(
  items: readonly T[],
  predicate: (item: T) => boolean
): T | undefined {
  return items.find(predicate);
}
```

```typescript
const repository = findFirst(
  repositories,
  item => item.stars > 100
);
```

TypeScript knows that the predicate receives a repository and that the result is a repository or `undefined`.

### 9.2 Generic interfaces

```typescript
interface Collection<T> {
  items: T[];
  total: number;
}
```

```typescript
type StoryCollection =
  Collection<TechnologyStory>;

type DeveloperCollection =
  Collection<Developer>;
```

Generic interfaces are particularly useful for reusable object contracts.

### 9.3 Generic type aliases

```typescript
type Result<TData, TError> =
  | {
      success: true;
      data: TData;
    }
  | {
      success: false;
      error: TError;
    };
```

```typescript
type DeveloperResult =
  Result<Developer, string>;
```

```typescript
function handleResult(
  result: DeveloperResult
): void {
  if (result.success) {
    console.log(result.data.username);
  } else {
    console.error(result.error);
  }
}
```

This combines generics with discriminated unions.

The generic parameters define the data and error types.

The discriminant determines which properties are available.

### 9.4 Generic constraints

```typescript
interface Identifiable {
  id: string | number;
}

function findById<T extends Identifiable>(
  items: readonly T[],
  id: T["id"]
): T | undefined {
  return items.find(item => item.id === id);
}
```

```typescript
const repository = findById(
  repositories,
  123
);
```

The constraint guarantees that every item contains an identifier.

Using `T["id"]` also establishes a relationship between the identifier argument and the collection's identifier type.

### 9.5 Preserving additional properties

Compare the following implementations.

```typescript
interface Named {
  name: string;
}

function preserveName(item: Named): Named {
  return item;
}
```

```typescript
function preserveItem<T extends Named>(
  item: T
): T {
  return item;
}
```

Usage:

```typescript
const repository = {
  name: "signalboard",
  stars: 100,
};
```

```typescript
const first = preserveName(repository);

// first.name is available.
// first.stars is not available in its declared type.
```

```typescript
const second = preserveItem(repository);

// second.name is available.
// second.stars is available.
```

Both functions return the original object at runtime.

However, the generic implementation preserves the more specific compile-time type.

### 9.6 Default generic parameters

Generic parameters can have default types.

```typescript
interface ApiError {
  code: string;
  message: string;
}

type ApiResult<TData, TError = ApiError> =
  | {
      success: true;
      data: TData;
    }
  | {
      success: false;
      error: TError;
    };
```

Usage with the default:

```typescript
type RepositoryResult =
  ApiResult<Repository[]>;
```

Usage with a custom error type:

```typescript
interface ValidationError {
  field: string;
  message: string;
}

type ValidationResult =
  ApiResult<Developer, ValidationError>;
```

Defaults improve usability when one type argument is commonly used.

They do not create runtime default values.

### 9.7 Multiple generic parameters

```typescript
function transform<TInput, TOutput>(
  value: TInput,
  mapper: (value: TInput) => TOutput
): TOutput {
  return mapper(value);
}
```

```typescript
const result = transform(
  {
    id: 1,
    username: "octocat",
  },
  developer => developer.username
);
```

TypeScript infers:

```typescript
TInput = {
  id: number;
  username: string;
}

TOutput = string
```

The final result is a string.

### 9.8 Generic classes

```typescript
class MemoryCache<TKey, TValue> {
  private readonly entries =
    new Map<TKey, TValue>();

  set(key: TKey, value: TValue): void {
    this.entries.set(key, value);
  }

  get(key: TKey): TValue | undefined {
    return this.entries.get(key);
  }

  has(key: TKey): boolean {
    return this.entries.has(key);
  }

  delete(key: TKey): boolean {
    return this.entries.delete(key);
  }

  clear(): void {
    this.entries.clear();
  }
}
```

Usage:

```typescript
const repositoryCache =
  new MemoryCache<number, Repository>();

repositoryCache.set(1, {
  id: 1,
  name: "signalboard",
  stars: 100,
});

const repository = repositoryCache.get(1);
```

Another cache can use different types.

```typescript
const locationCache =
  new MemoryCache<string, Location>();
```

The implementation remains unchanged.

This example is educational. A production cache may additionally require expiration, eviction, concurrency management and memory limits.

TanStack Query already provides specialized server-state caching capabilities.

### 9.9 Generic constructor constraints

Because generic types are erased, a runtime constructor must be provided when creating an instance.

```typescript
function createInstance<T>(
  Constructor: new () => T
): T {
  return new Constructor();
}
```

```typescript
class DeveloperService {
  getName(): string {
    return "Developer service";
  }
}

const service = createInstance(
  DeveloperService
);
```

TypeScript infers `DeveloperService` as the returned instance type.

For constructors with arguments:

```typescript
function createInstanceWithArgs<
  TArgs extends unknown[],
  TInstance
>(
  Constructor: new (...args: TArgs) => TInstance,
  ...args: TArgs
): TInstance {
  return new Constructor(...args);
}
```

This preserves the relationship between constructor parameters and the arguments supplied to the factory.

### 9.10 Generic arrow functions

In a TypeScript file:

```typescript
const identity = <T>(value: T): T => {
  return value;
};
```

In a TSX file, the syntax can be confused with JSX.

Use a trailing comma:

```tsx
const identity = <T,>(value: T): T => {
  return value;
};
```

Alternatively, use a function declaration.

```tsx
function identity<T>(value: T): T {
  return value;
}
```

This is particularly relevant when creating generic utilities and components in React applications.

### 9.11 Generic React components

A generic component can render different collections without depending on a particular domain model.

```tsx
import type { ReactNode } from "react";

interface DataListProps<T> {
  items: readonly T[];
  getKey: (item: T) => string | number;
  renderItem: (item: T) => ReactNode;
  emptyMessage?: string;
}

function DataList<T>({
  items,
  getKey,
  renderItem,
  emptyMessage = "No results found",
}: DataListProps<T>) {
  if (items.length === 0) {
    return <p>{emptyMessage}</p>;
  }

  return (
    <ul className="space-y-3">
      {items.map(item => (
        <li key={getKey(item)}>
          {renderItem(item)}
        </li>
      ))}
    </ul>
  );
}
```

Technology usage:

```tsx
<DataList
  items={stories}
  getKey={story => story.id}
  renderItem={story => (
    <article>
      <h3 className="font-semibold">
        {story.title}
      </h3>
      <p>Score: {story.score}</p>
    </article>
  )}
/>
```

Developers usage:

```tsx
<DataList
  items={repositories}
  getKey={repository => repository.id}
  renderItem={repository => (
    <article>
      <h3 className="font-semibold">
        {repository.name}
      </h3>
      <p>Stars: {repository.stars}</p>
    </article>
  )}
/>
```

#### Engineering benefits

The component owns:

- List rendering.
- Empty-state presentation.
- React key assignment.
- Shared layout.

The consuming feature owns:

- Domain-specific presentation.
- Item identity selection.
- The data model.

The generic parameter connects these responsibilities without coupling the component to a particular feature.

This is an example of component composition and inversion of control.

### 9.12 Generic data table

A generic table can support different row types.

```tsx
import type { ReactNode } from "react";

interface Column<T> {
  id: string;
  header: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  rows: readonly T[];
  columns: readonly Column<T>[];
  getRowKey: (row: T) => string | number;
}

function DataTable<T>({
  rows,
  columns,
  getRowKey,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr>
            {columns.map(column => (
              <th
                key={column.id}
                scope="col"
                className="p-3"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map(row => (
            <tr
              key={getRowKey(row)}
              className="border-t"
            >
              {columns.map(column => (
                <td
                  key={column.id}
                  className="p-3"
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

Repository column definitions:

```tsx
const repositoryColumns: Column<Repository>[] = [
  {
    id: "name",
    header: "Repository",
    render: repository => repository.name,
  },
  {
    id: "stars",
    header: "Stars",
    render: repository => repository.stars,
  },
];
```

```tsx
<DataTable
  rows={repositories}
  columns={repositoryColumns}
  getRowKey={repository => repository.id}
/>
```

This pattern is applicable to:

- Administration dashboards.
- Employee directories.
- Product catalogues.
- Financial reporting systems.
- Sports statistics platforms.

A production table may additionally require sorting, pagination, accessible captions, empty states, keyboard interactions and virtualization.

### 9.13 Generic custom hooks

Consider a hook that debounces a value.

```tsx
"use client";

import { useEffect, useState } from "react";

function useDebouncedValue<T>(
  value: T,
  delay: number
): T {
  const [debouncedValue, setDebouncedValue] =
    useState<T>(() => value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(() => value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
```

Usage with strings:

```tsx
const debouncedSearch =
  useDebouncedValue(searchTerm, 400);
```

Usage with numbers:

```tsx
const debouncedPrice =
  useDebouncedValue(price, 300);
```

Usage with objects:

```tsx
const debouncedFilters =
  useDebouncedValue(filters, 400);
```

The hook preserves the type of the supplied value.

#### React considerations

React compares effect dependencies using `Object.is`.

If an object is recreated during every render, its reference changes.

This can repeatedly restart the debounce timer.

Object dependencies should therefore be managed deliberately.

The function wrappers passed to `useState` and `setDebouncedValue` also prevent function-valued inputs from accidentally being interpreted as React initializers or state updater functions.

### 9.14 Generic asynchronous functions

```typescript
async function execute<T>(
  operation: () => Promise<T>
): Promise<T> {
  return operation();
}
```

```typescript
const developer = await execute(
  () => fetchDeveloper("octocat")
);
```

If `fetchDeveloper` returns `Promise<Developer>`, the generic parameter is inferred as `Developer`.

A wrapper like this should only be introduced when it provides meaningful additional behavior.

For example:

- Error translation.
- Instrumentation.
- Timing.
- Retry policies.
- Resource management.

A wrapper that merely forwards an operation may be unnecessary.

### 9.15 Generic API functions with runtime validation

A common mistake is assuming that a generic API function validates external data.

```typescript
async function fetchJson<T>(
  url: string
): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `HTTP error: ${response.status}`
    );
  }

  return response.json();
}
```

Usage:

```typescript
const developer =
  await fetchJson<Developer>("/api/developer");
```

The caller has declared the expected type.

However, the API could return an incompatible object.

A safer implementation accepts a runtime schema.

```typescript
import { z } from "zod";

async function fetchValidatedJson<
  TSchema extends z.ZodType
>(
  url: string,
  schema: TSchema,
  options?: RequestInit
): Promise<z.output<TSchema>> {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(
      `HTTP error: ${response.status}`
    );
  }

  const data: unknown = await response.json();

  return schema.parseAsync(data);
}
```

Define the schema:

```typescript
const developerSchema = z.object({
  id: z.number(),
  username: z.string(),
  followers: z.number().int().nonnegative(),
});

type DeveloperProfile =
  z.infer<typeof developerSchema>;
```

Usage:

```typescript
const developer = await fetchValidatedJson(
  "/api/developers/octocat",
  developerSchema
);
```

The return type is inferred from the schema.

There are two distinct safety mechanisms:

1. Generics preserve the compile-time relationship between the schema and the returned data.
2. Zod validates the actual response at runtime.

Using `parseAsync` also accommodates schemas containing asynchronous refinements or transformations.

#### Schema input versus output

A schema can transform its input.

```typescript
const numericStringSchema =
  z.string().transform(Number);

type Input =
  z.input<typeof numericStringSchema>;

// string

type Output =
  z.output<typeof numericStringSchema>;

// number
```

An API validation function should return the schema's output type rather than assuming that its input and output types are identical.

### 9.16 Generics in TanStack Query

A simplified representation of the generic parameters used by `useQuery` is:

```typescript
useQuery<
  TQueryFnData,
  TError,
  TData,
  TQueryKey
>
```

| Parameter | Responsibility |
|---|---|
| `TQueryFnData` | Data returned by the query function |
| `TError` | Declared query error type |
| `TData` | Data exposed after selection |
| `TQueryKey` | Query key type |

Consider:

```typescript
async function fetchRepositories():
  Promise<Repository[]> {
  return [];
}
```

```typescript
const query = useQuery({
  queryKey: ["repositories"],
  queryFn: fetchRepositories,
});
```

The query data type is inferred.

Now introduce `select`.

```typescript
const query = useQuery({
  queryKey: ["repositories"],
  queryFn: fetchRepositories,
  select: repositories =>
    repositories.map(repository => repository.name),
});
```

The query function returns:

```typescript
Repository[]
```

The observer's selected data is:

```typescript
string[] | undefined
```

The underlying query cache still stores the query function's data.

The `select` option transforms what the observer receives.

#### Explicit generic arguments

```typescript
const query = useQuery<
  Repository[],
  Error,
  string[]
>({
  queryKey: ["repositories"],
  queryFn: fetchRepositories,
  select: repositories =>
    repositories.map(repository => repository.name),
});
```

This is valid, but inference is often preferable.

Explicitly supplying only some generic arguments can cause the remaining parameters to use defaults that do not match the intended transformation.

Also, specifying an error type does not guarantee that only that error type can be thrown at runtime.

### 9.17 Generic query keys

Query keys can be represented using readonly tuples.

```typescript
function repositoryKey(
  username: string,
  page: number
) {
  return [
    "developers",
    username,
    "repositories",
    page,
  ] as const;
}
```

```typescript
type RepositoryQueryKey =
  ReturnType<typeof repositoryKey>;
```

The resulting type is:

```typescript
readonly [
  "developers",
  string,
  "repositories",
  number
]
```

This provides stronger information than a general array type.

Typed query keys improve consistency when defining:

- Query functions.
- Prefetch operations.
- Cache reads.
- Cache updates.
- Invalidation operations.

However, type-safe query keys must still include every variable that determines the fetched data.

Generics cannot correct an incomplete cache identity.

### 9.18 Generic immutable updates

```typescript
function updateById<
  T extends { id: string | number }
>(
  items: readonly T[],
  id: T["id"],
  updater: (item: T) => T
): T[] {
  return items.map(item =>
    item.id === id
      ? updater(item)
      : item
  );
}
```

Usage:

```typescript
const updatedRepositories = updateById(
  repositories,
  1,
  repository => ({
    ...repository,
    stars: repository.stars + 1,
  })
);
```

This pattern combines:

- Generics.
- Array transformations.
- Immutable updates.
- Higher-order functions.
- Structural sharing.

Unchanged items retain their original references, provided the updater does not mutate shared objects.

### 9.19 Generic grouping

```typescript
function groupBy<T, TKey>(
  items: readonly T[],
  getKey: (item: T) => TKey
): Map<TKey, T[]> {
  const groups = new Map<TKey, T[]>();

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

Example:

```typescript
interface Player {
  id: number;
  name: string;
  team: string;
  points: number;
}
```

```typescript
const playersByTeam = groupBy(
  players,
  player => player.team
);
```

The inferred result is:

```typescript
Map<string, Player[]>
```

The function can group repositories by language, locations by country or players by team without changing its implementation.

The internal mutation of newly created arrays does not mutate the input collection.

### 9.20 Generic indexed access types

```typescript
interface DeveloperProfile {
  id: number;
  username: string;
  followers: number;
}
```

```typescript
type DeveloperId =
  DeveloperProfile["id"];

// number
```

A generic utility can generalize property extraction.

```typescript
type PropertyType<T, K extends keyof T> =
  T[K];
```

```typescript
type Username =
  PropertyType<DeveloperProfile, "username">;

// string
```

This is the type-level equivalent of selecting a property from an object.

### 9.21 Generic mapped types

Mapped types create new types by iterating over the keys of another type.

```typescript
type OptionalProperties<T> = {
  [K in keyof T]?: T[K];
};
```

```typescript
type DeveloperUpdate =
  OptionalProperties<DeveloperProfile>;
```

Equivalent structure:

```typescript
type DeveloperUpdate = {
  id?: number;
  username?: string;
  followers?: number;
};
```

This resembles TypeScript's built-in `Partial<T>` utility.

Another example:

```typescript
type ReadonlyProperties<T> = {
  readonly [K in keyof T]: T[K];
};
```

This resembles `Readonly<T>`.

These transformations occur at compile time.

They do not modify or freeze JavaScript objects.

### 9.22 Generic conditional types

Conditional types select a type based on a type relationship.

```typescript
type IsString<T> =
  T extends string ? true : false;
```

```typescript
type First = IsString<string>;

// true

type Second = IsString<number>;

// false
```

The syntax resembles a JavaScript ternary expression.

However, it operates on types rather than runtime values.

### 9.23 The infer keyword

The `infer` keyword extracts a type within a conditional type.

```typescript
type ArrayElement<T> =
  T extends readonly (infer TItem)[]
    ? TItem
    : never;
```

```typescript
type Story =
  ArrayElement<TechnologyStory[]>;

// TechnologyStory
```

```typescript
type NumberItem =
  ArrayElement<number[]>;

// number
```

Another example:

```typescript
type FunctionResult<T> =
  T extends (...args: any[]) => infer TResult
    ? TResult
    : never;
```

```typescript
function getDeveloper() {
  return {
    id: 1,
    username: "octocat",
  };
}

type DeveloperResult =
  FunctionResult<typeof getDeveloper>;
```

This resembles TypeScript's built-in `ReturnType<T>`.

The `any[]` in this conditional matching pattern permits matching functions with different parameter signatures. It is not being used as the application's returned data type.

Prefer built-in utility types when they already provide the required behavior.

### 9.24 Distributive conditional types

Conditional types can distribute over union members when the checked type is a bare type parameter.

```typescript
type ToArray<T> =
  T extends unknown ? T[] : never;
```

```typescript
type Result =
  ToArray<string | number>;
```

The result is:

```typescript
string[] | number[]
```

It is not:

```typescript
(string | number)[]
```

To prevent distribution, wrap the types in tuples.

```typescript
type ToArrayNonDistributive<T> =
  [T] extends [unknown] ? T[] : never;
```

```typescript
type Result =
  ToArrayNonDistributive<string | number>;
```

The result is:

```typescript
(string | number)[]
```

Understanding distribution is important when building generic type transformations involving unions.

### 9.25 Const type parameters

Const type parameters help preserve literal information during inference.

```typescript
function defineCategories<
  const T extends readonly string[]
>(
  categories: T
): T {
  return categories;
}
```

```typescript
const categories = defineCategories([
  "technology",
  "developers",
  "locations",
]);
```

The inferred type preserves the readonly tuple:

```typescript
readonly [
  "technology",
  "developers",
  "locations"
]
```

A union can then be derived from the tuple.

```typescript
type Category =
  typeof categories[number];
```

Result:

```typescript
"technology" | "developers" | "locations"
```

This is useful for configuration-driven application types.

Const type parameters were introduced in TypeScript 5.0.

They do not freeze the supplied values at runtime.

### 9.26 Generic variance

Variance describes how compatibility between types affects compatibility between generic structures containing those types.

Consider:

```typescript
interface Animal {
  name: string;
}

interface Dog extends Animal {
  bark(): void;
}
```

#### Covariance

```typescript
interface Producer<T> {
  produce: () => T;
}
```

A producer of dogs can safely be used where a producer of animals is expected.

```typescript
declare const dogProducer: Producer<Dog>;

const animalProducer: Producer<Animal> =
  dogProducer;
```

#### Contravariance

```typescript
interface Consumer<T> {
  consume: (value: T) => void;
}
```

A consumer that accepts any animal can also accept a dog.

```typescript
declare const animalConsumer: Consumer<Animal>;

const dogConsumer: Consumer<Dog> =
  animalConsumer;
```

Under strict function type checking, the opposite assignment is unsafe because a dog-only consumer might receive another kind of animal.

#### Invariance

```typescript
interface Store<T> {
  get: () => T;
  set: (value: T) => void;
}
```

Here, `T` appears in both input and output positions.

Under strict function type checking, these structures are generally invariant in `T`.

Variance becomes particularly important when designing:

- Callback contracts.
- Generic stores.
- Event handlers.
- Reusable library interfaces.
- Component abstractions.

TypeScript has additional compatibility rules, including exceptions for method parameter checking. Variance should not be reduced to a single rule that applies identically to every declaration.

---

## 10. Execution Flow

### 10.1 Generic type inference

```mermaid
flowchart TD
    A[Call generic function] --> B[Inspect arguments]
    B --> C[Infer type parameters]
    C --> D[Check generic constraints]
    D --> E{Types compatible?}
    E -->|Yes| F[Resolve return type]
    E -->|No| G[Report type error]
    F --> H[Type checking succeeds]
```

This flow represents compile-time type checking.

It does not describe JavaScript runtime execution.

### 10.2 Generic API validation

```mermaid
flowchart TD
    A[Typed schema] --> B[Generic API function]
    B --> C[Fetch external data]
    C --> D[Check HTTP response]
    D --> E[Parse unknown JSON]
    E --> F[Runtime schema validation]
    F --> G{Valid response?}
    G -->|Yes| H[Return schema output]
    G -->|No| I[Throw validation error]
    H --> J[Typed query hook]
    J --> K[React component]
```

### 10.3 Generic component composition

```mermaid
flowchart TD
    A[Technology stories] --> D[Generic DataList]
    B[Developer repositories] --> D
    C[Location results] --> D
    D --> E[Feature supplied key selector]
    D --> F[Feature supplied renderer]
    E --> G[Rendered list]
    F --> G
```

### 10.4 Compile-time versus runtime

```mermaid
flowchart LR
    A[TypeScript source] --> B[Type checking]
    B --> C[JavaScript emission]
    C --> D[JavaScript runtime]
    E[Generic type parameters] --> B
    F[Runtime values] --> D
    G[Runtime schemas] --> D
```

Type parameters participate in type checking.

Runtime values and validation schemas participate in actual program execution.

---

## 11. When Not to Use Generics

### 11.1 A function operates on one known type

```typescript
function formatUsername(
  username: string
): string {
  return `@${username}`;
}
```

A generic adds no meaningful benefit here.

### 11.2 A simple union adequately describes the problem

```typescript
type Theme = "light" | "dark";
```

There is no need to introduce a generic theme type unless another meaningful type relationship exists.

### 11.3 Different types require fundamentally different behavior

Separate functions, overloads or discriminated unions may provide a clearer implementation.

### 11.4 The abstraction is speculative

Avoid building a highly configurable generic abstraction for a feature that currently has only one straightforward use case.

Duplication should be evaluated before introducing abstraction.

### 11.5 Runtime validation is the actual requirement

Generics cannot determine whether an external API response is valid.

Use runtime validation, such as Zod.

### 11.6 The generic becomes harder to understand than the problem

Complex conditional and mapped types can increase maintenance costs.

A straightforward domain-specific type may be more appropriate.

---

## 12. Architectural Alternatives

| Approach | Appropriate Use |
|---|---|
| Concrete types | Known domain-specific operations |
| Generics | Reusable behavior with type relationships |
| Union types | A defined set of possible alternatives |
| Discriminated unions | Alternative states or domain models |
| Function overloads | Distinct supported call signatures |
| unknown | Values whose types are not yet established |
| Runtime schemas | Validating external or untrusted data |
| Composition | Customizing behavior through supplied functions |
| Interfaces | Establishing structural contracts |
| Class inheritance | Shared class behavior and specialization |

### 12.1 Generic abstraction versus domain-specific implementation

A generic utility:

```typescript
function sumBy<T>(
  items: readonly T[],
  selector: (item: T) => number
): number {
  return items.reduce(
    (total, item) => total + selector(item),
    0
  );
}
```

A domain-specific wrapper:

```typescript
function calculateTotalStars(
  repositories: readonly Repository[]
): number {
  return sumBy(
    repositories,
    repository => repository.stars
  );
}
```

The generic utility provides reusable behavior.

The domain-specific function communicates business intent.

These approaches complement each other.

---

## 13. Trade-offs and Limitations

### Advantages

- Improved type safety.
- Reduced implementation duplication.
- Preservation of type relationships.
- Better IDE autocomplete.
- Reusable components and utilities.
- Safer refactoring.
- Stronger application contracts.
- More expressive library APIs.

### Limitations

- Advanced generic signatures can become difficult to read.
- Type inference may require additional guidance.
- Generic constraints can become overly restrictive.
- Complex conditional types can increase compiler workload.
- Generics do not validate runtime data.
- Generics do not automatically make objects immutable.
- Generics do not guarantee correct business logic.
- Generics do not guarantee accessibility or security.

### Security considerations

A generic API response type does not establish that:

- The response is trustworthy.
- The user is authorized.
- The data is sanitized.
- Credentials are protected.
- Business rules have been satisfied.

These requirements must be addressed separately.

### Accessibility considerations

A generic React component can centralize accessible markup and behavior.

However, type safety alone does not guarantee accessible interaction.

A reusable data table still requires appropriate semantics, accessible controls and testing.

---

## 14. Performance Considerations

### 14.1 Runtime performance

Generic type parameters are erased when TypeScript emits JavaScript.

They do not inherently introduce runtime processing overhead.

```typescript
function identity<T>(value: T): T {
  return value;
}
```

The runtime implementation is an ordinary JavaScript function.

### 14.2 Algorithmic complexity

Generics do not change an algorithm's complexity.

```typescript
function findById<T extends { id: number }>(
  items: readonly T[],
  id: number
): T | undefined {
  return items.find(item => item.id === id);
}
```

This remains an O(n) linear search in the worst case.

Using a generic parameter does not make it faster.

### 14.3 Compile-time performance

Complex type-level operations can increase:

- Type-checking time.
- IDE language-service workload.
- Type instantiation complexity.
- Difficulty interpreting compiler errors.

Examples include deeply recursive conditional types and large distributive unions.

Prefer understandable types unless additional complexity solves a demonstrated problem.

### 14.4 React performance

A generic React component is not automatically memoized.

```tsx
<DataList
  items={repositories}
  getKey={item => item.id}
  renderItem={item => <p>{item.name}</p>}
/>
```

Rendering performance depends on:

- Component structure.
- State ownership.
- Reference identity.
- List size.
- Reconciliation.
- Memoization where appropriate.
- Virtualization where necessary.

Generics improve type safety, not rendering performance.

### 14.5 Runtime validation cost

A generic API function that uses Zod performs runtime validation.

That validation has a processing cost.

For very large datasets, consider:

- Validating at application boundaries.
- Avoiding unnecessary repeated validation.
- Pagination.
- Server-side processing.
- Measuring parsing and validation costs.

Do not remove necessary validation solely because the function has a generic return type.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Empty collections

```typescript
function first<T>(
  items: readonly T[]
): T | undefined {
  return items[0];
}
```

An empty array returns `undefined`.

A generic return type of only `T` would incorrectly promise that a value always exists.

For a known non-empty collection:

```typescript
function firstRequired<T>(
  items: readonly [T, ...T[]]
): T {
  return items[0];
}
```

The tuple constraint represents a non-empty array at compile time.

### 15.2 Empty array inference

```typescript
const result = identity([]);
```

An empty array provides little information about its intended element type.

In strict configurations, generic inference may produce `never[]`.

Provide an explicit type when necessary.

```typescript
const result =
  identity<Repository[]>([]);
```

This is also relevant to React state:

```tsx
const [repositories, setRepositories] =
  useState<Repository[]>([]);
```

### 15.3 Null and undefined

```typescript
function wrap<T>(value: T): T[] {
  return [value];
}

const result = wrap(null);
```

The result can be inferred as `null[]`.

Generics do not automatically exclude nullish values.

Use appropriate constraints or `NonNullable<T>` when the domain requires it.

### 15.4 Optional properties

```typescript
interface Developer {
  username: string;
  bio?: string;
}
```

```typescript
const bio = getProperty(
  developer,
  "bio"
);
```

The result is:

```typescript
string | undefined
```

The generic utility correctly preserves optionality.

### 15.5 Readonly collections

```typescript
const values = [1, 2, 3] as const;
```

A utility accepting `T[]` may reject a readonly tuple.

Prefer:

```typescript
function first<T>(
  items: readonly T[]
): T | undefined {
  return items[0];
}
```

when the function does not need to mutate the input.

### 15.6 Type assertions inside generic implementations

```typescript
function unsafeCreate<T>(): T {
  return {} as T;
}
```

This function can claim to create any type.

```typescript
const developer =
  unsafeCreate<DeveloperProfile>();
```

The returned object does not necessarily contain the required properties.

Avoid using type assertions to fabricate generic values.

Require a factory, constructor, validated input or another legitimate source of the value.

### 15.7 Generics and object identity

```typescript
function copy<T extends object>(value: T): T {
  return { ...value };
}
```

This is not a safe universal cloning function.

Object spreading may lose prototype behavior, non-enumerable properties and other characteristics.

Nested objects also remain shared.

A generic return type does not guarantee that an operation preserves every characteristic of its input.

### 15.8 Generic error types

```typescript
type Result<T, E> =
  | { success: true; data: T }
  | { success: false; error: E };
```

A generic error type is useful when the implementation deliberately normalizes failures into that type.

JavaScript can throw arbitrary values.

A declared error type does not automatically restrict runtime exceptions.

### 15.9 Unnecessarily broad constraints

```typescript
function process<T extends object>(
  value: T
): T {
  return value;
}
```

The `object` constraint excludes primitive values but does not guarantee any specific property.

Use a constraint that represents the actual requirements.

### 15.10 Explicit type arguments can be misleading

```typescript
const result =
  fetchJson<DeveloperProfile>("/api/stories");
```

TypeScript may accept this call even though the endpoint returns technology stories.

The generic type argument is not evidence that the endpoint conforms to the declared type.

Use endpoint-specific functions and runtime validation.

---

## 16. Debugging and Troubleshooting

| Symptom | Possible Cause | Resolution |
|---|---|---|
| Property does not exist on type T | Missing constraint | Add an appropriate structural constraint |
| Type inferred as never[] | Empty collection | Supply an explicit element type |
| Result is unknown | Insufficient inference information | Improve the input contract or narrow the result |
| Invalid generic argument | Constraint violation | Inspect the expected structure |
| JSX parsing error | Generic arrow function in TSX | Use `<T,>` or a function declaration |
| Optional value cannot be used | Undefined is part of the result | Narrow or handle the missing value |
| API data fails at runtime | Generic used without validation | Validate the response schema |
| Complex type error | Excessive type-level abstraction | Simplify or extract named types |
| Readonly array rejected | Mutable parameter type | Accept readonly input where appropriate |
| Query select type mismatch | Incorrect generic arguments | Prefer inference or specify the selected type |

### 16.1 Inspect inferred types

In an IDE such as VS Code or Cursor, hover over:

- Function arguments.
- Generic function calls.
- Returned values.
- Query data.
- Callback parameters.

This allows the developer to inspect TypeScript's inferred types.

### 16.2 Create temporary type aliases

```typescript
type RepositoryKey =
  keyof Repository;
```

```typescript
type RepositoryName =
  Repository["name"];
```

```typescript
type FetchResult =
  Awaited<ReturnType<typeof fetchRepositories>>;
```

Temporary aliases can help isolate a complex type relationship.

### 16.3 Separate compile-time and runtime debugging

Compile-time investigation:

```bash
npx tsc --noEmit
```

Runtime investigation:

- IDE breakpoints.
- Browser developer tools.
- Network inspection.
- Logging.
- Automated runtime tests.

A runtime debugger cannot display the generic type parameter `T` as a runtime variable because it has been erased.

### 16.4 Recommended investigation process

1. Inspect the generic declaration.
2. Identify each type parameter.
3. Determine how each parameter is inferred.
4. Inspect the constraints.
5. Resolve indexed access and conditional types.
6. Inspect the final return type.
7. Determine whether the problem exists at compile time or runtime.
8. Verify the corrected implementation.

---

## 17. Automated Testing

Generic implementations require two complementary forms of verification.

### 17.1 Runtime behavior testing

Runtime tests verify that the JavaScript implementation behaves correctly.

```typescript
import { describe, expect, it } from "vitest";

function first<T>(
  items: readonly T[]
): T | undefined {
  return items[0];
}

describe("first", () => {
  it("returns the first number", () => {
    expect(first([10, 20, 30])).toBe(10);
  });

  it("returns the first string", () => {
    expect(first(["React", "Vue"]))
      .toBe("React");
  });

  it("returns undefined for an empty array", () => {
    expect(first([])).toBeUndefined();
  });

  it("preserves object identity", () => {
    const repository = {
      id: 1,
      name: "signalboard",
    };

    expect(first([repository]))
      .toBe(repository);
  });
});
```

These tests verify runtime behavior.

They do not independently prove that TypeScript rejects invalid calls.

### 17.2 Compile-time type testing

Vitest provides `expectTypeOf` for type assertions.

```typescript
import { expectTypeOf } from "vitest";

expectTypeOf(
  first([1, 2, 3])
).toEqualTypeOf<number | undefined>();

expectTypeOf(
  first(["React", "Vue"])
).toEqualTypeOf<string | undefined>();
```

Type assertions must be evaluated by a TypeScript type-checking process.

An ordinary transpile-only test run is not sufficient.

### 17.3 Testing generic constraints

```typescript
function getProperty<T, K extends keyof T>(
  object: T,
  key: K
): T[K] {
  return object[key];
}

const developer = {
  id: 1,
  username: "octocat",
};
```

```typescript
expectTypeOf(
  getProperty(developer, "id")
).toEqualTypeOf<number>();

expectTypeOf(
  getProperty(developer, "username")
).toEqualTypeOf<string>();
```

### 17.4 Testing expected compiler errors

```typescript
// @ts-expect-error: salary is not a valid key.
getProperty(developer, "salary");
```

`@ts-expect-error` instructs TypeScript to expect an error on the following line.

If the line no longer produces an error, TypeScript reports an unused directive.

This makes it useful for negative type tests.

Keep such cases in dedicated type-test files rather than intentionally executing invalid operations in ordinary runtime tests.

### 17.5 Testing generic immutable updates

```typescript
describe("updateById", () => {
  it("updates the matching item", () => {
    const items = [
      { id: 1, stars: 10 },
      { id: 2, stars: 20 },
    ];

    const result = updateById(
      items,
      1,
      item => ({
        ...item,
        stars: item.stars + 1,
      })
    );

    expect(result[0]).toEqual({
      id: 1,
      stars: 11,
    });

    expect(items[0]?.stars).toBe(10);
  });

  it("preserves unchanged references", () => {
    const items = [
      { id: 1, stars: 10 },
      { id: 2, stars: 20 },
    ];

    const result = updateById(
      items,
      1,
      item => ({
        ...item,
        stars: 100,
      })
    );

    expect(result).not.toBe(items);
    expect(result[0]).not.toBe(items[0]);
    expect(result[1]).toBe(items[1]);
  });
});
```

These tests combine generic behavior with immutability and structural sharing.

### 17.6 Testing generic API validation

```typescript
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { z } from "zod";

const schema = z.object({
  id: z.number(),
  username: z.string(),
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchValidatedJson", () => {
  it("returns validated data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          id: 1,
          username: "octocat",
        })
      )
    );

    const result = await fetchValidatedJson(
      "/api/developers/octocat",
      schema
    );

    expect(result).toEqual({
      id: 1,
      username: "octocat",
    });
  });

  it("rejects invalid response data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          id: "invalid",
          username: "octocat",
        })
      )
    );

    await expect(
      fetchValidatedJson(
        "/api/developers/octocat",
        schema
      )
    ).rejects.toBeInstanceOf(z.ZodError);
  });

  it("rejects unsuccessful HTTP responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(null, {
          status: 500,
        })
      )
    );

    await expect(
      fetchValidatedJson(
        "/api/developers/octocat",
        schema
      )
    ).rejects.toThrow("HTTP error: 500");
  });
});
```

These tests verify that the generic API abstraction performs runtime validation rather than merely claiming a return type.

### 17.7 Running verification

Runtime tests:

```bash
npx vitest run
```

TypeScript verification:

```bash
npx tsc --noEmit
```

Vitest type checking, when configured for the relevant type-test files:

```bash
npx vitest --typecheck
```

Runtime tests and compile-time tests serve different purposes.

A professional TypeScript project should account for both.

---

## 18. Professional Use Cases

### 18.1 Enterprise data tables

A company may require a reusable table supporting:

- Employees.
- Customers.
- Orders.
- Products.
- Financial transactions.

Generic row and column definitions allow one rendering abstraction to support multiple data models.

### 18.2 API engineering

Generic response contracts establish consistent structures across endpoints.

```typescript
interface ApiResponse<T> {
  data: T;
  requestId: string;
}
```

Each endpoint can supply its own domain type.

Runtime validation remains necessary.

### 18.3 Search platforms

Generic search result utilities can provide:

- Deduplication.
- Sorting.
- Grouping.
- Filtering.
- Pagination.

Feature-specific selectors preserve the independence of individual search categories.

### 18.4 Form libraries

Generic form abstractions can connect:

- Form values.
- Field names.
- Validation errors.
- Submission handlers.

For example:

```typescript
type FormErrors<T> = {
  [K in keyof T]?: string;
};
```

This helps ensure that validation errors correspond to known form fields.

### 18.5 State management

Generic state contracts can represent multiple domain models.

```typescript
type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: Error };
```

This pattern combines generics with discriminated unions.

For server-state management, an established library such as TanStack Query may already provide the necessary state model.

### 18.6 Automated testing infrastructure

Generic fixture utilities can support typed overrides.

```typescript
function createFixture<T extends object>(
  defaults: T,
  overrides: Partial<T> = {}
): T {
  return {
    ...defaults,
    ...overrides,
  };
}
```

```typescript
const repository = createFixture(
  {
    id: 1,
    name: "signalboard",
    stars: 0,
  },
  {
    stars: 100,
  }
);
```

This pattern is suitable for straightforward record-shaped fixtures.

It performs a shallow merge and does not validate domain invariants or safely reproduce arbitrary class instances.

### 18.7 Sports analytics platforms

A sports analytics application may process:

- Players.
- Teams.
- Games.
- Box scores.
- Historical performance records.

Generic transformation and aggregation utilities can operate on these different models.

```typescript
function averageBy<T>(
  items: readonly T[],
  selector: (item: T) => number
): number | null {
  if (items.length === 0) {
    return null;
  }

  const total = items.reduce(
    (sum, item) => sum + selector(item),
    0
  );

  return total / items.length;
}
```

```typescript
const averagePoints = averageBy(
  playerStatistics,
  player => player.points
);
```

```typescript
const averageAttendance = averageBy(
  games,
  game => game.attendance
);
```

This pattern is transferable to SportMetrics.

For large historical datasets, aggregations may be better performed by PostgreSQL or the backend rather than transferring every record to the browser.

The generic utility is not a substitute for appropriate data-processing architecture.

---

## 19. Interview Preparation

### Question 1: What are generics in TypeScript?

<details>
<summary>View answer</summary>

Generics allow functions, interfaces, types and classes to operate with different types while preserving type safety and relationships between their inputs and outputs.

They enable reusable implementations without relying on any.

</details>

### Question 2: What is the difference between generics and any?

<details>
<summary>View answer</summary>

Any disables many of TypeScript's type checks.

Generics preserve type information and establish relationships between types.

A generic identity function returns the inferred input type, whereas an any-based identity function loses that information.

</details>

### Question 3: What is a generic constraint?

<details>
<summary>View answer</summary>

A generic constraint restricts the types that can be supplied to a generic parameter.

For example, T extends { id: number } guarantees that T has a numeric id property.

</details>

### Question 4: What is type inference?

<details>
<summary>View answer</summary>

Type inference is TypeScript's ability to determine types from available information without requiring explicit annotations.

For generic functions, type arguments can often be inferred from supplied arguments.

</details>

### Question 5: Can a generic function have multiple type parameters?

<details>
<summary>View answer</summary>

Yes.

Multiple type parameters allow an abstraction to express relationships between several types, such as the input and output types of a transformation function.

</details>

### Question 6: What does K extends keyof T mean?

<details>
<summary>View answer</summary>

It constrains K to the valid property keys of T.

This allows utilities to safely access object properties while preserving the relationship between the selected key and its corresponding value type.

</details>

### Question 7: What does T[K] represent?

<details>
<summary>View answer</summary>

It is an indexed access type.

It represents the type of the property or properties identified by K within T.

</details>

### Question 8: Do generics exist at runtime?

<details>
<summary>View answer</summary>

No.

TypeScript removes generic type parameters when generating JavaScript.

Runtime validation or construction requires actual JavaScript values, schemas, constructors or factories.

</details>

### Question 9: Can generics validate an API response?

<details>
<summary>View answer</summary>

No.

Generics establish compile-time contracts.

Runtime validation requires mechanisms such as Zod, manual validation or another runtime schema library.

</details>

### Question 10: What is the difference between a generic and a union?

<details>
<summary>View answer</summary>

A union represents several possible types.

A generic parameter allows an abstraction to preserve relationships involving a supplied or inferred type.

They can be used together.

</details>

### Question 11: What are default generic parameters?

<details>
<summary>View answer</summary>

Default generic parameters provide fallback types when type arguments are not explicitly supplied or otherwise determined.

They improve the usability of generic abstractions.

</details>

### Question 12: What is the infer keyword?

<details>
<summary>View answer</summary>

The infer keyword introduces a type variable within a conditional type.

It allows TypeScript to extract information such as array element types, function return types and Promise result types.

</details>

### Question 13: How are generics used in React?

<details>
<summary>View answer</summary>

Generics are used in hooks, component props, refs, state management and reusable components.

They allow these abstractions to operate on different domain models while maintaining type safety.

</details>

### Question 14: How are generics used in TanStack Query?

<details>
<summary>View answer</summary>

TanStack Query uses generic parameters to represent query function data, errors, selected data and query keys.

Well-typed query functions allow these types to be inferred throughout the consuming application.

</details>

### Question 15: What is type erasure?

<details>
<summary>View answer</summary>

Type erasure is the removal of TypeScript-specific type information when JavaScript is generated.

Generic parameters, interfaces and most type annotations do not exist during runtime execution.

</details>

### Question 16: What is generic variance?

<details>
<summary>View answer</summary>

Variance describes how type compatibility changes when types are used inside generic structures.

Covariance preserves the direction of compatibility, contravariance reverses it, and invariance generally requires compatibility in both directions.

The applicable rules depend on how the generic parameter is used.

</details>

### Question 17: What is a distributive conditional type?

<details>
<summary>View answer</summary>

A conditional type distributes over union members when its checked type is a bare type parameter.

Wrapping the checked type in a tuple can prevent this distribution.

</details>

### Question 18: When should generics be avoided?

<details>
<summary>View answer</summary>

Generics should be avoided when a concrete type or simpler abstraction adequately describes the problem.

A generic should provide meaningful reuse or preserve a useful type relationship.

Unnecessary generic parameters increase complexity without providing corresponding value.

</details>

---

## 20. Independent Practice Exercises

These exercises are optional reference material for future practice.

They are not prerequisites for continuing the handbook.

### Exercise 1 — Generic collection search

Implement a generic function named findById.

Requirements:

- Accept a readonly collection.
- Require each item to contain an id.
- Support string and numeric identifiers.
- Preserve the collection's item type.
- Return undefined when no item matches.

Acceptance criteria:

- Works with developers.
- Works with technology stories.
- Rejects collections without identifiers.
- Rejects incompatible identifier types.

### Exercise 2 — Generic property selector

Implement a generic function named selectProperties.

Requirements:

- Accept an object.
- Accept an array of valid property keys.
- Return an object containing only the selected properties.
- Preserve the selected property types.
- Reject invalid keys during type checking.

Investigate the relationship between generics, keyof and Pick.

### Exercise 3 — Generic data table

Implement a reusable React table component.

Requirements:

- Accept different row types.
- Accept typed column definitions.
- Support custom cell rendering.
- Use stable row keys.
- Display an empty state.
- Use accessible table markup.
- Use Tailwind CSS for presentation.

Test the component with repository and player statistics data.

### Exercise 4 — Generic API validation

Implement a reusable API function.

Requirements:

- Accept a URL.
- Accept a Zod schema.
- Accept an optional AbortSignal.
- Check the HTTP response.
- Validate returned JSON.
- Infer the return type from the schema.
- Reject invalid responses.

Do not use any or an unchecked assertion to establish the response type.

### Exercise 5 — Generic aggregation

Implement:

- sumBy
- averageBy
- minBy
- maxBy
- groupBy

Requirements:

- Preserve item types.
- Accept readonly collections.
- Handle empty collections deliberately.
- Avoid mutating input data.

Apply the functions to repository and basketball statistics datasets.

### Exercise 6 — Generic type transformations

Implement educational versions of:

- Partial
- Readonly
- Pick
- ReturnType
- ArrayElement

Use mapped types, conditional types, keyof and infer where appropriate.

Compare the implementations with TypeScript's built-in utility types.

### Exercise 7 — Generic type testing

Write runtime and compile-time tests for the collection utilities.

Acceptance criteria:

- Runtime tests verify behavior.
- Type tests verify inferred return types.
- Invalid keys are rejected.
- Invalid identifiers are rejected.
- Empty collections are handled.
- Readonly collections are supported.

---

## 21. Key Takeaways

- Generics allow reusable implementations to preserve type safety.
- Type parameters and runtime value parameters are different.
- Generic type arguments can often be inferred automatically.
- Generics are most useful when they express meaningful type relationships.
- Generic constraints define the minimum required structure.
- keyof produces valid property key types.
- Indexed access types retrieve property types.
- Multiple generic parameters can describe transformations between types.
- Generic defaults improve usability.
- Generic components support reusable UI architecture.
- Generic hooks preserve data types across reusable behavior.
- Generic API functions require runtime validation for external data.
- Zod schemas can determine generic return types.
- TanStack Query can infer data types from typed query functions.
- Query selection can produce a different observer data type.
- Generic types do not exist at runtime.
- Generics do not automatically provide immutability.
- Generics do not improve algorithmic complexity.
- Generic type declarations do not guarantee correct business logic.
- Runtime tests and compile-time tests verify different concerns.
- Prefer built-in utility types over unnecessary custom implementations.
- Prefer straightforward abstractions over excessive type-level complexity.
- Introduce generics to solve actual engineering problems.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](../javascript/closures-and-lexical-scope.md)
- [Promises](../javascript/promises.md)
- [Async/Await](../javascript/async-await.md)
- [Map and Set](../javascript/map-and-set.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Error Handling](../javascript/error-handling.md)

### TypeScript

- [Discriminated Unions](discriminated-unions.md)
- [Type Narrowing](type-narrowing.md)
- [Utility Types](utility-types.md)
- [Type Assertions](type-assertions.md)
- [Unknown and Never](unknown-and-never.md)
- [Exhaustive Checking](exhaustive-checking.md)
- [Compile-Time vs Runtime](compile-time-vs-runtime.md)

### React

- [Controlled Components](../react/controlled-components.md)
- [Derived State](../react/derived-state.md)
- [Effect Cleanup](../react/effect-cleanup.md)
- [Stale Closures](../react/stale-closures.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Component Composition](../react/component-composition.md)
- [Memoization](../react/memoization.md)

### TanStack Query

- Query Keys — `../tanstack-query/query-keys.md`
- Caching and Freshness — `../tanstack-query/caching-and-freshness.md`
- Traditional Pagination — `../tanstack-query/traditional-pagination.md`
- Infinite Queries — `../tanstack-query/infinite-queries.md`

### API Engineering

- Runtime Validation — `../api-engineering/runtime-validation.md`
- Response Normalization — `../api-engineering/response-normalization.md`
- API Boundaries — `../api-engineering/api-boundaries.md`

### Architecture

- Abstraction — `../architecture/abstraction.md`
- Separation of Concerns — `../architecture/separation-of-concerns.md`
- DRY Principle — `../architecture/dry-principle.md`

### Testing

- Fixture Factories — `../testing/fixture-factories.md`
- Reusable Assertions — `../testing/reusable-assertions.md`
- Parameterized Testing — `../testing/parameterized-testing.md`

---

## 23. Official Documentation

### TypeScript

- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [Keyof Type Operator](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)
- [Indexed Access Types](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)
- [Conditional Types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)
- [Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)
- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [Type Inference](https://www.typescriptlang.org/docs/handbook/type-inference.html)
- [Type Compatibility](https://www.typescriptlang.org/docs/handbook/type-compatibility.html)
- [TypeScript 5.0 Release Notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html)

### React

- [Using TypeScript](https://react.dev/learn/typescript)
- [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [useState](https://react.dev/reference/react/useState)

### TanStack Query

- [TypeScript Guide](https://tanstack.com/query/v5/docs/framework/react/typescript)
- [useQuery Reference](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery)

### Zod

- [Zod Documentation](https://zod.dev/)

### Vitest

- [Testing Types](https://vitest.dev/guide/testing-types.html)
- [expectTypeOf](https://vitest.dev/api/expect-typeof.html)

---

## Article Review Checklist

- [x] Definition documented.
- [x] Engineering problem explained.
- [x] Fundamental implementations documented.
- [x] Generic constraints explained.
- [x] Type inference explained.
- [x] Multiple type parameters documented.
- [x] Generic React components documented.
- [x] Generic custom hooks documented.
- [x] TanStack Query applications documented.
- [x] Runtime validation explained.
- [x] Advanced type transformations documented.
- [x] Execution diagrams included.
- [x] Performance considerations documented.
- [x] Edge cases documented.
- [x] Automated testing examples included.
- [x] Professional use cases included.
- [x] Interview reference included.
- [x] Optional practice exercises included.
- [ ] Exact SignalBoard source references verified.
- [ ] Code examples executed and verified.
- [ ] Internal and external links verified.
- [ ] Final technical review completed.

---

[Return to Handbook Home](../README.md)
