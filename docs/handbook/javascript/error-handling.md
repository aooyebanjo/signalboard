
# Error Handling

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Error Handling and Application Resilience |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Implemented; additional patterns studied |
| Documentation Status | Draft |
| Applicable Features | Technology, Developers, Locations, Analytics, Discover |
| Applicable Technologies | JavaScript, TypeScript, React, Next.js, TanStack Query v5, Zod, Vitest |
| Source Verification | Pending |
| Keywords | Error, throw, try, catch, finally, error propagation, custom errors, error cause, HTTP errors, runtime validation, retry, cancellation, Error Boundary, fault isolation |

---

# Part A — Quick Engineering Reference

## 1. Definition

Error handling is the process of detecting, interpreting,
propagating, recovering from, and reporting failures
that occur during application execution.

A well-designed error-handling strategy determines:

- How failures are detected.
- How failures are classified.
- Where errors should be handled.
- When errors should be propagated.
- Whether recovery is possible.
- Whether retrying is appropriate.
- What information should be logged.
- What information should be presented to the user.
- How the application continues operating after failure.

Error handling is not simply the practice of wrapping
every function in a try/catch statement.

It is an architectural responsibility that helps
applications behave predictably when operations fail.

### 1.1 Error Handling Objectives

| Objective | Description |
|---|---|
| Correctness | Prevent invalid or misleading results |
| Reliability | Maintain predictable application behavior |
| Resilience | Recover from recoverable failures |
| Fault isolation | Prevent unrelated features from failing |
| Observability | Provide useful diagnostic information |
| Security | Avoid exposing sensitive internal details |
| User experience | Communicate failures and recovery options |
| Maintainability | Establish consistent failure-handling conventions |

---

## 2. Problem Statement

Applications interact with systems that cannot always
be assumed to behave successfully.

Examples include:

- External APIs.
- Databases.
- Browser storage.
- Authentication services.
- User-provided input.
- Network connections.
- File systems.
- Third-party libraries.
- Application configuration.

Consider:

```typescript
async function getDeveloper(username: string) {
  const response = await fetch(
    `/api/developers/${username}`
  );

  return response.json();
}
```

Several failures are possible:

1. The network request fails.
2. The server returns HTTP 404.
3. The server returns HTTP 500.
4. The response is not valid JSON.
5. The response contains an unexpected data structure.
6. The operation is cancelled.
7. The request exceeds an acceptable waiting period.

The implementation does not distinguish between
these failure scenarios.

A successful JSON parsing operation does not
necessarily mean the HTTP request succeeded.

A successful HTTP response does not necessarily
mean the returned data satisfies the application's
expected schema.

Professional applications must consider failures
at each relevant boundary.

---

## 3. When to Use Error Handling

Error handling should be considered whenever an
operation can fail in a meaningful way.

| Operation | Potential Failure |
|---|---|
| fetch() | Network failure or HTTP error |
| JSON.parse() | Invalid JSON |
| Zod validation | Unexpected data structure |
| Database query | Connection or constraint failure |
| localStorage access | Security or quota restrictions |
| Authentication | Missing or invalid credentials |
| File processing | Missing or corrupted file |
| Data transformation | Invalid input assumptions |
| React rendering | Rendering exception |
| URL parsing | Invalid URL |
| External API integration | Rate limit or service outage |
| Configuration access | Missing environment variable |

### 3.1 When to Catch an Error

Catch an error when the current layer can perform
a meaningful responsibility, such as:

- Recovering from the failure.
- Translating it into a domain-specific error.
- Adding useful diagnostic context.
- Cleaning up resources.
- Retrying an appropriate operation.
- Converting it into an HTTP response.
- Displaying an appropriate user-facing message.
- Reporting an unexpected failure.

### 3.2 When to Propagate an Error

Allow an error to propagate when the current
function cannot meaningfully handle it.

For example:

```typescript
async function getDeveloperProfile(
  username: string
) {
  return fetchDeveloper(username);
}
```

A try/catch is not necessary merely because
fetchDeveloper() can reject.

The caller may already own the appropriate
error-handling responsibility.

---

## 4. Quick Implementation

### 4.1 Throwing an Error

```javascript
function divide(a, b) {
  if (b === 0) {
    throw new Error(
      "Cannot divide by zero"
    );
  }

  return a / b;
}
```

The throw statement interrupts normal execution.

JavaScript searches for an applicable exception
handler in the current execution flow.

Note that JavaScript ordinarily permits numeric
division by zero and can return Infinity or NaN.

The example deliberately introduces a domain rule
that rejects division by zero.

### 4.2 try/catch

```javascript
try {
  const result = divide(10, 0);

  console.log(result);
} catch (error) {
  console.error(error.message);
}
```

The divide() function throws an error.

Execution does not continue to console.log(result).

Instead, control transfers to the catch block.

### 4.3 try/catch/finally

```javascript
try {
  console.log("Starting operation");

  throw new Error("Operation failed");
} catch (error) {
  console.error(error.message);
} finally {
  console.log("Operation finished");
}
```

Expected output:

```text
Starting operation
Operation failed
Operation finished
```

The finally block executes whether the try block
completes normally or throws.

It is commonly used for resource cleanup.

### 4.4 Asynchronous Error Handling

```typescript
async function getData() {
  try {
    const response = await fetch("/api/data");

    if (!response.ok) {
      throw new Error(
        `Request failed: ${response.status}`
      );
    }

    return await response.json();
  } catch (error) {
    console.error("Unable to retrieve data");

    throw error;
  }
}
```

This example handles rejected asynchronous operations
and explicitly detects unsuccessful HTTP responses.

The error is rethrown so the caller can still
respond to the failure.

Logging and rethrowing should be used deliberately
to avoid duplicate logging at multiple layers.

### 4.5 TypeScript Error Narrowing

```typescript
try {
  executeOperation();
} catch (error: unknown) {
  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error("Unknown failure", error);
  }
}
```

JavaScript permits throwing values that are not
Error objects.

TypeScript therefore encourages narrowing an unknown
caught value before accessing its properties.

---

## 5. SignalBoard Implementation

The following examples describe established SignalBoard
engineering patterns.

They are educational implementations, not verified
copies of the current repository.

### 5.1 Application Error-Handling Architecture

SignalBoard contains multiple error-handling boundaries:

```mermaid
flowchart TD
    A[External API] --> B[Server-side fetch utility]
    B --> C[Source-specific adapter]
    C --> D[Runtime validation]
    D --> E[Next.js Route Handler]
    E --> F[Structured HTTP response]
    F --> G[Client API function]
    G --> H[TanStack Query]
    H --> I[React user interface]
```

Each layer has a distinct responsibility.

| Layer | Error-Handling Responsibility |
|---|---|
| Fetch utility | Detect transport, HTTP, timeout and cancellation failures |
| Adapter | Interpret source-specific behavior |
| Validation | Reject unexpected data structures |
| Route Handler | Translate failures into HTTP responses |
| Client API function | Detect unsuccessful responses and invalid data |
| TanStack Query | Manage error state, retries and query lifecycle |
| React UI | Communicate failures and recovery options |
| Logging boundary | Record appropriate diagnostic context |

An error may be translated as it moves between
layers, but its meaning should not be lost.

### 5.2 Technology Feature

The Technology feature retrieves Hacker News stories.

Potential failures include:

- Failure to retrieve story identifiers.
- Failure to retrieve an individual story.
- Unexpected story data.
- Invalid story identifiers.
- Pagination failures.

The application must decide whether a failed
individual story should:

- Fail the complete operation.
- Be omitted under an explicitly defined policy.
- Be represented as a partial failure.

Silently ignoring invalid records without an
intentional policy can conceal upstream problems.

### 5.3 Developers Feature

The Developers feature integrates with GitHub.

Relevant failure scenarios include:

- A username does not exist.
- GitHub returns an unsuccessful HTTP response.
- Authentication credentials are invalid.
- The API rate limit is exceeded.
- Repository data fails runtime validation.
- Pagination parameters are invalid.

A missing developer and a temporary GitHub outage
represent different failures.

The application should not present both as:

```text
Something went wrong.
```

A missing developer might require a corrected username.

A temporary service outage might justify retrying.

A rate-limit response may require waiting before
another request is attempted.

### 5.4 Locations Feature

The Locations feature retrieves geographic data.

An empty successful result is different from a failure.

For example:

```typescript
{
  results: []
}
```

This may mean no matching location was found.

It should not automatically be treated as an error.

Other scenarios include:

- Missing Geoapify configuration.
- Invalid search parameters.
- Upstream HTTP failures.
- Unexpected coordinates.
- Invalid response structure.
- Map rendering failures.

Data retrieval and map rendering are separate
responsibilities and may require different
error-handling strategies.

### 5.5 Analytics Feature

Analytics combines and transforms data.

Relevant failures include:

- Missing source data.
- Invalid numeric values.
- Failed aggregation assumptions.
- Partial upstream failures.
- Chart rendering errors.

A chart containing zero values must not be used
to conceal an unavailable data source.

Zero and unavailable data have different meanings.

### 5.6 Discover Feature

Discover integrates multiple external sources:

- Hacker News through Algolia.
- GitHub.
- Geoapify.

The feature introduced more detailed error
classification, including:

- Upstream HTTP failures.
- Rate limiting.
- Request timeouts.
- Request cancellation.
- Invalid response data.
- Unexpected internal errors.

The purpose of classification is to support
appropriate decisions at subsequent layers.

### 5.7 Discover Custom Error Class

The following illustrates the responsibilities
of a source-specific upstream error.

```typescript
type DiscoverSource =
  | "technology"
  | "developers"
  | "locations";

type UpstreamErrorCode =
  | "UPSTREAM_HTTP_ERROR"
  | "UPSTREAM_NETWORK_ERROR"
  | "UPSTREAM_RATE_LIMITED"
  | "UPSTREAM_TIMEOUT"
  | "UPSTREAM_INVALID_RESPONSE"
  | "REQUEST_ABORTED";

interface UpstreamErrorDetails {
  source: DiscoverSource;
  code: UpstreamErrorCode;
  status: number;
  upstreamStatus?: number;
  retryAfter?: string;
  cause?: unknown;
}

class DiscoverUpstreamError extends Error {
  readonly source: DiscoverSource;

  readonly code: UpstreamErrorCode;

  readonly status: number;

  readonly upstreamStatus?: number;

  readonly retryAfter?: string;

  constructor(
    message: string,
    details: UpstreamErrorDetails
  ) {
    super(message, {
      cause: details.cause,
    });

    this.name = "DiscoverUpstreamError";

    this.source = details.source;
    this.code = details.code;
    this.status = details.status;
    this.upstreamStatus =
      details.upstreamStatus;

    this.retryAfter = details.retryAfter;
  }
}
```

The class carries more information than a generic
Error object.

The source identifies the failed integration.

The code provides a machine-readable classification.

The status represents the intended application
HTTP response status.

The upstreamStatus preserves the original external
HTTP status where available.

The cause preserves the underlying failure.

The exact error-code names should be reconciled
with the current repository during source review.

### 5.8 Why Upstream and Application Status Can Differ

Suppose an external API returns HTTP 401 because
SignalBoard's server-side credentials are invalid.

Returning HTTP 401 directly to the browser could
incorrectly suggest that the SignalBoard user needs
to authenticate.

The failure actually belongs to the upstream
integration.

An application may translate it into an appropriate
gateway or internal integration failure.

| Upstream Failure | Possible Application Response |
|---|---|
| Upstream authentication failure | 502 |
| Upstream temporary unavailability | 503 |
| Upstream timeout | 504 |
| Upstream rate limit | 429 or 503, depending on policy |
| Invalid upstream response | 502 |
| Invalid client input | 400 |
| Unexpected application defect | 500 |

These mappings depend on the application's API
contract and architecture.

Do not automatically forward every upstream status.

### 5.9 Structured Error Response

An illustrative API error response:

```json
{
  "error": {
    "code": "UPSTREAM_TIMEOUT",
    "message": "The search service did not respond in time."
  }
}
```

The client receives:

- A stable error code.
- A safe user-facing message.
- An appropriate HTTP status.

Internal diagnostics may additionally include:

- Original exception.
- Upstream status.
- Failed source.
- Request identifier.
- Execution duration.
- Error cause.

Those internal details should not automatically
be returned to the browser.

### 5.10 Discover Independent Queries

The Discover All view uses independent queries
for its different sources.

Consider:

```text
Technology: Success
Developers: Failure
Locations: Success
```

An independent-query architecture allows Technology
and Locations results to remain available while
Developers displays its own error state.

This is an example of fault isolation.

The retained aggregate API operation uses a different
failure contract.

If implemented using Promise.all(), one rejected
source causes the aggregate Promise to reject.

Promise.all() does not automatically cancel the
other source operations.

The choice between aggregate and independent
queries is therefore also an error-handling
architecture decision.

### 5.11 Discover Retry Policy

The Discover feature uses selective retry behavior.

Retry decisions should consider:

- Error classification.
- HTTP status.
- Whether the operation was cancelled.
- Whether runtime validation failed.
- Whether the operation is safe to repeat.
- Whether a retry limit has been reached.

The established Discover design uses up to two
retries with exponential delays for selected
recoverable failures.

This means up to three attempts in total:

```text
Initial attempt
First retry
Second retry
```

The exact retry configuration should be verified
against the current source.

### 5.12 Source Reference Areas

| Source Area | Responsibility |
|---|---|
| features/discover/utils/fetch-upstream.ts | Upstream failure detection |
| features/discover/errors/discover-upstream-error.ts | Custom error classification |
| features/discover/utils/create-discover-error-response.ts | Structured error translation |
| features/discover/utils/discover-retry.ts | Selective retry behavior |
| features/discover/api/discover.ts | Client API error handling |
| app/api/discover/route.ts | HTTP boundary |
| app/api/discover/route.test.ts | Route Handler error tests |
| features/stories/ | Technology API integration |
| features/developers/ | GitHub API integration |
| features/locations/ | Geographic API integration |
| features/analytics/ | Aggregation and presentation |

Exact source implementations, exported names,
error codes and test references remain subject
to final repository verification.

---

## 6. Common Mistakes

### 6.1 Assuming fetch() Rejects for Every HTTP Error

Incorrect:

```typescript
try {
  const response = await fetch("/api/users");

  return response.json();
} catch (error) {
  console.error(error);
}
```

fetch() normally resolves when an HTTP response
is received, even if its status is 404 or 500.

Correct:

```typescript
const response = await fetch("/api/users");

if (!response.ok) {
  throw new Error(
    `HTTP error: ${response.status}`
  );
}

return response.json();
```

### 6.2 Swallowing Errors

```typescript
async function getUsers() {
  try {
    return await fetchUsers();
  } catch (error) {
    console.error(error);
  }
}
```

If fetchUsers() rejects, getUsers() resolves
with undefined.

The original failure is no longer communicated
as a rejected Promise.

If the caller must handle the failure:

```typescript
async function getUsers() {
  try {
    return await fetchUsers();
  } catch (error) {
    throw error;
  }
}
```

Because this catch performs no additional work,
it can be simplified further:

```typescript
async function getUsers() {
  return fetchUsers();
}
```

