
# TypeScript Type Assertions

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Description |
|---|---|
| Category | TypeScript Fundamentals |
| Topic | Type Assertions |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | Generics, Discriminated Unions, Type Narrowing, Utility Types |
| Applicable Technologies | TypeScript, React, Next.js, TanStack Query |

---

# Part A — Understanding Type Assertions

## 1. What Is a Type Assertion?

A type assertion is a TypeScript mechanism that allows a
developer to explicitly tell the TypeScript compiler to treat
a value as a particular type.

It is commonly expressed using the `as` keyword.

```typescript
const value: unknown = "SignalBoard";

const projectName = value as string;
```

In this example, the developer is telling TypeScript to treat
value as a string.

TypeScript consequently allows string-specific operations:

```typescript
console.log(projectName.toUpperCase());
```

Output:

```text
SIGNALBOARD
```

### Core Principle

> A type assertion communicates a developer's assumption to
> the compiler. It does not verify that the assumption is true.

Type assertions are removed during TypeScript compilation.

They do not perform runtime validation, conversion or
transformation.

---

## 2. What Problem Do Type Assertions Solve?

TypeScript cannot always determine the most precise type
of a value.

Sometimes developers possess contextual knowledge that the
compiler cannot independently establish.

Consider:

```typescript
const element = document.getElementById("username");
```

TypeScript infers:

```typescript
HTMLElement | null
```

However, the developer may know that the element is an
HTML input element.

```typescript
const input = document.getElementById(
  "username"
) as HTMLInputElement;

console.log(input.value);
```

The assertion allows access to properties specific to
HTMLInputElement.

However, this implementation assumes that:

- The element exists.
- The element is an input element.
- The DOM structure has not changed.

If any of these assumptions is incorrect, the implementation
may fail or behave unexpectedly at runtime.

A safer implementation uses runtime narrowing:

```typescript
const element = document.getElementById("username");

if (element instanceof HTMLInputElement) {
  console.log(element.value);
}
```

The runtime check establishes the actual type of the element.

TypeScript then narrows the type accordingly.

---

## 3. Type Assertions Are Not Type Conversions

Consider:

```typescript
const value: unknown = "100";

const amount = value as number;
```

TypeScript treats amount as a number.

However:

```typescript
console.log(typeof amount);
```

Output:

```text
string
```

The assertion has not converted the string into a number.

### Actual Type Conversion

```typescript
const value = "100";

const amount = Number(value);

console.log(typeof amount);
```

Output:

```text
number
```

### Comparison

| Type Assertion | Type Conversion |
|---|---|
| Compile-time operation | Runtime operation |
| Changes how TypeScript treats a value | Produces a converted value |
| Does not validate the value | May produce an invalid result such as NaN |
| Removed during compilation | Exists in JavaScript |
| Example: value as number | Example: Number(value) |

### Engineering Principle

Never use a type assertion when the actual requirement is
runtime data conversion.

---

## 4. Type Assertions vs Other TypeScript Mechanisms

Consider the following interface:

```typescript
interface Developer {
  username: string;
  followers: number;
}
```

### 4.1 Type Annotation

```typescript
const developer: Developer = {
  username: "octocat",
  followers: 100,
};
```

A type annotation explicitly declares the expected type.

TypeScript checks whether the assigned value satisfies
that type.

### 4.2 Type Inference

```typescript
const developer = {
  username: "octocat",
  followers: 100,
};
```

TypeScript automatically determines the type from the value.

### 4.3 Type Assertion

```typescript
const developer = {
  username: "octocat",
} as Developer;
```

TypeScript accepts the assertion, even though followers
is missing.

The developer has overridden some of the compiler's normal
type-checking behavior.

### 4.4 Type Narrowing

```typescript
function processValue(value: unknown) {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  return null;
}
```

TypeScript determines a more specific type based on a
runtime condition.

### 4.5 Runtime Validation

```typescript
import { z } from "zod";

const DeveloperSchema = z.object({
  username: z.string(),
  followers: z.number(),
});

const developer = DeveloperSchema.parse({
  username: "octocat",
  followers: 100,
});
```

Zod verifies that the actual runtime value satisfies the
expected schema.

### Comparison

| Mechanism | Responsibility |
|---|---|
| Type annotation | Declares an expected type |
| Type inference | Automatically determines a type |
| Type assertion | Communicates a developer's type assumption |
| Type narrowing | Refines a type using control-flow analysis |
| Runtime validation | Verifies actual runtime data |

---

# Part B — Type Assertion Mechanisms

## 5. Type Assertion Syntax

TypeScript supports two primary assertion syntaxes.

### 5.1 The as Syntax

```typescript
const value: unknown = "SignalBoard";

const name = value as string;
```

This is the preferred syntax in React and Next.js applications.

### 5.2 Angle Bracket Syntax

```typescript
const value: unknown = "SignalBoard";

const name = <string>value;
```

Both syntaxes have the same assertion semantics.

However, angle bracket assertions cannot be used in TSX files
because they conflict with JSX syntax.

### Engineering Guideline

Prefer the `as` syntax throughout React and Next.js projects
to maintain consistency between TypeScript and TSX files.

---

## 6. Type Compatibility and Assertion Restrictions

TypeScript does not permit every possible assertion.

Consider:

```typescript
const name = "SignalBoard";

const amount = name as number;
```

TypeScript reports an error because string and number do not
sufficiently overlap.

TypeScript generally permits assertions between types when
one is sufficiently compatible with the other.

