
# TypeScript Exhaustive Checking

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Description |
|---|---|
| Category | TypeScript Fundamentals |
| Topic | Exhaustive Checking |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | Discriminated Unions, Type Narrowing, Utility Types, Type Assertions, Unknown and Never |
| Applicable Technologies | TypeScript, React, Next.js, TanStack Query, Zod |

---

# Part A — Understanding Exhaustive Checking

## 1. What Is Exhaustive Checking?

Exhaustive checking is a type-safety technique that
ensures every possible member of a finite type or
union has been accounted for in an implementation.

It is particularly useful when working with:

- Union types
- Discriminated unions
- Application states
- Reducer actions
- Configuration mappings
- API response variants
- Component variants
- Error categories
- Business rules

Consider:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";
```

An exhaustive implementation accounts for every
possible member of Status.

If a new member is introduced, TypeScript can
identify implementations that no longer handle
every possible case.

### Core Principle

> Exhaustive checking uses the type system to
> detect unhandled possibilities before the
> application executes.

---

## 2. What Problem Does Exhaustive Checking Solve?

Consider the following implementation:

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
      return "Unknown status";
  }
}
```

The function currently handles every known status.

However, suppose a new status is introduced:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error"
  | "cancelled";
```

The existing implementation still compiles.

Calling:

```typescript
getStatusLabel("cancelled");
```

Produces:

```text
Unknown status
```

The new application state has not been deliberately
handled.

The default branch silently hides the incomplete
implementation.

### Engineering Problem

As applications grow, developers cannot always
remember every implementation affected by a change
to a shared type.

Exhaustive checking allows the compiler to identify
many of these incomplete implementations.

---

## 3. When Should Exhaustive Checking Be Used?

Exhaustive checking is appropriate when a type
represents a finite set of known possibilities.

Examples include:

```typescript
type Theme = "light" | "dark";
```

```typescript
type SortDirection = "asc" | "desc";
```

```typescript
type RequestStatus =
  | "idle"
  | "loading"
  | "success"
  | "error";
```

```typescript
type ApiErrorCode =
  | "INVALID_REQUEST"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";
```

Each type represents a closed set of possibilities.

Exhaustive checking is less appropriate when the
application intentionally accepts an open-ended
set of values.

For example:

```typescript
type Username = string;
```

There is no practical finite list of every possible
username.

Such values require validation or general-purpose
handling rather than exhaustive enumeration.

### Closed vs Open Types

| Closed Type | Open Type |
|---|---|
| Finite set of known possibilities | Potentially unlimited possibilities |
| Suitable for exhaustive checking | Suitable for validation and general handling |
| Example: "asc" or "desc" | Example: string |
| Compiler can track remaining variants | Compiler cannot enumerate every possible value |

---

# Part B — Exhaustive Checking with Never

## 4. Reviewing the never Type

The never type represents a type with no possible
values.

```typescript
type Impossible = string & number;
```

The resulting type is never.

TypeScript also uses never when control-flow
analysis eliminates every possible member of
a union.

Consider:

```typescript
function processValue(value: string | number) {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  if (typeof value === "number") {
    return value.toFixed(2);
  }

  const remaining: never = value;

  return remaining;
}
```

The first condition handles string.

The second condition handles number.

No possible type remains.

TypeScript therefore narrows value to never.

### Important Principle

Never should be the result of successful
exhaustive narrowing.

It should not be forced through an unsafe
type assertion.

---

## 5. Exhaustive Switch Statements

Consider:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";
```

An exhaustive implementation can be written as:

```typescript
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

    default: {
      const exhaustiveCheck: never = status;

      return exhaustiveCheck;
    }
  }
}
```

### How It Works

TypeScript progressively eliminates union members
as each returning switch case is handled.

```text
Initial type:

idle | loading | success | error

After handling idle:

loading | success | error

After handling loading:

success | error

After handling success:

error

After handling error:

never
```

The default branch receives a value whose type
has been narrowed to never.

The assignment is therefore accepted.

---

## 6. Detecting Newly Introduced Union Members

Suppose Status is updated:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error"
  | "cancelled";
```

The original switch statement now produces a
compile-time error at:

```typescript
const exhaustiveCheck: never = status;
```

TypeScript determines that the remaining type
is "cancelled", not never.

Conceptually:

```text
Type '"cancelled"' is not assignable
to type 'never'.
```

The compiler has identified an unhandled
application state.

### Correct Implementation

```typescript
case "cancelled":
  return "Cancelled";
```

Once this case is added, the remaining type
becomes never again.

### Engineering Benefit

A change to a shared union type can automatically
identify affected exhaustive implementations
throughout the application.

This is particularly valuable during:

- Feature development
- Refactoring
- Business rule changes
- State model changes
- API contract evolution

---

## 7. The assertNever Engineering Pattern

A reusable assertNever function provides a
centralized exhaustive checking mechanism.

```typescript
function assertNever(value: never): never {
  throw new Error(
    `Unexpected value: ${String(value)}`
  );
}
```

Usage:

```typescript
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

The function provides two distinct guarantees.

### Compile-Time Responsibility

The parameter type is never.

```typescript
value: never
```

TypeScript requires the caller to establish
that no possible union members remain.

### Runtime Responsibility

The return type is never.

```typescript
): never
```

If an unexpected runtime value reaches the
function, it throws rather than silently
continuing execution.

### Engineering Concepts Applied

- Never
- Control-flow analysis
- Defensive programming
- Error handling
- Reusable abstractions
- Single Responsibility Principle

---

## 8. Exhaustive Assignment vs assertNever

Two common exhaustive checking approaches are:

### Approach 1 — Assignment to never

```typescript
default: {
  const exhaustiveCheck: never = status;

  return exhaustiveCheck;
}
```

### Approach 2 — assertNever

```typescript
default:
  return assertNever(status);
```

Both approaches can identify missing union
members at compile time.

However, the assignment itself does not
provide runtime validation.

If invalid external data bypasses TypeScript,
the first approach may return an unexpected
runtime value.

The assertNever implementation deliberately
throws an error.

### Comparison

| Approach | Compile-Time Check | Runtime Failure |
|---|---|---|
| Assignment to never | Yes | Not automatically |
| assertNever function | Yes | Yes, if implemented to throw |
| Ordinary default branch | No | Depends on implementation |

For unexpected application states, assertNever
is often a useful reusable engineering pattern.

---

## 9. Exhaustive Checking with satisfies never

The satisfies operator provides another way
to establish exhaustiveness.

```typescript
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
      status satisfies never;

      throw new Error("Unexpected status");
  }
}
```

The expression:

```typescript
status satisfies never;
```

Checks that status has been narrowed to never.

If an unhandled union member remains,
TypeScript reports an error.

The satisfies operator does not perform
runtime validation.

The explicit throw statement provides the
runtime failure behavior.

