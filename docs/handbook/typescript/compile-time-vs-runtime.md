
# TypeScript Compile-Time vs Runtime

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Description |
|---|---|
| Category | TypeScript Fundamentals |
| Topic | Compile-Time vs Runtime |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | JavaScript Fundamentals, Generics, Discriminated Unions, Type Narrowing, Utility Types, Type Assertions, Unknown and Never, Exhaustive Checking |
| Applicable Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query, Zod, Vitest |

---

# Part A — Understanding Compile-Time and Runtime

## 1. What Is Compile-Time?

Compile-time refers to the stage during which
source code is analyzed, checked and potentially
transformed before application execution.

In TypeScript, compile-time responsibilities
include:

- Type checking
- Type inference
- Type compatibility checking
- Generic type resolution
- Control-flow analysis
- Type narrowing
- Exhaustive checking
- Utility type evaluation
- Detecting invalid property access
- Detecting incompatible function arguments

Consider:

```typescript
function add(a: number, b: number): number {
  return a + b;
}

add(10, 20);
```

TypeScript verifies that:

- Both arguments are numbers.
- The function returns a number.
- The implementation satisfies its declared contract.

The following implementation violates that
contract:

```typescript
add("10", 20);
```

TypeScript reports a compile-time error.

The compiler detects the incompatible argument
before normal application execution.

### Important Distinction

Type checking can also occur inside an IDE
through the TypeScript language service,
without generating JavaScript files.

Compile-time checking is therefore not limited
to running a production build.

---

## 2. What Is Runtime?

Runtime refers to the period during which
JavaScript code is actually executing.

Runtime responsibilities include:

- Executing functions
- Creating objects
- Performing calculations
- Making network requests
- Handling user interactions
- Updating application state
- Rendering React components
- Validating actual data
- Throwing and catching exceptions
- Executing asynchronous operations
- Managing memory

Consider:

```typescript
function divide(a: number, b: number): number {
  return a / b;
}

const result = divide(10, 0);

console.log(result);
```

TypeScript accepts this implementation.

Both arguments are valid numbers.

However, JavaScript produces:

```text
Infinity
```

The type contract is satisfied, but the
result may violate the application's
business requirements.

A runtime check is necessary if division
by zero must be prevented.

```typescript
function divide(a: number, b: number): number {
  if (b === 0) {
    throw new Error("Cannot divide by zero");
  }

  return a / b;
}
```

### Engineering Principle

> Compile-time correctness does not guarantee
> runtime correctness.

---

## 3. Compile-Time vs Runtime Comparison

| Responsibility | Compile-Time | Runtime |
|---|---|---|
| Type compatibility | Yes | Not through TypeScript types |
| Type inference | Yes | No |
| Generic type resolution | Yes | No |
| Utility type evaluation | Yes | No |
| Function execution | No | Yes |
| Network requests | No | Yes |
| External data validation | No | Yes |
| React component rendering | No | Yes |
| State updates | No | Yes |
| Business rule enforcement | Limited static guarantees | Yes |
| Exception handling | No | Yes |
| Memory allocation | No application execution | Yes |
| JavaScript event loop | No | Yes |

Compile-time and runtime provide different
forms of protection.

A reliable application requires both.

---

## 4. The TypeScript Execution Pipeline

A typical TypeScript application follows
a process similar to:

```text
TypeScript Source Code
          |
          v
Type Checking
          |
          v
JavaScript Transformation
          |
          v
Bundling and Optimization
          |
          v
JavaScript Execution
```

The exact pipeline depends on the
application's development tools.

For example, a Next.js application may
use separate tools for:

- Type checking
- JavaScript transformation
- Bundling
- Server rendering
- Client-side execution

Type checking and JavaScript transformation
do not necessarily happen in the same tool
or in a strictly sequential process.

Some tools transform TypeScript without
performing complete type checking.

### Engineering Consideration

Successfully transforming TypeScript into
JavaScript does not necessarily mean that
the source code passed type checking.

This is why a dedicated type-checking
command is valuable.

```bash
npx tsc --noEmit
```

This command checks TypeScript code without
generating JavaScript output.

---

## 5. What Is Type Erasure?

Type erasure is the removal of TypeScript-only
type information when TypeScript is transformed
into JavaScript.

Consider:

```typescript
interface Developer {
  username: string;
  followers: number;
}

function getDeveloperLabel(
  developer: Developer
): string {
  return developer.username;
}
```

The corresponding JavaScript is conceptually:

```javascript
function getDeveloperLabel(developer) {
  return developer.username;
}
```

The following TypeScript constructs disappear:

- Developer interface
- Parameter type annotation
- Return type annotation

The function implementation remains.

### Important Principle

> TypeScript types describe values during
> development, but ordinary type declarations
> do not exist as runtime validators.

---

## 6. Which TypeScript Constructs Exist at Runtime?

Not every TypeScript construct behaves
the same way during transformation.

| Construct | Runtime Representation |
|---|---|
| Interface | Erased |
| Type alias | Erased |
| Generic type parameter | Erased |
| Union type | Erased |
| Intersection type | Erased |
| Utility type | Erased |
| Type assertion | Erased |
| satisfies operator | Erased |
| as const assertion | Erased |
| Type-only import | Erased |
| Function | Exists |
| Object | Exists |
| Array | Exists |
| Class | Exists |
| Regular enum | Generally emits runtime code |
| Runtime validation schema | Exists |

Some TypeScript features, such as regular
enums, can generate JavaScript code.

TypeScript is therefore not exclusively
a collection of erased type annotations.

---

## 7. Type Checking Does Not Always Prevent Emission

Consider:

```typescript
const age: number = "twenty";

console.log(age);
```

TypeScript reports an error.

However, depending on compiler settings
and transformation tools, JavaScript
may still be generated.

```javascript
const age = "twenty";

console.log(age);
```

The JavaScript runtime can execute this code.

A type error is not inherently a JavaScript
runtime exception.

When using the TypeScript compiler, the
noEmitOnError option prevents JavaScript
emission when errors are reported.

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmitOnError": true
  }
}
```

Alternatively:

```bash
npx tsc --noEmit
```

Can be used as a dedicated type-checking
step in a development or CI workflow.

---

# Part B — TypeScript Guarantees and Limitations

## 8. Interfaces vs Runtime Objects

Consider:

```typescript
interface User {
  id: number;
  name: string;
}
```

The interface describes a structural contract.

```typescript
const user: User = {
  id: 1,
  name: "Alice",
};
```

TypeScript verifies the assignment.

However, the interface does not create
an object.

It does not provide default values.

It does not validate external data.

It does not exist as a runtime constructor.

The following is invalid:

```typescript
if (user instanceof User) {
  console.log(user.name);
}
```

User is a type, not a runtime value.

### Engineering Principle

An interface describes what a value should
look like according to the type system.

It does not independently establish what
the actual runtime value contains.

---

## 9. Classes vs Interfaces

A class can have both a type-level and
runtime representation.

```typescript
class Developer {
  constructor(
    public username: string
  ) {}
}
```

Usage:

```typescript
const developer = new Developer("octocat");

console.log(developer instanceof Developer);
```

Output:

```text
true
```

The class exists at runtime.

The instanceof operator checks the object's
prototype relationship with the constructor.

An interface has no equivalent runtime
constructor.

```typescript
interface Developer {
  username: string;
}
```

### Important Limitation

The instanceof operator does not validate
every property against a TypeScript contract.

It primarily checks the prototype relationship.

An object can have the expected prototype
while still containing unexpected property
values.

Runtime validation may still be required.

---

## 10. Structural Typing vs Runtime Identity

TypeScript primarily uses structural typing.

```typescript
interface Developer {
  username: string;
}

const githubUser = {
  username: "octocat",
  followers: 1000,
};

const developer: Developer = githubUser;
```

TypeScript accepts the assignment because
githubUser contains the required structure.

However, the assignment does not create
a new object.

```typescript
console.log(developer === githubUser);
```

Output:

```text
true
```

Both variables reference the same runtime
object.

The followers property still exists at
runtime even though it is not exposed
through the Developer type.

### Engineering Concepts Reinforced

- Structural typing
- Object references
- Reference equality
- Type compatibility
- Type erasure

---

## 11. Type Annotations vs Runtime Values

Consider:

```typescript
const count: number = 10;
```

The number annotation is a compile-time
contract.

The value 10 exists at runtime.

JavaScript does not retain the annotation.

Consider:

```typescript
function getValue(): number {
  return 10;
}
```

The return type describes the function's
expected result.

It does not introduce an independent
runtime validation step.

If unsafe data bypasses the type system,
the declared return type cannot repair it.

---

## 12. Type Assertions Do Not Convert Values

Consider:

```typescript
const value: unknown = "42";

const numberValue = value as number;
```

TypeScript now treats numberValue as
a number.

However:

```typescript
console.log(typeof numberValue);
```

Output:

```text
string
```

The runtime value has not changed.

The assertion does not perform conversion.

### Actual Runtime Conversion

```typescript
const value: unknown = "42";

const numberValue = Number(value);

console.log(typeof numberValue);
```

Output:

```text
number
```

However, conversion itself does not
guarantee that the result is meaningful.

```typescript
const result = Number("invalid");