### Broad Type to Specific Type

```typescript
const value: unknown = "SignalBoard";

const name = value as string;
```

### Specific Type to Broader Type

```typescript
const name = "SignalBoard" as string;
```

Type assertions can therefore be used to narrow or widen
the compiler's view of a value.

Unlike control-flow narrowing, an assertion does not establish
that the runtime value actually has the asserted type.

---

## 7. Double Assertions

A double assertion uses an intermediate type to bypass
TypeScript's assertion compatibility restrictions.

```typescript
const value = "100";

const amount = value as unknown as number;
```

TypeScript accepts this implementation.

However:

```typescript
console.log(typeof amount);
```

Output:

```text
string
```

The actual value remains unchanged.

### Double Assertion Flow

```text
Original value
      |
      v
Assert as unknown
      |
      v
Assert as target type
      |
      v
Compiler accepts the target type
      |
      v
Runtime value remains unchanged
```

### Using any as an Intermediate Type

```typescript
const amount = value as any as number;
```

This also bypasses the compatibility restriction.

However, any disables many of TypeScript's type-checking
protections.

Using unknown as an intermediate type avoids introducing
an intermediate any type, but the final assertion remains
unverified and potentially unsafe.

### Engineering Guideline

Double assertions should be treated as exceptional escape
hatches rather than normal application development patterns.

Possible legitimate situations include:

- Working around an incorrect third-party type declaration.
- Integrating with a legacy system.
- Testing deliberately invalid input.
- Interoperating with an externally established invariant
  that TypeScript cannot represent.

The assumption should be documented and isolated.

---

## 8. Non-Null Assertions

The non-null assertion operator is expressed using a
postfix exclamation mark.

```typescript
const element = document.getElementById("username")!;
```

It tells TypeScript to exclude null and undefined from
the expression's type.

### Example

```typescript
function displayName(
  name: string | null | undefined
) {
  return name!.toUpperCase();
}
```

TypeScript accepts this implementation.

However:

```typescript
displayName(null);
```

Produces a runtime TypeError.

### Safer Implementation

```typescript
function displayName(
  name: string | null | undefined
) {
  if (name == null) {
    return "Unknown";
  }

  return name.toUpperCase();
}
```

The condition performs runtime validation and allows
TypeScript to narrow the type.

### Non-Null Assertion vs NonNullable

```typescript
type Name = string | null | undefined;

type ValidName = NonNullable<Name>;
```

NonNullable transforms a type.

The non-null assertion transforms the compiler's view
of a particular expression.

```typescript
const name: Name = getName();

const validName = name!;
```

Neither operation validates the actual runtime value.

### Related Concepts

- Type narrowing
- Nullable types
- NonNullable utility type
- Optional chaining
- Nullish coalescing
- Runtime validation

---

## 9. Definite Assignment Assertions

A definite assignment assertion tells TypeScript that
a variable or class property will be assigned before it
is used.

```typescript
class ApiClient {
  private baseUrl!: string;

  initialize(url: string) {
    this.baseUrl = url;
  }

  getBaseUrl() {
    return this.baseUrl;
  }
}
```

The assertion suppresses the strict property initialization
error.

However, it does not initialize baseUrl.

```typescript
const client = new ApiClient();

console.log(client.getBaseUrl());
```

Output:

```text
undefined
```

This contradicts the declared string return type.

### Safer Implementation

```typescript
class ApiClient {
  constructor(private baseUrl: string) {}

  getBaseUrl() {
    return this.baseUrl;
  }
}
```

The constructor establishes the required invariant.

### Non-Null vs Definite Assignment Assertions

| Non-Null Assertion | Definite Assignment Assertion |
|---|---|
| Used on an expression | Used on a declaration |
| Example: value! | Example: property!: string |
| Removes null and undefined from the expression type | Suppresses definite assignment checking |
| Does not validate a value | Does not initialize a value |

---

## 10. Const Assertions

A const assertion uses the `as const` syntax.

It instructs TypeScript to preserve literal types and
apply readonly characteristics to literal object and
array expressions.

### 10.1 Literal Type Widening

```typescript
let status = "success";
```

TypeScript infers:

```typescript
string
```

Because the variable can be reassigned.

```typescript
const status = "success";
```

TypeScript infers the literal type:

```typescript
"success"
```

However, object properties behave differently.

```typescript
const result = {
  status: "success",
};
```

TypeScript infers:

```typescript
{
  status: string;
}
```

The object reference cannot be reassigned, but its
properties can still be modified.

```typescript
result.status = "error";
```

### 10.2 Preserving Literal Types

```typescript
const result = {
  status: "success",
} as const;
```

TypeScript infers:

```typescript
{
  readonly status: "success";
}
```

The following assignment produces a TypeScript error:

```typescript
result.status = "error";
```

### 10.3 Const Assertions with Arrays

```typescript
const pages = [
  "technology",
  "developers",
  "locations",
];
```

TypeScript infers:

```typescript
string[]
```

Using a const assertion:

```typescript
const pages = [
  "technology",
  "developers",
  "locations",
] as const;
```

TypeScript infers:

```typescript
readonly [
  "technology",
  "developers",
  "locations"
]
```

The array becomes a readonly tuple type.

### 10.4 Deriving Union Types from Arrays

```typescript
const pages = [
  "technology",
  "developers",
  "locations",
] as const;

type Page = typeof pages[number];
```

Result:

```typescript
type Page =
  | "technology"
  | "developers"
  | "locations";
```

### Engineering Concepts Applied

