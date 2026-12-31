
# Type Narrowing

[Return to Handbook Home](../README.md)

## Article Metadata

| Property | Value |
|---|---|
| Category | TypeScript |
| Subcategory | Type Safety and Control-Flow Analysis |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Applied |
| Documentation Status | Draft |
| Source Verification | Pending |
| Related Features | Technology, Developers, Locations, Analytics, Discover |
| Future Features | Bookmarks, Dashboard |
| Applicable Technologies | TypeScript, JavaScript, React, Next.js, TanStack Query v5, Zod |
| Keywords | Type narrowing, type guards, control-flow analysis, typeof, instanceof, in operator, type predicates, assertion functions, unknown, never, runtime validation |

---

# Part A — Quick Engineering Reference

## 1. Definition

Type narrowing is the process by which TypeScript reduces the possible types of a value based on information obtained through control-flow analysis, conditional checks and other type-safe operations.

Consider the following union type:

```typescript
function formatValue(value: string | number) {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  return value.toFixed(2);
}
```

At the beginning of the function, the parameter has two possible types:

```typescript
string | number
```

Inside the first conditional branch, TypeScript knows that the value is a string.

```typescript
if (typeof value === "string") {
  // value: string
  return value.toUpperCase();
}
```

After the first branch returns, TypeScript knows that the remaining possibility is number.

```typescript
// value: number
return value.toFixed(2);
```

The original declared type has not changed.

Instead, TypeScript has determined a more specific type for the value at particular locations within the function.

### 1.1 Fundamental terminology

| Term | Meaning |
|---|---|
| Declared type | The type established by a declaration or annotation |
| Inferred type | A type determined automatically by TypeScript |
| Narrowed type | A more specific type established at a particular point in the code |
| Type guard | A runtime check that TypeScript recognizes for narrowing |
| Type predicate | A function return type that communicates a narrowing relationship |
| Control-flow analysis | Compiler analysis of possible execution paths |
| Assertion function | A function that establishes a type assumption when it returns normally |
| Runtime validation | Checking whether actual data satisfies expected requirements |

### 1.2 Type narrowing does not convert values

```typescript
function process(value: string | number) {
  if (typeof value === "number") {
    return value * 2;
  }

  return value.toUpperCase();
}
```

The typeof check does not convert the value into a number or string.

It examines the existing runtime value.

TypeScript uses that information to determine which operations are safe.

---

## 2. Problem Statement

Applications frequently receive values whose exact types are not immediately known.

Examples include:

- External API responses.
- Optional component props.
- Nullable database fields.
- Search parameters.
- Browser storage.
- Caught exceptions.
- Heterogeneous collections.
- Asynchronous query results.

Consider:

```typescript
function displayUsername(
  username: string | null
): string {
  return username.toUpperCase();
}
```

With strict null checking enabled, TypeScript reports an error because username may be null.

A developer could suppress the error using a type assertion:

```typescript
function displayUsername(
  username: string | null
): string {
  return (username as string).toUpperCase();
}
```

However, this does not make the operation safe.

If username is null at runtime, the function still fails.

### 2.1 Correct implementation

```typescript
function displayUsername(
  username: string | null
): string {
  if (username === null) {
    return "Unknown developer";
  }

  return username.toUpperCase();
}
```

The conditional check establishes that username cannot be null when toUpperCase is called.

### 2.2 Engineering principle

Establish that a value supports an operation before performing that operation.

Prefer evidence-based narrowing over unchecked assumptions.

This is particularly important at application boundaries where values originate from systems outside the application's control.

---

## 3. When to Use Type Narrowing

| Engineering Problem | Appropriate Narrowing Mechanism |
|---|---|
| String or number input | typeof |
| Error handling | instanceof |
| Object property detection | in operator |
| Nullable values | Equality or nullish checks |
| Different domain entities | Discriminant checks |
| Array or single value | Array.isArray |
| Reusable validation condition | Custom type predicate |
| Required application invariant | Assertion function |
| External API response | Runtime schema validation |
| Query result state | Status or derived flag checks |
| Reducer actions | Discriminated union narrowing |
| Collection filtering | Inferred or explicit type predicates |
| Exhaustive variant handling | never |

---

## 4. Quick Implementation

### 4.1 typeof narrowing

```typescript
function format(value: string | number) {
  if (typeof value === "number") {
    return value.toFixed(2);
  }

  return value.toUpperCase();
}
```

### 4.2 instanceof narrowing

```typescript
function getErrorMessage(
  error: unknown
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred";
}
```

### 4.3 Property existence narrowing

```typescript
type Developer = {
  username: string;
};

type Location = {
  latitude: number;
  longitude: number;
};

function describe(
  entity: Developer | Location
): string {
  if ("username" in entity) {
    return entity.username;
  }

  return `${entity.latitude}, ${entity.longitude}`;
}
```

### 4.4 Null and undefined narrowing

```typescript
function formatName(
  name: string | null | undefined
): string {
  if (name == null) {
    return "Unknown";
  }

  return name.trim();
}
```

The intentional loose equality comparison with null checks for both null and undefined for ordinary application values.

### 4.5 Discriminant narrowing

```typescript
type Result =
  | {
      type: "developer";
      username: string;
    }
  | {
      type: "location";
      name: string;
    };

function getLabel(result: Result): string {
  if (result.type === "developer") {
    return result.username;
  }

  return result.name;
}
```

### 4.6 Custom type predicate

```typescript
function isString(
  value: unknown
): value is string {
  return typeof value === "string";
}
```

Usage:

```typescript
function process(value: unknown) {
  if (isString(value)) {
    return value.toUpperCase();
  }

  return null;
}
```

### 4.7 Assertion function

```typescript
function assertString(
  value: unknown
): asserts value is string {
  if (typeof value !== "string") {
    throw new TypeError("Expected a string");
  }
}
```

Usage:

```typescript
function normalize(value: unknown): string {
  assertString(value);

  return value.trim();
}
```

### 4.8 Runtime schema validation

```typescript
import { z } from "zod";

const developerSchema = z.object({
  username: z.string(),
});

function parseDeveloper(raw: unknown) {
  const parsed = developerSchema.safeParse(raw);

  if (!parsed.success) {
    return null;
  }

  return parsed.data;
}
```

Zod validates the actual runtime value.

TypeScript narrows the safeParse result according to its success discriminant.

---

## 5. SignalBoard Implementation

The following examples represent engineering patterns applied throughout SignalBoard.

They are illustrative implementations rather than verified copies of the repository source.

### 5.1 Technology — nullable story properties

External story data may contain optional or nullable properties.

```typescript
interface Story {
  id: number;
  title: string;
  url: string | null;
  score: number;
}
```

A consumer should narrow the URL before performing string-specific operations.

```typescript
function getStoryHostname(
  story: Story
): string | null {
  if (story.url === null) {
    return null;
  }

  try {
    return new URL(story.url).hostname;
  } catch {
    return null;
  }
}
```

The null check establishes that the URL is a string.

The try/catch handles a separate concern: whether the string represents a valid URL.

A string type does not guarantee valid URL syntax.

A valid URL also does not necessarily have a safe protocol for navigation.

These are distinct validation requirements.

### 5.2 Technology — filtering unavailable stories

Suppose a collection contains unavailable story records.

```typescript
const stories: (Story | null)[] = [
  firstStory,
  null,
  secondStory,
];
```

The unavailable records can be removed.

```typescript
const availableStories = stories.filter(
  story => story !== null
);
```

Modern TypeScript versions can infer a type predicate for this simple condition.

The resulting type is:

```typescript
Story[]
```

An explicit alternative is:

```typescript
const availableStories = stories.filter(
  (story): story is Story =>
    story !== null
);
```

This pattern is useful when processing independently retrieved records.

Whether invalid or unavailable records should be skipped, retried or treated as a complete operation failure depends on the feature's requirements.

### 5.3 Developers — caught API errors

JavaScript allows arbitrary values to be thrown.

```typescript
try {
  await fetchDeveloper(username);
} catch (error: unknown) {
  if (error instanceof Error) {
    console.error(error.message);
  }
}
```

The caught value cannot safely be assumed to be an Error instance.

The instanceof check establishes that Error-specific properties are available.

This connects type narrowing with the Error Handling article.

### 5.4 Developers — structured API errors

An application may define a specialized error class.

```typescript
class DeveloperApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);

    this.name = "DeveloperApiError";
  }
}
```

The error can be classified using instanceof.

```typescript
function getDeveloperErrorMessage(
  error: unknown
): string {
  if (error instanceof DeveloperApiError) {
    if (error.status === 404) {
      return "Developer not found.";
    }

    if (error.status === 429) {
      return "Too many requests. Try again later.";
    }

    return "Unable to retrieve developer data.";
  }

  if (error instanceof Error) {
    return "An unexpected request error occurred.";
  }

  return "An unknown error occurred.";
}
```

The specialized error is checked before the general Error class because it is also an Error instance.

This example deliberately avoids exposing arbitrary internal error messages to end users.

### 5.5 Developers — TanStack Query data narrowing

```tsx
const query = useQuery({
  queryKey: ["developer", username],
  queryFn: () => fetchDeveloper(username),
});
```

Before a successful response is available, query.data may be undefined.

```tsx
if (query.isSuccess) {
  return (
    <DeveloperProfile
      developer={query.data}
    />
  );
}
```

TanStack Query exposes typed result states.

Checking isSuccess allows TypeScript to narrow the query result to its successful variant.

This is preferable to asserting:

```tsx
<DeveloperProfile
  developer={query.data!}
/>
```

The non-null assertion does not establish that the data exists at runtime.

### 5.6 Locations — search parameter narrowing

URLSearchParams.get returns a string or null.

```typescript
const rawLatitude = searchParams.get("lat");
const rawLongitude = searchParams.get("lon");
```

The values must be narrowed before conversion.

```typescript
function parseCoordinate(
  value: string | null,
  min: number,
  max: number
): number | null {
  if (value === null || value.trim() === "") {
    return null;
  }

  const coordinate = Number(value);

  if (!Number.isFinite(coordinate)) {
    return null;
  }

  if (coordinate < min || coordinate > max) {
    return null;
  }

  return coordinate;
}
```

Usage:

```typescript
const latitude = parseCoordinate(
  searchParams.get("lat"),
  -90,
  90
);

const longitude = parseCoordinate(
  searchParams.get("lon"),
  -180,
  180
);

if (latitude !== null && longitude !== null) {
  const coordinates = {
    latitude,
    longitude,
  };

  // Coordinates are now available as numbers.
}
```

Several concerns are handled:

1. Null checking.
2. Empty-string rejection.
3. String-to-number conversion.
4. Finite-number validation.
5. Geographic range validation.

Type narrowing alone does not perform the numeric conversion or establish geographic validity.

### 5.7 Locations — preserving zero coordinates

Avoid:

```typescript
if (latitude && longitude) {
  // Use coordinates.
}
```

Zero is a valid coordinate.

However, JavaScript treats zero as falsy.

Preferred:

```typescript
if (latitude !== null && longitude !== null) {
  // Use coordinates.
}
```

This distinction is particularly important in mapping applications.

### 5.8 Analytics — filtering missing measurements

Consider an analytics collection.

```typescript
const measurements: (number | null)[] = [
  0,
  25,
  null,
  50,
];
```

Avoid:

```typescript
const valid = measurements.filter(Boolean);
```

This removes both null and zero.

Preferred:

```typescript
const valid = measurements.filter(
  value => value !== null
);
```

Result:

```typescript
[0, 25, 50]
```

The filtering operation preserves valid zero-valued measurements.

### 5.9 Discover — discriminated result narrowing

```typescript
type DiscoverResult =
  | {
      type: "technology";
      id: string;
      title: string;
      score: number;
    }
  | {
      type: "developer";
      id: string;
      username: string;
    }
  | {
      type: "location";
      id: string;
      name: string;
      latitude: number;
      longitude: number;
    };
```

```typescript
function getResultLabel(
  result: DiscoverResult
): string {
  switch (result.type) {
    case "technology":
      return result.title;

    case "developer":
      return result.username;

    case "location":
      return result.name;
  }
}
```

The discriminant establishes which domain-specific properties are available.

This is the relationship between discriminated unions and type narrowing.

### 5.10 Discover — validating incoming search parameters

A Next.js Route Handler receives URL search parameters as runtime values.

```typescript
import { z } from "zod";

const searchParamsSchema = z.object({
  q: z.string().trim().min(1).max(200),

  category: z.enum([
    "all",
    "technology",
    "developer",
    "location",
  ]).default("all"),

  page: z.coerce.number()
    .int()
    .min(1)
    .default(1),
});
```

Illustrative Route Handler:

```typescript
export async function GET(request: Request) {
  const url = new URL(request.url);

  const rawParams = {
    q: url.searchParams.get("q"),

    category:
      url.searchParams.get("category") ??
      undefined,

    page:
      url.searchParams.get("page") ??
      undefined,
  };

  const parsed =
    searchParamsSchema.safeParse(rawParams);

  if (!parsed.success) {
    return Response.json(
      {
        error: {
          code: "INVALID_PARAMETERS",
          message: "Invalid search parameters",
        },
      },
      {
        status: 400,
      }
    );
  }

  const { q, category, page } = parsed.data;

  // Continue using validated search parameters.

  return Response.json({
    q,
    category,
    page,
  });
}
```

