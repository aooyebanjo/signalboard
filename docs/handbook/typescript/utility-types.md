
# TypeScript Utility Types

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Description |
|---|---|
| Category | TypeScript Fundamentals |
| Topic | Utility Types |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | Generics, Union Types, Type Narrowing |
| Applicable Technologies | TypeScript, React, Next.js, TanStack Query |

---

# Part A — Understanding Utility Types

## 1. What Are Utility Types?

Utility types are built-in TypeScript types that transform existing
types into new types.

They allow developers to create reusable, derived type definitions
without manually redefining their properties.

Utility types operate at compile time and do not introduce additional
JavaScript runtime behavior.

### Core Principle

> Derive types from existing sources of truth instead of maintaining
> multiple independent definitions of the same data.

Consider the following type:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
}
```

We can derive another type from User:

```typescript
type UserPreview = Pick<User, "id" | "name">;
```

The resulting type is equivalent to:

```typescript
type UserPreview = {
  id: number;
  name: string;
};
```

However, UserPreview remains dependent on the original User type.

If the type of User.id changes, UserPreview automatically reflects
that change.

---

## 2. What Problem Do Utility Types Solve?

Consider an application that defines several related types.

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
}

interface UserPreview {
  id: number;
  name: string;
}

interface CreateUser {
  name: string;
  email: string;
  isActive: boolean;
}

interface UpdateUser {
  name?: string;
  email?: string;
  isActive?: boolean;
}
```

Although this implementation works, it introduces several problems:

- Duplicate type definitions
- Increased maintenance costs
- Potential inconsistencies
- Type synchronization problems
- Increased opportunities for human error

A change to the User interface may require changes to multiple
other interfaces.

### Improved Implementation

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
}

type UserPreview = Pick<User, "id" | "name">;

type CreateUser = Omit<User, "id">;

type UpdateUser = Partial<CreateUser>;
```

The original User interface becomes the single source of truth.

### Engineering Principles Applied

- Don't Repeat Yourself (DRY)
- Single Source of Truth (SSOT)
- Type Composition
- Separation of Concerns
- Maintainability
- Compile-Time Safety

---

## 3. When Should Utility Types Be Used?

Utility types are particularly useful when:

- Creating API request and response types
- Modeling create and update operations
- Creating React component props
- Representing partial form state
- Constructing configuration objects
- Transforming union types
- Creating lookup tables
- Extracting function signatures
- Modeling asynchronous return values
- Enforcing compile-time immutability

Utility types should not be used merely to make code appear more
advanced.

The resulting type should remain understandable and accurately
represent the intended domain.

---

## 4. Categories of Utility Types

Utility types can be organized according to their responsibilities.

| Category | Utility Types |
|---|---|
| Property transformation | Partial, Required, Readonly |
| Property selection | Pick, Omit |
| Object construction | Record |
| Union transformation | Exclude, Extract, NonNullable |
| Function introspection | Parameters, ReturnType |
| Constructor introspection | ConstructorParameters, InstanceType |
| Asynchronous transformation | Awaited |
| String transformation | Uppercase, Lowercase, Capitalize, Uncapitalize |
| Inference control | NoInfer |
| Contextual this typing | ThisParameterType, OmitThisParameter, ThisType |

---

# Part B — Utility Types in Practice

## 5. Property Transformation Utility Types

### 5.1 Partial<T>

Partial makes every property of a type optional.

```typescript
interface Developer {
  username: string;
  name: string;
  followers: number;
}

type PartialDeveloper = Partial<Developer>;
```

Equivalent result:

```typescript
type PartialDeveloper = {
  username?: string;
  name?: string;
  followers?: number;
};
```

### Practical Implementation

```typescript
function updateDeveloper(
  developer: Developer,
  updates: Partial<Developer>
): Developer {
  return {
    ...developer,
    ...updates,
  };
}
```

Usage:

```typescript
const developer: Developer = {
  username: "octocat",
  name: "The Octocat",
  followers: 100,
};

const updatedDeveloper = updateDeveloper(developer, {
  followers: 150,
});
```

Only the supplied properties are updated.

The original developer object is not mutated.

### Engineering Concepts Applied

- Generics
- Immutability
- Object spread
- Pure functions
- Type-safe updates

### Important Limitation

Partial is shallow.

```typescript
interface Profile {
  name: string;
  address: {
    city: string;
    country: string;
  };
}

type PartialProfile = Partial<Profile>;
```

The address property becomes optional, but its nested properties
remain required whenever address is provided.

```typescript
const profile: PartialProfile = {
  address: {
    city: "Washington",
    country: "USA",
  },
};
```

Partial does not recursively make nested properties optional.

---

### 5.2 Required<T>

Required makes every property of a type required.

```typescript
interface AppConfig {
  theme?: "light" | "dark";
  pageSize?: number;
  showSidebar?: boolean;
}

