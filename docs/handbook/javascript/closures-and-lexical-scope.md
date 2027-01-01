
# Closures and Lexical Scope

> Understanding how JavaScript functions access, capture,
> and retain variables from their surrounding lexical
> environments.

---

## Article Metadata

| Property | Value |
|---|---|
| Category | JavaScript |
| Subcategory | Language Fundamentals |
| Difficulty | Intermediate |
| Professional Priority | Essential |
| Documentation Depth | Comprehensive |
| Implementation Status | Implemented |
| Documentation Status | Draft |
| SignalBoard Features | Technology, Developers, Discover |
| Applicable Versions | Modern JavaScript, React 19 |
| Source Verification | Pending |

### Keywords

Closure, lexical scope, lexical environment, scope chain,
function scope, block scope, variable lifetime, captured
variables, callbacks, stale closures, encapsulation,
debouncing, effect cleanup, asynchronous execution.

---

# Part A — Quick Engineering Reference

## 1. Definition

### Lexical Scope

Lexical scope is the mechanism by which JavaScript
determines which variables a function can access based
on where that function is defined in the source code.

A function can access variables declared within its own
scope and its surrounding lexical scopes.

The location from which a function is called does not
determine its lexical scope.

### Closure

A closure is the combination of a function and access
to the lexical environment in which that function
was created.

A closure allows a function to retain access to variables
from its surrounding scope even after the surrounding
function has finished executing.

Closures retain access to variable bindings, rather than
necessarily storing copies of their values.

---

## 2. Problem Statement

Software applications frequently require functions to:

- Remember information between function calls.
- Access variables after their original function returns.
- Maintain private internal state.
- Execute callbacks at a later time.
- Associate configuration with reusable behavior.
- Preserve context during asynchronous operations.
- Maintain independent instances of stateful logic.

Without closures, developers would frequently need
to pass additional arguments, expose internal state,
or introduce unnecessary global variables.

Closures provide a natural mechanism for preserving
the context required by a function.

---

## 3. When to Use Closures

Closures are particularly useful when implementing:

- Callback functions.
- Event handlers.
- Function factories.
- Private state and encapsulation.
- Debouncing and throttling.
- React hooks.
- Effect cleanup functions.
- Asynchronous operations.
- Configurable utility functions.
- Query functions.
- Memoization utilities.
- Independent stateful function instances.

Closures are a fundamental JavaScript language behavior,
not a feature that must be explicitly enabled.

---

## 4. Quick Implementation

### Basic Closure

```javascript
function createCounter() {
  let count = 0;

  return function increment() {
    count++;

    return count;
  };
}

const counter = createCounter();

console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3
```

### Explanation

1. createCounter is invoked.
2. A local variable named count is initialized.
3. The increment function is created.
4. increment has access to count through lexical scope.
5. createCounter returns increment.
6. createCounter finishes executing.
7. increment retains access to the count binding.
8. Each subsequent invocation updates the same count.

The count variable remains accessible through the
returned function even though createCounter has returned.

### Independent Closure Instances

```javascript
const counterA = createCounter();
const counterB = createCounter();

console.log(counterA()); // 1
console.log(counterA()); // 2

console.log(counterB()); // 1

console.log(counterA()); // 3
console.log(counterB()); // 2
```

Each invocation of createCounter establishes a separate
lexical environment.

counterA and counterB do not share their count variables.

---

## 5. SignalBoard Implementation

Closures are involved in several engineering patterns
used throughout SignalBoard.

### 5.1 Technology — Query Functions

The following is an illustrative implementation of a
story-details query.

```typescript
function useStoryDetails(storyId: number) {
  return useQuery({
    queryKey: ["story", storyId],

    queryFn: ({ signal }) =>
      getStoryById(storyId, signal),
  });
}
```

The queryFn callback retains access to storyId from
the surrounding useStoryDetails function.

TanStack Query can invoke queryFn after the custom hook
has returned.

The callback can still access the storyId associated
with the render that created it.

The query key and closure serve different purposes:

- The closure provides access to storyId.
- The query key identifies the corresponding cache entry.

Capturing storyId in a closure does not automatically
include it in the query key.

Both responsibilities must be handled correctly.

### 5.2 Technology — Prefetch Event Handlers

```typescript
function handlePrefetch() {
  void queryClient.prefetchQuery({
    queryKey: ["story", story.id],

    queryFn: () => getStoryById(story.id),
  });
}
```

The event handler can access story and queryClient
from its surrounding component scope.

When the user hovers over a story card, the event
handler executes with access to those values.

The query function also retains access to story.id.

This is an example of nested functions using
surrounding lexical environments.

### 5.3 Developers — Event Handlers

```typescript
function DeveloperSearch() {
  const [username, setUsername] = useState("");

  function handleSearch() {
    console.log(username);
  }

  return (
    <div>
      <input
        value={username}
        onChange={(event) =>
          setUsername(event.target.value)
        }
      />

      <button onClick={handleSearch}>
        Search
      </button>
    </div>
  );
}
```

The handleSearch function captures the username
binding associated with the current component render.

When React renders the component again, a new
execution environment is established.

Functions created during the new render have access
to that render's state snapshot.

### 5.4 Discover — Debouncing

Debouncing relies on preserving access to a timer
identifier between operations.

```typescript
function createDebouncedSearch(
  search: (query: string) => void,
  delay: number
) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  return function debouncedSearch(query: string) {
    clearTimeout(timer);

    timer = setTimeout(() => {
      search(query);
    }, delay);
  };
}
```