### Comparison

```typescript
status satisfies never;
```

Checks compatibility with never.

```typescript
status as never;
```

Asserts that the value should be treated as never.

These operations are fundamentally different.

---

## 10. Never Use as never to Force Exhaustiveness

Consider:

```typescript
function getStatusLabel(status: Status): string {
  switch (status) {
    case "idle":
      return "Waiting";

    default:
      return assertNever(status as never);
  }
}
```

TypeScript accepts the assertion.

However, the implementation does not handle
loading, success or error.

The assertion has bypassed the compiler's
exhaustive checking mechanism.

### Correct Implementation

```typescript
default:
  return assertNever(status);
```

TypeScript must independently determine that
status has been narrowed to never.

### Engineering Principle

> Exhaustiveness must be established by the
> compiler, not manufactured through a type
> assertion.

---

# Part C — Discriminated Unions

## 11. Exhaustive Discriminated Union Handling

Exhaustive checking becomes particularly powerful
when combined with discriminated unions.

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

Implementation:

```typescript
function processResult(
  result: ApiResult<string[]>
): string {
  switch (result.status) {
    case "success":
      return `${result.data.length} items`;

    case "error":
      return result.message;

    default:
      return assertNever(result);
  }
}
```

TypeScript uses the status property as the
discriminant.

Inside the success branch:

```typescript
result.data
```

Is available.

Inside the error branch:

```typescript
result.message
```

Is available.

Inside the default branch, result is narrowed
to never.

### Engineering Concepts Reinforced

- Discriminated unions
- Generics
- Type narrowing
- Control-flow analysis
- Never
- Exhaustive checking

---

## 12. Modeling Asynchronous Application States

Consider:

```typescript
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```

Each variant contains only the information
appropriate to its state.

Implementation:

```typescript
function getRequestMessage<T>(
  state: RequestState<T>
): string {
  switch (state.status) {
    case "idle":
      return "Waiting for request";

    case "loading":
      return "Request in progress";

    case "success":
      return "Request completed";

    case "error":
      return state.message;

    default:
      return assertNever(state);
  }
}
```

Suppose a new state is introduced:

```typescript
| { status: "cancelled"; reason: string }
```

Every exhaustive implementation using
RequestState must account for the new variant.

### Engineering Benefit

The type system helps coordinate changes across
multiple consumers of a shared application model.

---

## 13. Exhaustive Checking with if Statements

Exhaustive checking is not limited to switch
statements.

```typescript
type Direction = "asc" | "desc";

function getDirectionLabel(
  direction: Direction
): string {
  if (direction === "asc") {
    return "Ascending";
  }

  if (direction === "desc") {
    return "Descending";
  }

  return assertNever(direction);
}
```

Because each condition returns, TypeScript
eliminates the corresponding union member
from the remaining control flow.

The final direction type becomes never.

### When to Use Each Approach

Use if statements when:

- Conditions are simple.
- Early returns improve readability.
- Additional boolean conditions are required.

Use switch statements when:

- A single discriminant determines behavior.
- Several variants must be handled.
- Each variant has distinct responsibilities.

Both approaches can support exhaustive checking.

---

## 14. Exhaustive Checking and Early Returns

Early returns can simplify control-flow analysis.

```typescript
type Result =
  | { kind: "success"; value: number }
  | { kind: "error"; message: string };
```

Implementation:

```typescript
function getValue(result: Result): number {
  if (result.kind === "success") {
    return result.value;
  }

  if (result.kind === "error") {
    throw new Error(result.message);
  }

  return assertNever(result);
}
```

The success branch returns normally.

The error branch throws.

Neither branch continues to the final statement.

TypeScript determines that no possible variant
remains.

This reinforces the relationship between:

- Guard clauses
- Early returns
- Throwing functions
- Never
- Control-flow analysis

---

## 15. Exhaustiveness vs Mutually Exclusive States

Exhaustive checking and discriminated unions
solve related but different problems.

Discriminated unions help define valid states.

Exhaustive checking helps ensure that every
defined state is handled.

Consider an alternative state model:

```typescript
interface RequestState<T> {
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  data?: T;
  error?: string;
}
```

This model permits contradictory combinations.

```typescript
const state: RequestState<string> = {
  isLoading: true,
  isSuccess: true,
  isError: true,
};
```

A discriminated union can prevent many of these
invalid combinations.

```typescript
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```

Exhaustive checking then ensures every variant
has been accounted for.

### Engineering Principle

> Model valid states accurately first, then
> ensure that every valid state is handled.

---

# Part D — Exhaustive Mappings

## 16. Exhaustive Mappings with Record

Not every exhaustive implementation requires
conditional logic.

Consider:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";
```

A mapping can be defined using Record.

```typescript
const statusLabels: Record<Status, string> = {
  idle: "Waiting",
  loading: "Loading",
  success: "Completed",
  error: "Failed",
};
```

Usage:

```typescript
function getStatusLabel(status: Status): string {
  return statusLabels[status];
}
```

Record requires every Status key to be present.

If a new status is introduced:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error"
  | "cancelled";
```

TypeScript reports that the cancelled property
is missing from the mapping.

### Engineering Concepts Applied

- Record utility type
- Lookup tables
- Object property access
- Exhaustive configuration
- Declarative programming

---

## 17. Exhaustive Mappings with satisfies

The satisfies operator can validate a mapping
while preserving useful inferred types.

```typescript
const statusLabels = {
  idle: "Waiting",
  loading: "Loading",
  success: "Completed",
  error: "Failed",
} satisfies Record<Status, string>;
```

TypeScript checks that the required keys
and value types are present.

The expression retains its inferred type,
subject to contextual typing.

### Invalid Configuration

```typescript
const statusLabels = {
  idle: "Waiting",
  loading: "Loading",
  success: "Completed",
} satisfies Record<Status, string>;
```

TypeScript reports that error is missing.

### Unexpected Configuration Key

```typescript
const statusLabels = {
  idle: "Waiting",
  loading: "Loading",
  success: "Completed",
  error: "Failed",
  unknown: "Unknown",
} satisfies Record<Status, string>;
```

For this fresh object literal, TypeScript
reports that unknown is not an expected key.

### Important Limitation

TypeScript uses structural typing.

Excess property checking on fresh object
literals should not be confused with a general
guarantee that every compatible runtime object
contains exactly the declared properties.

Runtime validation is required when exact
external object shapes must be enforced.

---

## 18. Combining as const, satisfies and Record

Consider:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";
```

Define a configuration contract:

```typescript
interface StatusConfiguration {
  label: string;
  className: string;
}
```

Implementation:

```typescript
const statusConfiguration = {
  idle: {
    label: "Waiting",
    className: "text-slate-500",
  },

  loading: {
    label: "Loading",
    className: "text-blue-600",
  },

  success: {
    label: "Completed",
    className: "text-green-600",
  },

  error: {
    label: "Failed",
    className: "text-red-600",
  },
} as const satisfies Record<
  Status,
  StatusConfiguration