type ResolvedConfig = Required<AppConfig>;
```

Equivalent result:

```typescript
type ResolvedConfig = {
  theme: "light" | "dark";
  pageSize: number;
  showSidebar: boolean;
};
```

### Practical Implementation

```typescript
function resolveConfig(
  config: AppConfig
): Required<AppConfig> {
  return {
    theme: config.theme ?? "light",
    pageSize: config.pageSize ?? 20,
    showSidebar: config.showSidebar ?? true,
  };
}
```

Required does not automatically provide missing values.

The implementation must supply them.

This pattern is useful when converting optional user configuration
into complete internal application configuration.

---

### 5.3 Readonly<T>

Readonly prevents reassignment of object properties through a
readonly-typed reference.

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
}

const repository: Readonly<Repository> = {
  id: 1,
  name: "signalboard",
  stars: 10,
};
```

The following assignment produces a TypeScript error:

```typescript
repository.stars = 20;
```

### React Implementation

```tsx
interface RepositoryCardProps {
  name: string;
  stars: number;
}

function RepositoryCard(
  props: Readonly<RepositoryCardProps>
) {
  return (
    <article>
      <h2>{props.name}</h2>
      <p>{props.stars} stars</p>
    </article>
  );
}
```

React props should be treated as immutable.

Readonly can help communicate and enforce that intention at
compile time.

### Readonly vs Object.freeze()

| Readonly | Object.freeze() |
|---|---|
| TypeScript utility type | JavaScript runtime method |
| Compile-time restriction | Runtime restriction |
| Does not freeze objects | Freezes own object properties |
| Shallow | Shallow |
| Removed during compilation | Remains in JavaScript |

Readonly does not guarantee that the underlying object cannot
be changed through another mutable reference.

---

## 6. Property Selection Utility Types

### 6.1 Pick<T, K>

Pick creates a type containing only selected properties.

```typescript
interface Developer {
  id: number;
  username: string;
  name: string;
  followers: number;
  publicRepos: number;
  avatarUrl: string;
}

type DeveloperSummary = Pick<
  Developer,
  "username" | "avatarUrl" | "followers"
>;
```

Equivalent result:

```typescript
type DeveloperSummary = {
  username: string;
  avatarUrl: string;
  followers: number;
};
```

### SignalBoard Use Case

```tsx
type DeveloperCardProps = Pick<
  Developer,
  "username" | "avatarUrl" | "followers"
>;

function DeveloperCard({
  username,
  avatarUrl,
  followers,
}: DeveloperCardProps) {
  return (
    <article>
      <img src={avatarUrl} alt={username} />
      <h2>{username}</h2>
      <p>{followers} followers</p>
    </article>
  );
}
```

The component depends only on the properties it needs.

### Engineering Benefits

- Reduced coupling
- Explicit component dependencies
- Reusable type definitions
- Improved maintainability

---

### 6.2 Omit<T, K>

Omit creates a type by excluding selected properties.

```typescript
interface Bookmark {
  id: number;
  title: string;
  url: string;
  createdAt: string;
}

type CreateBookmarkInput = Omit<
  Bookmark,
  "id" | "createdAt"
>;
```

Equivalent result:

```typescript
type CreateBookmarkInput = {
  title: string;
  url: string;
};
```

This is useful when certain properties are generated by the server
or database rather than supplied by the client.

### Pick vs Omit

Use Pick when explicitly selecting the properties that are allowed.

Use Omit when retaining most properties and excluding a small
number of them.

For public API contracts and sensitive data, explicit allowlisting
with Pick is often preferable.

However, neither Pick nor Omit removes properties from actual
JavaScript objects at runtime.

---

## 7. Object Construction Utility Types

### 7.1 Record<K, T>

Record constructs an object type with a specified set of keys
and a specified value type.

```typescript
type PageName =
  | "technology"
  | "developers"
  | "locations";

type PageTitles = Record<PageName, string>;
```

Implementation:

```typescript
const pageTitles: PageTitles = {
  technology: "Technology",
  developers: "Developers",
  locations: "Locations",
};
```

If a required key is missing, TypeScript reports an error.

### SignalBoard Navigation Configuration

```typescript
type PageName =
  | "technology"
  | "developers"
  | "locations";

interface NavigationItem {
  label: string;
  href: string;
}

const navigation = {
  technology: {
    label: "Technology",
    href: "/technology",
  },
  developers: {
    label: "Developers",
    href: "/developers",
  },
  locations: {
    label: "Locations",
    href: "/locations",
  },
} satisfies Record<PageName, NavigationItem>;
```

The satisfies operator validates the configuration against the
expected type without simply replacing its inferred type with
that annotation.

### Record vs Map

| Record | Map |
|---|---|
| TypeScript type utility | JavaScript runtime collection |
| Describes object properties | Stores key-value entries |
| Removed during compilation | Exists at runtime |
| Useful for typed configuration | Useful for dynamic collections |
| Keys are property keys | Keys can be arbitrary values |

Record is not a replacement for the JavaScript Map collection.

### Important Limitation

```typescript
const scores: Record<string, number> = {};

const score = scores["unknown"];
```

At runtime, score is undefined.

Without noUncheckedIndexedAccess, TypeScript may treat the
result as number.

Enable noUncheckedIndexedAccess or explicitly model the possibility
of missing values when working with dynamic dictionaries.

---

## 8. Union Transformation Utility Types

### 8.1 Exclude<T, U>

Exclude removes union members that are assignable to another type.

```typescript
type RequestStatus =
  | "idle"
  | "loading"
  | "success"
  | "error";

type CompletedStatus = Exclude<
  RequestStatus,
  "idle" | "loading"
>;
```

Result:

```typescript
type CompletedStatus = "success" | "error";
```

Exclude transforms union members rather than object properties.

---

### 8.2 Extract<T, U>

Extract retains union members that are assignable to another type.

```typescript
type RequestStatus =
  | "idle"
  | "loading"
  | "success"
  | "error";

type ActiveStatus = Extract<
  RequestStatus,
  "loading" | "success"
>;
```

Result:

```typescript
type ActiveStatus = "loading" | "success";
```

### Extract with Discriminated Unions

```typescript
type ApiResult<T> =
  | {
      status: "success";
      data: T;
    }
  | {
      status: "error";
      message: string;
    };

type SuccessResult<T> = Extract<
  ApiResult<T>,
  { status: "success" }
>;
```

Usage:

```typescript
const result: SuccessResult<string[]> = {
  status: "success",
  data: ["React", "TypeScript"],
};
```

Extract allows us to derive an individual variant from an
existing discriminated union.

### Engineering Concepts Applied

- Generics
- Discriminated unions
- Structural typing
- Conditional types
- Type composition

---

### 8.3 NonNullable<T>

NonNullable removes null and undefined from a type.

```typescript
type SearchResult =
  | string
  | null
  | undefined;

type ValidSearchResult = NonNullable<SearchResult>;
```

Result:

```typescript
type ValidSearchResult = string;
```

### Important Distinction

NonNullable does not perform runtime validation.

```typescript
function processResult(
  result: string | null | undefined
): NonNullable<typeof result> {
  if (result == null) {
    throw new Error("Missing result");
  }

  return result;
}
```

The runtime condition performs the actual validation and allows
TypeScript to narrow the type.

NonNullable describes the intended result.

### Related Engineering Pattern

Type Narrowing and Runtime Validation

---

## 9. Function Introspection Utility Types

### 9.1 ReturnType<T>

ReturnType extracts the return type of a function type.

```typescript
function calculateInsights() {
  return {
    totalStars: 100,
    totalRepositories: 15,
    averageStars: 6.67,
  };
}

type DeveloperInsights = ReturnType<
  typeof calculateInsights
>;
```

Equivalent result:

```typescript
type DeveloperInsights = {
  totalStars: number;
  totalRepositories: number;
  averageStars: number;
};
```

The typeof operator is used in a type context to obtain the
function's type.

ReturnType then extracts its return type.

### Engineering Benefit

When the implementation is the appropriate source of truth,
ReturnType eliminates the need to manually duplicate the
function's output type.

For stable public API contracts, explicitly declared return types
may be preferable because they prevent accidental contract changes.

---

### 9.2 Parameters<T>

Parameters extracts the parameter types of a function as a tuple.

```typescript
function fetchRepositories(
  username: string,
  page: number,
  limit: number
) {
  return { username, page, limit };
}

type FetchRepositoriesParameters = Parameters<
  typeof fetchRepositories
>;
```

Equivalent result:

```typescript
type FetchRepositoriesParameters = [
  username: string,
  page: number,
  limit: number
];
```

Individual parameter types can be extracted using indexed access.

```typescript
type Username = FetchRepositoriesParameters[0];

type Page = FetchRepositoriesParameters[1];
```

### Practical Implementation

```typescript
function logRepositoryRequest(
  ...args: Parameters<typeof fetchRepositories>
) {
  console.log("Repository request:", args);

  return fetchRepositories(...args);
}
```

The wrapper remains synchronized with the original function's
parameter signature.

### Engineering Concepts Applied

- Tuples
- Rest parameters
- Spread syntax
- Higher-order functions
- Function composition

### Overloaded Functions

For overloaded function types, Parameters and ReturnType generally
extract information from the last overload signature.

They do not automatically produce a union of every overload.

---

## 10. Constructor Introspection Utility Types

### 10.1 ConstructorParameters<T>

ConstructorParameters extracts the parameters of a constructor
as a tuple.

```typescript
class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

type ApiErrorArguments = ConstructorParameters<
  typeof ApiError
>;
```

Result:

```typescript
type ApiErrorArguments = [
  status: number,
  message: string
];
```

---

### 10.2 InstanceType<T>

InstanceType extracts the instance type produced by a constructor.

```typescript
type ApiErrorInstance = InstanceType<
  typeof ApiError
>;

const error: ApiErrorInstance = new ApiError(
  404,
  "Resource not found"
);
```

These utility types are useful when working with class factories,
dependency injection and constructor-based abstractions.

---

## 11. Asynchronous Utility Types

### 11.1 Awaited<T>

Awaited models the resolved value of an asynchronous type.

```typescript
type Response = Promise<string>;

type ResolvedResponse = Awaited<Response>;
```

Result:

```typescript
type ResolvedResponse = string;
```

Awaited also recursively unwraps nested promise-like types.

```typescript
type Result = Awaited<Promise<Promise<number>>>;
```

Result:

```typescript
type Result = number;
```

### Combining Awaited and ReturnType

```typescript
async function getDeveloper() {
  return {
    username: "octocat",
    followers: 100,
  };
}

type Developer = Awaited<
  ReturnType<typeof getDeveloper>
>;
```

Equivalent result:

```typescript
type Developer = {
  username: string;
  followers: number;
};
```

### Type Transformation Flow