The returned function retains access to:

- timer
- search
- delay

The timeout callback additionally captures query
from its corresponding debouncedSearch invocation.

The timer variable allows successive calls to cancel
previously scheduled operations.

### 5.5 Discover — Effect Cleanup

```typescript
useEffect(() => {
  let ignore = false;

  async function loadData() {
    const result = await fetchData();

    if (!ignore) {
      setData(result);
    }
  }

  void loadData();

  return () => {
    ignore = true;
  };
}, [searchQuery]);
```

The asynchronous function and cleanup function share
access to the same ignore binding within one effect
execution.

When cleanup runs, it updates that binding.

If the asynchronous operation completes afterward,
it can observe the updated value and avoid committing
an obsolete result.

A subsequent effect execution creates a different
ignore binding.

This example prevents obsolete state updates but does
not cancel the underlying network request.

Production implementations should also handle errors
and use request cancellation where appropriate.

### 5.6 Source Reference Areas

| Feature | Source Area | Verification |
|---|---|---|
| Technology | features/stories/ | Pending |
| Technology | app/technology/ | Pending |
| Developers | features/developers/ | Pending |
| Discover | features/discover/hooks/ | Pending |
| Discover | features/discover/components/ | Pending |
| Discover | features/discover/test/ | Pending |

### Implementation Note

The examples in this section are illustrative
reconstructions of engineering patterns.

They are not verified excerpts from the current
SignalBoard repository.

Exact function names, signatures, query keys, file
paths, and test references must be verified before
being identified as actual source-code excerpts.

---

## 6. Common Mistakes

### Mistake 1 — Assuming Closures Copy Values

```javascript
let username = "alice";

function getUsername() {
  return username;
}

username = "bob";

console.log(getUsername()); // bob
```

The function accesses the username binding.

It does not permanently retain the original string
value simply because that value existed when the
function was created.

### Mistake 2 — Assuming Separate Closures Share State

```javascript
const first = createCounter();
const second = createCounter();

first();
first();

console.log(second()); // 1
```

Separate factory invocations establish independent
lexical environments.

### Mistake 3 — Confusing Lexical Scope with Call Location

```javascript
const message = "Global";

function printMessage() {
  console.log(message);
}

function execute() {
  const message = "Local";

  printMessage();
}

execute(); // Global
```

printMessage was defined in the global scope.

It does not gain access to execute's local variables
merely because execute calls it.

### Mistake 4 — Using var in Asynchronous Loops

```javascript
for (var i = 0; i < 3; i++) {
  setTimeout(() => {
    console.log(i);
  }, 0);
}
```

Output:

```text
3
3
3
```

All callbacks access the same var binding.

Correct implementation:

```javascript
for (let i = 0; i < 3; i++) {
  setTimeout(() => {
    console.log(i);
  }, 0);
}
```

Output:

```text
0
1
2
```

A for loop declared with let establishes a separate
iteration binding for each iteration.

### Mistake 5 — Missing React Effect Dependencies

```typescript
useEffect(() => {
  console.log(username);
}, []);
```

If username is expected to be observed whenever it
changes, the dependency array is incorrect.

```typescript
useEffect(() => {
  console.log(username);
}, [username]);
```

The corrected effect can synchronize with the latest
username after relevant renders.

Do not remove dependencies merely to prevent an effect
from executing.

Instead, determine whether the effect is necessary
and restructure its responsibilities when appropriate.

---

# Part B — Detailed Engineering Reference

## 7. Underlying Concepts

### 7.1 Scope

Scope determines where a variable binding can be
accessed within a program.

JavaScript includes several relevant scope types.

| Scope Type | Description |
|---|---|
| Global scope | Bindings available within the global environment |
| Module scope | Bindings local to a JavaScript module |
| Function scope | Bindings accessible within a function |
| Block scope | Bindings accessible within a particular block |

### 7.2 Function Scope

```javascript
function example() {
  var message = "Hello";

  console.log(message);
}

example();

// console.log(message);
// ReferenceError
```

message is local to example.

### 7.3 Block Scope

```javascript
if (true) {
  let first = "A";
  const second = "B";

  console.log(first, second);
}

// first and second are not accessible here.
```

let and const are block-scoped declarations.

var is function-scoped or global-scoped, rather than
block-scoped.

### 7.4 Lexical Environment

A lexical environment is a conceptual specification
mechanism that associates identifier bindings with
their surrounding environment.

It can be understood as containing:

- An environment record holding bindings.
- A reference to an outer environment.

JavaScript uses these environments to resolve
identifiers.

The exact internal memory representation is an
implementation detail of the JavaScript engine.

### 7.5 Scope Chain

```javascript
const globalValue = "Global";

function outer() {
  const outerValue = "Outer";

  function inner() {
    const innerValue = "Inner";

    console.log(innerValue);
    console.log(outerValue);
    console.log(globalValue);
  }

  inner();
}

outer();
```

When resolving a variable, JavaScript conceptually
searches:

1. The current lexical environment.
2. The surrounding lexical environment.
3. Additional outer environments.
4. The global environment, where applicable.

If no matching binding exists, accessing the
identifier normally produces a ReferenceError.

### Scope Chain Diagram

```mermaid
flowchart TD
    A["inner environment: innerValue"] --> B["outer environment: outerValue"]
    B --> C["Global environment: globalValue"]
    C --> D["No further outer environment"]
```

An inner function can access bindings from its
surrounding scopes.

