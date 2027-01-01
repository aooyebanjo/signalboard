
# Discriminated Unions

[Return to Handbook Home](../README.md)

## Article Metadata

| Property | Value |
|---|---|
| Category | TypeScript |
| Subcategory | Domain Modelling and Type Safety |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Applied; additional patterns planned |
| Documentation Status | Draft |
| Source Verification | Pending |
| Related Features | Discover, Technology, Developers, Locations, Analytics |
| Future Features | Bookmarks, Dashboard |
| Applicable Technologies | TypeScript, React, Next.js, TanStack Query v5, Zod |
| Keywords | Discriminated unions, tagged unions, literal types, discriminants, type narrowing, exhaustive checking, domain modelling, state machines |

---

# Part A — Quick Engineering Reference

## 1. Definition

A discriminated union is a union of types that share a common property whose literal value identifies which member of the union a value represents.

The common identifying property is called the discriminant.

Consider the following example:

```typescript
type Circle = {
  kind: "circle";
  radius: number;
};

type Rectangle = {
  kind: "rectangle";
  width: number;
  height: number;
};

type Shape = Circle | Rectangle;
```

Both types contain a property named `kind`.

However, each type assigns a different string literal to that property.

| Union Member | Discriminant | Discriminant Value |
|---|---|---|
| Circle | kind | "circle" |
| Rectangle | kind | "rectangle" |

TypeScript can use the value of `kind` to determine which member of the union is being handled.

```typescript
function calculateArea(shape: Shape): number {
  if (shape.kind === "circle") {
    return Math.PI * shape.radius ** 2;
  }

  return shape.width * shape.height;
}
```

Inside the first condition, TypeScript knows that `shape` is a `Circle`.

After that condition returns, TypeScript knows that the remaining possibility is `Rectangle`.

This process is called type narrowing.

Discriminated unions are also known as:

- Tagged unions.
- Variant types.
- Sum types, in broader type-system terminology.

### 1.1 Fundamental characteristics

A typical discriminated union contains:

1. Two or more alternative types.
2. A shared discriminant property.
3. Distinct literal values identifying the alternatives.
4. Properties associated with each alternative.
5. Control flow that allows TypeScript to narrow the union.

The discriminant does not have to be named `kind`.

Common names include:

- type
- status
- category
- action
- event
- success
- source

String literals are commonly used, but numeric and boolean literal values can also serve as discriminants.

---

## 2. Problem Statement

Consider a search application that retrieves different types of results.

The application supports:

- Technology stories.
- Developers.
- Locations.

An initial implementation might define one interface containing every possible property.

```typescript
interface SearchResult {
  id: string;
  type: "technology" | "developer" | "location";

  title?: string;
  score?: number;

  username?: string;
  followers?: number;

  name?: string;
  latitude?: number;
  longitude?: number;
}
```

This implementation appears flexible.

However, it allows invalid domain objects.

### 2.1 Missing required domain properties

```typescript
const result: SearchResult = {
  id: "1",
  type: "developer",
};
```

TypeScript accepts this object.

But a developer result should contain a username.

### 2.2 Contradictory properties

```typescript
const result: SearchResult = {
  id: "1",
  type: "location",
  username: "octocat",
  score: 500,
};
```

TypeScript accepts this object even though it combines properties from unrelated result categories.

### 2.3 Unnecessary undefined checks

```typescript
function getResultTitle(result: SearchResult) {
  if (result.type === "developer") {
    return result.username;
  }
}
```

Even after checking the type, TypeScript still considers `username` potentially undefined.

The interface has not established a relationship between the discriminant and the required properties.

### 2.4 Improved domain modelling

```typescript
interface TechnologyResult {
  id: string;
  type: "technology";
  title: string;
  score: number;
}

interface DeveloperResult {
  id: string;
  type: "developer";
  username: string;
  followers: number;
}

interface LocationResult {
  id: string;
  type: "location";
  name: string;
  latitude: number;
  longitude: number;
}

type SearchResult =
  | TechnologyResult
  | DeveloperResult
  | LocationResult;
```

Now the discriminant determines the expected structure.

```typescript
const developer: SearchResult = {
  id: "1",
  type: "developer",
  username: "octocat",
  followers: 500,
};
```

The following object is rejected because required developer properties are missing.

```typescript
// Compilation error.
const invalidDeveloper: SearchResult = {
  id: "1",
  type: "developer",
};
```

### 2.5 Engineering principle

Make invalid states unrepresentable wherever practical.

Instead of defining a broad structure and relying on developers to remember which combinations are valid, encode the relationships directly into the type system.

This principle has limitations because TypeScript uses structural typing and does not enforce exact object shapes in every situation.

Runtime validation and business rules remain necessary.

---

## 3. When to Use Discriminated Unions

| Engineering Problem | Discriminant Example |
|---|---|
| Different search result categories | type |
| Successful and failed API responses | success |
| Asynchronous application states | status |
| Reducer actions | type |
| Notification categories | kind |
| Different payment methods | method |
| User interaction events | event |
| Form field configurations | fieldType |
| Dashboard widget configurations | widgetType |
| Different bookmark entities | type |
| Background job states | status |
| WebSocket messages | event |
| File processing results | status |
| Application workflows | step |

Discriminated unions are particularly appropriate when the available properties depend on which alternative is being represented.

---

## 4. Quick Implementation

### 4.1 Basic discriminated union

```typescript
type Notification =
  | {
      type: "success";
      message: string;
    }
  | {
      type: "error";
      message: string;
      errorCode: string;
    };
```

```typescript
function displayNotification(
  notification: Notification
): string {
  if (notification.type === "error") {
    return `${notification.errorCode}: ${notification.message}`;
  }

  return notification.message;
}
```

### 4.2 Boolean discriminant

```typescript
type ApiResult =
  | {
      success: true;
      data: string[];
    }
  | {
      success: false;
      error: string;
    };
```

```typescript
function handleResult(result: ApiResult) {
  if (result.success) {
    console.log(result.data);
  } else {
    console.error(result.error);
  }
}
```

### 4.3 Switch statement

```typescript
function getSearchResultLabel(
  result: SearchResult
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

### 4.4 Shared properties

```typescript
interface BaseResult {
  id: string;
  url: string;
}

interface TechnologyResult extends BaseResult {
  type: "technology";
  title: string;
  score: number;
}

interface DeveloperResult extends BaseResult {
  type: "developer";
  username: string;
}

type Result =
  | TechnologyResult
  | DeveloperResult;
```

Shared properties can be accessed without narrowing.

Variant-specific properties require narrowing.

### 4.5 Generic discriminated union

```typescript
type Result<TData, TError = Error> =
  | {
      success: true;
      data: TData;
    }
  | {
      success: false;
      error: TError;
    };
```

This combines generics with discriminated unions.

Generics determine the types of the associated data.

The discriminant determines which associated data is available.

---

## 5. SignalBoard Implementation

The examples in this section illustrate engineering patterns relevant to SignalBoard.

They are representative implementations rather than verified copies of the current repository source.

### 5.1 Discover result modelling

Discover retrieves results from multiple external sources.

Each source provides a different response structure.

The application normalizes these responses into internal domain models.

```typescript
interface BaseDiscoverResult {
  id: string;
}

interface TechnologyDiscoverResult
  extends BaseDiscoverResult {
  type: "technology";
  title: string;
  url: string | null;
  score: number;
}

interface DeveloperDiscoverResult
  extends BaseDiscoverResult {
  type: "developer";
  username: string;
  profileUrl: string;
  avatarUrl: string;
}

interface LocationDiscoverResult
  extends BaseDiscoverResult {
  type: "location";
  name: string;
  latitude: number;
  longitude: number;
}

type DiscoverResult =
  | TechnologyDiscoverResult
  | DeveloperDiscoverResult
  | LocationDiscoverResult;
```

The important architectural characteristic is that every result belongs to a specific domain variant.

The application does not need one large interface containing numerous unrelated optional properties.

### 5.2 Discover response normalization

An external technology search response may contain:

```typescript
interface ExternalTechnologyHit {
  objectID: string;
  title: string;
  url: string | null;
  points: number;
}
```

The adapter converts the external structure into the internal domain model.

```typescript
function normalizeTechnologyResult(
  hit: ExternalTechnologyHit
): TechnologyDiscoverResult {
  return {
    id: hit.objectID,
    type: "technology",
    title: hit.title,
    url: hit.url,
    score: hit.points,
  };
}
```

A developer adapter performs a different transformation.

```typescript
interface ExternalDeveloperHit {
  id: number;
  login: string;
  html_url: string;
  avatar_url: string;
}

function normalizeDeveloperResult(
  hit: ExternalDeveloperHit
): DeveloperDiscoverResult {
  return {
    id: String(hit.id),
    type: "developer",
    username: hit.login,
    profileUrl: hit.html_url,
    avatarUrl: hit.avatar_url,
  };
}
```

A location adapter can follow the same architectural principle.

```typescript
interface ExternalLocationHit {
  place_id: string;
  formatted: string;
  lat: number;
  lon: number;
}

function normalizeLocationResult(
  hit: ExternalLocationHit
): LocationDiscoverResult {
  return {
    id: hit.place_id,
    type: "location",
    name: hit.formatted,
    latitude: hit.lat,
    longitude: hit.lon,
  };
}
```

The adapters establish the discriminant during normalization.

The external data should be validated before being treated as a trusted input to these adapters.

### 5.3 Combining multiple result categories

```typescript
const results: DiscoverResult[] = [
  ...technologyResults,
  ...developerResults,
  ...locationResults,
];
```

The collection contains heterogeneous domain entities.

Every item still conforms to one member of the union.

The union does not require every array item to have the same variant.

### 5.4 Composite identity

Discover results from different sources may share identifiers.

```typescript
const technologyResult = {
  id: "123",
  type: "technology",
};

const developerResult = {
  id: "123",
  type: "developer",
};
```

These objects represent different entities.

A composite identity can incorporate the discriminant.

```typescript
function getDiscoverResultKey(
  result: DiscoverResult
): string {
  return `${result.type}:${result.id}`;
}
```

This produces:

```text
technology:123
developer:123
```

The pattern connects discriminated unions with:

- React list keys.
- Map-based deduplication.
- Cache identity.
- Bookmark identity.
- Domain modelling.

### 5.5 Deduplicating Discover results

```typescript
function deduplicateResults(
  results: readonly DiscoverResult[]
): DiscoverResult[] {
  const uniqueResults =
    new Map<string, DiscoverResult>();

  for (const result of results) {
    const key = getDiscoverResultKey(result);

    if (!uniqueResults.has(key)) {
      uniqueResults.set(key, result);
    }
  }

  return [...uniqueResults.values()];
}
```

This implementation uses a first-occurrence-wins strategy.

It preserves the complete domain variant associated with each result.

The discriminant prevents identifiers from unrelated categories from being treated as duplicates.

### 5.6 Rendering Discover results

A React component can delegate rendering according to the discriminant.

```tsx
interface DiscoverResultCardProps {
  result: DiscoverResult;
}

function DiscoverResultCard({
  result,
}: DiscoverResultCardProps) {
  switch (result.type) {
    case "technology":
      return (
        <TechnologyResultCard result={result} />
      );

    case "developer":
      return (
        <DeveloperResultCard result={result} />
      );

    case "location":
      return (
        <LocationResultCard result={result} />
      );

    default:
      return assertNever(result);
  }
}
```

Each specialized component receives its own domain model.

```tsx
function DeveloperResultCard({
  result,
}: {
  result: DeveloperDiscoverResult;
}) {
  return (
    <article className="rounded-lg border p-4">
      <h3 className="font-semibold">
        {result.username}
      </h3>

      <a href={result.profileUrl}>
        View developer profile
      </a>
    </article>
  );
}
```

The developer component does not need to check whether the result is a technology story or location.

That responsibility belongs to the parent dispatcher.

External URLs should be validated according to the application's allowed URL schemes before rendering them.

### 5.7 Category filtering

```typescript
function getDeveloperResults(
  results: readonly DiscoverResult[]
): DeveloperDiscoverResult[] {
  return results.filter(
    (
      result
    ): result is DeveloperDiscoverResult =>
      result.type === "developer"
  );
}
```

The returned collection contains developer results.

The consumer can access developer-specific properties without additional assertions.

```typescript
const usernames = getDeveloperResults(results)
  .map(result => result.username);
```

Modern TypeScript versions can infer certain simple filter predicates automatically.

Explicit predicates remain useful when documenting the intended relationship.

### 5.8 Structured API results

A generic discriminated union can model the outcome of an API operation.

```typescript
interface ApiError {
  code: string;
  message: string;
}

type ApiResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: ApiError;
    };
```

```typescript
type DiscoverApiResult =
  ApiResult<DiscoverResult[]>;