- Literal types
- Type inference
- Indexed access types
- Readonly tuples
- Union types
- Single Source of Truth

The runtime array becomes the source of truth for the
derived TypeScript union.

---

## 11. Const Assertions and Immutability

A const assertion does not freeze an object at runtime.

```typescript
const config = {
  theme: "dark",
  pageSize: 20,
} as const;
```

TypeScript prevents reassignment of the properties.

However, the generated JavaScript object is not frozen.

### Nested Literal Objects

```typescript
const config = {
  appearance: {
    theme: "dark",
  },
} as const;
```

The nested literal property also receives readonly
characteristics.

### Referenced Objects

```typescript
const settings = {
  theme: "dark",
};

const config = {
  settings,
} as const;

config.settings.theme = "light";
```

This assignment is permitted.

The settings reference is readonly within config, but the
referenced object's existing mutable type is preserved.

### Comparison

| Mechanism | Responsibility |
|---|---|
| const declaration | Prevents variable reassignment |
| as const | Preserves literal types and readonly characteristics |
| Readonly<T> | Applies shallow compile-time readonly properties |
| Object.freeze() | Applies shallow runtime freezing |

These mechanisms are related but are not interchangeable.

---

## 12. The satisfies Operator

The satisfies operator verifies that an expression is
compatible with a specified type without simply replacing
its inferred type with that type annotation.

It was introduced in TypeScript 4.9.

Unlike an ordinary type assertion, satisfies checks
compatibility rather than overriding the compiler's
assessment of a value.

### Example

```typescript
type Page = "technology" | "developers";

interface NavigationItem {
  label: string;
  href: string;
}
```

### Using a Type Annotation

```typescript
const navigation: Record<Page, NavigationItem> = {
  technology: {
    label: "Technology",
    href: "/technology",
  },
  developers: {
    label: "Developers",
    href: "/developers",
  },
};
```

The variable receives the explicitly declared Record type.

### Using satisfies

```typescript
const navigation = {
  technology: {
    label: "Technology",
    href: "/technology",
  },
  developers: {
    label: "Developers",
    href: "/developers",
  },
} satisfies Record<Page, NavigationItem>;
```

TypeScript verifies that the object conforms to the
required structure.

The expression retains its own inferred type, although
contextual typing from satisfies can influence inference.

### Detecting Invalid Properties

```typescript
const navigation = {
  technology: {
    label: "Technology",
    href: 123,
  },
  developers: {
    label: "Developers",
    href: "/developers",
  },
} satisfies Record<Page, NavigationItem>;
```

TypeScript reports an error because href must be a string.

---

## 13. Type Annotation vs as vs satisfies

Consider:

```typescript
type Color = string | [number, number, number];

type Palette = Record<"primary" | "secondary", Color>;
```

### Type Annotation

```typescript
const palette: Palette = {
  primary: "#ffffff",
  secondary: [0, 0, 0],
};
```

The type of palette.primary is Color.

Before using string-specific methods, the type may need
to be narrowed.

### Type Assertion

```typescript
const palette = {
  primary: "#ffffff",
  secondary: [0, 0, 0],
} as Palette;
```

The developer asserts that the object should be treated
as Palette.

The resulting type is Palette.

### satisfies

```typescript
const palette = {
  primary: "#ffffff",
  secondary: [0, 0, 0],
} satisfies Palette;
```

TypeScript validates compatibility while preserving
more specific inferred property types.

```typescript
palette.primary.toUpperCase();

palette.secondary.map(value => value + 10);
```

Both operations are supported without additional narrowing.

### Decision Guide

| Requirement | Recommended Mechanism |
|---|---|
| Declare an explicit variable contract | Type annotation |
| Preserve inference while checking compatibility | satisfies |
| Communicate externally established type knowledge | Type assertion |
| Preserve literal values and readonly characteristics | as const |
| Verify actual runtime data | Runtime validation |

---

## 14. Combining as const and satisfies

These mechanisms can be combined.

```typescript
type Page = "technology" | "developers";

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
} as const satisfies Record<Page, NavigationItem>;
```

The const assertion preserves literal types.

The satisfies operator validates the configuration
against the required contract.

```typescript
type TechnologyPath =
  typeof navigation.technology.href;
```

Result:

```typescript
type TechnologyPath = "/technology";
```

This pattern is particularly useful for:

- Navigation configuration
- Route definitions
- Query key factories
- Application constants
- Feature flags
- Status mappings
- Event definitions

### Engineering Principles Applied

- Single Source of Truth
- Compile-time immutability
- Exhaustive configuration
- Type inference
- Type-safe configuration

---

# Part C — Assertions and Runtime Validation

## 15. Assertion Functions

An assertion function is a function whose return type
communicates a runtime-established condition to TypeScript.

It uses the asserts keyword.

```typescript
function assertIsString(
  value: unknown
): asserts value is string {
  if (typeof value !== "string") {
    throw new Error("Expected a string");
  }
}
```

Usage:

```typescript
function processValue(value: unknown) {
  assertIsString(value);

  return value.toUpperCase();
}
```

After the assertion function completes successfully,
TypeScript treats value as a string.

### Important Distinction

```typescript
const name = value as string;
```

This is an ordinary type assertion.

It performs no runtime verification.

```typescript
assertIsString(value);
```

This invokes a function that performs runtime verification
and throws when its condition is not satisfied.

TypeScript trusts the assertion function's declared
assertion signature.

The developer must implement that signature correctly.

---