console.log(result);
```

Output:

```text
NaN
```

A runtime check may still be required.

```typescript
if (!Number.isFinite(result)) {
  throw new Error("Invalid number");
}
```

### Comparison

| Operation | Changes Runtime Value | Validates Result |
|---|---|---|
| value as number | No | No |
| Number(value) | Potentially | No |
| typeof value === "number" | No | Checks primitive type |
| Number.isFinite(value) | No | Checks finite number |
| Zod number schema | Depends on schema | Yes |

---

## 13. Non-Null Assertions at Runtime

Consider:

```typescript
function getUsername(
  username: string | undefined
): string {
  return username!.toUpperCase();
}
```

The non-null assertion tells TypeScript
to exclude null and undefined from
the expression's type.

The resulting JavaScript is conceptually:

```javascript
function getUsername(username) {
  return username.toUpperCase();
}
```

Calling:

```typescript
getUsername(undefined);
```

Produces a runtime TypeError.

The non-null assertion does not introduce
a runtime existence check.

### Safer Implementation

```typescript
function getUsername(
  username: string | undefined
): string {
  if (username === undefined) {
    return "Unknown user";
  }

  return username.toUpperCase();
}
```

The condition exists at runtime.

TypeScript also uses the condition
to narrow username to string.

This demonstrates how runtime checks
can support compile-time guarantees.

---

## 14. Const Assertions vs Object.freeze

Consider:

```typescript
const configuration = {
  theme: "dark",
  pageSize: 10,
} as const;
```

TypeScript infers readonly properties
and literal values.

However, as const does not freeze
the object at runtime.

### Runtime Freezing

```typescript
const configuration = Object.freeze({
  theme: "dark",
  pageSize: 10,
});
```

Object.freeze performs a runtime operation.

It prevents ordinary modifications to
the object's own properties.

### Important Limitation

Object.freeze is shallow.

```typescript
const configuration = Object.freeze({
  preferences: {
    theme: "dark",
  },
});

configuration.preferences.theme = "light";
```

The nested object can still be modified.

### Comparison

| Mechanism | Compile-Time Readonly | Runtime Protection |
|---|---|---|
| readonly | Yes | No |
| Readonly<T> | Yes, shallow | No |
| as const | Yes, for inferred literal structures | No |
| Object.freeze | Readonly return type | Shallow freezing |

Runtime immutability and compile-time
readonly guarantees are different concepts.

---

## 15. The satisfies Operator at Runtime

Consider:

```typescript
interface Configuration {
  pageSize: number;
  theme: string;
}

const configuration = {
  pageSize: 10,
  theme: "dark",
} satisfies Configuration;
```

The satisfies operator verifies that
the expression is compatible with
Configuration.

The resulting JavaScript is conceptually:

```javascript
const configuration = {
  pageSize: 10,
  theme: "dark",
};
```

The satisfies operator is erased.

It does not validate external data.

It does not freeze the object.

It does not remove unexpected runtime
properties.

### Engineering Principle

Use satisfies to check statically known
expressions against a type contract.

Use runtime validation to inspect
untrusted runtime values.

---

## 16. Generics at Compile-Time and Runtime

Consider:

```typescript
function identity<T>(value: T): T {
  return value;
}

const result = identity<string>("SignalBoard");
```

The generic type parameter provides
a relationship between the input and
output types.

The resulting JavaScript is conceptually:

```javascript
function identity(value) {
  return value;
}

const result = identity("SignalBoard");
```

The generic type parameter T disappears.

The function cannot inspect T directly
at runtime.

The following is invalid:

```typescript
function createInstance<T>(): T {
  return new T();
}
```

T is not a runtime constructor.

### Providing a Runtime Constructor

```typescript
function createInstance<T>(
  Constructor: new () => T
): T {
  return new Constructor();
}
```

Usage:

```typescript
class Repository {
  name = "signalboard";
}

const repository = createInstance(Repository);
```

The constructor is an actual runtime value.

The generic parameter describes the
relationship between the constructor
and the returned instance.

### Engineering Principle

When runtime behavior depends on a type,
provide an appropriate runtime value,
constructor, schema or function.

---

## 17. Generic Constraints Are Not Runtime Validation

Consider:

```typescript
function getLength<T extends { length: number }>(
  value: T
): number {
  return value.length;
}
```

The generic constraint requires compatible
arguments to expose a numeric length property.

```typescript
getLength("SignalBoard");

getLength([1, 2, 3]);
```

TypeScript rejects incompatible arguments.

However, the constraint is erased.

If an unsafe runtime value reaches the
function, the constraint does not perform
a runtime check.

```typescript
getLength(null as any);
```

This can produce a runtime TypeError.

Generic constraints establish compile-time
relationships.

They do not validate arbitrary runtime inputs.

---

## 18. Utility Types Do Not Transform Objects

Consider:

```typescript
interface User {
  id: number;
  username: string;
  password: string;
}
```

Define a public user type:

```typescript
type PublicUser = Omit<User, "password">;
```

Now consider:

```typescript
const user: User = {
  id: 1,
  username: "alice",
  password: "example-secret",
};

const publicUser: PublicUser = user;
```

The PublicUser type does not expose
the password property.

However:

```typescript
console.log(JSON.stringify(publicUser));
```

The password remains in the runtime object.

Omit has not removed anything.

### Correct Runtime Transformation

```typescript
function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    username: user.username,
  };
}
```

The returned object contains only the
explicitly selected properties.

### Security Implication

Never rely on Pick, Omit or another
utility type to remove sensitive data
from an API response.

Perform an actual runtime transformation.

---

## 19. Partial vs Runtime Defaults

Consider:

```typescript
interface Settings {
  theme: "light" | "dark";
  pageSize: number;
}

type SettingsUpdate = Partial<Settings>;
```

Partial makes the properties optional
at compile time.

It does not create default values.

```typescript
const update: SettingsUpdate = {};
```

A runtime merge is required.

```typescript
const defaultSettings: Settings = {
  theme: "light",
  pageSize: 10,
};

function updateSettings(
  current: Settings,
  update: SettingsUpdate
): Settings {
  return {
    ...current,
    ...update,
  };
}
```

Usage:

```typescript
const settings = updateSettings(
  defaultSettings,
  { theme: "dark" }
);
```

The object spread performs the actual
runtime transformation.

### Important Consideration

Explicit undefined values can overwrite
existing properties in a spread operation.

Depending on compiler settings and input
sources, additional validation or
normalization may be necessary.

---

## 20. Record vs Runtime Object Creation

Consider:

```typescript
type Status = "success" | "error";

type StatusLabels = Record<Status, string>;
```

Record describes the required properties.

It does not create an object.

A runtime object must still be provided.

```typescript
const statusLabels: StatusLabels = {
  success: "Completed",
  error: "Failed",
};
```

The object literal exists at runtime.

The Record type does not.

This reinforces the distinction between
describing a data structure and creating
that data structure.

---

# Part C — Runtime Checks and Type Narrowing

## 21. Runtime Checks That Support Type Narrowing

TypeScript analyzes JavaScript control flow
to refine the possible types of values.

Consider:

```typescript
function formatValue(
  value: string | number
): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  return value.toFixed(2);
}
```

The typeof operation executes at runtime.

TypeScript analyzes that operation
during development.

Inside the first branch, value is
narrowed to string.

Inside the remaining branch, value is
narrowed to number.

### Two Responsibilities

Runtime:

- Evaluate the actual value.
- Determine which branch executes.

Compile-time:

- Analyze the possible value types.
- Restrict operations within each branch.

This is a fundamental relationship between
JavaScript execution and TypeScript's
type system.

---

## 22. Runtime Type Guard Operators

Several JavaScript operations support
TypeScript type narrowing.

### typeof

```typescript
if (typeof value === "string") {
  console.log(value.toUpperCase());
}
```

### instanceof

```typescript
if (error instanceof Error) {
  console.log(error.message);
}
```

### in

```typescript
if ("username" in developer) {
  console.log(developer.username);
}
```

### Equality Checks

```typescript
if (status === "success") {
  console.log("Completed");
}
```

### Array.isArray

```typescript
if (Array.isArray(value)) {
  console.log(value.length);
}
```

These operations exist in JavaScript.

TypeScript uses their control-flow effects
to narrow types.

### Important Limitations

- typeof null returns "object".
- Array.isArray does not validate every element.
- The in operator also checks inherited properties.
- instanceof does not validate every object field.
- Truthiness checks can exclude valid values such
  as 0, false and an empty string.

Runtime checks must be designed according
to the actual data contract.

---

## 23. Custom Type Guards

Consider:

```typescript
interface Developer {
  username: string;
  followers: number;
}
```

Implement a custom type guard:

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
    typeof value.followers === "number"
  );
}
```

Usage:

```typescript
function processDeveloper(value: unknown) {
  if (!isDeveloper(value)) {
    throw new Error("Invalid developer");
  }

  console.log(value.username);
  console.log(value.followers);
}
```

The function body performs runtime checks.

The type predicate communicates the
resulting type relationship to TypeScript.

### Important Limitation

