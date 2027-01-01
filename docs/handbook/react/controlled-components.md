
# React Controlled Components

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Description |
|---|---|
| Category | React |
| Topic | Controlled Components |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | JavaScript Fundamentals, TypeScript Fundamentals, React Props, React State |
| Applicable Technologies | React, TypeScript, Next.js, TanStack Query, Zod, Tailwind CSS |

---

# Part A — Fundamental Concepts

## 1. What Is a Controlled Component?

A controlled component is a component whose
relevant state is controlled by another
source of state rather than being managed
independently by the component itself.

In React, controlled components commonly
receive their current value through props
and communicate requested changes through
callback functions.

Consider a controlled input:

```tsx
import { useState } from "react";

function SearchForm() {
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

React state determines the displayed value.

When the user enters text, the input's
onChange handler requests a state update.

React renders the component again using
the updated state.

The input receives the updated value
through its value prop.

### Engineering Principle

> A controlled component receives its current
> value from an external source of truth and
> communicates requested changes through callbacks.

---

## 2. What Is an Uncontrolled Component?

An uncontrolled component manages its
relevant state internally.

For a native HTML input, the browser
can manage the current input value.

```tsx
function SearchForm() {
  return (
    <input defaultValue="octocat" />
  );
}
```

The defaultValue prop establishes the
initial input value.

After initialization, the browser manages
subsequent changes to the input.

React does not continuously determine
the input's current value through
a value prop.

### Accessing an Uncontrolled Input

```tsx
import { useRef } from "react";

function SearchForm() {
  const inputRef =
    useRef<HTMLInputElement>(null);

  function handleSearch() {
    const username = inputRef.current?.value;

    console.log(username);
  }

  return (
    <>
      <input
        ref={inputRef}
        defaultValue="octocat"
      />

      <button onClick={handleSearch}>
        Search
      </button>
    </>
  );
}
```

The ref provides access to the actual
DOM element.

Reading the value does not require
maintaining a corresponding React
state variable.

---

## 3. Controlled vs Uncontrolled Components

| Responsibility | Controlled | Uncontrolled |
|---|---|---|
| Current value ownership | External state | Internal state or DOM |
| Initial value | State initialization | defaultValue or defaultChecked |
| Current value access | State or props | Ref, FormData or internal API |
| Updating the value | State update | Internal behavior |
| React rendering on input changes | Commonly triggered | Not inherently required |
| Live validation | Straightforward | Requires additional handling |
| External reset | Update controlling state | Native reset, ref or component API |
| Coordinating multiple components | Straightforward | May require additional coordination |

Neither approach is universally better.

The appropriate approach depends on
state ownership and application requirements.

---

## 4. Controlled Components Are Not Limited to Forms

Controlled and uncontrolled behavior
can apply to any component that has
changeable state.

Examples include:

- Text inputs
- Checkboxes
- Select elements
- Pagination controls
- Tabs
- Accordions
- Dialogs
- Dropdown menus
- Date pickers
- Sorting controls
- Filters
- Data tables

Consider a controlled dialog:

```tsx
<Dialog
  open={isOpen}
  onOpenChange={setIsOpen}
/>
```

The parent determines whether the
dialog is open.

The dialog communicates requested
changes through onOpenChange.

Consider controlled pagination:

```tsx
<Pagination
  page={page}
  onPageChange={setPage}
/>
```

The parent owns the current page.

The pagination component requests
changes to that page.

### Engineering Principle

Controlled components are fundamentally
about state ownership, not merely
HTML form elements.

---

## 5. Components Can Be Partially Controlled

A component does not need to have
all of its state controlled externally.

Consider a search component that receives
its search value through props but
internally manages whether a suggestion
menu is visible.

```tsx
interface SearchInputProps {
  value: string;
  onValueChange: (value: string) => void;
}

function SearchInput({
  value,
  onValueChange,
}: SearchInputProps) {
  const [showSuggestions, setShowSuggestions] =
    useState(false);

  return (
    <div>
      <input
        value={value}
        onChange={event =>
          onValueChange(event.target.value)
        }
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setShowSuggestions(false)}
      />

      {showSuggestions && (
        <p>Search suggestions</p>
      )}
    </div>
  );
}
```

The search value is controlled externally.

The suggestion visibility is managed
internally.

Controlled and uncontrolled behavior
can therefore coexist within a component.

The important question is:

Who owns each individual piece of state?

---

# Part B — State Ownership and Data Flow

## 6. Single Source of Truth

A single source of truth means that
each piece of state has one authoritative
owner.

Consider:

```tsx
const [username, setUsername] = useState("");
```

If username represents the current
search input, it should be the
authoritative value for that input.

```tsx
<input
  value={username}
  onChange={event =>
    setUsername(event.target.value)
  }
/>
```

The input does not maintain a second
independent React state variable
representing the same username.

### Important Distinction

A single source of truth does not mean
that the entire application must have
one state object or one global store.

Different pieces of state can have
different owners.

The objective is to avoid multiple
independent owners of the same
logical state.

---

## 7. Unidirectional Data Flow

React generally follows unidirectional
data flow.

State is passed downward through props.

Child components communicate user actions
through callback functions.

```text
Parent State
     |
     v
Child Props
     |
     v
Child Rendering
     |
     v
User Interaction
     |
     v
Callback Invocation
     |
     v
Parent State Update
     |
     v
New Render
```

Consider:

```tsx
interface SearchInputProps {
  value: string;
  onValueChange: (value: string) => void;
}

function SearchInput({
  value,
  onValueChange,
}: SearchInputProps) {
  return (
    <input
      value={value}
      onChange={event =>
        onValueChange(event.target.value)
      }
    />
  );
}
```

Parent:

```tsx
function DevelopersPage() {
  const [username, setUsername] = useState("");

  return (
    <SearchInput
      value={username}
      onValueChange={setUsername}
    />
  );
}
```

The parent owns username.

The child receives username through props.

The child does not directly modify
the parent's state.

Instead, it invokes a callback supplied
by the parent.

---

## 8. State Ownership

State should generally be located
where it is needed and owned by the
component responsible for coordinating
its behavior.

Consider:

```text
DevelopersPage
    |
    +-- SearchInput
    |
    +-- DeveloperProfile
    |
    +-- RepositoryList
```

If multiple components depend on
the selected developer, the selected
username may belong in DevelopersPage.

If a piece of state is only relevant
to SearchInput, it may remain local
to SearchInput.

### State Ownership Questions

Before introducing state, ask:

1. Which components need this value?
2. Which component should update it?
3. Does another component need to
   coordinate with it?
4. Does it need to survive unmounting?
5. Should it be represented in the URL?
6. Can it be calculated from existing state?

State ownership should reflect the
actual requirements of the application.

---

## 9. Lifting State Up

Lifting state up means moving shared
state to an appropriate common ancestor
so multiple components can coordinate
using the same authoritative value.

Consider two components that need
the same search value.

```tsx
function SearchPage() {
  const [query, setQuery] = useState("");

  return (
    <>
      <SearchInput
        value={query}
        onValueChange={setQuery}
      />

      <SearchPreview query={query} />
    </>
  );
}
```

The SearchInput requests changes.

The SearchPreview displays the
current search value.

Both components depend on the
same parent-owned state.

### Engineering Benefits

- Predictable data flow
- Coordinated component behavior
- Reduced duplicated state
- Easier debugging
- Explicit dependencies

### Engineering Consideration

Avoid lifting state unnecessarily.

State that is only relevant to
one component can often remain local.

---

## 10. Props Are Read-Only Inputs

Props represent the inputs received
by a React component.

A component should not mutate its props.

Incorrect:

```tsx
interface SearchProps {
  settings: {
    username: string;
  };
}