The example illustrates validation and narrowing only.

It does not include the complete Discover search operation or its category-specific pagination constraints.

### 5.11 Discover — upstream error classification

SignalBoard uses structured upstream errors to distinguish failures originating from external services.

An illustrative error class:

```typescript
class DiscoverUpstreamError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string
  ) {
    super(message);

    this.name = "DiscoverUpstreamError";
  }
}
```

A classifier can narrow an unknown error.

```typescript
function classifyError(error: unknown) {
  if (error instanceof DiscoverUpstreamError) {
    return {
      status: error.status,
      code: error.code,
    };
  }

  return {
    status: 500,
    code: "INTERNAL_ERROR",
  };
}
```

The class-specific properties are accessed only after the error has been narrowed.

### 5.12 Discover — retry decisions

An illustrative retry function:

```typescript
class DiscoverApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);

    this.name = "DiscoverApiError";
  }
}
```

```typescript
function shouldRetry(
  failureCount: number,
  error: unknown
): boolean {
  if (failureCount >= 2) {
    return false;
  }

  if (error instanceof z.ZodError) {
    return false;
  }

  if (
    error instanceof Error &&
    error.name === "AbortError"
  ) {
    return false;
  }

  if (error instanceof DiscoverApiError) {
    return [502, 503, 504].includes(
      error.status
    );
  }

  return false;
}
```

Type narrowing allows the retry policy to access error-specific information safely.

The retryable statuses in this example are illustrative.

Production retry policies should follow the actual API contract and distinguish transient failures from permanent failures.

### 5.13 Discover — pagination cursor validation

An external pagination cursor may arrive as a string.

```typescript
function getNextPage(
  cursor: string | null | undefined,
  currentPage: number
): number | undefined {
  if (
    cursor == null ||
    !/^\d+$/.test(cursor)
  ) {
    return undefined;
  }

  const nextPage = Number(cursor);

  if (
    !Number.isSafeInteger(nextPage) ||
    nextPage <= currentPage
  ) {
    return undefined;
  }

  return nextPage;
}
```

This function combines:

- Nullish narrowing.
- String validation.
- Numeric conversion.
- Safe integer validation.
- Pagination progress validation.

The final condition helps prevent repeated or backward pagination.

### 5.14 Future Bookmarks — persisted data validation

Browser storage returns a string or null.

```typescript
const stored = localStorage.getItem("bookmarks");
```

A possible persistence reader:

```typescript
function readStoredBookmarks(
  schema: z.ZodType<Bookmark[]>
): Bookmark[] {
  try {
    const stored =
      localStorage.getItem("bookmarks");

    if (stored === null) {
      return [];
    }

    const raw: unknown = JSON.parse(stored);

    const parsed = schema.safeParse(raw);

    if (!parsed.success) {
      return [];
    }

    return parsed.data;
  } catch {
    return [];
  }
}
```

This example distinguishes:

- Missing stored data.
- Storage access failures.
- Malformed JSON.
- Invalid domain data.
- Successfully validated bookmarks.

The fallback to an empty collection is illustrative.

A production persistence strategy should deliberately decide how invalid or unsupported data is reported and recovered, without unintentionally overwriting recoverable user data.

This function is browser-only and should not be executed during server rendering.

### 5.15 Source verification

| Feature | Source Area | Verification |
|---|---|---|
| Technology | Story response normalization | Pending |
| Technology | Story collection filtering | Pending |
| Developers | API error handling | Pending |
| Developers | Query result rendering | Pending |
| Locations | Search parameter processing | Pending |
| Analytics | Data transformation | Pending |
| Discover | Result domain models | Pending |
| Discover | Route Handler validation | Pending |
| Discover | Upstream error classification | Pending |
| Discover | Retry policy | Pending |
| Discover | Pagination cursor handling | Pending |
| Bookmarks | Persisted data validation | Planned |

Exact source references should be established during the handbook verification milestone.

---

## 6. Common Mistakes

### 6.1 Replacing narrowing with type assertions

Avoid:

```typescript
const username = value as string;

username.toUpperCase();
```

Preferred:

```typescript
if (typeof value === "string") {
  value.toUpperCase();
}
```

A type assertion does not perform a runtime check.

### 6.2 Using truthiness when zero is valid

Avoid:

```typescript
if (score) {
  displayScore(score);
}
```

Preferred:

```typescript
if (score !== undefined && score !== null) {
  displayScore(score);
}
```

Zero may represent a valid measurement.

### 6.3 Forgetting that typeof null is object

```typescript
typeof null === "object";
```

This evaluates to true.

Avoid:

```typescript
if (typeof value === "object") {
  // value may still be null.
}
```

Preferred:

```typescript
if (
  typeof value === "object" &&
  value !== null
) {
  // value is a non-null object.
}
```

### 6.4 Checking property existence without property validity

```typescript
if (
  typeof value === "object" &&
  value !== null &&
  "username" in value
) {
  // The username property exists.
}
```

This does not establish that username is a string.

A further check is required.

```typescript
if (
  typeof value === "object" &&
  value !== null &&
  "username" in value &&
  typeof value.username === "string"
) {
  console.log(value.username.toUpperCase());
}
```

### 6.5 Assuming JSON.parse validates data

```typescript
const developer: Developer = JSON.parse(raw);
```

JSON.parse verifies JSON syntax.

It does not verify the Developer domain structure.

Preferred:

```typescript
const rawData: unknown = JSON.parse(raw);

const developer = developerSchema.parse(rawData);
```

### 6.6 Incorrect type predicates

```typescript
function isString(
  value: unknown
): value is string {
  return true;
}
```

TypeScript trusts the declared predicate.

The implementation is incorrect and unsafe.

### 6.7 Using the non-null assertion unnecessarily

```typescript
const username = developer!.username;
```

The exclamation mark suppresses null and undefined concerns in the type system.

It does not protect against runtime failures.

### 6.8 Confusing optional chaining with complete narrowing

```typescript
developer?.username;
```

This safely accesses username when developer is not nullish.

It does not necessarily establish that developer exists in subsequent statements.

### 6.9 Assuming all query states are mutually exclusive

A TanStack Query result can retain data while fetching.

A refetch failure can also coexist with previously loaded data.

Do not assume:

```typescript
if (query.isError) {
  // data must be undefined.
}
```

Inspect the library's actual result model.

### 6.10 Assuming narrowing establishes business validity

```typescript
if (typeof value === "number") {
  // value is a number.
}
```

The value may still be:

- NaN.
- Infinity.
- Negative.
- Outside the permitted range.
- An unsafe integer.

Domain validation remains necessary.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Declared types and observed types

```typescript
let value: string | number;

value = "React";

// Observed type: string.

value = 100;

// Observed type: number.
```

The declared type remains string | number.

TypeScript determines the observed type at each point according to assignments and control flow.

### 7.2 Control-flow analysis

Control-flow analysis examines the possible paths through a program.

Consider:

```typescript
function normalize(
  value: string | null
): string {
  if (value === null) {
    return "";
  }

  return value.trim();
}
```

The compiler recognizes that execution cannot reach value.trim() with a null value because the null branch has already returned.

Control-flow analysis considers operations such as:

- Conditional branches.
- Assignments.
- Early returns.
- Throw statements.
- Switch statements.
- Recognized type guards.

### 7.3 Type guards

A type guard is a runtime condition that provides information TypeScript can use to narrow a type.

```typescript
typeof value === "string"
```

```typescript
value instanceof Error
```

```typescript
"username" in value
```

```typescript
result.type === "developer"
```

The runtime condition determines which execution path is taken.

The compiler uses the condition to determine the available type information within that path.

### 7.4 Type predicates

A type predicate communicates a relationship between a function's boolean result and the type of its argument.

```typescript
function isNumber(
  value: unknown
): value is number {
  return typeof value === "number";
}
```

The return annotation:

```typescript
value is number
```

means that a true result establishes that value is a number.

For a union containing number and another type, a false result can also exclude number.

This is why predicates must correctly describe both outcomes.

### 7.5 Assertion functions

Assertion functions establish a condition when they return normally.

```typescript
function assertNumber(
  value: unknown
): asserts value is number {
  if (typeof value !== "number") {
    throw new TypeError("Expected a number");
  }
}
```

Unlike a boolean type guard, an assertion function does not require a conditional branch at the call site.

```typescript
assertNumber(value);

value.toFixed(2);
```

If the assertion fails, normal execution does not continue.

### 7.6 Type narrowing and unknown

The unknown type represents a value whose type has not yet been established.

```typescript
let value: unknown;
```

TypeScript prevents unsafe operations on unknown values.

```typescript
// Compilation error.
value.toUpperCase();
```

The value must first be narrowed.

```typescript
if (typeof value === "string") {
  value.toUpperCase();
}
```

Unknown is particularly useful at trust boundaries.

### 7.7 Type narrowing and any

```typescript
let value: any;

value.toUpperCase();
value.nonexistentMethod();
```

Any bypasses many type-checking restrictions.

Unknown requires the developer to establish type information before performing unsafe operations.

Prefer unknown for untrusted values.

### 7.8 Type narrowing and never

As TypeScript eliminates alternatives, a union can eventually contain no remaining possible types.

```typescript
function handle(value: string | number) {
  if (typeof value === "string") {
    return value.length;
  }

  if (typeof value === "number") {
    return value;
  }

  // value: never
}
```

Never represents the absence of possible values under the established type assumptions.

This is the foundation of exhaustive checking.

### 7.9 Strict null checking

The strictNullChecks compiler option makes null and undefined distinct types that must be handled appropriately.

Recommended configuration:

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

Strict mode includes strictNullChecks unless explicitly overridden.

Without strict null checking, TypeScript cannot provide the same level of protection against missing values.

### 7.10 Compile-time and runtime responsibilities

| Responsibility | TypeScript | Runtime Validation |
|---|---|---|
| Check declared type compatibility | Yes | Not inherently |
| Analyze conditional branches | Yes | Conditions execute at runtime |
| Validate unknown API payloads | No | Yes |
| Detect missing declared properties | Yes | Yes, if checked |
| Validate numeric ranges | Generally no | Yes |
| Validate URL syntax | No | Yes |
| Enforce authorization | No | Requires trusted runtime logic |

TypeScript and runtime validation are complementary.

---

## 8. How Type Narrowing Works

Consider:

```typescript
type SearchInput =
  | string
  | number
  | null
  | undefined;
```

```typescript
function normalizeSearchInput(
  input: SearchInput
): string {
  if (input == null) {
    return "";
  }

  if (typeof input === "number") {
    return String(input);
  }

  return input.trim();
}
```

### Step 1 — Initial type

At the beginning:

```typescript
string | number | null | undefined
```

All four possibilities are available.

### Step 2 — Check for nullish values

```typescript
if (input == null)
```

Inside this branch:

```typescript
null | undefined
```

The branch returns immediately.

### Step 3 — Eliminate nullish values

After the first return:

```typescript
string | number
```

Null and undefined are no longer possible along this execution path.

### Step 4 — Check for number

```typescript
if (typeof input === "number")
```

Inside this branch:

```typescript
number
```

The number is converted to a string.

The conversion is a JavaScript runtime operation, not a TypeScript narrowing operation.

### Step 5 — Eliminate number

After the second return:

```typescript
string
```

Only the string alternative remains.

### Step 6 — Perform the safe operation

```typescript
return input.trim();
```

The compiler knows that trim is available.

No type assertion is required.

---

## 9. Detailed Implementation Patterns

### 9.1 typeof operator

The typeof operator returns a string describing the runtime type of a value.

| Runtime Value | typeof Result |
|---|---|
| "React" | "string" |
| 100 | "number" |
| true | "boolean" |
| undefined | "undefined" |
| 100n | "bigint" |
| Symbol() | "symbol" |
| {} | "object" |
| [] | "object" |
| null | "object" |
| () => {} | "function" |

Example:

```typescript
function formatPrimitive(
  value: string | number | boolean
): string {
  switch (typeof value) {
    case "string":
      return value.trim();

    case "number":
      return value.toFixed(2);

    case "boolean":
      return value ? "Yes" : "No";
  }
}
```

The typeof operator is particularly appropriate for primitive values.

It cannot distinguish ordinary object structures.

### 9.2 Checking non-null objects

```typescript
function isNonNullObject(
  value: unknown
): value is object {
  return (
    typeof value === "object" &&
    value !== null
  );
}
```

This guard accepts non-null objects, including arrays and Date instances.

It does not establish that the value is a plain record.

The object type is also broader than the set accepted by this particular guard because functions can satisfy TypeScript's object type.

For that reason, be careful when using its false branch to exclude every possible object-like value.

### 9.3 Checking arrays

```typescript
function normalizeValues(
  value: string | string[]
): string[] {
  if (Array.isArray(value)) {
    return value;
  }

  return [value];
}
```

Array.isArray is preferable to:

```typescript
typeof value === "object"
```

when the intended check is whether a value is an array.

However, Array.isArray does not validate the element types of an unknown array.

### 9.4 Validating array elements

