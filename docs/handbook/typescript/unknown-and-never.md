
# TypeScript Unknown and Never

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Description |
|---|---|
| Category | TypeScript Fundamentals |
| Topic | Unknown and Never |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | Generics, Discriminated Unions, Type Narrowing, Utility Types, Type Assertions |
| Applicable Technologies | TypeScript, React, Next.js, TanStack Query, Zod |

---

# Part A — Understanding Unknown

## 1. What Is the unknown Type?

The unknown type represents a value whose actual type
has not yet been established.

Any value can be assigned to unknown.

However, TypeScript restricts how an unknown value can
be used until its type has been appropriately established.

```typescript
let value: unknown;

value = "SignalBoard";
value = 100;
value = true;
value = null;
value = undefined;
value = { username: "octocat" };
value = ["React", "TypeScript"];
```

All these assignments are valid.

However:

```typescript
function processValue(value: unknown) {
  return value.toUpperCase();
}
```

TypeScript reports an error because it cannot guarantee
that value is a string.

### Core Principle

> Unknown represents uncertainty that must be resolved
> before type-specific operations can safely be performed.

The unknown type encourages developers to establish
the actual type of a value instead of making unsafe
assumptions.

---

## 2. What Problem Does unknown Solve?

Applications frequently receive data from sources whose
contents cannot be guaranteed at compile time.

Examples include:

- External REST APIs
- JSON parsing
- Browser storage
- URL parameters
- User input
- Third-party libraries
- WebSocket messages
- Caught exceptions
- Incoming HTTP request bodies

Consider:

```typescript
const response = await fetch("/api/developers/octocat");

const data = await response.json();
```

The return type of response.json() is typically any.

This allows developers to perform operations without
first establishing the actual structure of the response.

```typescript
console.log(data.profile.username.toUpperCase());
```

TypeScript may accept this implementation even when
profile or username does not exist.

### Safer Implementation

```typescript
const response = await fetch("/api/developers/octocat");

const data: unknown = await response.json();
```

TypeScript now requires the developer to establish the
type of data before accessing its properties.

This does not validate the data automatically.

It creates a compile-time requirement to handle the
uncertainty.

---

## 3. unknown vs any

Both unknown and any can represent values of different
types.

However, they provide fundamentally different safety
guarantees.

### Using any

```typescript
function processValue(value: any) {
  return value.toUpperCase();
}

processValue(100);
```

TypeScript accepts the implementation.

At runtime, the operation produces a TypeError.

The any type disables many of TypeScript's normal
type-checking protections.

### Using unknown

```typescript
function processValue(value: unknown) {
  return value.toUpperCase();
}
```

TypeScript reports an error before the application runs.

### Correct Implementation

```typescript
function processValue(value: unknown) {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  return null;
}
```

The runtime condition establishes whether the operation
is appropriate.

TypeScript narrows value to string inside the condition.

### Comparison

| any | unknown |
|---|---|
| Accepts values of any type | Accepts values of any type |
| Disables many type checks | Preserves type checking |
| Allows unchecked property access | Requires appropriate narrowing |
| Allows unchecked function calls | Requires callable type information |
| Can propagate unsafe types | Contains type uncertainty |
| Useful for exceptional interoperability | Preferred for untrusted values |

### Engineering Guideline

Prefer unknown over any when the actual type of a value
is not known.

Use any only when deliberately accepting the loss of
type safety.

---

## 4. Assignability of unknown

Any value can be assigned to unknown.

```typescript
const first: unknown = "React";
const second: unknown = 100;
const third: unknown = { name: "SignalBoard" };
```

However, an unknown value cannot generally be assigned
to a more specific type.

```typescript
function processValue(value: unknown) {
  const name: string = value;
}
```

TypeScript reports an error.

### Establishing the Type

```typescript
function processValue(value: unknown) {
  if (typeof value === "string") {
    const name: string = value;

    return name;
  }

  return null;
}
```

The runtime check establishes the required type.

An unknown value can also be assigned to unknown or any.

```typescript
function processValue(value: unknown) {
  const first: unknown = value;
  const second: any = value;
}
```

Assigning unknown to any removes the protection that
unknown provides.

---

## 5. Narrowing unknown Values

Unknown becomes particularly useful when combined with
TypeScript's narrowing mechanisms.

### 5.1 typeof Narrowing

```typescript
function processValue(value: unknown) {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  if (typeof value === "number") {
    return value.toFixed(2);
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return "Unsupported value";
}
```

Each condition establishes a more specific type.

### 5.2 instanceof Narrowing

```typescript
function processValue(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return null;
}
```

The instanceof operator checks the runtime prototype
relationship.

TypeScript narrows value to Date.

### 5.3 Object Narrowing

```typescript
function processValue(value: unknown) {
  if (
    typeof value === "object" &&
    value !== null &&
    "username" in value
  ) {
    return value.username;
  }

  return null;
}
```

The implementation establishes that:

1. The value is an object.
2. The value is not null.
3. The username property exists.

However, the type of username remains unknown.

Additional validation is required.

```typescript
function processValue(value: unknown) {
  if (
    typeof value === "object" &&
    value !== null &&
    "username" in value &&
    typeof value.username === "string"
  ) {
    return value.username.toUpperCase();
  }

  return null;
}
```

### Important JavaScript Concept

```typescript
typeof null === "object";
```

This is why checking typeof value === "object" alone
is insufficient when working with unknown values.

### Engineering Concepts Applied

- Type narrowing
- Short-circuit evaluation
- Runtime validation
- Defensive programming
- JavaScript type coercion and type inspection

---

## 6. Custom Type Guards with unknown

A custom type guard can establish whether an unknown
value satisfies a particular application type.

```typescript
interface Developer {
  username: string;
  followers: number;
}
```

Implementation:

```typescript
function isDeveloper(
  value: unknown
): value is Developer {
  return (
    typeof value === "object" &&
    value !== null &&
    "username" in value &&
    typeof value.username === "string" &&
    "followers" in value &&
    typeof value.followers === "number" &&
    Number.isFinite(value.followers)
  );
}
```

Usage:

```typescript
function displayDeveloper(value: unknown) {
  if (!isDeveloper(value)) {
    return "Invalid developer";
  }

  return `${value.username}: ${value.followers}`;
}
```

TypeScript narrows value to Developer after the
successful type guard.