```text
getDeveloper
      |
      v
typeof getDeveloper
      |
      v
() => Promise<Developer>
      |
      v
ReturnType
      |
      v
Promise<Developer>
      |
      v
Awaited
      |
      v
Developer
```

Awaited does not execute a promise or wait for an asynchronous
operation at runtime.

It only describes the resulting type.

### Related Engineering Patterns

- Promises
- Async/Await
- API response modeling
- Type inference

---

## 12. String Manipulation Utility Types

TypeScript provides intrinsic utility types for transforming
string literal types.

### Uppercase

```typescript
type Method = Uppercase<"get">;
// "GET"
```

### Lowercase

```typescript
type Method = Lowercase<"POST">;
// "post"
```

### Capitalize

```typescript
type Label = Capitalize<"developer">;
// "Developer"
```

### Uncapitalize

```typescript
type Property = Uncapitalize<"Username">;
// "username"
```

### Template Literal Types

```typescript
type Resource = "developer" | "repository";

type ResourceEvent = `on${Capitalize<Resource>}Change`;
```

Result:

```typescript
type ResourceEvent =
  | "onDeveloperChange"
  | "onRepositoryChange";
```

These utility types are useful for generating consistent event
names, property names and type-safe naming conventions.

They do not transform runtime string values.

---

## 13. Advanced Utility Types

### 13.1 NoInfer<T>

NoInfer prevents a particular type position from contributing
to generic type inference.

```typescript
function configureTheme<T extends string>(
  themes: readonly T[],
  defaultTheme: NoInfer<T>
) {
  return {
    themes,
    defaultTheme,
  };
}
```

Valid usage:

```typescript
configureTheme(
  ["light", "dark"],
  "dark"
);
```

Invalid usage:

```typescript
configureTheme(
  ["light", "dark"],
  "blue"
);
```

NoInfer prevents the second argument from widening T to include
an otherwise unsupported theme.

It is useful when one argument should determine the allowed type
and another argument should be validated against it.

NoInfer is available in TypeScript 5.4 and later.

---

### 13.2 ThisParameterType<T>

ThisParameterType extracts the explicit this parameter type
of a function.

```typescript
interface Formatter {
  prefix: string;
}

function format(
  this: Formatter,
  value: string
) {
  return `${this.prefix}${value}`;
}

type FormatterContext = ThisParameterType<
  typeof format
>;
```

Result:

```typescript
type FormatterContext = Formatter;
```

---

### 13.3 OmitThisParameter<T>

OmitThisParameter removes the explicit this parameter from
a function type.

```typescript
type BoundFormatter = OmitThisParameter<
  typeof format
>;

const boundFormat: BoundFormatter = format.bind({
  prefix: "Developer: ",
});
```

The bind method supplies the runtime this value.

OmitThisParameter only transforms the function type.

---

### 13.4 ThisType<T>

ThisType provides a contextual this type within object literals.

It is a marker type rather than a normal type transformation.

It is primarily useful when designing object-based APIs and
framework-style abstractions.

ThisType requires noImplicitThis to be enabled for its intended
behavior.

---

## 14. Understanding How Utility Types Work Internally

Many utility types are implemented using TypeScript's type-level
programming features.

These include:

- Generics
- keyof
- Indexed access types
- Mapped types
- Conditional types
- Generic constraints
- The infer keyword

### 14.1 Implementing Partial

A simplified implementation:

```typescript
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};
```

Breakdown:

```text
keyof T
    Obtain the property keys of T

K in keyof T
    Iterate over those keys at the type level

T[K]
    Obtain the original property's type

?
    Make the property optional
```

This is a mapped type.

It transforms properties without iterating over JavaScript
objects at runtime.

---

### 14.2 Implementing Required

```typescript
type MyRequired<T> = {
  [K in keyof T]-?: T[K];
};
```

The -? modifier removes optionality.

---

### 14.3 Implementing Readonly

```typescript
type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};
```

The readonly modifier is applied to each property.

---

### 14.4 Implementing Pick

```typescript
type MyPick<T, K extends keyof T> = {
  [P in K]: T[P];
};
```

The generic constraint ensures that the selected keys belong
to the original type.

---

### 14.5 Implementing Exclude

```typescript
type MyExclude<T, U> =
  T extends U ? never : T;
```

This is a conditional type.

Consider:

```typescript
type Result = MyExclude<
  "loading" | "success" | "error",
  "loading"
>;
```

Conceptual evaluation:

```text
"loading" extends "loading" -> never
"success" extends "loading" -> "success"
"error"   extends "loading" -> "error"
```

The resulting union is:

```typescript
type Result = "success" | "error";
```

This behavior is known as distributive conditional typing.

---

### 14.6 Implementing Extract

```typescript
type MyExtract<T, U> =
  T extends U ? T : never;
```

Extract uses the opposite selection condition from Exclude.

---

### 14.7 Implementing Omit

```typescript
type MyOmit<T, K extends PropertyKey> =
  Pick<T, Exclude<keyof T, K>>;
```

Omit demonstrates utility type composition.

First, obtain the keys of T.

Next, exclude the unwanted keys.

Finally, select the remaining properties using Pick.

---

### 14.8 Understanding infer

A simplified educational implementation of ReturnType:

```typescript
type MyReturnType<
  T extends (...args: any[]) => any
> = T extends (...args: any[]) => infer R
  ? R
  : never;
```

The infer keyword introduces a type variable within a conditional
type.

In this example, R represents the inferred return type.

The any types are used here to illustrate a general function
constraint rather than to describe application data.

---

## 15. Combining Utility Types

Utility types can be composed to express more specific
engineering requirements.

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "member";
  createdAt: string;
}
```

### Create Input

```typescript
type CreateUserInput = Pick<
  User,
  "name" | "email"
>;
```

### Update Input

```typescript
type UpdateUserInput = Partial<
  Pick<User, "name" | "email">
>;
```

### Immutable User Summary

```typescript
type UserSummary = Readonly<
  Pick<User, "id" | "name">
>;
```

### Require Selected Properties

```typescript
type RequireFields<T, K extends keyof T> =
  Omit<T, K> & Required<Pick<T, K>>;
```

Usage:

```typescript
interface SearchOptions {
  query?: string;
  page?: number;
  limit?: number;
}

type ExecutableSearchOptions = RequireFields<
  SearchOptions,
  "query"
>;
```

The query property becomes required while the other properties
retain their original optionality.

### Engineering Guideline

Prefer named intermediate types when utility type composition
becomes difficult to understand.

---

## 16. Practical SignalBoard Engineering Patterns

### 16.1 API Request Modeling

```typescript
interface Repository {
  id: number;
  name: string;
  description: string | null;
  stars: number;
  url: string;
  createdAt: string;
}

type RepositoryPreview = Pick<
  Repository,
  "id" | "name" | "stars" | "url"
>;
```

This provides a reusable type for repository cards and other
summary-oriented interfaces.

The server must still explicitly map or serialize the intended
properties when returning the response.

---

### 16.2 Pagination State

```typescript
interface Pagination {
  page: number;
  limit: number;
  hasMore: boolean;
}

type PaginationRequest = Pick<
  Pagination,
  "page" | "limit"
>;
```

This separates request parameters from response metadata.

The client supplies page and limit.

The server determines hasMore.

---

### 16.3 TanStack Query State

```typescript
interface Developer {
  username: string;
  followers: number;
}

async function getDeveloper(
  username: string
): Promise<Developer> {
  const response = await fetch(
    `/api/developers/${encodeURIComponent(username)}`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch developer");
  }

  return response.json();
}

type DeveloperData = Awaited<
  ReturnType<typeof getDeveloper>
>;
```

The query function's return type can be reused elsewhere in
the application.

However, response.json() does not validate the returned data.

In production, SignalBoard should validate external or untrusted
API responses using its established Zod validation strategy.

TanStack Query can generally infer the query data type directly
from a properly typed query function.

Explicitly supplying redundant generic arguments is often
unnecessary.

---

### 16.4 Zod as a Source of Truth

```typescript
import { z } from "zod";

const DeveloperSchema = z.object({
  username: z.string(),
  followers: z.number(),
  avatarUrl: z.string(),
});

type Developer = z.infer<typeof DeveloperSchema>;

type DeveloperPreview = Pick<
  Developer,
  "username" | "avatarUrl"
>;
```

The Zod schema defines runtime validation.

The inferred TypeScript type represents the validated data.

Pick derives a compile-time view of that type.

If runtime property selection is required, derive a Zod schema
instead:

```typescript
const DeveloperPreviewSchema = DeveloperSchema.pick({
  username: true,
  avatarUrl: true,
});
```

This distinguishes runtime schema transformation from
compile-time type transformation.

---

### 16.5 React State Updates

```tsx
interface Filters {
  query: string;
  page: number;
  sortBy: "name" | "stars";
}

function RepositoryFilters() {
  const [filters, setFilters] = useState<Filters>({
    query: "",
    page: 1,
    sortBy: "stars",
  });

  function updateFilters(updates: Partial<Filters>) {
    setFilters(previous => ({
      ...previous,
      ...updates,
    }));
  }

  return (
    <button
      onClick={() =>
        updateFilters({
          sortBy: "name",
          page: 1,
        })
      }
    >
      Sort by name
    </button>
  );
}
```

This implementation assumes useState has been imported from React.

### Engineering Concepts Reinforced

- Functional state updates
- React state snapshots
- Immutability
- Avoiding stale state
- Type-safe partial updates

When the next state depends on the previous state, use the
functional state updater.

Partial provides the type-level representation of the update.

The functional updater provides the correct React state-update
behavior.

---

### 16.6 Next.js Server and Client Boundaries

Utility types can be used to derive the props passed from a
Server Component to a Client Component.

```typescript
type DeveloperCardData = Pick<
  Developer,
  "username" | "avatarUrl"
>;
```

A shared type definition can be placed in an appropriate
environment-independent module.

```text
Server Component
       |
       | Fetch and validate data
       | Select required properties
       v
Serializable component props
       |
       v
Client Component
```

A Client Component should not directly import a Server Component.

A Server Component can pass rendered Server Component content
to a Client Component through children or other renderable props.

Type-only imports do not create runtime imports, but shared
types should still be organized to preserve clear architectural
boundaries.

Utility types do not make server-only runtime code safe to import
into Client Components.

---

## 17. Common Mistakes and Anti-Patterns

### 17.1 Assuming Partial Is Recursive

```typescript
type Update = Partial<{
  settings: {
    theme: string;
    language: string;
  };
}>;
```

Only the top-level settings property becomes optional.

Nested properties remain required.

---

### 17.2 Assuming Omit Removes Runtime Data

```typescript
interface Account {
  id: number;
  username: string;
  passwordHash: string;
}