```

```typescript
function processDiscoverResponse(
  response: DiscoverApiResult
) {
  if (response.success) {
    return response.data;
  }

  throw new Error(response.error.message);
}
```

This is an alternative response-envelope design.

It is not a claim that SignalBoard currently wraps every response in this structure.

SignalBoard's HTTP status handling and structured API errors should remain consistent with its existing API contracts.

### 5.9 Future Bookmarks feature

Bookmarks will need to represent different kinds of saved entities.

A possible model is:

```typescript
interface BaseBookmark {
  id: string;
  savedAt: string;
}

type TechnologyBookmark = BaseBookmark & {
  type: "technology";
  title: string;
  url: string | null;
};

type DeveloperBookmark = BaseBookmark & {
  type: "developer";
  username: string;
  profileUrl: string;
};

type LocationBookmark = BaseBookmark & {
  type: "location";
  name: string;
  latitude: number;
  longitude: number;
};

type Bookmark =
  | TechnologyBookmark
  | DeveloperBookmark
  | LocationBookmark;
```

The shared properties describe bookmark-related information.

The variant-specific properties describe the bookmarked entity.

This model could support:

- Adding bookmarks.
- Removing bookmarks.
- Filtering bookmarks by category.
- Rendering specialized bookmark cards.
- Composite bookmark identity.
- Persisting bookmarks.
- Runtime validation during rehydration.

The final Bookmark model should be established during the Bookmarks architecture milestone.

### 5.10 Future Dashboard feature

A dashboard may support different widget configurations.

```typescript
type DashboardWidget =
  | {
      id: string;
      type: "metric";
      label: string;
      value: number;
    }
  | {
      id: string;
      type: "chart";
      title: string;
      points: {
        label: string;
        value: number;
      }[];
    }
  | {
      id: string;
      type: "activity";
      items: {
        id: string;
        message: string;
      }[];
    };
```

Each widget type contains the configuration required by its corresponding renderer.

This is an illustrative future design, not an approved Dashboard architecture.

### 5.11 Source verification

| Feature | Source Area | Verification |
|---|---|---|
| Discover | Result domain models | Pending |
| Discover | Source-specific adapters | Pending |
| Discover | Result rendering | Pending |
| Discover | Result deduplication | Pending |
| Discover | Zod response schemas | Pending |
| Shared | Structured API errors | Pending |
| Bookmarks | Domain model and reducer actions | Planned |
| Dashboard | Widget configuration models | Planned |

Exact source references should be established during the handbook verification milestone.

---

## 6. Common Mistakes

### 6.1 Using a broad string discriminant

Incorrect:

```typescript
type TechnologyResult = {
  type: string;
  title: string;
};

type DeveloperResult = {
  type: string;
  username: string;
};
```

Both variants accept arbitrary strings.

Checking the `type` property cannot reliably distinguish them.

Preferred:

```typescript
type TechnologyResult = {
  type: "technology";
  title: string;
};

type DeveloperResult = {
  type: "developer";
  username: string;
};
```

### 6.2 Making the discriminant optional

Avoid:

```typescript
type DeveloperResult = {
  type?: "developer";
  username: string;
};
```

The discriminant should normally be required.

An optional discriminant introduces additional possibilities that consumers must handle.

### 6.3 Using optional properties instead of variants

Avoid:

```typescript
interface RequestState {
  loading: boolean;
  data?: string[];
  error?: Error;
}
```

This allows contradictory states.

For example:

```typescript
const state: RequestState = {
  loading: true,
  data: ["React"],
  error: new Error("Request failed"),
};
```

Whether this combination is invalid depends on the intended state model.

For a simple mutually exclusive request lifecycle, use:

```typescript
type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; error: Error };
```

### 6.4 Using type assertions instead of narrowing

Avoid:

```typescript
function getUsername(result: DiscoverResult) {
  return (result as DeveloperDiscoverResult)
    .username;
}
```

The assertion does not verify the actual variant.

Preferred:

```typescript
function getUsername(
  result: DiscoverResult
): string | undefined {
  if (result.type === "developer") {
    return result.username;
  }

  return undefined;
}
```

### 6.5 Assuming TypeScript validates external data

```typescript
const result: DiscoverResult =
  await response.json();
```

The annotation does not validate the returned JSON.

External data should be treated as unknown until validated.

### 6.6 Ignoring newly introduced variants

```typescript
function renderResult(result: DiscoverResult) {
  switch (result.type) {
    case "technology":
      return result.title;

    case "developer":
      return result.username;

    default:
      return "Unknown result";
  }
}
```

A broad default branch can silently hide unhandled variants.

Use exhaustive checking when every known variant requires deliberate handling.

### 6.7 Mutating the discriminant independently

Avoid changing a variant's discriminant without changing its associated data.

```typescript
// Conceptually invalid transformation:
// technology result -> developer result
// without replacing technology-specific properties.
```

Construct a new valid variant instead.

### 6.8 Confusing search categories with result types

A search category may include `"all"`.

```typescript
type SearchCategory =
  | "all"
  | "technology"
  | "developer"
  | "location";
```

However, an individual result is not necessarily an `"all"` result.

```typescript
type ResultType =
  DiscoverResult["type"];
```

The search category describes the requested scope.

The result discriminant describes an individual entity.

These are different domain concepts.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Union types

A union describes a value that may conform to one or more of several types.

```typescript
type Identifier = string | number;
```

```typescript
function formatIdentifier(
  id: Identifier
): string {
  return String(id);
}
```

A discriminated union is a structured application of union types.

Not every union is a discriminated union.

### 7.2 Literal types

A literal type represents a specific value.

```typescript
type LoadingStatus = "loading";
type SuccessFlag = true;
type HttpSuccessCode = 200;
```

Compare:

```typescript
type BroadType = string;
type SpecificType = "developer";
```

The first accepts any string.

The second accepts only the specified literal.

Literal types allow the discriminant to identify a particular variant.

### 7.3 Type narrowing

Type narrowing is the process by which TypeScript reduces the possible types of a value based on available information.

```typescript
function formatValue(
  value: string | number
): string {
  if (typeof value === "number") {
    return value.toFixed(2);
  }

  return value.toUpperCase();
}
```

Discriminated unions provide a particularly reliable narrowing mechanism.

```typescript
if (result.type === "developer") {
  console.log(result.username);
}
```

### 7.4 Control-flow analysis

TypeScript analyzes the possible paths through a function.

```typescript
function getLabel(
  result: DiscoverResult
): string {
  if (result.type === "technology") {
    return result.title;
  }

  if (result.type === "developer") {
    return result.username;
  }

  return result.name;
}
```

After the first return, the technology variant is eliminated.

After the second return, the developer variant is eliminated.

The remaining possibility is the location variant.

TypeScript uses this control-flow information to determine which properties are available.

### 7.5 Structural typing

TypeScript primarily uses structural typing.

Compatibility is determined by the structure of values rather than solely by their declared type names.

A discriminated union establishes required relationships between properties, but it is not automatically an exact-object validation system.

Consider:

```typescript
type Developer = {
  type: "developer";
  username: string;
};
```

```typescript
const source = {
  type: "developer" as const,
  username: "octocat",
  extraProperty: 123,
};

const developer: Developer = source;
```

This assignment is permitted.

The source satisfies the required structure.

The extra property still exists at runtime.

Fresh object literals may receive excess property checks, but these checks are not a general guarantee that objects contain no additional properties.

### 7.6 The never type

The `never` type represents values that cannot occur under the established type assumptions.

For example:

```typescript
function throwError(message: string): never {
  throw new Error(message);
}
```

The function never returns normally.

In discriminated unions, `never` is useful for detecting whether all variants have been handled.

### 7.7 Product types versus sum types

An object containing several required properties can be understood as a product type.

```typescript
type Coordinates = {
  latitude: number;
  longitude: number;
};
```

Both properties are required.

A union can be understood as a sum type.

```typescript
type ContactMethod =
  | { type: "email"; address: string }
  | { type: "phone"; number: string };
```

The value represents one of the alternatives.

Discriminated unions combine these concepts.

Each variant contains its required properties, while the union describes the available alternatives.

### 7.8 Compile-time versus runtime

The TypeScript union declaration is removed during JavaScript generation.

However, the discriminant property is ordinary runtime data.

```typescript
type Developer = {
  type: "developer";
  username: string;
};

const developer: Developer = {
  type: "developer",
  username: "octocat",
};
```

The type declaration disappears from the generated JavaScript.

The object and its `type` property remain.

This distinction explains why the same discriminant can be used for:

- Compile-time narrowing.
- Runtime conditional logic.
- Serialization.
- Runtime schema validation.
- Rendering decisions.

### 7.9 Domain modelling

Domain modelling describes the entities, relationships, rules and states relevant to an application.

A discriminated union allows domain differences to be represented directly.

For example:

- A technology result requires a title.
- A developer result requires a username.
- A location result requires coordinates.

Instead of treating these as arbitrary optional properties, the type system expresses their relationships.

---

## 8. How Discriminated Unions Work

Consider:

```typescript
type SearchResult =
  | {
      type: "technology";
      title: string;
      score: number;
    }
  | {
      type: "developer";
      username: string;
      followers: number;
    }
  | {
      type: "location";
      name: string;
      latitude: number;
      longitude: number;
    };
```

And the following function:

```typescript
function getDisplayLabel(
  result: SearchResult
): string {
  switch (result.type) {
    case "technology":
      return result.title;

    case "developer":
      return result.username;

    case "location":
      return result.name;

    default:
      return assertNever(result);
  }
}
```

### Step 1 — Receive the union

At the beginning of the function, TypeScript considers all three variants possible.

```text
Technology | Developer | Location
```

### Step 2 — Inspect the discriminant

```typescript
switch (result.type)
```

The possible discriminant values are:

```text
"technology" | "developer" | "location"
```

### Step 3 — Narrow the first branch

```typescript
case "technology":
```

Inside this branch, TypeScript knows that the result has:

```typescript
{
  type: "technology";
  title: string;
  score: number;
}
```

The `username` and `latitude` properties are not part of this variant.

### Step 4 — Narrow the developer branch

```typescript
case "developer":
```

TypeScript now knows that the result has:

```typescript
{
  type: "developer";
  username: string;
  followers: number;
}
```

### Step 5 — Narrow the location branch

```typescript
case "location":
```

TypeScript knows that the result contains the location-specific properties.

### Step 6 — Eliminate every possibility

All known discriminant values have been handled.

The remaining type in the default branch is `never`.

### Step 7 — Verify exhaustiveness

```typescript
function assertNever(value: never): never {
  throw new Error("Unhandled union variant");
}
```

If another variant is added without updating the switch, the value passed to `assertNever` will no longer have type `never`.

TypeScript reports an error.

This provides a compile-time maintenance mechanism.

---

## 9. Detailed Implementation Patterns

### 9.1 Defining unions with type aliases

```typescript
type TextMessage = {
  type: "text";
  content: string;
};

type ImageMessage = {
  type: "image";
  imageUrl: string;
  alt: string;
};

type Message =
  | TextMessage
  | ImageMessage;
```

Type aliases are used to declare union types.

### 9.2 Defining variants with interfaces

```typescript
interface BaseMessage {
  id: string;
  createdAt: string;
}

interface TextMessage extends BaseMessage {
  type: "text";
  content: string;
}

interface ImageMessage extends BaseMessage {
  type: "image";
  imageUrl: string;
  alt: string;
}

type Message =
  | TextMessage
  | ImageMessage;
```

Interfaces can describe individual variants.

The union itself is declared using a type alias.

### 9.3 Shared properties using intersections

```typescript
type BaseEntity = {
  id: string;
  createdAt: string;
};

type Entity = BaseEntity & (
  | {
      type: "developer";
      username: string;
    }
  | {
      type: "location";
      name: string;
    }
);
```

Every variant contains the shared properties.

The intersection combines the common structure with the alternatives.

### 9.4 Accessing common properties

```typescript
function getId(result: DiscoverResult): string {
  return result.id;
}
```

The `id` property is available in every variant.

No narrowing is necessary.

Variant-specific properties require additional information.

### 9.5 Narrowing with if statements

```typescript
function getCoordinates(
  result: DiscoverResult
) {
  if (result.type !== "location") {
    return null;
  }

  return {
    latitude: result.latitude,
    longitude: result.longitude,
  };
}
```

This uses an early return to eliminate irrelevant variants.

Early returns can improve readability when a function only handles one variant.

### 9.6 Narrowing with switch statements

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

    default:
      return assertNever(result);
  }
}
```

Switch statements are useful when several mutually exclusive variants require different behavior.

### 9.7 Exhaustive checking

```typescript
function assertNever(value: never): never {
  throw new Error("Unhandled union variant");
}
```

Consider:

```typescript
type PaymentMethod =
  | {
      type: "card";
      lastFour: string;
    }
  | {
      type: "bank";
      accountLabel: string;
    };
```