### Important Limitation

TypeScript trusts the declared type predicate.

The compiler does not independently prove that the
implementation correctly validates every property.

An incorrectly implemented type guard can introduce
unsafe assumptions.

For complex external data structures, a schema
validation library such as Zod may be preferable.

---

## 7. Assertion Functions with unknown

Assertion functions can establish the type of an unknown
value or terminate normal execution when validation fails.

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

After assertIsString completes successfully, TypeScript
treats value as string.

### Generic Assertion Function

```typescript
function assertDefined<T>(
  value: T
): asserts value is NonNullable<T> {
  if (value == null) {
    throw new Error("Expected a defined value");
  }
}
```

This reinforces the relationship between:

- Generics
- Utility types
- Assertion functions
- Runtime validation
- Type narrowing

However, NonNullable only removes null and undefined
from a type. It does not establish that an unknown
value is a particular application type.

---

## 8. unknown in Error Handling

JavaScript allows any value to be thrown.

```typescript
throw new Error("Request failed");
```

JavaScript also permits:

```typescript
throw "Request failed";
```

Or:

```typescript
throw {
  message: "Request failed",
  status: 500,
};
```

Therefore, assuming that every caught exception is
an Error object is unsafe.

### Unsafe Implementation

```typescript
try {
  await fetchData();
} catch (error) {
  console.log(error.message);
}
```

With useUnknownInCatchVariables enabled, TypeScript
reports an error because error is unknown.

This option is enabled by default under strict mode.

### Safer Implementation

```typescript
try {
  await fetchData();
} catch (error: unknown) {
  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error("An unexpected error occurred", error);
  }
}
```

### Reusable Error Normalization

```typescript
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "An unexpected error occurred";
}
```

Usage:

```typescript
try {
  await fetchData();
} catch (error: unknown) {
  console.error(getErrorMessage(error));
}
```

### Engineering Benefits

- Centralized error normalization
- Reduced duplication
- Consistent error handling
- Improved type safety
- Defensive programming

Avoid exposing raw internal error messages to API
consumers when they may contain sensitive information.

Internal logging and public error responses have
different responsibilities.

---

## 9. unknown in Generic Functions

Unknown and generics solve different problems.

Unknown represents uncertainty about a value's type.

Generics preserve relationships between types.

### Using unknown

```typescript
function identity(value: unknown): unknown {
  return value;
}

const result = identity("SignalBoard");
```

The resulting type is unknown.

The relationship between the input type and output type
has been lost.

### Using Generics

```typescript
function identity<T>(value: T): T {
  return value;
}

const result = identity("SignalBoard");
```

TypeScript preserves the input type in the result.

### Comparison

| unknown | Generics |
|---|---|
| Represents an uncertain type | Represents a parameterized type |
| Requires narrowing | Preserves type relationships |
| Useful for external data | Useful for reusable abstractions |
| May lose specific type information | Retains inferred type information |

### Generic Defaults

```typescript
interface ApiResponse<T = unknown> {
  data: T;
  status: number;
}
```

When no generic argument is supplied:

```typescript
type Response = ApiResponse;
```

The data property has type unknown.

When a generic argument is supplied:

```typescript
type DeveloperResponse = ApiResponse<Developer>;
```

The data property has type Developer.

A generic default of unknown avoids silently introducing
any into the application.

However, specifying Developer as a generic argument
does not validate external response data.

---

## 10. unknown in Union and Intersection Types

Unknown has special behavior when combined with other
types.

### 10.1 Union Types

```typescript
type Result = string | unknown;
```

The resulting type is unknown.

Because unknown already represents all possible values,
adding string does not expand the set of possible values.

Additional examples:

```typescript
type First = number | unknown;
// unknown

type Second = boolean | unknown;
// unknown

type Third = never | unknown;
// unknown
```

### 10.2 Intersection Types

```typescript
type Result = string & unknown;
```

The resulting type is string.

An intersection requires a value to satisfy both types.

Because every string is also assignable to unknown,
the intersection preserves string.

Additional examples:

```typescript
type First = number & unknown;
// number

type Second = boolean & unknown;
// boolean

type Third = never & unknown;
// never
```

### 10.3 keyof unknown

```typescript
type UnknownKeys = keyof unknown;
```

Result:

```typescript
never
```

TypeScript cannot guarantee that an unknown value
contains any particular property.

### Special Behavior of any

The any type has special behavior in TypeScript's
type system.

```typescript
type First = unknown | any;
// any

type Second = unknown & any;
// any
```

Do not treat any as an ordinary safe top type.

---

# Part B — Understanding Never

## 11. What Is the never Type?

The never type represents a type that has no possible
values.

It is used to model situations that cannot occur or
operations that cannot complete normally.

Examples include:

- Functions that always throw
- Functions that never terminate
- Impossible type intersections
- Unreachable branches
- Exhaustive checking
- Filtering union members
- Prohibiting specific properties

### Core Principle

> Never represents the absence of possible values,
> not the absence of a useful return value.

This distinction is important when comparing never
with void and undefined.

---

## 12. Functions That Return never

### 12.1 Functions That Always Throw

```typescript
function throwError(message: string): never {
  throw new Error(message);
}
```

The function never returns normally.

### 12.2 Functions That Never Terminate

```typescript
function runForever(): never {
  while (true) {
    // Continuous execution.
  }
}
```

This is a conceptual example.

An infinite synchronous loop would block the JavaScript
main thread and should not be used as an application
processing strategy.

### 12.3 Invalid never Return Type

```typescript
function invalidFunction(): never {
  return 100;
}
```

TypeScript reports an error because a function declared
to return never cannot return a value normally.

### Engineering Application

```typescript
function fail(message: string): never {
  throw new Error(message);
}
```

Usage:

```typescript
function getUsername(
  username: string | undefined
): string {
  if (username === undefined) {
    fail("Username is required");
  }

  return username;
}
```

Because fail never returns normally, TypeScript knows
that execution cannot continue through the failing
branch.

The remaining username type is string.

This is an example of control-flow analysis.

---

## 13. never vs void vs undefined

These types represent different concepts.

### 13.1 void

```typescript
function logMessage(message: string): void {
  console.log(message);
}
```

The function completes normally but does not provide
a useful return value.

### 13.2 undefined

```typescript
function getNothing(): undefined {
  return undefined;
}
```