### 6.3 Returning Misleading Fallback Data

```typescript
async function getRevenue() {
  try {
    return await fetchRevenue();
  } catch {
    return 0;
  }
}
```

Zero revenue is not equivalent to unavailable
revenue data.

A fallback must have valid domain meaning.

### 6.4 Throwing Strings

```javascript
throw "Something went wrong";
```

JavaScript permits this, but the thrown string
does not provide the conventional Error interface.

Prefer:

```javascript
throw new Error(
  "Something went wrong"
);
```

### 6.5 Losing the Original Error

```typescript
catch (error) {
  throw new Error("Unable to retrieve data");
}
```

This creates a new error without preserving the
underlying cause.

Prefer:

```typescript
catch (error) {
  throw new Error(
    "Unable to retrieve data",
    { cause: error }
  );
}
```

### 6.6 Assuming Every Caught Value Is an Error

```typescript
catch (error) {
  console.log(error.message);
}
```

The caught value may be a string, object, null,
or another value.

Use appropriate narrowing.

### 6.7 Using try/catch Around an Unawaited Promise

```typescript
try {
  fetchUsers();
} catch (error) {
  console.error(error);
}
```

This does not catch a later Promise rejection.

Use await inside an asynchronous function:

```typescript
try {
  await fetchUsers();
} catch (error) {
  console.error(error);
}
```

Or attach a rejection handler:

```typescript
fetchUsers().catch(reportError);
```

### 6.8 Retrying Every Error

Retrying invalid input, invalid credentials or
invalid response schemas may repeatedly produce
the same failure.

Retry behavior should be based on the failure
classification and operation semantics.

### 6.9 Exposing Internal Errors to Users

```typescript
return Response.json({
  error: error.stack,
});
```

Stack traces can reveal internal paths, architecture
and implementation details.

Return a safe public error response instead.

### 6.10 Catching Errors at Every Layer

Adding try/catch to every function can create:

- Duplicate logging.
- Repeated error translation.
- Unnecessary complexity.
- Lost diagnostic information.
- Inconsistent error behavior.

Catch errors at meaningful responsibility boundaries.

### 6.11 Using Error Messages as Machine Identifiers

```typescript
if (error.message === "User not found") {
  // Handle missing user.
}
```

Messages may change or be translated.

Prefer a stable code or custom error type.

### 6.12 Returning Errors Instead of Throwing Them

```typescript
async function getUser() {
  return new Error("User not found");
}
```

This resolves the Promise with an Error object.

It does not reject the Promise.

For TanStack Query, this can incorrectly represent
the operation as successful.

Use throw when the contract requires rejection.

### 6.13 Treating Cancellation as an Ordinary Failure

A user who navigates away from a search may
intentionally cancel the request.

Displaying a prominent error message for every
intentional cancellation can create misleading
user feedback.

### 6.14 Confusing Type Assertions with Validation

```typescript
const user =
  (await response.json()) as User;
```

The assertion does not validate the runtime data.

Use a runtime schema when external data cannot
be trusted.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 The Error Object

JavaScript provides the built-in Error constructor.

```javascript
const error = new Error(
  "Operation failed"
);

console.log(error.name);
console.log(error.message);
console.log(error.stack);
```

Common properties include:

| Property | Purpose |
|---|---|
| name | Error category or class name |
| message | Human-readable description |
| cause | Underlying error or failure value |
| stack | Diagnostic execution stack where supported |

The stack property's exact format is
environment-dependent.

Do not parse stack strings as a stable application
protocol.

### 7.2 Built-in Error Types

| Error Type | Typical Meaning |
|---|---|
| Error | General failure |
| TypeError | Operation incompatible with a value's type |
| ReferenceError | Invalid reference to an identifier |
| RangeError | Value outside an accepted range |
| SyntaxError | Invalid syntax or parsing failure |
| URIError | Invalid URI encoding or decoding operation |
| AggregateError | Collection of multiple errors |

Examples:

```javascript
JSON.parse("{ invalid json }");
// SyntaxError
```

```javascript
null.toString();
// TypeError
```

```javascript
new Array(-1);
// RangeError
```

```javascript
decodeURIComponent("%");
// URIError
```

A JavaScript TypeError is not the same as a
TypeScript compile-time type error.

### 7.3 DOMException

Browser and web-platform APIs can produce
DOMException instances.

Examples include:

- AbortError.
- TimeoutError.
- QuotaExceededError.
- SecurityError.

```typescript
const controller = new AbortController();

controller.abort();

console.log(controller.signal.reason);
```

The default abort reason is normally an AbortError
DOMException.

AbortController can also be given a custom reason.

Therefore, cancellation should not always be
identified exclusively by an error's name.

### 7.4 Error Propagation

When a synchronous function throws, execution
unwinds through its callers until a matching
exception handler is reached.

```javascript
function levelThree() {
  throw new Error("Failure");
}

function levelTwo() {
  levelThree();
}

function levelOne() {
  try {
    levelTwo();
  } catch (error) {
    console.log(error.message);
  }
}

levelOne();
```

The error originates in levelThree().

Neither levelThree() nor levelTwo() handles it.

levelOne() catches the propagated error.

### 7.5 Stack Unwinding

Stack unwinding is the process of leaving active
execution contexts as an exception propagates.

Applicable finally blocks execute during this
process.

If no handler is found, the exception reaches
the host environment.

The host determines the resulting behavior.

For example, an uncaught exception in a browser
event handler differs from an uncaught exception
in a Node.js server process.

### 7.6 Abrupt Completion

Statements such as throw and return can cause
abrupt completion of the current execution flow.

Consider:

```javascript
function example() {
  throw new Error("Failure");

  console.log("Unreachable");
}
```

The console.log() statement does not execute.

### 7.7 Synchronous Errors

A synchronous exception occurs during the current
execution flow.

```javascript
try {
  JSON.parse("invalid");
} catch (error) {
  console.log("Caught");
}
```

The exception is caught by the surrounding
try/catch.

### 7.8 Asynchronous Errors

An asynchronous operation may reject a Promise
after the initiating function has returned.

```javascript
const promise = Promise.reject(
  new Error("Failure")
);

promise.catch((error) => {
  console.log(error.message);
});
```

The rejection is handled through the Promise
chain.

### 7.9 Errors Inside async Functions

```javascript
async function execute() {
  throw new Error("Failure");
}
```

Calling execute() returns a rejected Promise.

The exception does not escape synchronously to
the caller in the ordinary way.

```javascript
execute().catch(console.error);
```

This remains true even if the throw occurs
before the first await.

### 7.10 await and Error Propagation

```javascript
async function execute() {
  try {
    await Promise.reject(
      new Error("Failure")
    );
  } catch (error) {
    console.log("Caught");
  }
}
```

await resumes the asynchronous function by
throwing the rejection reason at the await
expression.

The surrounding catch can handle it.

### 7.11 Promise Error Propagation

```javascript
Promise.resolve(10)
  .then((value) => {
    throw new Error("Transformation failed");
  })
  .then((value) => {
    console.log(value);
  })
  .catch((error) => {
    console.log(error.message);
  });
```

The second fulfillment handler is skipped.

The rejection propagates to the catch handler.

### 7.12 Promise Recovery

```javascript
Promise.reject(new Error("Failure"))
  .catch(() => {
    return "Fallback";
  })
  .then((value) => {
    console.log(value);
  });
```

Expected output:

```text
Fallback
```

Returning a normal value from catch() converts
the resulting Promise into a fulfilled Promise.

This is recovery, not propagation.

### 7.13 Error Boundaries

An error boundary is a location in an application
where a failure is caught and handled according
to a defined responsibility.

Examples include:

- A try/catch around an external API operation.
- A Route Handler translating errors into HTTP.
- A React Error Boundary handling rendering errors.
- An independent query displaying its own error state.

These boundaries have different scopes.

A React Error Boundary is a specific React
mechanism, not a general replacement for
JavaScript try/catch.

### 7.14 Operational Errors and Programming Errors

A useful architectural distinction is between
operational failures and programming defects.

Operational failures include:

- Network interruptions.
- Rate limits.
- Missing resources.
- Temporary service outages.
- Invalid user input.

Programming defects include:

- Incorrect assumptions.
- Invalid property access.
- Broken invariants.
- Unexpected state transitions.
- Incorrect implementation logic.

Operational failures may be recoverable.

Programming defects often require a code fix.

The distinction depends on context and cannot
always be determined from the Error class alone.

### 7.15 Expected and Unexpected Failures

An expected failure is one anticipated by the
application's normal contract.

Examples:

- Username not found.
- Invalid search input.
- Authentication required.

Unexpected failures include:

- Unanticipated exceptions.
- Broken internal invariants.
- Unexpected dependency behavior.

Expected failures may be represented as structured
return values rather than exceptions.

Unexpected failures are commonly propagated to
an appropriate error boundary.

### 7.16 Error Classification

Classification provides machine-readable meaning
to failures.

```typescript
type ErrorCode =
  | "INVALID_INPUT"
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "INVALID_RESPONSE"
  | "INTERNAL_ERROR";
```

The code can support:

- Retry decisions.
- HTTP response mapping.
- User-facing messages.
- Logging.
- Monitoring.
- Automated testing.

---

## 8. How It Works

### 8.1 Synchronous Execution Example

```javascript
function validateAge(age) {
  console.log("Validating");

  if (age < 18) {
    throw new Error("Age requirement not met");
  }

  console.log("Validation passed");
}

console.log("Start");

try {
  validateAge(15);

  console.log("Operation successful");
} catch (error) {
  console.log(error.message);
} finally {
  console.log("Cleanup");
}

console.log("End");
```

Expected output:

```text
Start
Validating
Age requirement not met
Cleanup
End
```

Execution sequence:

1. The script logs Start.
2. validateAge() is invoked.
3. The validation message is logged.
4. The condition evaluates to true.
5. An Error object is thrown.
6. validateAge() stops executing.
7. Control transfers to catch.
8. The error message is logged.
9. finally executes.
10. Normal execution resumes after the statement.

### 8.2 Asynchronous Execution Example

```javascript
async function execute() {
  console.log("A");

  try {
    await Promise.reject(
      new Error("Failure")
    );

    console.log("B");
  } catch {
    console.log("C");
  } finally {
    console.log("D");
  }
}

console.log("Start");

execute();

console.log("End");
```

Expected output:

```text
Start
A
End
C
D
```

The synchronous prefix of execute() runs
immediately.

The await expression suspends the function.

The caller continues and logs End.

The rejected Promise subsequently resumes
execute() through the rejection path.

The catch and finally blocks execute.

This connects error handling with the event
loop and Promise microtasks.

### 8.3 Propagation Across Application Layers

Consider an external service that returns HTTP 503.

A possible SignalBoard execution sequence:

1. The server-side fetch utility receives the
   unsuccessful response.

2. The utility creates a classified upstream error.

3. The source adapter allows the error to propagate.

4. The Route Handler catches the classified error.

5. The Route Handler returns a safe HTTP response.

6. The client API function detects response.ok
   is false.

7. The client API function throws a client-side
   API error.

8. TanStack Query receives the rejected Promise.

9. The retry policy determines whether another
   attempt is appropriate.

10. The UI displays either recovered data or a
    suitable error state.

Each layer contributes a distinct responsibility.

---

## 9. Detailed Implementation

### 9.1 Basic Input Validation

```typescript
function validatePage(page: number): void {
  if (
    !Number.isInteger(page) ||
    page < 1
  ) {
    throw new RangeError(
      "Page must be a positive integer"
    );
  }
}
```

This function enforces an invariant.

The caller cannot continue with an invalid page
without deliberately handling the failure.

For ordinary user input, a structured validation
result may be preferable to throwing.

### 9.2 Normalizing Unknown Errors

```typescript
function normalizeError(
  value: unknown
): Error {
  if (value instanceof Error) {
    return value;
  }

  if (typeof value === "string") {
    return new Error(value);
  }

  return new Error(
    "An unknown error occurred",
    { cause: value }
  );
}
```

Usage:

```typescript
try {
  executeOperation();
} catch (error: unknown) {
  const normalized = normalizeError(error);

  console.error(normalized.message);
}
```

Normalization provides a consistent Error interface.

The original value is retained as a cause when
appropriate.

Normalized messages are not automatically safe
for public display.

### 9.3 Custom Error Classes

```typescript
class ValidationError extends Error {
  readonly code = "VALIDATION_ERROR";

  constructor(message: string) {
    super(message);

    this.name = "ValidationError";
  }
}
```

Usage:

```typescript
function validateUsername(
  username: string
): void {
  if (!username.trim()) {
    throw new ValidationError(
      "Username is required"
    );
  }
}
```

Handling:

```typescript
try {
  validateUsername("");
} catch (error) {
  if (error instanceof ValidationError) {
    console.log(error.message);
  } else {
    throw error;
  }
}
```

The custom class allows the caller to distinguish
a known validation failure from an unrelated
exception.

### 9.4 Custom Error with Additional Context

```typescript
class HttpError extends Error {
  readonly status: number;

  readonly retryAfter: string | null;

  constructor(
    status: number,
    message: string,
    options?: {
      cause?: unknown;
      retryAfter?: string | null;
    }
  ) {
    super(message, {
      cause: options?.cause,
    });

    this.name = "HttpError";
    this.status = status;
    this.retryAfter =
      options?.retryAfter ?? null;
  }
}
```

Usage:

```typescript
throw new HttpError(
  429,
  "Rate limit exceeded",
  {
    retryAfter: "30",
  }
);
```

The additional properties allow downstream
layers to make decisions without parsing
human-readable messages.

### 9.5 Error Cause

```typescript
async function loadConfiguration() {
  try {
    return await readConfiguration();
  } catch (error) {
    throw new Error(
      "Unable to load application configuration",
      { cause: error }
    );
  }
}
```

The outer error describes the application-level
operation that failed.

The cause preserves the underlying failure.

Error causes are useful when translating errors
between architectural layers.

They should not automatically be serialized
into public API responses.

### 9.6 Rethrowing the Original Error

```typescript
try {
  executeOperation();
} catch (error) {
  if (canRecover(error)) {
    recover();
  } else {
    throw error;
  }
}
```

Rethrowing preserves the original thrown value.

Creating a replacement error is appropriate when
the new error adds meaningful context or
classification.

### 9.7 return await Inside try/catch

Consider:

```typescript
async function getData() {
  try {
    return fetchData();
  } catch (error) {
    console.log("Caught locally");

    throw error;
  }
}
```

If fetchData() returns a Promise that later rejects,
the local catch does not handle that rejection.

The function has already returned the Promise.

Correct when local rejection handling is required:

```typescript
async function getData() {
  try {
    return await fetchData();
  } catch (error) {
    console.log("Caught locally");

    throw error;
  }
}
```

The await keeps the asynchronous completion
within the try/catch execution path.

Outside such a responsibility boundary, returning
the Promise directly may be sufficient.

Do not apply a universal rule that return await
is always unnecessary.

### 9.8 finally for Resource Cleanup

```typescript
async function executeWithLoading() {
  setLoading(true);

  try {
    return await executeOperation();
  } finally {
    setLoading(false);
  }
}
```