>;
```

This implementation provides:

- Exhaustive key checking
- Configuration shape validation
- Literal type preservation
- Compile-time readonly characteristics
- Centralized presentation configuration

### Important Distinction

The const assertion does not freeze the
configuration at runtime.

The satisfies operator does not validate
external runtime values.

Record does not create or populate an object.

Each mechanism has a distinct compile-time
responsibility.

---

## 19. Deriving Union Types from Configuration

Sometimes the configuration itself should be
the source of truth.

```typescript
const statusConfiguration = {
  idle: { label: "Waiting" },
  loading: { label: "Loading" },
  success: { label: "Completed" },
  error: { label: "Failed" },
} as const;

type Status = keyof typeof statusConfiguration;
```

The resulting Status type is:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";
```

Adding a new configuration key automatically
updates the derived union type.

### Two Design Strategies

Strategy 1:

```typescript
type Status = "idle" | "loading";

const configuration = {
  idle: "Waiting",
  loading: "Loading",
} satisfies Record<Status, string>;
```

The union defines the required contract.

The configuration must satisfy it.

Strategy 2:

```typescript
const configuration = {
  idle: "Waiting",
  loading: "Loading",
} as const;

type Status = keyof typeof configuration;
```

The configuration defines the available keys.

The union is derived from it.

### When to Use Each

Use an independently defined union when the
set of valid values comes from an established
domain or API contract.

Derive the union from configuration when the
configuration itself defines the valid values.

### Engineering Principle

Choose the correct source of truth rather
than maintaining duplicate definitions
without a clear reason.

---

## 20. Switch Statements vs Lookup Tables

Consider:

```typescript
type Direction = "asc" | "desc";
```

### Switch Statement

```typescript
function getDirectionLabel(
  direction: Direction
): string {
  switch (direction) {
    case "asc":
      return "Ascending";

    case "desc":
      return "Descending";

    default:
      return assertNever(direction);
  }
}
```

### Lookup Table

```typescript
const directionLabels = {
  asc: "Ascending",
  desc: "Descending",
} satisfies Record<Direction, string>;

function getDirectionLabel(
  direction: Direction
): string {
  return directionLabels[direction];
}
```

Both implementations can be exhaustive.

### Decision Guide

| Requirement | Recommended Approach |
|---|---|
| Simple value-to-value mapping | Record lookup table |
| Different logic for each variant | Switch statement |
| Variant-specific payload access | Discriminated union narrowing |
| Centralized presentation configuration | Record with satisfies |
| Complex conditional behavior | Switch or if statements |

Do not introduce complex branching when
a straightforward lookup table expresses
the requirement more clearly.

---

# Part E — Practical Engineering Applications

## 21. Exhaustive React Component Rendering

Consider a developer search feature.

```typescript
interface Developer {
  username: string;
  followers: number;
}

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

Each application state has a corresponding
rendering implementation.

Adding a new state requires updating the
component.

### Engineering Benefits

- Predictable conditional rendering
- Explicit handling of application states
- Reduced unsafe property access
- Improved maintainability
- Compile-time detection of missing branches

---

## 22. Exhaustive React Reducer Actions

React reducers are particularly suitable for
exhaustive checking.

Consider:

```typescript
interface SearchState {
  query: string;
  page: number;
}
```

Define the available actions:

```typescript
type SearchAction =
  | {
      type: "SET_QUERY";
      payload: string;
    }
  | {
      type: "SET_PAGE";
      payload: number;
    }
  | {
      type: "RESET";
    };
```

Initial state:

```typescript
const initialState: SearchState = {
  query: "",
  page: 1,
};
```

Reducer implementation:

```typescript
function searchReducer(
  state: SearchState,
  action: SearchAction
): SearchState {
  switch (action.type) {
    case "SET_QUERY":
      return {
        ...state,
        query: action.payload,
        page: 1,
      };

    case "SET_PAGE":
      return {
        ...state,
        page: action.payload,
      };

    case "RESET":
      return { ...initialState };

    default:
      return assertNever(action);
  }
}
```

### Concepts Reinforced

- Pure functions
- Immutability
- Discriminated unions
- Reducer actions
- Type narrowing
- Exhaustive checking
- Predictable state transitions

The reducer does not mutate its existing state.

It returns a new state object based on the
received action.

---

## 23. Integrating the Reducer with React

```tsx
"use client";

import { useReducer } from "react";

function DeveloperSearch() {
  const [state, dispatch] = useReducer(
    searchReducer,
    initialState
  );

  return (
    <section>
      <input
        value={state.query}
        onChange={event =>
          dispatch({
            type: "SET_QUERY",
            payload: event.target.value,
          })
        }
      />

      <button
        onClick={() =>
          dispatch({
            type: "SET_PAGE",
            payload: state.page + 1,
          })
        }
      >
        Next page
      </button>

      <button
        onClick={() =>
          dispatch({ type: "RESET" })
        }
      >
        Reset
      </button>

      <p>Current page: {state.page}</p>
    </section>
  );
}
```

TypeScript verifies the action type and its
corresponding payload.

For example:

```typescript
dispatch({
  type: "SET_PAGE",
  payload: "2",
});
```

Produces a compile-time error because SET_PAGE
requires a number.

### Adding a New Action

```typescript
| {
    type: "SET_SORT";
    payload: "name" | "stars";
  }
```

The reducer now reports an exhaustive
checking error until the new action is handled.

The state model may also need to be extended
to represent the new sorting configuration.

### React Engineering Principle

Reducer actions should describe valid state
transitions through explicit contracts.

Exhaustive checking helps ensure that every
declared action receives an implementation.

---

## 24. Exhaustive Component Variants with Tailwind CSS

Consider a reusable badge component.

```typescript
type BadgeVariant =
  | "neutral"
  | "success"
  | "warning"
  | "error";
```

Define an exhaustive Tailwind class mapping.

```typescript
const badgeClasses = {
  neutral: "bg-slate-100 text-slate-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-amber-100 text-amber-700",
  error: "bg-red-100 text-red-700",
} satisfies Record<BadgeVariant, string>;
```

Component implementation:

```tsx
interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
}