The function completes normally and returns the
JavaScript value undefined.

### 13.3 never

```typescript
function throwError(): never {
  throw new Error("Operation failed");
}
```

The function does not complete normally.

### Comparison

| Type | Meaning | Can complete normally? |
|---|---|---|
| void | Return value is not intended to be used | Yes |
| undefined | Represents the undefined value | Yes |
| never | No possible returned value | No |

### Important void Behavior

TypeScript permits a value-returning function to be
assigned to a callback type returning void.

```typescript
const callback: () => void = () => 100;
```

The runtime function returns 100, but the callback
contract indicates that the return value should not
be used.

This behavior is useful in JavaScript callback APIs.

```typescript
const results: number[] = [];

[1, 2, 3].forEach(value => results.push(value));
```

Array.push returns a number.

Array.forEach ignores the callback's return value.

Therefore, void should not be interpreted as a
guarantee that the runtime function returns undefined.

---

## 14. never Return Type Inference

TypeScript can infer never in certain situations.

```typescript
const fail = (message: string) => {
  throw new Error(message);
};
```

The inferred function return type is never.

However, function declarations that always throw
may infer void for historical compatibility reasons.

```typescript
function fail(message: string) {
  throw new Error(message);
}
```

When the intended contract is that the function
cannot return normally, explicitly annotate never.

```typescript
function fail(message: string): never {
  throw new Error(message);
}
```

This communicates the intended behavior clearly
and supports control-flow analysis.

---

## 15. never in Union Types

Never disappears from union types.

```typescript
type Result = string | never;
```

Result:

```typescript
string
```

A union represents the possible values belonging
to either type.

Because never contains no possible values, it does
not add anything to the union.

Additional examples:

```typescript
type First = number | never;
// number

type Second = boolean | never;
// boolean

type Third = unknown | never;
// unknown
```

This behavior makes never particularly useful for
filtering union members.

---

## 16. never in Intersection Types

Never absorbs intersection types.

```typescript
type Result = string & never;
```

Result:

```typescript
never
```

An intersection requires a value to satisfy both
types.

No value can satisfy never.

### Impossible Primitive Intersections

```typescript
type Result = string & number;
```

Result:

```typescript
never
```

A value cannot simultaneously be a string and a
number.

### Object Intersection Conflicts

```typescript
type First = {
  id: string;
};

type Second = {
  id: number;
};

type Result = First & Second;
```

The id property has type never.

Depending on the nature of conflicting properties,
TypeScript may reduce an entire object intersection
to never.

For example:

```typescript
type Success = {
  status: "success";
};

type ErrorResult = {
  status: "error";
};

type Impossible = Success & ErrorResult;
```

The incompatible discriminant properties cause the
intersection to become never.

---

## 17. never in Conditional Types

Conditional types frequently use never to remove
unwanted members from a union.

Consider:

```typescript
type OnlyStrings<T> =
  T extends string ? T : never;
```

Usage:

```typescript
type Result = OnlyStrings<
  string | number | boolean
>;
```

Conceptual evaluation:

```text
string extends string
    -> string

number extends string
    -> never

boolean extends string
    -> never
```

Intermediate result:

```typescript
string | never | never
```

Final result:

```typescript
string
```

Never disappears from the resulting union.

### Engineering Concepts Applied

- Generics
- Conditional types
- Distributive conditional types
- Union transformations
- Type-level filtering

---

## 18. never in Utility Types

Several TypeScript utility types rely on never.

### 18.1 Exclude

A simplified implementation:

```typescript
type MyExclude<T, U> =
  T extends U ? never : T;
```

Usage:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";

type CompletedStatus = MyExclude<
  Status,
  "idle" | "loading"
>;
```

Result:

```typescript
"success" | "error"
```

Never removes the excluded union members.

### 18.2 Extract

A simplified implementation:

```typescript
type MyExtract<T, U> =
  T extends U ? T : never;
```

Usage:

```typescript
type PendingStatus = MyExtract<
  Status,
  "idle" | "loading"
>;
```

Result:

```typescript
"idle" | "loading"
```

### 18.3 Custom Property Filtering

```typescript
type StringKeys<T> = {
  [K in keyof T]-?:
    T[K] extends string ? K : never;
}[keyof T];
```

Given:

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
  url: string;
}
```

Usage:

```typescript
type RepositoryStringKeys =
  StringKeys<Repository>;
```

Result:

```typescript
"name" | "url"
```

### Implementation Breakdown

First, the mapped type evaluates each property.

Conceptually:

```typescript
{
  id: never;
  name: "name";
  stars: never;
  url: "url";
}
```

Next, indexed access produces a union of the
property values.

```typescript
never | "name" | never | "url"
```

Finally, never disappears from the union.

```typescript
"name" | "url"
```

This is an example of advanced type-level
programming using previously studied concepts.

---

## 19. Detecting never in Conditional Types

Consider:

```typescript
type IsNever<T> =
  T extends never ? true : false;
```

We might expect:

```typescript
type Result = IsNever<never>;
```

To produce true.

However, the actual result is never.

### Why?

The conditional type is distributive because T
appears directly on the left side of extends.

Never can be understood as an empty union.

There are no union members over which the
conditional type can distribute.

### Correct Implementation

```typescript
type IsNever<T> =
  [T] extends [never] ? true : false;
```

Usage:

```typescript
type First = IsNever<never>;
// true

type Second = IsNever<string>;
// false

type Third = IsNever<unknown>;
// false
```

Wrapping the generic type in a tuple prevents
distributive conditional behavior.

### Engineering Concept

Tuple wrapping is a useful technique when a
conditional type should evaluate a union as a
whole rather than evaluating its members
individually.

---

## 20. never in Control-Flow Analysis

TypeScript can narrow a variable to never when
all possible types have been eliminated.

```typescript
function processValue(value: string | number) {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  if (typeof value === "number") {
    return value.toFixed(2);
  }

  const unreachable: never = value;

  return unreachable;
}
```

The original union contains two possible types.

The first condition handles string.

The second condition handles number.

No possible type remains.

TypeScript therefore narrows value to never.

### Important Limitation

This guarantee depends on the original type
accurately representing the runtime value.

Unsafe assertions or unvalidated external data
can violate that assumption.

Compile-time impossibility does not independently
establish runtime impossibility.