The loading state is reset after either success
or failure.

This simplified example assumes one active
operation.

If multiple operations overlap, a single boolean
may incorrectly become false while another
operation remains active.

Possible alternatives include:

- Active-operation counters.
- Request identity.
- TanStack Query lifecycle state.

### 9.9 finally with Resource Ownership

```typescript
async function executeTransaction() {
  const connection = await acquireConnection();

  try {
    return await connection.execute();
  } finally {
    await connection.release();
  }
}
```

The acquired resource is released even when
execution fails.

Resource acquisition occurs before the try block.

If acquisition itself fails, there is no acquired
connection to release.

If release() throws, it may replace the original
failure. Production cleanup policies should
consider this possibility.

### 9.10 Avoiding Return Statements in finally

```javascript
function example() {
  try {
    return "Success";
  } finally {
    return "Finally";
  }
}
```

Result:

```text
Finally
```

The finally return overrides the earlier return.

Similarly:

```javascript
function example() {
  try {
    throw new Error("Original failure");
  } finally {
    return "Recovered";
  }
}
```

The original exception is suppressed.

Avoid returning from finally unless overriding
the previous completion is explicitly intended.

### 9.11 Errors in Timer Callbacks

```javascript
try {
  setTimeout(() => {
    throw new Error("Timer failure");
  }, 100);
} catch (error) {
  console.log("Caught");
}
```

The surrounding catch does not handle the
later timer exception.

The timer callback executes in a separate
host-scheduled task.

Handle the error inside the callback:

```javascript
setTimeout(() => {
  try {
    executeOperation();
  } catch (error) {
    reportError(error);
  }
}, 100);
```

### 9.12 Errors Inside Promise Executors

```javascript
const promise = new Promise(() => {
  throw new Error("Executor failure");
});

promise.catch(console.error);
```

The Promise constructor converts a synchronous
exception from its executor into a rejection.

However:

```javascript
new Promise(() => {
  setTimeout(() => {
    throw new Error("Timer failure");
  }, 100);
});
```

The later timer exception does not automatically
reject the Promise.

The executor has already completed.

### 9.13 Handling HTTP Errors

```typescript
async function fetchJson(
  url: string,
  signal?: AbortSignal
): Promise<unknown> {
  const response = await fetch(url, {
    signal,
  });

  if (!response.ok) {
    throw new HttpError(
      response.status,
      `Request failed: ${response.status}`,
      {
        retryAfter:
          response.headers.get("Retry-After"),
      }
    );
  }

  return response.json();
}
```

This function handles unsuccessful HTTP responses.

Network failures and JSON parsing failures are
allowed to propagate.

Its contract assumes a successful response
contains JSON.

An HTTP 204 response has no response body and
requires a different contract or explicit handling.

### 9.14 Distinguishing Failure Categories

| Failure | Example | Detection |
|---|---|---|
| Network | Connection unavailable | fetch rejection |
| HTTP | 404 or 503 | response.ok/status |
| Parsing | Malformed JSON | response.json rejection |
| Validation | Missing required property | Runtime schema |
| Timeout | Operation exceeds waiting policy | Timeout signal |
| Cancellation | User leaves search page | AbortSignal |
| Configuration | Missing API key | Environment validation |
| Domain | Invalid business operation | Domain rules |
| Programming | Unexpected property access | Exception |

A single request may encounter multiple failure
boundaries in sequence.

### 9.15 HTTP Status Reference

| Status | Meaning | Typical Handling |
|---|---|---|
| 200 | OK | Process response |
| 201 | Created | Process created resource |
| 204 | No Content | Do not assume JSON body |
| 400 | Bad Request | Correct invalid request |
| 401 | Unauthorized | Authentication required or invalid |
| 403 | Forbidden | Request refused |
| 404 | Not Found | Handle missing resource |
| 409 | Conflict | Resolve conflicting state |
| 422 | Unprocessable Content | Handle semantic validation failure |
| 429 | Too Many Requests | Respect rate-limit policy |
| 500 | Internal Server Error | Report unexpected server failure |
| 502 | Bad Gateway | Handle upstream integration failure |
| 503 | Service Unavailable | Consider temporary recovery |
| 504 | Gateway Timeout | Consider timeout recovery |

HTTP status codes describe the response semantics.

They do not, by themselves, completely determine
whether retrying is safe.

### 9.16 Runtime Validation with Zod

```typescript
import { z } from "zod";

const DeveloperSchema = z.object({
  id: z.number(),
  username: z.string(),
  followers: z.number(),
});

type Developer = z.infer<
  typeof DeveloperSchema
>;
```

External data should be treated as unknown:

```typescript
async function getDeveloper(
  username: string
): Promise<Developer> {
  const data = await fetchJson(
    `/api/developers/${
      encodeURIComponent(username)
    }`
  );

  return DeveloperSchema.parse(data);
}
```

parse() returns validated data or throws a ZodError.

This protects the application from treating an
unexpected response as a valid Developer object.

### 9.17 parse() vs safeParse()

Using parse():

```typescript
const developer =
  DeveloperSchema.parse(data);
```

Using safeParse():

```typescript
const result =
  DeveloperSchema.safeParse(data);

if (!result.success) {
  console.log(result.error.issues);
} else {
  console.log(result.data);
}
```

| Method | Success | Failure |
|---|---|---|
| parse() | Validated data | Throws ZodError |
| safeParse() | success: true and data | success: false and error |

safeParse() is useful when validation failure is
an expected outcome that the current layer
intends to handle explicitly.

parse() is useful when invalid data should
interrupt the current operation and propagate
to an error boundary.

For schemas with asynchronous refinements or
transformations, use the corresponding
parseAsync() or safeParseAsync() methods.

### 9.18 Request Validation vs Response Validation

Request validation determines whether incoming
client input is acceptable.

Response validation determines whether data
received from another system satisfies the
expected contract.

These failures may require different responses.

For example:

- Invalid client query parameters: HTTP 400.
- Invalid upstream response structure: HTTP 502.
- Unexpected invalid internally generated response:
  potentially HTTP 500.

The same validation library can be used at
different architectural boundaries.

### 9.19 Discriminated Union Result Pattern

Not every expected failure requires an exception.

```typescript
type Result<T, E> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: E;
    };
```

Example:

```typescript
type ValidationFailure = {
  code: "INVALID_USERNAME";
  message: string;
};

function validateUsername(
  input: string
): Result<string, ValidationFailure> {
  const username = input.trim();

  if (!username) {
    return {
      success: false,
      error: {
        code: "INVALID_USERNAME",
        message: "Username is required",
      },
    };
  }

  return {
    success: true,
    data: username,
  };
}
```

Usage:

```typescript
const result = validateUsername("");

if (!result.success) {
  console.log(result.error.message);
} else {
  console.log(result.data);
}
```

TypeScript narrows the union based on the
success discriminant.

This pattern will be explored further in the
TypeScript Engineering Patterns milestone.

### 9.20 Exceptions vs Result Objects

| Characteristic | Exceptions | Result Objects |
|---|---|---|
| Failure propagation | Implicit through execution flow | Explicit return value |
| TypeScript failure type | Not declared by ordinary function signature | Can be represented in return type |
| Expected validation failure | Possible | Often appropriate |
| Unexpected programming failure | Commonly appropriate | Usually not the primary mechanism |
| Caller responsibility | Catch at suitable boundary | Inspect result |
| Composition | try/catch or Promise chains | Explicit branching or result utilities |

Result objects do not prevent unexpected
exceptions from occurring.

Applications can use both approaches.

### 9.21 Next.js Route Handler Error Boundary

```typescript
import { z } from "zod";

const SearchSchema = z.object({
  q: z.string().trim().min(1).max(200),
});

export async function GET(
  request: Request
) {
  const url = new URL(request.url);

  const validation =
    SearchSchema.safeParse({
      q: url.searchParams.get("q"),
    });

  if (!validation.success) {
    return Response.json(
      {
        error: {
          code: "INVALID_INPUT",
          message: "A valid query is required",
        },
      },
      {
        status: 400,
      }
    );
  }

  try {
    const data = await searchService(
      validation.data.q,
      request.signal
    );

    return Response.json(data);
  } catch (error: unknown) {
    return createErrorResponse(error);
  }
}
```

The Route Handler owns the HTTP boundary.

It translates expected failures into appropriate
HTTP responses.

It does not expose the original internal exception
directly to the browser.

### 9.22 Structured Error Response Utility

```typescript
type PublicApiError = {
  error: {
    code: string;
    message: string;
  };
};

function createApiErrorResponse(
  status: number,
  code: string,
  message: string,
  headers?: HeadersInit
): Response {
  const body: PublicApiError = {
    error: {
      code,
      message,
    },
  };

  return Response.json(body, {
    status,
    headers,
  });
}
```

Usage:

```typescript
return createApiErrorResponse(
  400,
  "INVALID_INPUT",
  "A valid query is required"
);
```

The response status determines the HTTP outcome.

When the client receives HTTP 400:

```typescript
response.ok === false
```

This is based on the HTTP status, not the presence
of an error property in the JSON body.

### 9.23 Translating Known and Unknown Errors

```typescript
function createErrorResponse(
  error: unknown
): Response {
  if (error instanceof DiscoverUpstreamError) {
    const headers = new Headers();

    if (error.retryAfter) {
      headers.set(
        "Retry-After",
        error.retryAfter
      );
    }

    const message =
      error.code === "UPSTREAM_TIMEOUT"
        ? "The search service timed out."
        : "The search service is unavailable.";

    return createApiErrorResponse(
      error.status,
      error.code,
      message,
      headers
    );
  }

  console.error(
    "Unexpected search failure",
    error
  );

  return createApiErrorResponse(
    500,
    "INTERNAL_ERROR",
    "Unable to complete the search."
  );
}
```

This example assumes the custom upstream error
class is created only with trusted application
status codes.

A production logger should redact sensitive
information before recording unexpected errors.

Known errors are translated using their
classification.

Unknown errors receive a safe generic response.

### 9.24 Client-Side API Error

```typescript
class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly retryAfter: string | null = null
  ) {
    super(message);

    this.name = "ApiError";
  }
}
```

A server-side Error instance does not travel
through HTTP as a live JavaScript object.

The server sends serialized data.

The client can reconstruct a meaningful
client-side error from that data.

### 9.25 Parsing Structured API Errors

```typescript
const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});
```

```typescript
async function createClientApiError(
  response: Response
): Promise<ApiError> {
  const retryAfter =
    response.headers.get("Retry-After");

  let body: unknown;

  try {
    body = await response.json();
  } catch (error) {
    if (response.bodyUsed === false) {
      // No additional recovery is required here.
    }

    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw error;
    }

    return new ApiError(
      "The request failed.",
      response.status,
      "HTTP_ERROR",
      retryAfter
    );
  }

  const result =
    ApiErrorSchema.safeParse(body);

  if (!result.success) {
    return new ApiError(
      "The request failed.",
      response.status,
      "HTTP_ERROR",
      retryAfter
    );
  }

  return new ApiError(
    result.data.error.message,
    response.status,
    result.data.error.code,
    retryAfter
  );
}
```

An unsuccessful HTTP response might contain:

- A structured JSON error.
- An HTML gateway error page.
- An empty response body.
- Unexpected JSON.

The client should preserve the HTTP failure even
when the error response cannot be parsed.

For complete cancellation handling, the calling
request's AbortSignal should also be considered,
especially when custom abort reasons are used.

### 9.26 Complete Validated Client Request

```typescript
async function fetchValidated<T>(
  url: string,
  schema: z.ZodType<T>,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(url, {
    signal,
  });

  if (!response.ok) {
    throw await createClientApiError(
      response
    );
  }

  const data: unknown =
    await response.json();

  return schema.parse(data);
}
```

This utility provides:

- HTTP failure detection.
- Structured API error parsing.
- Runtime response validation.
- Cancellation signal forwarding.
- Generic TypeScript return typing.

It assumes the endpoint returns a JSON body on
success and the schema is synchronous.

The TypeScript generic describes the return type.

Zod establishes whether the actual runtime
response satisfies the schema.

### 9.27 Request Cancellation

```typescript
const controller =
  new AbortController();

const request = fetch("/api/search", {
  signal: controller.signal,
});

controller.abort();

try {
  await request;
} catch (error) {
  if (controller.signal.aborted) {
    console.log("Request cancelled");
  } else {
    throw error;
  }
}
```

The signal communicates cancellation.

Cancellation does not guarantee that the server
has stopped processing the request.

It also does not reverse completed side effects.

### 9.28 Request Timeout

```typescript
async function fetchWithTimeout(
  url: string,
  timeoutMs: number
): Promise<Response> {
  const signal =
    AbortSignal.timeout(timeoutMs);

  return fetch(url, {
    signal,
  });
}
```

Usage:

```typescript
try {
  const response = await fetchWithTimeout(
    "/api/data",
    8000
  );

  if (!response.ok) {
    throw new HttpError(
      response.status,
      "Request failed"
    );
  }

  const data = await response.json();
} catch (error) {
  console.error(error);
}
```

The timeout signal remains associated with the
fetch operation, including response-body
consumption where applicable.

The timeout value is a product and architecture
decision, not a universal standard.

AbortSignal.timeout() requires a compatible
runtime.

### 9.29 Combining Cancellation and Timeout

```typescript
async function fetchWithSignals(
  url: string,
  requestSignal?: AbortSignal
): Promise<Response> {
  const timeoutSignal =
    AbortSignal.timeout(8000);

  const signal = requestSignal
    ? AbortSignal.any([
        requestSignal,
        timeoutSignal,
      ])
    : timeoutSignal;

  return fetch(url, {
    signal,
  });
}
```

The combined signal aborts when one of its
constituent signals aborts.

Its reason represents the abort reason that
caused the combined signal to abort.

This allows an application to support both:

- Cancellation requested by the caller.
- Cancellation caused by the timeout policy.

Runtime support must be verified.

### 9.30 Cancellation vs Timeout vs Network Failure

| Failure | Meaning |
|---|---|
| Cancellation | Operation is no longer required |
| Timeout | Operation exceeded the waiting policy |
| Network failure | Communication failed |

These failures should not automatically share
the same retry or user-interface behavior.

Cancellation is commonly ignored as a user-facing
error when it represents intentional navigation.

Timeouts may justify retrying selected read
operations.

Network failures may justify retrying or
displaying an offline state.

### 9.31 Promise.all() Error Handling

```typescript
try {
  const results = await Promise.all([
    getTechnologyResults(),
    getDeveloperResults(),
    getLocationResults(),
  ]);

  return results;
} catch (error) {
  throw new Error(
    "Unable to complete aggregate search",
    { cause: error }
  );
}
```

If one input Promise rejects, Promise.all()
rejects.

The other operations are not automatically
cancelled.

Use this approach when the aggregate operation
requires every result to succeed.

### 9.32 Promise.allSettled() Error Handling

```typescript
const results = await Promise.allSettled([
  getTechnologyResults(),
  getDeveloperResults(),
  getLocationResults(),
]);

for (const result of results) {
  if (result.status === "fulfilled") {
    console.log(result.value);
  } else {
    console.error(result.reason);
  }
}
```