function SearchInput({ settings }: SearchProps) {
  settings.username = "octocat";

  return <p>{settings.username}</p>;
}
```

This mutates an object received
from another component.

Instead, communicate requested changes
through a callback.

```tsx
interface SearchProps {
  username: string;
  onUsernameChange: (value: string) => void;
}

function SearchInput({
  username,
  onUsernameChange,
}: SearchProps) {
  return (
    <input
      value={username}
      onChange={event =>
        onUsernameChange(event.target.value)
      }
    />
  );
}
```

This reinforces our previous lessons
on immutability, object references
and pure functions.

---

# Part C — Controlled Form Elements

## 11. Controlled Text Inputs

```tsx
function UsernameInput() {
  const [username, setUsername] = useState("");

  return (
    <input
      type="text"
      value={username}
      onChange={event =>
        setUsername(event.target.value)
      }
    />
  );
}
```

The value prop determines the
input's current displayed value.

The onChange handler receives the
input event and requests a state update.

For a controlled text input, update
the controlling value synchronously
in response to the change event.

Debouncing an expensive operation
associated with the input is different
from delaying the input's state update.

---

## 12. Controlled Textarea

```tsx
function DescriptionInput() {
  const [description, setDescription] =
    useState("");

  return (
    <textarea
      value={description}
      onChange={event =>
        setDescription(event.target.value)
      }
    />
  );
}
```

A controlled textarea follows the
same fundamental ownership model
as a controlled text input.

---

## 13. Controlled Checkboxes

Checkboxes use the checked property
rather than the value property to
control their selected state.

```tsx
function BookmarkFilter() {
  const [bookmarkedOnly, setBookmarkedOnly] =
    useState(false);

  return (
    <label>
      <input
        type="checkbox"
        checked={bookmarkedOnly}
        onChange={event =>
          setBookmarkedOnly(event.target.checked)
        }
      />

      Bookmarked only
    </label>
  );
}
```

event.target.checked returns a boolean.

event.target.value does not represent
the checkbox's checked state.

---

## 14. Controlled Radio Buttons

```tsx
type SortOrder = "ascending" | "descending";

function SortOrderInput() {
  const [sortOrder, setSortOrder] =
    useState<SortOrder>("descending");

  return (
    <>
      <label>
        <input
          type="radio"
          name="sort-order"
          checked={sortOrder === "ascending"}
          onChange={() =>
            setSortOrder("ascending")
          }
        />

        Ascending
      </label>

      <label>
        <input
          type="radio"
          name="sort-order"
          checked={sortOrder === "descending"}
          onChange={() =>
            setSortOrder("descending")
          }
        />

        Descending
      </label>
    </>
  );
}
```

The selected radio button is derived
from the controlling state.

Only one SortOrder value is stored.

There is no need to maintain separate
boolean state for each radio button.

This reinforces the TypeScript principle
of modeling valid application states.

---

## 15. Controlled Select Elements

```tsx
type RepositorySort =
  | "stars"
  | "updated"
  | "name";

function RepositorySortInput() {
  const [sort, setSort] =
    useState<RepositorySort>("stars");

  function handleChange(
    event: React.ChangeEvent<HTMLSelectElement>
  ) {
    const value = event.target.value;

    if (
      value === "stars" ||
      value === "updated" ||
      value === "name"
    ) {
      setSort(value);
    }
  }

  return (
    <select
      value={sort}
      onChange={handleChange}
    >
      <option value="stars">Stars</option>
      <option value="updated">Updated</option>
      <option value="name">Name</option>
    </select>
  );
}
```

The browser provides the selected
value as a string.

Type narrowing establishes whether
the string belongs to RepositorySort.

### Engineering Concepts Reinforced

- Literal union types
- Type narrowing
- Runtime validation
- Controlled component state

Avoid assuming that a TypeScript
union independently validates
a browser-provided string.

---

## 16. Controlled Number Inputs

Consider:

```tsx
const [page, setPage] = useState(1);

<input
  type="number"
  value={page}
  onChange={event =>
    setPage(Number(event.target.value))
  }
/>
```

Although the input has type="number",
event.target.value is still a string.

The Number function performs a
runtime conversion.

However:

```typescript
Number("");       // 0
Number("abc");    // NaN
Number("12.5");   // 12.5
```

Immediate conversion can introduce
unexpected values and make temporary
editing states difficult to represent.

### Alternative Implementation

```tsx
const [inputValue, setInputValue] =
  useState("1");

const [page, setPage] = useState(1);