TypeScript generally trusts a declared
type predicate.

It does not independently prove that
the implementation validates every
required property correctly.

---

## 24. Incorrect Type Guards

Consider:

```typescript
function isDeveloper(
  value: unknown
): value is Developer {
  return true;
}
```

TypeScript accepts the declared predicate.

However, the implementation performs
no meaningful validation.

```typescript
const value: unknown = null;

if (isDeveloper(value)) {
  console.log(value.username);
}
```

The compiler permits the property access.

The runtime can throw an exception.

### Engineering Principle

A type predicate is a contract between
the developer and the compiler.

The runtime implementation must correctly
establish that contract.

For complex data structures, schema
validation can reduce the amount of
manually maintained validation logic.

---

## 25. Assertion Functions

An assertion function can combine runtime
validation with compile-time narrowing.

```typescript
function assertString(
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
  assertString(value);

  return value.toUpperCase();
}
```

If assertString returns normally,
TypeScript treats value as a string.

If the actual value is invalid,
the function throws at runtime.

### Type Assertion vs Assertion Function

```typescript
const name = value as string;
```

This does not perform runtime validation.

```typescript
assertString(value);
```

This executes the assertion function.

The runtime guarantee comes from the
function implementation, not from
the asserts keyword itself.

---

## 26. Unknown at External Boundaries

External values should not automatically
be treated as trusted application types.

Common external boundaries include:

- HTTP responses
- URL search parameters
- Form submissions
- Local storage
- Session storage
- Environment variables
- WebSocket messages
- Third-party SDK responses
- Uploaded files
- Database records from untrusted sources

Consider:

```typescript
const rawData: unknown = await response.json();
```

Unknown requires the application to
establish the value's type before
performing type-specific operations.

```typescript
if (isDeveloper(rawData)) {
  console.log(rawData.username);
}
```

Unknown does not perform runtime validation.

It encourages developers to introduce
appropriate checks before trusting a value.

### Engineering Principle

> Treat untrusted data as unknown until
> its required structure has been established.

---

## 27. Never at Compile-Time and Runtime

Never represents the absence of possible
values in the type system.

Consider:

```typescript
function fail(message: string): never {
  throw new Error(message);
}
```

The never return type describes the fact
that the function cannot return normally.

The throw statement provides the actual
runtime behavior.

### Exhaustive Checking

```typescript
function assertNever(value: never): never {
  throw new Error(
    `Unexpected value: ${String(value)}`
  );
}
```

The parameter establishes a compile-time
exhaustiveness requirement.

The function body provides runtime
failure behavior.

Never itself does not throw an exception.

It is a type-level representation.

---

## 28. Discriminated Unions at Runtime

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

The union type is erased.

However, the discriminant property
exists in actual runtime objects.

```typescript
const result: ApiResult<string[]> = {
  status: "success",
  data: ["React", "TypeScript"],
};
```

The following operation executes
at runtime:

```typescript
if (result.status === "success") {
  console.log(result.data);
}
```

TypeScript uses the status comparison
to establish which variant is present.

### Important Distinction

The discriminated union does not create
the status property.

The actual object must contain it.

An invalid external object can violate
the declared union unless it is validated.

---

## 29. Exhaustive Checking vs Runtime Validation

Consider:

```typescript
type Status = "success" | "error";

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

TypeScript verifies that every declared
Status member is handled.

However, an external API might return:

```json
{
  "status": "cancelled"
}
```

An unsafe assertion can bypass the
declared contract.

```typescript
const status = "cancelled" as Status;
```

The actual runtime value remains cancelled.

Exhaustive checking does not validate
that value before it reaches the function.

### Separate Responsibilities

Runtime validation establishes whether
a value belongs to the expected type.

Exhaustive checking establishes whether
every declared member is handled.

Runtime testing establishes whether
each implementation behaves correctly.

---

# Part D — Runtime Validation with Zod

## 30. Why Do We Need Zod If We Use TypeScript?

TypeScript describes and checks
compile-time contracts.

Zod provides runtime schema validation.

Consider:

```typescript
interface Developer {
  username: string;
  followers: number;
}
```

This interface does not validate a
network response.

An external API could return:

```json
{
  "username": null,
  "followers": "unknown"
}
```

TypeScript cannot inspect a future
network response during compilation.

A runtime schema can inspect the actual
response after it has been received.

```typescript
import { z } from "zod";

const DeveloperSchema = z.object({
  username: z.string(),
  followers: z.number(),
});
```

Usage:

```typescript
const developer = DeveloperSchema.parse(rawData);
```

Zod executes at runtime.

It validates the actual input and
returns the parsed result or throws
a validation error.

---

## 31. Inferring Types from Runtime Schemas

Instead of maintaining an independent
interface and schema, TypeScript types
can be inferred from Zod schemas.

```typescript
import { z } from "zod";

const DeveloperSchema = z.object({
  username: z.string(),
  followers: z.number(),
});

type Developer = z.infer<typeof DeveloperSchema>;
```

The inferred type is conceptually:

```typescript
type Developer = {
  username: string;
  followers: number;
};
```

The schema exists at runtime.

The inferred type exists during
compile-time analysis.

### Engineering Benefit

The runtime schema becomes a source
of truth for the corresponding
TypeScript output type.

This reduces the risk of maintaining
inconsistent type and validation definitions.

### Important Distinction

Schemas that perform transformations
can have different input and output types.

---

## 32. Zod Input Types vs Output Types

Consider:

```typescript
const PageSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(
    z.number().int().min(1).max(1000)
  );
```

The schema accepts a string containing
a positive integer within the allowed range.

It transforms that string into a number.

```typescript
type PageInput = z.input<typeof PageSchema>;

type PageOutput = z.output<typeof PageSchema>;
```

Conceptually:

```typescript
type PageInput = string;

type PageOutput = number;
```

Usage:

```typescript
const page = PageSchema.parse("5");
```

The runtime result is:

```text
5
```

The result is a number.

### Important Distinction

z.infer normally represents the schema's
output type.

z.input describes the accepted input type.

This is particularly useful when parsing
URL parameters and form values.

---

## 33. parse vs safeParse

Zod provides two common approaches
to runtime validation.

### parse

```typescript
const developer = DeveloperSchema.parse(rawData);
```

If validation succeeds, parse returns
the parsed value.

If validation fails, parse throws
a ZodError.

### safeParse

```typescript
const result = DeveloperSchema.safeParse(rawData);
```

The result is a discriminated union.

```typescript
if (result.success) {
  console.log(result.data);
} else {
  console.log(result.error.issues);
}
```

The success property exists at runtime.

TypeScript uses it for narrowing.

### Comparison

| Feature | parse | safeParse |
|---|---|---|
| Performs runtime validation | Yes | Yes |
| Returns parsed data on success | Yes | Inside result.data |
| Throws for ordinary validation failure | Yes | No |
| Returns validation details | Through exception | Through result.error |
| Supports discriminated union narrowing | Not directly | Yes |

Unexpected exceptions from custom
schema logic may still propagate.

Schemas with asynchronous refinements
or transformations require the appropriate
asynchronous parsing methods.

### Engineering Guideline

Use parse when validation failure should
propagate through an exception-handling flow.

Use safeParse when validation failure should
be handled as an explicit result.

---

## 34. Schema Validation vs Business Rule Validation

Consider:

```typescript
const RepositorySchema = z.object({
  name: z.string(),
  stars: z.number(),
});
```

This schema accepts:

```typescript
{
  name: "",
  stars: -100
}
```

Both values satisfy their primitive types.

However, they may violate the
application's business rules.

A stronger schema can be defined:

```typescript
const RepositorySchema = z.object({
  name: z.string().trim().min(1),
  stars: z.number().int().nonnegative(),
});
```

The schema now establishes additional
runtime constraints.

### Engineering Principle

A value can satisfy a TypeScript type
while still violating business requirements.

Runtime validation should reflect the
actual domain constraints.

---

## 35. Runtime Validation and Data Transformation

External API structures do not always
match internal application models.

Consider a GitHub API response:

```typescript
const GitHubDeveloperSchema = z.object({
  login: z.string(),
  followers: z.number().int().nonnegative(),
  public_repos: z.number().int().nonnegative(),
});
```

Define the application model:

```typescript
interface Developer {
  username: string;
  followers: number;
  publicRepositories: number;
}
```

Implementation:

```typescript
function mapDeveloper(
  raw: z.infer<typeof GitHubDeveloperSchema>
): Developer {
  return {
    username: raw.login,
    followers: raw.followers,
    publicRepositories: raw.public_repos,
  };
}
```

Processing:

```typescript
const validated =
  GitHubDeveloperSchema.parse(rawData);