An outer function cannot directly access bindings
that exist only within an inner function.

### 7.6 Variable Shadowing

```javascript
const value = "Global";

function outer() {
  const value = "Outer";

  function inner() {
    const value = "Inner";

    console.log(value);
  }

  inner();
}

outer(); // Inner
```

JavaScript resolves the nearest accessible binding
with the matching identifier.

The inner declaration shadows the outer declarations.

### 7.7 Hoisting and the Temporal Dead Zone

Scope and hoisting are related but distinct concepts.

A variable may belong to a lexical scope before its
declaration has been evaluated.

```javascript
const value = "Outer";

function example() {
  console.log(value);

  const value = "Inner";
}

example(); // ReferenceError
```

The inner value binding shadows the outer value
throughout the function's scope.

However, it cannot be accessed before initialization.

This period is known as the Temporal Dead Zone.

### 7.8 Variable Lifetime

Scope determines where a binding is accessible.

Lifetime concerns how long the binding remains
available during execution.

A closure can extend the effective lifetime of
captured variables beyond the execution of their
original function.

Scope and lifetime should not be treated as
interchangeable concepts.

### 7.9 Closures and this

Closures preserve access to lexical variable bindings.

They do not automatically preserve the dynamic this
binding of ordinary functions.

```javascript
const user = {
  name: "Alice",

  createGreeting() {
    return () => {
      return `Hello ${this.name}`;
    };
  },
};

const greet = user.createGreeting();

console.log(greet()); // Hello Alice
```

Arrow functions do not establish their own this binding.

Instead, they resolve this from their surrounding
lexical context.

Ordinary functions generally determine this according
to how they are invoked.

---

## 8. How Closures Work

Consider the following implementation:

```javascript
function createMultiplier(multiplier) {
  return function multiply(value) {
    return value * multiplier;
  };
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

console.log(double(5)); // 10
console.log(triple(5)); // 15
```

### Step 1 — Invoke the Factory

```javascript
const double = createMultiplier(2);
```

A new function execution establishes a binding:

```text
multiplier = 2
```

### Step 2 — Create the Inner Function

The multiply function is created within that
execution environment.

It has lexical access to multiplier.

### Step 3 — Return the Function

createMultiplier returns multiply.

The outer function finishes executing.

The returned function retains access to the
environment required to resolve multiplier.

### Step 4 — Invoke the Returned Function

```javascript
double(5);
```

The multiply function receives:

```text
value = 5
```

It resolves multiplier through its surrounding
lexical environment:

```text
5 * 2 = 10
```

### Step 5 — Create Another Instance

```javascript
const triple = createMultiplier(3);
```

This creates a different environment containing:

```text
multiplier = 3
```

The two returned functions retain access to their
respective environments.

### Independent Environment Diagram

```mermaid
flowchart TD
    A["createMultiplier(2)"] --> B["Environment A: multiplier = 2"]
    C["createMultiplier(3)"] --> D["Environment B: multiplier = 3"]
    E["double function"] --> B
    F["triple function"] --> D
    G["double(5) returns 10"] --> E
    H["triple(5) returns 15"] --> F
```

---

## 9. Detailed Implementation Patterns

### 9.1 Private State and Encapsulation

Closures can expose controlled operations while
keeping internal state inaccessible directly.

```typescript
function createBankAccount(initialBalance: number) {
  let balance = initialBalance;

  function deposit(amount: number) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Invalid deposit amount");
    }

    balance += amount;
  }

  function withdraw(amount: number) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Invalid withdrawal amount");
    }

    if (amount > balance) {
      throw new Error("Insufficient balance");
    }

    balance -= amount;
  }

  function getBalance() {
    return balance;
  }

  return {
    deposit,
    withdraw,
    getBalance,
  };
}

const account = createBankAccount(100);

account.deposit(50);
account.withdraw(25);

console.log(account.getBalance()); // 125
```

All three returned functions share access to the
same balance binding.

External consumers interact with the state through
the exposed operations.

This demonstrates encapsulation and controlled
state transitions.

The example is educational and is not suitable as
a production financial accounting implementation.

### 9.2 Configurable Function Factories

```typescript
function createValidator(minLength: number) {
  return function validate(value: string) {
    return value.length >= minLength;
  };
}

const validateUsername = createValidator(3);
const validatePasswordLength = createValidator(8);

console.log(validateUsername("bob")); // true
console.log(validateUsername("ab")); // false

console.log(validatePasswordLength("hello")); // false
```

The factory establishes reusable behavior with
different configuration values.

Each returned function retains access to its own
minLength binding.

This is a length-validation example, not a complete
password-security policy.

### 9.3 Asynchronous Callbacks

```javascript
function scheduleMessage(message, delay) {
  setTimeout(() => {
    console.log(message);
  }, delay);
}

scheduleMessage("First message", 1000);
scheduleMessage("Second message", 2000);
```

Each scheduled callback retains access to the message
binding associated with its original invocation.

The outer function does not need to remain on the
call stack while the callback is waiting.

Closures and the event loop cooperate here, but
they solve different problems:

- The closure preserves access to lexical bindings.
- The timer and event loop determine when the
  callback becomes eligible to execute.

### 9.4 Generic Debounce Utility

```typescript
function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number
) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  function cancel() {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  }

  function execute(...args: Args) {
    cancel();

    timer = setTimeout(() => {
      timer = undefined;
      callback(...args);
    }, delay);
  }

  return {
    execute,
    cancel,
  };
}
```