```typescript
function isStringArray(
  value: unknown
): value is string[] {
  return (
    Array.isArray(value) &&
    Array.from(value).every(
      item => typeof item === "string"
    )
  );
}
```

Usage:

```typescript
if (isStringArray(rawData)) {
  const normalized = rawData.map(
    item => item.trim()
  );
}
```

The element validation is important.

Array.from also materializes sparse array holes as undefined, preventing them from being silently skipped by every.

For complex external collections, a runtime schema is generally easier to maintain.

### 9.5 instanceof operator

The instanceof operator commonly checks whether a constructor's prototype occurs in an object's prototype chain.

```typescript
function formatDate(
  value: string | Date
): string {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return value;
}
```

A Date instance may still contain an invalid date.

A more defensive implementation:

```typescript
function formatDate(
  value: string | Date
): string {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return "Invalid date";
    }

    return value.toISOString();
  }

  return value;
}
```

The instanceof check establishes the object category.

The getTime check establishes date validity.

### 9.6 instanceof and custom errors

```typescript
class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);

    this.name = "ApiError";
  }
}
```

```typescript
function handleError(error: unknown) {
  if (error instanceof ApiError) {
    return {
      status: error.status,
      message: error.message,
    };
  }

  if (error instanceof Error) {
    return {
      status: 500,
      message: "Unexpected error",
    };
  }

  return {
    status: 500,
    message: "Unknown error",
  };
}
```

The most specialized error class should normally be checked first.

### 9.7 instanceof limitations

The instanceof operator has limitations.

An object reconstructed from JSON does not automatically regain its original class prototype.

```typescript
const original = new ApiError(
  "Not found",
  404
);

const restored: unknown = JSON.parse(
  JSON.stringify(original)
);
```

The restored value is not automatically an ApiError instance.

Additional considerations include:

- Objects created in different browser realms.
- Custom Symbol.hasInstance implementations.
- Prototype manipulation.
- Serialization across application boundaries.

For plain serialized data, structural validation and discriminants are often more appropriate.

### 9.8 The in operator

```typescript
type Developer = {
  username: string;
};

type Repository = {
  name: string;
  stars: number;
};

function getLabel(
  value: Developer | Repository
): string {
  if ("username" in value) {
    return value.username;
  }

  return value.name;
}
```

The in operator checks whether a property exists on an object or its prototype chain.

It does not require the property to be an own property.

### 9.9 The in operator and unknown values

Modern TypeScript supports narrowing objects containing previously unlisted properties.

```typescript
function getUsername(
  value: unknown
): string | null {
  if (
    typeof value === "object" &&
    value !== null &&
    "username" in value &&
    typeof value.username === "string"
  ) {
    return value.username;
  }

  return null;
}
```

The checks establish progressively stronger information.

First:

```typescript
object
```

Then a structure containing a username property.

Finally, a username property containing a string.

### 9.10 Optional properties and the in operator

```typescript
type Developer = {
  username: string;
  bio?: string;
};

type Organization = {
  name: string;
  bio?: string;
};

function describe(
  value: Developer | Organization
) {
  if ("bio" in value) {
    // Either variant may still be possible.
  }
}
```

Both variants contain an optional bio property.

Its presence does not distinguish the variants.

Optional properties can also participate in both the true and false branches of an in check.

Use a dedicated discriminant when reliable variant identification is required.

### 9.11 Own-property checking

```typescript
Object.hasOwn(value, "username");
```

Object.hasOwn checks whether the property belongs directly to the object.

Unlike the in operator, it excludes inherited properties.

However, its standard TypeScript return type is boolean, not a general type predicate.

Do not assume that Object.hasOwn automatically provides the same compiler narrowing as the in operator.

A targeted guard can combine both:

```typescript
function hasOwnUsername(
  value: unknown
): value is { username: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "username" in value &&
    Object.hasOwn(value, "username") &&
    typeof value.username === "string"
  );
}
```

This implementation is useful when own-property membership is part of the intended validation policy.

Object.hasOwn requires appropriate runtime and TypeScript library support.

### 9.12 Equality narrowing

```typescript
function process(
  value: string | number
) {
  if (value === "React") {
    // value: "React"
    return value.toUpperCase();
  }
}
```

Equality comparisons can narrow a broad primitive type to a particular literal.

They can also narrow overlapping unions.

```typescript
function compare(
  first: string | number,
  second: string | boolean
) {
  if (first === second) {
    // Both values are strings.
    return first.toUpperCase();
  }

  return null;
}
```

String is the only shared possible type between the two unions.

### 9.13 Nullish equality narrowing

```typescript
function normalize(
  value: string | null | undefined
): string {
  if (value == null) {
    return "";
  }

  return value.trim();
}
```

For ordinary application values, the loose comparison with null checks both null and undefined.

An explicit equivalent is:

```typescript
if (
  value === null ||
  value === undefined
) {
  return "";
}
```

The explicit version may be preferred when a project's linting conventions prohibit loose equality.

### 9.14 Truthiness narrowing

```typescript
function print(
  value: string | null
) {
  if (value) {
    console.log(value.toUpperCase());
  }
}
```

JavaScript evaluates the condition according to truthiness.

Common falsy values include:

- false.
- 0.
- -0.
- 0n.
- An empty string.
- null.
- undefined.
- NaN.

A truthiness check is appropriate when every falsy value should be treated as absent or unsuitable.

It is inappropriate when zero, false or an empty string has legitimate domain meaning.

### 9.15 Truthiness versus nullish checks

```typescript
const score: number | null = 0;
```

Truthiness:

```typescript
if (score) {
  // Does not execute.
}
```

Nullish check:

```typescript
if (score !== null) {
  // Executes.
}
```

The correct check depends on the business meaning of the value.

### 9.16 Nullish coalescing

```typescript
const displayScore = score ?? 0;
```

The nullish coalescing operator uses its fallback only when the left operand is null or undefined.

Compare:

```typescript
const value = 0;

const first = value || 100;
const second = value ?? 100;
```

Results:

```text
first: 100
second: 0
```

Nullish coalescing preserves valid falsy values.

It produces a fallback expression rather than necessarily narrowing the original variable in later statements.

### 9.17 Optional chaining

```typescript
interface Developer {
  profile?: {
    username: string;
  };
}
```

```typescript
const username =
  developer.profile?.username;
```

The expression returns undefined if profile is nullish.

It does not throw because profile is absent.

Optional chaining does not validate the complete object structure.

It also does not suppress every possible runtime exception, such as exceptions thrown by property getters.

### 9.18 Early-return narrowing

```typescript
function getDeveloperLabel(
  developer: Developer | null
): string {
  if (developer === null) {
    return "Unknown developer";
  }

  return developer.username;
}
```

Early returns eliminate invalid or irrelevant cases before the main operation.

This pattern is useful in:

- API Route Handlers.
- React components.
- Data adapters.
- Validation functions.
- Error handling.
- Reducers.

It often reduces deeply nested conditional logic.

### 9.19 Throw-based narrowing

```typescript
function getRequiredUsername(
  username: string | undefined
): string {
  if (username === undefined) {
    throw new Error("Username is required");
  }

  return username.trim();
}
```

The throw statement terminates normal execution of the invalid branch.

The compiler narrows username to string afterward.

Use this pattern when missing data represents a failure rather than a normal optional condition.

### 9.20 Discriminated union narrowing

```typescript
type Notification =
  | {
      type: "success";
      message: string;
    }
  | {
      type: "error";
      message: string;
      code: string;
    };
```

```typescript
function formatNotification(
  notification: Notification
): string {
  if (notification.type === "error") {
    return `${notification.code}: ${notification.message}`;
  }

  return notification.message;
}
```

The discriminant establishes the relationship between the variant and its associated properties.

See the Discriminated Unions article for detailed domain-modelling patterns.

### 9.21 Switch-based exhaustive narrowing

```typescript
function assertNever(value: never): never {
  throw new Error("Unhandled variant");
}
```

```typescript
type Theme =
  | "light"
  | "dark"
  | "system";
```

```typescript
function getThemeLabel(
  theme: Theme
): string {
  switch (theme) {
    case "light":
      return "Light mode";

    case "dark":
      return "Dark mode";

    case "system":
      return "System preference";

    default:
      return assertNever(theme);
  }
}
```

When all alternatives are handled, the remaining type is never.

If a new theme is introduced, TypeScript reports an error until the missing case is handled.

### 9.22 Assignment narrowing

```typescript
let value: string | number;

value = "React";

console.log(value.toUpperCase());

value = 100;

console.log(value.toFixed(2));
```

Assignments can change the observed type.

However, future assignments must remain compatible with the original declared type.

```typescript
// Compilation error.
value = true;
```

### 9.23 Narrowing with logical operators

```typescript
function normalize(value: unknown) {
  if (
    typeof value === "string" &&
    value.length > 0
  ) {
    return value.trim();
  }

  return null;
}
```

The right operand of the logical AND operator is evaluated only when the left operand is truthy.

TypeScript recognizes the type information established by the left operand.

The order of checks matters.

Incorrect:

```typescript
if (
  value.length > 0 &&
  typeof value === "string"
) {
  // Unsafe access occurs first.
}
```

### 9.24 Aliased conditions

Modern TypeScript can preserve certain narrowing relationships through constant aliases.

```typescript
function format(
  value: string | number
): string {
  const isString =
    typeof value === "string";

  if (isString) {
    return value.toUpperCase();
  }

  return value.toFixed(2);
}
```

The compiler can associate isString with the original condition.

This depends on the stability of the relevant bindings and the complexity of the control flow.

If the relationship is lost, use the condition directly or introduce a reusable type guard.

### 9.25 Custom type predicates

```typescript
function isDeveloper(
  value: unknown
): value is { username: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "username" in value &&
    typeof value.username === "string"
  );
}
```

Usage:

```typescript
function getLabel(
  value: unknown
): string {
  if (isDeveloper(value)) {
    return value.username;
  }

  return "Unknown";
}
```

The type predicate communicates the established structure to TypeScript.

The implementation is responsible for verifying that structure accurately.

### 9.26 Boolean functions versus type predicates

A boolean return type does not necessarily communicate a narrowing relationship.

```typescript
function isString(
  value: unknown
): boolean {
  return typeof value === "string";
}
```

Usage:

```typescript
if (isString(value)) {
  // value may remain unknown.
}
```

An explicit type predicate communicates the relationship.

```typescript
function isString(
  value: unknown
): value is string {
  return typeof value === "string";
}
```

Modern TypeScript can infer certain predicates when no explicit return annotation is supplied.

### 9.27 Inferred type predicates

TypeScript 5.5 introduced inferred type predicates for qualifying functions.

```typescript
const isString = (value: unknown) =>
  typeof value === "string";
```

TypeScript can infer:

```typescript
(value: unknown) => value is string
```

Another example:

```typescript
const values = [
  "React",
  undefined,
  "Vue",
];
```

```typescript
const definedValues = values.filter(
  value => value !== undefined
);
```

The inferred result is:

```typescript
string[]
```

Predicate inference generally requires:

- No explicit return type annotation.
- A single return expression or statement without implicit returns.
- No mutation of the parameter.
- A boolean expression tied to a narrowing condition.

Not every boolean-returning function qualifies.

### 9.28 Why filter(Boolean) is problematic

```typescript
const values = [
  0,
  10,
  null,
  undefined,
  20,
];
```

```typescript
const filtered = values.filter(Boolean);
```

Runtime result:

```typescript
[10, 20]
```

Zero has been removed.

Additionally, the standard Boolean function is not declared as a general non-nullish type predicate.

The resulting TypeScript type may retain null and undefined.

Preferred:

```typescript
const filtered = values.filter(
  value => value != null
);
```

Runtime result:

```typescript
[0, 10, 20]
```

Modern TypeScript can infer:

```typescript
number[]
```

### 9.29 Generic non-nullish type guard

```typescript
function isNonNullish<T>(
  value: T
): value is NonNullable<T> {
  return value !== null &&
    value !== undefined;
}
```

Usage:

```typescript
const names = [
  "React",
  null,
  "Vue",
  undefined,
];

const validNames = names.filter(
  isNonNullish
);
```

Result:

```typescript
string[]
```

Another example:

```typescript
const scores = [
  0,
  null,
  100,
  undefined,
];

const validScores = scores.filter(
  isNonNullish
);
```

Result:

```typescript
number[]
```

The generic type parameter allows the same guard to preserve the non-nullish portion of different input types.

### 9.30 Type predicates must describe both outcomes

Consider:

```typescript
function isSmallNumber(
  value: string | number
): value is number {
  return (
    typeof value === "number" &&
    Math.abs(value) < 10
  );
}
```

This predicate is misleading.

A true result establishes that value is a number.

However, a false result does not establish that value is a string.

The value could be the number 100.

```typescript
function process(
  value: string | number
) {
  if (isSmallNumber(value)) {
    return value.toFixed(2);
  }

  // TypeScript may treat value as string.
  return value.toUpperCase();
}
```

Calling process(100) can produce a runtime error.

Preferred:

```typescript
function process(
  value: string | number
) {
  if (typeof value === "number") {
    if (Math.abs(value) < 10) {
      return value.toFixed(2);
    }

    return String(value);
  }

  return value.toUpperCase();
}
```