const developer = mapDeveloper(validated);
```

The schema validates the external data.

The mapper transforms the validated
external structure into the application's
internal domain model.

### Engineering Concepts Applied

- Runtime validation
- Data transformation
- Separation of concerns
- Pure functions
- Domain modeling
- External API boundaries

---

# Part E — Practical Applications in SignalBoard

## 36. Validating External API Responses

Consider the following unsafe implementation:

```typescript
async function getDeveloper(
  username: string
): Promise<Developer> {
  const response = await fetch(
    `https://api.github.com/users/${username}`
  );

  return response.json();
}
```

The declared return type does not
validate the response.

The API may return:

- An unexpected object
- An HTTP error response
- Missing properties
- Invalid property values
- An unexpected data format

### Safer Implementation

```typescript
async function getDeveloper(
  username: string
): Promise<Developer> {
  const response = await fetch(
    `https://api.github.com/users/${
      encodeURIComponent(username)
    }`
  );

  if (!response.ok) {
    throw new Error(
      `GitHub request failed: ${response.status}`
    );
  }

  const rawData: unknown = await response.json();

  const validated =
    GitHubDeveloperSchema.parse(rawData);

  return mapDeveloper(validated);
}
```

### Responsibilities

The function's TypeScript return type
describes the expected output.

The response.ok check handles unsuccessful
HTTP responses.

The schema validates the actual
response structure.

The mapper produces the internal
application model.

### Important Reminder

Fetch does not automatically reject
its promise for every HTTP error status.

A response with HTTP status 404 or 500
can still resolve successfully.

The application must inspect response.ok
or response.status.

---

## 37. Generic API Fetching Does Not Validate Data

Consider:

```typescript
async function fetchJson<T>(
  url: string
): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Request failed");
  }

  return response.json();
}
```

Usage:

```typescript
const developer =
  await fetchJson<Developer>("/api/developer");
```

The generic argument provides a
compile-time return type.

It does not validate the actual
response against Developer.

### Improved Generic Implementation

```typescript
async function fetchValidated<T>(
  url: string,
  parse: (value: unknown) => T
): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status}`
    );
  }

  const rawData: unknown = await response.json();

  return parse(rawData);
}
```

Usage:

```typescript
const developer = await fetchValidated(
  "/api/developer",
  value => DeveloperSchema.parse(value)
);
```

The parser is an actual runtime function.

The generic parameter describes the
relationship between the parser's
return value and the asynchronous result.

### Engineering Benefit

This design combines:

- Generics
- Higher-order functions
- Runtime validation
- Error handling
- Type inference
- Reusable abstractions

The runtime parser provides the actual
validation guarantee.

---

## 38. Compile-Time vs Runtime Pagination

Consider:

```typescript
interface Pagination {
  page: number;
  limit: number;
}
```

The following value satisfies the type:

```typescript
const pagination: Pagination = {
  page: -10,
  limit: 1000000,
};
```

However, it may violate the
application's pagination requirements.

URL search parameters also arrive
as strings or null.

```typescript
const page = searchParams.get("page");
```

The runtime value must be parsed.

### Runtime Validation

```typescript
const PaginationSchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .max(1000),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100),
});
```

Usage:

```typescript
const pagination = PaginationSchema.parse({
  page: searchParams.get("page") ?? "1",
  limit: searchParams.get("limit") ?? "10",
});
```

The schema converts and validates
the incoming values.

### Important Consideration

Numeric coercion follows JavaScript
conversion rules.

For example, empty strings and whitespace
can convert to zero.

When strict textual input formats matter,
validate the string format before
performing numeric conversion.

---

## 39. Runtime Validation in Next.js Route Handlers

Consider a simplified SignalBoard
repository endpoint.

```typescript
import { z } from "zod";

const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(1000),
  limit: z.coerce.number().int().min(1).max(100),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const result = PaginationSchema.safeParse({
    page: searchParams.get("page") ?? "1",
    limit: searchParams.get("limit") ?? "10",
  });

  if (!result.success) {
    return Response.json(
      {
        error: {
          code: "INVALID_REQUEST",
          message: "Invalid pagination parameters",
        },
      },
      {
        status: 400,
      }
    );
  }

  const { page, limit } = result.data;

  return Response.json({
    page,
    limit,
  });
}
```

The route handler's Request annotation
describes its expected input type.

The schema validates actual query
parameter values at runtime.

The Response.json call constructs
the actual HTTP response.

### Engineering Principle

Client-side TypeScript guarantees do not
replace server-side input validation.

An HTTP endpoint can be called by clients
that do not use the application's types.

---

## 40. Compile-Time vs Runtime Error Handling

Consider:

```typescript
type ApiErrorCode =
  | "INVALID_REQUEST"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";
```

Define an exhaustive HTTP status mapping:

```typescript
const statusByCode = {
  INVALID_REQUEST: 400,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
} as const satisfies Record<ApiErrorCode, number>;
```

The compiler verifies that every
declared error code is represented.

At runtime, the object provides
the corresponding status code.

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
      status: statusByCode[code],
    }
  );
}
```

### Important Distinction

The exhaustive mapping establishes
coverage of the declared error codes.

It does not automatically verify that
every HTTP status is semantically correct.

Behavioral tests and domain knowledge
are still required.

---

## 41. Handling Unknown Runtime Errors

JavaScript allows arbitrary values
to be thrown.

```typescript
throw new Error("Request failed");
```

```typescript
throw "Request failed";
```

```typescript
throw {
  message: "Request failed",
};
```

With appropriate TypeScript settings,
catch variables are treated as unknown.

```typescript
try {
  await getDeveloper("octocat");
} catch (error: unknown) {
  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error("Unexpected error", error);
  }
}
```

The instanceof check executes at runtime.

TypeScript uses it to narrow the
error value.

### Engineering Concepts Reinforced

- Unknown
- Type narrowing
- Runtime type guards
- Exception handling
- Asynchronous error propagation

Avoid asserting every caught value
as Error without establishing that
the assertion is justified.

---

## 42. React Props vs Runtime Validation

Consider:

```tsx
interface DeveloperCardProps {
  username: string;
  followers: number;
}

function DeveloperCard({
  username,
  followers,
}: DeveloperCardProps) {
  return (
    <article>
      <h2>{username}</h2>

      <p>{followers} followers</p>
    </article>
  );
}
```

TypeScript verifies statically checked
component usages.

```tsx
<DeveloperCard
  username="octocat"
  followers={1000}
/>
```

However, the props interface does not
independently validate runtime values.

Unsafe external data can still reach
the component if it has not been
validated earlier.

### Engineering Guideline

Validate untrusted data at appropriate
application boundaries.

Avoid repeatedly validating the same
trusted data inside every presentation
component without a specific reason.

---

## 43. React State Types vs Runtime State

Consider:

```tsx
const [page, setPage] = useState<number>(1);
```

The generic type argument establishes
the expected state type.

TypeScript rejects:

```tsx
setPage("2");
```

However, it accepts:

```tsx
setPage(-100);
```

The value is a number.

The application may still require
the page to be positive.

### Runtime State Constraint

```tsx
function goToPage(nextPage: number) {
  if (!Number.isInteger(nextPage)) {
    return;
  }

  if (nextPage < 1) {
    return;
  }

  setPage(nextPage);
}
```

TypeScript describes the state contract.

The runtime function enforces the
additional business constraints.

### Important React Distinction

The generic type parameter does not
determine when React renders.

React state updates, scheduling and
rendering are runtime behaviors.

---

## 44. React Controlled Inputs

Consider:

```tsx
const [page, setPage] = useState(1);

<input
  type="number"
  value={page}
  onChange={event => {
    setPage(Number(event.target.value));
  }}
/>
```

The browser input value is a string,
even when type="number" is specified.

The Number function performs runtime
conversion.

However, an empty input can convert
to zero.

Other values may be invalid for the
application's domain.

### Alternative Implementation

```tsx
const [inputValue, setInputValue] = useState("1");

const [page, setPage] = useState(1);

function submitPage() {
  const result = PageSchema.safeParse(inputValue);

  if (!result.success) {
    return;
  }

  setPage(result.data);
}
```

The input state represents the raw
user-entered value.

The page state represents the
validated application value.

### Engineering Benefit

Separating raw input from validated
domain state can simplify form handling.

It also allows temporary input states,
such as an empty string, without
violating the domain model.

---

## 45. TanStack Query Types vs Runtime Data

Consider:

```tsx
const query = useQuery({
  queryKey: ["developer", username],
  queryFn: () => getDeveloper(username),
});
```

TypeScript infers the query data type
from the query function's return type.

If getDeveloper returns:

```typescript
Promise<Developer>
```

TanStack Query can expose appropriately
typed data.

However, TanStack Query does not
automatically validate the external
response against Developer.

The query function must establish
the runtime data contract.

### Recommended Data Flow

```text
External API
     |
     v
HTTP Response Handling
     |
     v
Runtime Schema Validation
     |
     v
Domain Model Transformation
     |
     v
Typed Query Function Result
     |
     v
TanStack Query Cache
     |
     v
React Component Rendering
```

### Engineering Principle

A correctly typed cache can still
contain incorrect runtime data if
the query function provides invalid
values.

Type inference is not runtime validation.

---

## 46. TanStack Query Status vs Actual Network Activity

TanStack Query provides status values
that can be represented by finite unions.

For example:

```typescript
type QueryStatus =
  | "pending"
  | "error"
  | "success";