Usage:

```typescript
const search = debounce((query: string) => {
  console.log("Searching for:", query);
}, 400);

search.execute("r");
search.execute("re");
search.execute("react");
```

Assuming these calls occur before the delay expires,
only the final scheduled callback executes.

Expected output:

```text
Searching for: react
```

The execute and cancel functions share access to
the same timer binding.

The scheduled callback captures the arguments
associated with its particular execute invocation.

This example also demonstrates:

- TypeScript generics.
- Rest parameters.
- Function factories.
- Encapsulation.
- Timer management.
- Cancellation of scheduled work.

The 400-millisecond delay is illustrative and should
be selected according to application requirements.

### 9.5 React Effect Cleanup with AbortController

```typescript
useEffect(() => {
  const controller = new AbortController();

  async function loadData() {
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query)}`,
        {
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();

      if (!controller.signal.aborted) {
        setData(result);
      }
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      setError(
        error instanceof Error
          ? error.message
          : "Unexpected error"
      );
    }
  }

  void loadData();

  return () => {
    controller.abort();
  };
}, [query]);
```

Each effect execution creates its own controller.

Both loadData and the cleanup function retain access
to that controller.

When query changes, React runs the previous effect's
cleanup before establishing the replacement effect.

The previous request receives an abort signal.

The replacement effect establishes a separate
controller for its new request.

This example illustrates closure ownership and
cancellation. It omits unrelated component state
and runtime response validation for brevity.

When TanStack Query manages data fetching, prefer
its query-function cancellation signal rather than
reimplementing its lifecycle unnecessarily.

---

## 10. Execution Flow

### 10.1 Closure Creation and Invocation

```mermaid
flowchart TD
    A["Invoke outer function"] --> B["Create lexical environment"]
    B --> C["Initialize local bindings"]
    C --> D["Create inner function"]
    D --> E["Return inner function"]
    E --> F["Outer function finishes"]
    F --> G["Invoke returned function later"]
    G --> H["Resolve captured bindings"]
    H --> I["Execute function behavior"]
```

### 10.2 React Effect Cleanup Sequence

```mermaid
sequenceDiagram
    participant R as React
    participant A as Effect A
    participant CA as Controller A
    participant B as Effect B
    participant CB as Controller B

    R->>A: Execute effect for query A
    A->>CA: Create controller
    A->>A: Start asynchronous request

    Note over R: Query changes

    R->>A: Execute cleanup
    A->>CA: abort()

    R->>B: Execute effect for query B
    B->>CB: Create separate controller
    B->>B: Start new asynchronous request
```

Controller A and Controller B belong to different
effect execution environments.

Cleaning up Effect A does not automatically abort
the controller created by Effect B.

This isolation is an important application of
closures in React.

### 10.3 Shared Environment Within One Invocation

```mermaid
flowchart LR
    A["createCounter invocation"] --> B["Environment: count"]
    C["increment function"] --> B
    D["decrement function"] --> B
    E["getCount function"] --> B
```

Functions created within the same factory invocation
can share access to the same captured bindings.

---

## 11. When Not to Introduce Additional Closures

Closures are fundamental language behavior and are
not inherently undesirable.

However, additional closure-based abstractions may
be unnecessary when:

- A simple function with explicit parameters is sufficient.
- No information needs to persist between invocations.
- Hidden state makes behavior difficult to understand.
- State must be serialized or persisted.
- Multiple consumers require explicitly shared state.
- A closure retains unnecessary large objects.
- An existing library already manages the required lifecycle.

### Unnecessary Function Factory

```typescript
function createAdder(a: number) {
  return (b: number) => a + b;
}

const result = createAdder(5)(3);
```

If partial application or reusable configuration is
not required, a direct function may be clearer.

```typescript
function add(a: number, b: number) {
  return a + b;
}

const result = add(5, 3);
```

Both implementations are valid.

The appropriate choice depends on the intended usage.

---

## 12. Architectural Alternatives

### 12.1 Closures versus Explicit Parameters

Closure-based implementation:

```typescript
function createFormatter(prefix: string) {
  return (message: string) => `${prefix}: ${message}`;
}

const formatError = createFormatter("ERROR");

console.log(formatError("Request failed"));
```

Explicit-parameter implementation:

```typescript
function formatMessage(prefix: string, message: string) {
  return `${prefix}: ${message}`;
}

console.log(formatMessage("ERROR", "Request failed"));
```

Closures are useful when configuration should be
established once and reused.

Explicit parameters make dependencies visible at
every invocation.

### 12.2 Closures versus Classes

Closure-based state:

```typescript
function createCounter() {
  let count = 0;

  return {
    increment: () => ++count,
    getCount: () => count,
  };
}
```

Class-based state:

```typescript
class Counter {
  #count = 0;

  increment() {
    return ++this.#count;
  }