```typescript
function describePayment(
  payment: PaymentMethod
): string {
  switch (payment.type) {
    case "card":
      return `Card ending in ${payment.lastFour}`;

    case "bank":
      return payment.accountLabel;

    default:
      return assertNever(payment);
  }
}
```

Suppose another variant is introduced.

```typescript
type PaymentMethod =
  | {
      type: "card";
      lastFour: string;
    }
  | {
      type: "bank";
      accountLabel: string;
    }
  | {
      type: "wallet";
      provider: string;
    };
```

The existing function now produces a type error at `assertNever(payment)`.

The wallet variant has not been handled.

The corrected implementation includes:

```typescript
case "wallet":
  return payment.provider;
```

Exhaustive checking makes changes to the domain model easier to propagate through the application.

### 9.8 Custom type predicates

A reusable predicate can identify a specific variant.

```typescript
function isDeveloperResult(
  result: DiscoverResult
): result is DeveloperDiscoverResult {
  return result.type === "developer";
}
```

Usage:

```typescript
if (isDeveloperResult(result)) {
  console.log(result.username);
}
```

Collection filtering:

```typescript
const developers = results.filter(
  isDeveloperResult
);
```

The resulting type is:

```typescript
DeveloperDiscoverResult[]
```

Type predicates are useful when the same narrowing operation appears in multiple places.

However, TypeScript trusts explicitly declared predicates.

An incorrect predicate can introduce unsound type information.

### 9.9 Generic variant extraction

TypeScript provides the `Extract` utility type.

```typescript
type DeveloperResult = Extract<
  DiscoverResult,
  { type: "developer" }
>;
```

The resulting type contains only the developer variant.

A generic utility can generalize this operation.

```typescript
type ResultOf<
  TType extends DiscoverResult["type"]
> = Extract<
  DiscoverResult,
  { type: TType }
>;
```

Usage:

```typescript
type Technology = ResultOf<"technology">;

type Developer = ResultOf<"developer">;

type Location = ResultOf<"location">;
```

This combines:

- Generics.
- Indexed access types.
- Discriminated unions.
- Conditional utility types.

### 9.10 Generic variant filtering

```typescript
function filterByType<
  TType extends DiscoverResult["type"]
>(
  results: readonly DiscoverResult[],
  type: TType
): ResultOf<TType>[] {
  return results.filter(
    (
      result
    ): result is ResultOf<TType> =>
      result.type === type
  );
}
```

Usage:

```typescript
const locations = filterByType(
  results,
  "location"
);
```

TypeScript infers:

```typescript
LocationDiscoverResult[]
```

Another example:

```typescript
const developers = filterByType(
  results,
  "developer"
);
```

TypeScript infers:

```typescript
DeveloperDiscoverResult[]
```

The selected discriminant determines the returned collection type.

This is a practical example of generics preserving relationships between inputs and outputs.

### 9.11 Excluding variants

TypeScript also provides `Exclude`.

```typescript
type NonLocationResult = Exclude<
  DiscoverResult,
  { type: "location" }
>;
```

The resulting type contains:

```typescript
TechnologyDiscoverResult
  | DeveloperDiscoverResult
```

This is useful when a feature supports only a subset of the available domain entities.

### 9.12 Deriving discriminant values

Avoid manually duplicating a union of discriminant values when it can be derived.

```typescript
type DiscoverResultType =
  DiscoverResult["type"];
```

The resulting type is:

```typescript
"technology" | "developer" | "location"
```

A search scope can extend this type.

```typescript
type SearchCategory =
  "all" | DiscoverResultType;
```

If a new result variant is introduced, the derived type updates automatically.

Whether the new result type should automatically become a supported search category remains a separate business decision.

### 9.13 Discriminant widening

Consider:

```typescript
const result = {
  type: "developer",
  username: "octocat",
};
```

Although the variable is declared with `const`, its object properties remain mutable.

TypeScript may infer:

```typescript
{
  type: string;
  username: string;
}
```

The discriminant has been widened from `"developer"` to `string`.

This can cause assignment errors.

### 9.14 Preserving literal types with annotations

```typescript
type Developer = {
  type: "developer";
  username: string;
};

const result: Developer = {
  type: "developer",
  username: "octocat",
};
```

The explicit annotation establishes the expected structure.

### 9.15 Preserving literal types with as const

```typescript
const result = {
  type: "developer",
  username: "octocat",
} as const;
```

The inferred properties preserve literal information and become readonly at the type level.

However, `as const` does not freeze the runtime object.

### 9.16 Using satisfies

```typescript
const result = {
  type: "developer",
  username: "octocat",
} satisfies Developer;
```

The `satisfies` operator checks compatibility with the target type while retaining useful information about the expression's inferred type.

This is particularly useful for:

- Configuration objects.
- Action definitions.
- Test fixtures.
- Domain object construction.
- Handler registries.

Unlike an unchecked type assertion, `satisfies` reports incompatible structures.

It does not perform runtime validation.

### 9.17 Factory functions

Factory functions can centralize the construction of valid variants.

```typescript
function createDeveloperResult(
  input: {
    id: string;
    username: string;
    profileUrl: string;
    avatarUrl: string;
  }
): DeveloperDiscoverResult {
  return {
    id: input.id,
    type: "developer",
    username: input.username,
    profileUrl: input.profileUrl,
    avatarUrl: input.avatarUrl,
  };
}
```

The caller does not need to repeatedly supply the discriminant.

Factories can reduce duplication and enforce construction rules.

If the inputs originate from an untrusted source, the factory must validate them or receive already validated data.

### 9.18 Generic API result modelling

```typescript
type ApiResult<TData, TError = Error> =
  | {
      success: true;
      data: TData;
    }
  | {
      success: false;
      error: TError;
    };
```

Example:

```typescript
interface Developer {
  id: number;
  username: string;
}

interface ApiError {
  code: string;
  message: string;
}

type DeveloperResponse =
  ApiResult<Developer, ApiError>;
```

Success:

```typescript
const success: DeveloperResponse = {
  success: true,
  data: {
    id: 1,
    username: "octocat",
  },
};
```

Failure:

```typescript
const failure: DeveloperResponse = {
  success: false,
  error: {
    code: "NOT_FOUND",
    message: "Developer not found",
  },
};
```

Consumer:

```typescript
function getDeveloperName(
  result: DeveloperResponse
): string {
  if (result.success) {
    return result.data.username;
  }

  return result.error.message;
}
```

This approach makes the relationship between operation outcome and associated data explicit.

### 9.19 Result values versus thrown exceptions

An operation can represent failure by returning a result value.

```typescript
type ParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };
```

```typescript
function parsePositiveInteger(
  value: string
): ParseResult<number> {
  const normalized = value.trim();

  if (!/^\d+$/.test(normalized)) {
    return {
      success: false,
      error: "Expected a positive integer",
    };
  }

  const number = Number(normalized);

  if (
    !Number.isSafeInteger(number) ||
    number <= 0
  ) {
    return {
      success: false,
      error: "Expected a positive safe integer",
    };
  }

  return {
    success: true,
    data: number,
  };
}
```

Expected validation failures can be represented as ordinary return values.

Unexpected failures may be better represented using exceptions.

The choice depends on the application's error-handling conventions.

For TanStack Query, a query function generally needs to throw or return a rejected Promise for the query to enter its error state.

Returning `{ success: false }` as ordinary data does not automatically mark the query as failed.

### 9.20 Modelling asynchronous state

A traditional state model may contain independent flags.

```typescript
interface AsyncState<T> {
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  data?: T;
  error?: Error;
}
```

This structure can represent contradictory combinations.

For a simple mutually exclusive request lifecycle:

```typescript
type AsyncState<T> =
  | {
      status: "idle";
    }
  | {
      status: "loading";
    }
  | {
      status: "success";
      data: T;
    }
  | {
      status: "error";
      error: Error;
    };
```

Valid states:

```typescript
const initialState: AsyncState<string[]> = {
  status: "idle",
};
```

```typescript
const loadingState: AsyncState<string[]> = {
  status: "loading",
};
```

```typescript
const successState: AsyncState<string[]> = {
  status: "success",
  data: ["React", "Vue"],
};
```

```typescript
const errorState: AsyncState<string[]> = {
  status: "error",
  error: new Error("Request failed"),
};
```

The state determines which properties are required.

### 9.21 Rendering asynchronous state in React

```tsx
interface Repository {
  id: number;
  name: string;
}

interface RepositoryListProps {
  state: AsyncState<Repository[]>;
}

function RepositoryList({
  state,
}: RepositoryListProps) {
  switch (state.status) {
    case "idle":
      return <p>Search for a developer.</p>;

    case "loading":
      return (
        <p role="status">
          Loading repositories...
        </p>
      );

    case "success":
      if (state.data.length === 0) {
        return <p>No repositories found.</p>;
      }

      return (
        <ul className="space-y-2">
          {state.data.map(repository => (
            <li key={repository.id}>
              {repository.name}
            </li>
          ))}
        </ul>
      );

    case "error":
      return (
        <p role="alert">
          Unable to load repositories.
        </p>
      );

    default:
      return assertNever(state);
  }
}
```

Each branch represents a valid application state.

The component does not need to repeatedly check whether data or errors are defined.

### 9.22 Background refresh and retained data

A simple four-state union is not sufficient for every asynchronous workflow.

An application may retain previously loaded data while refreshing it.

```typescript
type RefreshableState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "refreshing"; data: T }
  | { status: "error"; error: Error }
  | {
      status: "refresh-error";
      data: T;
      error: Error;
    };
```

This distinguishes:

- Initial loading.
- Successful loading.
- Background refresh.
- Initial failure.
- Refresh failure with retained data.

The domain model must represent the application's actual requirements.

Do not assume that loading, data and error are always mutually exclusive.

### 9.23 Relationship with TanStack Query

TanStack Query already provides typed query result states.

```tsx
const query = useQuery({
  queryKey: ["repositories", username],
  queryFn: () => fetchRepositories(username),
});
```

```tsx
if (query.isSuccess) {
  // query.data is available as the successful data type.
  return (
    <RepositoryListView
      repositories={query.data}
    />
  );
}
```

The library exposes discriminated result types and derived status flags.

It also distinguishes query status from fetch status.

| Property | Responsibility |
|---|---|
| status | Query data/error lifecycle |
| fetchStatus | Current query function execution state |
| isPending | Derived pending status |
| isSuccess | Derived successful status |
| isError | Derived error status |
| isFetching | Whether fetching is occurring |
| isRefetching | Fetching outside the initial pending state |

A query can retain successful data while performing a background fetch.

It can also retain data after a refetch failure.

Do not replace TanStack Query's state model with an oversimplified custom union unless there is a demonstrated architectural requirement.

### 9.24 Reducer actions

Discriminated unions are widely used to represent reducer actions.

Consider a future Bookmark reducer.

```typescript
type BookmarkAction =
  | {
      type: "bookmark/added";
      bookmark: Bookmark;
    }
  | {
      type: "bookmark/removed";
      key: string;
    }
  | {
      type: "bookmarks/cleared";
    };
```

Each action contains only the information required for its operation.

```typescript
function getBookmarkKey(
  bookmark: Bookmark
): string {
  return `${bookmark.type}:${bookmark.id}`;
}
```

```typescript
function bookmarkReducer(
  state: readonly Bookmark[],
  action: BookmarkAction
): readonly Bookmark[] {
  switch (action.type) {
    case "bookmark/added": {
      const key = getBookmarkKey(
        action.bookmark
      );

      const exists = state.some(
        bookmark =>
          getBookmarkKey(bookmark) === key
      );

      if (exists) {
        return state;
      }

      return [...state, action.bookmark];
    }

    case "bookmark/removed": {
      const exists = state.some(
        bookmark =>
          getBookmarkKey(bookmark) === action.key
      );

      if (!exists) {
        return state;
      }

      return state.filter(
        bookmark =>
          getBookmarkKey(bookmark) !== action.key
      );
    }

    case "bookmarks/cleared":
      return state.length === 0 ? state : [];

    default:
      return assertNever(action);
  }
}
```

This implementation combines:

- Discriminated unions.
- Pure functions.
- Immutability.
- Composite identity.
- Array transformations.
- Exhaustive checking.
- Referential stability for no-op operations.

### 9.25 Using reducer actions in React

```tsx
import { useReducer } from "react";

function BookmarkManager() {
  const [bookmarks, dispatch] = useReducer(
    bookmarkReducer,
    []
  );

  function removeBookmark(key: string) {
    dispatch({
      type: "bookmark/removed",
      key,
    });
  }

  function clearBookmarks() {
    dispatch({
      type: "bookmarks/cleared",
    });
  }

  return (
    <section>
      <h2>Bookmarks</h2>

      <p>{bookmarks.length} saved items</p>

      <button
        type="button"
        onClick={clearBookmarks}
      >
        Clear bookmarks
      </button>

      <ul>
        {bookmarks.map(bookmark => {
          const key = getBookmarkKey(bookmark);

          return (
            <li key={key}>
              {bookmark.type}

              <button
                type="button"
                onClick={() =>
                  removeBookmark(key)
                }
              >
                Remove bookmark {bookmark.id}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
```