## 16. Generic Assertion Functions

A reusable assertion function can verify that a value
is neither null nor undefined.

```typescript
function assertDefined<T>(
  value: T
): asserts value is NonNullable<T> {
  if (value == null) {
    throw new Error("Expected a defined value");
  }
}
```

Usage:

```typescript
function processName(
  name: string | null | undefined
) {
  assertDefined(name);

  return name.toUpperCase();
}
```

This implementation combines concepts from our previous
TypeScript articles.

### Engineering Concepts Applied

- Generics
- Type narrowing
- NonNullable utility type
- Assertion functions
- Runtime error handling
- Reusable abstractions

### Assertion Functions vs Type Guards

```typescript
function isString(
  value: unknown
): value is string {
  return typeof value === "string";
}
```

A type guard returns a boolean result.

```typescript
if (isString(value)) {
  console.log(value.toUpperCase());
}
```

An assertion function establishes a condition or throws.

```typescript
assertIsString(value);

console.log(value.toUpperCase());
```

### When to Use Each

Use a type guard when the application should branch based
on whether a condition is satisfied.

Use an assertion function when an invalid value represents
a violated invariant and normal execution should stop.

---

## 17. Assertions with External API Responses

External API responses should not automatically be trusted.

### Unsafe Implementation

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

  return (await response.json()) as Developer;
}
```

This implementation assumes that the response contains
a valid Developer object.

It does not verify:

- Whether the HTTP request succeeded.
- Whether the expected properties exist.
- Whether the property values have the correct types.
- Whether the response contains an error object.

### Safer Implementation

```typescript
import { z } from "zod";

const DeveloperSchema = z.object({
  username: z.string(),
  followers: z.number(),
});

type Developer = z.infer<typeof DeveloperSchema>;

async function getDeveloper(
  username: string
): Promise<Developer> {
  const response = await fetch(
    `/api/developers/${encodeURIComponent(username)}`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch developer");
  }

  const data: unknown = await response.json();

  return DeveloperSchema.parse(data);
}
```

The response is initially treated as unknown.

Zod validates the runtime data.

The returned value receives its type from the schema.

### Engineering Principle

> External data should be validated at an appropriate trust
> boundary before being treated as trusted application data.

Validation should be placed deliberately at architectural
boundaries rather than unnecessarily duplicated throughout
the application.

---

## 18. Assertions and Discriminated Unions

Consider:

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
```

### Unsafe Implementation

```typescript
function processResult(
  result: ApiResult<string[]>
) {
  const success = result as {
    status: "success";
    data: string[];
  };

  return success.data.length;
}
```

The assertion assumes that the result represents
a successful operation.

If the result represents an error, accessing data.length
may produce a runtime exception.

### Safer Implementation

```typescript
function processResult(
  result: ApiResult<string[]>
) {
  if (result.status === "success") {
    return result.data.length;
  }

  return 0;
}
```

The discriminant establishes the correct variant.

TypeScript narrows the union through control-flow analysis.

### Engineering Guideline

Do not use assertions to bypass discriminated union
narrowing when the discriminant is already available.

---

# Part D — Practical Engineering Applications

## 19. Type Assertions in React

### 19.1 DOM Refs

```tsx
import { useRef } from "react";

function SearchInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  function focusInput() {
    inputRef.current?.focus();
  }

  return (
    <>
      <input ref={inputRef} />

      <button onClick={focusInput}>
        Focus input
      </button>
    </>
  );
}
```

The ref is initially null.

React assigns the DOM element after mounting.

React may also reset the ref to null when the element
is removed.

### Unsafe Alternative

```typescript
inputRef.current!.focus();
```

The non-null assertion assumes that the DOM element
is currently available.

Optional chaining is appropriate when the operation
can safely be skipped if the element does not exist.

Use an explicit guard or assertion function when the
element's absence represents an unexpected condition.

---

### 19.2 Event Handling

Avoid unnecessarily asserting event targets.

```tsx
function handleChange(
  event: React.ChangeEvent<HTMLInputElement>
) {
  const value = event.target.value;

  console.log(value);
}
```

The React event type already provides the required
information.

An unnecessary assertion would add no useful safety.

```tsx
const value = (
  event.target as HTMLInputElement
).value;
```

Prefer correctly typed event handlers over assertions
that compensate for missing type information.

### Engineering Concepts Reinforced

- React events
- Generics
- DOM typing
- Type inference
- Type narrowing

---

### 19.3 React State Initialization

Avoid asserting an incomplete object as a complete state.

```tsx
interface Developer {
  username: string;
  followers: number;
}

const [developer, setDeveloper] =
  useState<Developer>({} as Developer);
```

The initial object does not satisfy the Developer contract.

The assertion hides that problem.

### Safer Implementation

```tsx
const [developer, setDeveloper] =
  useState<Developer | null>(null);
```

Render according to the actual state.

```tsx
if (developer === null) {
  return <p>No developer selected.</p>;
}

return <p>{developer.username}</p>;
```

This accurately represents the application lifecycle.

A discriminated union may be more appropriate when
multiple asynchronous states must be represented.

---

## 20. Type Assertions in TanStack Query

Consider a query that loads developer information.

```tsx
const query = useQuery({
  queryKey: ["developer", username],
  queryFn: () => getDeveloper(username),
});
```

### Unsafe Implementation

```tsx
const developer = query.data as Developer;

return <p>{developer.username}</p>;
```

The data may not be available yet.

The assertion bypasses that possibility.

### Safer Implementation