  getCount() {
    return this.#count;
  }
}
```

| Consideration | Closures | Classes |
|---|---|---|
| Private state | Lexical bindings | Private fields |
| Instance creation | Factory invocation | Constructor invocation |
| Method organization | Returned functions | Class methods |
| Shared method definitions | Often created per factory call | Prototype methods |
| this handling | Often unnecessary | Relevant for instance methods |
| Suitable usage | Function-oriented utilities | Object-oriented domain models |

Neither approach is universally superior.

### 12.3 Closures versus React Refs

A closure can preserve access to variables from a
particular render.

A React ref provides a stable mutable object across
renders of a mounted component.

```typescript
const latestValue = useRef(initialValue);
```

A callback that accesses latestValue.current can
observe the current ref value rather than a primitive
state snapshot captured during an older render.

Refs should not replace state when changes must
trigger rendering.

### 12.4 Closures versus External State Stores

Closure-based private state is useful for isolated
utilities.

An external state store may be more appropriate when:

- Multiple components require shared state.
- Consumers need subscriptions.
- State changes must trigger rendering.
- State requires persistence or rehydration.
- Debugging and state inspection are important.

The Bookmarks feature will provide opportunities
to evaluate these requirements.

---

## 13. Trade-offs and Limitations

### Advantages

- Natural access to surrounding variables.
- Encapsulation of private state.
- Reduced need for global variables.
- Configurable reusable behavior.
- Independent stateful instances.
- Convenient asynchronous callback design.
- Support for functional programming patterns.

### Disadvantages

- Hidden mutable state can complicate debugging.
- Incorrectly retained callbacks can preserve obsolete values.
- Long-lived closures can retain unnecessary objects.
- Function factories can create additional function instances.
- Closure state is not automatically serializable.
- Captured state can be less visible than explicit parameters.

### Architectural Consideration

Closures should support clear ownership and predictable
behavior.

Avoid introducing hidden state when explicit data flow
would make an implementation easier to understand.

---

## 14. Performance Considerations

### 14.1 Memory Retention

Captured values can remain reachable for as long as
a reachable closure requires them.

```javascript
function createProcessor() {
  const largeData = new Array(1000000).fill("data");

  return function getFirstItem() {
    return largeData[0];
  };
}

let processor = createProcessor();
```

The returned function requires access to largeData.

Consequently, the array may remain in memory while
processor remains reachable.

```javascript
processor = null;
```

If no other reachable references retain the function
or array, they may become eligible for garbage collection.

Garbage collection timing is controlled by the engine.

### 14.2 Event Listener Retention

```javascript
function registerListener(element, data) {
  function handleClick() {
    console.log(data);
  }

  element.addEventListener("click", handleClick);

  return function cleanup() {
    element.removeEventListener("click", handleClick);
  };
}
```

A registered event listener can retain access to
captured data.

Removing listeners when they are no longer needed
helps prevent unnecessary retention and duplicate
behavior.

### 14.3 Function Creation in React

React function components commonly create new
functions during rendering.

```typescript
function SearchButton({ query }: { query: string }) {
  function handleClick() {
    console.log(query);
  }

  return (
    <button onClick={handleClick}>
      Search
    </button>
  );
}
```

Creating functions during rendering is normal.

It is not automatically a performance problem.

useCallback may be useful when stable function
identity has a demonstrated purpose.

```typescript
const handleClick = useCallback(() => {
  console.log(query);
}, [query]);
```

useCallback does not eliminate closures.

It allows React to reuse a function reference while
its dependencies remain unchanged.

### Performance Guideline

Do not introduce memoization merely because a
function is created during rendering.

Measure or identify a concrete performance or
referential-stability requirement first.

---

## 15. Edge Cases and Failure Scenarios

### 15.1 Shared Mutable Bindings

```javascript
function createOperations() {
  let value = 0;

  return {
    increment: () => ++value,
    reset: () => {
      value = 0;
    },
    read: () => value,
  };
}

const operations = createOperations();

operations.increment();
operations.increment();

console.log(operations.read()); // 2

operations.reset();

console.log(operations.read()); // 0
```

All returned operations share the same binding.

A mutation performed by one operation affects what
the other operations observe.

### 15.2 Captured Object References

```javascript
const user = {
  name: "Alice",
};

function getName() {
  return user.name;
}

user.name = "Bob";

console.log(getName()); // Bob
```

The closure can observe mutations to the captured
object.

A closure does not automatically create an immutable
snapshot of an object.

### 15.3 Captured Derived Values

```javascript
function createCounter() {
  let count = 0;

  const message = `Count is ${count}`;

  return {
    increment: () => ++count,
    log: () => console.log(message),
  };
}

const counter = createCounter();

counter.increment();
counter.increment();