---

## 21. never and Exhaustive Checking

Never is commonly used to ensure that every member
of a discriminated union has been handled.

```typescript
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```

Implementation:

```typescript
function getStatusMessage(
  state: RequestState<string>
): string {
  switch (state.status) {
    case "idle":
      return "Waiting";

    case "loading":
      return "Loading";

    case "success":
      return state.data;

    case "error":
      return state.message;

    default: {
      const exhaustiveCheck: never = state;

      return exhaustiveCheck;
    }
  }
}
```

Every possible variant has been handled.

The default branch receives a value of type never.

### Adding a New State

Suppose we introduce:

```typescript
| { status: "cancelled" }
```

The existing switch statement is no longer
exhaustive.

TypeScript reports an error at:

```typescript
const exhaustiveCheck: never = state;
```

The newly introduced state cannot be assigned
to never.

This protects the application from silently
ignoring newly introduced variants.

We will explore this concept in greater depth
in exhaustive-checking.md.

---

## 22. The assertNever Pattern

A reusable assertNever function can provide both
compile-time exhaustive checking and a runtime
failure for unexpected values.

```typescript
function assertNever(value: never): never {
  throw new Error(
    `Unexpected value: ${String(value)}`
  );
}
```

Usage:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";

function getStatusLabel(status: Status): string {
  switch (status) {
    case "idle":
      return "Waiting";

    case "loading":
      return "Loading";

    case "success":
      return "Completed";

    case "error":
      return "Failed";

    default:
      return assertNever(status);
  }
}
```

If a new status is introduced without updating
the switch statement, TypeScript reports an error.

### Understanding Both never Types

```typescript
function assertNever(value: never): never
```

The parameter type means that no ordinary value
should reach this function in correctly typed code.

The return type means that the function cannot
complete normally.

### Runtime Responsibility

If invalid data bypasses TypeScript's compile-time
protections, the function throws an error.

This is preferable to silently continuing with an
unexpected application state.

---

## 23. Using never to Prohibit Properties

Never can be used to represent properties that
must not be supplied.

Consider a component that supports either a URL
or a click handler.

```typescript
type LinkAction = {
  href: string;
  onClick?: never;
};

type ButtonAction = {
  href?: never;
  onClick: () => void;
};

type ActionProps = LinkAction | ButtonAction;
```

Valid usage:

```typescript
const link: ActionProps = {
  href: "/developers",
};
```

```typescript
const button: ActionProps = {
  onClick: () => console.log("Clicked"),
};
```

Invalid usage:

```typescript
const invalid: ActionProps = {
  href: "/developers",
  onClick: () => console.log("Clicked"),
};
```

TypeScript reports an error because the two
properties cannot be supplied together.

### Engineering Benefits

- Mutually exclusive component props
- Prevention of invalid configurations
- More expressive component contracts
- Compile-time protection against invalid states

### Optional Property Limitation

Without exactOptionalPropertyTypes enabled,
an optional never property may still accept
an explicitly supplied undefined value.

Enabling exactOptionalPropertyTypes makes
the distinction between an absent property
and a property containing undefined stricter.

---

# Part C — Unknown and Never Together

## 24. Top Types and Bottom Types

In type theory, a top type represents a type
that can contain values of every other type.

A bottom type represents a type containing
no possible values.

TypeScript's unknown is commonly described
as its safe top type.

Never is TypeScript's bottom type.

### Conceptual Type Hierarchy

```text
              unknown
          /      |      \
       string  number  boolean
          \      |      /
               never
```

The diagram is a simplified conceptual
representation of assignability.

TypeScript's actual type system includes
additional types, structural relationships
and special behavior involving any.

### unknown

Any value can be assigned to unknown.

However, unknown cannot generally be assigned
to a more specific type without narrowing.

### never

Never is assignable to every type because it
contains no possible values that could violate
the destination type's contract.

Ordinary values cannot be assigned to never.

### Comparison

| Property | unknown | never |
|---|---|---|
| Type theory concept | Safe top type | Bottom type |
| Possible values | All values | No values |
| Union with T | unknown | T |
| Intersection with T | T | never |
| Common purpose | Represent uncertainty | Represent impossibility |
| Typical application | External data | Exhaustive checking |

The union and intersection rules above describe
ordinary types. Any has additional special behavior.

---

## 25. Assignability Relationships

Consider:

```typescript
function fail(): never {
  throw new Error("Operation failed");
}
```

The following assignments are accepted:

```typescript
const name: string = fail();

const count: number = fail();

const value: unknown = fail();
```

These are separate illustrative examples.

At runtime, fail throws before any assignment
can complete.

Never is assignable to these types because
the function cannot produce an incompatible
returned value.

By contrast:

```typescript
const value: never = "SignalBoard";
```

TypeScript reports an error.

### Assignability Summary

| Source Type | Destination Type | Allowed? |
|---|---|---|
| string | unknown | Yes |
| number | unknown | Yes |
| unknown | string | No |
| unknown | number | No |
| never | string | Yes |
| never | unknown | Yes |
| string | never | No |
| unknown | never | No |
| any | never | No |

---

## 26. From Uncertainty to Certainty

Unknown and never represent different ends
of a type-safety process.

Consider an external API response.

```text
External API response
         |
         v
       unknown
         |
         v
Runtime validation
         |
         v
Trusted application type
         |
         v
Discriminated union handling
         |
         v
All possible variants handled
         |
         v
        never
```

Unknown represents the initial uncertainty.

Runtime validation establishes a trusted
application type.

Type narrowing handles the possible variants.

Never represents the absence of remaining
variants after exhaustive handling.

### Engineering Principle

> Validate uncertainty at application boundaries
> and eliminate impossible states through accurate
> type modeling and exhaustive handling.

---

# Part D — Practical SignalBoard Applications

## 27. Validating External API Responses

SignalBoard communicates with external services
that provide developer and repository information.

An external response should not automatically
be treated as a trusted application type.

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

The type assertion does not validate the response.

### Safer Implementation

```typescript
import { z } from "zod";