```

The status values exist at runtime.

The union describes their possible
values during compile-time analysis.

However, the type definition does not
perform the network request.

TanStack Query's runtime implementation
manages:

- Query execution
- Caching
- Refetching
- Retries
- Stale data
- Observer notifications
- Query status transitions

A query can have successful data
while a background refetch is occurring.

The status and fetchStatus properties
describe different runtime responsibilities.

### Engineering Principle

Types describe the observable contract
of a library.

The library's implementation provides
the actual behavior.

---

## 47. Tailwind CSS and TypeScript Component Variants

Consider:

```typescript
type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger";
```

Define an exhaustive class mapping:

```typescript
const buttonClasses = {
  primary: "bg-blue-600 text-white",
  secondary: "bg-slate-200 text-slate-900",
  danger: "bg-red-600 text-white",
} satisfies Record<ButtonVariant, string>;
```

Component:

```tsx
function Button({
  variant,
  children,
}: {
  variant: ButtonVariant;
  children: React.ReactNode;
}) {
  return (
    <button
      className={[
        "rounded-md px-4 py-2 font-medium",
        buttonClasses[variant],
      ].join(" ")}
    >
      {children}
    </button>
  );
}
```

### Compile-Time Responsibilities

- Validate the variant type.
- Require every declared variant in the mapping.
- Verify the mapping's value types.

### Build-Time Responsibilities

Tailwind detects utility classes
in the source code and generates
the corresponding CSS.

### Runtime Responsibilities

- Retrieve the appropriate class string.
- Construct the className value.
- Render the button.
- Apply the generated CSS in the browser.

### Tailwind Explanation

- rounded-md applies a medium border radius.
- px-4 applies horizontal padding.
- py-2 applies vertical padding.
- font-medium applies medium font weight.
- The variant determines the background
  and foreground colors.

### Important Distinction

TypeScript does not independently verify
that every class string corresponds to
a valid generated Tailwind utility.

Build tooling and runtime presentation
remain separate concerns.

---

## 48. Next.js Server and Client Component Boundaries

Consider a shared TypeScript interface:

```typescript
export interface Developer {
  username: string;
  followers: number;
}
```

Both Server and Client Components can
use the shared type.

However, sharing a type does not
determine where a component executes.

Next.js execution boundaries depend
on the framework's module graph and
component architecture.

### Server-Only Module

```typescript
import "server-only";

export async function getDeveloper(
  username: string
) {
  // Server-side data access
}
```

The server-only marker helps Next.js
detect invalid client-side imports
of server-only modules.

### Client Component

```tsx
"use client";

import { useState } from "react";

export function DeveloperSearch() {
  const [username, setUsername] = useState("");

  return (
    <input
      value={username}
      onChange={event =>
        setUsername(event.target.value)
      }
    />
  );
}
```

The use client directive establishes
a client module boundary.

Client Components can also participate
in initial server-side rendering.

The directive does not mean that
every part of the component executes
exclusively in the browser.

### Server and Client Composition Rule

A Client Component should not directly
import a Server Component that must
remain server-rendered.

A Server Component can pass rendered
Server Component content into a Client
Component through children or other
renderable props.

### Engineering Principle

Type safety does not replace
framework-specific architectural boundaries.

---

## 49. Type-Only Imports vs Runtime Imports

Consider:

```typescript
import type { Developer } from "./types";
```

This import is used exclusively
for type information.

It is erased during transformation.

Now consider:

```typescript
import { DeveloperSchema } from "./schemas";
```

The schema is an actual runtime value.

The import remains when the value
is needed during execution.

### Practical Application

A Client Component may only need
the Developer type.

```typescript
import type { Developer } from "./types";
```

It may not need the runtime schema
or server-side data fetching implementation.

### Engineering Benefit

Explicit type-only imports communicate
the intended dependency relationship.

They can help maintain clearer module
boundaries and avoid unnecessary
runtime dependencies.

However, they do not make an actual
server-only runtime import safe.

---

## 50. Environment Variables at Runtime

Consider:

```typescript
const token = process.env.GITHUB_TOKEN!;
```

The non-null assertion tells TypeScript
to treat the value as defined.

It does not establish that the
environment variable actually exists.

### Runtime Validation

```typescript
import "server-only";

import { z } from "zod";

const EnvironmentSchema = z.object({
  GITHUB_TOKEN: z.string().min(1),
});

export const environment =
  EnvironmentSchema.parse({
    GITHUB_TOKEN: process.env.GITHUB_TOKEN,
  });
```

The schema validates the actual
environment configuration.

### Important Considerations

Environment validation can occur when
the module is evaluated.

Depending on the framework and deployment,
this may happen during a build, server
startup or request execution.

Only require environment variables
in contexts where they are expected
to be available.

Do not expose server credentials
through client-side environment variables
or serialized component props.

---

# Part F — JavaScript Runtime Concepts

## 51. Compile-Time Types vs the Event Loop

Consider:

```typescript
async function getMessage(): Promise<string> {
  return "SignalBoard";
}
```

The Promise<string> type describes
the expected asynchronous result.

It does not control when the
promise settles.

Consider:

```typescript
console.log("A");

Promise.resolve("B").then(console.log);

console.log("C");
```

Output:

```text
A
C
B
```

The execution order is determined by
JavaScript's runtime behavior.

TypeScript does not change the
microtask scheduling semantics.

### Engineering Concepts Reinforced

- Call stack
- Event loop
- Promises
- Microtask queue
- Asynchronous execution

---

## 52. Compile-Time Types vs Closures

Consider:

```typescript
function createCounter(): () => number {
  let count = 0;

  return function increment() {
    count += 1;

    return count;
  };
}
```

Usage:

```typescript
const counter = createCounter();

console.log(counter());
console.log(counter());
console.log(counter());
```

Output:

```text
1
2
3
```

The return type describes a function
that returns a number.

The closure preserves access to count
through JavaScript's lexical environment.

The closure is a runtime behavior.

TypeScript does not create the closure
through its return type annotation.

---

## 53. Compile-Time Types vs Asynchronous Race Conditions

Consider:

```typescript
async function loadDeveloper(
  username: string
): Promise<Developer> {
  return getDeveloper(username);
}
```

The return type establishes the
expected result structure.

It does not guarantee the order
in which multiple requests complete.

For example:

```text
Request A starts
Request B starts
Request B completes
Request A completes
```

A stale request may overwrite newer
application state if the implementation
does not account for request ordering.

### Runtime Solutions

Depending on the application:

- AbortController
- Effect cleanup functions
- Request identifiers
- Stale response guards
- Query management libraries

TypeScript can help describe the
contracts of these implementations.

It does not automatically prevent
asynchronous race conditions.

---

## 54. Compile-Time Types vs React Stale Closures

Consider:

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  function incrementLater() {
    setTimeout(() => {
      setCount(count + 1);
    }, 1000);
  }

  return (
    <button onClick={incrementLater}>
      {count}
    </button>
  );
}
```

The state is correctly typed as number.

However, the callback captures the
count value from its render.

Multiple scheduled callbacks may
use the same captured value.

### Improved Implementation

```tsx
function incrementLater() {
  setTimeout(() => {
    setCount(previous => previous + 1);
  }, 1000);
}
```

The functional state updater calculates
the next value from the pending state
provided by React.

### Engineering Principle

Correct types do not automatically
eliminate stale closures.

Understanding JavaScript lexical scope
and React rendering remains necessary.

---

## 55. Compile-Time Readonly vs JavaScript References

Consider:

```typescript
interface Developer {
  username: string;
}

const developer: Developer = {
  username: "octocat",
};

const readonlyDeveloper: Readonly<Developer> =
  developer;
```

TypeScript rejects direct mutation
through readonlyDeveloper.

However:

```typescript
developer.username = "new-user";

console.log(readonlyDeveloper.username);
```

Output:

```text
new-user
```

Both variables reference the same
runtime object.

Readonly does not create a copy.

Readonly does not prevent mutation
through another mutable reference.

### Engineering Concepts Reinforced

- Object references
- Aliasing
- Immutability
- Readonly types
- Runtime object identity

---

## 56. Compile-Time Types vs Pure Functions

Consider:

```typescript
interface State {
  page: number;
}

function nextPage(state: State): State {
  state.page += 1;

  return state;
}
```

The implementation satisfies its
declared input and output types.

However, it mutates the input object.

A pure implementation would be:

```typescript
function nextPage(
  state: Readonly<State>
): State {
  return {
    ...state,
    page: state.page + 1,
  };
}
```

Readonly helps prevent direct mutation
through the parameter.

The object spread creates a new
runtime object.

### Important Limitation

Readonly alone does not prove that
a function is pure.

A function can still:

- Modify external variables.
- Perform network requests.
- Access mutable global state.
- Produce nondeterministic results.

Purity is a behavioral property,
not merely a TypeScript annotation.

---

# Part G — Testing and Engineering Quality

## 57. Compile-Time Testing vs Runtime Testing

Consider:

```typescript
function add(a: number, b: number): number {
  return a - b;
}
```

The implementation satisfies its
TypeScript contract.

However, the business logic is wrong.

A runtime test can detect the problem.

```typescript
import { expect, it } from "vitest";

it("adds two numbers", () => {
  expect(add(2, 3)).toBe(5);
});
```

The test fails because the actual
result is -1.

### Comparison