counter.log(); // Count is 0
```

The log function captures message.

message was calculated before count changed.

Correct implementation:

```javascript
function createCounter() {
  let count = 0;

  return {
    increment: () => ++count,
    log: () => console.log(`Count is ${count}`),
  };
}
```

The message is now calculated when log executes.

### 15.4 Stale Closures in React

```typescript
function Counter() {
  const [count, setCount] = useState(0);

  function handleDelayedIncrement() {
    setTimeout(() => {
      setCount(count + 1);
    }, 1000);
  }

  return (
    <button onClick={handleDelayedIncrement}>
      {count}
    </button>
  );
}
```

If the handler is invoked multiple times before the
first state update, the scheduled callbacks may
capture the same count snapshot.

Correct implementation when the next state depends
on the previous state:

```typescript
function handleDelayedIncrement() {
  setTimeout(() => {
    setCount((previousCount) => previousCount + 1);
  }, 1000);
}
```

The functional updater receives the pending previous
state from React.

It avoids relying on an older captured count value
for this state transition.

This does not mean every captured value is incorrect.

Sometimes preserving the value associated with the
original interaction is precisely the desired behavior.

### 15.5 Missing Query Key Dependencies

Incorrect:

```typescript
useQuery({
  queryKey: ["developer"],

  queryFn: () => getDeveloper(username),
});
```

The query function captures username, but the query
key does not distinguish different usernames.

Correct:

```typescript
useQuery({
  queryKey: ["developer", username],

  queryFn: () => getDeveloper(username),
});
```

The closure supplies the value to the function.

The query key supplies the resource identity to
TanStack Query.

A correct closure does not compensate for an
incorrect query key.

---

## 16. Debugging and Troubleshooting

### 16.1 Common Symptoms

| Symptom | Possible Cause |
|---|---|
| Callback uses an outdated value | Stale closure |
| Multiple counters unexpectedly share state | Shared lexical environment |
| Loop callbacks produce identical values | Shared var binding |
| Debounced callback executes multiple times | Timer state is not preserved correctly |
| Event listeners execute after cleanup | Incorrect listener removal |
| Component state updates are lost | Captured state used instead of functional updater |
| Cached query data belongs to another resource | Missing query key dependency |
| Memory usage remains elevated | Reachable callbacks retaining data |

### 16.2 Debugging Workflow

1. Identify the function exhibiting unexpected behavior.
2. Locate where that function is defined.
3. Identify variables accessed from surrounding scopes.
4. Determine when the function was created.
5. Determine when the function was invoked.
6. Inspect whether captured bindings are shared.
7. Inspect whether values have changed.
8. For React, identify the render that created the callback.
9. Review effect or memoization dependencies.
10. Verify cleanup and cancellation behavior.
11. Add a regression test where appropriate.

### 16.3 Debugging with IDE Breakpoints

Consider:

```javascript
function createCounter() {
  let count = 0;

  return function increment() {
    count++;

    return count;
  };
}

const counter = createCounter();

counter();
counter();
counter();
```

Place a breakpoint on:

```javascript
count++;
```

Invoke counter repeatedly.

Inspect the debugger's variables or scope panel.

Observe:

- The local function scope.
- The closure scope, if exposed by the debugger.
- The current value of count.
- The change in count after stepping over the statement.

Repeat the experiment with two independent counter
instances.

The debugger should demonstrate that the instances
retain independent state.

Debugger presentation may vary between JavaScript
engines and development tools.

### 16.4 Debugging React Render Snapshots

```typescript
function handleClick() {
  console.log("Captured count:", count);

  setTimeout(() => {
    console.log("Delayed count:", count);
  }, 2000);
}
```

Compare the captured value with the current rendered
state after another interaction.

Determine whether the callback should use:

- The original interaction snapshot.
- A functional state updater.
- A current ref value.
- A newly synchronized effect.

Select the solution according to the intended behavior.

---

## 17. Automated Testing

The following Vitest examples verify closure behavior
through observable outputs rather than attempting
to inspect private lexical environments.

### 17.1 Counter Utility

```typescript
export function createCounter(initialValue = 0) {
  let count = initialValue;

  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count,
  };
}
```

### Test 1 — Retains State Between Calls

```typescript
import { describe, expect, it } from "vitest";

import { createCounter } from "./create-counter";

describe("createCounter", () => {
  it("retains state between invocations", () => {
    // Arrange
    const counter = createCounter();

    // Act
    counter.increment();
    counter.increment();

    // Assert
    expect(counter.getCount()).toBe(2);
  });
});
```

This test verifies that the returned functions
retain access to the same count binding.

### Test 2 — Maintains Independent Instances

```typescript
it("maintains independent counter instances", () => {
  // Arrange
  const first = createCounter();
  const second = createCounter();

  // Act
  first.increment();
  first.increment();

  second.increment();

  // Assert
  expect(first.getCount()).toBe(2);
  expect(second.getCount()).toBe(1);
});
```

This verifies that separate factory invocations
do not accidentally share state.

### Test 3 — Shares State Within One Instance

```typescript
it("shares state between operations of one instance", () => {
  // Arrange
  const counter = createCounter(10);

  // Act
  counter.increment();
  counter.decrement();
  counter.decrement();

  // Assert
  expect(counter.getCount()).toBe(9);
});
```

### 17.2 Debounce Utility Testing

Using the debounce implementation from Section 9.4:

```typescript
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { debounce } from "./debounce";