function Badge({
  variant,
  children,
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex rounded-full px-3 py-1",
        "text-xs font-medium",
        badgeClasses[variant],
      ].join(" ")}
    >
      {children}
    </span>
  );
}
```

### Tailwind Explanation

- inline-flex creates an inline flex container.
- rounded-full creates a pill-shaped border radius.
- px-3 applies horizontal padding.
- py-1 applies vertical padding.
- text-xs applies a small font size.
- font-medium applies medium font weight.

The variant mapping supplies the background
and foreground colors.

### Tailwind Engineering Consideration

The complete utility class names appear
statically in the source code.

This allows Tailwind's source detection to
identify the required utilities.

Avoid constructing utility names from arbitrary
string fragments:

```typescript
const className = `bg-${color}-100`;
```

Tailwind cannot reliably detect every possible
dynamically constructed utility class.

### Exhaustive Variant Protection

If BadgeVariant gains a new member:

```typescript
| "info"
```

TypeScript requires the badgeClasses mapping
to be updated.

---

## 25. Exhaustive Checking in TanStack Query

TanStack Query v5 models query status using
a finite set of values:

```typescript
type QueryStatus =
  | "pending"
  | "error"
  | "success";
```

A component can handle the query result
through its status discriminant.

```tsx
function DeveloperDetails({
  username,
}: {
  username: string;
}) {
  const query = useQuery({
    queryKey: ["developer", username],
    queryFn: () => getDeveloper(username),
  });

  switch (query.status) {
    case "pending":
      return <p>Waiting for developer data...</p>;

    case "error":
      return <p>{query.error.message}</p>;

    case "success":
      return (
        <article>
          <h2>{query.data.username}</h2>

          <p>
            {query.data.followers} followers
          </p>
        </article>
      );

    default:
      return assertNever(query);
  }
}
```

This example assumes getDeveloper returns
a properly typed Developer value and the
default TanStack Query Error type is used.

TypeScript narrows the query result according
to query.status.

### Important Distinction

Query status and fetch status represent
different responsibilities.

Query status describes the data result state:

- pending
- error
- success

Fetch status describes query function activity:

- fetching
- paused
- idle

A successful query may still be fetching
because a background refetch is occurring.

A pending query may not currently be fetching,
for example when the query is disabled.

### Background Refetch Errors

A query may also retain previously fetched
data when a background refetch fails.

The example above intentionally renders an
error whenever query.status is error.

A production component may instead preserve
the existing data and display a non-blocking
refetch error message.

Exhaustiveness does not automatically
determine the correct user experience.

### Engineering Guideline

Avoid duplicating TanStack Query's existing
asynchronous state with unnecessary React
state variables.

Introduce custom discriminated unions only
when additional application-specific states
must be modeled.

---

## 26. Exhaustive Fetch Status Mappings

TanStack Query's fetch status can be represented
using an exhaustive lookup table.

```typescript
import type {
  FetchStatus,
} from "@tanstack/react-query";

const fetchStatusLabels = {
  fetching: "Updating",
  paused: "Waiting for connection",
  idle: "Not fetching",
} satisfies Record<FetchStatus, string>;
```

Usage:

```tsx
<p>
  {fetchStatusLabels[query.fetchStatus]}
</p>
```

The mapping must account for every member
of FetchStatus.

### Engineering Benefit

This approach uses the library's exported
type as the source of truth rather than
manually duplicating its type definition.

If the library introduces a new fetch status
in a future version, TypeScript can identify
the incomplete mapping.

---

## 27. Exhaustive API Error Handling in Next.js

Consider an application-specific error contract.

```typescript
type ApiErrorCode =
  | "INVALID_REQUEST"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";
```

Define the corresponding HTTP status codes.

```typescript
const httpStatusByErrorCode = {
  INVALID_REQUEST: 400,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
} as const satisfies Record<
  ApiErrorCode,
  number
>;
```

Implementation:

```typescript
function createApiErrorResponse(
  code: ApiErrorCode,
  message: string
): Response {
  return Response.json(
    {
      error: {
        code,
        message,
      },
    },
    {
      status: httpStatusByErrorCode[code],
    }
  );
}
```

Usage:

```typescript
return createApiErrorResponse(
  "NOT_FOUND",
  "Developer not found"
);
```

### Adding a New Error Code

```typescript
| "UNAUTHORIZED"
```

The mapping becomes incomplete.

TypeScript requires a corresponding entry:

```typescript
UNAUTHORIZED: 401,
```

### Engineering Concepts Reinforced

- Centralized error handling
- Exhaustive mappings
- Record
- Const assertions
- satisfies
- HTTP response modeling
- Separation of concerns

### Important Security Consideration

Messages returned to clients should not expose
sensitive internal implementation details.

Internal error logging and public API error
responses have different responsibilities.

---

## 28. Exhaustive Configuration in SignalBoard

Consider SignalBoard's repository sorting
configuration.

```typescript
type RepositorySort =
  | "name"
  | "stars"
  | "updated";
```

Define the configuration contract.

```typescript
interface RepositorySortOption {
  label: string;
  direction: "asc" | "desc";
}
```

Implementation:

```typescript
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

Suppose a new sorting option is introduced:

```typescript
| "forks"
```

TypeScript identifies the missing configuration.

The corresponding entry must be added:

```typescript
forks: {
  label: "Forks",
  direction: "desc",
},
```

This example demonstrates how exhaustive
configuration can support feature evolution.

### Important Architectural Consideration

Adding a configuration entry does not
automatically implement sorting behavior.

The API, repository service and UI must
still support the new option.

For example, an external API may not support
every sorting option exposed by the UI.

Exhaustive checking guarantees coverage of
the declared type contract, not correctness
of every external business operation.

---

## 29. Exhaustive Navigation Configuration

A navigation configuration can use the same
engineering pattern.

```typescript
type Page =
  | "analytics"
  | "bookmarks"
  | "discover"
  | "locations"
  | "technology"
  | "developers";
```

Define the navigation contract.

```typescript
interface NavigationItem {
  label: string;
  href: string;
}
```

Implementation:

```typescript
const navigation = {
  analytics: {
    label: "Analytics",
    href: "/analytics",
  },

  bookmarks: {
    label: "Bookmarks",
    href: "/bookmarks",
  },

  discover: {
    label: "Discover",
    href: "/discover",
  },

  locations: {
    label: "Locations",
    href: "/locations",
  },

  technology: {
    label: "Technology",
    href: "/technology",
  },

  developers: {
    label: "Developers",
    href: "/developers",
  },
} as const satisfies Record<
  Page,
  NavigationItem
>;
```

Every Page must have a corresponding
navigation entry.

### Rendering the Navigation

```tsx
import Link from "next/link";

function SidebarNavigation() {
  return (
    <nav>
      {Object.entries(navigation).map(
        ([key, item]) => (
          <Link
            key={key}
            href={item.href}
          >
            {item.label}
          </Link>
        )
      )}
    </nav>
  );
}
```

### JavaScript and React Concepts Reinforced

- Object.entries
- Array.map
- Declarative rendering
- Stable React keys
- Configuration-driven components
- Single Source of Truth

### Important Limitation

This configuration ensures that every Page
has a navigation entry.

It does not independently verify that every
href corresponds to an existing Next.js route.

Route correctness is a separate architectural
and testing responsibility.