Separate type identification from business-rule validation.

### 9.31 Assertion functions

```typescript
function assertString(
  value: unknown
): asserts value is string {
  if (typeof value !== "string") {
    throw new TypeError("Expected a string");
  }
}
```

Usage:

```typescript
function normalize(
  value: unknown
): string {
  assertString(value);

  return value.trim();
}
```

After assertString returns normally, TypeScript treats value as a string.

This is useful when invalid input should prevent the operation from continuing.

### 9.32 General assertion functions

```typescript
function invariant(
  condition: unknown,
  message: string
): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}
```

Usage:

```typescript
function getRequiredDeveloper(
  developer: Developer | null
): Developer {
  invariant(
    developer !== null,
    "Developer must exist"
  );

  return developer;
}
```

The assertion establishes that the supplied condition is truthy.

Avoid using a generic truthiness assertion when zero or false is valid.

### 9.33 Generic non-nullish assertion

```typescript
function assertNonNullish<T>(
  value: T,
  message = "Expected a non-nullish value"
): asserts value is NonNullable<T> {
  if (value == null) {
    throw new Error(message);
  }
}
```

Usage:

```typescript
function getUsername(
  username: string | null
): string {
  assertNonNullish(username);

  return username.trim();
}
```

The generic relationship preserves the original type while removing null and undefined.

### 9.34 Type guards versus assertion functions

| Characteristic | Type Guard | Assertion Function |
|---|---|---|
| Typical return annotation | value is T | asserts value is T |
| Normal return value | Boolean | No meaningful return value |
| Failure handling | Caller decides | Usually throws |
| Conditional branch required | Usually | No |
| Appropriate for optional data | Yes | Sometimes |
| Appropriate for required invariants | Yes | Particularly useful |
| Runtime validation automatic | No | No |

Both depend on correctly implemented runtime checks.

### 9.35 Generic narrowing

```typescript
function normalizeValue<T extends string | number>(
  value: T
): string {
  if (typeof value === "string") {
    return value.trim();
  }

  return value.toFixed(2);
}
```

TypeScript can narrow the runtime value within a generic function.

However, narrowing a value does not necessarily narrow every related generic type parameter or conditional return type.

Generic type relationships may require additional design.

### 9.36 Generic discriminant filtering

```typescript
type DiscoverResultType =
  DiscoverResult["type"];
```

```typescript
type ResultOf<
  TType extends DiscoverResultType
> = Extract<
  DiscoverResult,
  { type: TType }
>;
```

```typescript
function filterByType<
  TType extends DiscoverResultType
>(
  results: readonly DiscoverResult[],
  type: TType
): ResultOf<TType>[] {
  return results.filter(
    (result): result is ResultOf<TType> =>
      result.type === type
  );
}
```

Usage:

```typescript
const developers = filterByType(
  results,
  "developer"
);
```

The returned array contains the developer variant.

This pattern combines:

- Generics.
- Type predicates.
- Discriminated unions.
- Indexed access types.
- Extract.
- Array transformations.

### 9.37 Narrowing and closures

A narrowed value may be captured by a callback.

```typescript
function scheduleSearch(
  query: string | undefined
) {
  if (query === undefined) {
    return;
  }

  setTimeout(() => {
    console.log(query.trim());
  }, 400);
}
```

Because query is not reassigned, TypeScript can preserve the relevant narrowing in this example.

Mutable variables and mutable object properties introduce additional concerns.

```typescript
function scheduleSearch(
  options: { query?: string }
) {
  if (options.query !== undefined) {
    setTimeout(() => {
      // options.query may have changed.
      console.log(options.query?.trim());
    }, 400);
  }
}
```

A stable local binding can preserve the value established at scheduling time.

```typescript
function scheduleSearch(
  options: { query?: string }
) {
  const query = options.query;

  if (query === undefined) {
    return;
  }

  setTimeout(() => {
    console.log(query.trim());
  }, 400);
}
```

The local constant preserves the string value captured by the closure.

This connects type narrowing with closures and debouncing.

### 9.38 Narrowing and mutable object properties

```typescript
interface SearchOptions {
  query?: string;
}
```

```typescript
function process(options: SearchOptions) {
  if (options.query !== undefined) {
    options.query = undefined;

    // The previous narrowing is no longer valid.
  }
}
```

Assignments can invalidate established type information.

Prefer stable local values when subsequent processing depends on the original property.

### 9.39 Narrowing across asynchronous operations

```typescript
async function process(
  options: { username?: string }
) {
  const username = options.username;

  if (username === undefined) {
    return;
  }

  await performPreparation();

  return fetchDeveloper(username);
}
```

The stable string binding remains available after await.

A mutable property may change while the asynchronous operation is suspended.

TypeScript does not model every possible external mutation or side effect.

Do not assume that compiler acceptance proves a mutable property cannot change across asynchronous boundaries.

### 9.40 Narrowing across function calls

Consider:

```typescript
interface Session {
  token?: string;
}
```

```typescript
function clearSession(session: Session) {
  delete session.token;
}
```

```typescript
function process(session: Session) {
  if (session.token !== undefined) {
    clearSession(session);

    // The token has been removed at runtime.
  }
}
```

TypeScript does not generally invalidate all property narrowings after arbitrary function calls.

A function may mutate an object in ways the compiler does not fully track.

Safer approaches include:

- Avoiding unexpected mutation.
- Capturing stable local values.
- Revalidating properties after mutation.
- Using immutable domain models.

TypeScript's control-flow analysis is powerful but not a complete proof of runtime behavior.

### 9.41 Narrowing and destructuring

```typescript
type Result =
  | {
      success: true;
      payload: string;
    }
  | {
      success: false;
      payload: Error;
    };
```

```typescript
function handle(result: Result): string {
  const { success, payload } = result;

  if (success) {
    return payload.toUpperCase();
  }

  return payload.message;
}
```

Modern TypeScript preserves certain discriminant relationships when destructuring into stable bindings.

However, independently reassigning bindings or using rest destructuring may lose the relationship.

When narrowing becomes difficult, operate on the original object.

### 9.42 Narrowing in React conditional rendering

```tsx
interface Developer {
  username: string;
  avatarUrl: string;
}

interface DeveloperProfileProps {
  developer: Developer | null;
}
```

```tsx
function DeveloperProfile({
  developer,
}: DeveloperProfileProps) {
  if (developer === null) {
    return (
      <p>No developer selected.</p>
    );
  }

  return (
    <article className="rounded-lg border p-4">
      <h2 className="font-semibold">
        {developer.username}
      </h2>
    </article>
  );
}
```

The early return establishes that developer exists before the main rendering logic.

This avoids unnecessary non-null assertions.

### 9.43 Numeric conditions in JSX

Avoid:

```tsx
{repositories.length && (
  <RepositoryList repositories={repositories} />
)}
```

When the collection is empty, the expression evaluates to zero.

React can render that zero as text.

Preferred:

```tsx
{repositories.length > 0 && (
  <RepositoryList repositories={repositories} />
)}
```

This is primarily a JavaScript and React rendering concern, but it reinforces the importance of explicit boolean conditions.

### 9.44 Narrowing DOM event targets

React provides typed event handlers.

```tsx
import type { ChangeEvent } from "react";

function handleChange(
  event: ChangeEvent<HTMLInputElement>
) {
  console.log(event.currentTarget.value);
}
```

The event type establishes that currentTarget is an input element.

For general browser events, additional narrowing may be required.

```typescript
function handleClick(event: MouseEvent) {
  if (
    event.target instanceof HTMLButtonElement
  ) {
    console.log(event.target.disabled);
  }
}
```

Event target and currentTarget have different meanings.

Target identifies the originating event target.

CurrentTarget identifies the object whose listener is currently being invoked.

### 9.45 Narrowing React refs

```tsx
import { useRef } from "react";

function SearchInput() {
  const inputRef =
    useRef<HTMLInputElement>(null);

  function focusInput() {
    const input = inputRef.current;

    if (input !== null) {
      input.focus();
    }
  }

  return (
    <>
      <input ref={inputRef} />

      <button
        type="button"
        onClick={focusInput}
      >
        Focus search
      </button>
    </>
  );
}
```

The ref may be null before mounting or after unmounting.

Optional chaining is also appropriate when the operation is optional.

```typescript
inputRef.current?.focus();
```

### 9.46 Narrowing TanStack Query results

```tsx
function DeveloperRepositories({
  username,
}: {
  username: string;
}) {
  const query = useQuery({
    queryKey: ["repositories", username],

    queryFn: () =>
      fetchRepositories(username),
  });

  if (query.isPending) {
    return <p>Waiting for repositories...</p>;
  }

  if (query.isError) {
    return <p role="alert">Request failed.</p>;
  }

  return (
    <RepositoryList
      repositories={query.data}
    />
  );
}
```

The query result is narrowed through its state checks.

The example deliberately simplifies the UI.

A production implementation may also need to distinguish:

- Disabled queries.
- Paused requests.
- Initial loading.
- Background fetching.
- Refetch errors with retained data.
- Empty successful responses.

Pending does not necessarily mean a network request is actively executing.

### 9.47 Preserving data after a refetch error

```tsx
if (query.data !== undefined) {
  return (
    <>
      {query.isRefetchError && (
        <p role="alert">
          Unable to refresh. Showing previous data.
        </p>
      )}

      <RepositoryList
        repositories={query.data}
      />
    </>
  );
}

if (query.isError) {
  return <p role="alert">Unable to load data.</p>;
}

return <p>Waiting for data...</p>;
```

This approach checks data availability independently from the latest error state.

It is appropriate when previously loaded data should remain visible after a refresh failure.

### 9.48 Narrowing does not cross unrelated functions automatically

```typescript
function validate(value: unknown): boolean {
  return typeof value === "string";
}
```

```typescript
function process(value: unknown) {
  if (validate(value)) {
    // The explicit boolean return type
    // does not communicate a predicate.
  }
}
```

Use an appropriate type predicate:

```typescript
function validate(
  value: unknown
): value is string {
  return typeof value === "string";
}
```

Alternatively, use an inferred predicate when supported.

### 9.49 Runtime validation with Zod

```typescript
import { z } from "zod";

const repositorySchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  stars: z.number().int().nonnegative(),
});
```

```typescript
type Repository =
  z.infer<typeof repositorySchema>;
```

```typescript
function parseRepository(
  raw: unknown
): Repository {
  return repositorySchema.parse(raw);
}
```

Zod validates the runtime data and returns the validated output.

Unlike a type assertion, this can reject malformed input.

### 9.50 Narrowing Zod safeParse results

```typescript
const parsed =
  repositorySchema.safeParse(rawData);

if (!parsed.success) {
  console.error(parsed.error.issues);

  return null;
}

return parsed.data;
```

The success discriminant identifies the available properties.

Zod performs runtime validation.

TypeScript performs compile-time narrowing of the returned result.

These are separate but complementary mechanisms.

### 9.51 Generic schema-based parsing

```typescript
async function fetchValidated<T>(
  url: string,
  schema: z.ZodType<T>
): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status}`
    );
  }

  const raw: unknown = await response.json();

  return schema.parse(raw);
}
```

Usage:

```typescript
const repository = await fetchValidated(
  "/api/repository/1",
  repositorySchema
);
```

The generic parameter preserves the schema's output type.

The schema establishes runtime validity.

This combines generics, error handling, asynchronous programming and runtime validation.

### 9.52 Narrowing versus type assertion

Narrowing:

```typescript
if (typeof value === "string") {
  value.toUpperCase();
}
```

Assertion:

```typescript
(value as string).toUpperCase();
```

The first establishes runtime evidence.

The second instructs TypeScript to treat the value as a string.

A type assertion may be appropriate when the developer has reliable information the compiler cannot express.

It should not replace validation of unknown data.

### 9.53 Narrowing versus satisfies

```typescript
const developer = {
  username: "octocat",
} satisfies Developer;
```

The satisfies operator verifies compatibility with a target type while preserving useful inferred type information.

It does not validate runtime data.

It also does not act as a general control-flow type guard.

Use satisfies for:

- Configuration objects.
- Test fixtures.
- Known domain objects.
- Typed registries.

Use narrowing and runtime validation for values whose actual types are uncertain.

### 9.54 Narrowing versus type conversion

```typescript
const value = "100";
```

Narrowing:

```typescript
if (typeof value === "string") {
  // value remains a string.
}
```

Conversion:

```typescript
const number = Number(value);
```

Validation:

```typescript
if (Number.isFinite(number)) {
  // number satisfies a finite-number rule.
}
```

These are three different operations.

Type narrowing identifies a more specific type.

Conversion creates a value of another type.

Validation establishes whether a value satisfies requirements.

---

## 10. Execution Flow

### 10.1 Basic type narrowing

```mermaid
flowchart TD
    A[Receive string or number] --> B{typeof value is string?}
    B -->|Yes| C[Narrow to string]
    B -->|No| D[Narrow to number]
    C --> E[Perform string operation]
    D --> F[Perform numeric operation]
```

### 10.2 Progressive narrowing of unknown data

```mermaid
flowchart TD
    A[Unknown value] --> B{Non-null object?}
    B -->|No| F[Reject value]
    B -->|Yes| C{Username property exists?}
    C -->|No| F
    C -->|Yes| D{Username is string?}
    D -->|No| F
    D -->|Yes| E[Access username safely]