function submitPage() {
  if (inputValue.trim() === "") {
    return;
  }

  const nextPage = Number(inputValue);

  if (
    !Number.isInteger(nextPage) ||
    nextPage < 1
  ) {
    return;
  }

  setPage(nextPage);
}
```

The input state represents the raw
user-entered value.

The page state represents the
validated application value.

These values serve different purposes.

They are not necessarily redundant state.

---

## 17. Controlled File Inputs

File inputs are a special case.

Browsers restrict programmatic assignment
of non-empty file input values.

A file input is generally handled
as an uncontrolled DOM input.

```tsx
function FileUpload() {
  const [file, setFile] =
    useState<File | null>(null);

  return (
    <>
      <input
        type="file"
        onChange={event =>
          setFile(event.target.files?.[0] ?? null)
        }
      />

      {file && <p>{file.name}</p>}
    </>
  );
}
```

React state stores the selected File.

However, React does not control
the file input's selected file
through a value prop.

This illustrates that storing information
about a DOM element does not necessarily
make the DOM element controlled.

---

## 18. Form Element Reference

| Element | Controlled Prop | Change Value | Uncontrolled Initial Prop |
|---|---|---|---|
| Text input | value | event.target.value | defaultValue |
| Number input | value | event.target.value | defaultValue |
| Textarea | value | event.target.value | defaultValue |
| Checkbox | checked | event.target.checked | defaultChecked |
| Radio | checked | event.target.checked | defaultChecked |
| Select | value | event.target.value | defaultValue |
| Multiple select | value array | selectedOptions | defaultValue array |
| File input | Generally uncontrolled | event.target.files | Not a normal controlled value |

---

# Part D — React Rendering and State Updates

## 19. Controlled Components and the Render Cycle

Consider:

```tsx
function SearchInput() {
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

When the user enters a character:

1. The browser processes the interaction.
2. React invokes the onChange handler.
3. The handler requests a state update.
4. React schedules rendering work.
5. React evaluates the component with
   the updated state.
6. React commits the necessary DOM updates.
7. The input reflects the controlling value.

A state update does not necessarily
cause an entirely new DOM element
to be created.

React reconciles the rendered output
with the existing component tree.

---

## 20. State as a Render Snapshot

Consider:

```tsx
function handleChange(
  event: React.ChangeEvent<HTMLInputElement>
) {
  setUsername(event.target.value);

  console.log(username);
}
```

The console.log statement may display
the username from the current render,
rather than the newly requested value.

React state behaves as a snapshot
associated with a particular render.

Calling setUsername does not mutate
the username variable in the currently
executing function.

### Accessing the New Input Value

```tsx
function handleChange(
  event: React.ChangeEvent<HTMLInputElement>
) {
  const nextUsername = event.target.value;

  setUsername(nextUsername);

  console.log(nextUsername);
}
```

The local variable contains the value
provided by the current input event.

### Engineering Concepts Reinforced

- Closures
- Lexical environments
- React rendering
- State snapshots

We will examine these relationships
more deeply in the Stale Closures article.

---

## 21. Functional State Updates

When the next state depends on the
previous state, a functional updater
is often appropriate.

```tsx
const [page, setPage] = useState(1);

function nextPage() {
  setPage(previousPage => previousPage + 1);
}
```

The updater receives the pending
state supplied by React.

Compare:

```tsx
setPage(page + 1);
setPage(page + 1);
```

Both expressions may use the same
page snapshot.

Now compare:

```tsx
setPage(previous => previous + 1);
setPage(previous => previous + 1);
```

The functional updaters compose
successively.

### Important Distinction

A functional updater is not necessary
for every state update.

For a text input, the event already
provides the complete next value.

```tsx
setUsername(event.target.value);
```

This is appropriate because the
next username does not depend on
the previous username.

---

## 22. State Updates and Immutability

Consider a controlled filter object.

```tsx
interface Filters {
  query: string;
  bookmarkedOnly: boolean;
}

const [filters, setFilters] = useState<Filters>({
  query: "",
  bookmarkedOnly: false,
});
```

Incorrect:

```tsx
filters.query = "react";

setFilters(filters);
```

The existing object has been mutated.

React may skip the update when the
new state is Object.is-equal to the
previous state.

Correct:

```tsx
setFilters(previous => ({
  ...previous,
  query: "react",
}));
```

A new object is created.

The remaining properties are preserved.

### Engineering Concepts Reinforced

- Immutability
- Object references
- Referential equality
- Object spread
- Pure state updater functions

---

# Part E — Designing Reusable Controlled Components

## 23. Designing a Controlled Component API

A reusable controlled component should
communicate its state ownership clearly.

```tsx
interface SearchInputProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}
```

Implementation:

```tsx
function SearchInput({
  value,
  onValueChange,
  placeholder = "Search...",
  disabled = false,
}: SearchInputProps) {
  return (
    <input
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      onChange={event =>
        onValueChange(event.target.value)
      }
    />
  );
}
```

The component does not maintain
an independent copy of value.

The parent determines the current value.

The callback communicates a requested
value change.

---

## 24. Event Callbacks vs Value Callbacks

A reusable input could expose the
original browser event.

```tsx
interface SearchInputProps {
  value: string;

  onChange: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
}
```

Alternatively, it could expose only
the next value.

```tsx
interface SearchInputProps {
  value: string;

  onValueChange: (value: string) => void;
}
```

### Event Callback

Useful when consumers need access
to event-specific information.

### Value Callback

Useful when the component should
abstract away DOM implementation details.

The parent does not need to know
whether the value came from:

- A native input
- A dropdown
- A custom widget
- Another interaction mechanism

### Engineering Principle

Design callback contracts around
the abstraction provided by the component.

---

## 25. Generic Controlled Components

Generics can preserve relationships
between controlled values and callbacks.

```tsx
interface Option<T extends string> {
  label: string;
  value: T;
}

interface ControlledSelectProps<T extends string> {
  value: T;
  options: readonly Option<T>[];
  onValueChange: (value: T) => void;
}
```

Implementation:

```tsx
function ControlledSelect<T extends string>({
  value,
  options,
  onValueChange,
}: ControlledSelectProps<T>) {
  return (
    <select
      value={value}
      onChange={event => {
        const selectedOption = options.find(
          option =>
            option.value === event.target.value
        );

        if (selectedOption) {
          onValueChange(selectedOption.value);
        }
      }}
    >
      {options.map(option => (
        <option
          key={option.value}
          value={option.value}
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}
```

Usage:

```tsx
type Sort = "stars" | "updated";

const options: readonly Option<Sort>[] = [
  { label: "Stars", value: "stars" },
  { label: "Updated", value: "updated" },
];

function RepositoryFilters() {
  const [sort, setSort] = useState<Sort>("stars");

  return (
    <ControlledSelect
      value={sort}
      options={options}
      onValueChange={setSort}
    />
  );
}
```

The generic parameter preserves
the relationship between the available
options, selected value and callback.

The runtime lookup verifies that
the browser-provided string corresponds
to an available option.

### Engineering Concepts Reinforced

- Generics
- Generic constraints
- Array transformations
- Runtime validation
- Type inference
- Reusable abstractions

---

## 26. Supporting Controlled and Uncontrolled Modes

Some reusable components support
both ownership models.

Controlled usage:

```tsx
<SearchInput
  value={username}
  onValueChange={setUsername}
/>
```

Uncontrolled usage:

```tsx
<SearchInput
  defaultValue="octocat"
/>
```

A component supporting both modes
must establish which source owns
the current value.

### Type-Safe Component Props

```tsx
type ControlledProps = {
  value: string;
  onValueChange: (value: string) => void;
  defaultValue?: never;
};

type UncontrolledProps = {
  value?: never;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

type SearchInputProps =
  | ControlledProps
  | UncontrolledProps;
```

The union prevents common invalid
prop combinations.

For example, a consumer should not
provide both value and defaultValue
as competing sources of truth.

The exact behavior of optional never
properties depends on compiler options,
including exactOptionalPropertyTypes.

---

## 27. Implementing Both Modes

```tsx
function SearchInput(props: SearchInputProps) {
  const [internalValue, setInternalValue] =
    useState(props.defaultValue ?? "");

  const isControlled = props.value !== undefined;

  const currentValue = isControlled
    ? props.value
    : internalValue;

  function handleValueChange(nextValue: string) {
    if (!isControlled) {
      setInternalValue(nextValue);
    }

    props.onValueChange?.(nextValue);
  }

  return (
    <input
      value={currentValue}
      onChange={event =>
        handleValueChange(event.target.value)
      }
    />
  );
}
```

### Controlled Mode

The external value is authoritative.

The component invokes the callback
without updating its internal value.

### Uncontrolled Mode

The internal state is authoritative.

The component updates its internal
state and optionally notifies the parent.

### Important Distinction

In this implementation, the native
HTML input is always controlled by React.

However, the reusable SearchInput
component can be controlled or
uncontrolled from its consumer's
perspective.

These are different architectural levels.

### Important Contract

This implementation assumes that
the ownership mode remains stable
throughout the component's lifetime.

Production component libraries may
also provide development warnings
when consumers violate this contract.

---

## 28. Avoid Switching Between Ownership Modes

Incorrect:

```tsx
const [username, setUsername] =
  useState<string | undefined>(undefined);

return (
  <input
    value={username}
    onChange={event =>
      setUsername(event.target.value)
    }
  />
);
```

Initially, the input receives undefined.

After typing, it receives a string.

This can cause React to warn that
an uncontrolled input is becoming
controlled.

### Correct Implementation

```tsx
const [username, setUsername] = useState("");
```

Alternatively, normalize an optional value:

```tsx
<input
  value={username ?? ""}
  onChange={event =>
    setUsername(event.target.value)
  }
/>
```

The input consistently receives
a string value.

### Engineering Principle

A component's state ownership should
remain predictable throughout its
mounted lifetime.

---

## 29. Resetting Controlled Components

A controlled input can be reset by
updating its controlling state.

```tsx
function SearchForm() {
  const [username, setUsername] =
    useState("octocat");

  return (
    <>
      <input
        value={username}
        onChange={event =>
          setUsername(event.target.value)
        }
      />

      <button onClick={() => setUsername("")}>
        Clear
      </button>
    </>
  );
}
```

The parent does not need to manipulate
the DOM directly.

The new state determines the
displayed value.

### Uncontrolled Reset

Uncontrolled native form elements
can often be reset using the browser's
form reset behavior.

```tsx
<form>
  <input defaultValue="octocat" />

  <button type="reset">
    Reset
  </button>
</form>
```

The appropriate reset mechanism
depends on the ownership model.

---

## 30. Component Identity and Keys

React preserves state according to
component identity and position in
the rendered tree.

Changing a component's key can
cause React to discard its existing
state and mount a new instance.

```tsx
<SearchForm key={selectedDeveloperId} />
```

This may be appropriate when changing
the selected developer should reset
the entire form.

However, changing keys on every
render can cause unnecessary remounts.

Incorrect:

```tsx
<SearchForm key={Math.random()} />
```

Potential consequences include:

- Lost input focus
- Lost local state
- Repeated effect execution
- Unexpected component resets

### Important Distinction

A key can reset internal component state.

It does not automatically reset
state owned by an ancestor outside
the keyed component.

Prefer explicit state updates when
resetting controlled values.

---

# Part F — Practical Applications in SignalBoard

## 31. Controlled Developer Username Search

Consider a simplified implementation
of the Developers page.

```tsx
"use client";

import { useState } from "react";

export function DeveloperSearch() {
  const [inputValue, setInputValue] =
    useState("");

  const [username, setUsername] =
    useState("");

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const normalizedUsername = inputValue.trim();

    if (!normalizedUsername) {
      return;
    }

    setUsername(normalizedUsername);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="developer-username">
        GitHub username
      </label>

      <input
        id="developer-username"
        value={inputValue}
        onChange={event =>
          setInputValue(event.target.value)
        }
      />

      <button type="submit">
        Search
      </button>

      <p>Selected developer: {username}</p>
    </form>
  );
}
```

### State Responsibilities

inputValue represents the current
text entered by the user.

username represents the submitted
developer search.

These states have different meanings.

Typing into the input does not
automatically change the submitted
username.

This is useful when the application
should only execute a search after
an explicit submission.

---

## 32. Draft State vs Committed State

Consider:

```tsx
const [inputValue, setInputValue] =
  useState("octocat");

const [username, setUsername] =
  useState("octocat");
```

The values initially match.

The user then enters another username.

```text
inputValue = "new-developer"
username   = "octocat"
```

The draft has changed.

The committed search remains unchanged.

After submission:

```text
inputValue = "new-developer"
username   = "new-developer"
```

### Engineering Principle

Two state variables are not redundant
merely because they sometimes contain
the same value.

They are redundant when they represent
the same information and should always
be synchronized.

Draft state and committed state can
represent different stages of a workflow.

This distinction will be particularly
important in the Derived State article.

---

## 33. Controlled Search and TanStack Query

A controlled input can be combined
with TanStack Query.

```tsx
const [inputValue, setInputValue] =
  useState("");

const [username, setUsername] =
  useState("");

const developerQuery = useQuery({
  queryKey: ["developer", username],

  queryFn: () => fetchDeveloper(username),

  enabled: username.length > 0,
});
```

The input updates inputValue.

Submitting the form updates username.

The submitted username participates
in the query key.

### Responsibilities

React manages the draft and submitted
search state.

TanStack Query manages the remote
server-state lifecycle.

The query function retrieves the
developer data.

The enabled option prevents automatic
query execution while no username
has been submitted.

### Important Distinction

Changing inputValue does not change
the query key.

Changing username can cause TanStack
Query to observe a different query.

Whether a network request occurs
depends on cache state, freshness
and query configuration.

---

## 34. Controlled Pagination

Consider:

```tsx
interface PaginationProps {
  page: number;
  hasMore: boolean;
  onPageChange: (page: number) => void;
}
```

Implementation:

```tsx
function Pagination({
  page,
  hasMore,
  onPageChange,
}: PaginationProps) {
  return (
    <div>
      <button
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>

      <span>Page {page}</span>

      <button
        disabled={!hasMore}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
```

Parent:

```tsx
const [page, setPage] = useState(1);

<Pagination
  page={page}
  hasMore={repositories?.pagination.hasMore ?? false}
  onPageChange={setPage}
/>
```

The pagination component does not
own the current page.

The parent coordinates the page
with repository fetching.

The hasMore prop represents whether
another page is available.

### SignalBoard Application

This pattern is appropriate for
the Developers repository list,
which uses Previous and Next navigation.

It does not require replacing
the infinite scrolling implementation
used by the Technology page.

Different pagination strategies
can coexist within the same application.

---

## 35. Coordinating Search and Pagination

Changing the selected developer
may require resetting pagination.

```tsx
function handleSearch(
  event: React.FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  const nextUsername = inputValue.trim();

  if (!nextUsername) {
    return;
  }

  if (nextUsername === username) {
    return;
  }

  setUsername(nextUsername);
  setPage(1);
}
```

The event handler coordinates
related state transitions.

The page is reset when the selected
developer changes.

### Engineering Consideration

An effect is not necessarily required
to synchronize state when the
transition can be handled directly
at the point where the change occurs.

This concept will be explored further
in the Derived State article.

---

## 36. Controlled Repository Filters

Consider:

```tsx
interface RepositoryFilters {
  query: string;
  sort: "stars" | "updated" | "name";
  bookmarkedOnly: boolean;
}
```

State:

```tsx
const [filters, setFilters] =
  useState<RepositoryFilters>({
    query: "",
    sort: "stars",
    bookmarkedOnly: false,
  });
```

A generic update function can preserve
the relationship between each property
and its corresponding value type.

```tsx
function updateFilter<
  K extends keyof RepositoryFilters
>(
  key: K,
  value: RepositoryFilters[K]
) {
  setFilters(previous => ({
    ...previous,
    [key]: value,
  }));
}
```

Usage:

```tsx
updateFilter("query", "react");

updateFilter("sort", "updated");

updateFilter("bookmarkedOnly", true);
```

Invalid values are rejected
during TypeScript checking.

```tsx
// @ts-expect-error Invalid filter value
updateFilter("bookmarkedOnly", "yes");
```

### Engineering Concepts Reinforced

- Generics
- keyof
- Indexed access types
- Immutability
- Functional state updates
- Controlled component architecture

Runtime values arriving from untrusted
sources still require appropriate
validation.

---

## 37. Controlled Tabs

```tsx
type DeveloperTab =
  | "profile"
  | "repositories"
  | "insights";

interface DeveloperTabsProps {
  value: DeveloperTab;
  onValueChange: (tab: DeveloperTab) => void;
}
```

A simplified section selector:

```tsx
function DeveloperTabs({
  value,
  onValueChange,
}: DeveloperTabsProps) {
  const tabs = [
    "profile",
    "repositories",
    "insights",
  ] as const;

  return (
    <div aria-label="Developer sections">
      {tabs.map(tab => (
        <button
          key={tab}
          type="button"
          aria-pressed={value === tab}
          onClick={() => onValueChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
```

Parent:

```tsx
const [activeTab, setActiveTab] =
  useState<DeveloperTab>("profile");

<DeveloperTabs
  value={activeTab}
  onValueChange={setActiveTab}
/>
```

The selected section is controlled
by the parent.

The buttons communicate requested
section changes.

### Accessibility Consideration

This example uses pressed buttons
as a simplified section selector.

A complete accessible ARIA tabs
implementation requires additional
semantics, focus management and
keyboard navigation.

Use an appropriate accessible component
implementation when building production tabs.

---

## 38. URL-Controlled State

Some application state should be
represented in the URL.

Examples include:

- Current page
- Selected developer
- Sort order
- Search filters
- Active section

Example:

```text
/developers?username=octocat&page=2
```

The URL can become the authoritative
source of committed navigation state.

Benefits include:

- Shareable application state
- Bookmarkable views
- Browser history support
- State restoration after refresh

### Engineering Consideration

Avoid maintaining independent URL state
and React state for the same logical
value without a clear synchronization
strategy.

Local draft state can still coexist
with committed URL state.

URL parameters must be parsed and
validated before being treated as
trusted domain values.

---

## 39. Controlled Inputs and Zod Validation

```tsx
import { z } from "zod";

const UsernameSchema = z
  .string()
  .trim()
  .min(1, "Username is required")
  .max(39, "Username is too long");
```

Implementation:

```tsx
const [inputValue, setInputValue] =
  useState("");

const [username, setUsername] =
  useState("");

const [error, setError] =
  useState<string | null>(null);

function handleSubmit(
  event: React.FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  const result =
    UsernameSchema.safeParse(inputValue);

  if (!result.success) {
    setError(
      result.error.issues[0]?.message ??
        "Invalid username"
    );

    return;
  }

  setError(null);
  setUsername(result.data);
}
```

The controlled input can contain
temporary invalid values.

The submitted username must satisfy
the schema.

### Important Limitation

This illustrative schema checks
length and whitespace requirements.

It does not implement every GitHub
username rule or verify that the
username exists.

### Engineering Concepts Reinforced

- Runtime validation
- Type narrowing
- Discriminated unions
- Compile-time versus runtime
- Separation of concerns

---

## 40. Controlled Components and Next.js

A component that uses interactive
React state and event handlers needs
to participate in the client component
module graph.

```tsx
"use client";

import { useState } from "react";

export function DeveloperSearch() {
  const [username, setUsername] =
    useState("");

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

A Server Component can render
this Client Component.

```tsx
import { DeveloperSearch } from "./developer-search";

export default function DevelopersPage() {
  return (
    <main>
      <h1>Developers</h1>

      <DeveloperSearch />
    </main>
  );
}
```

The page does not need to become
a Client Component merely because
it renders an interactive child.

### Server and Client Composition Rule

A Client Component should not directly
import a component that must remain
server-rendered.

A Server Component can pass rendered
Server Component content into a
Client Component through children
or other renderable props.

### Callback Boundary Consideration

Ordinary callback functions cannot
generally be passed from a Server
Component into a Client Component
as serialized props.

Controlled state and ordinary event
callbacks should be owned within
an appropriate client boundary.

Server Functions are a distinct
framework-supported mechanism.

---

# Part G — Performance and Architectural Considerations

## 41. Controlled Components and Rendering Performance

A controlled input commonly requests
a state update for each change.

This can cause the owning component
to render again.

However, rendering a React component
does not necessarily mean that every
DOM element is replaced.

Performance problems may occur when
frequent input updates also trigger
expensive unrelated work.

Examples include:

- Filtering very large datasets
- Expensive calculations
- Rendering large component trees
- Excessive network requests

### Engineering Guideline

Keep frequently changing state
close to the components that need it.

Measure actual performance before
introducing optimization mechanisms.

---

## 42. Debouncing Controlled Inputs

A common mistake is to debounce
the state update that controls
the displayed input value.

Conceptually incorrect:

```tsx
<input
  value={inputValue}
  onChange={event =>
    debouncedSetInputValue(event.target.value)
  }
/>
```

The displayed value may become
unresponsive or inconsistent because
the controlling state update is delayed.

### Better Architecture

```text
User types
    |
    v
Update input state immediately
    |
    v
Debounce expensive search operation
    |
    v
Execute search
```

The input remains responsive.

The expensive operation executes
less frequently.

### Example Using Effect Cleanup

```tsx
const [inputValue, setInputValue] =
  useState("");

const [debouncedQuery, setDebouncedQuery] =
  useState("");

useEffect(() => {
  const timeoutId = setTimeout(() => {
    setDebouncedQuery(inputValue.trim());
  }, 400);

  return () => clearTimeout(timeoutId);
}, [inputValue]);
```

The input is controlled by inputValue.

The debouncedQuery represents the
value after a period of inactivity.

The cleanup function cancels the
previous timer when the effect
is replaced or the component unmounts.

### Engineering Concepts Reinforced

- Debouncing
- Closures
- Event loop
- Effect cleanup
- Asynchronous coordination

---

## 43. Debouncing vs useDeferredValue

React provides useDeferredValue
for deferring less urgent rendering work.

```tsx
const [query, setQuery] = useState("");

const deferredQuery = useDeferredValue(query);
```

The input remains controlled by query.

An expensive results component can
consume deferredQuery.

```tsx
<>
  <input
    value={query}
    onChange={event =>
      setQuery(event.target.value)
    }
  />

  <SearchResults query={deferredQuery} />
</>
```

### Important Distinction

Debouncing uses a timing strategy
to reduce how frequently an operation
is initiated.

useDeferredValue allows React to
prioritize urgent updates over
less urgent rendering work.

It does not guarantee a fixed delay.

It does not independently prevent
network requests.

An expensive child may also need
appropriate memoization or architectural
separation to benefit from deferred rendering.

---

## 44. Controlled Components vs Form Libraries

Form libraries can provide abstractions
for managing form state and validation.

Different libraries use different
ownership and subscription models.

Some emphasize controlled inputs.

Others minimize React state updates
by using uncontrolled inputs and
field subscriptions.

### Engineering Considerations

Choose an approach based on:

- Form complexity
- Validation requirements
- Dynamic fields
- Rendering performance
- Integration requirements
- Accessibility
- Maintainability

A simple controlled search input
does not necessarily require a
form management library.

---

## 45. Controlled Components and Accessibility

State ownership does not automatically
make a component accessible.

Consider:

```tsx
<label htmlFor="username">
  GitHub username
</label>

<input
  id="username"
  value={username}
  onChange={event =>
    setUsername(event.target.value)
  }
/>
```

The label provides an accessible
name for the input.

Validation feedback can be associated
with the input.

```tsx
<input
  id="username"
  value={username}
  onChange={event =>
    setUsername(event.target.value)
  }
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

### Engineering Guideline

Reusable controlled components
should preserve appropriate native
semantics, accessible labels, focus
behavior and keyboard interactions.

---

## 46. Controlled Components with Tailwind CSS

```tsx
interface SearchInputProps {
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
}

function SearchInput({
  value,
  onValueChange,
  error,
}: SearchInputProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="developer-search"
        className="text-sm font-medium"
      >
        GitHub username
      </label>

      <input
        id="developer-search"
        value={value}
        onChange={event =>
          onValueChange(event.target.value)
        }
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? "developer-search-error" : undefined
        }
        className={[
          "w-full rounded-md border px-3 py-2",
          "focus-visible:outline-2",
          "focus-visible:outline-blue-500",
          error
            ? "border-red-500"
            : "border-slate-300",
        ].join(" ")}
      />

      {error && (
        <p
          id="developer-search-error"
          className="text-sm text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
```

### Tailwind Explanation

| Class | Responsibility |
|---|---|
| flex | Establishes a flex container |
| flex-col | Arranges children vertically |
| gap-2 | Adds spacing between children |
| w-full | Uses the available container width |
| rounded-md | Applies a medium border radius |
| border | Adds a border |
| px-3 | Adds horizontal padding |
| py-2 | Adds vertical padding |
| text-sm | Applies a smaller font size |
| font-medium | Applies medium font weight |
| focus-visible:outline-2 | Adds a visible focus outline |
| border-red-500 | Indicates an error visually |

The error state controls the
conditional border styling.

The accessible error attributes
communicate the same state to
assistive technologies.

### Reusability Consideration

A general-purpose input component
should accept an id prop or generate
a stable unique id using useId.

This avoids duplicate HTML identifiers
when multiple instances are rendered.

---

# Part H — Common Mistakes and Anti-Patterns

## 47. Providing value Without onChange

Incorrect for an editable input:

```tsx
<input value={username} />
```

React treats the value as controlled,
but the user has no mechanism to
update the controlling state.

Correct:

```tsx
<input
  value={username}
  onChange={event =>
    setUsername(event.target.value)
  }
/>
```

For an intentionally read-only input:

```tsx
<input value={username} readOnly />
```

---

## 48. Duplicating Controlled Props in Local State

Consider:

```tsx
function SearchInput({
  value,
  onValueChange,
}: SearchInputProps) {
  const [internalValue, setInternalValue] =
    useState(value);

  return (
    <input
      value={internalValue}
      onChange={event => {
        setInternalValue(event.target.value);
        onValueChange(event.target.value);
      }}
    />
  );
}
```

The component now maintains a second
copy of the controlling value.

If the parent changes value,
internalValue does not automatically
receive the new value.

### Better Implementation

```tsx
function SearchInput({
  value,
  onValueChange,
}: SearchInputProps) {
  return (
    <input
      value={value}
      onChange={event =>
        onValueChange(event.target.value)
      }
    />
  );
}
```

The parent remains the authoritative
owner.

A separate local draft can be valid
when it intentionally represents
a different workflow stage.

---

## 49. Synchronizing Duplicated State with Effects

Consider:

```tsx
const [internalValue, setInternalValue] =
  useState(value);

useEffect(() => {
  setInternalValue(value);
}, [value]);
```

This can be a sign that state
ownership has not been clearly defined.

Potential consequences include:

- Additional renders
- Synchronization complexity
- Unexpected overwriting of local edits
- Difficult-to-debug state transitions

If internalValue should always equal
value, use value directly.

Effects should not be introduced
merely to maintain an unnecessary
duplicate of existing state.

This will be explored more deeply
in the Derived State article.

---

## 50. Using defaultValue as a Reactive Value

```tsx
<input defaultValue={username} />
```

defaultValue establishes the initial
value of an uncontrolled input.

It is not equivalent to:

```tsx
<input value={username} />
```

Changing defaultValue should not
be relied upon to control the
input's current user-edited value.

If the current value must always
follow username, use a controlled input.

---

## 51. Incorrect Checkbox Handling

Incorrect:

```tsx
<input
  type="checkbox"
  value={String(bookmarkedOnly)}
  onChange={event =>
    setBookmarkedOnly(Boolean(event.target.value))
  }
/>
```

A non-empty string such as "false"
is truthy in JavaScript.

Correct:

```tsx
<input
  type="checkbox"
  checked={bookmarkedOnly}
  onChange={event =>
    setBookmarkedOnly(event.target.checked)
  }
/>
```

This reinforces our previous lessons
on JavaScript truthiness and runtime
value conversion.

---

## 52. Unsafe Type Assertions

Consider:

```tsx
setSort(event.target.value as RepositorySort);
```

The assertion changes TypeScript's
understanding of the value.

It does not establish that the
runtime string is valid.

Prefer an appropriate type guard,
option lookup or runtime schema
when the value's validity is not
otherwise established.

---

## 53. Using Refs as Reactive State

Consider:

```tsx
const usernameRef = useRef("");

function handleChange(value: string) {
  usernameRef.current = value;
}
```

Updating a ref does not itself
schedule a React render.

If the UI needs to react to
changes in username, state is
usually the appropriate mechanism.

Refs are useful for values that
need to persist without triggering
rendering, or for accessing DOM nodes.

---

## 54. Overusing Global State

Not every controlled value belongs
in a global state management system.

A local search input may only
need local component state.

Moving all input state into a
global store can introduce:

- Unnecessary coupling
- Broader subscriptions
- More complicated state ownership
- Additional maintenance overhead

Lift or externalize state when
there is a concrete coordination
or persistence requirement.

---

## 55. Unnecessarily Memoizing Every Callback

Consider:

```tsx
const handleChange = useCallback(
  (value: string) => {
    setUsername(value);
  },
  []
);
```

This implementation may be valid,
but memoization is not automatically
necessary.

React state setter functions already
have stable identities.

In this example, the parent could
often pass setUsername directly.

```tsx
<SearchInput
  value={username}
  onValueChange={setUsername}
/>
```

Use memoization when it addresses
a meaningful referential identity
or rendering requirement.

We will study this in the
Memoization article.

---

# Part I — Debugging and Testing

## 56. Debugging Controlled Components

When a controlled component does
not behave as expected, inspect:

1. The component that owns the state.
2. The current controlling value.
3. The props received by the child.
4. Whether the change callback executes.
5. The value passed to the callback.
6. Whether the parent requests an update.
7. Whether another update overwrites it.
8. Whether the component is remounting.
9. Whether the value is undefined or null.
10. Whether an effect duplicates or resets state.

Useful debugging tools include:

- React Developer Tools
- IDE breakpoints
- Event handler inspection
- Component props inspection
- State inspection
- React Profiler

### Engineering Principle

Follow the complete data flow rather
than assuming the input element
itself is responsible for the problem.

---

## 57. Testing a Controlled Component

A controlled component should communicate
requested changes through its callback.

The following examples assume React
Testing Library, user-event and Vitest
are configured with a DOM test environment.

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

it("communicates requested value changes", async () => {
  const user = userEvent.setup();

  const onValueChange = vi.fn();

  render(
    <SearchInput
      value=""
      onValueChange={onValueChange}
    />
  );

  await user.type(
    screen.getByRole("textbox"),
    "a"
  );

  expect(onValueChange)
    .toHaveBeenCalledWith("a");
});
```

This test verifies the callback contract.

It does not assume that the child
owns the controlling value.

---

## 58. Testing Parent-Controlled State

A test harness can simulate a real
state-owning parent.

```tsx
function SearchInputHarness() {
  const [value, setValue] = useState("");

  return (
    <>
      <SearchInput
        value={value}
        onValueChange={setValue}
      />

      <p data-testid="current-value">
        {value}
      </p>
    </>
  );
}
```

Test:

```tsx
it("updates the parent-owned value", async () => {
  const user = userEvent.setup();

  render(<SearchInputHarness />);

  await user.type(
    screen.getByRole("textbox"),
    "octocat"
  );

  expect(
    screen.getByRole("textbox")
  ).toHaveValue("octocat");

  expect(
    screen.getByTestId("current-value")
  ).toHaveTextContent("octocat");
});
```

The test verifies the complete
controlled component data flow.

The toHaveValue and toHaveTextContent
matchers require appropriate DOM
matcher setup, such as jest-dom.

---

## 59. Testing External Value Changes

```tsx
it("reflects changes to its controlled value", () => {
  const onValueChange = vi.fn();

  const { rerender } = render(
    <SearchInput
      value="octocat"
      onValueChange={onValueChange}
    />
  );

  expect(
    screen.getByRole("textbox")
  ).toHaveValue("octocat");

  rerender(
    <SearchInput
      value="react"
      onValueChange={onValueChange}
    />
  );

  expect(
    screen.getByRole("textbox")
  ).toHaveValue("react");
});
```

This test helps detect components
that incorrectly copy controlled
props into independent local state.

---

## 60. Testing Controlled Pagination

```tsx
it("requests the next page", async () => {
  const user = userEvent.setup();

  const onPageChange = vi.fn();

  render(
    <Pagination
      page={2}
      hasMore={true}
      onPageChange={onPageChange}
    />
  );

  await user.click(
    screen.getByRole("button", {
      name: "Next",
    })
  );

  expect(onPageChange)
    .toHaveBeenCalledWith(3);
});
```

Additional tests should verify:

- Previous is disabled on page one.
- Next is disabled when hasMore is false.
- The displayed page follows the prop.
- Parent state updates are reflected.
- Disabled controls do not request changes.

---

# Part J — Engineering Decision Guide

## 61. When Should a Component Be Controlled?

Prefer controlled behavior when:

- Multiple components depend on the value.
- A parent needs to coordinate changes.
- The application requires live validation.
- The value affects other UI immediately.
- The value participates in query keys.
- The value must be externally reset.
- The value is synchronized with navigation.
- Business rules determine accepted changes.

Controlled behavior provides explicit
state ownership and coordination.

---

## 62. When Should a Component Be Uncontrolled?

Consider uncontrolled behavior when:

- The value is only needed on submission.
- No other component needs live updates.
- Native browser form behavior is sufficient.
- A form library manages field subscriptions.
- Internal component state is an implementation detail.
- External coordination is unnecessary.

Example using FormData:

```tsx
function SearchForm() {
  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const formData =
      new FormData(event.currentTarget);

    const username = formData.get("username");

    if (typeof username !== "string") {
      return;
    }

    console.log(username.trim());
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="username" />

      <button type="submit">
        Search
      </button>
    </form>
  );
}
```

The input does not require a
corresponding React state variable.

The value is retrieved when
the form is submitted.

---

## 63. Engineering Decision Table

| Requirement | Recommended Approach |
|---|---|
| Live search preview | Controlled input |
| Simple submission-only form | Uncontrolled input with FormData |
| Parent-coordinated pagination | Controlled component |
| Shared filters | Controlled state in an appropriate owner |
| Independent visual toggle | Local component state |
| Externally managed dialog | Controlled open state |
| Independent dialog | Uncontrolled open state |
| File selection | Uncontrolled native file input |
| Validated numeric input | Raw input plus validated domain state |
| Shareable navigation state | URL-controlled state |
| Expensive search requests | Immediate input updates with debounced search |
| Expensive result rendering | State isolation and measured rendering optimization |
| Reusable component library | Explicit controlled and uncontrolled contracts |

---

# Part K — Interview Preparation

## 64. Interview Questions and Answers

### Question 1

What is a controlled component in React?

**Answer:**

A controlled component receives its
relevant current value from an
external source of state and communicates
requested changes through callbacks.

For native form inputs, React state
commonly determines the displayed
value through value or checked.

---

### Question 2

What is an uncontrolled component?

**Answer:**

An uncontrolled component manages
its relevant state internally.

For native form elements, the browser
can manage the current input value,
which can later be accessed using
a ref or FormData.

---

### Question 3

What is the difference between
value and defaultValue?

**Answer:**

value controls the current value
of a form element.

defaultValue establishes the initial
value of an uncontrolled form element.

---

### Question 4

Are controlled components limited
to form inputs?

**Answer:**

No.

Any component whose relevant state
is controlled externally can follow
the controlled component pattern.

Examples include dialogs, tabs,
pagination and filters.

---

### Question 5

What is a single source of truth?

**Answer:**

It means that each logical piece
of state has one authoritative owner.

It avoids maintaining independent
competing copies of the same information.

---

### Question 6

What does lifting state up mean?

**Answer:**

Lifting state up means moving shared
state to an appropriate common
ancestor so multiple components
can coordinate through that state.

---

### Question 7

Why should a controlled child not
mutate its props?

**Answer:**

Props are read-only inputs.

Mutating them violates React's
predictable data flow and can
introduce unexpected behavior.

The child should communicate
requested changes through callbacks.

---

### Question 8

Why can a controlled input become
read-only unexpectedly?

**Answer:**

If an input receives a value prop
without an appropriate change handler,
its controlling state cannot be
updated through user interaction.

React continues enforcing the
provided value.

---

### Question 9

What causes an uncontrolled-to-controlled
input warning?

**Answer:**

A common cause is initially passing
undefined or null as the input value
and later passing a defined value.

Initialize controlled text inputs
with a string and controlled
checkboxes with a boolean.

---

### Question 10

Why does logging state immediately
after calling a setter show an old value?

**Answer:**

State is a snapshot associated with
a particular React render.

Calling a setter requests an update
but does not mutate the state variable
inside the currently executing function.

---

### Question 11

When should functional state updates
be used?

**Answer:**

They are useful when the next state
depends on the previous state.

They allow React to apply the update
using the pending state rather than
a potentially outdated render snapshot.

---

### Question 12

Why should we avoid copying controlled
props into local state?

**Answer:**

It can create multiple sources
of truth.

The local state may become inconsistent
with the controlling prop.

If the local value must always
equal the prop, use the prop directly.

---

### Question 13

Can draft state and submitted state
both be valid?

**Answer:**

Yes.

They represent different stages
of an application workflow.

A draft can change while the
submitted value remains unchanged.

They are not redundant when they
have distinct responsibilities.

---

### Question 14

Why should the input's controlling
state not normally be debounced?

**Answer:**

Delaying the controlling state
can make the displayed input
unresponsive or inconsistent.

Update the input state immediately
and debounce the expensive operation
that depends on it.

---

### Question 15

What is the difference between
debouncing and useDeferredValue?

**Answer:**

Debouncing delays an operation
according to a timing strategy.

useDeferredValue allows React to
defer less urgent rendering work.

It does not guarantee a fixed delay
or independently prevent network requests.

---

### Question 16

How do controlled components relate
to TanStack Query?

**Answer:**

Controlled state can represent
search terms, pagination and filters.

Those values can participate in
query keys and determine which
server-state query is observed.

TanStack Query manages the remote
data lifecycle rather than the
input's local editing state.

---

### Question 17

Does every controlled input need
to use global state?

**Answer:**

No.

State should be owned by an
appropriate component based on
coordination requirements.

Local state is often sufficient.

---

### Question 18

Can a component support both
controlled and uncontrolled modes?

**Answer:**

Yes.

It can use an externally supplied
value in controlled mode and
internal state in uncontrolled mode.

Its API should clearly define
ownership and avoid switching
modes during its lifetime.

---

### Question 19

How can TypeScript help design
controlled component APIs?

**Answer:**

TypeScript can establish relationships
between values and callbacks using
generics, literal unions and
discriminated unions.

It can also prevent incompatible
prop combinations.

Runtime validation remains necessary
for untrusted values.

---

### Question 20

Does a controlled input necessarily
perform worse than an uncontrolled input?

**Answer:**

Not necessarily.

Controlled inputs commonly trigger
React state updates, but actual
performance depends on component
architecture and rendering costs.

Measure performance and isolate
expensive work before optimizing.

---

### Question 21

Why does changing a key reset
component state?

**Answer:**

React uses keys as part of component
identity.

Changing a key can cause React to
discard the previous component
instance and mount a new one.

State owned by ancestors outside
that component is not automatically reset.

---

### Question 22

How would you design a reusable
controlled pagination component?

**Answer:**

I would receive the current page,
navigation availability and an
onPageChange callback through props.

The parent would own the page and
coordinate it with data fetching.

The pagination component would
focus on presentation, accessibility
and communicating navigation requests.

---

# Part L — Practical Exercises

## 65. Practical Exercises

### Exercise 1 — Controlled Text Input

Create a controlled input that:

- Stores the current username in state.
- Displays the username below the input.
- Provides a Clear button.
- Provides a Reset button.

Explain which component owns the value.

---

### Exercise 2 — Uncontrolled Form

Create an uncontrolled username form.

Retrieve the value using FormData
when the form is submitted.

Do not maintain a corresponding
React state variable for the input.

Compare the implementation with
Exercise 1.

---

### Exercise 3 — Lift State Up

Create:

- A SearchInput component.
- A SearchPreview component.
- A parent SearchPage component.

The input and preview should use
the same parent-owned search value.

Explain the direction of data flow.

---

### Exercise 4 — Controlled Checkbox

Create a bookmark filter checkbox.

Requirements:

- Store its selected state as a boolean.
- Display the current filter state.
- Provide a parent-controlled reset.
- Use checked rather than value.

Explain why Boolean("false") is true.

---

### Exercise 5 — Type-Safe Controlled Select

Create a generic controlled select
component supporting repository sorting.

Available options:

- stars
- updated
- name

Requirements:

- Use a literal union.
- Use generic component props.
- Validate the selected runtime value.
- Avoid unsafe type assertions.

---

### Exercise 6 — Draft and Committed Search

Create a developer search interface
with separate draft and submitted values.

Typing must not change the submitted
search value.

Submitting must update the committed
username.

Add runtime validation.

Explain why the two state variables
are not redundant.

---

### Exercise 7 — Controlled Pagination

Create a reusable Pagination component.

Requirements:

- Receive page through props.
- Receive hasMore through props.
- Expose an onPageChange callback.
- Disable Previous on page one.
- Disable Next when hasMore is false.

Integrate it into a parent component.

---

### Exercise 8 — Controlled and Uncontrolled API

Create a reusable input that supports:

```tsx
<SearchInput
  value={username}
  onValueChange={setUsername}