---

## 30. Exhaustive Checking and Server/Client Boundaries

Exhaustive checking can be applied to both
server-side and client-side TypeScript code.

For example:

```text
External API
     |
     v
Server-only data fetching
     |
     v
Runtime validation
     |
     v
Trusted discriminated union
     |
     v
Exhaustive domain handling
     |
     v
Serializable component props
     |
     v
Exhaustive UI rendering
```

A shared discriminated union can describe
the contract between server-side processing
and client-side presentation.

However, exhaustive checking does not
enforce Next.js execution boundaries.

### Server and Client Composition Rule

A Client Component should not directly import
a Server Component.

A Server Component can pass rendered Server
Component content into a Client Component
through children or other renderable props.

Shared types and environment-independent
utilities can be placed in appropriate
shared modules.

Server-only dependencies must remain outside
the client module graph.

### Engineering Principle

Type safety and architectural correctness
are complementary responsibilities.

Neither replaces the other.

---

# Part F — Runtime Safety and Advanced Considerations

## 31. Exhaustive Checking Is Not Runtime Validation

Consider:

```typescript
type Status = "success" | "error";
```

An exhaustive function:

```typescript
function getStatusLabel(status: Status): string {
  switch (status) {
    case "success":
      return "Completed";

    case "error":
      return "Failed";

    default:
      return assertNever(status);
  }
}
```

Suppose an external API returns:

```json
{
  "status": "cancelled"
}
```

An unsafe assertion:

```typescript
const status = data.status as Status;
```

Does not convert or validate the actual value.

The runtime value remains "cancelled".

Calling getStatusLabel with that value reaches
assertNever and throws.

### Correct Approach

Validate the external value before treating
it as a trusted application type.

```typescript
import { z } from "zod";

const StatusSchema = z.enum([
  "success",
  "error",
]);

type Status = z.infer<typeof StatusSchema>;
```

Usage:

```typescript
function parseStatus(value: unknown): Status {
  return StatusSchema.parse(value);
}
```

The schema verifies the runtime value.

Exhaustive checking then ensures that every
validated Status variant is handled.

### Engineering Principle

Runtime validation establishes whether an
external value belongs to the expected type.

Exhaustive checking establishes whether
every declared type member is handled.

These are different responsibilities.

---

## 32. Handling Forward-Compatible External APIs

External APIs may introduce new values before
the consuming application has been updated.

For example, an API may introduce a new
status that was not previously documented.

A strict schema can reject the response.

Sometimes this is the correct behavior.

In other situations, the application should
deliberately support unknown future values.

Consider:

```typescript
type KnownStatus =
  | "success"
  | "error";

type ParsedStatus =
  | {
      kind: "known";
      value: KnownStatus;
    }
  | {
      kind: "unknown";
      value: string;
    };
```

Implementation:

```typescript
function parseStatus(
  value: unknown
): ParsedStatus {
  if (typeof value !== "string") {
    throw new Error("Expected a string");
  }

  if (
    value === "success" ||
    value === "error"
  ) {
    return {
      kind: "known",
      value,
    };
  }

  return {
    kind: "unknown",
    value,
  };
}
```

The application can now explicitly handle
unknown future values.

```typescript
function getDisplayStatus(
  status: ParsedStatus
): string {
  switch (status.kind) {
    case "known":
      return getStatusLabel(status.value);

    case "unknown":
      return "Unsupported status";

    default:
      return assertNever(status);
  }
}
```

### Engineering Benefit

The application retains exhaustive checking
over its internal model while deliberately
supporting external API evolution.

This is preferable to accidentally hiding
missing internal variants with a broad
default branch.

---

## 33. Exhaustive Checking with Compiler Options

Several TypeScript compiler options complement
exhaustive checking.

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### strict

Enables a collection of stricter type-checking
behaviors.

### noImplicitReturns

Helps identify functions in which some
execution paths do not return a value.

### noFallthroughCasesInSwitch

Helps identify unintended fallthrough between
non-empty switch cases.

### Important Distinction

These compiler options do not provide a
complete substitute for exhaustive checking.

For example:

```typescript
function getLabel(status: Status): string {
  switch (status) {
    case "success":
      return "Completed";

    default:
      return "Unknown";
  }
}
```

Every execution path returns a string.

However, not every Status member is explicitly
handled.

An assertNever check or exhaustive mapping
provides a stronger coverage requirement.

Introduce stricter compiler options deliberately
when working with an existing codebase.

---

## 34. Exhaustive Checking with ESLint

The TypeScript ESLint ecosystem provides
a rule named:

```text
@typescript-eslint/switch-exhaustiveness-check
```

This rule can identify non-exhaustive switch
statements involving union or enum types.

An example rule configuration:

```javascript
{
  rules: {
    "@typescript-eslint/switch-exhaustiveness-check":
      "error"
  }
}
```

The rule requires type-aware linting.

Its behavior also depends on configuration,
including how default branches are treated.

### Engineering Consideration

Type-aware linting can introduce additional
linting costs because TypeScript type
information must be analyzed.

Evaluate these costs according to the size
and requirements of the application.

### Complementary Responsibilities

- TypeScript verifies type compatibility.
- ESLint enforces selected engineering rules.
- Runtime validation verifies external data.
- Tests verify expected behavior.

These tools work together rather than
replacing one another.

---

## 35. Exhaustive Checking with Enums

Exhaustive checking can also be applied
to enum members.

```typescript
enum Direction {
  Ascending = "asc",
  Descending = "desc",
}
```

Implementation:

```typescript
function getDirectionLabel(
  direction: Direction
): string {
  switch (direction) {
    case Direction.Ascending:
      return "Ascending";

    case Direction.Descending:
      return "Descending";

    default:
      return assertNever(direction);
  }
}
```

Adding a new enum member requires the
implementation to be updated.

### Enum vs Literal Union

A regular TypeScript enum can produce a
runtime JavaScript representation.

A literal union type is erased during
compilation.

```typescript
type Direction = "asc" | "desc";
```

Both can support exhaustive checking.

Choose the representation according to
the application's runtime and compile-time
requirements.

---

## 36. Common Mistakes and Anti-Patterns

### 36.1 Broad Default Branches

```typescript
default:
  return "Unknown";
```

This can hide newly introduced internal
union members.

Use an exhaustive check when every member
must receive deliberate handling.

---

### 36.2 Unsafe never Assertions

```typescript
return assertNever(status as never);
```

This defeats the purpose of exhaustive
checking.

Prefer:

```typescript
return assertNever(status);
```

---

### 36.3 Using Record<string, T> for Finite Keys

```typescript
const labels: Record<string, string> = {
  success: "Completed",
};
```

This does not require specific application
status keys to be present.

Prefer:

```typescript
const labels: Record<Status, string> = {
  success: "Completed",
  error: "Failed",
};
```