Promise.allSettled() allows the application to
inspect every outcome.

It waits for all input operations to settle.

It is useful when partial success is meaningful.

The application must still decide how to
represent each failure.

### 9.33 AggregateError

```typescript
try {
  await Promise.any([
    getFromPrimarySource(),
    getFromSecondarySource(),
  ]);
} catch (error) {
  if (error instanceof AggregateError) {
    console.log(error.errors);
  } else {
    throw error;
  }
}
```

Promise.any() fulfills when the first input
Promise fulfills.

If every input rejects, it rejects with an
AggregateError containing the rejection reasons.

This differs from Promise.all(), which rejects
when an input rejects.

### 9.34 Retryable and Non-Retryable Failures

A retry policy should distinguish temporary
failures from persistent or expected failures.

| Failure | Typical Retry Decision |
|---|---|
| Temporary network interruption | Consider retry |
| HTTP 503 | Consider retry |
| HTTP 504 | Consider retry |
| HTTP 429 | Follow rate-limit policy |
| HTTP 400 | Usually do not retry |
| HTTP 401 | Refresh credentials if appropriate; avoid blind retry |
| HTTP 403 | Usually do not retry |
| HTTP 404 | Usually do not retry |
| Runtime schema failure | Usually do not retry |
| Intentional cancellation | Do not retry |
| Programming defect | Do not blindly retry |

These are starting policies rather than universal
rules.

Operation semantics, upstream contracts and
business requirements must also be considered.

### 9.35 TanStack Query Error Handling

```tsx
const developerQuery = useQuery({
  queryKey: ["developer", username],

  queryFn: ({ signal }) =>
    getDeveloper(username, signal),

  enabled: username.length > 0,
});
```

If the query function throws or returns a
rejected Promise, TanStack Query can represent
the failure through its query lifecycle.

Relevant properties include:

| Property | Responsibility |
|---|---|
| isError | Query is in an error state |
| error | Error associated with the query |
| failureCount | Recorded failed attempts |
| failureReason | Failure reason during retry processing |
| isLoadingError | Error during initial loading |
| isRefetchError | Error during refetching |
| refetch | Manually initiate another fetch |
| throwOnError | Optionally propagate errors to a rendering boundary |

A query function must not silently convert a
failure into successful data unless that is
the intended domain contract.

### 9.36 Selective Retry Policy

```typescript
import { ZodError } from "zod";

function shouldRetry(
  failureCount: number,
  error: unknown
): boolean {
  if (failureCount >= 2) {
    return false;
  }

  if (error instanceof ZodError) {
    return false;
  }

  if (
    error instanceof Error &&
    error.name === "AbortError"
  ) {
    return false;
  }

  if (error instanceof ApiError) {
    return [
      502,
      503,
      504,
    ].includes(error.status);
  }

  return false;
}
```

Usage:

```tsx
useQuery({
  queryKey: ["developer", username],

  queryFn: ({ signal }) =>
    getDeveloper(username, signal),

  retry: shouldRetry,
});
```

This example deliberately uses a conservative
policy.

Unknown errors are not retried automatically.

Network errors and timeouts can be included
after they have been classified appropriately.

The example does not implement automatic
rate-limit retries.

It should not be treated as an exact copy of
SignalBoard's Discover retry implementation.

### 9.37 Exponential Backoff

```typescript
function retryDelay(
  attemptIndex: number
): number {
  return Math.min(
    1000 * 2 ** attemptIndex,
    10_000
  );
}
```

Illustrative delays:

| Retry Attempt | Delay |
|---|---|
| First | 1000ms |
| Second | 2000ms |
| Third | 4000ms |
| Fourth | 8000ms |
| Fifth | 10000ms |

Exponential backoff reduces the frequency of
repeated attempts.

The maximum delay prevents unrestricted growth.

### 9.38 Jitter

If many clients retry at exactly the same time,
they can create another burst of requests.

Jitter introduces controlled randomness into
the delay.

```typescript
function retryDelayWithJitter(
  attemptIndex: number
): number {
  const maximum = Math.min(
    1000 * 2 ** attemptIndex,
    10_000
  );

  return Math.random() * maximum;
}
```

This example uses full jitter.

The actual delay falls between zero and the
calculated maximum.

Different systems use different jitter strategies.

Injecting a random-number function can make
the calculation easier to test deterministically.

### 9.39 Retry-After Header

An HTTP response may provide:

```text
Retry-After: 30
```

This represents a delay of 30 seconds.

The header may also contain an HTTP date.

```typescript
function parseRetryAfter(
  value: string | null,
  now = Date.now()
): number | undefined {
  if (value === null) {
    return undefined;
  }

  const normalized = value.trim();

  if (/^\d+$/.test(normalized)) {
    const milliseconds =
      Number(normalized) * 1000;

    return Number.isFinite(milliseconds)
      ? milliseconds
      : undefined;
  }

  const timestamp = Date.parse(normalized);

  if (Number.isNaN(timestamp)) {
    return undefined;
  }

  return Math.max(
    0,
    timestamp - now
  );
}
```

This is a practical parser for ordinary header
values. Date.parse() is more permissive than a
strict HTTP-date validator.

A retry policy should consider the server's
requested waiting period.

If that period exceeds the application's
acceptable automatic waiting time, avoid
automatically retrying earlier merely because
a local retry-delay cap is shorter.

Propagating Retry-After to the client does not
automatically make TanStack Query honor it.

The retry configuration must explicitly
incorporate that information.

### 9.40 Retrying Read Operations vs Write Operations

A failed GET request can often be retried
without duplicating a business operation.

A failed POST request may have already created
a resource before the response was lost.

For example:

```text
Client sends create-order request
Server creates order
Connection fails before response arrives
Client retries request
Server creates another order
```

A transport failure does not prove that the
server failed to perform the operation.

Write retries may require:

- Idempotency keys.
- Server-side deduplication.
- Transaction guarantees.
- Conditional updates.
- Explicit operation identifiers.

Do not blindly retry mutations.

### 9.41 Initial Loading Error vs Background Refetch Error

Consider a query that has never succeeded.

```text
Data: unavailable
Initial request: failed
```

The UI may need a full error state.

Now consider:

```text
Data: previously retrieved
Background refresh: failed
```

The UI may still have useful cached data.

Removing the entire result collection may
create an unnecessarily disruptive experience.

An illustrative component:

```tsx
function DeveloperResults() {
  const query = useDeveloperQuery();

  if (query.isLoading) {
    return <p role="status">Loading...</p>;
  }

  if (
    query.isError &&
    query.data === undefined
  ) {
    return (
      <section role="alert">
        <p>Unable to load developer data.</p>

        <button
          onClick={() => {
            void query.refetch();
          }}
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <>
      {query.isRefetchError && (
        <p role="status">
          Unable to refresh. Showing previously
          retrieved data.
        </p>
      )}

      {query.data && (
        <DeveloperProfile
          developer={query.data}
        />
      )}
    </>
  );
}
```

The component distinguishes unavailable data
from stale but potentially useful data.

The surrounding feature should separately
handle disabled queries and empty search input.

### 9.42 React Error Boundaries

React Error Boundaries catch certain errors
during rendering and related descendant
component lifecycle processing.

They allow a fallback interface to replace
the failed component subtree.

A traditional class-based implementation:

```tsx
import {
  Component,
  type ErrorInfo,
  type ReactNode,
} from "react";

interface Props {
  children: ReactNode;
  fallback: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<
  Props,
  State
> {
  state: State = {
    hasError: false,
  };

  static getDerivedStateFromError(): State {
    return {
      hasError: true,
    };
  }

  componentDidCatch(
    error: Error,
    info: ErrorInfo
  ) {
    console.error(
      "Rendering failure",
      error,
      info.componentStack
    );
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}
```

Usage:

```tsx
<ErrorBoundary
  fallback={
    <p role="alert">
      Unable to display this chart.
    </p>
  }
>
  <AnalyticsChart />
</ErrorBoundary>
```

If AnalyticsChart throws during rendering,
the boundary can display its fallback.

The remainder of the application can remain
available.

The example does not implement reset behavior.

A production boundary may provide reset
controls or use an established library.

### 9.43 What React Error Boundaries Do Not Catch

Traditional React Error Boundaries do not
automatically catch every JavaScript failure.

Examples outside their ordinary scope include:

- Exceptions in event handlers.
- Exceptions in independently scheduled timers.
- Ordinary asynchronous callback rejections.
- Errors thrown by the boundary itself.
- Server-side rendering errors in the traditional
  client-side boundary model.

Frameworks and newer React APIs can provide
additional error-handling behavior.

For ordinary asynchronous event handlers,
handle failures explicitly:

```tsx
async function handleSave() {
  try {
    await saveDocument();
  } catch (error) {
    setSaveError(
      "Unable to save the document."
    );
  }
}
```

### 9.44 TanStack Query and React Error Boundaries

TanStack Query can be configured to throw
selected query errors during rendering.

```tsx
useQuery({
  queryKey: ["analytics"],

  queryFn: getAnalytics,

  throwOnError: (error) => {
    return (
      error instanceof ApiError &&
      error.status >= 500
    );
  },
});
```

This allows a rendering error boundary to
handle selected query failures.

It is not necessary to send every query error
to a rendering boundary.

Expected failures can often be handled
locally within the feature.

TanStack Query's QueryErrorResetBoundary can
coordinate retry/reset behavior with an
appropriate React Error Boundary.

### 9.45 Next.js error.tsx

The Next.js App Router supports route-segment
error boundaries through error.tsx.

Example:

```tsx
"use client";

import { useEffect } from "react";

interface ErrorPageProps {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section role="alert">
      <h2>Unable to display this page</h2>

      <p>
        An unexpected error occurred.
      </p>

      <button onClick={() => reset()}>
        Try again
      </button>
    </section>
  );
}
```

Important considerations:

- error.tsx must be a Client Component.
- It handles errors within its boundary's scope.
- Errors in the same segment's layout require
  an appropriate parent boundary.
- reset() attempts recovery but does not guarantee
  that the underlying problem has been resolved.
- Server Component error details may be sanitized
  in production.
- The digest can help correlate server-side errors.

A root-level failure may require global-error.tsx.

Exact framework conventions should be verified
against the installed Next.js version.

### 9.46 Next.js notFound()

A missing resource may have a dedicated
navigation outcome.

```tsx
import { notFound } from "next/navigation";

export default async function DeveloperPage({
  params,
}: {
  params: Promise<{
    username: string;
  }>;
}) {
  const { username } = await params;

  const developer =
    await findDeveloper(username);

  if (!developer) {
    notFound();
  }

  return (
    <DeveloperProfile
      developer={developer}
    />
  );
}
```

notFound() interrupts normal rendering and
activates the appropriate not-found interface.

It should not be indiscriminately caught and
converted into an unrelated internal error.

Next.js redirect() also uses special control-flow
behavior.

Keep these framework operations outside broad
try/catch blocks where possible.

### 9.47 Error Handling in React Event Handlers

```tsx
function SaveButton() {
  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);

    try {
      await saveDocument();
    } catch {
      setError(
        "Unable to save. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        disabled={saving}
        onClick={handleSave}
      >
        {saving ? "Saving..." : "Save"}
      </button>

      {error && (
        <p role="alert">{error}</p>
      )}
    </>
  );
}
```

This example assumes a single save operation.

More complex write operations may require
mutation state, duplicate-submission protection,
idempotency and concurrency control.

### 9.48 Structured Logging

Instead of:

```typescript
console.error("Something went wrong");
```

A structured diagnostic event can include:

```typescript
logger.error({
  event: "discover.upstream.failure",
  source: "developers",
  code: "UPSTREAM_TIMEOUT",
  status: 504,
  requestId: "request-123",
  durationMs: 8000,
});
```

Structured logs support:

- Searching by error code.
- Filtering by source.
- Correlating related requests.
- Identifying recurring failures.
- Measuring failure rates.
- Investigating latency.

The logger shown is illustrative.

A production logging system must be configured
and integrated explicitly.

### 9.49 Correlation Identifiers

A request identifier helps connect events
across architectural layers.

```typescript
const requestId = crypto.randomUUID();
```

A server may include a safe identifier in
the response:

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Unable to complete the request.",
    "requestId": "request-123"
  }
}
```

The user can provide the identifier when
reporting the issue.

Engineers can locate the corresponding
diagnostic events.

Identifiers received from untrusted clients
should be validated or replaced according to
the application's tracing policy.

### 9.50 Error Handling and Functional Architecture

Pure business logic can return structured
validation outcomes:

```typescript
function calculateAverage(
  values: readonly number[]
): Result<number, string> {
  if (values.length === 0) {
    return {
      success: false,
      error: "At least one value is required",
    };
  }

  if (!values.every(Number.isFinite)) {
    return {
      success: false,
      error: "Values must be finite numbers",
    };
  }

  const total = values.reduce(
    (sum, value) => sum + value,
    0
  );

  const average = total / values.length;

  if (!Number.isFinite(average)) {
    return {
      success: false,
      error: "Calculation exceeded numeric limits",
    };
  }

  return {
    success: true,
    data: average,
  };
}
```

The surrounding imperative layer determines
how to communicate or record the failure.

```typescript
const result = calculateAverage(values);

if (!result.success) {
  reportValidationFailure(result.error);
}
```

This separates domain decisions from logging,
networking and user-interface side effects.

---

## 10. Execution Flow

### 10.1 try/catch/finally

```mermaid
flowchart TD
    A[Enter try block] --> B[Execute operation]
    B --> C{Exception thrown?}
    C -->|No| D[Normal completion]
    C -->|Yes| E[Execute catch block]
    D --> F[Execute finally block]
    E --> F
    F --> G{Error remains unhandled?}
    G -->|Yes| H[Propagate error]
    G -->|No| I[Continue execution]
```

This simplified flow assumes finally does not
override the preceding completion.

### 10.2 Synchronous Error Propagation

```mermaid
flowchart TD
    A[Caller with try catch] --> B[Service function]
    B --> C[Utility function]
    C --> D[Throw error]
    D --> E[Unwind utility]
    E --> F[Unwind service]
    F --> G[Caller catches error]
```

### 10.3 Asynchronous Rejection

```mermaid
sequenceDiagram
    participant Caller
    participant AsyncFunction
    participant Promise
    Caller->>AsyncFunction: Invoke
    AsyncFunction->>Promise: Await operation
    AsyncFunction-->>Caller: Return pending Promise
    Promise-->>AsyncFunction: Reject
    AsyncFunction->>AsyncFunction: Execute catch
    AsyncFunction-->>Caller: Recover or reject
```

### 10.4 HTTP Request Error Boundaries

```mermaid
flowchart TD
    A[Start fetch] --> B{Transport succeeds?}
    B -->|No| C[Network or cancellation failure]
    B -->|Yes| D{HTTP response successful?}
    D -->|No| E[HTTP error]
    D -->|Yes| F{JSON parsing succeeds?}
    F -->|No| G[Parsing error]
    F -->|Yes| H{Schema validation succeeds?}
    H -->|No| I[Validation error]
    H -->|Yes| J[Return validated data]