Invalid actions are rejected during type checking.

```typescript
// Compilation error: missing bookmark.
dispatch({
  type: "bookmark/added",
});
```

```typescript
// Compilation error: missing key.
dispatch({
  type: "bookmark/removed",
});
```

The final Bookmark state-management solution has not yet been selected.

This example demonstrates the reducer pattern without committing the project to a specific state-management library.

### 9.26 Pure reducers and side effects

A reducer should calculate the next state from the current state and the supplied action.

Avoid performing side effects inside the reducer.

Incorrect:

```typescript
function reducer(
  state: readonly Bookmark[],
  action: BookmarkAction
) {
  // Incorrect: side effect inside reducer.
  localStorage.setItem(
    "bookmarks",
    JSON.stringify(state)
  );

  return bookmarkReducer(state, action);
}
```

Persistence should be handled separately from the pure state transition.

The discriminated union describes the action.

The reducer calculates the new state.

The persistence layer handles storage.

This separation improves testability and maintainability.

### 9.27 Modelling state transitions

A discriminated union can describe the available states.

However, it does not automatically restrict which transitions are allowed.

```typescript
type SubmissionState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "submitted"; receiptId: string }
  | { status: "failed"; error: string };
```

Events:

```typescript
type SubmissionEvent =
  | { type: "submit" }
  | {
      type: "resolve";
      receiptId: string;
    }
  | {
      type: "reject";
      error: string;
    }
  | { type: "reset" };
```

A transition function enforces the workflow.

```typescript
function transition(
  state: SubmissionState,
  event: SubmissionEvent
): SubmissionState {
  switch (state.status) {
    case "idle":
      return event.type === "submit"
        ? { status: "submitting" }
        : state;

    case "submitting":
      if (event.type === "resolve") {
        return {
          status: "submitted",
          receiptId: event.receiptId,
        };
      }

      if (event.type === "reject") {
        return {
          status: "failed",
          error: event.error,
        };
      }

      return state;

    case "submitted":
      return event.type === "reset"
        ? { status: "idle" }
        : state;

    case "failed":
      if (event.type === "submit") {
        return { status: "submitting" };
      }

      if (event.type === "reset") {
        return { status: "idle" };
      }

      return state;

    default:
      return assertNever(state);
  }
}
```

The union describes valid state shapes.

The transition function describes valid state changes.

This is an elementary finite-state machine.

For concurrent submissions, request identifiers or cancellation may also be necessary to prevent an obsolete response from completing a newer submission.

### 9.28 Discriminated React component props

A component may support several mutually exclusive configurations.

Consider a reusable action component.

```tsx
import type { ReactNode } from "react";

type ActionProps =
  | {
      kind: "link";
      href: string;
      children: ReactNode;
      onClick?: never;
    }
  | {
      kind: "button";
      onClick: () => void;
      children: ReactNode;
      href?: never;
    };
```

Implementation:

```tsx
function Action(props: ActionProps) {
  const className =
    "inline-flex rounded-md border px-4 py-2";

  switch (props.kind) {
    case "link":
      return (
        <a
          href={props.href}
          className={className}
        >
          {props.children}
        </a>
      );

    case "button":
      return (
        <button
          type="button"
          onClick={props.onClick}
          className={className}
        >
          {props.children}
        </button>
      );

    default:
      return assertNever(props);
  }
}
```

Valid usage:

```tsx
<Action
  kind="link"
  href="/developers"
>
  View developers
</Action>
```

```tsx
<Action
  kind="button"
  onClick={handleRefresh}
>
  Refresh results
</Action>
```

Invalid usage:

```tsx
<Action
  kind="link"
  href="/developers"
  onClick={handleRefresh}
>
  View developers
</Action>
```

The last example violates the component's intended prop contract.

The optional `never` properties help prevent incompatible properties from being supplied together.

With `exactOptionalPropertyTypes` disabled, an explicitly supplied `undefined` may still be accepted for an optional `never` property.

This component also demonstrates an accessibility principle:

Use links for navigation and buttons for actions.

### 9.29 Discriminated form field configurations

```typescript
type FormField =
  | {
      type: "text";
      name: string;
      label: string;
      placeholder?: string;
    }
  | {
      type: "number";
      name: string;
      label: string;
      min?: number;
      max?: number;
    }
  | {
      type: "select";
      name: string;
      label: string;
      options: {
        label: string;
        value: string;
      }[];
    };
```

A renderer can select the appropriate control.

```tsx
function FieldRenderer({
  field,
}: {
  field: FormField;
}) {
  switch (field.type) {
    case "text":
      return (
        <label>
          {field.label}

          <input
            type="text"
            name={field.name}
            placeholder={field.placeholder}
          />
        </label>
      );

    case "number":
      return (
        <label>
          {field.label}

          <input
            type="number"
            name={field.name}
            min={field.min}
            max={field.max}
          />
        </label>
      );

    case "select":
      return (
        <label>
          {field.label}

          <select name={field.name}>
            {field.options.map(option => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </label>
      );

    default:
      return assertNever(field);
  }
}
```

The type system ensures that select fields contain options.

This example illustrates configuration-driven rendering.

A production form would also need value management, validation, accessible error messages and submission handling.

### 9.30 Runtime validation with Zod

Discriminated unions are compile-time constructs.

Zod can establish corresponding runtime validation.

```typescript
import { z } from "zod";

const technologyResultSchema = z.object({
  id: z.string(),
  type: z.literal("technology"),
  title: z.string(),
  url: z.string().nullable(),
  score: z.number(),
});

const developerResultSchema = z.object({
  id: z.string(),
  type: z.literal("developer"),
  username: z.string(),
  profileUrl: z.string(),
  avatarUrl: z.string(),
});

const locationResultSchema = z.object({
  id: z.string(),
  type: z.literal("location"),
  name: z.string(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});
```

Combine the schemas:

```typescript
const discoverResultSchema =
  z.discriminatedUnion("type", [
    technologyResultSchema,
    developerResultSchema,
    locationResultSchema,
  ]);
```

Infer the TypeScript type:

```typescript
type DiscoverResult =
  z.infer<typeof discoverResultSchema>;
```

This approach establishes a common source for runtime validation and compile-time domain types.

The URL fields in this simplified example validate strings only. Production schemas should enforce the application's URL and protocol requirements.

### 9.31 z.union versus z.discriminatedUnion

An ordinary union:

```typescript
const resultSchema = z.union([
  technologyResultSchema,
  developerResultSchema,
  locationResultSchema,
]);
```

A discriminated union:

```typescript
const resultSchema =
  z.discriminatedUnion("type", [
    technologyResultSchema,
    developerResultSchema,
    locationResultSchema,
  ]);
```

| Characteristic | z.union | z.discriminatedUnion |
|---|---|---|
| Shared discriminant required | No | Yes |
| Suitable for unrelated primitive types | Yes | No, not directly |
| Variant selection | Tries candidate schemas | Uses discriminator information |
| Domain variants | Supported | Particularly appropriate |
| Error reporting | May contain errors from multiple alternatives | Can focus on the selected variant |

A discriminated union can avoid attempting every alternative when the discriminator identifies the appropriate schema.

The actual performance benefit depends on schema complexity, input characteristics and the library implementation.

### 9.32 Zod safeParse as a discriminated union

Zod's `safeParse` is itself a practical example of a discriminated union.

```typescript
const parsed =
  discoverResultSchema.safeParse(rawData);
```

```typescript
if (parsed.success) {
  console.log(parsed.data);
} else {
  console.error(parsed.error.issues);
}
```

Conceptually, the return type resembles:

```typescript
type SafeParseResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: z.ZodError;
    };
```

The `success` property identifies the result variant.

This explains why TypeScript allows access to `parsed.data` inside the success branch and `parsed.error` inside the failure branch.

The exact library type contains additional details.

### 9.33 Validating heterogeneous collections

```typescript
const discoverResultsSchema =
  z.array(discoverResultSchema);
```

```typescript
const rawData: unknown =
  await response.json();

const results =
  discoverResultsSchema.parse(rawData);
```

Every item is validated against the corresponding domain variant.

An invalid item causes this complete array parse to fail.

If the application requires partial success, it must implement a deliberate per-item validation and error-reporting policy.

### 9.34 Unknown discriminants

Consider external data:

```typescript
const rawData = {
  id: "1",
  type: "unsupported",
};
```

```typescript
const result =
  discoverResultSchema.safeParse(rawData);
```

The schema rejects the unsupported variant.

This is important when consuming:

- External APIs.
- Browser storage.
- WebSocket messages.
- Third-party configuration.
- Older persisted application data.

TypeScript alone cannot prevent unsupported runtime discriminants from arriving.

### 9.35 Strict object validation

TypeScript does not guarantee exact object shapes.

Zod object schemas strip unrecognized properties by default.

When unknown properties should be rejected, Zod 4 provides strict object schemas.

```typescript
const strictDeveloperSchema = z.strictObject({
  type: z.literal("developer"),
  username: z.string(),
});
```

The following input is rejected:

```typescript
strictDeveloperSchema.safeParse({
  type: "developer",
  username: "octocat",
  unexpected: true,
});
```

Choose the unknown-property policy deliberately.

Strict rejection is not always preferable for external APIs that may add new fields over time.

### 9.36 Persisted data and schema versions

A future Bookmarks implementation may persist data in browser storage.

```typescript
type PersistedBookmarksV1 = {
  version: 1;
  items: Bookmark[];
};
```

A later version may introduce a different structure.

```typescript
type PersistedBookmarksV2 = {
  version: 2;
  bookmarks: Bookmark[];
  updatedAt: string;
};
```

```typescript
type PersistedBookmarks =
  | PersistedBookmarksV1
  | PersistedBookmarksV2;
```

The version number acts as a numeric discriminant.

A migration function can normalize older versions.

```typescript
function migrateBookmarks(
  data: PersistedBookmarks,
  migrationTime: string
): PersistedBookmarksV2 {
  switch (data.version) {
    case 1:
      return {
        version: 2,
        bookmarks: data.items,
        updatedAt: migrationTime,
      };

    case 2:
      return data;

    default:
      return assertNever(data);
  }
}
```

The migration time is supplied as an argument.

This keeps the migration deterministic with respect to its inputs.

Persisted data must be validated before being passed to the migration function.

The actual Bookmarks persistence format and migration policy remain future architectural decisions.

### 9.37 Handler registries with mapped types

A discriminated union can be transformed into a mapping of discriminants to handlers.

```typescript
type ResultHandlers = {
  [TType in DiscoverResult["type"]]:
    (result: ResultOf<TType>) => string;
};
```

Define the registry:

```typescript
const handlers = {
  technology: result => result.title,

  developer: result => result.username,

  location: result => result.name,
} satisfies ResultHandlers;
```

This ensures that every known result type has a corresponding handler.

However, dynamically invoking the registry is not always straightforward.

```typescript
// TypeScript may reject this:
// handlers[result.type](result);
```

The compiler may not preserve the correlation between the dynamically selected handler and the associated union member.

A switch-based dispatcher is a straightforward solution.

```typescript
function dispatchResult(
  result: DiscoverResult
): string {
  switch (result.type) {
    case "technology":
      return handlers.technology(result);

    case "developer":
      return handlers.developer(result);

    case "location":
      return handlers.location(result);

    default:
      return assertNever(result);
  }
}
```

More advanced correlated generic designs are possible.

Do not introduce them unless they provide a meaningful architectural benefit.

### 9.38 Destructuring discriminated unions

Consider:

```typescript
type OperationResult =
  | {
      success: true;
      payload: string;
    }
  | {
      success: false;
      payload: Error;
    };
```

Modern TypeScript can preserve certain correlations when destructuring into immutable bindings.

```typescript
function handleOperation(
  result: OperationResult
) {
  const { success, payload } = result;

  if (success) {
    return payload.toUpperCase();
  }

  return payload.message;
}
```

However, narrowing can be lost when:

- Variables are independently reassigned.
- Rest destructuring separates the discriminant from the associated data.
- Values are passed independently through unrelated abstractions.

When narrowing becomes difficult to understand, keep the original object intact and narrow it directly.

### 9.39 Nested discriminated unions

Different levels of an application model can have their own discriminants.

```typescript
type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "success";
      selected: DiscoverResult | null;
    }
  | {
      status: "error";
      error: Error;
    };
```

```typescript
function getSelectedDeveloper(
  state: SearchState
): string | null {
  if (state.status !== "success") {
    return null;
  }

  if (state.selected?.type !== "developer") {
    return null;
  }

  return state.selected.username;
}
```

The first discriminant identifies the application state.

The second identifies the selected domain entity.

These discriminants represent different concerns.

### 9.40 Numeric discriminants