describe("debounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("executes only the most recent scheduled callback", () => {
    // Arrange
    const callback = vi.fn();
    const search = debounce(callback, 400);

    // Act
    search.execute("r");
    search.execute("re");
    search.execute("react");

    vi.advanceTimersByTime(399);

    // Assert
    expect(callback).not.toHaveBeenCalled();

    // Act
    vi.advanceTimersByTime(1);

    // Assert
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith("react");
  });

  it("cancels a pending callback", () => {
    // Arrange
    const callback = vi.fn();
    const search = debounce(callback, 400);

    // Act
    search.execute("react");
    search.cancel();

    vi.advanceTimersByTime(400);

    // Assert
    expect(callback).not.toHaveBeenCalled();
  });

  it("maintains independent timers for separate instances", () => {
    // Arrange
    const firstCallback = vi.fn();
    const secondCallback = vi.fn();

    const first = debounce(firstCallback, 400);
    const second = debounce(secondCallback, 400);

    // Act
    first.execute("react");
    second.execute("typescript");

    first.cancel();

    vi.advanceTimersByTime(400);

    // Assert
    expect(firstCallback).not.toHaveBeenCalled();

    expect(secondCallback).toHaveBeenCalledTimes(1);
    expect(secondCallback).toHaveBeenCalledWith("typescript");
  });
});
```

### Testing Principles Applied

- Arrange-Act-Assert.
- Observable behavioral verification.
- Test isolation.
- Mock functions.
- Fake timers.
- Boundary-value analysis.
- Independent instance verification.
- Cancellation verification.

The examples are intended as standalone educational
tests.

They are not confirmed existing SignalBoard tests
and have not been executed against the repository.

---

## 18. Professional Use Cases

### 18.1 Search Interfaces

Closures preserve access to timer identifiers,
search callbacks, and configuration when implementing
debounced search behavior.

Applicable systems include:

- Employee directories.
- Product catalogues.
- Customer management applications.
- Enterprise search platforms.

### 18.2 API Client Factories

```typescript
function createApiClient(baseUrl: string) {
  return async function request(path: string) {
    const response = await fetch(`${baseUrl}${path}`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
  };
}

const request = createApiClient("/api");

const developers = await request("/developers/octocat");
```

The returned request function retains access to
baseUrl.

This is useful when establishing reusable API
configuration.

A production implementation should additionally
consider URL construction, authentication, runtime
validation, error classification, and cancellation.

### 18.3 Event Subscription Management

Closures allow subscription and cleanup functions
to share access to the original listener or
subscription identifier.

### 18.4 Configurable Business Rules

Function factories can establish reusable validation,
formatting, filtering, and calculation rules.

### 18.5 React Component Architecture

Closures support:

- Event handlers.
- Effect callbacks.
- Effect cleanup.
- Custom hooks.
- Functional state updates.
- Memoized callbacks.
- Asynchronous interactions.

### 18.6 Data Fetching Libraries

Closures allow query functions to access parameters
from surrounding hooks and components.

The cache identity must still be modeled explicitly
through appropriate query keys.

### Transferable Engineering Principle

When encountering a callback in an unfamiliar
codebase, investigate:

- Where it was created.
- What surrounding variables it accesses.
- Whether those variables are mutable.
- Whether the callback can outlive its original execution.
- Whether its captured values remain appropriate.
- Who owns its lifecycle and cleanup.

These questions apply beyond SignalBoard and React.

---

## 19. Interview Preparation

### Question 1 — What is a closure?

<details>
<summary>View answer</summary>

A closure is the combination of a function and access
to the lexical environment in which it was created.

It allows the function to access surrounding variable
bindings even after the surrounding function has
finished executing.

</details>

### Question 2 — What is lexical scope?

<details>
<summary>View answer</summary>

Lexical scope determines variable accessibility
according to where functions and declarations appear
in the source code, rather than where functions
are invoked.

</details>

### Question 3 — Do closures capture values or variables?

<details>
<summary>View answer</summary>

Closures retain access to variable bindings.

If a captured binding is mutable and its value changes,
the closure can observe the changed value.

However, a closure can also capture a binding containing
a previously calculated value, which does not
automatically change when its original inputs change.

</details>

### Question 4 — Why do separate counter instances maintain independent state?

<details>
<summary>View answer</summary>

Each invocation of the counter factory establishes a
separate lexical environment.

The returned functions retain access to the environment
associated with their particular invocation.

Therefore, separate factory calls do not automatically
share their local count bindings.

</details>

### Question 5 — What is a stale closure in React?

<details>
<summary>View answer</summary>

A stale closure occurs when a function continues to use
values captured from an earlier render when its intended
behavior requires newer values.

Possible solutions include correct effect dependencies,
functional state updates, appropriate refs, or
restructuring the component.

Not every callback using an earlier render snapshot
is incorrect.

</details>

### Question 6 — Why does var behave differently from let in asynchronous loops?

<details>
<summary>View answer</summary>

A var declaration in a loop typically creates one
shared function-scoped or global-scoped binding.

Asynchronous callbacks can therefore observe the final
value of that shared binding.

A for loop declared with let establishes a separate
iteration binding, allowing callbacks to retain access
to their corresponding iteration values.

</details>

### Question 7 — How do closures support debouncing?

<details>
<summary>View answer</summary>

A debounce utility retains access to a timer identifier
through a closure.

Each invocation can cancel the previously scheduled
timer and establish a replacement.

The scheduled callback also retains access to the
arguments associated with that invocation.

</details>

### Question 8 — Can closures cause memory leaks?

<details>
<summary>View answer</summary>

Closures can contribute to memory leaks when reachable
callbacks unnecessarily retain references to objects
that are no longer needed.

Common examples involve event listeners, timers,
subscriptions, and long-lived caches.

Closures do not inherently cause memory leaks.

Correct lifecycle management and removal of unnecessary
references help prevent unintended memory retention.

</details>

### Question 9 — Does useCallback prevent stale closures?

<details>
<summary>View answer</summary>

Not automatically.

useCallback can reuse a function reference while its
dependencies remain unchanged.

If required dependencies are omitted, the reused function
may continue to access values from an earlier render.

Correct dependency management remains necessary.

</details>

### Question 10 — How do closures relate to TanStack Query?

<details>
<summary>View answer</summary>

A query function can retain access to parameters from
its surrounding hook or component through a closure.

However, the closure does not establish cache identity.

Parameters that affect the fetched resource should
also be represented in the query key.

</details>

---

## 20. Independent Practice Exercise

### Exercise 1 — Configurable Request Tracker

Implement a function named createRequestTracker.

It should expose the following operations:

```typescript
interface RequestTracker {
  start: () => void;
  complete: () => void;
  fail: () => void;
  getStats: () => {
    total: number;
    completed: number;
    failed: number;
    pending: number;
  };
}
```

### Requirements

- Internal counters must remain private.
- start must increment total and pending.
- complete must increment completed and decrement pending.
- fail must increment failed and decrement pending.
- Completing or failing without a pending request
  must throw an appropriate error.
- Separate tracker instances must maintain independent state.
- getStats must return a snapshot rather than expose
  mutable internal state.

### Acceptance Criteria

- Initial statistics are zero.
- Starting three requests produces three pending requests.
- Completing one request produces one completed request.
- Failing one request produces one failed request.
- One request remains pending.
- Independent tracker instances do not share counters.
- Invalid state transitions are rejected.
- Mutating a returned statistics object does not alter
  the tracker's internal state.

### Exercise 2 — Closure Output Prediction

Predict the output before executing the following:

```javascript
function createOperations() {
  let value = 10;

  return {
    add: (amount) => {
      value += amount;
    },

    read: () => value,
  };
}

const first = createOperations();
const second = createOperations();

first.add(5);
second.add(20);
first.add(10);

console.log(first.read());
console.log(second.read());
```

<details>
<summary>View answer</summary>

```text
25
30
```

The two factory invocations establish independent
lexical environments.

</details>

### Exercise 3 — Diagnose a Stale Closure

```typescript
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      console.log(count);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
```

Investigate:

- Which render creates the interval callback?
- Why does the callback continue to log the initial count?
- How could the effect synchronize with updated count values?
- What alternative could preserve one interval while
  allowing access to the latest count?
- What are the lifecycle trade-offs of each solution?

These exercises are provided for future independent
revision and are not prerequisites for progressing
through the handbook.

---

## 21. Key Takeaways

1. Lexical scope determines variable accessibility
   according to source-code structure.

2. Closures combine functions with access to their
   surrounding lexical environments.

3. Closures retain access to bindings rather than
   automatically copying their values.

4. Captured variables can remain accessible after
   their original function has returned.

5. Separate function invocations can establish
   independent lexical environments.

6. Multiple functions created within the same
   invocation can share captured state.

7. Closures are fundamental to callbacks, asynchronous
   programming, function factories, and React hooks.

8. React renders establish separate state snapshots.

9. Stale closures arise when an earlier captured value
   no longer satisfies the intended behavior.

10. Functional state updates help when new state
    depends on previous state.

11. Correct cleanup prevents unnecessary callbacks
    and resource retention.

12. Closures do not replace query keys, cancellation
    mechanisms, or explicit state ownership.

13. Function creation is not automatically a
    performance problem.

14. Closures should support clear ownership,
    maintainability, and predictable behavior.

---

## 22. Related Engineering Patterns

### JavaScript

- [Promises](promises.md)
- [Async/Await](async-await.md)
- [Event Loop](event-loop.md)
- [Asynchronous Concurrency](asynchronous-concurrency.md)
- [Debouncing](debouncing.md)
- [Immutability](immutability.md)
- [Pure Functions](pure-functions.md)`

### React

- [Controlled Components](../react/controlled-components.md)
- [Stale Closures](../react/stale-closures.md)
- [Effect Cleanup](../react/effect-cleanup.md)
- [Custom Hooks](../react/custom-hooks.md)
- [Memoization](../react/memoization.md)
- [Derived State](../react/derived-state.md)
- [Component Composition](../react/component-composition.md)

### TanStack Query

- `../tanstack-query/query-keys.md`
- `../tanstack-query/request-cancellation.md`
- `../tanstack-query/prefetching.md`

### Software Architecture

- `../architecture/abstraction.md`
- `../architecture/separation-of-concerns.md`
- `../state-management/state-ownership.md`

### Automated Testing

- `../testing/arrange-act-assert.md`
- `../testing/test-isolation.md`
- `../testing/asynchronous-testing.md`

Planned article paths will become clickable links
as the corresponding articles are completed.

---

## 23. Official Documentation

### JavaScript

- [MDN — Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)
- [MDN — Scope](https://developer.mozilla.org/en-US/docs/Glossary/Scope)
- [MDN — let](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let)
- [MDN — var](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var)
- [MDN — Arrow Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions)
- [ECMAScript Language Specification](https://tc39.es/ecma262/)

### React

- [State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
- [useCallback](https://react.dev/reference/react/useCallback)
- [useRef](https://react.dev/reference/react/useRef)

### TanStack Query

- [Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)

### Vitest

- [Mocking Timers](https://vitest.dev/guide/mocking/timers)
- [Vitest API](https://vitest.dev/api/)

---

## Article Review Checklist

- [x] Definition documented.
- [x] Underlying concepts explained.
- [x] Quick implementation provided.
- [x] Detailed implementation patterns provided.
- [x] Execution flow diagrams included.
- [x] Common mistakes documented.
- [x] Architectural alternatives discussed.
- [x] Performance considerations documented.
- [x] Edge cases identified.
- [x] Debugging strategies documented.
- [x] Automated testing examples provided.
- [x] Professional applications identified.
- [x] Interview questions and answers included.
- [x] Independent practice exercises included.
- [x] Related engineering patterns identified.
- [x] Official documentation references provided.
- [ ] Exact SignalBoard source references verified.
- [ ] Exact SignalBoard test references verified.
- [ ] Illustrative code examples executed and verified.
- [ ] Official documentation links verified.
- [ ] Final technical review completed.

---

[Return to Handbook Home](../README.md)

[View Engineering Pattern Index](../engineering-pattern-index.md)

[View Engineering Knowledge Inventory](../knowledge-inventory.md)

[View Handbook Roadmap](../roadmap.md)