```

### 10.5 Retry Decision

```mermaid
flowchart TD
    A[Operation fails] --> B{Intentional cancellation?}
    B -->|Yes| C[Stop]
    B -->|No| D{Failure is retryable?}
    D -->|No| E[Report final failure]
    D -->|Yes| F{Operation safe to repeat?}
    F -->|No| E
    F -->|Yes| G{Retry budget available?}
    G -->|No| E
    G -->|Yes| H[Apply delay policy]
    H --> I[Retry operation]
    I --> J{Success?}
    J -->|Yes| K[Return data]
    J -->|No| A
```

### 10.6 Discover Fault Isolation

```mermaid
flowchart TD
    A[Committed search query] --> B[Technology query]
    A --> C[Developers query]
    A --> D[Locations query]
    B --> E[Technology results]
    C --> F[Developers error state]
    D --> G[Locations results]
    E --> H[Discover interface]
    F --> H
    G --> H
```

One source can fail without removing successful
results from unrelated sources.

### 10.7 React Rendering Boundary

```mermaid
flowchart TD
    A[Render application] --> B[Render feature subtree]
    B --> C{Rendering succeeds?}
    C -->|Yes| D[Display feature]
    C -->|No| E[Nearest applicable Error Boundary]
    E --> F[Display fallback]
    F --> G[Optional recovery action]
```

### 10.8 Expected vs Unexpected Failure

```mermaid
flowchart TD
    A[Operation fails] --> B{Known failure classification?}
    B -->|Yes| C[Apply domain-specific policy]
    B -->|No| D[Record diagnostic context]
    C --> E[Return safe outcome or propagate]
    D --> F[Return generic public failure]
```

---

## 11. When Not to Use try/catch

### 11.1 When the Caller Already Owns Error Handling

```typescript
async function getUsers() {
  return fetchUsers();
}
```

If the caller is TanStack Query, the query
lifecycle may already provide the appropriate
failure boundary.

### 11.2 When a Condition Can Be Checked Directly

Instead of relying on an exception:

```typescript
try {
  return users[0].name;
} catch {
  return "Unknown";
}
```

Prefer an explicit condition when missing data
is expected:

```typescript
return users[0]?.name ?? "Unknown";
```

This is appropriate only when Unknown is a valid
fallback for the domain.

### 11.3 When Validation Failure Is an Expected Result

```typescript
const result = schema.safeParse(input);

if (!result.success) {
  return {
    success: false,
    issues: result.error.issues,
  };
}
```

The expected validation outcome can be represented
explicitly.

### 11.4 When Catching Would Hide a Programming Defect

```typescript
try {
  calculateStatistics(data);
} catch {
  return [];
}
```

Returning an empty collection may conceal a
broken calculation.

Allow unexpected defects to reach an appropriate
diagnostic and recovery boundary.

### 11.5 When the Catch Only Rethrows

```typescript
try {
  return await executeOperation();
} catch (error) {
  throw error;
}
```

If the catch adds no behavior, classification,
context or cleanup, it is generally unnecessary.

---

## 12. Architectural Alternatives

| Technique | Appropriate Responsibility |
|---|---|
| try/catch | Handle exceptions at a meaningful boundary |
| finally | Release resources or finalize state |
| Promise.catch() | Handle Promise rejection |
| Result objects | Represent expected success or failure |
| Custom Error classes | Classify failures |
| Runtime validation | Verify external data contracts |
| React Error Boundary | Isolate rendering failures |
| Next.js error.tsx | Handle route-segment rendering failures |
| Independent queries | Isolate server-state failures |
| Retry policy | Recover from selected temporary failures |
| Circuit breaker | Temporarily avoid repeatedly failing dependencies |
| Fallback data | Provide meaningful degraded behavior |
| Request cancellation | Stop obsolete operations where possible |
| Structured logging | Record diagnostic context |
| Monitoring | Detect recurring failures and service degradation |

### 12.1 Exceptions vs Defensive Programming

Defensive programming validates assumptions
before performing an operation.

```typescript
if (!Number.isFinite(value)) {
  throw new RangeError("Invalid numeric value");
}
```

This is preferable to allowing invalid data
to propagate through unrelated calculations.

Defensive checks should protect meaningful
invariants rather than add redundant checks
to every statement.

### 12.2 Circuit Breaker

A circuit breaker can temporarily prevent
requests to a repeatedly failing dependency.

Conceptual states:

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Open: Failure threshold reached
    Open --> HalfOpen: Recovery interval elapsed
    HalfOpen --> Closed: Probe succeeds
    HalfOpen --> Open: Probe fails
```

Closed:

Normal requests are permitted.

Open:

Requests are rejected or handled through an
alternative policy.

Half-open:

A limited recovery attempt is permitted.

Circuit breakers are primarily relevant to
service resilience.

They require deliberate state ownership,
concurrency handling and observability.

A process-local implementation may not provide
consistent behavior across distributed server
instances.

### 12.3 Graceful Degradation

Graceful degradation preserves useful application
functionality when a dependency fails.

Examples:

- Show cached analytics with a stale-data notice.
- Display Technology results when GitHub fails.
- Display a textual location address when a map
  cannot render.
- Allow editing a local draft when persistence
  is temporarily unavailable.

Degraded behavior should be communicated clearly.

It must not misrepresent incomplete or stale
data as fully current.

### 12.4 Centralized vs Local Error Handling

Centralized handling provides consistency for:

- Error classification.
- Logging.
- Public response formats.
- Common retry policies.

Local handling provides context-specific behavior:

- Feature-specific messages.
- Partial recovery.
- Form validation.
- Retry controls.
- Empty states.

A professional architecture commonly combines
both approaches.

---

## 13. Trade-offs and Limitations

### Advantages

- Improves application reliability.
- Supports predictable failure behavior.
- Enables meaningful user feedback.
- Supports fault isolation.
- Improves debugging.
- Enables selective recovery.
- Reduces exposure of internal implementation details.
- Makes failure behavior testable.

### Limitations

- Excessive error translation increases complexity.
- Broad catch blocks can conceal defects.
- Retry mechanisms can increase latency.
- Retrying can amplify service load.
- Fallbacks can misrepresent unavailable data.
- Custom error hierarchies require maintenance.
- Logging can expose sensitive information.
- Cancellation does not reverse completed side effects.
- Error Boundaries do not catch every asynchronous failure.

### 13.1 Security Considerations

Never automatically expose:

- API keys.
- Authentication tokens.
- Database credentials.
- Internal stack traces.
- Raw upstream response bodies.
- Sensitive request headers.
- Personal user information.
- Internal database queries.

Public error responses should contain only
information appropriate for the caller.

Server-side logs should also follow redaction,
access-control and retention policies.

### 13.2 Accessibility Considerations

Error interfaces should:

- Communicate failures using clear language.
- Avoid relying exclusively on color.
- Associate form errors with the relevant fields.
- Provide meaningful recovery controls.
- Preserve keyboard accessibility.
- Manage focus appropriately.
- Avoid unnecessary repeated announcements.

Example:

```tsx
<input
  id="username"
  aria-invalid={Boolean(error)}
  aria-describedby={
    error ? "username-error" : undefined
  }
/>

{error && (
  <p id="username-error">
    {error}
  </p>
)}
```

Use role="alert" or live regions when appropriate
for dynamically introduced error messages.

Do not make every status change an assertive
announcement.

---

## 14. Performance Considerations

### 14.1 Exception Overhead

Throwing exceptions involves error construction
and exception propagation.

Capturing diagnostic stack information can also
have a cost.

However, the performance characteristics depend
on the JavaScript engine and execution context.

Do not avoid meaningful error handling based
on unsupported assumptions about try/catch
performance.

Measure performance where it matters.

### 14.2 Exceptions in Large Data Processing

For a large dataset, repeatedly throwing and
catching exceptions for ordinary invalid rows
may be unnecessarily expensive.

A structured validation result may provide
clearer control flow.

```typescript
for (const row of rows) {
  const result = RowSchema.safeParse(row);

  if (result.success) {
    validRows.push(result.data);
  } else {
    invalidRows.push({
      row,
      issues: result.error.issues,
    });
  }
}
```

For very large datasets, retaining every invalid
row and validation issue can consume substantial
memory.

Consider:

- Streaming.
- Chunked processing.
- Bounded diagnostic samples.
- Failure counters.
- Separate rejected-record storage.

### 14.3 Retry Amplification

Suppose 100 clients experience a temporary
service failure.

If every client performs two retries:

```text
100 initial attempts
200 retry attempts
300 total attempts
```

This can increase load on a dependency that
is already struggling.

Backoff, jitter, rate limiting and retry budgets
can reduce this effect.

### 14.4 Nested Retries

Suppose:

- The client performs three total attempts.
- The server performs three upstream attempts
  for every client attempt.

The upstream service may receive up to:

```text
3 × 3 = 9 attempts
```

for one logical user operation.

Retry ownership should be defined across layers.

Avoid independent retry policies that
unintentionally multiply one another.

### 14.5 Timeout and Retry Latency

Consider the following illustrative policy:

- Eight-second timeout per attempt.
- Two retries.
- First retry delay: one second.
- Second retry delay: two seconds.

If every attempt reaches its timeout:

```text
Attempt 1: 8 seconds
Delay:     1 second
Attempt 2: 8 seconds
Delay:     2 seconds
Attempt 3: 8 seconds

Total:    27 seconds
```

This excludes additional processing and
scheduling overhead.

The user-facing waiting time can therefore be
much longer than the timeout of an individual
attempt.

An application may need an overall operation
deadline in addition to per-attempt timeouts.

### 14.6 Logging Overhead

Excessive logging can increase:

- CPU usage.
- Memory consumption.
- Storage requirements.
- Network traffic.
- Diagnostic noise.

Avoid logging the same failure at every layer
unless each event provides distinct value.

### 14.7 Error Monitoring Metrics

Useful measurements include:

- Request failure rate.
- Failure rate by source.
- Timeout frequency.
- Retry frequency.
- Retry success rate.
- HTTP status distribution.
- Validation failure rate.
- Cancellation frequency.
- Recovery duration.
- User-visible failure rate.

Cancellation should often be measured separately
from unexpected operational failures.

### 14.8 SportMetrics Considerations

A sports analytics platform processing large
datasets must distinguish:

- Missing statistics.
- Invalid numeric values.
- Duplicate records.
- Invalid player identifiers.
- Database constraint violations.
- Failed database connections.
- Incomplete data imports.

A failed data transformation should not silently
produce misleading statistics.

For example:

```text
Missing player score ≠ zero player score
```

This principle applies to both frontend analytics
and data-engineering pipelines.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Non-Error Thrown Values

```javascript
throw null;
```

```javascript
throw "Failure";
```

```javascript
throw {
  code: "FAILURE",
};
```

Catch handlers must not assume every thrown
value contains a message property.

### 15.2 Cross-Realm Errors

An Error object created in another JavaScript
realm, such as an iframe, may not satisfy an
instanceof check against the current realm's
Error constructor.

Similarly, errors serialized across HTTP are
ordinary data rather than original class
instances.

Use trusted boundary-specific validation
when handling serialized errors.

### 15.3 Error Serialization

```javascript
JSON.stringify(
  new Error("Failure")
);
```

This commonly produces:

```json
{}
```

Standard Error properties such as message
are not ordinarily enumerable own properties.

Create an explicit public representation
instead of relying on automatic serialization.

### 15.4 Successful HTTP Response with Invalid JSON

HTTP 200 does not guarantee valid JSON.

response.json() can still reject.

### 15.5 Valid JSON with Invalid Schema

```json
{
  "followers": "many"
}
```

This is valid JSON.

It may still violate the application's
expected Developer schema.

### 15.6 HTTP 204 No Content

A successful HTTP response may have no body.

Calling response.json() on an empty body
can fail.

The API client's contract must account for
endpoints that return no content.

### 15.7 HTTP 200 with an Error Payload

Some APIs return HTTP 200 while representing
an application-level failure in the body.

The client must understand that API's contract.

response.ok alone cannot detect every
domain-level failure.

### 15.8 Empty Results

An empty successful collection is not
automatically an error.

```typescript
{
  results: []
}
```

The UI should distinguish:

- Loading.
- Empty success.
- Error.
- Disabled or idle search.
- Partial success.

### 15.9 Background Refetch Failure

Previously cached data may remain available
after a refresh fails.

Do not assume an error state always means
there is no usable data.

### 15.10 Cancellation During Response Parsing

A request may be aborted after response
headers arrive but before the body has
been completely consumed.

Cancellation handling should include the
response-reading phase where applicable.

### 15.11 Cleanup Failure

```typescript
try {
  await executeOperation();
} finally {
  await releaseResource();
}
```

If both operations fail, the cleanup failure
can replace the original error.

Applications requiring both failures should
preserve them explicitly, potentially through
an AggregateError or structured diagnostics.

### 15.12 Error Handler Failure

An error-reporting operation can itself fail.

For example:

```typescript
catch (error) {
  await sendErrorReport(error);
}
```

If sendErrorReport() rejects, the original
failure may be obscured.

Reporting mechanisms should have an explicit
failure policy.

### 15.13 Unhandled Promise Rejection

```typescript
void executeAsyncOperation();
```

The void operator does not handle rejection.

Use:

```typescript
void executeAsyncOperation()
  .catch(reportError);
```

The reporting callback must also behave
appropriately if reporting fails.

### 15.14 Rejected Promise Before Handler Attachment

Starting an asynchronous operation and attaching
its rejection handler much later can cause
unhandled-rejection reporting.

Attach appropriate handlers promptly.

### 15.15 Missing Environment Variable

```typescript
const apiKey = process.env.GEOAPIFY_API_KEY;

if (!apiKey) {
  throw new Error(
    "Geoapify configuration is missing"
  );
}
```

This is an application configuration failure.

The public response should not expose
credentials or unnecessary internal details.

### 15.16 Invalid Credentials

Retrying a request with the same invalid
credentials may repeatedly fail.

Credential refresh, configuration correction
or another explicit authentication strategy
may be required.

### 15.17 Retry-After Exceeds Acceptable Waiting Time

An upstream service may request a long
waiting period.

The application can:

- Stop automatic retries.
- Communicate temporary unavailability.
- Allow a later manual retry.
- Schedule recovery according to its architecture.

Do not automatically retry earlier than the
server's requested waiting period.

### 15.18 Stale Asynchronous Errors

An older search request may fail after a
newer search succeeds.

The older failure must not overwrite the
newer operation's state.

Use query identity or explicit request
versioning.

### 15.19 Multiple Concurrent Failures

Independent sources may fail for different
reasons.

The application should preserve enough
information to identify each failed source.

### 15.20 Framework Control-Flow Exceptions

Framework operations such as Next.js
notFound() and redirect() can interrupt
execution through special exceptions.

A broad catch block may accidentally
intercept those operations.

Follow the framework's documented handling
requirements.

---

## 16. Debugging and Troubleshooting

### 16.1 Identify the First Failure Boundary

When investigating a failure, determine
where it first occurs.

Possible boundaries:

```text
User input
    |
Request construction
    |
Route Handler validation
    |
Upstream request
    |
HTTP response
    |
JSON parsing
    |
Runtime validation
    |
Data transformation
    |
Client state
    |
React rendering
```