```typescript
type ApiResponse =
  | {
      status: 200;
      data: string[];
    }
  | {
      status: 404;
      message: string;
    }
  | {
      status: 500;
      requestId: string;
    };
```

```typescript
function handleResponse(
  response: ApiResponse
) {
  switch (response.status) {
    case 200:
      return response.data;

    case 404:
      return response.message;

    case 500:
      return response.requestId;

    default:
      return assertNever(response);
  }
}
```

Numeric discriminants are useful for finite status codes, protocol versions and operation identifiers.

However, a real HTTP response can contain many other status codes.

The application must validate or normalize the actual response before treating it as this limited union.

---

## 10. Execution Flow

### 10.1 Type narrowing

```mermaid
flowchart TD
    A[Receive DiscoverResult] --> B{Inspect type}
    B -->|technology| C[Technology variant]
    B -->|developer| D[Developer variant]
    B -->|location| E[Location variant]
    C --> F[Access title and score]
    D --> G[Access username and profile URL]
    E --> H[Access name and coordinates]
```

### 10.2 Discover normalization and rendering

```mermaid
flowchart TD
    A[Technology API] --> D[Technology adapter]
    B[Developer API] --> E[Developer adapter]
    C[Location API] --> F[Location adapter]

    D --> G[DiscoverResult union]
    E --> G
    F --> G

    G --> H[Result dispatcher]
    H --> I{Result type}

    I -->|technology| J[Technology card]
    I -->|developer| K[Developer card]
    I -->|location| L[Location card]
```

External responses should be validated at the appropriate boundary before normalization.

### 10.3 Runtime schema validation

```mermaid
flowchart TD
    A[Unknown external data] --> B[Inspect discriminant]
    B --> C{Recognized variant?}
    C -->|No| D[Validation failure]
    C -->|Yes| E[Select variant schema]
    E --> F[Validate associated properties]
    F --> G{Valid data?}
    G -->|No| D
    G -->|Yes| H[Validated domain object]
    H --> I[Application logic]
```

### 10.4 Exhaustive checking

```mermaid
flowchart TD
    A[Define domain union] --> B[Implement variant handler]
    B --> C[Handle known variants]
    C --> D{Any variants remaining?}
    D -->|No| E[Remaining type is never]
    D -->|Yes| F[Remaining type is a union member]
    F --> G[TypeScript compilation error]
    G --> H[Implement missing variant]
    H --> C
```

This diagram represents compile-time analysis.

### 10.5 Reducer execution

```mermaid
flowchart LR
    A[Current state] --> C[Pure reducer]
    B[Discriminated action] --> C
    C --> D{Action type}
    D -->|Added| E[Add bookmark]
    D -->|Removed| F[Remove bookmark]
    D -->|Cleared| G[Clear bookmarks]
    E --> H[Next state]
    F --> H
    G --> H
```

### 10.6 Application state transitions

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Submitting: submit
    Submitting --> Submitted: resolve
    Submitting --> Failed: reject
    Failed --> Submitting: submit
    Failed --> Idle: reset
    Submitted --> Idle: reset
```

### 10.7 Persisted data migration

```mermaid
flowchart TD
    A[Read persisted data] --> B[Parse JSON]
    B --> C[Validate persisted schema]
    C --> D{Schema version}
    D -->|Version 1| E[Migrate to version 2]
    D -->|Version 2| F[Use existing structure]
    D -->|Unsupported| G[Apply recovery policy]
    E --> H[Current domain state]
    F --> H
```

Malformed JSON and invalid schemas must also be handled by the recovery policy.

---

## 11. When Not to Use Discriminated Unions

### 11.1 All values share the same structure

```typescript
interface Repository {
  id: number;
  name: string;
  stars: number;
}
```

If every repository has the same required structure, a discriminated union may be unnecessary.

### 11.2 A simple primitive union is sufficient

```typescript
type Theme = "light" | "dark";
```

There is no associated variant-specific data.

A primitive union adequately describes the alternatives.

### 11.3 Independent properties are not mutually exclusive

Consider:

```typescript
interface UserPreferences {
  darkMode: boolean;
  notificationsEnabled: boolean;
}
```

Both preferences can vary independently.

Creating a separate union member for every possible combination would introduce unnecessary complexity.

### 11.4 A library already provides the required state model

TanStack Query already models server-state lifecycles.

Avoid duplicating the entire query state in a custom discriminated union unless an application-specific view model is required.

### 11.5 Behavior varies dynamically

A plugin system may support variants that are registered dynamically at runtime.

A closed compile-time union may not adequately describe an open-ended extension mechanism.

A registry with runtime validation may be more appropriate.

### 11.6 Excessive state combinations

A complex workflow can produce many combinations of state.

Rather than creating one enormous union, consider:

- Independent state dimensions.
- Nested state models.
- State machines.
- Statecharts.
- Feature-specific state ownership.

Use the simplest model that accurately represents the domain.

---

## 12. Architectural Alternatives

| Approach | Appropriate Use |
|---|---|
| Ordinary interface | Values with a common structure |
| Optional properties | Genuinely optional information |
| Primitive union | Finite values without associated data |
| Discriminated union | Finite alternatives with different required properties |
| Intersection type | Combining required structures |
| Generic type | Preserving reusable type relationships |
| Class polymorphism | Behavior-oriented object hierarchies |
| Handler registry | Configurable behavior selection |
| State machine | Explicit states and transitions |
| Runtime schema | Validating unknown data |
| Separate domain models | Alternatives that do not require common processing |

### 12.1 Discriminated unions versus optional properties

Optional properties represent information that may legitimately be absent.

Discriminated unions represent relationships between alternative structures.

For example:

```typescript
type Developer = {
  username: string;
  bio?: string;
};
```

A biography may genuinely be absent.

There is no need to create separate developer variants solely for the presence or absence of a biography.

### 12.2 Discriminated unions versus generics

Generics describe reusable relationships.

Discriminated unions describe alternatives.

They can be combined.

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

### 12.3 Discriminated unions versus inheritance

A class hierarchy may provide polymorphic behavior.

```typescript
abstract class Shape {
  abstract area(): number;
}
```

A discriminated union can instead represent plain data and delegate behavior to functions.

```typescript
type Shape =
  | { kind: "circle"; radius: number }
  | {
      kind: "rectangle";
      width: number;
      height: number;
    };
```

Plain-data unions are particularly useful for:

- API responses.
- JSON serialization.
- React props.
- Reducer actions.
- Persisted state.

Class-based designs may be appropriate when encapsulated behavior and object lifecycle are central requirements.

### 12.4 Discriminated unions versus state machines

A discriminated union defines the possible state shapes.

A state machine defines the possible states and the permitted transitions between them.

They are complementary rather than mutually exclusive approaches.

### 12.5 Discriminated unions versus separate feature collections

Discover could maintain separate collections:

```typescript
interface DiscoverCollections {
  technology: TechnologyDiscoverResult[];
  developers: DeveloperDiscoverResult[];
  locations: LocationDiscoverResult[];
}
```

Alternatively, a heterogeneous collection can be used:

```typescript
type DiscoverCollection =
  DiscoverResult[];
```

Separate collections are useful for independent loading, pagination and error handling.

A heterogeneous collection is useful for shared processing, unified rendering and cross-category operations.

SignalBoard's independent Discover queries illustrate why a unified domain type does not require a unified query lifecycle.

---

## 13. Trade-offs and Limitations

### Advantages

- Stronger domain modelling.
- Safer access to variant-specific properties.
- Reduced unnecessary undefined checks.
- Improved IDE autocomplete.
- More explicit application states.
- Exhaustive checking.
- Safer refactoring.
- Better reducer action contracts.
- Improved component prop modelling.
- Compatibility with plain-data serialization.
- Clearer API response contracts.

### Limitations

- Large unions can become difficult to maintain.
- Every new variant may require updates to multiple consumers.
- TypeScript does not enforce runtime validity.
- Structural typing does not guarantee exact object shapes.
- Incorrect custom predicates can undermine type safety.
- Generic correlations may be difficult for the compiler to preserve.
- State unions do not automatically enforce valid transitions.
- Closed unions may be unsuitable for dynamic extension systems.

### 13.1 Security considerations

A discriminant is not evidence of authorization.

Consider:

```typescript
type User =
  | {
      role: "admin";
      username: string;
    }
  | {
      role: "member";
      username: string;
    };
```

A client-supplied object containing `role: "admin"` must not be trusted merely because it satisfies the TypeScript type or a runtime schema.

Authorization must be enforced using trusted server-side identity and permissions.

Similarly, runtime schema validation does not automatically:

- Sanitize HTML.
- Establish safe URL protocols.
- Authenticate API requests.
- Protect credentials.
- Prevent malicious business operations.

### 13.2 Accessibility considerations

Discriminated component props can help establish correct semantic elements.

For example:

- Navigation variants render links.
- Action variants render buttons.
- Loading variants announce status appropriately.
- Error variants expose accessible feedback.

However, type safety alone does not guarantee accessibility.

Keyboard interaction, focus management, semantic markup and assistive technology behavior still require deliberate implementation and testing.

---

## 14. Performance Considerations

### 14.1 Compile-time cost

TypeScript performs union analysis during type checking.

The type declaration itself does not introduce JavaScript runtime overhead.

Very large unions combined with recursive conditional types and mapped types can increase compiler workload.

### 14.2 Runtime discriminant checks

```typescript
if (result.type === "developer") {
  return result.username;
}
```

This is an ordinary JavaScript property access and comparison.

It does not perform runtime TypeScript type checking.

### 14.3 Switch statements

A switch statement selects behavior according to the discriminant.

The actual execution strategy depends on the JavaScript engine.

Do not assume every switch statement is guaranteed to execute in constant time.

For small domain unions, readability and correctness generally matter more than dispatch micro-optimizations.

### 14.4 Collection filtering

```typescript
const developers = results.filter(
  result => result.type === "developer"
);
```

For a dense collection of n items:

- Time complexity is O(n).
- Additional output space is O(k), where k is the number of matching items.

The discriminated union does not change the underlying filtering algorithm.

### 14.5 Repeated category filtering

Consider:

```typescript
const technology = results.filter(
  result => result.type === "technology"
);

const developers = results.filter(
  result => result.type === "developer"
);

const locations = results.filter(
  result => result.type === "location"
);
```

This performs three collection passes.

For a fixed number of categories, the overall asymptotic complexity remains O(n).

A single-pass grouping implementation may reduce repeated work.

```typescript
interface GroupedResults {
  technology: TechnologyDiscoverResult[];
  developer: DeveloperDiscoverResult[];
  location: LocationDiscoverResult[];
}
```

```typescript
function groupResults(
  results: readonly DiscoverResult[]
): GroupedResults {
  const groups: GroupedResults = {
    technology: [],
    developer: [],
    location: [],
  };

  for (const result of results) {
    switch (result.type) {
      case "technology":
        groups.technology.push(result);
        break;

      case "developer":
        groups.developer.push(result);
        break;

      case "location":
        groups.location.push(result);
        break;

      default:
        assertNever(result);
    }
  }

  return groups;
}
```

The function mutates newly created local arrays.

It does not mutate the input collection.

This connects discriminated unions with pure functions and controlled local mutation.

### 14.6 Runtime validation

Zod validation introduces runtime processing.

A discriminated union schema can use the discriminator to identify the relevant validation branch.

This may reduce unnecessary schema evaluation compared with trying multiple alternatives.

Measure performance before making optimization decisions.

### 14.7 React rendering

Discriminated unions do not automatically prevent component re-renders.

Rendering performance still depends on:

- State ownership.
- Component boundaries.
- Reference identity.
- React reconciliation.
- Memoization.
- List size.
- Virtualization.

### 14.8 Large datasets

For large SportMetrics datasets, repeatedly filtering thousands of heterogeneous records in the browser may be inappropriate.

Database queries, server-side aggregation, pagination and indexing may provide better architectural solutions.

A type-safe union does not replace appropriate data-processing architecture.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Missing discriminant

```typescript
const rawData = {
  username: "octocat",
};
```

The runtime object does not identify its variant.

A discriminated schema should reject it.

### 15.2 Unknown discriminant

```typescript
const rawData = {
  type: "unsupported",
};
```

The value may originate from an external API, a newer application version or malformed storage.

Runtime validation must handle it.

### 15.3 Duplicate discriminant values

```typescript
type Result =
  | {
      type: "developer";
      username: string;
    }
  | {
      type: "developer";
      followers: number;
    };