const DeveloperSchema = z.object({
  username: z.string(),
  followers: z.number().int().nonnegative(),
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

### Data Flow

```text
HTTP response
      |
      v
response.json()
      |
      v
unknown
      |
      v
Zod validation
      |
      v
Developer
```

### Engineering Benefits

- Explicit trust boundaries
- Runtime data validation
- Compile-time type safety
- Accurate application models
- Reduced unsafe assertions

Validation should be performed at appropriate
trust boundaries rather than unnecessarily
duplicated throughout the application.

---

## 28. unknown in Next.js Route Handlers

Incoming request bodies are external data.

```typescript
import { z } from "zod";

const CreateBookmarkSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
});
```

Implementation:

```typescript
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

  return Response.json(bookmark, {
    status: 200,
  });
}
```

This example demonstrates request validation.

Actual bookmark persistence and authorization
are separate responsibilities.

### Concepts Reinforced

- Unknown values
- Runtime validation
- Discriminated unions
- Type narrowing
- Error handling
- HTTP response modeling

The safeParse method returns a discriminated
union.

Checking result.success establishes whether
validated data or validation errors are
available.

---

## 29. unknown in Browser Storage

Browser storage contains serialized strings
that may have been modified or created by
an older application version.

### Unsafe Implementation

```typescript
const raw = localStorage.getItem("filters");

const filters = JSON.parse(raw!) as Filters;
```

This implementation assumes:

- The storage entry exists.
- The stored value contains valid JSON.
- The parsed value satisfies Filters.

### Safer Implementation

```typescript
import { z } from "zod";

const FiltersSchema = z.object({
  query: z.string(),
  page: z.number().int().positive(),
  sortBy: z.enum(["name", "stars"]),
});

type Filters = z.infer<typeof FiltersSchema>;

const defaultFilters: Filters = {
  query: "",
  page: 1,
  sortBy: "stars",
};

function loadFilters(): Filters {
  try {
    const raw = localStorage.getItem("filters");

    if (raw === null) {
      return { ...defaultFilters };
    }

    const data: unknown = JSON.parse(raw);

    const result = FiltersSchema.safeParse(data);

    return result.success
      ? result.data
      : { ...defaultFilters };
  } catch {
    return { ...defaultFilters };
  }
}
```

### Next.js Architectural Consideration

LocalStorage is a browser API.

This function must be invoked in an appropriate
browser execution context.

In a Next.js application, it should not be
executed directly during server rendering.

A Client Component can invoke it inside an
effect or browser event handler.

The use client directive alone does not guarantee
that every render executes exclusively in the browser.

### Concepts Reinforced

- Unknown values
- JSON parsing
- Runtime validation
- Error handling
- Default values
- Server and Client Component boundaries

---

## 30. never in React Component State

Discriminated unions can accurately represent
asynchronous application states.

```typescript
type DeveloperState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: Developer }
  | { status: "error"; message: string };
```

Implementation:

```tsx
function DeveloperContent({
  state,
}: {
  state: DeveloperState;
}) {
  switch (state.status) {
    case "idle":
      return <p>Search for a developer.</p>;

    case "loading":
      return <p>Loading developer...</p>;

    case "success":
      return (
        <article>
          <h2>{state.data.username}</h2>

          <p>
            {state.data.followers} followers
          </p>
        </article>
      );

    case "error":
      return <p>{state.message}</p>;

    default:
      return assertNever(state);
  }
}
```

The component explicitly handles every
possible application state.

If a new state is introduced, TypeScript
requires the implementation to be updated.

### Engineering Benefits

- Predictable rendering
- Explicit state modeling
- Reduced conditional complexity
- Prevention of unhandled states
- Improved maintainability

This is an example of applying TypeScript
fundamentals to React component design.

---

## 31. unknown and TanStack Query

TanStack Query can infer the returned data
type from a properly typed query function.

```typescript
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

Usage:

```tsx
const query = useQuery({
  queryKey: ["developer", username],
  queryFn: () => getDeveloper(username),
});
```

The query function establishes the Developer
return type through runtime validation.

TanStack Query then uses that return type
to infer the query data type.

### Data Flow

```text
External response
       |
       v
     unknown
       |
       v
Schema validation
       |
       v
    Developer
       |
       v
 TanStack Query
       |
       v
Type-safe component rendering
```

### Query Status Narrowing

```tsx
if (query.isPending) {
  return <p>Loading...</p>;
}

if (query.isError) {
  return <p>{query.error.message}</p>;
}

return <p>{query.data.username}</p>;
```

This example assumes TanStack Query v5's
default Error type and a query function
returning a defined Developer value.

### Important Architectural Consideration

TanStack Query already models asynchronous
query states.

Avoid unnecessarily duplicating its state
with a separate useState implementation.

Custom discriminated unions are useful
when modeling additional application-specific
states that TanStack Query does not represent.

---

## 32. unknown and Server/Client Boundaries

In a Next.js application, external data can
be fetched and validated on the server.

```text
External API
     |
     v
Server-only data fetching
     |
     v
Unknown response data
     |
     v
Runtime validation
     |
     v
Trusted domain model
     |
     v
Serializable component props
     |
     v
Client Component
```

The unknown type does not make data serializable.

The never type does not enforce server-only
execution.

TypeScript types do not replace Next.js
architectural boundaries.

### Server and Client Composition Rule

A Client Component should not directly import
a Server Component.

A Server Component can pass rendered Server
Component content into a Client Component
through children or other renderable props.

Shared type definitions can be imported using
type-only imports when appropriate.

Runtime server-only dependencies must remain
outside the client module graph.

---

# Part E — Engineering Guidelines

## 33. Common Mistakes and Anti-Patterns

### 33.1 Replacing unknown with any

```typescript
function processData(data: any) {
  return data.username.toUpperCase();
}
```

This suppresses the requirement to establish
the actual data type.

Prefer unknown and appropriate validation.

---

### 33.2 Immediately Asserting unknown

```typescript
function processData(data: unknown) {
  const developer = data as Developer;

  return developer.username;
}
```

This defeats much of the protection provided
by unknown.

The assertion does not establish whether
the runtime data is valid.

Prefer a type guard, assertion function or
schema validation.

---

### 33.3 Confusing never with void

```typescript
function logMessage(message: string): never {
  console.log(message);
}
```

This function completes normally.

Its intended return type is void rather
than never.

---

### 33.4 Using never as an Empty Value

```typescript
const value: never = undefined;
```

This is invalid.

Never does not represent an empty or missing
value.

Use undefined, null or an appropriate union
when representing missing data.

---

### 33.5 Unsafe Exhaustive Assertions

```typescript
function handleStatus(status: Status) {
  switch (status) {
    case "idle":
      return "Waiting";

    default:
      return assertNever(status as never);
  }
}
```

The assertion bypasses exhaustive checking.

TypeScript can no longer report that a
possible variant has been omitted.

Correct implementation:

```typescript
default:
  return assertNever(status);
```

The compiler should determine whether
status has been narrowed to never.

Do not force the result through an assertion.

---

### 33.6 Unexpected never Arrays

Consider:

```typescript
const config = {
  items: [],
};
```

Under common strict TypeScript configurations,
items may be inferred as never[] because
the empty array provides no element type
information.

```typescript
config.items.push("React");
```

TypeScript reports an error.

Provide the intended element type.

```typescript
interface Config {
  items: string[];
}

const config: Config = {
  items: [],
};
```

React state can exhibit similar behavior.

```tsx
const [items, setItems] = useState([]);
```

Prefer:

```tsx
const [items, setItems] =
  useState<string[]>([]);
```

### Important Nuance

Empty array inference depends on contextual
typing, compiler settings and the location
of the expression.

Not every empty array is inferred as never[].

---

### 33.7 Assuming unknown Performs Validation

```typescript
const data: unknown = JSON.parse(raw);
```

Unknown does not validate the parsed value.

It restricts how the value can be used
until appropriate type information is
established.

JSON.parse can also throw if raw does
not contain valid JSON.

Both parsing errors and data validation
must be considered.

---

### 33.8 Using unknown When Generics Are Better

```typescript
function getFirst(items: unknown[]): unknown {
  return items[0];
}
```

The implementation loses the relationship
between the array element type and return
type.

Prefer:

```typescript
function getFirst<T>(
  items: readonly T[]
): T | undefined {
  return items[0];
}
```

Generics preserve the type relationship.

The union with undefined accurately
represents an empty array.

---

## 34. Debugging unknown and never

### 34.1 Inspect the Inferred Type

Use the IDE's hover functionality to inspect
the type of a value.

```typescript
function processValue(value: unknown) {
  if (typeof value === "string") {
    const result = value.toUpperCase();

    return result;
  }

  return null;
}
```

Inspect value:

- Before the condition
- Inside the condition
- After the condition

Observe how TypeScript's control-flow
analysis changes the inferred type.

---

### 34.2 Inspect Runtime Values

```typescript
console.log(value);
console.log(typeof value);
```

Use breakpoints to inspect:

- Actual property values
- Missing properties
- Null values
- Unexpected response structures
- Incorrect assumptions

Remember that the debugger displays
runtime values, not TypeScript's
compile-time types.

Use IDE type information alongside
the runtime debugger.

---

### 34.3 Investigate Unexpected never

Consider:

```typescript
type Result = string & number;
```

If TypeScript produces never unexpectedly,
investigate whether incompatible type
requirements have been combined.

Other possible causes include:

- Conflicting discriminant properties
- Incorrect generic constraints
- Empty array inference
- Conditional type filtering
- Exhausted union members
- Indexed access over incompatible types

---

### 34.4 Inspect Intermediate Types

Instead of:

```typescript
type Result = Extract<
  Exclude<Status, "idle">,
  "success" | "error"
>;
```

Separate the transformations:

```typescript
type WithoutIdle = Exclude<
  Status,
  "idle"
>;

type Result = Extract<
  WithoutIdle,
  "success" | "error"
>;
```

Inspect each intermediate type using
the IDE.

This makes advanced type transformations
easier to understand and debug.

---

## 35. Testing unknown and never

### 35.1 Testing Runtime Type Guards

```typescript
import { describe, expect, it } from "vitest";

describe("isDeveloper", () => {
  it("accepts a valid developer", () => {
    expect(
      isDeveloper({
        username: "octocat",
        followers: 100,
      })
    ).toBe(true);
  });

  it("rejects a missing property", () => {
    expect(
      isDeveloper({
        username: "octocat",
      })
    ).toBe(false);
  });

  it("rejects an invalid property type", () => {
    expect(
      isDeveloper({
        username: "octocat",
        followers: "100",
      })
    ).toBe(false);
  });

  it("rejects null", () => {
    expect(isDeveloper(null)).toBe(false);
  });
});
```

These tests verify actual runtime
validation behavior.

---

### 35.2 Testing Error Normalization

```typescript
import { describe, expect, it } from "vitest";

describe("getErrorMessage", () => {
  it("handles Error instances", () => {
    expect(
      getErrorMessage(new Error("Request failed"))
    ).toBe("Request failed");
  });

  it("handles thrown strings", () => {
    expect(
      getErrorMessage("Request failed")
    ).toBe("Request failed");
  });

  it("handles unexpected values", () => {
    expect(
      getErrorMessage(null)
    ).toBe("An unexpected error occurred");
  });
});
```

---

### 35.3 Testing never at Runtime

```typescript
import { expect, it } from "vitest";

it("throws when fail is invoked", () => {
  expect(() => {
    fail("Operation failed");
  }).toThrow("Operation failed");
});
```

The test verifies that the function
throws as intended.

---

### 35.4 Compile-Time Type Testing

```typescript
import { expectTypeOf, test } from "vitest";

test("filters union members", () => {
  type Result = Exclude<
    "idle" | "success",
    "idle"
  >;

  expectTypeOf<Result>()
    .toEqualTypeOf<"success">();
});
```

Testing never detection:

```typescript
test("detects never correctly", () => {
  expectTypeOf<IsNever<never>>()
    .toEqualTypeOf<true>();

  expectTypeOf<IsNever<string>>()
    .toEqualTypeOf<false>();
});
```

### Testing Consideration

Ordinary Vitest runtime execution does
not necessarily perform TypeScript
type checking.

Use:

```bash
npx tsc --noEmit
```

Or configure Vitest's dedicated
type-checking support.

Runtime tests and compile-time type
tests verify different responsibilities.

---

## 36. Performance Considerations

Unknown and never do not introduce
direct JavaScript runtime overhead.

```typescript
const data: unknown = response;
```

The type annotation is removed during
TypeScript compilation.

Similarly:

```typescript
type Result = Exclude<
  Status,
  "idle"
>;
```

The type transformation does not
exist at runtime.

However, runtime validation remains
part of the generated JavaScript.

```typescript
const developer = DeveloperSchema.parse(data);
```

Schema validation performs actual
runtime work.

### Important Distinction

Type-level operations can affect:

- Type-checking performance
- Compilation time
- IDE responsiveness
- Developer productivity

Runtime validation can affect:

- Execution time
- Memory usage
- Request processing costs

Do not eliminate necessary validation
merely to reduce runtime processing.

Evaluate validation costs according
to actual application requirements.

---

## 37. Decision Guide

| Requirement | Recommended Type or Mechanism |
|---|---|
| Represent untrusted external data | unknown |
| Represent an uncertain caught exception | unknown |
| Preserve input/output type relationships | Generics |
| Establish an unknown value's actual type | Type guard |
| Validate complex external data | Zod or another schema validator |
| Represent a function that always throws | never |
| Represent a function without a useful return value | void |
| Represent missing data | null or undefined |
| Filter unwanted union members | never with conditional types |
| Ensure every union variant is handled | never and assertNever |
| Prohibit incompatible component properties | Optional never properties |
| Preserve compiler checks while accepting uncertain data | unknown instead of any |

---

## 38. Interview Questions and Answers

### Question 1

What is the unknown type?

**Answer:**

Unknown represents a value whose actual
type has not yet been established.

Any value can be assigned to unknown,
but type-specific operations require
appropriate narrowing or other type
information.

---

### Question 2

What is the difference between unknown
and any?

**Answer:**

Any disables many of TypeScript's
type-checking protections.

Unknown preserves type checking and
requires developers to establish the
appropriate type before performing
type-specific operations.

---

### Question 3

Why is unknown useful for API responses?

**Answer:**

External API responses cannot be
guaranteed to satisfy application
types at runtime.

Unknown represents this uncertainty
and encourages validation before
the data is used.

---

### Question 4

Does unknown perform runtime validation?

**Answer:**

No.

Unknown is a compile-time type.

Runtime validation must be implemented
using conditions, type guards,
assertion functions or schema validators.

---

### Question 5

What is the never type?

**Answer:**

Never represents a type with no
possible values.

It is used for impossible states,
functions that cannot return normally,
exhaustive checking and type-level
transformations.

---

### Question 6

What is the difference between never
and void?

**Answer:**

Void indicates that a function's return
value is not intended to be used.

Never indicates that the function
cannot return normally.

---

### Question 7

Why is never assignable to every type?

**Answer:**

Never contains no possible values.

Therefore, it cannot produce a value
that violates the destination type's
contract.

---

### Question 8

What happens when never is combined
with a union?

**Answer:**

Never disappears from the union.

```typescript
type Result = string | never;
```

The resulting type is string.

---

### Question 9

What happens when unknown is combined
with a union?

**Answer:**

For ordinary types, unknown absorbs
the other union members.

```typescript
type Result = string | unknown;
```

The resulting type is unknown.

Any has special behavior and can
override unknown.

---

### Question 10

What happens when string is intersected
with number?

**Answer:**

The resulting type is never because
no value can simultaneously satisfy
both primitive types.

---

### Question 11

What is a top type?

**Answer:**

A top type can represent values
belonging to every other type.

Unknown is commonly described as
TypeScript's safe top type.

---

### Question 12

What is a bottom type?

**Answer:**

A bottom type contains no possible
values.

Never is TypeScript's bottom type.

---

### Question 13

How is never used in exhaustive checking?

**Answer:**

After all members of a union have
been handled, TypeScript narrows the
remaining value to never.

An assignment to never or a call
to assertNever produces a compile-time
error if an unhandled variant remains.

---

### Question 14

Why should assertNever not receive
a value asserted as never?

**Answer:**

Asserting the value as never bypasses
the compiler's exhaustive checking.

The compiler must independently
establish that no possible variants
remain.

---

### Question 15

How does Exclude use never?

**Answer:**

Exclude uses a distributive conditional
type to replace unwanted union members
with never.

Never then disappears from the
resulting union.

```typescript
type MyExclude<T, U> =
  T extends U ? never : T;
```

---

### Question 16

Why does a conditional type checking
never sometimes return never instead
of true?

**Answer:**

A distributive conditional type
evaluates individual union members.

Never behaves as an empty union,
so there are no members to evaluate.

Tuple wrapping prevents distribution.

```typescript
type IsNever<T> =
  [T] extends [never] ? true : false;
```

---

### Question 17

Why are caught exceptions typed as
unknown?

**Answer:**

JavaScript permits any value to be
thrown, not only Error objects.

Unknown requires developers to
establish the exception's actual type
before accessing its properties.

---

### Question 18

When should generics be preferred
over unknown?

**Answer:**

Generics should be preferred when
a reusable abstraction needs to
preserve relationships between input
and output types.

Unknown is appropriate when the
actual type is uncertain.

---

### Question 19

How can never prevent invalid React
component props?

**Answer:**

Never can be used in mutually
exclusive union variants to prohibit
properties that should not be
supplied together.

---

### Question 20

Why might TypeScript infer never[]
for an empty array?

**Answer:**

An empty array may provide insufficient
information to infer an element type.

Depending on contextual typing and
compiler settings, TypeScript may
infer never[].

An explicit array element type
resolves the ambiguity.

---

## 39. Practical Exercises

### Exercise 1 — unknown vs any

Implement two functions:

```typescript
function processAny(value: any) {
  // Implementation
}

function processUnknown(value: unknown) {
  // Implementation
}
```

Both functions should attempt to
convert a string to uppercase.

Test them using:

- A string
- A number
- A boolean
- null
- An object

Compare the compile-time and runtime
behavior.

Explain why unknown provides stronger
type-safety guarantees.

---

### Exercise 2 — Runtime Object Validation

Given:

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
  url: string;
}
```

Implement:

```typescript
function isRepository(
  value: unknown
): value is Repository {
  // Implementation
}
```

Validate every required property.

Test the implementation with:

- A valid repository
- A missing property
- An incorrect property type
- null
- An array
- An empty object

Write Vitest tests for each case.

---

### Exercise 3 — Error Normalization

Implement:

```typescript
function normalizeError(
  error: unknown
): string {
  // Implementation
}
```

Handle:

- Error instances
- Strings
- Objects containing a string message
- Unexpected values

Do not use any or unsafe type assertions.

Use appropriate type narrowing.

---

### Exercise 4 — never vs void

Implement three functions:

```typescript
function logMessage(message: string): void {
  // Implementation
}

function fail(message: string): never {
  // Implementation
}

function getNothing(): undefined {
  // Implementation
}
```

Explain:

1. Which functions complete normally.
2. Which functions produce a runtime value.
3. Which function interrupts normal control flow.
4. Why never cannot be replaced with void.

---

### Exercise 5 — Conditional Type Filtering

Given:

```typescript
type Values =
  | string
  | number
  | boolean
  | null
  | undefined;
```

Implement:

```typescript
type OnlyStrings<T> = // Implementation

type OnlyNumbers<T> = // Implementation

type RemoveNullish<T> = // Implementation
```

Use conditional types and never.

Inspect each resulting type in the IDE.

Explain how never removes unwanted
union members.

---

### Exercise 6 — Detecting never

Implement:

```typescript
type IsNever<T> =
  T extends never ? true : false;
```

Investigate the following:

```typescript
type First = IsNever<never>;

type Second = IsNever<string>;

type Third = IsNever<unknown>;
```

Correct the implementation using
tuple wrapping.

Explain why the original implementation
does not behave as expected.

---

### Exercise 7 — Exhaustive Request State

Given:

```typescript
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```

Implement a function that returns
a message for every possible state.

Use:

- A switch statement
- Discriminated union narrowing
- An assertNever function

Then introduce:

```typescript
| { status: "cancelled" }
```

Observe the compiler error.

Correct the implementation without
using a type assertion.

---

### Exercise 8 — Mutually Exclusive React Props

Design a component that supports
one of two actions:

- Navigating to a URL
- Executing an onClick handler

The component must not accept both
actions simultaneously.

Use:

- Union types
- Optional properties
- never
- Type narrowing

Test valid and invalid component
configurations.

---

### Exercise 9 — Safe API Integration

Implement an asynchronous function
that retrieves repository information.

The function should:

1. Execute a fetch request.
2. Check response.ok.
3. Treat parsed JSON as unknown.
4. Validate the data using Zod.
5. Return the validated domain type.
6. Normalize unexpected errors where
   appropriate.

Integrate the function with TanStack
Query.

Do not assert the response as the
expected domain type.

---

### Exercise 10 — Unexpected never Inference

Investigate:

```tsx
const [repositories, setRepositories] =
  useState([]);
```

Attempt to add a Repository object
to the state.

Inspect the inferred state type.

Correct the implementation using
an explicit generic argument.

Explain how generics resolve the
missing type information.

---

## 40. Key Takeaways

- Unknown represents uncertainty.
- Never represents impossibility.
- Unknown is preferable to any when
  the actual type is not established.
- Unknown does not perform runtime
  validation.
- Type guards can narrow unknown values.
- Assertion functions can establish
  runtime invariants.
- Generics preserve type relationships
  that unknown may lose.
- Caught exceptions should be handled
  without assuming they are Error objects.
- Never represents functions that
  cannot complete normally.
- Never is different from void and
  undefined.
- Never disappears from union types.
- Never absorbs intersection types.
- Unknown is commonly described as
  a safe top type.
- Never is a bottom type.
- Conditional types use never to
  filter union members.
- Tuple wrapping can prevent
  distributive conditional behavior.
- Never enables exhaustive checking.
- Never can prohibit invalid component
  property combinations.
- Runtime validation and compile-time
  safety are separate responsibilities.
- Unknown and never contribute to
  predictable, maintainable and
  type-safe application architecture.

---

## 41. Related Engineering Patterns

### JavaScript

- [Error Handling](../javascript/error-handling.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Immutability](../javascript/immutability.md)
- [Array Transformations](../javascript/array-transformations.md)

### TypeScript

- [Generics](generics.md)
- [Discriminated Unions](discriminated-unions.md)
- [Type Narrowing](type-narrowing.md)
- [Utility Types](utility-types.md)
- [Type Assertions](type-assertions.md)
- [Exhaustive Checking](exhaustive-checking.md)
- [Compile-Time vs Runtime](compile-time-vs-runtime.md)

### React

- [Controlled Components](../react/controlled-components.md)
- [Effect Cleanup](../react/effect-cleanup.md)
- [Stale Closures](../react/stale-closures.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Component Composition](../react/component-composition.md)

---

## 42. Official Documentation

- [TypeScript Unknown Type](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type)
- [TypeScript Never Type](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#the-never-type)
- [TypeScript Exhaustiveness Checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)
- [TypeScript Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Conditional Types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)
- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript useUnknownInCatchVariables](https://www.typescriptlang.org/tsconfig/#useUnknownInCatchVariables)
- [TypeScript exactOptionalPropertyTypes](https://www.typescriptlang.org/tsconfig/#exactOptionalPropertyTypes)

---

## 43. Knowledge Checklist

- [ ] I understand the unknown type.
- [ ] I understand unknown versus any.
- [ ] I understand unknown assignability.
- [ ] I can narrow unknown values.
- [ ] I can implement custom type guards.
- [ ] I can implement assertion functions.
- [ ] I can handle unknown exceptions.
- [ ] I understand unknown versus generics.
- [ ] I understand unknown in union types.
- [ ] I understand unknown in intersection types.
- [ ] I understand keyof unknown.
- [ ] I understand the never type.
- [ ] I understand never versus void.
- [ ] I understand never versus undefined.
- [ ] I understand never return type inference.
- [ ] I understand never assignability.
- [ ] I understand never in union types.
- [ ] I understand never in intersection types.
- [ ] I understand never in conditional types.
- [ ] I understand never in utility types.
- [ ] I understand distributive conditional types.
- [ ] I can implement an IsNever utility type.
- [ ] I understand top and bottom types.
- [ ] I understand never in control-flow analysis.
- [ ] I can implement assertNever.
- [ ] I understand exhaustive checking.
- [ ] I can prohibit invalid component props using never.
- [ ] I can investigate unexpected never inference.
- [ ] I can validate external API responses.
- [ ] I can apply unknown and never to React.
- [ ] I can apply unknown and never to Next.js.
- [ ] I can apply unknown to TanStack Query integrations.
- [ ] I can write runtime validation tests.
- [ ] I can write compile-time type tests.
- [ ] I can explain unknown and never during technical interviews.