```tsx
if (query.isPending) {
  return <p>Loading developer...</p>;
}

if (query.isError) {
  return <p>{query.error.message}</p>;
}

return <p>{query.data.username}</p>;
```

TanStack Query's result types support narrowing through
the query status.

This example assumes the query function returns a properly
typed Developer value and throws on failure.

### Engineering Concepts Applied

- Discriminated unions
- Type narrowing
- Asynchronous state management
- Query status modeling
- Runtime error handling

---

### 20.1 Query Key Factories

Const assertions are useful when defining query keys.

```typescript
const developerKeys = {
  all: ["developers"] as const,

  detail: (username: string) =>
    ["developers", username] as const,

  repositories: (
    username: string,
    page: number,
    limit: number
  ) =>
    [
      "developers",
      username,
      "repositories",
      page,
      limit,
    ] as const,
};
```

Usage:

```tsx
const query = useQuery({
  queryKey: developerKeys.repositories(
    username,
    page,
    limit
  ),

  queryFn: () =>
    getRepositories(username, page, limit),
});
```

Const assertions preserve the tuple structure of
the query keys.

The factory provides a consistent location for query
key construction.

### Important Distinction

The const assertion does not improve TanStack Query's
runtime caching behavior by itself.

The caching behavior depends on the actual query key
values and TanStack Query's key hashing.

The const assertion improves compile-time type precision.

---

## 21. Type Assertions in Next.js

### 21.1 Route Handler Request Data

```typescript
export async function POST(request: Request) {
  const body = (await request.json()) as {
    title: string;
    url: string;
  };

  // Process bookmark creation.
}
```

This assertion does not validate the incoming request body.

Clients can send unexpected or malformed data.

### Safer Implementation

```typescript
import { z } from "zod";

const CreateBookmarkSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
});

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { message: "Invalid JSON" },
      { status: 400 }
    );
  }

  const result = CreateBookmarkSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      {
        message: "Invalid bookmark data",
        issues: result.error.issues,
      },
      { status: 400 }
    );
  }

  const bookmark = result.data;

  return Response.json(bookmark, { status: 200 });
}
```

This example demonstrates request validation only.

Actual bookmark persistence and authorization would
need to be implemented separately.

### Engineering Concepts Applied

- Runtime validation
- Error handling
- Discriminated unions
- Type narrowing
- HTTP status codes
- Trust boundaries

---

### 21.2 Server and Client Component Boundaries

Type assertions do not change where code executes.

```typescript
const data = serverData as Developer;
```

This assertion does not:

- Convert a Server Component into a Client Component.
- Make server-only code safe to import on the client.
- Make a non-serializable value serializable.
- Remove sensitive properties from an object.

Server and Client Component boundaries must be enforced
through the application's architecture.

A Client Component should not directly import a Server
Component.

A Server Component can pass rendered Server Component
content into a Client Component through children or
other renderable props.

Type assertions cannot bypass these architectural rules.

---

## 22. Practical SignalBoard Use Case

Consider a developer repository configuration.

```typescript
type RepositorySort =
  | "name"
  | "stars"
  | "updated";

interface RepositorySortOption {
  label: string;
  direction: "asc" | "desc";
}

const repositorySortOptions = {
  name: {
    label: "Name",
    direction: "asc",
  },
  stars: {
    label: "Stars",
    direction: "desc",
  },
  updated: {
    label: "Recently Updated",
    direction: "desc",
  },
} as const satisfies Record<
  RepositorySort,
  RepositorySortOption
>;
```

This implementation provides:

- Exhaustive configuration checking.
- Preserved literal types.
- Compile-time readonly characteristics.
- A reusable source of configuration.
- Type-safe property access.

### Validating an External Sort Parameter

A URL search parameter is an external runtime value.

```typescript
const sort = searchParams.get("sort");
```

Avoid:

```typescript
const sortBy = sort as RepositorySort;
```

The URL may contain an unsupported value.

### Runtime Type Guard

```typescript
function isRepositorySort(
  value: unknown
): value is RepositorySort {
  return (
    typeof value === "string" &&
    Object.hasOwn(repositorySortOptions, value)
  );
}
```

Usage:

```typescript
const sortBy = isRepositorySort(sort)
  ? sort
  : "stars";

const configuration =
  repositorySortOptions[sortBy];
```

The type guard validates the runtime value against
the configuration's own properties.

TypeScript then narrows the value to RepositorySort.

### Engineering Concepts Reinforced

- Type narrowing
- Record utility type
- Const assertions
- satisfies operator
- Runtime validation
- Single Source of Truth
- Defensive programming

---

# Part E — Engineering Guidelines

## 23. Common Mistakes and Anti-Patterns

### 23.1 Silencing TypeScript Errors

```typescript
const developer = response as Developer;
```

An assertion should not be introduced merely because
TypeScript reports an error.

Investigate why the types are incompatible.

The error may reveal:

- An incorrect data model.
- Missing properties.
- Incorrect nullability.
- An unhandled asynchronous state.
- An invalid architectural assumption.

---

### 23.2 Asserting an Empty Object

```typescript
const developer = {} as Developer;
```

The object does not become a valid Developer object.

Missing properties remain missing at runtime.

Prefer an accurately modeled initialization state.

---

### 23.3 Excessive Non-Null Assertions

```typescript
const name = developer!.profile!.name!;
```

Repeated non-null assertions often indicate that
the application is not properly modeling or handling
missing data.

If missing data is acceptable:

```typescript
const name =
  developer?.profile?.name ?? "Unknown";
```

If missing data represents an invalid state, use
an explicit guard or assertion function.

---

### 23.4 Using Assertions Instead of Generics

```typescript
function getFirst(items: unknown[]) {
  return items[0];
}

const name = getFirst(["React"]) as string;
```

A generic implementation preserves the relationship
between the input and output types.

```typescript
function getFirst<T>(
  items: readonly T[]
): T | undefined {
  return items[0];
}

const name = getFirst(["React"]);
```

TypeScript infers:

```typescript
string | undefined
```

The implementation also accurately represents the
possibility of an empty array.

---

### 23.5 Confusing satisfies with Runtime Validation

```typescript
const config = {
  pageSize: 20,
} satisfies {
  pageSize: number;
};
```

The satisfies operator performs compile-time checking.

It does not validate external JSON or other runtime
values.

---

### 23.6 Assuming as const Freezes Data

```typescript
const config = {
  theme: "dark",
} as const;
```

The const assertion does not call Object.freeze().

It only affects TypeScript's interpretation of the
literal expression.

---

### 23.7 Asserting a Public API Response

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
  return account as PublicAccount;
}
```

The returned runtime object still contains passwordHash.

The assertion does not remove sensitive information.

### Correct Implementation

```typescript
type PublicAccount = Pick<
  Account,
  "id" | "username"
>;

function getPublicAccount(
  account: Account
): PublicAccount {
  return {
    id: account.id,
    username: account.username,
  };
}
```

This implementation explicitly constructs the intended
public representation.

---

## 24. Type Assertion Decision Guide

Before introducing a type assertion, ask:

1. Can TypeScript infer the correct type?
2. Can a type annotation express the intended contract?
3. Can generics preserve the relationship between types?
4. Can a type guard establish the correct runtime type?
5. Can a discriminated union represent the actual state?
6. Does the value originate from an untrusted source?
7. Is runtime validation required?
8. Would satisfies provide the intended compatibility check?
9. Is the assumption guaranteed by an external invariant?
10. Can the assertion be isolated and documented?

### Decision Flow

```text
TypeScript reports a type mismatch
               |
               v
Can the data model be corrected?
       |               |
      Yes              No
       |               |
Correct the type       v
              Can runtime narrowing help?
                   |              |
                  Yes             No
                   |              |
              Use a guard         v
                         Is the data untrusted?
                            |            |
                           Yes           No
                            |            |
                      Validate data      v
                               Is the assumption
                               independently established?
                                  |            |
                                 Yes           No
                                  |            |
                           Consider a       Investigate
                           documented       the assumption
                           assertion
```

Type assertions should represent deliberate engineering
decisions rather than convenient ways to suppress errors.

---

## 25. Debugging Type Assertions

### 25.1 Inspect the Inferred Type

```typescript
const response: unknown = getResponse();

const developer = response as Developer;
```

Use the IDE's hover functionality to inspect the types
before and after the assertion.

### 25.2 Inspect the Runtime Value

```typescript
console.log(response);
console.log(typeof response);
```

Use breakpoints to inspect the actual value.

Remember that TypeScript types do not exist as ordinary
runtime objects.

### 25.3 Remove the Assertion Temporarily

```typescript
const developer = response;
```

Investigate the original compiler error.

The error may reveal a missing validation step or
incorrect assumption.

### 25.4 Use Intermediate Types

```typescript
type OriginalType = typeof response;

type ExpectedType = Developer;
```

Inspect both types separately.

This can help identify missing properties, incompatible
property types and incorrect nullability.

### 25.5 Enable Strict Type Checking

Relevant TypeScript compiler options include:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

These options expose additional unsafe assumptions.

Introducing them into an existing application may require
a deliberate migration rather than an immediate change.

---

## 26. Testing Type Assertions

### 26.1 Testing Assertion Functions

```typescript
import { describe, expect, it } from "vitest";

function assertIsString(
  value: unknown
): asserts value is string {
  if (typeof value !== "string") {
    throw new Error("Expected a string");
  }
}

describe("assertIsString", () => {
  it("accepts a valid string", () => {
    expect(() =>
      assertIsString("SignalBoard")
    ).not.toThrow();
  });

  it("rejects a number", () => {
    expect(() =>
      assertIsString(100)
    ).toThrow("Expected a string");
  });

  it("rejects null", () => {
    expect(() =>
      assertIsString(null)
    ).toThrow("Expected a string");
  });
});
```

These tests verify runtime behavior.

### 26.2 Testing Compile-Time Narrowing

```typescript
import { expectTypeOf, test } from "vitest";

test("narrows unknown to string", () => {
  const value: unknown = "SignalBoard";

  assertIsString(value);

  expectTypeOf(value).toEqualTypeOf<string>();
});
```

This verifies the intended compile-time type relationship
when type checking is enabled.

### 26.3 Testing Configuration Contracts

```typescript
type Theme = "light" | "dark";