| Testing Responsibility | Type Checking | Runtime Testing |
|---|---|---|
| Invalid argument types | Yes | Possible |
| Incorrect arithmetic | Generally no | Yes |
| Missing union cases | With exhaustive checks | Possible |
| Incorrect API response handling | Limited | Yes |
| Invalid external data | No | Yes |
| Incorrect React rendering | Limited | Yes |
| Unexpected state transitions | Limited | Yes |
| Type inference regressions | Yes | No |

Type checking and runtime testing
are complementary.

---

## 58. Testing Runtime Validation

Consider:

```typescript
const DeveloperSchema = z.object({
  username: z.string().min(1),
  followers: z.number().int().nonnegative(),
});
```

Runtime tests:

```typescript
import {
  describe,
  expect,
  it,
} from "vitest";

describe("DeveloperSchema", () => {
  it("accepts a valid developer", () => {
    const result = DeveloperSchema.safeParse({
      username: "octocat",
      followers: 1000,
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid followers", () => {
    const result = DeveloperSchema.safeParse({
      username: "octocat",
      followers: "1000",
    });

    expect(result.success).toBe(false);
  });

  it("rejects negative followers", () => {
    const result = DeveloperSchema.safeParse({
      username: "octocat",
      followers: -10,
    });

    expect(result.success).toBe(false);
  });

  it("rejects missing usernames", () => {
    const result = DeveloperSchema.safeParse({
      followers: 1000,
    });

    expect(result.success).toBe(false);
  });
});
```

These tests verify the behavior of
the actual runtime schema.

---

## 59. Testing Type-Level Contracts

Vitest provides type-testing utilities
such as expectTypeOf.

```typescript
import { expectTypeOf } from "vitest";

function identity<T>(value: T): T {
  return value;
}

expectTypeOf(identity("SignalBoard"))
  .toExtend<string>();
```

Type tests can verify:

- Generic inference
- Return types
- Utility type transformations
- Type compatibility
- Discriminated union narrowing
- Schema input and output types

### Important Distinction

Type tests require an appropriate
type-checking workflow.

Ordinary Vitest runtime execution
does not necessarily perform complete
TypeScript type checking.

Use TypeScript's compiler or configure
Vitest's dedicated type-checking support.

---

## 60. Negative Type Testing

Consider:

```typescript
function setPage(page: number): void {
  console.log(page);
}
```

A negative type test can verify
that invalid usage is rejected.

```typescript
// @ts-expect-error page must be a number
setPage("2");
```

TypeScript expects the following
line to produce a type error.

If the error disappears, TypeScript
reports an unused directive.

### Engineering Consideration

Negative type tests should be
deliberately organized.

Avoid executing invalid test calls
as part of ordinary runtime tests
unless that behavior is intentional.

---

## 61. Testing Runtime Transformations

Consider:

```typescript
interface User {
  id: number;
  username: string;
  password: string;
}

type PublicUser = Omit<User, "password">;

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    username: user.username,
  };
}
```

Runtime test:

```typescript
it("does not expose the password", () => {
  const result = toPublicUser({
    id: 1,
    username: "alice",
    password: "example-secret",
  });

  expect(result).toEqual({
    id: 1,
    username: "alice",
  });

  expect(result).not.toHaveProperty("password");
});
```

The test verifies that the actual
runtime object excludes the sensitive
property.

The Omit type alone cannot establish
this runtime guarantee.

---

## 62. Compiler Configuration

Several TypeScript options strengthen
compile-time checking.

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

### strict

Enables a collection of stricter
type-checking behaviors.

### noImplicitReturns

Helps detect missing return paths.

### noFallthroughCasesInSwitch

Helps detect unintended switch fallthrough.

### noUncheckedIndexedAccess

Adds undefined to certain indexed
access types where the property or
element may not exist.

### exactOptionalPropertyTypes

Distinguishes omitted optional
properties from explicit undefined
assignments unless undefined is
included in the property type.

### Important Distinction

These options improve compile-time
analysis.

They do not introduce general-purpose
runtime validation.

Introduce additional strictness options
deliberately when working with an
existing codebase.

---

## 63. Continuous Integration Quality Gates

A reliable TypeScript application
can use several independent checks.

Example package.json scripts:

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "lint": "eslint .",
    "build": "next build"
  }
}
```

Example verification workflow:

```bash
npm run typecheck

npm run lint

npm run test

npm run build
```

Each command has a distinct purpose.

| Quality Gate | Responsibility |
|---|---|
| Type checking | Verify static type contracts |
| Linting | Enforce selected code quality rules |
| Runtime tests | Verify actual behavior |
| Production build | Verify application build compatibility |

A successful type check does not
replace the remaining quality gates.

A successful runtime test suite does
not necessarily verify every type contract.

Use the scripts and tooling appropriate
to the actual project configuration.

---

## 64. Debugging Compile-Time Errors

Compile-time errors should be investigated
through the type system.

Typical debugging steps:

1. Inspect the expected type.
2. Inspect the actual inferred type.
3. Identify incompatible properties.
4. Review generic constraints.
5. Inspect union members.
6. Review control-flow narrowing.
7. Identify unsafe assumptions.
8. Correct the underlying contract.

Useful IDE features include:

- Type hovering
- Go to definition
- Find references
- TypeScript diagnostics
- Generic type inspection

Avoid resolving type errors by
automatically introducing any,
unsafe assertions or non-null assertions.

The compiler may be identifying
a genuine design problem.

---

## 65. Debugging Runtime Errors

Runtime errors should be investigated
through actual application execution.

Typical debugging techniques include:

- Breakpoints
- Step into
- Step over
- Call stack inspection
- Variable inspection
- Network request inspection
- Console logging
- Error stack traces
- Runtime test reproduction

Consider:

```typescript
const developer =
  DeveloperSchema.parse(rawData);
```

A breakpoint before parsing allows
inspection of the actual external value.

A breakpoint after successful parsing
allows inspection of the validated result.

### Important Distinction

An IDE type hover describes the
compiler's understanding of a value.

A debugger variable inspection shows
the actual value during execution.

These may differ when unsafe assumptions
have bypassed the type system.

---

## 66. Runtime Validation Performance

TypeScript-only constructs generally
do not introduce direct runtime
validation costs.

Examples include:

- Interfaces
- Type aliases
- Generic type parameters
- Utility types
- Type assertions
- satisfies

Runtime validation performs actual
computational work.

Its cost can depend on:

- Data size
- Object nesting
- Number of schema fields
- Refinements
- Transformations
- Validation frequency
- Error construction
- Allocation of parsed results

### Engineering Guideline

Validate at meaningful trust boundaries.

Avoid repeatedly validating already
trusted data during every component
render unless there is a specific need.

For large datasets, measure validation
costs and design appropriate processing
strategies.

Do not remove necessary validation
solely because it introduces some
runtime overhead.

---

# Part H — Common Mistakes and Decision Guides

## 67. Common Mistakes and Anti-Patterns

### 67.1 Assuming TypeScript Validates API Responses

```typescript
const developer: Developer =
  await response.json();
```

The annotation does not validate
the response.

Use a runtime schema or appropriate
runtime checks.

---

### 67.2 Treating Type Assertions as Conversions

```typescript
const page = value as number;
```

The actual runtime value is unchanged.

Use an appropriate conversion and
validate the result.

---

### 67.3 Using Non-Null Assertions Instead of Checks

```typescript
const username = developer!.username;
```

The assertion does not prevent
runtime property access errors.

Establish that developer exists.

---

### 67.4 Assuming Utility Types Remove Properties

```typescript
const publicUser: Omit<User, "password"> =
  user;
```

The password remains in the actual object.

Perform a runtime transformation.

---

### 67.5 Assuming Readonly Prevents All Mutation

Readonly restricts operations through
the declared type.

It does not automatically freeze
runtime objects or prevent alias mutation.

---

### 67.6 Assuming Generics Validate Runtime Data

```typescript
fetchJson<Developer>(url);
```

The generic argument does not validate
the response.

Supply a runtime parser or schema.

---

### 67.7 Assuming Exhaustiveness Guarantees Valid Input

Exhaustive checking establishes coverage
of declared union members.

It does not validate untrusted
runtime values.

---

### 67.8 Assuming Successful Compilation Guarantees Correctness

A correctly typed function can still
contain incorrect business logic.

Runtime testing remains necessary.

---

### 67.9 Using any to Silence Type Errors

```typescript
const developer: any = rawData;
```

This removes important compile-time
protections.

Prefer unknown when the runtime
structure has not been established.

---

### 67.10 Trusting Client-Side Validation on the Server

Client-side validation improves
user experience.

It does not establish server-side
trust because clients can bypass it.

Validate incoming data on the server.

---

### 67.11 Confusing Type Safety with Security

TypeScript does not independently
provide:

- Authentication
- Authorization
- Input sanitization
- Secret protection
- SQL injection prevention
- Cross-site scripting prevention
- Rate limiting

These require appropriate runtime
and architectural controls.

---

### 67.12 Confusing Type Safety with Performance

Correct TypeScript types do not
automatically prevent:

- Unnecessary React rendering
- Excessive network requests
- Memory leaks
- Inefficient algorithms
- Large JavaScript bundles
- Blocking computations

These are runtime and architectural
engineering concerns.

---

## 68. Engineering Decision Guide

| Requirement | Appropriate Mechanism |
|---|---|
| Describe an object contract | Interface or type alias |
| Establish reusable type relationships | Generics |
| Transform a type | Utility types |
| Model mutually exclusive states | Discriminated unions |
| Refine possible value types | Type narrowing |
| Verify complete union handling | Exhaustive checking |
| Represent untrusted input | Unknown |
| Inspect actual primitive types | typeof |
| Inspect constructor relationships | instanceof |
| Validate complex external data | Runtime schema |
| Convert actual values | Runtime transformation |
| Remove sensitive properties | Explicit runtime mapping |
| Enforce domain constraints | Runtime validation |
| Prevent ordinary property mutation | Object.freeze where appropriate |
| Verify static type contracts | Type checking |
| Verify actual behavior | Runtime testing |
| Investigate inferred types | IDE type inspection |
| Investigate actual values | Runtime debugger |
| Enforce access permissions | Runtime authorization |
| Enforce Next.js module boundaries | Framework architecture and tooling |

---

## 69. Recommended Application Trust Model

A robust application can establish
trust progressively.

```text
Untrusted External Value
           |
           v
         unknown
           |
           v