Use a finite union as the Record key type
when exhaustive coverage is required.

---

### 36.4 Using Partial When Coverage Is Required

```typescript
const labels: Partial<Record<Status, string>> = {
  success: "Completed",
};
```

Partial intentionally makes every property
optional.

This is appropriate for incomplete overrides
or patch configurations.

It is not appropriate when every status
must have a corresponding label.

---

### 36.5 Assuming Exhaustiveness Guarantees Correct Logic

```typescript
const labels = {
  success: "Failed",
  error: "Completed",
} satisfies Record<Status, string>;
```

The mapping is exhaustive.

However, the business logic is incorrect.

TypeScript verifies the declared contract,
not the intended meaning of every value.

Behavioral tests are still necessary.

---

### 36.6 Asserting External Data as a Closed Union

```typescript
const status = response.status as Status;
```

This bypasses runtime validation.

Validate the external value before passing
it to exhaustive domain logic.

---

### 36.7 Duplicating Existing Library State

Avoid introducing separate loading, success
and error state variables when a library
already provides an accurate state model.

For example, TanStack Query already models
query status.

Duplicating it can introduce synchronization
problems and contradictory application states.

---

### 36.8 Assuming Every Default Branch Is Wrong

A default branch is appropriate when handling
an intentionally open-ended set of values.

It may also be appropriate when the domain
explicitly defines fallback behavior.

The problem is not the existence of a
default branch.

The problem is unintentionally hiding
unhandled members of a closed type.

---

## 37. Debugging Exhaustive Checking Errors

Suppose TypeScript reports:

```text
Argument of type '"cancelled"' is not
assignable to parameter of type 'never'.
```

This error is useful information.

It identifies a possible value that has
not been handled.

### Debugging Workflow

1. Inspect the original union type.
2. Identify every possible member.
3. Inspect the discriminant property.
4. Review each conditional or switch branch.
5. Hover over the value in the default branch.
6. Identify the remaining inferred type.
7. Implement the missing case.
8. Verify that the remaining type becomes never.

### Inspecting Intermediate Types

```typescript
default: {
  type Remaining = typeof status;

  return assertNever(status);
}
```

Use the IDE to inspect Remaining.

If the implementation is exhaustive,
Remaining should be never.

### Runtime Debugging

Use breakpoints to inspect unexpected
values that reach assertNever.

An unexpected runtime value may indicate:

- Unvalidated external data
- An unsafe type assertion
- An outdated API contract
- Incorrect third-party type declarations
- An application invariant violation

Compile-time inspection and runtime debugging
serve different purposes.

---

## 38. Testing Exhaustive Implementations

### 38.1 Runtime Tests for Every Variant

```typescript
import {
  describe,
  expect,
  it,
} from "vitest";

describe("getStatusLabel", () => {
  it("handles idle", () => {
    expect(
      getStatusLabel("idle")
    ).toBe("Waiting");
  });

  it("handles loading", () => {
    expect(
      getStatusLabel("loading")
    ).toBe("Loading");
  });

  it("handles success", () => {
    expect(
      getStatusLabel("success")
    ).toBe("Completed");
  });

  it("handles error", () => {
    expect(
      getStatusLabel("error")
    ).toBe("Failed");
  });
});
```

These tests verify that each variant
produces the expected behavior.

---

### 38.2 Exhaustive Test Case Configuration

Test data can itself be exhaustive.

```typescript
const expectedLabels = {
  idle: "Waiting",
  loading: "Loading",
  success: "Completed",
  error: "Failed",
} satisfies Record<Status, string>;
```

Implementation:

```typescript
describe("getStatusLabel", () => {
  const statuses = [
    "idle",
    "loading",
    "success",
    "error",
  ] as const satisfies readonly Status[];

  it.each(statuses)(
    "returns the expected label for %s",
    status => {
      expect(
        getStatusLabel(status)
      ).toBe(expectedLabels[status]);
    }
  );
});
```

The expectedLabels mapping is exhaustive.

However, satisfies readonly Status[] only
checks that the listed array elements are
valid Status values.

It does not independently require every
Status member to appear in the array.

To verify array coverage at compile time:

```typescript
import { expectTypeOf } from "vitest";

expectTypeOf<typeof statuses[number]>()
  .toEqualTypeOf<Status>();
```

With type checking enabled, this verifies
that the array's derived union matches
the complete Status union.

This does not verify array ordering or
prevent duplicate elements.

---

### 38.3 Testing Reducer Behavior

```typescript
describe("searchReducer", () => {
  it("updates the query and resets the page", () => {
    const state: SearchState = {
      query: "react",
      page: 3,
    };

    const result = searchReducer(state, {
      type: "SET_QUERY",
      payload: "typescript",
    });

    expect(result).toEqual({
      query: "typescript",
      page: 1,
    });

    expect(state).toEqual({
      query: "react",
      page: 3,
    });
  });
});
```

The test verifies both the expected state
transition and preservation of the original
state.

This reinforces our earlier lessons on
pure functions and immutability.

---

### 38.4 Testing Compile-Time Exhaustiveness

A type test can verify that an unhandled
variant is not accepted by assertNever.

```typescript
function incompleteHandler(
  status: "success" | "error"
): string {
  if (status === "success") {
    return "Completed";
  }

  // @ts-expect-error error remains unhandled
  return assertNever(status);
}
```

The directive documents that a compile-time
error is expected.

If the following line stops producing a
TypeScript error, TypeScript reports an
unused @ts-expect-error directive.

Keep deliberate negative type tests separate
from production implementations.

### Testing Consideration

Ordinary Vitest runtime execution does not
necessarily perform TypeScript type checking.

Use:

```bash
npx tsc --noEmit
```

Or configure Vitest's dedicated type-checking
support.

Runtime tests and compile-time tests verify
different responsibilities.

---

## 39. Performance Considerations

Exhaustive type checking is primarily a
compile-time mechanism.

The never type, Record utility type and
satisfies operator do not introduce direct
runtime operations.

However, the associated JavaScript
implementations still execute at runtime.

Examples include:

- Switch statements
- Object property lookups
- Conditional branches
- Assertion functions
- Runtime schema validation

### Switch vs Object Lookup

Do not assume that an object lookup is
always faster than a switch statement.

Actual performance depends on:

- JavaScript engine behavior
- Number of variants
- Execution frequency
- Implementation details
- Runtime optimization

For typical front-end application state
handling, readability and maintainability
are usually more important than speculative
micro-optimizations.

Measure actual performance before introducing
performance-driven complexity.

---

## 40. Engineering Decision Guide