```

### 10.3 Control-flow analysis with early returns

```mermaid
flowchart TD
    A[String or number or null] --> B{Value is null?}
    B -->|Yes| C[Return fallback]
    B -->|No| D[String or number]
    D --> E{Value is number?}
    E -->|Yes| F[Convert number]
    E -->|No| G[String remains]
    G --> H[Trim string]
```

### 10.4 Custom type predicate

```mermaid
flowchart TD
    A[Unknown value] --> B[Call type predicate]
    B --> C{Runtime condition}
    C -->|True| D[Known target type]
    C -->|False| E[Target type not established]
    D --> F[Perform safe operation]
    E --> G[Alternative handling]
```

### 10.5 Assertion function

```mermaid
flowchart TD
    A[Receive uncertain value] --> B[Call assertion function]
    B --> C{Assertion condition valid?}
    C -->|No| D[Throw error]
    C -->|Yes| E[Return normally]
    E --> F[TypeScript establishes asserted type]
    F --> G[Continue operation]
```

### 10.6 Runtime validation and compile-time narrowing

```mermaid
flowchart TD
    A[External API response] --> B[Parse JSON as unknown]
    B --> C[Zod safeParse]
    C --> D{Success discriminant}
    D -->|True| E[Validated data]
    D -->|False| F[Validation error]
    E --> G[Domain logic]
    F --> H[Error handling]
```

### 10.7 Error classification

```mermaid
flowchart TD
    A[Caught unknown error] --> B{Specialized API error?}
    B -->|Yes| C[Access status and code]
    B -->|No| D{General Error instance?}
    D -->|Yes| E[Handle general error]
    D -->|No| F[Handle unknown thrown value]
```

### 10.8 Query result rendering

```mermaid
flowchart TD
    A[Query result] --> B{Data available?}
    B -->|Yes| C[Render data]
    C --> D{Refetch error?}
    D -->|Yes| E[Show refresh warning]
    D -->|No| F[Normal data presentation]
    B -->|No| G{Query error?}
    G -->|Yes| H[Render initial error]
    G -->|No| I[Render pending state]
```

The exact rendering policy should follow the feature's requirements.

---

## 11. When Not to Use Type Narrowing

### 11.1 The value already has the required type

```typescript
function formatName(name: string) {
  return name.trim();
}
```

An additional typeof check is usually unnecessary when the function receives trusted internal data conforming to its contract.

### 11.2 Runtime schemas are more appropriate

Manually checking every property of a complex API response can become difficult to maintain.

Instead of numerous nested checks, consider a reusable runtime schema.

### 11.3 The domain model is unnecessarily broad

If every consumer repeatedly narrows the same value, the architecture may be exposing a type that is broader than necessary.

For example, a DeveloperCard should receive Developer data rather than an entire DiscoverResult union when the parent has already selected the developer variant.

### 11.4 The condition represents a business rule rather than a type

```typescript
function isPopular(stars: number): boolean {
  return stars >= 100;
}
```

This is a business predicate.

It does not need to become a TypeScript type predicate.

### 11.5 Optional access is sufficient

```typescript
inputRef.current?.focus();
```

A full conditional branch may be unnecessary when the operation should simply be skipped if the value is absent.

### 11.6 A validated boundary already establishes the domain model

Once an external payload has been validated and normalized, downstream functions can generally operate on the trusted domain type.

Repeatedly validating the same complete object at every internal function may introduce unnecessary complexity.

Revalidate when crossing another trust boundary or when the data may have changed.

---

## 12. Architectural Alternatives

| Approach | Appropriate Use |
|---|---|
| Built-in type guard | Simple runtime type distinction |
| Custom type predicate | Reusable narrowing condition |
| Assertion function | Required invariant |
| Discriminated union | Known alternative domain structures |
| Runtime schema | Complex or untrusted external data |
| Adapter | Normalize external data into trusted models |
| Optional chaining | Optional property access |
| Nullish coalescing | Default for missing values |
| Type assertion | Reliable information unavailable to compiler |
| Separate component types | Avoid unnecessarily broad component contracts |

### 12.1 Type guards versus runtime schemas

A small guard:

```typescript
function isString(
  value: unknown
): value is string {
  return typeof value === "string";
}
```

A runtime schema:

```typescript
const schema = z.string();
```

Both can establish that a value is a string.

A schema becomes more valuable when the data includes:

- Nested objects.
- Multiple required fields.
- Arrays.
- Discriminated unions.
- Numeric constraints.
- Transformations.
- Detailed validation errors.

### 12.2 Narrowing at the boundary

A useful architecture is:

```text
Untrusted external data
        |
Runtime validation
        |
Response normalization
        |
Trusted domain model
        |
Application logic
        |
UI rendering
```

The boundary establishes a reliable internal contract.

Consumers should not need to understand every possible external response shape.

### 12.3 Narrowing versus defensive programming

Type narrowing improves compile-time safety.

Defensive programming considers runtime failure scenarios more broadly.

For example:

```typescript
if (typeof value === "number") {
  // Type established.
}
```

A defensive implementation may also require:

```typescript
Number.isFinite(value)
```

and appropriate range validation.

### 12.4 Returning fallback values versus throwing errors

Use fallback values when missing data is expected and recoverable.

```typescript
return username ?? "Unknown";
```

Throw when a required invariant is violated.

```typescript
if (username === undefined) {
  throw new Error("Username is required");
}
```

Return structured validation results when the caller needs to decide how to handle expected failures.

The correct approach depends on the application's error-handling conventions.

---

## 13. Trade-offs and Limitations

### Advantages

- Safer property access.
- Reduced runtime type-related failures.
- Improved IDE autocomplete.
- More explicit handling of missing values.
- Reduced dependence on assertions.
- Better error classification.
- Safer API consumption.
- Improved domain modelling.
- Better integration with runtime validation.
- More maintainable conditional rendering.

### Limitations

- TypeScript cannot validate arbitrary runtime data automatically.
- Custom predicates can be implemented incorrectly.
- Assertions can establish false assumptions.
- Complex control flow may lose type information.
- Mutable objects can invalidate earlier assumptions.
- Type narrowing does not enforce business rules.
- Generic type relationships may remain difficult to express.
- Compiler analysis does not model every possible side effect.
- Repeated defensive checks can increase code complexity.

### 13.1 Security considerations

A type guard is not an authorization mechanism.

```typescript
if (user.role === "admin") {
  // The value has an admin discriminant.
}
```

This does not establish that the current user is authorized to perform an administrative operation.

Authorization must be based on trusted server-side identity and permissions.

Similarly:

```typescript
typeof url === "string"
```

does not establish that the URL uses a safe protocol.

Type checks, domain validation, sanitization, authentication and authorization solve different problems.

### 13.2 Accessibility considerations

Type narrowing can support appropriate rendering of:

- Loading states.
- Error messages.
- Empty states.
- Successful data.
- Disabled controls.
- Different semantic component variants.

However, the narrowed type does not guarantee accessible markup.

Accessibility requires deliberate semantic HTML, focus management, keyboard support and appropriate status announcements.

### 13.3 Maintainability considerations

Prefer reusable guards when the same meaningful condition occurs throughout the application.

Avoid creating a generic abstraction for every simple typeof or null check.

The abstraction should reduce duplication or improve domain clarity.

---

## 14. Performance Considerations

### 14.1 Compile-time analysis

TypeScript's control-flow analysis occurs during compilation or type checking.

The narrowed types themselves do not exist in the generated JavaScript.

### 14.2 Runtime guards

Runtime checks remain ordinary JavaScript operations.

```typescript
typeof value === "string"
```

```typescript
value instanceof Error
```

```typescript
result.type === "developer"
```

For ordinary application logic, these checks are generally inexpensive.

The actual cost depends on the runtime and the operation being performed.

### 14.3 Collection filtering

```typescript
const valid = values.filter(
  value => value != null
);
```

For a dense collection containing n elements:

- Time complexity is O(n).
- Additional output space is O(k), where k is the number of retained elements.

The narrowing information does not change the filtering algorithm.

### 14.4 Nested object validation

A custom guard that validates nested collections must inspect the relevant elements.

For example:

```typescript
Array.from(value).every(
  item => typeof item === "string"
);
```

This implementation creates an additional array and validates its elements.

The overall time and additional array space are O(n).

If dense-array input is guaranteed, every can be used directly without the additional copy.

For unknown arrays where sparse holes must be rejected, use an appropriate validation strategy.

### 14.5 Repeated validation

Avoid repeatedly parsing the same complete validated payload without a reason.

```typescript
const validated =
  repositorySchema.parse(rawData);
```

Once the domain boundary has established the model, downstream functions can generally consume the validated value.

Repeated validation may still be justified when data is mutable or crosses another trust boundary.

### 14.6 React rendering

Type narrowing does not automatically prevent React re-renders.

A conditional check can avoid rendering a component whose required data is absent.

However, rendering performance still depends on:

- State ownership.
- Component boundaries.
- Reference identity.
- Memoization.
- List size.
- Rendering complexity.

### 14.7 Large datasets

For SportMetrics, validating or filtering hundreds of thousands of records in the browser may be inappropriate.

Consider:

- Database constraints.
- Server-side validation.
- ETL validation.
- Pagination.
- Aggregation.
- Indexed queries.
- Streaming or chunked processing.

Type-safe frontend models do not replace efficient data-processing architecture.

### 14.8 Optimization principle

Choose correct and readable narrowing mechanisms first.

Measure validation and transformation costs before introducing performance-oriented complexity.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Null is reported as an object

```typescript
typeof null === "object";
```

Always consider null when narrowing unknown objects.

### 15.2 Arrays are objects

```typescript
typeof [] === "object";
```

Use Array.isArray when array identity matters.

### 15.3 NaN is a number

```typescript
typeof NaN === "number";
```

Use Number.isNaN or Number.isFinite when numeric validity matters.

### 15.4 Infinity is a number

```typescript
typeof Infinity === "number";
```

A number type does not establish finiteness.

### 15.5 Zero is falsy

```typescript
Boolean(0); // false
```

Avoid truthiness checks when zero is valid.

### 15.6 Empty strings are falsy

```typescript
Boolean(""); // false
```

An empty string may be valid input or a meaningful application state.

### 15.7 False is a legitimate boolean value

```typescript
const enabled: boolean | undefined = false;
```

Avoid:

```typescript
if (enabled) {
  // Only handles true.
}
```

Use:

```typescript
if (enabled !== undefined) {
  // Handles both true and false.
}
```

### 15.8 Property existence does not imply a defined value

```typescript
const value = {
  username: undefined,
};

"username" in value; // true
```

Validate the property's value separately.

### 15.9 Inherited properties

```typescript
const value = Object.create({
  username: "inherited",
});

"username" in value; // true
```

Use own-property checking when inherited properties should not satisfy the contract.

### 15.10 Empty arrays and every

```typescript
[].every(
  value => typeof value === "string"
); // true
```

An empty array satisfies the condition that every element is a string.

If the domain requires at least one element, validate the collection length separately.

### 15.11 Sparse arrays

```typescript
const values = new Array(3);

values.every(
  value => typeof value === "string"
); // true
```

Array.prototype.every skips missing array slots.

A validator must account for sparse arrays when they are possible.

### 15.12 Incorrect custom predicates

A declared predicate may provide incorrect information to the compiler.

Test both true and false outcomes.

Include values near the boundaries of the intended condition.

### 15.13 Class identity across serialization

JSON serialization does not preserve ordinary class prototypes.

An error reconstructed from JSON may fail an instanceof Error check.

Use structured error contracts across network boundaries.

### 15.14 Cross-realm objects

Objects created in another browser realm may have different constructor identities.

Array.isArray is generally more reliable than instanceof Array for identifying arrays across realms.

### 15.15 Mutation after narrowing

A property may change after a successful check.

Capture stable local values or revalidate when mutation is possible.

### 15.16 Asynchronous suspension

An await expression allows other asynchronous work to occur before execution resumes.

Mutable shared data may change during that period.

Compiler narrowing does not automatically establish concurrency safety.

### 15.17 Unsupported discriminants

An external response may contain a variant unknown to the current application version.

Runtime schemas should define whether unsupported variants are rejected, ignored or handled through a compatibility policy.

### 15.18 Type assertions bypassing validation

```typescript
const developer =
  rawData as Developer;