Runtime Validation and Parsing
           |
           v
Validated External Structure
           |
           v
Domain Model Transformation
           |
           v
Trusted Application Type
           |
           v
Type-Safe Domain Operations
           |
           v
Exhaustive State Handling
           |
           v
Application Presentation
```

Runtime validation establishes
the required external data contract.

TypeScript helps preserve that contract
through subsequent application code.

Runtime tests verify that the
application behaves as intended.

### Important Limitation

Validation establishes only the
constraints actually checked by
the validator.

A validated object is not automatically
authorized, secure or semantically
correct in every context.

Trust must remain specific to the
established contract.

---

# Part I — Interview Preparation

## 70. Interview Questions and Answers

### Question 1

What is the difference between
compile-time and runtime?

**Answer:**

Compile-time refers to source code
analysis, checking and transformation.

Runtime refers to the actual execution
of JavaScript code.

TypeScript provides static guarantees,
while runtime behavior is determined
by the executing implementation.

---

### Question 2

What is type erasure?

**Answer:**

Type erasure is the removal of
TypeScript-only type information
when TypeScript is transformed
into JavaScript.

Interfaces, type aliases and generic
type parameters generally do not
exist at runtime.

---

### Question 3

Does TypeScript validate API responses?

**Answer:**

No.

TypeScript cannot inspect future
network responses during compilation.

External responses require runtime
validation before they can be trusted
to satisfy an application contract.

---

### Question 4

Why use Zod in a TypeScript application?

**Answer:**

TypeScript provides compile-time
type checking.

Zod validates actual runtime values.

Zod schemas can also provide inferred
TypeScript types, allowing runtime
validation and static contracts
to share a source of truth.

---

### Question 5

Does a type assertion convert a value?

**Answer:**

No.

A type assertion changes how
TypeScript treats an expression.

It does not convert or validate
the actual runtime value.

---

### Question 6

What is the difference between
as number and Number(value)?

**Answer:**

as number is a compile-time assertion.

Number(value) performs a JavaScript
runtime conversion.

The converted result may still
require validation.

---

### Question 7

Does an interface exist at runtime?

**Answer:**

No.

An interface is erased during
TypeScript transformation.

It cannot be used as a runtime
constructor or directly with instanceof.

---

### Question 8

How does a class differ from an
interface at runtime?

**Answer:**

A class generally has a runtime
constructor and prototype.

An interface only describes a
compile-time structural contract.

---

### Question 9

Can a generic type parameter be
inspected at runtime?

**Answer:**

Not directly.

Generic type parameters are erased.

Runtime behavior that depends on a
type requires an actual runtime value,
such as a constructor or schema.

---

### Question 10

Does Omit remove properties from
a JavaScript object?

**Answer:**

No.

Omit transforms a TypeScript type.

Removing runtime properties requires
an actual object transformation.

---

### Question 11

What is the difference between
Readonly and Object.freeze?

**Answer:**

Readonly provides compile-time
readonly restrictions.

Object.freeze performs a shallow
runtime freezing operation.

Neither automatically guarantees
deep runtime immutability.

---

### Question 12

Does as const freeze an object?

**Answer:**

No.

It preserves literal type information
and introduces readonly inference
for applicable literal structures.

It does not freeze the runtime object.

---

### Question 13

Does satisfies perform runtime validation?

**Answer:**

No.

It verifies compile-time compatibility
with a type while preserving useful
inferred type information.

The operator is erased during
transformation.

---

### Question 14

How can a runtime type guard support
compile-time type safety?

**Answer:**

The guard performs a runtime check.

TypeScript analyzes the condition
or declared type predicate to narrow
the possible types in the relevant
control-flow branch.

---

### Question 15

What is the difference between
a type assertion and an assertion function?

**Answer:**

A type assertion does not perform
runtime validation.

An assertion function can execute
runtime checks and throw when its
required condition is not satisfied.

The asserts signature communicates
the established condition to TypeScript.

---

### Question 16

Why should external data be treated
as unknown?

**Answer:**

Unknown prevents unrestricted
type-specific operations until the
value has been appropriately narrowed
or validated.

It helps establish explicit
application trust boundaries.

---

### Question 17

Does exhaustive checking validate
external values?

**Answer:**

No.

It verifies that every declared
union member is handled.

Runtime validation establishes whether
an external value belongs to that union.

---

### Question 18

What is the difference between
parse and safeParse in Zod?

**Answer:**

Both perform runtime validation.

parse returns the parsed value or
throws a validation error.

safeParse represents ordinary validation
success or failure through a
discriminated result object.

---

### Question 19

What is the difference between
z.input and z.output?

**Answer:**

z.input describes the schema's
input type.

z.output describes the type produced
after successful parsing.

These types can differ when a schema
performs transformations.

---

### Question 20

Does TanStack Query validate data
against the inferred query type?

**Answer:**

No.

The query data type is inferred
from the query function's contract.

The query function must establish
the actual runtime data structure.

---

### Question 21

Does TypeScript prevent race conditions?

**Answer:**

Not automatically.

Race conditions depend on runtime
execution ordering and state changes.

Appropriate asynchronous coordination
mechanisms are required.

---

### Question 22

Can a correctly typed React component
still contain a stale closure?

**Answer:**

Yes.

Stale closures result from JavaScript
lexical environments and React's
rendering behavior.

Correct type annotations do not
change those runtime semantics.

---

### Question 23

What is the difference between
type testing and runtime testing?

**Answer:**

Type testing verifies compile-time
contracts and type relationships.

Runtime testing verifies the actual
behavior of executing code.

Both are necessary for reliable
TypeScript applications.

---

### Question 24

Does a successful TypeScript build
guarantee that the application is correct?

**Answer:**

No.

The application may still contain
incorrect business logic, invalid
external data, security vulnerabilities,
race conditions or performance problems.

---

### Question 25

How would you design a safe external
API boundary in TypeScript?

**Answer:**

I would treat the response as unknown,
handle HTTP errors, validate the actual
response using a runtime schema, transform
the validated response into the application's
domain model and expose a typed result.

I would then use TypeScript to preserve
that contract throughout the application
and runtime tests to verify behavior.

---

# Part J — Practical Exercises

## 71. Practical Exercises

### Exercise 1 — Observe Type Erasure

Create a TypeScript file containing:

- An interface
- A type alias
- A generic function
- A type assertion
- A regular class
- A regular enum
- A runtime object

Transform the file into JavaScript.

Compare the original source code
with the generated JavaScript.

Identify which constructs remain
and which are erased.

---

### Exercise 2 — Assertion vs Conversion

Given:

```typescript
const value: unknown = "42";
```

Create one implementation using
a type assertion and another using
Number(value).

Inspect both values with typeof.

Repeat the experiment using:

- "invalid"
- ""
- "0"
- "12.5"

Explain the difference between
conversion and validation.

---

### Exercise 3 — Utility Types and Runtime Objects

Given:

```typescript
interface User {
  id: number;
  username: string;
  password: string;
  token: string;
}
```

Define a PublicUser type using Omit.

Assign a complete User object to
a PublicUser variable.

Inspect the result using JSON.stringify.

Implement an actual runtime
transformation that excludes the
password and token.

Write Vitest tests to verify that
neither sensitive property is returned.

---

### Exercise 4 — Readonly vs Runtime Immutability

Create an object containing:

- A username
- A nested preferences object

Experiment with:

- Readonly
- as const
- Object.freeze

Inspect the effects of mutable aliases
and nested object mutation.

Explain which guarantees are provided
during compile-time and runtime.

---

### Exercise 5 — Generic Validated Fetcher

Implement:

```typescript
async function fetchValidated<T>(
  url: string,
  parse: (value: unknown) => T
): Promise<T> {
  // Implementation
}
```

Requirements:

- Check the HTTP response status.
- Treat the response data as unknown.
- Invoke the supplied runtime parser.
- Return the validated result.
- Preserve generic type inference.
- Handle validation errors appropriately.

Use the function with a Developer
schema and a Repository schema.

---

### Exercise 6 — Pagination Validation

Create a Zod schema that accepts
page and limit values from URL
search parameters.

Requirements:

- Page must be a positive integer.
- Limit must be between 1 and 100.
- Missing values should receive defaults.
- Invalid strings must be rejected.
- Empty strings must not become valid
  pagination values.

Test the implementation with:

```text
?page=1&limit=10
?page=-1&limit=10
?page=abc&limit=10
?page=2&limit=1000
?page=&limit=10
```

Explain why a TypeScript interface
alone cannot enforce these requirements.

---

### Exercise 7 — Incorrect Type Guard

Create an interface representing
a repository.

Implement a deliberately incomplete
type guard.

Demonstrate how an invalid runtime
value can pass the guard.

Correct the implementation.

Compare the custom guard with an
equivalent Zod schema.

---

### Exercise 8 — Runtime Schema Transformation

Create a schema for the following
external API response:

```typescript
{
  login: "octocat",
  public_repos: 10,
  followers: 100
}
```

Transform the validated data into:

```typescript
{
  username: "octocat",
  publicRepositories: 10,
  followers: 100
}
```

Infer the external type from the schema.

Define the internal domain type.

Implement the mapper as a pure function.

Write runtime tests for validation
and transformation.

---

### Exercise 9 — Exhaustive Checking and Runtime Validation

Define:

```typescript
type Status =
  | "pending"
  | "success"
  | "error";