type PublicAccount = Omit<Account, "passwordHash">;

function getPublicAccount(
  account: Account
): PublicAccount {
  return account;
}
```

This implementation is unsafe.

The returned JavaScript object still contains passwordHash.

Correct implementation:

```typescript
type SafePublicAccount = Pick<
  Account,
  "id" | "username"
>;

function getPublicAccount(
  account: Account
): SafePublicAccount {
  return {
    id: account.id,
    username: account.username,
  };
}
```

Explicitly selecting runtime properties prevents accidental
exposure of other account fields.

Type transformations are not data sanitization.

---

### 17.3 Using Partial for Every Update Operation

```typescript
type UpdateUser = Partial<User>;
```

This may unintentionally allow updates to fields such as:

- id
- role
- createdAt

Prefer a type that represents the actual permitted operation.

```typescript
type UpdateUser = Partial<
  Pick<User, "name" | "email">
>;
```

Runtime validation and authorization must also enforce the
permitted operation.

---

### 17.4 Assuming Readonly Guarantees Runtime Immutability

```typescript
const original = {
  name: "SignalBoard",
};

const readonlyProject: Readonly<typeof original> =
  original;

original.name = "Updated SignalBoard";

console.log(readonlyProject.name);
```

Output:

```text
Updated SignalBoard
```

Both variables reference the same object.

Readonly restricts assignments through readonlyProject but
does not freeze the original object.

---

### 17.5 Confusing Exclude and Omit

```typescript
type Status = "idle" | "loading" | "success";

type ActiveStatus = Exclude<Status, "idle">;
```

Exclude removes union members.

```typescript
type PublicUser = Omit<User, "email">;
```

Omit removes properties from an object type.

---

### 17.6 Excessive Type Composition

Avoid unnecessarily complicated definitions.

```typescript
type Result = Readonly<
  Partial<
    Omit<
      Pick<User, "id" | "name" | "email">,
      "id"
    >
  >
>;
```

Prefer meaningful intermediate types.

```typescript
type EditableUserFields = Pick<
  User,
  "name" | "email"
>;

type UserUpdate = Partial<EditableUserFields>;

type ImmutableUserUpdate = Readonly<UserUpdate>;
```

Readability is an engineering requirement.

---

## 18. Edge Cases and Limitations

### 18.1 Optional Properties and Undefined

```typescript
interface Settings {
  theme?: string;
}
```

An optional property can be absent.

With exactOptionalPropertyTypes enabled, explicitly assigning
undefined is not necessarily equivalent to omitting the property.

```typescript
const settings: Settings = {
  theme: undefined,
};
```

This produces an error when exactOptionalPropertyTypes is enabled
unless undefined is explicitly included in the property type.

This distinction matters when using Partial for update operations.

---

### 18.2 Omit and Discriminated Unions

```typescript
type Result =
  | {
      status: "success";
      data: string;
      timestamp: number;
    }
  | {
      status: "error";
      message: string;
      timestamp: number;
    };
```

Using Omit directly on a union may lose variant-specific
properties.

```typescript
type WithoutTimestamp = Omit<Result, "timestamp">;
```

A distributive version can preserve individual union variants.

```typescript
type DistributiveOmit<
  T,
  K extends PropertyKey
> = T extends unknown
  ? Omit<T, K>
  : never;
```

Usage:

```typescript
type WithoutTimestamp = DistributiveOmit<
  Result,
  "timestamp"
>;
```

The conditional type distributes the transformation across
the union members.

---

### 18.3 DeepPartial

TypeScript's built-in Partial is shallow.

A simplified recursive implementation is:

```typescript
type DeepPartial<T> = {
  [K in keyof T]?: DeepPartial<T[K]>;
};
```

This demonstrates recursive mapped types.

It should not automatically be adopted as a production-ready
utility.

Arrays, tuples, functions, dates, maps, sets and class instances
may require specialized handling.

---

## 19. Performance Considerations

Utility types do not introduce direct JavaScript runtime overhead.

```typescript
type UserPreview = Pick<User, "id" | "name">;
```

This declaration is erased during compilation.

However, complex type-level operations can affect:

- TypeScript compilation time
- IDE responsiveness
- Type-checking performance
- Error message readability
- Developer productivity

Recursive conditional types and deeply nested type compositions
should be introduced only when they provide meaningful benefits.

### Important Distinction

Runtime performance and type-checking performance are different
engineering concerns.

A utility type does not reduce the size of an API response,
the number of properties in an object or the amount of data
transferred over the network.

Those improvements require runtime implementation.

---

## 20. Debugging Utility Types

### 20.1 Inspect Intermediate Types

Instead of:

```typescript
type Result = Readonly<
  Partial<Pick<User, "name" | "email">>
>;
```

Temporarily separate the transformations.

```typescript
type SelectedFields = Pick<
  User,
  "name" | "email"
>;

type OptionalFields = Partial<SelectedFields>;