The visible error message may originate
several layers after the actual failure.

### 16.2 Browser Network Panel

Inspect:

- Request URL.
- HTTP method.
- Request parameters.
- Response status.
- Response headers.
- Response body.
- Request duration.
- Cancellation.
- Repeated requests.

Determine whether the problem is:

- Incorrect request construction.
- Server-side validation.
- Upstream integration.
- Response parsing.
- Client-side interpretation.

### 16.3 IDE Breakpoints

Useful breakpoint locations include:

- Request construction.
- Before fetch().
- After fetch().
- response.ok checks.
- Runtime schema validation.
- Custom Error constructors.
- catch blocks.
- Route Handler error translation.
- Retry functions.
- React error-state rendering.

Use exception breakpoints where supported
to pause when exceptions are thrown.

Pausing on caught exceptions can be useful
when an error is translated before it
reaches the visible interface.

### 16.4 Inspecting Error Causes

```typescript
function inspectError(
  error: unknown
): void {
  if (!(error instanceof Error)) {
    console.log("Non-Error value", error);

    return;
  }

  console.log({
    name: error.name,
    message: error.message,
    cause: error.cause,
    stack: error.stack,
  });
}
```

This is a development diagnostic example.

Production logging requires appropriate
redaction and access controls.

### 16.5 Inspecting Zod Validation Issues

```typescript
const result = DeveloperSchema.safeParse(
  data
);

if (!result.success) {
  console.table(
    result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      code: issue.code,
      message: issue.message,
    }))
  );
}
```

The issue path helps identify the specific
property that violated the schema.

For example:

```text
joinedAt
invalid_type
Expected string
```

This connects directly to the type of
response-validation issue encountered
during SignalBoard's Developers feature.

### 16.6 TanStack Query Devtools

Inspect:

- Query key.
- Query status.
- Fetch status.
- Error object.
- Failure count.
- Cached data.
- Query observers.
- Retry activity.
- Freshness.

Determine whether the query:

- Failed initially.
- Failed during a background refresh.
- Is currently retrying.
- Is disabled.
- Was cancelled.
- Still contains previously successful data.

### 16.7 Debugging Retry Behavior

Useful temporary instrumentation:

```typescript
function shouldRetry(
  failureCount: number,
  error: unknown
): boolean {
  const retry =
    failureCount < 2 &&
    error instanceof ApiError &&
    error.status === 503;

  console.log({
    failureCount,
    error,
    retry,
  });

  return retry;
}
```

This reveals:

- How often the policy is evaluated.
- Which error is being classified.
- Whether another attempt is permitted.

Do not leave unrestricted sensitive diagnostic
logging in production.

### 16.8 Server-Side Diagnostics

Inspect:

- Environment configuration.
- Upstream request status.
- Request duration.
- Error classification.
- Correlation identifiers.
- Rate-limit headers.
- Server logs.
- Response normalization.

A server-side integration failure should not
be diagnosed exclusively from the browser's
generic public error message.

### 16.9 Troubleshooting Reference

| Symptom | Possible Cause |
|---|---|
| HTTP 404 treated as success | Missing response.ok check |
| Query succeeds with an Error object | Error returned instead of thrown |
| Query resolves undefined after failure | Error swallowed |
| catch does not execute | Promise not awaited or handled |
| Original failure disappears | Replacement error lacks cause |
| Error occurs outside try/catch | Timer or asynchronous callback |
| Requests repeat unexpectedly | Retry policy |
| User sees an error after navigating away | Cancellation treated as failure |
| Old error overwrites new results | Missing request identity |
| Invalid data reaches UI | Missing runtime validation |
| Entire page disappears after one source fails | Insufficient fault isolation |
| Cached data disappears after refresh failure | Incorrect UI error policy |
| User sees internal paths | Unsafe error serialization |
| HTTP 200 contains invalid data | Missing body validation |
| Error Boundary does not catch button failure | Event-handler error outside boundary scope |

---

## 17. Automated Testing

Error handling should be tested as deliberately
as successful behavior.

The following examples use Vitest and React
Testing Library where appropriate.

The utility imports should be adapted to the
actual implementation files.

### 17.1 Testing Synchronous Exceptions

```typescript
import {
  describe,
  expect,
  it,
} from "vitest";

describe("validatePage", () => {
  it("rejects a page below one", () => {
    expect(() => validatePage(0))
      .toThrow(RangeError);
  });

  it("accepts a valid page", () => {
    expect(() => validatePage(1))
      .not.toThrow();
  });
});
```

Pass a function to expect() when testing a
synchronous exception.

Incorrect:

```typescript
expect(validatePage(0)).toThrow();
```

The exception occurs before the matcher
can inspect it.

### 17.2 Parameterized Validation Tests

```typescript
it.each([
  0,
  -1,
  1.5,
  NaN,
  Infinity,
])(
  "rejects invalid page %s",
  (page) => {
    expect(() => validatePage(page))
      .toThrow(RangeError);
  }
);
```

This covers multiple invalid input classes
using one reusable test structure.

### 17.3 Testing Promise Rejections

```typescript
it("rejects when retrieval fails", async () => {
  const execute = async () => {
    throw new Error("Retrieval failed");
  };

  await expect(execute())
    .rejects.toThrow("Retrieval failed");
});
```

Await or return the asynchronous assertion.

Otherwise, the test may finish before the
assertion completes.

### 17.4 Testing Custom Error Properties

```typescript
it("preserves HTTP error details", () => {
  const error = new HttpError(
    429,
    "Rate limited",
    {
      retryAfter: "30",
    }
  );

  expect(error).toBeInstanceOf(Error);

  expect(error).toBeInstanceOf(HttpError);

  expect(error).toMatchObject({
    name: "HttpError",
    status: 429,
    retryAfter: "30",
  });
});
```

Test machine-readable properties rather than
relying exclusively on message text.

### 17.5 Testing Error Cause

```typescript
it("preserves the underlying cause", () => {
  const original =
    new Error("Connection failed");

  const wrapped = new Error(
    "Unable to retrieve data",
    {
      cause: original,
    }
  );

  expect(wrapped.cause).toBe(original);
});
```

### 17.6 Testing Unknown Error Normalization

```typescript
it("preserves an existing Error instance", () => {
  const original = new Error("Failure");

  expect(normalizeError(original))
    .toBe(original);
});

it("normalizes a thrown string", () => {
  const error = normalizeError("Failure");

  expect(error).toBeInstanceOf(Error);

  expect(error.message).toBe("Failure");
});

it("preserves an unknown value as cause", () => {
  const value = {
    code: "UNKNOWN",
  };

  const error = normalizeError(value);

  expect(error.cause).toBe(value);
});
```

### 17.7 Mocking fetch()

```typescript
import {
  afterEach,
  beforeEach,
  expect,
  it,
  vi,
} from "vitest";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();

  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});
```

The global fetch replacement is restored
after each test.

This supports test isolation.

### 17.8 Testing Successful HTTP Responses

```typescript
it("returns successful JSON data", async () => {
  fetchMock.mockResolvedValue(
    Response.json({
      id: 1,
      username: "octocat",
    })
  );

  await expect(
    fetchJson("/api/developers/octocat")
  ).resolves.toEqual({
    id: 1,
    username: "octocat",
  });
});
```

### 17.9 Testing HTTP Failures

```typescript
it("throws for an unsuccessful HTTP response", async () => {
  fetchMock.mockResolvedValue(
    Response.json(
      {
        error: "Not found",
      },
      {
        status: 404,
      }
    )
  );

  await expect(
    fetchJson("/api/developers/missing")
  ).rejects.toMatchObject({
    name: "HttpError",
    status: 404,
  });
});
```

This verifies that an HTTP failure becomes
a rejected application operation.

### 17.10 Testing Network Failures

```typescript
it("propagates a network failure", async () => {
  const error = new TypeError(
    "Failed to fetch"
  );

  fetchMock.mockRejectedValue(error);

  await expect(
    fetchJson("/api/data")
  ).rejects.toBe(error);
});
```

A rejected fetch Promise is different from
a resolved Response containing HTTP 500.

Both cases should be tested.

### 17.11 Testing Invalid JSON

```typescript
it("rejects malformed JSON", async () => {
  fetchMock.mockResolvedValue(
    new Response("{ invalid json }", {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    })
  );

  await expect(
    fetchJson("/api/data")
  ).rejects.toBeInstanceOf(SyntaxError);
});
```

### 17.12 Testing Runtime Schema Failure

```typescript
it("rejects an invalid developer response", async () => {
  fetchMock.mockResolvedValue(
    Response.json({
      id: 1,
      username: "octocat",
      followers: "many",
    })
  );

  await expect(
    fetchValidated(
      "/api/developers/octocat",
      DeveloperSchema
    )
  ).rejects.toBeInstanceOf(ZodError);
});
```

This verifies that successful HTTP transport
does not bypass runtime validation.

### 17.13 Testing Structured Client Errors

```typescript
it("preserves the public API error code", async () => {
  const response = Response.json(
    {
      error: {
        code: "UPSTREAM_TIMEOUT",
        message: "Search timed out",
      },
    },
    {
      status: 504,
    }
  );

  const error =
    await createClientApiError(response);

  expect(error).toMatchObject({
    status: 504,
    code: "UPSTREAM_TIMEOUT",
    message: "Search timed out",
  });
});
```

### 17.14 Testing Non-JSON Error Responses

```typescript
it("preserves HTTP failure when the body is not JSON", async () => {
  const response = new Response(
    "<html>Service unavailable</html>",
    {
      status: 503,
    }
  );

  const error =
    await createClientApiError(response);

  expect(error).toMatchObject({
    status: 503,
    code: "HTTP_ERROR",
  });
});
```

### 17.15 Testing Structured Server Responses

```typescript
it("creates a structured validation response", async () => {
  const response =
    createApiErrorResponse(
      400,
      "INVALID_INPUT",
      "Query is required"
    );

  expect(response.status).toBe(400);

  expect(response.ok).toBe(false);

  await expect(
    response.json()
  ).resolves.toEqual({
    error: {
      code: "INVALID_INPUT",
      message: "Query is required",
    },
  });
});
```

This verifies both the HTTP contract and
the response body.

### 17.16 Testing Unknown Error Translation

```typescript
it("does not expose unexpected internal details", async () => {
  const log = vi.spyOn(
    console,
    "error"
  ).mockImplementation(() => {});

  try {
    const response = createErrorResponse(
      new Error("Private internal details")
    );

    expect(response.status).toBe(500);

    const body = await response.json();

    expect(body).toEqual({
      error: {
        code: "INTERNAL_ERROR",
        message: "Unable to complete the search.",
      },
    });

    expect(JSON.stringify(body))
      .not.toContain(
        "Private internal details"
      );

    expect(log).toHaveBeenCalled();
  } finally {
    log.mockRestore();
  }
});
```

This tests an important security boundary.

### 17.17 Testing Retry-After Propagation

```typescript
it("preserves Retry-After in the HTTP response", () => {
  const response =
    createApiErrorResponse(
      429,
      "RATE_LIMITED",
      "Too many requests",
      {
        "Retry-After": "30",
      }
    );

  expect(
    response.headers.get("Retry-After")
  ).toBe("30");
});
```

### 17.18 Testing Retry Decisions

```typescript
it.each([
  [400, false],
  [401, false],
  [403, false],
  [404, false],
  [429, false],
  [502, true],
  [503, true],
  [504, true],
])(
  "classifies HTTP %s retry behavior",
  (status, expected) => {
    const error = new ApiError(
      "Request failed",
      status,
      "HTTP_ERROR"
    );

    expect(
      shouldRetry(0, error)
    ).toBe(expected);
  }
);
```

These expectations belong to the conservative
retry policy defined in Section 9.36.

A different application policy may have
different expected results.

### 17.19 Testing Retry Limits

```typescript
it("stops retrying after the retry budget", () => {
  const error = new ApiError(
    "Service unavailable",
    503,
    "SERVICE_UNAVAILABLE"
  );

  expect(
    shouldRetry(0, error)
  ).toBe(true);

  expect(
    shouldRetry(1, error)
  ).toBe(true);

  expect(
    shouldRetry(2, error)
  ).toBe(false);
});
```

This verifies the retry decision function.

An integration test is still useful to verify
the actual TanStack Query attempt count.

### 17.20 Testing Cancellation Is Not Retried

```typescript
it("does not retry an aborted operation", () => {
  const error = new DOMException(
    "Operation aborted",
    "AbortError"
  );

  expect(
    shouldRetry(0, error)
  ).toBe(false);
});
```

### 17.21 Testing Exponential Backoff

```typescript
it.each([
  [0, 1000],
  [1, 2000],
  [2, 4000],
  [3, 8000],
  [4, 10000],
  [5, 10000],
])(
  "calculates retry delay for attempt %s",
  (attempt, expected) => {
    expect(
      retryDelay(attempt)
    ).toBe(expected);
  }
);
```

### 17.22 Testing Retry-After Parsing

```typescript
it("converts delay seconds to milliseconds", () => {
  expect(
    parseRetryAfter("30")
  ).toBe(30_000);
});

it("returns undefined for a missing header", () => {
  expect(
    parseRetryAfter(null)
  ).toBeUndefined();
});

it("handles an HTTP date", () => {
  const now = Date.parse(
    "2026-01-01T12:00:00Z"
  );

  expect(
    parseRetryAfter(
      "Thu, 01 Jan 2026 12:00:30 GMT",
      now
    )
  ).toBe(30_000);
});

it("rejects an unrecognized value", () => {
  expect(
    parseRetryAfter("invalid")
  ).toBeUndefined();
});
```

Injecting the current timestamp makes the
date calculation deterministic.

### 17.23 Testing finally Cleanup

```typescript
it("performs cleanup after rejection", async () => {
  const cleanup = vi.fn();

  async function execute() {
    try {
      throw new Error("Failure");
    } finally {
      cleanup();
    }
  }

  await expect(execute())
    .rejects.toThrow("Failure");

  expect(cleanup)
    .toHaveBeenCalledTimes(1);
});
```

A separate success-path test should confirm
cleanup also occurs after normal completion.

### 17.24 Testing Promise.all() Failure

```typescript
it("rejects an aggregate operation when a source fails", async () => {
  const technology =
    Promise.resolve(["story"]);

  const developers =
    Promise.reject(
      new Error("GitHub unavailable")
    );

  const locations =
    Promise.resolve(["Washington"]);

  await expect(
    Promise.all([
      technology,
      developers,
      locations,
    ])
  ).rejects.toThrow(
    "GitHub unavailable"
  );
});
```

### 17.25 Testing Partial Success

```typescript
it("preserves successful settled outcomes", async () => {
  const results =
    await Promise.allSettled([
      Promise.resolve(["story"]),

      Promise.reject(
        new Error("GitHub unavailable")
      ),

      Promise.resolve(["Washington"]),
    ]);

  expect(
    results.map((result) => result.status)
  ).toEqual([
    "fulfilled",
    "rejected",
    "fulfilled",
  ]);
});
```

### 17.26 Testing AbortSignal Forwarding