const config = {
  theme: "dark",
} as const satisfies {
  theme: Theme;
};
```

An invalid theme should produce a compile-time error.

```typescript
const invalidConfig = {
  // @ts-expect-error unsupported theme
  theme: "blue",
} satisfies {
  theme: Theme;
};
```

### Testing Consideration

Ordinary Vitest runtime execution does not necessarily
perform TypeScript type checking.

Run an appropriate type-checking command:

```bash
npx tsc --noEmit
```

Alternatively, configure Vitest's dedicated type-checking
support.

Runtime tests and compile-time type tests verify different
engineering requirements.

---

## 27. Performance Considerations

Type assertions do not introduce direct JavaScript
runtime overhead.

```typescript
const value = data as Developer;
```

The assertion is removed during compilation.

The same applies to:

- Non-null assertions.
- Const assertions.
- The satisfies operator.
- Definite assignment assertion markers.

Assertion functions are different.

```typescript
assertDefined(data);
```

The function call and its runtime checks remain in
the generated JavaScript.

### Important Distinction

Avoid replacing necessary runtime validation with type
assertions merely to reduce processing costs.

Runtime validation provides correctness guarantees
that compile-time assertions cannot provide.

Validation costs should be evaluated in relation to
the application's actual performance requirements.

---

## 28. Interview Questions and Answers

### Question 1

What is a type assertion?

**Answer:**

A type assertion allows a developer to explicitly tell
TypeScript to treat a value as a particular type.

It communicates an assumption to the compiler without
performing runtime validation or conversion.

---

### Question 2

What is the difference between a type assertion and a
type annotation?

**Answer:**

A type annotation declares the expected type of a variable
and checks the assigned value against that type.

A type assertion instructs TypeScript to treat an
expression as a specified type, potentially bypassing
some normal compatibility checks.

---

### Question 3

What is the difference between type assertions and
type narrowing?

**Answer:**

Type assertions rely on developer-supplied type
assumptions.

Type narrowing refines types through TypeScript's
control-flow analysis of conditions, assignments
and other recognized constructs.

---

### Question 4

Does a type assertion convert a string into a number?

**Answer:**

No.

Type assertions do not change runtime values.

Use JavaScript conversion mechanisms such as Number()
when actual value conversion is required.

---

### Question 5

What is a double assertion?

**Answer:**

A double assertion uses an intermediate type, commonly
unknown, to bypass TypeScript's normal assertion
compatibility restrictions.

```typescript
const result = value as unknown as TargetType;
```

It does not verify the target type at runtime.

---

### Question 6

What does the non-null assertion operator do?

**Answer:**

It removes null and undefined from the compiler's
view of an expression.

```typescript
const name = value!;
```

It does not check whether the runtime value is actually
null or undefined.

---

### Question 7

What is a const assertion?

**Answer:**

A const assertion preserves literal types and applies
readonly characteristics to literal objects and arrays.

```typescript
const statuses = [
  "loading",
  "success",
  "error",
] as const;
```

The resulting type is a readonly tuple containing
specific string literal types.

---

### Question 8

What is the difference between as const and Readonly?

**Answer:**

Readonly is a utility type that applies shallow
readonly modifiers to properties.

A const assertion preserves literal types and applies
readonly characteristics to literal expressions,
including nested literal structures.

Neither freezes runtime objects.

---

### Question 9

What is the satisfies operator?

**Answer:**

The satisfies operator checks whether an expression
is compatible with a specified type while retaining
its inferred type rather than simply replacing it
with the specified type.

---

### Question 10

What is the difference between as and satisfies?

**Answer:**

The as keyword asserts that an expression should be
treated as a specified type.

The satisfies operator checks that the expression
conforms to a specified type.

Prefer satisfies when validating a configuration
contract while preserving useful type inference.

---

### Question 11

What is an assertion function?

**Answer:**

An assertion function communicates a condition to
TypeScript using an assertion signature.

A correctly implemented assertion function checks
the condition at runtime and throws when it fails.

```typescript
function assertDefined<T>(
  value: T
): asserts value is NonNullable<T> {
  if (value == null) {
    throw new Error("Missing value");
  }
}
```

---

### Question 12

What is the difference between an assertion function
and a type guard?

**Answer:**

A type guard returns a boolean and allows the
application to branch based on the result.

An assertion function establishes a condition after
successful execution and typically throws when
the condition is not satisfied.

---

### Question 13

Should external API responses be asserted as
application domain types?

**Answer:**

Not without an appropriate basis for trusting the
data contract.

Untrusted API responses should be validated at the
appropriate trust boundary.

A type assertion alone cannot establish that the
runtime data is valid.

---

### Question 14

When is a type assertion appropriate?

**Answer:**

A type assertion may be appropriate when a developer
has independently established an invariant that
TypeScript cannot represent or infer.

It should be narrowly scoped, justified and
documented when the assumption is not obvious.

---

### Question 15

Can type assertions improve runtime performance?

**Answer:**

Type assertions do not introduce runtime operations.

However, replacing necessary runtime checks with
assertions sacrifices runtime safety rather than
providing an equivalent optimization.

---

## 29. Practical Exercises

### Exercise 1 — Type Assertion vs Type Conversion

Given:

```typescript
const value: unknown = "250";
```

Perform the following operations:

1. Assert the value as a number.
2. Inspect its runtime type.
3. Convert the original string into a number.
4. Inspect the converted value's runtime type.
5. Explain why the results differ.

Use the debugger to inspect both values.

---

### Exercise 2 — Safe DOM Access

Given:

```typescript
const element = document.getElementById("search");
```

Implement three approaches:

1. Using an ordinary type assertion.
2. Using a non-null assertion and a type assertion.
3. Using instanceof narrowing.

Investigate what happens when:

- The element exists and is an input.
- The element exists but is a div.
- The element does not exist.

Explain which approach provides the strongest
runtime guarantees.

---

### Exercise 3 — Derive Types from Constants

Given:

```typescript
const requestStatuses = [
  "idle",
  "loading",
  "success",
  "error",
];
```

Perform the following:

1. Apply a const assertion.
2. Derive a RequestStatus union.
3. Create an exhaustive Record mapping each status
   to a display label.
4. Validate the mapping using satisfies.
5. Attempt to add an unsupported status.
6. Remove a required mapping entry.

Investigate the resulting compiler errors.

---

### Exercise 4 — Safe API Response Validation

Given:

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
}
```