type Result = Readonly<OptionalFields>;
```

Use the IDE's type hover functionality to inspect each step.

### 20.2 Investigate Generic Constraints

```typescript
type Invalid = Pick<User, "unknownProperty">;
```

TypeScript reports an error because the selected property does
not belong to keyof User.

Inspect the available keys:

```typescript
type UserKeys = keyof User;
```

### 20.3 Inspect Inferred Function Types

```typescript
type QueryFunction = typeof getDeveloper;

type QueryReturn = ReturnType<QueryFunction>;

type QueryData = Awaited<QueryReturn>;
```

This makes asynchronous type transformations easier to understand.

### 20.4 Debug Runtime Data Separately

Use breakpoints, console output and runtime validation to inspect
actual JavaScript values.

Utility types cannot be inspected as runtime objects because
they are erased during compilation.

---

## 21. Testing Utility Types

TypeScript types can be tested using compile-time assertions.

### Vitest Type Assertions

```typescript
import { expectTypeOf, test } from "vitest";

interface User {
  id: number;
  name: string;
  email: string;
}

type UserPreview = Pick<User, "id" | "name">;

test("derives the expected user preview type", () => {
  expectTypeOf<UserPreview>().toEqualTypeOf<{
    id: number;
    name: string;
  }>();
});
```

### Testing Invalid Assignments

```typescript
type UserPreview = Pick<User, "id" | "name">;

const user: UserPreview = {
  id: 1,
  name: "John",
};

// @ts-expect-error email is not a UserPreview property
user.email = "john@example.com";
```

The @ts-expect-error directive requires the following line to
produce a TypeScript error.

If that error disappears, TypeScript reports that the directive
is unused.

### Important Testing Consideration

Running ordinary Vitest runtime tests does not necessarily
perform TypeScript type checking.

Use an appropriate type-checking command such as:

```bash
npx tsc --noEmit
```

Or configure Vitest's type-checking support for dedicated
type tests.

Runtime behavior should be tested separately.

---

## 22. Utility Type Decision Guide

| Requirement | Recommended Utility Type |
|---|---|
| Make all properties optional | Partial |
| Make all properties required | Required |
| Prevent property reassignment | Readonly |
| Select specific properties | Pick |
| Exclude specific properties | Omit |
| Construct a typed lookup object | Record |
| Remove union members | Exclude |
| Select union members | Extract |
| Remove null and undefined | NonNullable |
| Extract function arguments | Parameters |
| Extract function return type | ReturnType |
| Extract constructor arguments | ConstructorParameters |
| Extract a class instance type | InstanceType |
| Extract a resolved asynchronous type | Awaited |
| Transform string literal types | Uppercase, Lowercase, Capitalize, Uncapitalize |
| Control generic inference | NoInfer |

---

## 23. Interview Questions and Answers

### Question 1

What are TypeScript utility types?

**Answer:**

Utility types are built-in generic type transformations that
allow developers to derive new types from existing types.

They improve reuse, maintainability and compile-time safety
without introducing additional runtime behavior.

---

### Question 2

What is the difference between Pick and Omit?

**Answer:**

Pick constructs a type by explicitly selecting properties.

Omit constructs a type by excluding properties.

Pick is particularly useful when defining explicit allowlists.

Neither performs runtime property selection.

---

### Question 3

Does Partial make nested properties optional?

**Answer:**

No. Partial is shallow.

Nested properties retain their original definitions unless
a recursive transformation is explicitly applied.

---

### Question 4

What is the difference between Readonly and Object.freeze()?

**Answer:**

Readonly provides a compile-time restriction on property
reassignment.

Object.freeze() provides runtime restrictions on an object's
own properties.

Both are shallow.

---

### Question 5

What is the difference between Exclude and Extract?

**Answer:**

Exclude removes union members that are assignable to a
specified type.

Extract retains union members that are assignable to a
specified type.

---

### Question 6

What does Record do?

**Answer:**

Record constructs an object type whose keys belong to a
specified key type and whose values conform to a specified
value type.

It is commonly used for configuration objects, lookup tables
and exhaustive mappings.

---

### Question 7

How do you extract the resolved return type of an asynchronous
function?

**Answer:**

Combine Awaited and ReturnType.

```typescript
type Result = Awaited<
  ReturnType<typeof asyncFunction>
>;
```

ReturnType extracts the function's return type.

Awaited extracts its resolved value type.

---

### Question 8

Can Omit prevent sensitive information from being returned
by an API?

**Answer:**

No.

Omit only transforms the compile-time type.

Sensitive information must be explicitly removed or excluded
through runtime mapping, validation or serialization.

---

### Question 9

How is Partial implemented internally?

**Answer:**

Partial uses a mapped type to iterate over the property keys
of a type and apply the optional property modifier.

```typescript
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};
```

---

### Question 10

What are distributive conditional types?

**Answer:**

When a conditional type checks a naked generic type parameter
that receives a union, TypeScript distributes the conditional
operation across the individual union members.

Exclude and Extract demonstrate this behavior.

---

### Question 11

When should explicit types be preferred over ReturnType?

**Answer:**

Explicit types are often preferable when defining stable
public contracts that should not change automatically whenever
an implementation changes.

ReturnType is useful when the implementation is intentionally
the source of truth.

---

### Question 12

Do utility types improve runtime performance?

**Answer:**

Not directly.

Utility types are erased during compilation.

They improve type safety and maintainability, but complex
type-level transformations may increase type-checking costs.

---

## 24. Practical Exercises

### Exercise 1 — Repository Type Transformation

Given:

```typescript
interface Repository {
  id: number;
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  url: string;
  createdAt: string;
  updatedAt: string;
}
```

Create the following types using utility types:

1. RepositoryPreview containing id, name and stars.
2. CreateRepositoryInput containing name and description.
3. UpdateRepositoryInput allowing partial updates to name
   and description.
4. ImmutableRepository using Readonly.
5. RepositoryMetrics containing stars and forks.

Do not manually duplicate the property definitions.

---

### Exercise 2 — Exhaustive Configuration Mapping

Given:

```typescript
type Page =
  | "analytics"
  | "bookmarks"
  | "technology"
  | "developers"
  | "locations";