/>
```

And:

```tsx
<SearchInput defaultValue="octocat" />
```

Use TypeScript union types to prevent
invalid prop combinations.

Explain the state ownership of
each mode.

---

### Exercise 9 — Debug State Snapshots

Create a controlled input.

Inside its change handler:

1. Log the current state.
2. Log the event value.
3. Call the state setter.
4. Log the state again.

Use IDE breakpoints to inspect
each value.

Explain why the current state
does not immediately change inside
the handler.

---

### Exercise 10 — Debounced Search

Create a controlled search input.

Requirements:

- Update the input immediately.
- Delay the committed search by 400 ms.
- Cancel previous timers.
- Display the raw and debounced values.

Explain the relationship between
closures, timers and effect cleanup.

---

### Exercise 11 — Identify the Anti-Pattern

Review:

```tsx
function SearchInput({
  value,
  onValueChange,
}: SearchInputProps) {
  const [localValue, setLocalValue] =
    useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <input
      value={localValue}
      onChange={event => {
        setLocalValue(event.target.value);
        onValueChange(event.target.value);
      }}
    />
  );
}
```

Identify:

- The authoritative state owner.
- The duplicated state.
- The synchronization effect.
- The additional complexity.

Refactor the component to use
a single source of truth.

---

### Exercise 12 — Test a Controlled Component

Write tests that verify:

- The current value is displayed.
- User interaction invokes the callback.
- External prop changes update the input.
- A state-owning parent responds correctly.
- Disabled behavior is respected.

Explain the difference between
testing a callback contract and
testing the complete state update flow.

---

## 66. Key Takeaways

- Controlled components receive their
  relevant state from an external owner.
- Uncontrolled components manage their
  relevant state internally.
- Controlled behavior is not limited
  to native form inputs.
- A component can contain both controlled
  and internally managed state.
- Each logical piece of state should
  have one authoritative owner.
- React data flows downward through props.
- Children communicate requested changes
  through callback functions.
- Lifting state up enables coordination.
- Props should not be mutated.
- Controlled text inputs use value.
- Controlled checkboxes use checked.
- defaultValue and defaultChecked establish
  initial uncontrolled values.
- State is a snapshot of a render.
- Functional updaters are useful when
  next state depends on previous state.
- State objects should be updated immutably.
- Generics can improve reusable
  controlled component APIs.
- Ownership modes should remain stable.
- Draft and committed values can represent
  different application responsibilities.
- Controlled state can participate in
  TanStack Query query keys.
- URL state can provide an authoritative
  source of navigation state.
- Runtime validation complements
  TypeScript contracts.
- Debounce expensive operations rather
  than the controlling input state.
- Refs do not independently trigger
  React rendering.
- Changing keys can reset component identity.
- Controlled components still require
  accessible semantics and interactions.
- State ownership should guide architecture.
- Performance optimization should be
  based on actual requirements.

---

## 67. Related Engineering Patterns

### JavaScript

- [Closures](../javascript/closures.md)
- [Event Loop](../javascript/event-loop.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Debouncing](../javascript/debouncing.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Type Assertions](../typescript/type-assertions.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Derived State](derived-state.md)
- [Effect Cleanup](effect-cleanup.md)
- [Custom Hooks](custom-hooks.md)
- [Memoization](memoization.md)
- [Component Composition](component-composition.md)

---

## 68. Official Documentation

- [React Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)
- [React Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [React Updating Objects in State](https://react.dev/learn/updating-objects-in-state)
- [React Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
- [React You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [React Input](https://react.dev/reference/react-dom/components/input)
- [React Select](https://react.dev/reference/react-dom/components/select)
- [React Textarea](https://react.dev/reference/react-dom/components/textarea)
- [React useState](https://react.dev/reference/react/useState)
- [React useRef](https://react.dev/reference/react/useRef)
- [React useDeferredValue](https://react.dev/reference/react/useDeferredValue)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [TanStack Query Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [Testing Library User Event](https://testing-library.com/docs/user-event/intro/)
- [Zod Documentation](https://zod.dev/)

---

## 69. Knowledge Checklist

- [ ] I understand controlled components.
- [ ] I understand uncontrolled components.
- [ ] I understand partially controlled components.
- [ ] I understand single sources of truth.
- [ ] I understand unidirectional data flow.
- [ ] I can identify the appropriate state owner.
- [ ] I understand lifting state up.
- [ ] I understand why props are read-only.
- [ ] I can implement controlled text inputs.
- [ ] I can implement controlled textareas.
- [ ] I can implement controlled checkboxes.
- [ ] I can implement controlled radio buttons.
- [ ] I can implement controlled select elements.
- [ ] I understand numeric input conversion.
- [ ] I understand file input limitations.
- [ ] I understand value versus defaultValue.
- [ ] I understand checked versus defaultChecked.
- [ ] I understand React state snapshots.
- [ ] I understand functional state updates.
- [ ] I can update controlled state immutably.
- [ ] I can design reusable controlled component APIs.
- [ ] I understand event callbacks versus value callbacks.
- [ ] I can implement generic controlled components.
- [ ] I can support controlled and uncontrolled modes.
- [ ] I understand ownership mode switching warnings.
- [ ] I can reset controlled components.
- [ ] I understand component identity and keys.
- [ ] I understand draft versus committed state.
- [ ] I can integrate controlled state with TanStack Query.
- [ ] I can implement controlled pagination.
- [ ] I can coordinate search and pagination.
- [ ] I can implement controlled filters.
- [ ] I understand URL-controlled state.
- [ ] I can validate controlled inputs using Zod.
- [ ] I understand Next.js client boundaries.
- [ ] I understand controlled component performance.
- [ ] I can debounce search operations.
- [ ] I understand debouncing versus useDeferredValue.
- [ ] I understand controlled component accessibility.
- [ ] I can identify duplicated state anti-patterns.
- [ ] I understand why refs are not reactive state.
- [ ] I can debug controlled component data flow.
- [ ] I can test controlled component contracts.
- [ ] I can choose between controlled and uncontrolled behavior.
- [ ] I can explain controlled components during interviews.