```typescript
it("forwards the caller's AbortSignal", async () => {
  const controller =
    new AbortController();

  fetchMock.mockResolvedValue(
    Response.json({
      success: true,
    })
  );

  await fetchJson(
    "/api/data",
    controller.signal
  );

  expect(fetchMock).toHaveBeenCalledWith(
    "/api/data",
    {
      signal: controller.signal,
    }
  );
});
```

Signal forwarding and actual cancellation
are separate test responsibilities.

### 17.27 Testing Active Request Cancellation

```typescript
it("rejects when the active request is aborted", async () => {
  fetchMock.mockImplementation(
    (_input, init) => {
      const signal = init?.signal;

      return new Promise<Response>(
        (_resolve, reject) => {
          if (signal?.aborted) {
            reject(signal.reason);

            return;
          }

          signal?.addEventListener(
            "abort",
            () => reject(signal.reason),
            { once: true }
          );
        }
      );
    }
  );

  const controller =
    new AbortController();

  const request = fetchJson(
    "/api/data",
    controller.signal
  );

  const assertion = expect(request)
    .rejects.toMatchObject({
      name: "AbortError",
    });

  controller.abort();

  await assertion;
});
```

The rejection assertion is attached before
the request is aborted.

This avoids leaving the rejection temporarily
unhandled.

### 17.28 Testing React Error States

```tsx
import {
  render,
  screen,
} from "@testing-library/react";

function SearchError({
  message,
}: {
  message: string;
}) {
  return (
    <p role="alert">
      {message}
    </p>
  );
}

it("communicates a search failure", () => {
  render(
    <SearchError
      message="Unable to complete search"
    />
  );

  expect(
    screen.getByRole("alert")
  ).toHaveTextContent(
    "Unable to complete search"
  );
});
```

This assumes the jest-dom matchers are
configured for Vitest.

### 17.29 Testing Error Boundary Fallback

```tsx
function BrokenComponent(): never {
  throw new Error("Rendering failure");
}

it("renders a fallback when a child fails", () => {
  render(
    <ErrorBoundary
      fallback={
        <p role="alert">
          Chart unavailable
        </p>
      }
    >
      <BrokenComponent />
    </ErrorBoundary>
  );

  expect(
    screen.getByRole("alert")
  ).toHaveTextContent(
    "Chart unavailable"
  );
});
```

React may report the intentionally thrown
rendering error during the test.

Configure expected-error reporting according
to the installed React and testing-library
versions without globally suppressing
unrelated failures.

### 17.30 Testing TanStack Query Failures

When testing a query failure, retries can
make tests slower or harder to reason about.

An isolated test QueryClient can disable
default retries:

```typescript
import {
  QueryClient,
} from "@tanstack/react-query";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
      },
    },
  });
}
```

Create a separate QueryClient for each test
where appropriate.

Clear the client after the test.

Explicit retry options defined by an
individual query override these defaults.

Tests specifically verifying retry behavior
should enable and control the intended policy.

### 17.31 Discover Route Handler Test Requirements

The Discover Route Handler should verify:

| Scenario | Expected Outcome |
|---|---|
| Missing query | HTTP 400 |
| Invalid category | HTTP 400 |
| Invalid page | HTTP 400 |
| Valid request | Successful normalized response |
| Upstream timeout | Classified timeout response |
| Upstream rate limit | Appropriate rate-limit response |
| Invalid upstream data | Classified validation or gateway failure |
| Unexpected Error | Safe HTTP 500 response |
| Non-Error rejection | Safe HTTP 500 response |
| Aggregate source rejection | Aggregate failure contract respected |
| Request cancellation | Signal forwarded and handled appropriately |
| Retry-After available | Header preserved where applicable |
| Internal details present | Not exposed in public response |

These requirements connect to the Route Handler
tests developed during the Discover feature.

The existing test names and coverage should
be verified against the current repository.

### 17.32 Testing Strategy Summary

| Responsibility | Testing Technique |
|---|---|
| Synchronous errors | toThrow() |
| Asynchronous failures | rejects matchers |
| Custom errors | instanceof and property assertions |
| Error causes | Identity assertions |
| HTTP errors | Mock Response objects |
| Network errors | Rejected fetch mock |
| JSON parsing | Malformed response body |
| Runtime validation | Invalid schema fixtures |
| Retry decisions | Parameterized tests |
| Retry timing | Fake timers |
| Cancellation | AbortController and controlled promises |
| Cleanup | Mock function assertions |
| Partial success | Promise settlement tests |
| Error responses | Status, headers and body assertions |
| React error UI | Accessible DOM assertions |
| Rendering failures | Error Boundary tests |
| Security | Verify sensitive details are absent |

Test coverage is useful, but it does not
prove that failure behavior is correct.

Assertions must verify meaningful application
contracts.

---

## 18. Professional Use Cases

### 18.1 Employee Directory

Possible failures:

- Employee not found.
- Invalid search parameters.
- Directory service unavailable.
- Authentication expired.

Expected missing-resource behavior should
be distinguished from infrastructure failure.

### 18.2 E-commerce Platform

Possible failures:

- Product unavailable.
- Inventory conflict.
- Payment failure.
- Order submission timeout.
- Duplicate order creation.

Write retries require special care because
a failed response does not prove the
transaction failed.

### 18.3 Enterprise Analytics Dashboard

An analytics dashboard may retrieve data
from multiple departments or services.

Independent failures should not necessarily
remove every chart.

The interface should identify unavailable,
stale or incomplete data accurately.

### 18.4 Authentication System

Authentication failures may require:

- Credential refresh.
- Session expiration handling.
- Redirect to sign-in.
- Permission-denied feedback.

Authentication and authorization failures
have different meanings.

Avoid exposing unnecessary account or
credential information.

### 18.5 Form Submission

Expected validation failures can be mapped
to individual fields.

Unexpected server failures may require a
general submission error.

The application should preserve the user's
entered values when safe and appropriate.

### 18.6 Geographic Search

A location application may distinguish:

- No matching location.
- Invalid search input.
- Upstream API failure.
- Rate limiting.
- Map rendering failure.

A map failure does not necessarily mean
the underlying location data is unavailable.

### 18.7 Autosave

A document editor must distinguish:

- Save pending.
- Save in progress.
- Save successful.
- Save failed.
- Version conflict.
- Offline state.

Debouncing reduces save frequency.

It does not guarantee persistence or
resolve overlapping write conflicts.

### 18.8 SportMetrics Data Engineering

During data ingestion, possible failures include:

- Missing source files.
- Malformed CSV records.
- Invalid data types.
- Missing player references.
- Duplicate identifiers.
- Database connection failures.
- Constraint violations.

A robust pipeline may need:

- Row validation.
- Rejected-record reporting.
- Transaction rollback.
- Batch-level recovery.
- Import checkpoints.
- Idempotent loading.
- Data-quality metrics.

The correct failure policy depends on whether
a row-level failure invalidates the entire
dataset or can be isolated safely.

### 18.9 Professional Engineering Decision

Before designing error handling, determine:

1. What can fail?
2. Is the failure expected?
3. Which layer first detects it?
4. Which layer owns its classification?
5. Can the current operation recover?
6. Is retrying safe?
7. Should unrelated functionality remain available?
8. What information should be logged?
9. What information is safe to expose?
10. What should the user be able to do next?
11. How will the failure behavior be tested?

This decision process is more valuable than
indiscriminately adding try/catch blocks.

---

## 19. Interview Preparation

### Question 1

What is error handling?

<details>
<summary>View answer</summary>

Error handling is the process of detecting,
classifying, propagating, recovering from and
reporting failures.

Its purpose is to maintain predictable
application behavior when operations fail.

</details>

### Question 2

What is the difference between throw and return?

<details>
<summary>View answer</summary>

return completes a function with a value.

throw interrupts normal execution and propagates
an exception to an applicable handler.

Inside an async function, an uncaught throw
causes the returned Promise to reject.

Returning an Error object does not throw it.

</details>

### Question 3

How does try/catch work?

<details>
<summary>View answer</summary>

The try block contains operations that may
throw.

If an exception occurs within its applicable
execution scope, control transfers to catch.

The catch block can recover, translate,
report or rethrow the failure.

</details>

### Question 4

What is finally used for?

<details>
<summary>View answer</summary>

finally executes when control leaves the
associated try/catch statement through normal
completion, return or exception propagation.

It is commonly used for cleanup.

Returning or throwing from finally can
override the previous completion.

</details>

### Question 5

Does fetch() reject when the server returns HTTP 404?

<details>
<summary>View answer</summary>

Normally, no.

fetch() resolves with a Response object when
an HTTP response is received.

The application should inspect response.ok
or response.status to detect unsuccessful
HTTP responses.

Network and cancellation failures can cause
fetch() to reject.

</details>

### Question 6

What is error propagation?

<details>
<summary>View answer</summary>

Error propagation is the movement of a
failure through the execution flow until
an appropriate handler processes it.

Synchronous exceptions propagate through
active callers.

Promise rejections propagate through
Promise chains or await expressions.

</details>

### Question 7

What is stack unwinding?

<details>
<summary>View answer</summary>

Stack unwinding is the process of leaving
active execution contexts as a synchronous
exception propagates.

Applicable finally blocks execute during
the process.

</details>

### Question 8

Why should caught errors be treated as unknown in TypeScript?

<details>
<summary>View answer</summary>

JavaScript permits throwing arbitrary values.

The caught value may not be an Error object.

Using unknown requires the developer to
narrow the value before accessing properties.

</details>

### Question 9

Why create custom Error classes?

<details>
<summary>View answer</summary>

Custom Error classes provide meaningful
failure classifications and additional
context.

They can support retry decisions, HTTP
response mapping, logging and feature-specific
recovery.

</details>

### Question 10

What is Error.cause?

<details>
<summary>View answer</summary>

Error.cause preserves the underlying failure
when a new Error object is created.

It is useful when translating a low-level
failure into a higher-level application error
without losing diagnostic context.

</details>

### Question 11

What does it mean to swallow an error?

<details>
<summary>View answer</summary>

Swallowing an error means catching a failure
without appropriately recovering from it
or communicating it to the caller.

For example, catching a rejected Promise
and returning undefined may conceal the
original failure.

</details>

### Question 12

What is the difference between returning a Promise and return await inside try/catch?

<details>
<summary>View answer</summary>

Returning the Promise directly can allow
a later rejection to bypass the local catch.

Using return await allows the rejection
to be raised within the local try block.

This matters when the current function
owns error translation or cleanup.

</details>

### Question 13

Can try/catch catch an exception thrown inside setTimeout()?

<details>
<summary>View answer</summary>

A try/catch surrounding the original
setTimeout() call does not catch an exception
thrown later by its callback.

The callback executes in a separate
host-scheduled task.

The error must be handled in an applicable
execution scope.

</details>

### Question 14

What happens when a catch handler returns a normal value?

<details>
<summary>View answer</summary>

For Promise.catch(), returning a normal
value fulfills the resulting Promise.

The rejection has been recovered from.

Throwing another error or returning a
rejected Promise continues the failure path.

</details>

### Question 15

What is the difference between parse() and safeParse() in Zod?

<details>
<summary>View answer</summary>

parse() returns validated data or throws
a ZodError.

safeParse() returns a discriminated union
representing success or failure.

safeParse() is useful when validation
failure is an expected outcome that the
current layer handles explicitly.

</details>

### Question 16

Why is a TypeScript assertion not runtime validation?

<details>
<summary>View answer</summary>

A type assertion informs the TypeScript
compiler how a value should be treated.

It does not inspect or modify the actual
runtime value.

External data can violate the asserted type.

A runtime validation library such as Zod
can verify the actual data structure.

</details>

### Question 17

What is the difference between an operational error and a programming error?

<details>
<summary>View answer</summary>

An operational error arises from conditions
such as unavailable services, invalid input
or network failures.

A programming error arises from incorrect
implementation logic or broken assumptions.

Operational failures may be recoverable.

Programming defects often require a code fix.

</details>

### Question 18

Should every failed request be retried?

<details>
<summary>View answer</summary>

No.

Retries should be limited to appropriate
recoverable failures and operations that
are safe to repeat.

Invalid input, schema failures, intentional
cancellation and persistent configuration
problems should not ordinarily be retried
without a specific recovery strategy.

</details>

### Question 19

What is exponential backoff?

<details>
<summary>View answer</summary>

Exponential backoff increases the waiting
period between retry attempts.

It helps reduce repeated pressure on a
failing dependency.

A maximum delay and retry budget are
commonly included.

</details>

### Question 20

What is jitter?

<details>
<summary>View answer</summary>

Jitter introduces randomness into retry
delays.

It reduces the likelihood that many clients
retry at the same moment and create another
burst of traffic.

</details>

### Question 21

What is the Retry-After header?

<details>
<summary>View answer</summary>

Retry-After communicates how long a client
should wait before making a follow-up request.

It can contain delay seconds or an HTTP date.

A client must explicitly incorporate the
header into its retry policy.

</details>

### Question 22

Why can retrying a POST request be dangerous?

<details>
<summary>View answer</summary>

The server may have completed the operation
before the response was lost.

Retrying can duplicate the operation.

Idempotency keys, server-side deduplication
or other concurrency controls may be required.

</details>

### Question 23

How does TanStack Query detect a query failure?

<details>
<summary>View answer</summary>

The query function must throw an error or
return a rejected Promise.

TanStack Query manages the resulting error
state and configured retry behavior.

Returning an Error object as ordinary data
does not represent a rejected query.

</details>

### Question 24

What is the difference between isLoadingError and isRefetchError?

<details>
<summary>View answer</summary>

isLoadingError identifies an error during
the initial loading lifecycle.

isRefetchError identifies an error during
a subsequent refetch.

A refetch failure may occur while previously
successful cached data remains available.

</details>

### Question 25

What is a React Error Boundary?

<details>
<summary>View answer</summary>

A React Error Boundary catches applicable
rendering and descendant lifecycle errors.

It displays a fallback interface for the
failed subtree.

It helps isolate rendering failures from
unrelated parts of the application.

</details>

### Question 26

Does a React Error Boundary catch every asynchronous error?

<details>
<summary>View answer</summary>

No.

Ordinary event-handler exceptions, timer
exceptions and independent asynchronous
rejections are not automatically caught
by a traditional React Error Boundary.

Those failures require appropriate handling
or deliberate propagation into a supported
rendering boundary.

</details>

### Question 27

What is fault isolation?

<details>
<summary>View answer</summary>

Fault isolation limits the effect of a
failure to the relevant application
component or subsystem.

For example, independent Discover queries
allow successful source results to remain
visible when another source fails.

</details>

### Question 28

What happens when one Promise rejects inside Promise.all()?

<details>
<summary>View answer</summary>

The aggregate Promise rejects.

Other operations are not automatically
cancelled.

Use Promise.allSettled() when every outcome
must be inspected and partial success is
meaningful.

</details>

### Question 29

What is the difference between cancellation and timeout?

<details>
<summary>View answer</summary>

Cancellation indicates that an operation
is no longer required or has been explicitly
aborted.

A timeout indicates that an operation has
exceeded a waiting policy.

They may require different retry and
user-interface behavior.

</details>

### Question 30

Why should API error responses be structured?

<details>
<summary>View answer</summary>