```

Create a Record that maps each page to an object containing:

- label
- href
- description

Remove one page from the mapping and investigate the
TypeScript error.

---

### Exercise 3 — Discriminated Union Transformation

Given:

```typescript
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```

Use Extract and Exclude to create:

1. SuccessState<T>
2. ErrorState<T>
3. CompletedState<T>
4. PendingState<T>

Explain why Extract is more appropriate than Pick for
selecting a discriminated union variant.

---

### Exercise 4 — Asynchronous Type Inference

Given:

```typescript
async function getRepositoryInsights() {
  return {
    totalStars: 1000,
    totalForks: 150,
    averageStars: 50,
  };
}
```

Derive:

1. The function type.
2. The function's return type.
3. The resolved asynchronous data type.
4. A summary type containing totalStars and totalForks.

Inspect every intermediate type using the IDE.

---

### Exercise 5 — Implement Custom Utility Types

Implement simplified versions of:

```typescript
MyPartial<T>

MyRequired<T>

MyReadonly<T>

MyPick<T, K>

MyExclude<T, U>

MyExtract<T, U>

MyOmit<T, K>
```

Explain the purpose of every generic parameter, constraint,
mapped type and conditional type.

---

### Exercise 6 — Compile-Time Safety vs Runtime Safety

Create an Account type containing:

- id
- username
- email
- passwordHash

Derive a PublicAccount type that excludes sensitive fields.

Then implement a function that actually removes the sensitive
fields from the returned JavaScript object.

Use console.log or the debugger to compare the original object
with the sanitized object.

Explain why the utility type alone is insufficient.

---

## 25. Key Takeaways

- Utility types derive new types from existing types.
- They help establish a single source of truth.
- Partial, Required and Readonly transform properties.
- Pick and Omit select or exclude object properties.
- Record constructs typed object mappings.
- Exclude and Extract transform union members.
- NonNullable removes null and undefined from types.
- Parameters and ReturnType extract function information.
- Awaited models resolved asynchronous values.
- Utility types can be composed to represent domain requirements.
- Most built-in property transformations are shallow.
- Utility types do not validate or transform runtime data.
- Complex type transformations should remain readable.
- Type-level safety must be complemented by runtime validation.

---

## 26. Related Engineering Patterns

### JavaScript

- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Map and Set](../javascript/map-and-set.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Error Handling](../javascript/error-handling.md)

### TypeScript

- [Generics](generics.md)
- [Discriminated Unions](discriminated-unions.md)
- [Type Narrowing](type-narrowing.md)
- [Type Assertions](type-assertions.md)
- [Unknown and Never](unknown-and-never.md)
- [Exhaustive Checking](exhaustive-checking.md)
- [Compile-Time vs Runtime](compile-time-vs-runtime.md)

### React

- [Derived State](../react/derived-state.md)
- [Effect Cleanup](../react/effect-cleanup.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Memoization](../react/memoization.md)
- [Component Composition](../react/component-composition.md)

---

## 27. Official Documentation

- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)
- [TypeScript Conditional Types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)
- [TypeScript Indexed Access Types](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)
- [TypeScript Template Literal Types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)
- [TypeScript keyof Operator](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)

---

## 28. Knowledge Checklist

- [ ] I understand what utility types are.
- [ ] I understand the problems utility types solve.
- [ ] I understand Partial, Required and Readonly.
- [ ] I understand Pick and Omit.
- [ ] I understand Record and exhaustive mappings.
- [ ] I understand Exclude and Extract.
- [ ] I understand NonNullable.
- [ ] I understand Parameters and ReturnType.
- [ ] I understand ConstructorParameters and InstanceType.
- [ ] I understand Awaited.
- [ ] I understand string manipulation utility types.
- [ ] I understand NoInfer.
- [ ] I understand mapped types.
- [ ] I understand conditional types.
- [ ] I understand the infer keyword.
- [ ] I understand distributive conditional types.
- [ ] I can compose multiple utility types.
- [ ] I understand shallow and recursive transformations.
- [ ] I understand compile-time versus runtime safety.
- [ ] I can debug complex type transformations.
- [ ] I can write compile-time type tests.
- [ ] I can apply utility types to React applications.
- [ ] I can apply utility types to Next.js applications.
- [ ] I can apply utility types to API contracts.
- [ ] I can explain utility types during a technical interview.