| Requirement | Recommended Approach |
|---|---|
| Handle every member of a finite union | Exhaustive switch or if statements |
| Detect unhandled union variants | never |
| Provide runtime failure for unexpected values | assertNever |
| Map every union member to a value | Record |
| Preserve inference while checking a mapping | satisfies |
| Preserve literal configuration values | as const |
| Handle variant-specific payloads | Discriminated unions |
| Handle every reducer action | Exhaustive reducer switch |
| Define component presentation variants | Exhaustive configuration mapping |
| Validate external runtime values | Zod or runtime type guards |
| Support future unknown API values | Explicit unknown variant |
| Verify expected business behavior | Runtime tests |
| Verify type-level guarantees | Compile-time type tests |

---

# Part G — Interview Preparation

## 41. Interview Questions and Answers

### Question 1

What is exhaustive checking in TypeScript?

**Answer:**

Exhaustive checking is a technique that ensures
every possible member of a finite type or union
has been accounted for in an implementation.

It allows TypeScript to identify missing cases
when new union members are introduced.

---

### Question 2

How does never support exhaustive checking?

**Answer:**

After every possible union member has been
eliminated through control-flow analysis,
TypeScript narrows the remaining value to never.

If a value cannot be assigned to never,
at least one possible member remains unhandled.

---

### Question 3

What is the assertNever pattern?

**Answer:**

It is a reusable function that accepts a
parameter of type never and typically throws
an error.

```typescript
function assertNever(value: never): never {
  throw new Error(
    `Unexpected value: ${String(value)}`
  );
}
```

It provides compile-time exhaustive checking
and runtime failure for unexpected values.

---

### Question 4

Why is a normal default branch insufficient
for exhaustive checking?

**Answer:**

A normal default branch can accept newly
introduced union members without producing
a compile-time error.

It may therefore hide incomplete implementations.

---

### Question 5

Can exhaustive checking be implemented
without a switch statement?

**Answer:**

Yes.

Exhaustive checking can be implemented using
if statements, early returns, never assignments,
assertNever functions and exhaustive mappings.

---

### Question 6

How does Record support exhaustive checking?

**Answer:**

When Record uses a finite union as its key type,
every member of that union becomes a required
property in the resulting object type.

```typescript
type Status = "success" | "error";

type Labels = Record<Status, string>;
```

Both success and error must be present.

---

### Question 7

What is the benefit of combining Record
with satisfies?

**Answer:**

Record establishes the required keys and
value contract.

The satisfies operator checks that the
configuration conforms to that contract
while retaining useful inferred types.

---

### Question 8

Why should assertNever not receive a value
asserted as never?

**Answer:**

The assertion bypasses the compiler's
exhaustive checking mechanism.

TypeScript must independently determine
that no possible union members remain.

---

### Question 9

What is the relationship between discriminated
unions and exhaustive checking?

**Answer:**

Discriminated unions define distinct valid
variants using a shared discriminant.

Exhaustive checking ensures that every
defined variant receives an implementation.

---

### Question 10

How can exhaustive checking improve React
reducers?

**Answer:**

Reducer actions can be modeled as a
discriminated union.

An exhaustive switch ensures that every
declared action has a corresponding state
transition implementation.

Adding a new action produces a compile-time
error until the reducer handles it.

---

### Question 11

Does exhaustive checking validate external
API responses?

**Answer:**

No.

Exhaustive checking operates on TypeScript's
declared types.

External runtime values must be validated
before they can be trusted to satisfy those
types.

---

### Question 12

What is the difference between exhaustive
checking and runtime testing?

**Answer:**

Exhaustive checking verifies that all declared
type variants are accounted for.

Runtime testing verifies that implementations
produce the expected behavior.

An exhaustive implementation can still
contain incorrect business logic.

---

### Question 13

When should a lookup table be preferred
over a switch statement?

**Answer:**

A lookup table is often preferable when
each variant maps directly to a value.

A switch statement is more appropriate when
variants require different logic or access
to different payload properties.

---

### Question 14

Does noImplicitReturns guarantee exhaustive
union handling?

**Answer:**

No.

It helps detect missing return paths.

A broad default branch can return a value
without explicitly handling every union member.

---

### Question 15

How can exhaustive checking support
forward-compatible APIs?

**Answer:**

The application can validate external data
and represent unsupported future values
using an explicit unknown variant.

Internal processing can then exhaustively
handle both known and unknown variants.

---

### Question 16

What is the difference between:

```typescript
value satisfies never;
```

And:

```typescript
value as never;
```

**Answer:**

The satisfies expression checks whether
the value is compatible with never.

The type assertion tells TypeScript to
treat the value as never.

Only the compatibility check preserves
the intended exhaustive checking guarantee.

---

### Question 17

Why is Record<string, string> not sufficient
for exhaustive status mappings?

**Answer:**

String represents an open-ended set of
possible keys.

It does not require a specific finite set
of application status keys to exist.

A finite union should be used as the
Record key type when coverage is required.

---

### Question 18

What happens when a new member is added
to an exhaustively handled union?

**Answer:**

Implementations using exhaustive checks
can produce compile-time errors identifying
the unhandled member.

Exhaustive mappings can also report
missing required properties.

This helps developers identify code that
must be updated during feature evolution.

---

## 42. Practical Exercises

### Exercise 1 — Basic Exhaustive Checking

Given:

```typescript
type Theme =
  | "light"
  | "dark"
  | "system";
```

Implement:

```typescript
function getThemeLabel(theme: Theme): string {
  // Implementation
}
```

Requirements:

- Use a switch statement.
- Handle every Theme member.
- Use assertNever.
- Do not use type assertions.

Introduce a new theme named high-contrast.

Observe the resulting compiler error.

Correct the implementation.

---

### Exercise 2 — Exhaustive Lookup Table

Given:

```typescript
type SortDirection =
  | "asc"
  | "desc";
```

Create a mapping containing a display label
for each sorting direction.

Use:

- Record
- satisfies
- as const

Investigate what happens when:

- A required property is removed.
- An unsupported property is added.
- A property receives an invalid value type.

---

### Exercise 3 — Exhaustive API Error Mapping

Given:

```typescript
type ApiErrorCode =
  | "INVALID_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";
```

Create an exhaustive mapping from error
codes to HTTP status codes.

Implement a reusable function that accepts
an error code and a message.

The function should return a Response
with the appropriate HTTP status code.

Add a new error code and investigate
the resulting compiler error.

---

### Exercise 4 — Exhaustive React Reducer

Given:

```typescript
interface FilterState {
  query: string;
  page: number;
  sortBy: "name" | "stars";
}
```

Define reducer actions for:

- Updating the query
- Updating the page
- Updating the sorting option
- Resetting the filters

Implement an exhaustive reducer.

Requirements:

- Do not mutate the existing state.
- Use a discriminated union.
- Use assertNever.
- Reset the page when the query changes.
- Write Vitest tests for every action.

---

### Exercise 5 — Tailwind Component Variants

Create a reusable Button component.

Support these variants:

```typescript
type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger";
```