Structured responses provide consistent,
machine-readable failure information.

Clients can classify failures without
parsing human-readable messages.

They also establish a boundary between
public error information and private
diagnostics.

</details>

### Question 31

Why should stack traces not be returned to users?

<details>
<summary>View answer</summary>

Stack traces can reveal internal paths,
implementation details and potentially
sensitive information.

Public responses should contain safe,
relevant information.

Detailed diagnostics belong in appropriately
protected logging systems.

</details>

### Question 32

What is a Result pattern?

<details>
<summary>View answer</summary>

A Result pattern represents success or
failure through an explicit return value.

In TypeScript, it can be implemented using
a discriminated union.

It is useful for expected domain and
validation failures.

</details>

### Question 33

What is graceful degradation?

<details>
<summary>View answer</summary>

Graceful degradation allows useful
functionality to remain available when
part of an application fails.

For example, showing previously retrieved
analytics with a refresh-failure notice
instead of removing the entire dashboard.

</details>

### Question 34

How would you test error handling?

<details>
<summary>View answer</summary>

Test each meaningful failure boundary.

Examples include synchronous exceptions,
Promise rejections, HTTP failures, network
failures, invalid JSON, runtime validation,
retry decisions, cancellation, cleanup and
user-interface recovery.

Assertions should verify the application's
failure contract rather than merely
increase coverage.

</details>

---

## 20. Independent Practice Exercises

These exercises are optional reference material.

They are not prerequisites for continuing
the handbook.

### Exercise 1 — Custom Error Classes

Implement:

- ValidationError.
- HttpError.
- ConfigurationError.
- TimeoutError.

Requirements:

- Extend Error.
- Preserve meaningful classification.
- Support error causes where appropriate.
- Write tests for class identity and properties.

### Exercise 2 — Unknown Error Normalization

Implement a function that accepts unknown
and returns an Error object.

Test:

- Existing Error instance.
- String.
- Number.
- Object.
- null.
- undefined.

Preserve useful diagnostic context without
assuming every value has a message property.

### Exercise 3 — Reusable API Client

Implement a generic API client supporting:

- HTTP failure detection.
- JSON parsing.
- Runtime schema validation.
- Structured API error responses.
- AbortSignal forwarding.

Write separate tests for each failure
boundary.

### Exercise 4 — Result Pattern

Implement:

```typescript
type Result<T, E> =
  | { success: true; data: T }
  | { success: false; error: E };
```

Use the type to implement expected form
validation failures.

Compare the implementation with an
exception-based approach.

### Exercise 5 — Route Handler Error Boundary

Create a Next.js Route Handler that:

- Validates request parameters.
- Calls an external service.
- Classifies known failures.
- Returns structured error responses.
- Returns a safe generic response for
  unexpected failures.
- Preserves relevant Retry-After headers.

Write tests for status codes, response
bodies and headers.

### Exercise 6 — Selective Retry Policy

Implement a TanStack Query retry policy.

Requirements:

- Maximum of two retries.
- Retry selected temporary failures.
- Do not retry intentional cancellation.
- Do not retry invalid input.
- Do not retry runtime validation failures.
- Apply exponential backoff.

Write parameterized tests.

### Exercise 7 — Retry-After Integration

Implement a policy that understands:

- Delay seconds.
- HTTP dates.
- Missing headers.
- Invalid values.
- Waiting periods that exceed the automatic
  retry budget.

Explain how the application avoids retrying
earlier than requested by the server.

### Exercise 8 — Error Boundary

Implement a React Error Boundary around
an analytics chart.

Requirements:

- Display a fallback when rendering fails.
- Preserve the surrounding dashboard.
- Provide a recovery mechanism.
- Record useful diagnostic context.
- Test the fallback.

### Exercise 9 — Independent Query Failure

Create a dashboard with three independent
queries.

Simulate:

- First source succeeds.
- Second source fails.
- Third source succeeds.

Verify that successful results remain
available.

Compare the architecture with Promise.all()
and Promise.allSettled().

### Exercise 10 — Background Refetch Failure

Create a TanStack Query component that:

- Displays successfully retrieved data.
- Initiates a background refetch.
- Encounters a refetch failure.
- Preserves the existing data.
- Displays a meaningful refresh-failure notice.

Test initial and background failures separately.

### Exercise 11 — Request Cancellation

Implement an asynchronous search operation
that supports AbortController.

Verify:

- The signal is forwarded.
- Active cancellation is handled.
- Intentional cancellation does not trigger
  an ordinary retry.
- Obsolete errors do not overwrite newer
  successful results.

### Exercise 12 — Error Cause Chain

Create three application layers:

```text
External service
    |
Domain service
    |
Route Handler
```

Translate a low-level error at the domain
boundary while preserving its cause.

Return a safe public response at the
HTTP boundary.

Verify that internal diagnostics remain
available without being exposed to the client.

### Exercise 13 — SportMetrics Data Validation

Design a data-validation strategy for a
large player-statistics dataset.

Consider:

- Missing player identifiers.
- Invalid numeric values.
- Duplicate records.
- Missing team references.
- Unexpected columns.
- Database constraint failures.

Determine which failures should:

- Reject an individual record.
- Reject a batch.
- Stop the entire import.
- Produce a warning.
- Require manual investigation.

Explain how the strategy preserves data
integrity without silently introducing
incorrect statistics.

### Exercise 14 — Error Architecture Review

Review an existing SignalBoard feature.

Identify:

- Every external dependency.
- Every validation boundary.
- Existing try/catch blocks.
- Error classification.
- Error propagation.
- Retry behavior.
- Cancellation behavior.
- User-facing error states.
- Automated tests.

Determine whether each catch block has
a meaningful responsibility.

Do not modify the implementation until
the existing behavior is understood.

---

## 21. Key Takeaways

- Error handling is an architectural responsibility.
- Not every function requires a try/catch.
- Catch failures where meaningful handling is possible.
- Allow errors to propagate when another layer owns
  the appropriate responsibility.
- throw interrupts normal execution.
- Returning an Error object does not throw it.
- async functions convert uncaught exceptions into
  rejected Promises.
- await allows rejected Promises to be handled
  within try/catch.
- finally is useful for resource cleanup.
- Returning from finally can suppress earlier
  returns or exceptions.
- JavaScript permits throwing arbitrary values.
- TypeScript unknown supports safer error narrowing.
- Custom Error classes support failure classification.
- Error.cause preserves underlying diagnostic context.
- fetch() does not ordinarily reject for HTTP 404
  or HTTP 500.
- HTTP success does not guarantee valid JSON.
- Valid JSON does not guarantee valid application data.
- Runtime validation protects external data boundaries.
- parse() throws on validation failure.
- safeParse() represents validation failure explicitly.
- Expected failures can be represented using
  discriminated unions.
- Structured API responses separate public errors
  from private diagnostics.
- Cancellation, timeout and network failure are
  distinct concepts.
- Debouncing does not replace cancellation or
  error handling.
- Retry policies should be selective.
- Retry budgets prevent unrestricted repeated attempts.
- Backoff and jitter reduce retry pressure.
- Retry-After requires explicit policy integration.
- Write retries require attention to idempotency.
- Promise.all() does not automatically cancel
  sibling operations.
- Promise.allSettled() supports inspection of
  multiple outcomes.
- TanStack Query requires thrown errors or rejected
  Promises to represent query failure.
- Initial loading errors and refetch errors may
  require different UI behavior.
- React Error Boundaries isolate applicable
  rendering failures.
- React Error Boundaries do not catch every
  asynchronous failure.
- Independent queries support fault isolation.
- Empty results are not equivalent to errors.
- Missing numeric data is not equivalent to zero.
- Public error responses must not expose sensitive
  internal details.
- Structured logging improves observability.
- Automated tests should verify meaningful
  failure contracts.
- Reliable recovery depends on explicit
  engineering decisions.

---

## 22. Related Engineering Patterns

### JavaScript

- [Closures and Lexical Scope](closures-and-lexical-scope.md)
- [Promises](promises.md)
- [Async/Await](async-await.md)
- [Event Loop](event-loop.md)
- [Asynchronous Concurrency](asynchronous-concurrency.md)
- [Map and Set](map-and-set.md)
- [Array Transformations](array-transformations.md)
- [Immutability](immutability.md)
- [Pure Functions](pure-functions.md)
- [Debouncing](debouncing.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Type Assertions](../typescript/type-assertions.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Controlled Components](../react/controlled-components.md)
- [Effect Cleanup](../react/effect-cleanup.md)
- [Stale Closures](../react/stale-closures.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Component Composition](../react/component-composition.md)

### Next.js

- Server and Client Boundaries — planned: `../nextjs/server-client-boundaries.md`
- Route Handlers — planned: `../nextjs/route-handlers.md`
- Server-Only Modules — planned: `../nextjs/server-only-modules.md`

### TanStack Query

- Query Keys — planned: `../tanstack-query/query-keys.md`
- Caching and Freshness — planned: `../tanstack-query/caching-and-freshness.md`
- Request Cancellation — planned: `../tanstack-query/request-cancellation.md`
- Retry Strategies — planned: `../tanstack-query/retry-strategies.md`
- Independent Queries — planned: `../tanstack-query/independent-queries.md`

### API Engineering

- HTTP Semantics — planned: `../api-engineering/http-semantics.md`
- API Authentication — planned: `../api-engineering/api-authentication.md`
- API Boundaries — planned: `../api-engineering/api-boundaries.md`
- Runtime Validation — planned: `../api-engineering/runtime-validation.md`
- Response Normalization — planned: `../api-engineering/response-normalization.md`
- Request Timeouts — planned: `../api-engineering/request-timeouts.md`
- Structured API Errors — planned: `../api-engineering/structured-api-errors.md`
- Rate Limiting — planned: `../api-engineering/rate-limiting.md`

### Architecture

- Separation of Concerns — planned: `../architecture/separation-of-concerns.md`
- Single Responsibility — planned: `../architecture/single-responsibility.md`
- Adapter Pattern — planned: `../architecture/adapter-pattern.md`
- Fault Isolation — planned: `../architecture/fault-isolation.md`
- Abstraction — planned: `../architecture/abstraction.md`

### Testing

- Testing Fundamentals — planned: `../testing/testing-fundamentals.md`
- Mocking — planned: `../testing/mocking.md`
- Test Isolation — planned: `../testing/test-isolation.md`
- Parameterized Testing — planned: `../testing/parameterized-testing.md`
- Boundary Value Analysis — planned: `../testing/boundary-value-analysis.md`
- Asynchronous Testing — planned: `../testing/asynchronous-testing.md`
- Route Handler Testing — planned: `../testing/route-handler-testing.md`
- Component Testing — planned: `../testing/component-testing.md`
- Regression Testing — planned: `../testing/regression-testing.md`

### Debugging

- Debugging Workflow — planned: `../debugging/debugging-workflow.md`
- Network Inspection — planned: `../debugging/network-inspection.md`
- Asynchronous Debugging — planned: `../debugging/asynchronous-debugging.md`
- React Query Debugging — planned: `../debugging/react-query-debugging.md`
- Root Cause Analysis — planned: `../debugging/root-cause-analysis.md`

### SignalBoard Architecture Decisions

- [Discover URL State](../../adr/0001-discover-url-state.md)
- [Independent Discover Queries](../../adr/0002-independent-discover-queries.md)
- [Discover API Boundary](../../adr/0003-discover-api-boundary.md)

---

## 23. Official Documentation

### JavaScript

- [MDN — Error](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)
- [MDN — throw](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw)
- [MDN — try...catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch)
- [MDN — Error.cause](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause)
- [MDN — AggregateError](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError)
- [MDN — Promise.catch()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch)
- [MDN — Promise.finally()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally)
- [MDN — async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN — await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)

### Browser APIs and HTTP

- [MDN — Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN — Response.ok](https://developer.mozilla.org/en-US/docs/Web/API/Response/ok)
- [MDN — HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [MDN — Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After)
- [MDN — AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN — AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)
- [MDN — DOMException](https://developer.mozilla.org/en-US/docs/Web/API/DOMException)

### TypeScript

- [TypeScript — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript — useUnknownInCatchVariables](https://www.typescriptlang.org/tsconfig/useUnknownInCatchVariables.html)
- [TypeScript — Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html)

### Zod

- [Zod — Basics](https://zod.dev/basics)
- [Zod — Error Customization](https://zod.dev/error-customization)

### React

- [React — Component and Error Boundaries](https://react.dev/reference/react/Component)
- [React — useEffect](https://react.dev/reference/react/useEffect)

### Next.js

- [Next.js — Error Handling](https://nextjs.org/docs/app/getting-started/error-handling)
- [Next.js — error.js](https://nextjs.org/docs/app/api-reference/file-conventions/error)
- [Next.js — Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Next.js — notFound()](https://nextjs.org/docs/app/api-reference/functions/not-found)
- [Next.js — redirect()](https://nextjs.org/docs/app/api-reference/functions/redirect)

### TanStack Query

- [TanStack Query — Query Retries](https://tanstack.com/query/latest/docs/framework/react/guides/query-retries)
- [TanStack Query — Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [TanStack Query — useQuery](https://tanstack.com/query/latest/docs/framework/react/reference/useQuery)
- [TanStack Query — QueryErrorResetBoundary](https://tanstack.com/query/latest/docs/framework/react/reference/QueryErrorResetBoundary)
- [TanStack Query — Testing](https://tanstack.com/query/latest/docs/framework/react/guides/testing)

### Testing

- [Vitest — expect](https://vitest.dev/api/expect.html)
- [Vitest — Mocking](https://vitest.dev/guide/mocking.html)
- [Vitest — Mocking Timers](https://vitest.dev/guide/mocking/timers)
- [React Testing Library — API](https://testing-library.com/docs/react-testing-library/api/)

### Security and Reliability

- [OWASP — Error Handling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)
- [OWASP — Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [AWS Builders' Library — Timeouts, Retries and Backoff with Jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)

---

## Article Review Checklist

- [x] Error-handling fundamentals documented.
- [x] Built-in Error types documented.
- [x] Synchronous error propagation documented.
- [x] Asynchronous error propagation documented.
- [x] try/catch/finally documented.
- [x] Error causes documented.
- [x] Custom Error classes documented.
- [x] Unknown error narrowing documented.
- [x] HTTP error handling documented.
- [x] Runtime validation documented.
- [x] parse() and safeParse() compared.
- [x] Result pattern documented.
- [x] Structured API errors documented.
- [x] Route Handler error translation documented.
- [x] Cancellation documented.
- [x] Timeouts documented.
- [x] Retry classification documented.
- [x] Exponential backoff and jitter documented.
- [x] Retry-After documented.
- [x] Write retry risks documented.
- [x] Promise combinator failures documented.
- [x] TanStack Query error handling documented.
- [x] React Error Boundaries documented.
- [x] Next.js error boundaries documented.
- [x] Fault isolation documented.
- [x] Graceful degradation documented.
- [x] Structured logging documented.
- [x] Security considerations documented.
- [x] Accessibility considerations documented.
- [x] Performance considerations documented.
- [x] Edge cases documented.
- [x] Debugging techniques documented.
- [x] Automated testing documented.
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