```

Checking `type === "developer"` cannot distinguish the two alternatives.

Use distinct discriminants or introduce another meaningful discriminator.

### 15.4 Missing variant-specific properties

```typescript
const rawData = {
  type: "location",
  name: "Washington",
};
```

The discriminant is recognized.

However, required coordinates are missing.

Checking only the discriminant is not sufficient runtime validation.

### 15.5 Invalid domain values

```typescript
const rawData = {
  type: "location",
  name: "Washington",
  latitude: 500,
  longitude: -77,
};
```

The properties have the expected primitive types.

But the latitude is invalid.

Runtime schemas should also enforce domain constraints.

### 15.6 Additional properties

A value may contain fields from another variant while still satisfying the required structural type.

Use strict schemas or explicit forbidden-property constraints when exactness is important.

### 15.7 Literal widening

```typescript
const result = {
  type: "developer",
  username: "octocat",
};
```

The discriminant may be inferred as `string`.

Use contextual typing, a type annotation, `satisfies` or `as const` as appropriate.

### 15.8 Nullable union values

```typescript
type SelectedResult =
  DiscoverResult | null;
```

The consumer must handle null before accessing variant-specific properties.

```typescript
if (selectedResult?.type === "location") {
  console.log(selectedResult.latitude);
}
```

### 15.9 Empty collections

```typescript
const results: DiscoverResult[] = [];
```

The collection is valid.

The union constrains individual elements, not the minimum collection length.

### 15.10 Non-exhaustive handlers

Adding a new variant without updating consumers can introduce missing rendering or processing behavior.

Use exhaustive checking for closed domain unions.

### 15.11 Runtime failures in exhaustive branches

```typescript
function assertNever(value: never): never {
  throw new Error("Unhandled union variant");
}
```

TypeScript may consider this branch unreachable.

Nevertheless, malformed runtime data or unsafe assertions can cause it to execute.

The function provides a defensive failure mechanism.

It does not replace boundary validation.

### 15.12 Incorrect type predicates

```typescript
function isDeveloper(
  result: DiscoverResult
): result is DeveloperDiscoverResult {
  return true;
}
```

TypeScript trusts the declared predicate.

The implementation is incorrect.

A type predicate must accurately reflect the runtime condition it claims to establish.

### 15.13 Persisted data from older versions

Stored JSON may contain an obsolete variant.

A persistence layer should define:

- Supported versions.
- Runtime validation.
- Migration behavior.
- Recovery behavior.
- Whether unsupported data is retained, quarantined or discarded.

Do not silently assume that previously persisted data conforms to the latest type declarations.

### 15.14 Serialization limitations

Discriminants consisting of strings, numbers and booleans serialize naturally to JSON.

However, associated values may not.

Examples:

- Error objects.
- Date objects.
- Map and Set.
- Functions.
- Class instances.
- Undefined values.

A serializable domain representation should be defined deliberately.

### 15.15 Independent asynchronous operations

A union describing a single request cannot automatically represent several independent requests.

Discover may have:

- Technology results successfully loaded.
- Developer results still loading.
- Location results failed.

A single global status would lose this information.

Separate state ownership is more appropriate when operations have independent lifecycles.

### 15.16 Stale asynchronous responses

A valid action can still be inappropriate for the current request.

```typescript
{
  type: "request/succeeded",
  data: results,
}
```

If the action belongs to an obsolete request, applying it may overwrite newer data.

Discriminated unions do not automatically solve race conditions.

Request identity, cancellation or another concurrency policy is required.

### 15.17 Conflicting intersections

```typescript
type Impossible =
  { type: "developer" } &
  { type: "location" };
```

No ordinary value can satisfy both conflicting literal requirements.

Avoid accidentally combining incompatible variants through intersections.

### 15.18 Excessive variant proliferation

If a model contains dozens of variants representing combinations of unrelated properties, reconsider the domain design.

Independent state dimensions or nested unions may provide a clearer representation.

---

## 16. Debugging and Troubleshooting

| Symptom | Possible Cause | Resolution |
|---|---|---|
| Property does not exist on union type | Variant has not been narrowed | Check the discriminant |
| Type string is not assignable to a literal type | Literal widening | Use contextual typing or satisfies |
| Argument is not assignable to never | Unhandled variant | Add the missing case |
| Unexpected undefined property | Incorrect optional-property model | Introduce required variant properties |
| Runtime object contains invalid fields | Missing runtime validation | Validate external data |
| Filter result remains a broad union | Predicate not inferred or declared | Use an appropriate type predicate |
| Dynamic handler invocation fails | Lost type correlation | Use a typed dispatcher |
| Reducer accepts incorrect action | Action contract too broad | Define discriminated action variants |
| Narrowing disappears after destructuring | Correlation was lost | Narrow the original object |
| Persisted data fails validation | Schema version mismatch | Validate and migrate supported versions |

### 16.1 Inspect the discriminant

Use an IDE breakpoint.

Inspect:

```typescript
result.type
```

Determine whether the actual runtime value matches the expected variant.

### 16.2 Inspect the inferred type

Hover over the result variable:

```typescript
function inspect(result: DiscoverResult) {
  // Inspect the type here.

  if (result.type === "developer") {
    // Inspect the narrowed type here.
    console.log(result.username);
  }
}
```

The IDE should display the complete union before narrowing and the developer variant inside the branch.

### 16.3 Inspect derived types

Temporary type aliases can help investigate complex unions.

```typescript
type AvailableTypes =
  DiscoverResult["type"];
```

```typescript
type DeveloperOnly = Extract<
  DiscoverResult,
  { type: "developer" }
>;
```

```typescript
type WithoutLocations = Exclude<
  DiscoverResult,
  { type: "location" }
>;
```

Hover over these aliases to inspect their resolved structures.

### 16.4 Investigate exhaustiveness errors

If TypeScript reports:

```text
Argument of type X is not assignable
to parameter of type never.
```

at an exhaustive assertion, determine which variant remains unhandled.

Do not suppress the error with:

```typescript
assertNever(result as never);
```

That defeats the purpose of exhaustive checking.

### 16.5 Inspect Zod validation failures

```typescript
const parsed =
  discoverResultSchema.safeParse(rawData);

if (!parsed.success) {
  console.error(parsed.error.issues);
}
```

Investigate:

- Missing discriminants.
- Unknown discriminants.
- Missing properties.
- Incorrect primitive types.
- Invalid domain values.
- Unexpected nested structures.

Avoid logging sensitive raw payloads in production.

### 16.6 Separate runtime and compile-time problems

Compile-time investigation:

```bash
npx tsc --noEmit
```

Runtime investigation:

- IDE breakpoints.
- Network inspection.
- Browser developer tools.
- React Developer Tools.
- Runtime schema validation.
- Automated tests.

A type declaration may be correct while the actual API response is invalid.

### 16.7 Recommended investigation process

1. Identify the declared union.
2. Identify the discriminant.
3. Inspect the actual runtime value.
4. Determine which variant is expected.
5. Inspect TypeScript's narrowed type.
6. Verify the associated required properties.
7. Check the runtime validation boundary.
8. Check whether every variant is handled.
9. Correct the model or consumer.
10. Add a regression test.

---

## 17. Automated Testing

Discriminated unions require both runtime behavior verification and compile-time type verification.

The following examples use Vitest.

### 17.1 Test fixtures

```typescript
const technologyResult = {
  id: "1",
  type: "technology",
  title: "Understanding React",
  url: "https://example.com/react",
  score: 100,
} satisfies TechnologyDiscoverResult;

const developerResult = {
  id: "1",
  type: "developer",
  username: "octocat",
  profileUrl: "https://github.com/octocat",
  avatarUrl: "https://example.com/avatar.png",
} satisfies DeveloperDiscoverResult;

const locationResult = {
  id: "2",
  type: "location",
  name: "Washington",
  latitude: 38.8951,
  longitude: -77.0364,
} satisfies LocationDiscoverResult;
```

Using `satisfies` verifies that fixtures conform to their domain variants.

### 17.2 Testing variant-specific behavior

```typescript
import { describe, expect, it } from "vitest";

describe("getResultLabel", () => {
  it("returns a technology title", () => {
    expect(
      getResultLabel(technologyResult)
    ).toBe("Understanding React");
  });

  it("returns a developer username", () => {
    expect(
      getResultLabel(developerResult)
    ).toBe("octocat");
  });

  it("returns a location name", () => {
    expect(
      getResultLabel(locationResult)
    ).toBe("Washington");
  });
});
```

Every variant should receive appropriate behavior coverage.

### 17.3 Parameterized variant testing

```typescript
const cases: {
  result: DiscoverResult;
  expected: string;
}[] = [
  {
    result: technologyResult,
    expected: "Understanding React",
  },
  {
    result: developerResult,
    expected: "octocat",
  },
  {
    result: locationResult,
    expected: "Washington",
  },
];

describe("getResultLabel", () => {
  it.each(cases)(
    "returns the correct label for $result.type",
    ({ result, expected }) => {
      expect(getResultLabel(result))
        .toBe(expected);
    }
  );
});
```

Parameterized tests reduce repetitive test structure while preserving the important differences between cases.

### 17.4 Testing composite identity

```typescript
describe("getDiscoverResultKey", () => {
  it("includes the discriminant", () => {
    expect(
      getDiscoverResultKey(technologyResult)
    ).toBe("technology:1");
  });

  it("distinguishes different categories", () => {
    expect(
      getDiscoverResultKey(technologyResult)
    ).not.toBe(
      getDiscoverResultKey(developerResult)
    );
  });
});
```

### 17.5 Testing deduplication

```typescript
describe("deduplicateResults", () => {
  it("removes duplicate entities", () => {
    const result = deduplicateResults([
      technologyResult,
      technologyResult,
    ]);

    expect(result).toEqual([
      technologyResult,
    ]);
  });

  it("preserves equal IDs across categories", () => {
    const result = deduplicateResults([
      technologyResult,
      developerResult,
    ]);

    expect(result).toEqual([
      technologyResult,
      developerResult,
    ]);
  });

  it("preserves the first occurrence", () => {
    const updated = {
      ...technologyResult,
      score: 200,
    };

    const result = deduplicateResults([
      technologyResult,
      updated,
    ]);

    expect(result[0]).toBe(technologyResult);
  });
});
```

### 17.6 Testing runtime schema validation

```typescript
describe("discoverResultSchema", () => {
  it("accepts a technology result", () => {
    const parsed =
      discoverResultSchema.safeParse(
        technologyResult
      );

    expect(parsed.success).toBe(true);
  });

  it("accepts a developer result", () => {
    const parsed =
      discoverResultSchema.safeParse(
        developerResult
      );

    expect(parsed.success).toBe(true);
  });

  it("accepts a location result", () => {
    const parsed =
      discoverResultSchema.safeParse(
        locationResult
      );

    expect(parsed.success).toBe(true);
  });

  it("rejects an unsupported discriminant", () => {
    const parsed =
      discoverResultSchema.safeParse({
        id: "1",
        type: "unsupported",
      });

    expect(parsed.success).toBe(false);
  });

  it("rejects a missing discriminant", () => {
    const parsed =
      discoverResultSchema.safeParse({
        id: "1",
        username: "octocat",
      });

    expect(parsed.success).toBe(false);
  });

  it("rejects missing variant properties", () => {
    const parsed =
      discoverResultSchema.safeParse({
        id: "1",
        type: "developer",
      });

    expect(parsed.success).toBe(false);
  });

  it("rejects invalid coordinate ranges", () => {
    const parsed =
      discoverResultSchema.safeParse({
        ...locationResult,
        latitude: 100,
      });

    expect(parsed.success).toBe(false);
  });
});
```

### 17.7 Testing boundary values

```typescript
describe("locationResultSchema", () => {
  it.each([-90, 0, 90])(
    "accepts latitude %s",
    latitude => {
      const parsed =
        locationResultSchema.safeParse({
          ...locationResult,
          latitude,
        });

      expect(parsed.success).toBe(true);
    }
  );

  it.each([-90.01, 90.01])(
    "rejects latitude %s",
    latitude => {
      const parsed =
        locationResultSchema.safeParse({
          ...locationResult,
          latitude,
        });

      expect(parsed.success).toBe(false);
    }
  );
});
```

This combines runtime schema validation with boundary-value analysis.

### 17.8 Testing variant filtering

```typescript
describe("filterByType", () => {
  const results: DiscoverResult[] = [
    technologyResult,
    developerResult,
    locationResult,
  ];

  it("returns developer results", () => {
    expect(
      filterByType(results, "developer")
    ).toEqual([developerResult]);
  });

  it("returns location results", () => {
    expect(
      filterByType(results, "location")
    ).toEqual([locationResult]);
  });

  it("handles an empty collection", () => {
    expect(
      filterByType([], "developer")
    ).toEqual([]);
  });
});
```

### 17.9 Compile-time type testing

```typescript
import { expectTypeOf } from "vitest";

const results: DiscoverResult[] = [
  technologyResult,
  developerResult,
  locationResult,
];

expectTypeOf(
  filterByType(results, "developer")
).toEqualTypeOf<DeveloperDiscoverResult[]>();