Use an exhaustive Record mapping for
the Tailwind utility classes.

Add a new variant named outline.

Observe the compiler error before
updating the class mapping.

Explain why static complete Tailwind
class strings are preferable to
dynamically constructed utility names.

---

### Exercise 6 — Exhaustive React Rendering

Given:

```typescript
type RepositoryState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "success";
      repositories: Repository[];
    }
  | {
      status: "error";
      message: string;
    };
```

Create a React component that renders
the appropriate content for each state.

Use:

- Discriminated union narrowing
- Exhaustive switch statements
- Stable React keys when rendering lists
- assertNever

Add a cancelled state containing a reason.

Update the component without using
unsafe type assertions.

---

### Exercise 7 — External Data Validation

An external API returns one of these values:

```typescript
type Status =
  | "pending"
  | "success"
  | "error";
```

Implement a function that:

1. Accepts an unknown runtime value.
2. Validates the value using Zod.
3. Returns the validated Status.
4. Passes the result to an exhaustive
   status handling function.

Test the implementation with valid
and invalid runtime values.

Explain the different responsibilities
of validation and exhaustive checking.

---

### Exercise 8 — Forward-Compatible API Handling

An external API currently supports:

```typescript
type KnownStatus =
  | "active"
  | "inactive";
```

The API may introduce additional status
values in the future.

Design an internal discriminated union
that distinguishes:

- Known statuses
- Unknown future statuses

Implement a runtime parser and an
exhaustive display function.

Do not silently treat unknown values
as active or inactive.

---

### Exercise 9 — Exhaustive Test Coverage

Given:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";
```

Create:

- An exhaustive expected-result mapping.
- An array containing every Status member.
- Parameterized Vitest tests.
- A compile-time test verifying that the
  array's derived union equals Status.

Introduce a cancelled status.

Observe which implementations and
tests require updating.

---

### Exercise 10 — Identify the Anti-Patterns

Review:

```typescript
type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";

const labels: Partial<Record<Status, string>> = {
  success: "Completed",
};

function getLabel(status: Status): string {
  switch (status) {
    case "success":
      return labels.success!;

    default:
      return assertNever(status as never);
  }
}
```

Identify the problems involving:

- Partial
- Non-null assertions
- Unsafe never assertions
- Missing union members
- Unnecessary conditional logic

Refactor the implementation using an
exhaustive lookup table.

Explain why the new implementation
provides stronger type-safety guarantees.

---

## 43. Key Takeaways

- Exhaustive checking ensures that every
  declared variant is accounted for.
- Never represents the absence of remaining
  possible values.
- Control-flow analysis can narrow a union
  to never.
- assertNever provides a reusable exhaustive
  checking mechanism.
- Unsafe never assertions defeat exhaustive
  checking.
- Broad default branches can hide missing
  internal union members.
- Discriminated unions define valid states.
- Exhaustive checking ensures those states
  are handled.
- Record supports exhaustive mappings.
- satisfies validates configuration contracts.
- as const preserves literal type information.
- Exhaustive reducers improve React state
  management.
- Exhaustive configuration supports maintainable
  component variants.
- Exhaustive checking does not validate
  external runtime values.
- Runtime validation and exhaustive checking
  have different responsibilities.
- Exhaustiveness does not guarantee correct
  business logic.
- Runtime tests remain necessary.
- Compile-time tests can verify type-level
  guarantees.
- Exhaustive checking helps applications
  evolve with stronger compiler assistance.

---

## 44. Related Engineering Patterns

### JavaScript

- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Error Handling](../javascript/error-handling.md)
- [Map and Set](../javascript/map-and-set.md)
- [Array Transformations](../javascript/array-transformations.md)

### TypeScript

- [Generics](generics.md)
- [Discriminated Unions](discriminated-unions.md)
- [Type Narrowing](type-narrowing.md)
- [Utility Types](utility-types.md)
- [Type Assertions](type-assertions.md)
- [Unknown and Never](unknown-and-never.md)
- [Compile-Time vs Runtime](compile-time-vs-runtime.md)

### React

- [Derived State](../react/derived-state.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Memoization](../react/memoization.md)
- [Component Composition](../react/component-composition.md)

---

## 45. Official Documentation

- [TypeScript Exhaustiveness Checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)
- [TypeScript Never Type](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#the-never-type)
- [TypeScript Discriminated Unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript satisfies Operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator)
- [TypeScript noImplicitReturns](https://www.typescriptlang.org/tsconfig/#noImplicitReturns)
- [TypeScript noFallthroughCasesInSwitch](https://www.typescriptlang.org/tsconfig/#noFallthroughCasesInSwitch)
- [TypeScript ESLint Exhaustiveness Rule](https://typescript-eslint.io/rules/switch-exhaustiveness-check/)
- [React useReducer](https://react.dev/reference/react/useReducer)
- [TanStack Query TypeScript](https://tanstack.com/query/latest/docs/framework/react/typescript)
- [Tailwind CSS Source Detection](https://tailwindcss.com/docs/detecting-classes-in-source-files)
- [Vitest Type Testing](https://vitest.dev/guide/testing-types)

---

## 46. Knowledge Checklist

- [ ] I understand exhaustive checking.
- [ ] I understand when exhaustive checking is appropriate.
- [ ] I understand closed versus open types.
- [ ] I understand the role of never.
- [ ] I understand exhaustive switch statements.
- [ ] I can identify unhandled union members.
- [ ] I can implement assertNever.
- [ ] I understand exhaustive assignments versus assertNever.
- [ ] I can use satisfies never.
- [ ] I understand why as never is unsafe.
- [ ] I can exhaustively handle discriminated unions.
- [ ] I can model asynchronous application states.
- [ ] I can implement exhaustive if statements.
- [ ] I understand exhaustive checking and early returns.
- [ ] I can implement exhaustive Record mappings.
- [ ] I can combine Record with satisfies.
- [ ] I can combine as const, satisfies and Record.
- [ ] I can derive union types from configuration.
- [ ] I understand lookup tables versus switch statements.
- [ ] I can implement exhaustive React rendering.
- [ ] I can implement exhaustive React reducers.
- [ ] I can apply exhaustive checking to Tailwind variants.
- [ ] I understand TanStack Query status and fetch status.
- [ ] I can implement exhaustive API error mappings.
- [ ] I can apply exhaustive checking to SignalBoard configuration.
- [ ] I understand exhaustive checking versus runtime validation.
- [ ] I can model unknown future API variants.
- [ ] I understand relevant TypeScript compiler options.
- [ ] I understand the ESLint exhaustiveness rule.
- [ ] I can identify exhaustive checking anti-patterns.
- [ ] I can debug missing union variants.
- [ ] I can write exhaustive runtime tests.
- [ ] I can write compile-time exhaustiveness tests.
- [ ] I can explain exhaustive checking during interviews.