```

The runtime value remains unchanged.

Malformed data may still reach application logic.

### 15.19 Non-null assertions bypassing checks

```typescript
const username = developer!.username;
```

The assertion is removed during JavaScript generation.

If developer is null or undefined, runtime failure remains possible.

### 15.20 Numeric conversion surprises

```typescript
Number("");     // 0
Number("   ");  // 0
Number(null);   // 0
Number("abc");  // NaN
```

Validate input before conversion when these coercions are undesirable.

### 15.21 Property getters

A property access can execute a getter.

A getter may throw, return different values or perform side effects.

Type narrowing does not guarantee that repeated property accesses produce the same result.

Prefer validated plain-data structures at application boundaries.

### 15.22 Optional chaining is not error handling

```typescript
value?.method();
```

This handles a nullish value.

It does not catch an exception thrown by method.

If method itself is optional, a separate optional call may be required:

```typescript
value?.method?.();
```

### 15.23 Query data and error coexistence

A background refetch can fail while previously retrieved data remains available.

Render according to the application's desired data-retention policy rather than assuming error implies missing data.

---

## 16. Debugging and Troubleshooting

| Symptom | Possible Cause | Resolution |
|---|---|---|
| Object is possibly null | Missing null check | Narrow before property access |
| Property does not exist on unknown | Unvalidated value | Use a guard or schema |
| Property does not exist on union | Variant not identified | Check discriminant |
| Value is possibly undefined | Optional data or incomplete state | Establish availability |
| Type remains unknown after helper call | Helper returns boolean | Use a type predicate |
| Filter result retains undefined | Predicate not inferred | Use an explicit or qualifying inferred predicate |
| Zero disappears from results | Truthiness filtering | Use nullish filtering |
| instanceof unexpectedly fails | Prototype or realm mismatch | Use appropriate structural validation |
| Narrowing disappears in callback | Mutable captured value | Capture a stable local binding |
| Runtime error despite successful compilation | Unsafe assertion or predicate | Validate actual runtime data |
| Argument is not assignable to never | Unhandled union variant | Implement missing branch |

### 16.1 Inspect the declared type

Hover over the variable in the IDE.

```typescript
function process(value: string | number) {
  // Inspect value here.
}
```

Expected declared type:

```typescript
string | number
```

### 16.2 Inspect the narrowed type

```typescript
function process(value: string | number) {
  if (typeof value === "string") {
    // Hover over value here.
    return value.toUpperCase();
  }

  // Hover over value here.
  return value.toFixed(2);
}
```

The IDE should display the type established at each point.

### 16.3 Inspect the runtime value

Use a breakpoint to inspect:

```typescript
value
```

```typescript
typeof value
```

```typescript
Array.isArray(value)
```

```typescript
value instanceof Error
```

These expressions help distinguish actual runtime information from TypeScript's inferred type.

### 16.4 Investigate failed type predicates

Consider:

```typescript
if (isDeveloper(rawData)) {
  // Unexpected runtime failure.
}
```

Set a breakpoint inside isDeveloper.

Inspect:

- The original value.
- Each conditional expression.
- The returned boolean.
- Required properties.
- Property value types.

Determine whether the predicate accurately establishes the declared structure.

### 16.5 Investigate Zod failures

```typescript
const parsed = schema.safeParse(rawData);