expectTypeOf(
  filterByType(results, "location")
).toEqualTypeOf<LocationDiscoverResult[]>();
```

These assertions must be evaluated by a TypeScript type-checking process.

An ordinary transpile-only runtime test run does not independently verify them.

### 17.10 Negative type testing

```typescript
// @ts-expect-error: unsupported result category.
filterByType(results, "unsupported");
```

```typescript
// @ts-expect-error: missing developer properties.
const invalid: DiscoverResult = {
  id: "1",
  type: "developer",
};
```

Negative type tests verify that invalid operations are rejected.

Keep them in dedicated type-test files where appropriate.

### 17.11 Testing exhaustive checking

A dedicated type-test fixture can verify the exhaustive assertion contract.

```typescript
type TestVariant =
  | { type: "first" }
  | { type: "second" };

function incompleteHandler(
  value: TestVariant
): string {
  switch (value.type) {
    case "first":
      return "First";

    default:
      // @ts-expect-error: second is unhandled.
      return assertNever(value);
  }
}
```

If the unhandled variant is removed or handled, the expected-error directive becomes unnecessary and TypeScript reports it.

### 17.12 Testing reducer actions

```typescript
const bookmark: DeveloperBookmark = {
  id: "1",
  type: "developer",
  username: "octocat",
  profileUrl: "https://github.com/octocat",
  savedAt: "2026-01-01T12:00:00.000Z",
};
```

```typescript
describe("bookmarkReducer", () => {
  it("adds a bookmark", () => {
    const state: Bookmark[] = [];

    const result = bookmarkReducer(state, {
      type: "bookmark/added",
      bookmark,
    });

    expect(result).toEqual([bookmark]);
    expect(state).toEqual([]);
  });

  it("does not add duplicates", () => {
    const state = [bookmark];

    const result = bookmarkReducer(state, {
      type: "bookmark/added",
      bookmark,
    });

    expect(result).toBe(state);
  });

  it("removes the matching bookmark", () => {
    const result = bookmarkReducer(
      [bookmark],
      {
        type: "bookmark/removed",
        key: "developer:1",
      }
    );

    expect(result).toEqual([]);
  });

  it("preserves state for an unknown key", () => {
    const state = [bookmark];

    const result = bookmarkReducer(state, {
      type: "bookmark/removed",
      key: "developer:unknown",
    });

    expect(result).toBe(state);
  });

  it("clears bookmarks", () => {
    const result = bookmarkReducer(
      [bookmark],
      {
        type: "bookmarks/cleared",
      }
    );

    expect(result).toEqual([]);
  });
});
```

These tests verify the pure reducer's behavior independently of React and persistence.

### 17.13 Testing state transitions

```typescript
describe("transition", () => {
  it("starts a submission from idle", () => {
    const result = transition(
      { status: "idle" },
      { type: "submit" }
    );

    expect(result).toEqual({
      status: "submitting",
    });
  });

  it("completes an active submission", () => {
    const result = transition(
      { status: "submitting" },
      {
        type: "resolve",
        receiptId: "receipt-1",
      }
    );

    expect(result).toEqual({
      status: "submitted",
      receiptId: "receipt-1",
    });
  });

  it("ignores a resolution while idle", () => {
    const state: SubmissionState = {
      status: "idle",
    };

    const result = transition(state, {
      type: "resolve",
      receiptId: "receipt-1",
    });

    expect(result).toBe(state);
  });
});
```

The tests verify that valid state shapes do not automatically imply valid transitions.

### 17.14 Testing React rendering

```tsx
import {
  render,
  screen,
} from "@testing-library/react";