```

Implement an exhaustive status
handling function using assertNever.

Create a runtime schema for Status.

Test valid and invalid external values.

Introduce a new status named cancelled.

Update the schema and corresponding
exhaustive implementation.

Explain the separate responsibilities
of validation and exhaustive checking.

---

### Exercise 10 — React Controlled Input Validation

Create a React pagination input.

Maintain separate state for:

- The raw input string
- The validated page number

Validate the input before updating
the page number.

Handle empty and invalid values.

Explain why the browser's number input
does not automatically provide a
validated application number.

---

### Exercise 11 — Compile-Time vs Runtime Debugging

Create a function that accepts unknown
data and unsafely asserts it as Developer.

Pass an invalid object to the function.

Inspect:

- The inferred type using IDE hover.
- The actual value using a breakpoint.
- The resulting runtime behavior.

Replace the assertion with runtime
validation.

Repeat the debugging process.

Explain the difference between the
compiler's understanding and the
actual runtime value.

---

### Exercise 12 — Identify the Anti-Patterns

Review:

```typescript
interface Developer {
  username: string;
  followers: number;
  token: string;
}

type PublicDeveloper =
  Omit<Developer, "token">;

async function getDeveloper(
  username: string
): Promise<PublicDeveloper> {
  const response = await fetch(
    `/api/developers/${username}`
  );

  const data =
    (await response.json()) as Developer;

  return data;
}
```

Identify the problems involving:

- Missing HTTP response handling
- Unsafe type assertions
- Missing runtime validation
- Utility types and runtime properties
- Sensitive data exposure
- URL construction
- Incorrect trust assumptions

Refactor the implementation using
runtime validation, explicit data
transformation and appropriate
error handling.

---

## 72. Key Takeaways

- Compile-time and runtime have different
  engineering responsibilities.
- TypeScript provides static type checking.
- JavaScript provides actual runtime behavior.
- TypeScript-only type information is
  generally erased during transformation.
- Interfaces do not validate runtime objects.
- Type assertions do not convert values.
- Non-null assertions do not check existence.
- Generic parameters do not validate data.
- Utility types do not transform objects.
- Readonly does not freeze runtime objects.
- as const does not provide runtime immutability.
- satisfies does not validate external data.
- Runtime checks can support type narrowing.
- Custom type guards must correctly implement
  their declared contracts.
- Unknown helps establish trust boundaries.
- Never supports exhaustive type checking.
- Exhaustiveness does not validate external values.
- Zod provides runtime schema validation.
- Schema inference can reduce duplicate contracts.
- Runtime validation and domain transformation
  are distinct responsibilities.
- TypeScript does not automatically prevent
  asynchronous race conditions.
- Correct types do not eliminate stale closures.
- React rendering is runtime behavior.
- Next.js execution boundaries depend on
  framework architecture.
- Type safety does not replace security controls.
- Compile-time testing and runtime testing
  complement each other.
- A successful compilation does not guarantee
  correct business behavior.
- Reliable applications combine static checking,
  runtime validation, appropriate architecture
  and behavioral testing.

---

## 73. Related Engineering Patterns

### JavaScript

- [Scope](../javascript/scope.md)
- [Closures](../javascript/closures.md)
- [Execution Context and Call Stack](../javascript/execution-context-and-call-stack.md)
- [Event Loop](../javascript/event-loop.md)
- [Promises](../javascript/promises.md)
- [Async Await](../javascript/async-await.md)
- [Objects](../javascript/objects.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Error Handling](../javascript/error-handling.md)
- [Array Transformations](../javascript/array-transformations.md)

### TypeScript

- [Generics](generics.md)
- [Discriminated Unions](discriminated-unions.md)
- [Type Narrowing](type-narrowing.md)
- [Utility Types](utility-types.md)
- [Type Assertions](type-assertions.md)
- [Unknown and Never](unknown-and-never.md)
- [Exhaustive Checking](exhaustive-checking.md)

### React

- [Controlled Components](../react/controlled-components.md)
- [Derived State](../react/derived-state.md)
- [Effect Cleanup](../react/effect-cleanup.md)
- [Stale Closures](../react/stale-closures.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Memoization](../react/memoization.md)
- [Component Composition](../react/component-composition.md)

---

## 74. Official Documentation

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript Type Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html)
- [TypeScript Compiler Options](https://www.typescriptlang.org/tsconfig/)
- [Zod Documentation](https://zod.dev/)
- [React Documentation](https://react.dev/)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [TanStack Query TypeScript](https://tanstack.com/query/latest/docs/framework/react/typescript)
- [Vitest Type Testing](https://vitest.dev/guide/testing-types)
- [MDN typeof](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof)
- [MDN Object.freeze](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze)

---

## 75. Knowledge Checklist

- [ ] I understand compile-time.
- [ ] I understand runtime.
- [ ] I understand the TypeScript execution pipeline.
- [ ] I understand type erasure.
- [ ] I can identify constructs that exist at runtime.
- [ ] I understand type checking versus JavaScript emission.
- [ ] I understand interfaces versus runtime objects.
- [ ] I understand classes versus interfaces.
- [ ] I understand structural typing versus runtime identity.
- [ ] I understand type assertions versus conversions.
- [ ] I understand non-null assertion limitations.
- [ ] I understand as const versus Object.freeze.
- [ ] I understand satisfies versus runtime validation.
- [ ] I understand generic type erasure.
- [ ] I understand generic constraints versus runtime checks.
- [ ] I understand utility types versus object transformations.
- [ ] I understand Partial versus runtime defaults.
- [ ] I understand Record versus object creation.
- [ ] I can implement runtime type guards.
- [ ] I understand incorrect type predicates.
- [ ] I can implement assertion functions.
- [ ] I understand unknown at external boundaries.
- [ ] I understand never versus runtime exceptions.
- [ ] I understand discriminated unions at runtime.
- [ ] I understand exhaustive checking versus validation.
- [ ] I understand why TypeScript applications need Zod.
- [ ] I can infer types from runtime schemas.
- [ ] I understand Zod input and output types.
- [ ] I understand parse versus safeParse.
- [ ] I understand schema versus business rule validation.
- [ ] I can validate and transform external API responses.
- [ ] I can implement a generic validated fetcher.
- [ ] I can validate pagination parameters.
- [ ] I can validate Next.js route handler inputs.
- [ ] I understand compile-time versus runtime error handling.
- [ ] I understand React props versus runtime validation.
- [ ] I understand React state types versus domain constraints.
- [ ] I understand controlled input validation.
- [ ] I understand TanStack Query types versus actual data.
- [ ] I understand Tailwind build-time and runtime responsibilities.
- [ ] I understand Next.js Server and Client boundaries.
- [ ] I understand type-only imports.
- [ ] I can validate environment variables.
- [ ] I understand types versus JavaScript event loop behavior.
- [ ] I understand types versus closures.
- [ ] I understand types versus asynchronous race conditions.
- [ ] I understand types versus React stale closures.
- [ ] I understand readonly types versus object references.
- [ ] I understand types versus function purity.
- [ ] I understand compile-time versus runtime testing.
- [ ] I can write runtime schema tests.
- [ ] I can write type-level tests.
- [ ] I can test runtime transformations.
- [ ] I understand relevant compiler configuration.
- [ ] I understand continuous integration quality gates.
- [ ] I can debug compile-time errors.
- [ ] I can debug runtime errors.
- [ ] I understand runtime validation performance considerations.
- [ ] I can identify compile-time and runtime anti-patterns.
- [ ] I can design appropriate application trust boundaries.
- [ ] I can explain compile-time versus runtime during interviews.