if (!parsed.success) {
  console.error(parsed.error.issues);
}
```

Inspect the validation issue paths and expected values.

Avoid logging sensitive raw payloads in production.

### 16.6 Investigate asynchronous narrowing

When a narrowed value is used after await or inside a callback, inspect whether:

- The variable was reassigned.
- The object property was mutated.
- A closure captured an earlier value.
- A newer React render created a different state snapshot.
- The operation is processing an obsolete request.

Type narrowing and stale closures are related but distinct concerns.

### 16.7 Investigate TypeScript configuration

Run:

```bash
npx tsc --noEmit
```

Inspect the project's TypeScript configuration.

Relevant options include:

```json
{
  "compilerOptions": {
    "strict": true,
    "useUnknownInCatchVariables": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

The last two options are additional strictness options and are not automatically enabled by strict.

Do not change an existing project's compiler settings without evaluating the migration impact.

### 16.8 Recommended debugging workflow

1. Identify the declared type.
2. Identify all possible alternatives.
3. Inspect the actual runtime value.
4. Identify the intended narrowing condition.
5. Inspect the narrowed type in the IDE.
6. Check for mutation or asynchronous boundaries.
7. Verify that custom predicates are accurate.
8. Verify external data at the runtime boundary.
9. Correct the condition or domain model.
10. Add a regression test.

---

## 17. Automated Testing

Type narrowing should be verified through runtime behavior tests and compile-time type tests.

The following examples use Vitest.

### 17.1 Testing primitive guards

```typescript
import {
  describe,
  expect,
  it,
} from "vitest";

function isString(
  value: unknown
): value is string {
  return typeof value === "string";
}
```

```typescript
describe("isString", () => {
  it("accepts a string", () => {
    expect(isString("React")).toBe(true);
  });

  it("accepts an empty string", () => {
    expect(isString("")).toBe(true);
  });

  it("rejects a number", () => {
    expect(isString(100)).toBe(false);
  });

  it("rejects null", () => {
    expect(isString(null)).toBe(false);
  });
});
```

The empty-string test distinguishes type identification from truthiness.

### 17.2 Parameterized type guard testing

```typescript
describe("isString", () => {
  it.each([
    ["React", true],
    ["", true],
    [100, false],
    [0, false],
    [null, false],
    [undefined, false],
    [true, false],
    [{}, false],
    [[], false],
  ])(
    "classifies %j correctly",
    (value, expected) => {
      expect(isString(value)).toBe(expected);
    }
  );
});
```

Parameterized tests provide consistent coverage across representative input categories.

### 17.3 Testing non-nullish guards

```typescript
describe("isNonNullish", () => {
  it.each([
    0,
    false,
    "",
    NaN,
    "React",
  ])("preserves %j", value => {
    expect(isNonNullish(value)).toBe(true);
  });

  it.each([
    null,
    undefined,
  ])("rejects %j", value => {
    expect(isNonNullish(value)).toBe(false);
  });
});
```

These tests verify that the guard removes only null and undefined.

### 17.4 Testing collection filtering

```typescript
describe("non-nullish filtering", () => {
  it("preserves valid zero values", () => {
    const values = [
      0,
      null,
      25,
      undefined,
      50,
    ];

    expect(
      values.filter(isNonNullish)
    ).toEqual([0, 25, 50]);
  });

  it("handles an empty collection", () => {
    expect(
      [].filter(isNonNullish)
    ).toEqual([]);
  });
});
```

### 17.5 Testing object type guards

```typescript
describe("isDeveloper", () => {
  it("accepts a valid developer", () => {
    expect(
      isDeveloper({
        username: "octocat",
      })
    ).toBe(true);
  });

  it("rejects a missing username", () => {
    expect(isDeveloper({})).toBe(false);
  });

  it("rejects an invalid username type", () => {
    expect(
      isDeveloper({
        username: 123,
      })
    ).toBe(false);
  });

  it("rejects null", () => {
    expect(isDeveloper(null)).toBe(false);
  });

  it("rejects primitive values", () => {
    expect(isDeveloper("octocat")).toBe(false);
  });
});
```

The tests correspond to the guard's declared structural contract.

Additional tests should cover inherited properties if own-property membership is required.

### 17.6 Testing array guards

```typescript
describe("isStringArray", () => {
  it("accepts string arrays", () => {
    expect(
      isStringArray(["React", "Vue"])
    ).toBe(true);
  });

  it("accepts an empty array", () => {
    expect(isStringArray([])).toBe(true);
  });

  it("rejects mixed arrays", () => {
    expect(
      isStringArray(["React", 100])
    ).toBe(false);
  });

  it("rejects sparse arrays", () => {
    expect(
      isStringArray(new Array(3))
    ).toBe(false);
  });

  it("rejects non-array values", () => {
    expect(
      isStringArray("React")
    ).toBe(false);
  });
});
```

### 17.7 Testing assertion functions

```typescript
describe("assertString", () => {
  it("accepts valid strings", () => {
    expect(() => {
      assertString("React");
    }).not.toThrow();
  });

  it("rejects invalid values", () => {
    expect(() => {
      assertString(100);
    }).toThrow(TypeError);
  });
});
```

### 17.8 Testing generic assertions

```typescript
describe("assertNonNullish", () => {
  it.each([
    0,
    false,
    "",
  ])("accepts %j", value => {
    expect(() => {
      assertNonNullish(value);
    }).not.toThrow();
  });

  it.each([
    null,
    undefined,
  ])("rejects %j", value => {
    expect(() => {
      assertNonNullish(value);
    }).toThrow();
  });
});
```

### 17.9 Testing error classification

```typescript
describe("classifyError", () => {
  it("classifies a known upstream error", () => {
    const error = new DiscoverUpstreamError(
      "Service unavailable",
      503,
      "UPSTREAM_UNAVAILABLE"
    );

    expect(classifyError(error)).toEqual({
      status: 503,
      code: "UPSTREAM_UNAVAILABLE",
    });
  });

  it("classifies a general Error", () => {
    expect(
      classifyError(new Error("Unexpected"))
    ).toEqual({
      status: 500,
      code: "INTERNAL_ERROR",
    });
  });

  it("handles non-Error thrown values", () => {
    expect(
      classifyError("Unexpected failure")
    ).toEqual({
      status: 500,
      code: "INTERNAL_ERROR",
    });
  });
});
```

### 17.10 Testing coordinate parsing

```typescript
describe("parseCoordinate", () => {
  it.each([
    ["0", 0],
    ["90", 90],
    ["-90", -90],
    ["38.8951", 38.8951],
  ])(
    "accepts latitude %s",
    (input, expected) => {
      expect(
        parseCoordinate(input, -90, 90)
      ).toBe(expected);
    }
  );

  it.each([
    null,
    "",
    "   ",
    "abc",
    "NaN",
    "Infinity",
    "90.01",
    "-90.01",
  ])(
    "rejects latitude %j",
    input => {
      expect(
        parseCoordinate(input, -90, 90)
      ).toBeNull();
    }
  );
});
```

These tests combine type narrowing, numeric conversion, equivalence partitioning and boundary-value analysis.

### 17.11 Testing pagination cursor validation

```typescript
describe("getNextPage", () => {
  it("accepts a progressing cursor", () => {
    expect(
      getNextPage("3", 2)
    ).toBe(3);
  });

  it.each([
    null,
    undefined,
    "",
    "abc",
    "2",
    "1",
    "-1",
    "2.5",
    "9007199254740992",
  ])(
    "rejects cursor %j",
    cursor => {
      expect(
        getNextPage(cursor, 2)
      ).toBeUndefined();
    }
  );
});
```

### 17.12 Testing Zod validation

```typescript
describe("repositorySchema", () => {
  it("accepts a valid repository", () => {
    const parsed = repositorySchema.safeParse({
      id: 1,
      name: "signalboard",
      stars: 0,
    });

    expect(parsed.success).toBe(true);

    if (!parsed.success) {
      throw new Error("Expected valid data");
    }

    expect(parsed.data.stars).toBe(0);
  });

  it("rejects an invalid stars type", () => {
    const parsed = repositorySchema.safeParse({
      id: 1,
      name: "signalboard",
      stars: "100",
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects negative stars", () => {
    const parsed = repositorySchema.safeParse({
      id: 1,
      name: "signalboard",
      stars: -1,
    });

    expect(parsed.success).toBe(false);
  });
});
```

### 17.13 Compile-time narrowing tests

```typescript
import { expectTypeOf } from "vitest";

function verifyNarrowing(
  value: string | number
) {
  if (typeof value === "string") {
    expectTypeOf(value)
      .toEqualTypeOf<string>();
  } else {
    expectTypeOf(value)
      .toEqualTypeOf<number>();
  }
}
```

This verifies the expected type information inside each branch.

A TypeScript type-checking process must evaluate the assertions.

An ordinary transpile-only runtime test run does not independently verify these type relationships.

### 17.14 Testing inferred predicates

```typescript
const values = [
  "React",
  undefined,
  "Vue",
];

const filtered = values.filter(
  value => value !== undefined
);

expectTypeOf(filtered)
  .toEqualTypeOf<string[]>();
```

This example assumes a TypeScript version supporting inferred type predicates.

### 17.15 Testing generic predicates

```typescript
const values = [
  0,
  null,
  100,
  undefined,
];

const filtered = values.filter(
  isNonNullish
);

expectTypeOf(filtered)
  .toEqualTypeOf<number[]>();
```

The runtime behavior and inferred output type should both be verified.

### 17.16 Testing assertion-based narrowing

```typescript
function verifyAssertion(
  value: unknown
) {
  assertString(value);

  expectTypeOf(value)
    .toEqualTypeOf<string>();
}
```

The assertion function establishes the type after returning normally.

### 17.17 Negative type testing

```typescript
function verifyUnknown(value: unknown) {
  // @ts-expect-error: unknown is not narrowed.
  value.toUpperCase();
}
```

Another example:

```typescript
function verifyNullable(
  value: string | null
) {
  // @ts-expect-error: value may be null.
  value.trim();
}
```

Negative type tests verify that unsafe operations are rejected.

Keep these examples in dedicated type-test files where appropriate, rather than executing deliberately invalid operations in runtime tests.

### 17.18 Testing React conditional rendering

```tsx
import {
  render,
  screen,
} from "@testing-library/react";
```

```tsx
describe("DeveloperProfile", () => {
  it("renders the empty state", () => {
    render(
      <DeveloperProfile developer={null} />
    );

    expect(
      screen.getByText("No developer selected.")
    ).toBeInTheDocument();
  });

  it("renders developer information", () => {
    render(
      <DeveloperProfile
        developer={{
          username: "octocat",
          avatarUrl: "https://example.com/avatar.png",
        }}
      />
    );

    expect(
      screen.getByRole("heading", {
        name: "octocat",
      })
    ).toBeInTheDocument();
  });
});
```

The test assumes React Testing Library and jest-dom matchers are configured.

### 17.19 Regression testing truthiness failures

Suppose an analytics feature accidentally removes zero measurements.

A regression test can protect against recurrence.

```typescript
function getValidMeasurements(
  values: readonly (number | null)[]
): number[] {
  return values.filter(
    value => value !== null
  );
}
```

```typescript
it("retains zero-valued measurements", () => {
  expect(
    getValidMeasurements([
      0,
      null,
      25,
    ])
  ).toEqual([0, 25]);
});
```

The test documents the business meaning of zero.

### 17.20 Recommended testing strategy

| Test Category | Responsibility |
|---|---|
| Unit tests | Guard and assertion behavior |
| Parameterized tests | Representative input categories |
| Boundary tests | Numeric and domain limits |
| Negative tests | Invalid runtime values |
| Type tests | Compile-time narrowing |
| Negative type tests | Rejection of unsafe operations |
| Schema tests | External data validity |
| Component tests | Conditional rendering |
| Regression tests | Previously identified narrowing failures |
| Integration tests | Validated data flow across boundaries |

### 17.21 Running verification

Runtime tests:

```bash
npx vitest run
```

TypeScript verification:

```bash
npx tsc --noEmit
```

Vitest type checking, when configured:

```bash
npx vitest --typecheck
```

Runtime and compile-time verification solve different problems.

A professional TypeScript application benefits from both.

---

## 18. Professional Use Cases

### 18.1 Enterprise employee directory

Employee information may contain optional contact details.

```typescript
interface Employee {
  name: string;
  email: string | null;
}
```

```typescript
function getContactLabel(
  employee: Employee
): string {
  if (employee.email === null) {
    return "Email unavailable";
  }

  return employee.email;
}
```

The null check establishes the availability of the contact information.

### 18.2 E-commerce product pricing

```typescript
interface Product {
  price: number;
  discountPrice: number | null;
}
```

```typescript
function getEffectivePrice(
  product: Product
): number {
  return product.discountPrice ??
    product.price;
}
```

A zero-valued promotional price is preserved.

Using the logical OR operator could incorrectly replace it.

### 18.3 Financial dashboards

```typescript
function formatBalance(
  balance: number | null
): string {
  if (balance === null) {
    return "Unavailable";
  }

  if (!Number.isFinite(balance)) {
    return "Invalid balance";
  }

  return balance.toFixed(2);
}
```

Zero is a valid financial value.

Missing information and invalid measurements must be distinguished.

### 18.4 Form validation

```typescript
function normalizeFormValue(
  value: FormDataEntryValue | null
): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();

  return normalized.length > 0
    ? normalized
    : null;
}
```

FormData values may be strings, files or null.

The function identifies the appropriate runtime type before normalization.

### 18.5 File uploads

```typescript
function isAcceptableFile(
  value: FormDataEntryValue | null
): value is File {
  return value instanceof File;
}
```

The check identifies a File instance in a compatible runtime.

File size, actual content, permitted formats and security requirements require separate validation.

A file's declared MIME type alone is not a reliable security guarantee.

### 18.6 API client libraries

An API client can receive unknown errors and classify them into domain-specific error categories.

This allows consumers to distinguish:

- Validation failures.
- Authentication failures.
- Authorization failures.
- Rate-limit failures.
- Transient upstream failures.
- Unexpected internal failures.

The classification should preserve useful information without exposing sensitive internal details.

### 18.7 WebSocket communication

```typescript
const raw: unknown = JSON.parse(message.data);

const parsed = messageSchema.safeParse(raw);

if (!parsed.success) {
  return;
}

switch (parsed.data.type) {
  case "notification":
    handleNotification(parsed.data);
    break;

  case "update":
    handleUpdate(parsed.data);
    break;
}
```

This combines runtime validation and discriminated union narrowing.

The example assumes a text-based message protocol and valid JSON syntax; production code must also handle malformed JSON and other supported message formats.

### 18.8 Configuration-driven dashboards

A dashboard may receive several widget configurations.

Discriminant narrowing allows each configuration to be passed to its specialized renderer.

Runtime validation establishes whether externally supplied configurations are supported.

### 18.9 Browser storage

Stored preferences should be parsed as unknown data and validated before being applied.

The application must distinguish:

- Missing values.
- Malformed JSON.
- Unsupported versions.
- Invalid domain values.
- Successfully validated preferences.

### 18.10 SportMetrics — missing statistical measurements

Consider:

```typescript
interface PlayerStatistics {
  playerId: string;
  points: number | null;
}
```

```typescript
function getAvailablePoints(
  players: readonly PlayerStatistics[]
): number[] {
  return players
    .map(player => player.points)
    .filter(isNonNullish);
}
```

A player scoring zero points should not be excluded merely because zero is falsy.

A null measurement may represent missing data.

These values have different statistical meanings.

### 18.11 SportMetrics — calculating averages

```typescript
function calculateAverage(
  values: readonly (number | null)[]
): number | null {
  const valid = values.filter(
    (value): value is number =>
      value !== null
  );

  if (valid.length === 0) {
    return null;
  }

  const total = valid.reduce(
    (sum, value) => sum + value,
    0
  );

  return total / valid.length;
}
```

This implementation assumes the non-null measurements are already validated finite numbers.

It distinguishes an unavailable average from a legitimate average of zero.

For large datasets, the aggregation may be better performed in PostgreSQL or a data-processing pipeline.

### 18.12 Transferable engineering principle

The underlying pattern remains consistent across domains:

1. Identify uncertain data.
2. Establish the actual runtime type.
3. Validate domain requirements.
4. Narrow to a reliable internal representation.
5. Perform the intended operation.

---

## 19. Interview Preparation

### Question 1: What is type narrowing?

<details>
<summary>View answer</summary>

Type narrowing is the process by which TypeScript reduces the possible types of a value based on control-flow analysis and recognized type checks.

It allows developers to perform operations appropriate to the more specific type.

</details>

### Question 2: What is a type guard?

<details>
<summary>View answer</summary>

A type guard is a runtime condition that TypeScript recognizes as providing information about a value's type.

Examples include typeof, instanceof, property existence checks and discriminant comparisons.

</details>

### Question 3: What is control-flow analysis?

<details>
<summary>View answer</summary>

Control-flow analysis is the compiler's examination of possible execution paths through a program.

TypeScript uses conditions, assignments, returns and other control-flow constructs to determine which types remain possible at particular locations.

</details>

### Question 4: Does narrowing change the runtime value?

<details>
<summary>View answer</summary>

No.

Narrowing establishes more specific compile-time type information about an existing runtime value.

It does not convert the value into another type.

</details>

### Question 5: What is the difference between narrowing and type assertion?

<details>
<summary>View answer</summary>

Narrowing establishes type information through recognized evidence, such as a runtime condition.

A type assertion instructs TypeScript to treat a value as a specified type.

An assertion does not validate or convert the runtime value.

</details>

### Question 6: What is the difference between unknown and any?

<details>
<summary>View answer</summary>

Unknown represents a value whose type must be established before unsafe operations are permitted.

Any bypasses many type-checking restrictions.

Unknown is generally preferable for untrusted external values.

</details>

### Question 7: What does typeof null return?

<details>
<summary>View answer</summary>

It returns the string "object".

This is a historical JavaScript behavior.

A non-null object check should explicitly exclude null.

</details>

### Question 8: How does instanceof work?

<details>
<summary>View answer</summary>

Instanceof commonly determines whether a constructor's prototype occurs in an object's prototype chain.

TypeScript can use this check to narrow a value to a class instance type.

Custom instance behavior and different runtime realms can affect the result.

</details>

### Question 9: What is the in operator used for?

<details>
<summary>View answer</summary>

The in operator checks whether a property exists on an object or its prototype chain.

TypeScript can use this information to narrow object unions.

Property existence does not guarantee that the property contains a valid or defined value.

</details>

### Question 10: What is the difference between in and Object.hasOwn?

<details>
<summary>View answer</summary>

The in operator checks both own and inherited properties.

Object.hasOwn checks only own properties.

The standard Object.hasOwn declaration does not automatically provide a general type predicate.

</details>

### Question 11: What is truthiness narrowing?

<details>
<summary>View answer</summary>

Truthiness narrowing uses JavaScript's boolean evaluation of values to establish type information.

It must be used carefully because zero, false, empty strings and NaN are falsy even though they may be legitimate domain values.

</details>

### Question 12: What is the difference between a truthiness check and a nullish check?

<details>
<summary>View answer</summary>

A truthiness check excludes falsy values.

A nullish check specifically identifies null and undefined.

A nullish check preserves legitimate values such as zero, false and empty strings.

</details>

### Question 13: Why can filter(Boolean) be problematic?

<details>
<summary>View answer</summary>

It removes every falsy value rather than only null and undefined.

It may therefore remove legitimate zero or false values.

Its standard TypeScript signature also does not generally establish a non-nullish type predicate.

</details>

### Question 14: What is a custom type predicate?

<details>
<summary>View answer</summary>

A custom type predicate is a function return annotation of the form parameterName is Type.

It communicates that a successful boolean result establishes the specified type relationship.

The implementation must accurately reflect the declared relationship.

</details>

### Question 15: What is an inferred type predicate?

<details>
<summary>View answer</summary>

An inferred type predicate is a predicate TypeScript determines automatically from a qualifying function's implementation.

TypeScript 5.5 introduced this capability.

For example, a simple function checking whether a value is not undefined can allow an array filter to produce a narrowed output type.

</details>

### Question 16: Why must type predicates accurately describe false outcomes?

<details>
<summary>View answer</summary>

TypeScript can use a false predicate result to exclude the asserted type from a union.

If a predicate returns false for values that still belong to the asserted type, the compiler may establish incorrect information in the false branch.

Business conditions should not be disguised as broader type-identification predicates.

</details>

### Question 17: What is an assertion function?

<details>
<summary>View answer</summary>

An assertion function establishes a type or condition when it returns normally.

Its signature uses asserts.

It commonly throws an error when the required condition is not satisfied.

</details>

### Question 18: What is the difference between a type guard and an assertion function?

<details>
<summary>View answer</summary>

A type guard returns a boolean and allows the caller to choose how to handle each outcome.

An assertion function establishes a condition after normal completion and typically throws when the condition fails.

</details>

### Question 19: How do early returns support narrowing?

<details>
<summary>View answer</summary>

An early return removes the handled alternative from subsequent execution paths.

TypeScript recognizes that values matching the returned branch cannot reach later statements through that path.

</details>

### Question 20: How does narrowing relate to discriminated unions?

<details>
<summary>View answer</summary>

A discriminated union contains alternatives identified by a shared literal property.

Checking that property allows TypeScript to narrow the union to the corresponding variant.

</details>

### Question 21: How does narrowing relate to never?

<details>
<summary>View answer</summary>

When every possible alternative has been eliminated, the remaining type can become never.

This is useful for exhaustive checking and identifying unreachable alternatives.

</details>

### Question 22: Can TypeScript narrow generic values?

<details>
<summary>View answer</summary>

Yes, TypeScript can narrow values within generic functions.

However, narrowing a runtime value does not necessarily narrow every related generic type parameter or conditional type.

More advanced generic relationships may require additional design.

</details>

### Question 23: Why might narrowing be lost inside a callback?

<details>
<summary>View answer</summary>

A callback may execute later, after a mutable variable or object property has changed.

TypeScript may not preserve the original narrowing when the value is not sufficiently stable.

Capturing a stable local binding can help.

</details>

### Question 24: Does successful type checking guarantee safety after await?

<details>
<summary>View answer</summary>

No.

Mutable shared data may change while an asynchronous function is suspended.

TypeScript does not model every possible mutation, side effect or race condition.

</details>

### Question 25: How does Zod complement type narrowing?

<details>
<summary>View answer</summary>

Zod validates actual runtime data.

TypeScript can then use the validated output type or narrow the discriminated safeParse result.

Runtime validation and compile-time narrowing establish different kinds of guarantees.

</details>

### Question 26: How does TanStack Query use type narrowing?

<details>
<summary>View answer</summary>

TanStack Query exposes typed result states and derived flags.

Checking a successful result state can establish that successful query data is available.

Consumers must still account for background fetching, disabled queries and retained data after refetch errors.

</details>

### Question 27: What is the non-null assertion operator?

<details>
<summary>View answer</summary>

The postfix exclamation mark instructs TypeScript to exclude null and undefined from an expression's type.

It performs no runtime validation.

It should not replace a necessary existence check.

</details>

### Question 28: Can type narrowing validate numeric ranges?

<details>
<summary>View answer</summary>

Ordinary narrowing can establish that a value is a number.

It does not automatically establish that the number is finite, positive or within a permitted domain range.

Additional runtime validation is required.

</details>

### Question 29: Does type narrowing improve runtime performance?

<details>
<summary>View answer</summary>

Not inherently.

TypeScript's narrowed types are compile-time information.

Runtime performance depends on the actual JavaScript checks, algorithms and validation operations.

</details>

### Question 30: Where should external data be narrowed and validated?

<details>
<summary>View answer</summary>

Prefer validating external data at the application boundary where it enters the trusted domain.

Adapters and schemas can establish reliable internal models, reducing the need for repeated defensive checks throughout the application.

</details>

---

## 20. Independent Practice Exercises

These exercises are optional reference material for future practice.

They are not prerequisites for continuing the handbook.

### Exercise 1 — Primitive narrowing

Implement:

```typescript
function formatValue(
  value: string | number | boolean | null
): string
```

Requirements:

- Strings are trimmed.
- Numbers are formatted to two decimal places.
- Booleans become Yes or No.
- Null becomes Unavailable.
- No unchecked type assertions.
- Every alternative is handled.

### Exercise 2 — Unknown object validation

Implement:

```typescript
function isDeveloper(
  value: unknown
): value is {
  username: string;
  followers: number;
}
```

Requirements:

- Reject null.
- Reject primitive values.
- Reject missing properties.
- Reject incorrect property types.
- Accept valid objects.

Decide separately whether followers must be a nonnegative integer.

Do not claim that an ordinary number type alone expresses that business constraint.

### Exercise 3 — Generic non-nullish filtering

Implement:

```typescript
function isNonNullish<T>(
  value: T
): value is NonNullable<T>
```

Test it with:

- Strings.
- Numbers.
- Booleans.
- Objects.
- Null.
- Undefined.

Acceptance criteria:

- Zero is preserved.
- False is preserved.
- Empty strings are preserved.
- Null and undefined are removed.
- The output collection type is narrowed.

### Exercise 4 — Error classification

Create custom error classes for:

- Validation errors.
- API errors.
- Authentication errors.

Implement a classifier accepting unknown.

Requirements:

- Use appropriate instanceof checks.
- Check specialized errors before general errors.
- Handle non-Error values.
- Return a structured domain result.
- Avoid exposing sensitive internal messages.

### Exercise 5 — Assertion functions

Implement:

```typescript
function assertNonNullish<T>(
  value: T
): asserts value is NonNullable<T>
```

Requirements:

- Throw when the value is null.
- Throw when the value is undefined.
- Preserve valid falsy values.
- Verify the narrowed type using compile-time tests.

### Exercise 6 — Coordinate validation

Implement a function that accepts unknown latitude and longitude inputs.

Requirements:

- Identify supported input types.
- Reject empty strings.
- Convert supported numeric strings.
- Reject NaN and Infinity.
- Validate geographic ranges.
- Preserve zero coordinates.

Write parameterized and boundary-value tests.

### Exercise 7 — Discriminated union filtering

Define a union containing:

- Technology stories.
- Developers.
- Locations.

Implement a generic filterByType function.

Requirements:

- Accept only supported discriminants.
- Return the corresponding narrowed variant array.
- Preserve input immutability.
- Verify output types using expectTypeOf.

### Exercise 8 — React query rendering

Create a component consuming a TanStack Query result.

Requirements:

- Handle initial pending state.
- Handle initial failure.
- Render successful data.
- Preserve previously loaded data during background fetching.
- Display an appropriate refresh failure warning.
- Avoid unnecessary non-null assertions.

### Exercise 9 — Runtime schema validation

Create a Zod schema for a repository model.

Requirements:

- Accept unknown input.
- Validate required properties.
- Reject incorrect primitive types.
- Validate nonnegative integer star counts.
- Infer the TypeScript output type.
- Handle safeParse using its success discriminant.

### Exercise 10 — Predicate correctness

Investigate the following predicate:

```typescript
function isPositiveNumber(
  value: string | number
): value is number {
  return (
    typeof value === "number" &&
    value > 0
  );
}
```

Requirements:

- Identify why the predicate is unsafe.
- Demonstrate the incorrect false-branch narrowing.
- Separate type identification from positivity validation.
- Add tests for positive numbers, zero, negative numbers and strings.

### Exercise 11 — Asynchronous narrowing

Create an asynchronous function that receives an object containing an optional username.

Requirements:

- Narrow the username.
- Capture a stable local binding.
- Perform an asynchronous operation.
- Use the captured username afterward.
- Explain how mutation of the original object could affect an alternative implementation.

### Exercise 12 — SportMetrics data processing

Create a collection of player measurements containing:

- Positive values.
- Zero.
- Null.
- Undefined.
- NaN.
- Infinity.

Implement a processing function that:

- Removes missing measurements.
- Rejects invalid numeric measurements.
- Preserves zero.
- Calculates the average of valid measurements.
- Returns null when no valid measurements exist.

Keep type identification separate from statistical validity rules.

---

## 21. Key Takeaways

- Type narrowing reduces the possible types of a value.
- Narrowing is based on control-flow analysis and recognized type information.
- A narrowed type does not change the original runtime value.
- Type narrowing is different from type conversion.
- Type narrowing is different from type assertion.
- Type guards provide runtime evidence for narrowing.
- The typeof operator is useful for primitive values.
- typeof null returns object.
- Arrays also have a typeof result of object.
- Array.isArray identifies arrays but does not validate their elements.
- Instanceof is useful for class-based values and errors.
- Instanceof has serialization and cross-realm limitations.
- The in operator checks own and inherited properties.
- Property existence does not establish property validity.
- Object.hasOwn checks own-property membership.
- Truthiness checks exclude more than null and undefined.
- Nullish checks preserve legitimate falsy values.
- Zero may be valid geographic, financial or statistical data.
- Optional chaining supports safe optional access.
- Nullish coalescing provides fallbacks for missing values.
- Early returns simplify control-flow narrowing.
- Throw statements can eliminate invalid execution paths.
- Discriminated unions provide reliable variant identification.
- Type predicates communicate reusable narrowing relationships.
- Explicit type predicates must be implemented accurately.
- Predicate false outcomes are important for sound narrowing.
- Modern TypeScript can infer certain type predicates.
- Generic guards preserve reusable type relationships.
- Assertion functions establish conditions after normal completion.
- Unknown encourages safe handling of uncertain data.
- Any bypasses many type-safety restrictions.
- Never represents the absence of possible values.
- Exhaustive checking uses narrowing to eliminate alternatives.
- Mutable properties can invalidate earlier assumptions.
- Closures may capture values that change before execution.
- Asynchronous operations require attention to mutation and request identity.
- React conditional rendering benefits from explicit narrowing.
- TanStack Query provides typed result states.
- Runtime validation is necessary for untrusted external data.
- Zod complements compile-time type safety.
- Type safety does not establish authorization.
- Type safety does not automatically establish domain validity.
- Runtime tests and compile-time tests verify different concerns.
- Validate uncertain data at appropriate application boundaries.
- Prefer evidence-based narrowing over unchecked assertions.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](../javascript/closures-and-lexical-scope.md)
- [Promises](../javascript/promises.md)
- [Async/Await](../javascript/async-await.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Debouncing](../javascript/debouncing.md)
- [Error Handling](../javascript/error-handling.md)

### TypeScript

- [Generics](generics.md)
- [Discriminated Unions](discriminated-unions.md)
- [Utility Types](utility-types.md)
- [Type Assertions](type-assertions.md)
- [Unknown and Never](unknown-and-never.md)
- [Exhaustive Checking](exhaustive-checking.md)
- [Compile-Time vs Runtime](compile-time-vs-runtime.md)

### React

- Controlled Components — `../react/controlled-components.md`
- Derived State — `../react/derived-state.md`
- Effect Cleanup — `../react/effect-cleanup.md`
- Stale Closures — `../react/stale-closures.md`
- Custom Hooks — `../react/custom-hooks.md`
- Component Composition — `../react/component-composition.md`

### Next.js

- Route Handlers — `../nextjs/route-handlers.md`
- Server and Client Boundaries — `../nextjs/server-client-boundaries.md`
- URL-driven State — `../nextjs/url-driven-state.md`

### TanStack Query

- Caching and Freshness — `../tanstack-query/caching-and-freshness.md`
- Traditional Pagination — `../tanstack-query/traditional-pagination.md`
- Infinite Queries — `../tanstack-query/infinite-queries.md`
- Retry Strategies — `../tanstack-query/retry-strategies.md`
- Request Cancellation — `../tanstack-query/request-cancellation.md`

### API Engineering

- Runtime Validation — `../api-engineering/runtime-validation.md`
- API Boundaries — `../api-engineering/api-boundaries.md`
- Response Normalization — `../api-engineering/response-normalization.md`
- Structured API Errors — `../api-engineering/structured-api-errors.md`

### Architecture

- Separation of Concerns — `../architecture/separation-of-concerns.md`
- Adapter Pattern — `../architecture/adapter-pattern.md`
- Abstraction — `../architecture/abstraction.md`
- Single Responsibility — `../architecture/single-responsibility.md`

### State Management

- Client vs Server State — `../state-management/client-vs-server-state.md`
- State Ownership — `../state-management/state-ownership.md`
- State Persistence — `../state-management/state-persistence.md`
- Store Rehydration — `../state-management/store-rehydration.md`
- Data Versioning and Migration — `../state-management/data-versioning-and-migration.md`

### Testing

- Parameterized Testing — `../testing/parameterized-testing.md`
- Equivalence Partitioning — `../testing/equivalence-partitioning.md`
- Boundary Value Analysis — `../testing/boundary-value-analysis.md`
- Component Testing — `../testing/component-testing.md`
- Regression Testing — `../testing/regression-testing.md`

### Debugging

- Debugging Workflow — `../debugging/debugging-workflow.md`
- IDE Breakpoints — `../debugging/ide-breakpoints.md`
- Asynchronous Debugging — `../debugging/asynchronous-debugging.md`
- React Query Debugging — `../debugging/react-query-debugging.md`

---

## 23. Official Documentation

### TypeScript

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [Type Compatibility](https://www.typescriptlang.org/docs/handbook/type-compatibility.html)
- [TypeScript 3.7 — Assertion Functions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html)
- [TypeScript 4.4 — Control Flow Analysis of Aliased Conditions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html)
- [TypeScript 4.6 — Control Flow Analysis for Destructured Discriminated Unions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html)
- [TypeScript 4.9 — Unlisted Property Narrowing](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html)
- [TypeScript 5.4 — Preserved Narrowing in Closures](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html)
- [TypeScript 5.5 — Inferred Type Predicates](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html)
- [strictNullChecks](https://www.typescriptlang.org/tsconfig/strictNullChecks.html)
- [useUnknownInCatchVariables](https://www.typescriptlang.org/tsconfig/useUnknownInCatchVariables.html)
- [noUncheckedIndexedAccess](https://www.typescriptlang.org/tsconfig/noUncheckedIndexedAccess.html)
- [exactOptionalPropertyTypes](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

### JavaScript — MDN

- [typeof](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof)
- [instanceof](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof)
- [in Operator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in)
- [Object.hasOwn](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn)
- [Array.isArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray)
- [Array.prototype.filter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)
- [Array.prototype.every](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every)
- [Truthy](https://developer.mozilla.org/en-US/docs/Glossary/Truthy)
- [Falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy)
- [Optional Chaining](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining)
- [Nullish Coalescing](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing)
- [Number.isFinite](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite)
- [Number.isSafeInteger](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger)

### React

- [Using TypeScript](https://react.dev/learn/typescript)
- [Conditional Rendering](https://react.dev/learn/conditional-rendering)
- [State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [useRef](https://react.dev/reference/react/useRef)

### TanStack Query

- [TypeScript Guide](https://tanstack.com/query/v5/docs/framework/react/typescript)
- [useQuery Reference](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery)

### Zod

- [Zod Documentation](https://zod.dev/)
- [Basic Usage](https://zod.dev/basics)
- [Schema API](https://zod.dev/api)

### Vitest

- [Testing Types](https://vitest.dev/guide/testing-types.html)
- [expectTypeOf](https://vitest.dev/api/expect-typeof.html)

---

## Article Review Checklist

- [x] Definition documented.
- [x] Engineering problem explained.
- [x] Declared and narrowed types explained.
- [x] Control-flow analysis documented.
- [x] typeof narrowing documented.
- [x] instanceof narrowing documented.
- [x] Property existence narrowing documented.
- [x] Own-property checking documented.
- [x] Array narrowing documented.
- [x] Equality narrowing documented.
- [x] Truthiness narrowing documented.
- [x] Nullish narrowing documented.
- [x] Optional chaining documented.
- [x] Nullish coalescing documented.
- [x] Early-return narrowing documented.
- [x] Assignment narrowing documented.
- [x] Discriminated union narrowing documented.
- [x] Exhaustive narrowing documented.
- [x] Custom type predicates documented.
- [x] Inferred type predicates documented.
- [x] Predicate correctness limitations documented.
- [x] Generic type guards documented.
- [x] Assertion functions documented.
- [x] Generic assertions documented.
- [x] Closure-related narrowing documented.
- [x] Asynchronous narrowing documented.
- [x] Mutation-related limitations documented.
- [x] React conditional rendering documented.
- [x] TanStack Query narrowing documented.
- [x] Zod runtime validation documented.
- [x] SignalBoard engineering examples included.
- [x] Execution diagrams included.
- [x] Architectural alternatives documented.
- [x] Performance considerations documented.
- [x] Security and accessibility considerations included.
- [x] Edge cases documented.
- [x] Debugging strategies documented.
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