Create an asynchronous function that:

1. Fetches repository information.
2. Checks response.ok.
3. Treats the JSON response as unknown.
4. Validates the response using Zod.
5. Returns the validated Repository.

Test the implementation with valid and invalid
response objects.

Explain why this is safer than:

```typescript
const repository = data as Repository;
```

---

### Exercise 5 — Generic Assertion Function

Implement:

```typescript
assertDefined<T>(value: T)
```

The function should:

- Accept any generic value.
- Throw when the value is null or undefined.
- Narrow the value using NonNullable<T>.
- Allow normal execution for valid values.

Write Vitest tests for both successful and
unsuccessful assertions.

---

### Exercise 6 — React State Modeling

Given:

```tsx
interface Developer {
  username: string;
  followers: number;
}

const [developer, setDeveloper] =
  useState<Developer>({} as Developer);
```

Refactor the implementation without using a type
assertion.

Create two versions:

1. A nullable state model.
2. A discriminated union state model.

Explain which version is more appropriate when
representing multiple asynchronous states.

---

### Exercise 7 — SignalBoard Configuration

Create a navigation configuration containing:

- analytics
- bookmarks
- technology
- developers
- locations

Each entry should contain:

- label
- href
- description

Use:

- Record
- as const
- satisfies
- typeof
- Indexed access types

Derive a union of the available route paths.

Investigate how the derived union changes when
a route path is modified.

---

### Exercise 8 — Identify Unsafe Assertions

Review the following implementation:

```typescript
function getDeveloperName(data: unknown) {
  const developer = data as {
    profile: {
      name: string;
    };
  };

  return developer.profile!.name!;
}
```

Identify every unsafe assumption.

Refactor the implementation using:

1. Runtime type guards.
2. An assertion function.
3. Zod validation.

Compare the readability, maintainability and
runtime guarantees of each implementation.

---

## 30. Key Takeaways

- Type assertions communicate developer assumptions.
- Type assertions do not validate runtime values.
- Type assertions do not perform type conversions.
- The as syntax is preferred in React and Next.js.
- Double assertions bypass compatibility restrictions.
- Non-null assertions do not prevent runtime null errors.
- Definite assignment assertions do not initialize values.
- Const assertions preserve literal type information.
- Const assertions do not freeze runtime objects.
- The satisfies operator checks type compatibility.
- Assertion functions can establish runtime invariants.
- Type guards should be preferred when runtime branching
  is required.
- Generics can eliminate unnecessary assertions.
- Discriminated unions can accurately model application
  states without unsafe assertions.
- External data requires appropriate runtime validation.
- Type assertions should not bypass architectural
  boundaries.
- Compile-time safety and runtime safety are distinct
  engineering responsibilities.

---

## 31. Related Engineering Patterns

### JavaScript

- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Error Handling](../javascript/error-handling.md)

### TypeScript

- [Generics](generics.md)
- [Discriminated Unions](discriminated-unions.md)
- [Type Narrowing](type-narrowing.md)
- [Utility Types](utility-types.md)
- [Exhaustive Checking](exhaustive-checking.md)
- [Compile-Time vs Runtime](compile-time-vs-runtime.md)

### React

- [Controlled Components](../react/controlled-components.md)
- [Stale Closures](../react/stale-closures.md)
- [Custom Hooks](../react/custom-hooks.md)

---

## 32. Official Documentation

- [TypeScript Type Assertions](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions)
- [TypeScript Literal Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types)
- [TypeScript Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Assertion Functions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html#assertion-functions)
- [TypeScript Const Assertions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html#const-assertions)
- [TypeScript satisfies Operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator)
- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript Compiler Options](https://www.typescriptlang.org/tsconfig/)

---

## 33. Knowledge Checklist

- [ ] I understand what type assertions are.
- [ ] I understand why type assertions exist.
- [ ] I understand type assertions versus type conversions.
- [ ] I understand type annotations versus assertions.
- [ ] I understand type inference versus assertions.
- [ ] I understand type narrowing versus assertions.
- [ ] I understand the as keyword.
- [ ] I understand angle bracket assertion syntax.
- [ ] I understand assertion compatibility restrictions.
- [ ] I understand double assertions.
- [ ] I understand non-null assertions.
- [ ] I understand definite assignment assertions.
- [ ] I understand const assertions.
- [ ] I understand literal type widening.
- [ ] I understand readonly tuples.
- [ ] I can derive union types from constant arrays.
- [ ] I understand the satisfies operator.
- [ ] I can combine as const and satisfies.
- [ ] I understand assertion functions.
- [ ] I understand generic assertion functions.
- [ ] I understand assertion functions versus type guards.
- [ ] I understand assertions and runtime validation.
- [ ] I can identify unsafe assertions in React.
- [ ] I can identify unsafe assertions in Next.js.
- [ ] I can apply const assertions to query key factories.
- [ ] I can avoid unsafe assertions in TanStack Query.
- [ ] I can debug type assertion problems.
- [ ] I can test assertion functions.
- [ ] I understand when type assertions are appropriate.
- [ ] I can explain type assertions during a technical interview.