describe("DiscoverResultCard", () => {
  it("renders developer information", () => {
    render(
      <DiscoverResultCard
        result={developerResult}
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

The test assumes the project's React Testing Library and jest-dom matchers are configured.

Equivalent tests should cover technology and location rendering.

### 17.15 Testing discriminated component props

```tsx
describe("Action", () => {
  it("renders a link for navigation", () => {
    render(
      <Action
        kind="link"
        href="/developers"
      >
        View developers
      </Action>
    );

    expect(
      screen.getByRole("link", {
        name: "View developers",
      })
    ).toHaveAttribute(
      "href",
      "/developers"
    );
  });

  it("renders a button for actions", () => {
    render(
      <Action
        kind="button"
        onClick={() => {}}
      >
        Refresh
      </Action>
    );

    expect(
      screen.getByRole("button", {
        name: "Refresh",
      })
    ).toBeInTheDocument();
  });
});
```

Additional tests should verify callback execution and relevant accessibility behavior.

### 17.16 Testing persisted data migration

```typescript
describe("migrateBookmarks", () => {
  it("migrates version 1 to version 2", () => {
    const migrationTime =
      "2026-01-02T12:00:00.000Z";

    const result = migrateBookmarks(
      {
        version: 1,
        items: [bookmark],
      },
      migrationTime
    );

    expect(result).toEqual({
      version: 2,
      bookmarks: [bookmark],
      updatedAt: migrationTime,
    });
  });

  it("preserves current-version data", () => {
    const data: PersistedBookmarksV2 = {
      version: 2,
      bookmarks: [bookmark],
      updatedAt: "2026-01-01T12:00:00.000Z",
    };

    expect(
      migrateBookmarks(
        data,
        "2026-01-02T12:00:00.000Z"
      )
    ).toBe(data);
  });
});
```

Separate runtime schema tests should cover malformed and unsupported persisted data.

### 17.17 Recommended testing strategy

| Test Category | Responsibility |
|---|---|
| Unit tests | Variant-specific behavior |
| Parameterized tests | Consistent behavior across variants |
| Schema tests | Runtime data validity |
| Boundary tests | Domain value limits |
| Type tests | Compile-time relationships |
| Negative type tests | Rejection of invalid structures |
| Reducer tests | Pure state transitions |
| Component tests | Variant-specific rendering |
| Integration tests | API-to-UI data flow |
| Migration tests | Persisted schema compatibility |
| Regression tests | Previously identified failures |

### 17.18 Running verification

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

Runtime tests and type tests verify different concerns.

Both are important for a professional TypeScript application.

---

## 18. Professional Use Cases

### 18.1 Enterprise search

An enterprise search platform may retrieve:

- Employees.
- Documents.
- Departments.
- Projects.
- Customers.

Each result category has different required information.

A discriminated union supports common search processing while preserving domain-specific rendering.

### 18.2 E-commerce product modelling

```typescript
type Product =
  | {
      type: "physical";
      name: string;
      weightKg: number;
      stock: number;
    }
  | {
      type: "digital";
      name: string;
      downloadUrl: string;
    }
  | {
      type: "subscription";
      name: string;
      billingInterval: "monthly" | "yearly";
    };
```

Different product categories require different business rules.

A physical product may require shipping.

A digital product may require download authorization.

A subscription may require recurring billing.

The union makes the associated information explicit.

### 18.3 Financial transaction systems

```typescript
type Transaction =
  | {
      type: "deposit";
      amountInMinorUnits: number;
    }
  | {
      type: "withdrawal";
      amountInMinorUnits: number;
    }
  | {
      type: "transfer";
      amountInMinorUnits: number;
      destinationAccountId: string;
    };
```

The transfer variant requires a destination account.

Runtime validation, authorization, transaction integrity and currency rules must still be enforced independently.

### 18.4 Notification systems

```typescript
type Notification =
  | {
      type: "email";
      recipient: string;
      subject: string;
      body: string;
    }
  | {
      type: "sms";
      phoneNumber: string;
      message: string;
    }
  | {
      type: "push";
      deviceToken: string;
      title: string;
      message: string;
    };
```

A notification service can dispatch each variant to the appropriate delivery mechanism.

### 18.5 WebSocket messages

```typescript
type ServerMessage =
  | {
      event: "connected";
      sessionId: string;
    }
  | {
      event: "message";
      content: string;
    }
  | {
      event: "error";
      code: string;
      message: string;
    };
```

The event property identifies the message structure.

Incoming messages must be validated before dispatch.

### 18.6 File processing

```typescript
type FileProcessingState =
  | { status: "queued" }
  | {
      status: "processing";
      progress: number;
    }
  | {
      status: "completed";
      outputUrl: string;
    }
  | {
      status: "failed";
      error: string;
    };
```

A UI can display different information depending on the processing state.

Progress values and output URLs require runtime validation.

### 18.7 Administration dashboards

Dashboard widgets may represent:

- Summary metrics.
- Time-series charts.
- Tables.
- Activity feeds.
- Alerts.

A discriminated widget configuration can determine which renderer receives which properties.

### 18.8 Design systems

Reusable components can support mutually exclusive prop configurations.

Examples include:

- Links versus buttons.
- Controlled versus uncontrolled inputs.
- Single-select versus multi-select controls.
- Text versus icon-based actions.
- Different dialog behaviors.

Discriminated props can prevent invalid component usage during development.

### 18.9 API client libraries

Generic discriminated results can represent:

- Successful responses.
- Validation failures.
- Authentication failures.
- Rate-limit failures.
- Network failures.

The API client can normalize external errors into a consistent domain model.

Consumers can handle known error categories explicitly.

### 18.10 Sports analytics platforms

SportMetrics may support different statistical entities.

```typescript
type SportsEntity =
  | {
      type: "player";
      id: string;
      name: string;
      pointsPerGame: number;
    }
  | {
      type: "team";
      id: string;
      name: string;
      wins: number;
      losses: number;
    }
  | {
      type: "game";
      id: string;
      homeTeam: string;
      awayTeam: string;
      homeScore: number;
      awayScore: number;
    };
```

A unified sports search feature could use this model.

```typescript
function getSportsEntityLabel(
  entity: SportsEntity
): string {
  switch (entity.type) {
    case "player":
      return entity.name;

    case "team":
      return entity.name;

    case "game":
      return `${entity.homeTeam} vs ${entity.awayTeam}`;

    default:
      return assertNever(entity);
  }
}
```

This pattern is transferable from SignalBoard's Discover feature.

The frontend union does not dictate the database schema.

Players, teams and games may remain separate relational entities in PostgreSQL.

The union can be introduced at the API or application domain boundary.

### 18.11 Data-processing pipelines

A data pipeline may return different processing outcomes.

```typescript
type ImportResult =
  | {
      status: "success";
      importedRows: number;
    }
  | {
      status: "partial";
      importedRows: number;
      rejectedRows: number;
    }
  | {
      status: "failed";
      reason: string;
    };
```

This distinguishes complete success, partial success and failure.

The model is useful when presenting ETL results, import summaries and operational dashboards.

---

## 19. Interview Preparation

### Question 1: What is a discriminated union?

<details>
<summary>View answer</summary>

A discriminated union is a union of types that share a common identifying property with distinct literal values.

TypeScript uses the value of that property to narrow the union to the appropriate variant.

</details>

### Question 2: What is a discriminant?

<details>
<summary>View answer</summary>

A discriminant is the shared property that identifies which variant of a union is being represented.

Common examples include type, kind, status and success.

</details>

### Question 3: What is the difference between a union and a discriminated union?

<details>
<summary>View answer</summary>

A union describes alternative possible types.

A discriminated union is a structured union whose members can be distinguished using a shared identifying property.

Not every union contains a discriminant.

</details>

### Question 4: Why are literal types important?

<details>
<summary>View answer</summary>

Literal types allow a discriminant to represent a specific value rather than a broad primitive type.

Distinct literal values allow TypeScript to identify the corresponding union member.

</details>

### Question 5: How does TypeScript narrow a discriminated union?

<details>
<summary>View answer</summary>

TypeScript uses control-flow analysis.

When a condition or switch branch checks the discriminant, the compiler eliminates union members that cannot satisfy that condition.

</details>

### Question 6: Why use discriminated unions instead of optional properties?

<details>
<summary>View answer</summary>

Optional properties describe information that may be absent.

Discriminated unions can express which properties are required for each alternative.

This helps prevent invalid combinations and unnecessary undefined checks.

</details>

### Question 7: What does never represent?

<details>
<summary>View answer</summary>

Never represents a type with no possible values.

It is useful for identifying unreachable code and verifying that every member of a union has been handled.

</details>

### Question 8: What is exhaustive checking?

<details>
<summary>View answer</summary>

Exhaustive checking verifies that every known alternative of a union has been handled.

A common implementation passes the remaining value to a function that accepts never.

If a variant remains unhandled, TypeScript reports a compilation error.

</details>

### Question 9: What happens when a new union variant is introduced?

<details>
<summary>View answer</summary>

Consumers using exhaustive checking may produce type errors until the new variant is handled.

This helps propagate domain model changes through the application.

Consumers without exhaustive checking may silently omit the new behavior.

</details>

### Question 10: Can discriminated unions validate API responses?

<details>
<summary>View answer</summary>

No.

They establish compile-time relationships.

External data must be validated using a runtime mechanism such as Zod before it can safely be treated as a known domain variant.

</details>

### Question 11: What is z.discriminatedUnion?

<details>
<summary>View answer</summary>

It is a Zod schema constructor for validating alternatives that share a discriminator.

Zod uses the discriminator to identify the relevant variant schema and validates the associated properties.

</details>

### Question 12: How does Zod safeParse use discriminated unions?

<details>
<summary>View answer</summary>

The returned result has a success discriminant.

When success is true, validated data is available.

When success is false, validation error information is available.

</details>

### Question 13: How are discriminated unions used in React?

<details>
<summary>View answer</summary>

They can model component props, reducer actions, asynchronous states, configuration objects and heterogeneous domain entities.

They allow components to narrow their inputs and render the appropriate behavior.

</details>

### Question 14: How are discriminated unions used in reducers?

<details>
<summary>View answer</summary>

Each action variant contains a type discriminant and the data required for that operation.

The reducer switches on the action type to calculate the next state.

Exhaustive checking helps ensure that all known actions are handled.

</details>

### Question 15: What is the relationship between generics and discriminated unions?

<details>
<summary>View answer</summary>

Generics preserve reusable type relationships.

Discriminated unions represent alternative structures.

A generic Result type can combine both by representing successful data and failure information using generic parameters and a success discriminant.

</details>

### Question 16: What is the Extract utility type used for?

<details>
<summary>View answer</summary>

Extract selects members of a union that are assignable to a specified type.

It can retrieve a particular discriminated union variant using its discriminant value.

</details>

### Question 17: What is literal widening?

<details>
<summary>View answer</summary>

Literal widening occurs when TypeScript infers a broader type instead of preserving a specific literal.

For example, an object property containing "developer" may be inferred as string.

Contextual typing, satisfies or as const can help preserve the intended discriminant.

</details>

### Question 18: What is the difference between satisfies and a type assertion?

<details>
<summary>View answer</summary>

Satisfies checks whether an expression conforms to a target type while preserving useful inferred type information.

A type assertion tells TypeScript to treat a value as a specified type and can bypass important safety checks.

Neither performs runtime validation.

</details>

### Question 19: Do discriminated unions prevent all invalid object structures?

<details>
<summary>View answer</summary>

No.

They improve structural relationships, but TypeScript does not enforce exact object shapes in every situation.

Extra properties, unsafe assertions and unvalidated external data can still introduce invalid runtime values.

</details>

### Question 20: What is the difference between a discriminated union and a state machine?

<details>
<summary>View answer</summary>

A discriminated union describes possible state shapes.

A state machine describes possible states and the permitted transitions between them.

A state machine can use discriminated unions to represent its states and events.

</details>

### Question 21: Why might a simple loading-success-error union be insufficient?

<details>
<summary>View answer</summary>

An application may retain successful data while refreshing it or retain previous data after a refresh failure.

A simple mutually exclusive model may fail to represent these legitimate combinations.

The state model must reflect the actual lifecycle requirements.

</details>

### Question 22: Do discriminated unions improve runtime performance?

<details>
<summary>View answer</summary>

Not inherently.

The TypeScript type declarations are erased.

Runtime performance depends on the JavaScript algorithms, rendering behavior and validation mechanisms used by the implementation.

</details>

### Question 23: Can discriminated unions prevent asynchronous race conditions?

<details>
<summary>View answer</summary>

No.

They can describe request states and events, but stale responses may still be applied incorrectly.

Request identifiers, cancellation and appropriate concurrency policies are needed to manage race conditions.

</details>

### Question 24: When should discriminated unions be avoided?

<details>
<summary>View answer</summary>

Avoid them when all values share the same structure, a primitive union is sufficient, or the properties represent independent state dimensions.

The model should accurately reflect the domain without introducing unnecessary alternatives.

</details>

---

## 20. Independent Practice Exercises

These exercises are optional reference material for future practice.

They are not prerequisites for continuing the handbook.

### Exercise 1 — Domain modelling

Create a discriminated union named SearchResult.

Support:

- Employees.
- Documents.
- Projects.

Requirements:

- Every result has an identifier.
- Employees require a name and department.
- Documents require a title and file URL.
- Projects require a name and project status.
- Every variant has a distinct discriminant.

Acceptance criteria:

- Valid variants compile.
- Missing required properties produce type errors.
- Consumers can narrow each variant without assertions.

### Exercise 2 — Exhaustive result handler

Implement:

```typescript
function getResultLabel(
  result: SearchResult
): string
```

Requirements:

- Return the appropriate label for each variant.
- Use exhaustive checking.
- Do not use any.
- Do not use unchecked assertions.

Introduce a fourth result category and observe the resulting compiler error.

### Exercise 3 — Generic result type

Implement:

```typescript
type Result<TData, TError>
```

Requirements:

- Successful results contain data.
- Failed results contain error information.
- Use a boolean discriminant.
- Preserve both generic type relationships.

Test the implementation using developer profiles and repository collections.

### Exercise 4 — Runtime schema validation

Create Zod schemas for the search result variants.

Requirements:

- Use z.discriminatedUnion.
- Infer the TypeScript type from the schema.
- Validate heterogeneous collections.
- Reject unknown discriminants.
- Reject missing required properties.
- Enforce appropriate domain constraints.

Write automated tests for valid and invalid inputs.

### Exercise 5 — Generic variant filtering

Implement a generic function that filters a union collection by discriminant.

Requirements:

- Accept a readonly collection.
- Accept only valid discriminant values.
- Return the corresponding narrowed collection type.
- Preserve input immutability.

Investigate the relationship between generics, Extract and indexed access types.

### Exercise 6 — Discriminated React props

Implement a reusable action component.

Support:

- Navigation links.
- Action buttons.

Requirements:

- Links require href.
- Buttons require onClick.
- Incompatible properties are rejected.
- Correct semantic HTML is rendered.
- Tailwind CSS provides consistent styling.

Write React Testing Library tests for both variants.

### Exercise 7 — Bookmark reducer

Implement a pure bookmark reducer.

Support:

- Adding a bookmark.
- Removing a bookmark.
- Clearing bookmarks.

Requirements:

- Use discriminated action types.
- Preserve input immutability.
- Prevent duplicate composite identities.
- Preserve state references for no-op operations.
- Use exhaustive checking.

Do not perform persistence inside the reducer.

### Exercise 8 — State machine

Model a file-upload workflow.

States:

- Idle.
- Uploading.
- Completed.
- Failed.
- Cancelled.

Requirements:

- Define a discriminated state union.
- Define a discriminated event union.
- Implement valid state transitions.
- Reject or deliberately ignore invalid transitions.
- Keep the transition function pure.

Write tests covering both valid and invalid transitions.

### Exercise 9 — Persisted schema migration

Create two versions of a persisted preferences model.

Requirements:

- Use a numeric version discriminant.
- Validate both supported versions.
- Migrate the older version.
- Preserve the current version.
- Define a recovery policy for unsupported versions.

Do not assume that parsed JSON is already valid.

### Exercise 10 — SportMetrics domain modelling

Create a union representing:

- Players.
- Teams.
- Games.

Requirements:

- Shared entity identity.
- Variant-specific statistical properties.
- Composite identity.
- Generic category filtering.
- Variant-specific rendering.
- Runtime schema validation.

Keep the frontend domain model independent of the underlying relational database structure.

---

## 21. Key Takeaways

- A discriminated union represents alternative structures using a shared identifying property.
- The discriminant should normally contain distinct literal values.
- Type narrowing determines which variant-specific properties are available.
- Control-flow analysis allows TypeScript to eliminate impossible alternatives.
- Discriminated unions improve domain modelling.
- They help make invalid states unrepresentable.
- Optional properties and alternative structures represent different concepts.
- Structural typing does not guarantee exact object shapes.
- Exhaustive checking detects unhandled variants.
- The never type is useful for exhaustive assertions.
- Generics and discriminated unions complement each other.
- Extract can retrieve individual union variants.
- Exclude can remove variants from a union.
- Indexed access types can derive discriminant values.
- Literal widening can interfere with discrimination.
- Satisfies can verify compatible object structures.
- As const preserves literal information but does not freeze objects.
- Custom type predicates must accurately reflect runtime behavior.
- Discriminated unions are useful for heterogeneous search results.
- Composite identities can incorporate the discriminant.
- Reducer actions can be represented using discriminated unions.
- Reducers should remain pure.
- Valid state shapes do not automatically establish valid state transitions.
- State machines can enforce permitted transitions.
- React component props can use discriminated unions.
- TanStack Query already provides sophisticated query result state models.
- Background fetching can coexist with previously loaded data.
- Runtime schemas are required for external data.
- Zod discriminated unions validate variant-specific structures.
- Zod safeParse returns a discriminated result.
- Numeric discriminants are useful for persisted schema versions.
- Type declarations do not guarantee runtime correctness.
- Discriminated unions do not automatically prevent race conditions.
- Type safety does not replace authorization or security controls.
- Runtime tests and compile-time tests verify different concerns.
- Use discriminated unions when they accurately represent the domain.

---

## 22. Related Engineering Patterns

### JavaScript

- [Array Transformations](../javascript/array-transformations.md)
- [Map and Set](../javascript/map-and-set.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Error Handling](../javascript/error-handling.md)
- [Asynchronous Concurrency](../javascript/asynchronous-concurrency.md)

### TypeScript

- [Generics](generics.md)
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
- [Component Composition](../react/component-composition.md)
- [Custom Hooks](../react/custom-hooks.md)

### TanStack Query

- Independent Queries — `../tanstack-query/independent-queries.md`
- Request Cancellation — `../tanstack-query/request-cancellation.md`
- Caching and Freshness — `../tanstack-query/caching-and-freshness.md`

### API Engineering

- Runtime Validation — `../api-engineering/runtime-validation.md`
- Response Normalization — `../api-engineering/response-normalization.md`
- Structured API Errors — `../api-engineering/structured-api-errors.md`
- API Boundaries — `../api-engineering/api-boundaries.md`

### Architecture

- Separation of Concerns — `../architecture/separation-of-concerns.md`
- Single Responsibility — `../architecture/single-responsibility.md`
- Adapter Pattern — `../architecture/adapter-pattern.md`
- Abstraction — `../architecture/abstraction.md`
- Fault Isolation — `../architecture/fault-isolation.md`

### State Management

- State Ownership — `../state-management/state-ownership.md`
- Client vs Server State — `../state-management/client-vs-server-state.md`
- State Persistence — `../state-management/state-persistence.md`
- Store Rehydration — `../state-management/store-rehydration.md`
- Data Versioning and Migration — `../state-management/data-versioning-and-migration.md`

### Testing

- Fixture Factories — `../testing/fixture-factories.md`
- Parameterized Testing — `../testing/parameterized-testing.md`
- Boundary Value Analysis — `../testing/boundary-value-analysis.md`
- Component Testing — `../testing/component-testing.md`
- Regression Testing — `../testing/regression-testing.md`

---

## 23. Official Documentation

### TypeScript

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [Discriminated Unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
- [Exhaustiveness Checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [Indexed Access Types](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)
- [Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)
- [Type Compatibility](https://www.typescriptlang.org/docs/handbook/type-compatibility.html)
- [TypeScript 4.6 Release Notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html)
- [TypeScript 4.9 Release Notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html)
- [exactOptionalPropertyTypes](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

### React

- [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
- [useReducer](https://react.dev/reference/react/useReducer)
- [Keeping Components Pure](https://react.dev/learn/keeping-components-pure)
- [Conditional Rendering](https://react.dev/learn/conditional-rendering)
- [Using TypeScript](https://react.dev/learn/typescript)

### TanStack Query

- [TypeScript Guide](https://tanstack.com/query/v5/docs/framework/react/typescript)
- [useQuery Reference](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery)

### Zod

- [Zod Documentation](https://zod.dev/)
- [Discriminated Unions](https://zod.dev/api#discriminated-unions)
- [Basic Usage](https://zod.dev/basics)

### Vitest

- [Testing Types](https://vitest.dev/guide/testing-types.html)
- [expectTypeOf](https://vitest.dev/api/expect-typeof.html)

### React Testing Library

- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [About Queries](https://testing-library.com/docs/queries/about/)

---

## Article Review Checklist

- [x] Definition documented.
- [x] Engineering problem explained.
- [x] Fundamental implementations documented.
- [x] Literal types explained.
- [x] Type narrowing explained.
- [x] Control-flow analysis explained.
- [x] Structural typing limitations explained.
- [x] Exhaustive checking documented.
- [x] Generic discriminated unions documented.
- [x] Variant extraction documented.
- [x] Discover domain modelling documented.
- [x] Composite identity documented.
- [x] React component rendering documented.
- [x] Discriminated component props documented.
- [x] Reducer actions documented.
- [x] Application state modelling documented.
- [x] State transitions documented.
- [x] TanStack Query relationship documented.
- [x] Zod runtime validation documented.
- [x] Persisted schema versioning documented.
- [x] Execution diagrams included.
- [x] Architectural alternatives documented.
- [x] Performance considerations documented.
- [x] Security and accessibility considerations included.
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
