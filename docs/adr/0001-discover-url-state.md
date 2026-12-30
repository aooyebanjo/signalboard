# ADR 0001: URL-Based Discover Search State

## Status

Accepted

## Context

The Discover feature provides a unified search experience across
technology stories, developer profiles, and geographic locations.

The feature requires management of several search parameters:

- Search query.
- Selected category.
- Current page number.

Users should be able to:

- Share a URL containing their current search parameters.
- Bookmark a specific search.
- Restore search state after refreshing the page.
- Navigate backward and forward using browser history.
- Navigate directly to a specific search through a deep link.
- Search without generating unnecessary requests on every keystroke.

Storing all search parameters exclusively in React component state
would not naturally satisfy these requirements.

A mechanism is therefore required to synchronize user interaction,
browser navigation, and asynchronous data fetching without
introducing unnecessary state management complexity.

---

## Decision

Use URL search parameters as the authoritative representation
of committed Discover search state.

Maintain separate local React state for the draft search input.

The implementation is encapsulated primarily within the
`use-discover-url-state.ts` custom hook.

The architecture separates search state into two distinct forms:

### Draft Search State

Draft search state represents the current value entered into
the search input.

It is maintained using local React state and updates immediately
as the user types.

Draft state provides a responsive controlled-input experience
without immediately committing every keystroke to the URL.

### Committed Search State

Committed search state represents the normalized search parameters
stored in the URL.

It determines the search parameters supplied to TanStack Query.

The URL is the authoritative source for committed search state.

Example:

```text
/discover?q=react&category=technology&page=2
```

The URL represents:

| Parameter | Value |
| --- | --- |
| Search query | react |
| Category | technology |
| Page | 2 |

---

## State Management Architecture

```mermaid
flowchart TD
    A[User Input]
    B[Local Draft State]
    C[Debounce]
    D[Committed URL State]
    E[TanStack Query Key]
    F{Fresh Cached Data Available?}
    G[Reuse Cached Data]
    H[Fetch Discover API]
    I[Render Results]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F -->|Yes| G
    F -->|No| H
    G --> I
    H --> I
```

This architecture establishes distinct responsibilities
for different types of application state.

| State | Owner | Responsibility |
| --- | --- | --- |
| Draft search input | React local state | Immediate user interaction |
| Committed search parameters | URL | Navigation and search representation |
| Retrieved search results | TanStack Query | Asynchronous server state |
| Loading and error information | TanStack Query | Request lifecycle management |
| Browser navigation history | Browser History API | Back and Forward navigation |

This separation avoids introducing a global state management
library for state that already has an appropriate owner.

---

## Implementation Strategy

### 1. Controlled Search Input

The search input is implemented as a controlled React component.

The input value is derived from local draft state and is updated
through an event handler when the user types.

This allows the input to remain responsive independently of
network requests and URL updates.

### 2. Debounced Search Commitment

Discover uses a debounce duration of 400 milliseconds.

Search input changes are committed to the URL after the user
stops typing for the configured duration.

```mermaid
sequenceDiagram
    participant U as User
    participant S as Draft State
    participant D as Debounce
    participant URL as URL State
    participant Q as TanStack Query

    U->>S: Type r
    S->>D: Schedule commitment

    U->>S: Type re
    S->>D: Cancel and reschedule

    U->>S: Type react
    S->>D: Cancel and reschedule

    Note over D: Wait 400 milliseconds

    D->>URL: Commit react
    URL->>Q: Update query parameters
    Q->>Q: Resolve cache or fetch data
```

Debouncing reduces unnecessary search requests and external
API consumption.

It also separates immediate user interaction from committed
navigation state.

### 3. Search Parameter Normalization

Search text is normalized before being committed to the URL.

Normalization includes trimming unnecessary leading and
trailing whitespace.

Default search parameters may be omitted from the URL to
maintain a cleaner representation.

Incoming search parameters are independently validated by
the internal Discover API.

### 4. Browser History Management

Different user interactions require different browser
history behavior.

| Interaction | Navigation behavior |
| --- | --- |
| Debounced search input | Replace current history entry |
| Category selection | Create a new history entry |
| Previous or Next pagination | Create a new history entry |
| Browser Back or Forward | Restore committed search state |

Debounced search changes use history replacement to avoid
creating excessive browser history entries.

Category changes create new history entries because they
represent meaningful navigation decisions.

Pagination creates new navigation entries so users can
return to previously viewed pages.

### 5. Browser Navigation Synchronization

Discover synchronizes draft search state with committed URL
state when the user navigates backward or forward.

Pending debounce operations are canceled when appropriate.

This prevents previously scheduled search updates from
overwriting search state restored through browser navigation.

### 6. Pagination Reset

Changing the search query or selected category resets
pagination to the initial page.

For example, consider the following search:

```text
/discover?q=react&category=technology&page=5
```

Changing the search query to TypeScript produces a new
committed search state:

```text
/discover?q=typescript&category=technology
```

The omitted page parameter represents the default page of 1.

Retaining page 5 would be inappropriate because the previous
page number belongs to a different search result collection.

Category changes follow the same pagination reset principle.

### 7. Pending Debounce Coordination

A user may change the selected category before a pending
debounce operation has completed.

Discover coordinates these interactions by canceling the
pending debounce operation and committing the current draft
search value together with the newly selected category.

This reduces the risk of an obsolete scheduled update
overwriting a more recent navigation decision.

---

## Integration with TanStack Query

Committed URL parameters determine the inputs supplied
to the Discover query hooks.

Regular queries use a query-key structure similar to:

```typescript
[
  "discover",
  category,
  normalizedQuery,
  page
]
```

Infinite queries use a separate query-key namespace:

```typescript
[
  "discover",
  "infinite",
  category,
  normalizedQuery
]
```

Infinite queries manage their page parameters internally.

### Query Cache Isolation

Different committed search parameters produce different
query keys.

For example:

```typescript
["discover", "technology", "react", 1]

["discover", "technology", "typescript", 1]

["discover", "developers", "react", 1]

["discover", "technology", "react", 2]
```

Each query key identifies a distinct cache entry.

This prevents data belonging to different search parameters
from being stored under the same query identity.

When a user returns to a previous search through browser
navigation, TanStack Query can reuse the corresponding
cached data when available.

Whether a network request is required depends on query
freshness, cache availability, and refetch configuration.

### Request Cancellation

When committed search parameters change, the previously
observed query may become inactive.

TanStack Query can cancel an obsolete request when its
AbortSignal is consumed by the query function.

Query-key isolation and request cancellation address
different concerns:

- Query-key isolation separates cached data belonging to
  different search parameters.
- Request cancellation attempts to reduce unnecessary work
  associated with obsolete requests.

Request cancellation is not the sole mechanism preventing
outdated results from replacing currently selected results.

---

## Alternatives Considered

### Alternative 1: Local React State Only

Store the search query, selected category, and page number
exclusively in React component state.

#### Advantages

- Simple initial implementation.
- Familiar React state management.
- No URL synchronization logic.
- Minimal browser navigation coordination.

#### Disadvantages

- Search state is normally lost after a page refresh.
- Search URLs cannot naturally represent current search parameters.
- Deep linking requires additional implementation.
- Browser Back and Forward navigation does not naturally
  restore previous search parameters.
- Additional persistence mechanisms would be required.

#### Reason for Rejection

Local React state is appropriate for temporary user interaction,
such as the draft search input.

However, it does not independently satisfy the navigation
and shareability requirements of committed search state.

---

### Alternative 2: React Context

Store committed search parameters within a React Context provider.

#### Advantages

- Makes search state available to multiple components.
- Reduces prop drilling.
- Uses built-in React functionality.
- Provides a shared state representation within a component tree.

#### Disadvantages

- Does not naturally persist search state after refreshing.
- Does not independently support shareable search URLs.
- Requires additional URL synchronization logic.
- May introduce unnecessary provider complexity.
- Context value changes may cause subscribed consumers
  to re-render.

#### Reason for Rejection

The URL already provides a shared representation of committed
navigation state.

Introducing Context as an additional authoritative state store
would create synchronization responsibilities without providing
a significant benefit for the current requirements.

---

### Alternative 3: Global State Management Library

Use a global state management library such as Redux or Zustand
to manage Discover search parameters.

#### Advantages

- Centralized application state management.
- Shared state across unrelated components.
- Potential debugging and development tooling.
- Support for more complex application-wide state requirements.

#### Disadvantages

- Introduces an additional dependency.
- Increases architectural complexity.
- Requires synchronization with URL parameters.
- Creates the possibility of conflicting state representations.
- Does not independently provide browser navigation semantics.

#### Reason for Rejection

Discover search parameters are primarily navigational state.

A global state management library would introduce additional
complexity for functionality that can be represented directly
through URL search parameters.

This decision does not imply that global state management
libraries are unsuitable for other SignalBoard features.

---

### Alternative 4: Update the URL on Every Keystroke

Immediately synchronize every search input change with the URL.

#### Advantages

- Immediate URL synchronization.
- No debounce timer coordination.
- Simpler relationship between input and URL state.

#### Disadvantages

- May initiate unnecessary search requests.
- Increases external API consumption.
- Produces more frequent query-key changes.
- May create excessive browser history entries when using
  history push operations.
- Increases asynchronous request and cancellation activity.

#### Reason for Rejection

Separating draft state from committed state provides immediate
input responsiveness while reducing unnecessary search execution.

Debouncing is more appropriate for the current search experience.

---

### Alternative 5: Explicit Search Submission

Commit search parameters only when the user presses Enter
or selects a Search button.

#### Advantages

- Predictable request execution.
- No debounce timer management.
- Reduced external API consumption.
- Explicit user control over search execution.

#### Disadvantages

- Requires an additional user interaction.
- Does not provide automatic search execution while typing.
- May feel less responsive for exploratory searches.

#### Reason for Rejection

Discover is designed around an interactive search experience.

Debounced automatic search provides a balance between
responsiveness and request efficiency.

Explicit submission remains a valid alternative for applications
with stricter API consumption requirements.

---

## Positive Consequences

The selected architecture provides the following benefits:

- Shareable search URLs.
- Deep linking.
- Search restoration after refreshing.
- Browser Back and Forward navigation support.
- Responsive controlled search input.
- Reduced unnecessary requests through debouncing.
- Clear separation between draft and committed state.
- Predictable query-key construction.
- Independent management of navigational and server state.
- Reduced need for additional global state management.
- Improved ability to reproduce search-related issues
  using specific URLs.

---

## Negative Consequences

The selected architecture introduces several costs and
implementation responsibilities:

- Additional URL synchronization logic.
- Debounce timer coordination.
- Browser history management.
- Synchronization between draft and committed state.
- Runtime validation of URL parameters.
- Pagination reset coordination.
- Potential race conditions involving scheduled updates
  and browser navigation.
- Additional testing requirements for asynchronous
  state transitions.

URL search parameters are also visible in browser history
and may be included in logs or shared links.

Sensitive or confidential information should not be stored
in search parameters.

---

## Testing Considerations

The URL state architecture requires verification of both
individual behaviors and interactions between state changes.

Important test scenarios include:

- Draft input updates immediately when the user types.
- Committed search state updates after the debounce duration.
- Repeated typing cancels previous scheduled updates.
- Empty and whitespace-only searches are handled appropriately.
- Changing the search query resets pagination.
- Changing the selected category resets pagination.
- Category changes cancel pending debounce operations.
- Browser Back navigation restores committed search state.
- Browser Forward navigation restores committed search state.
- Pending debounce operations do not overwrite restored state.
- Component cleanup cancels pending scheduled updates.
- Query keys reflect committed rather than draft search state.
- Default search parameters are handled consistently.

Direct tests for URL synchronization and debounce behavior
remain areas for additional automated coverage.

Browser-based integration tests would provide further confidence
in navigation and history behavior.

---

## Future Considerations

The architecture may be extended or improved through:

- Additional URL synchronization hook tests.
- Fake-timer tests for debounce behavior.
- Browser-based Back and Forward navigation tests.
- Automated deep-linking verification.
- More comprehensive synchronization with programmatic
  URL changes.
- Improved handling of invalid client-side URL parameters.
- Evaluation of debounce duration using measured search behavior.
- Additional accessibility verification for asynchronous
  search result updates.

Future requirements may justify revisiting this decision.

Any significant architectural change should be documented
through a new Architectural Decision Record rather than
silently replacing the rationale for this decision.

---

## Related Files

| File | Responsibility |
| --- | --- |
| `features/discover/hooks/use-discover-url-state.ts` | Draft and committed search state coordination |
| `features/discover/hooks/use-debounced-value.ts` | Debounced value management |
| `features/discover/hooks/use-discover.ts` | Regular query management |
| `features/discover/hooks/use-discover-infinite.ts` | Infinite-query management |
| `features/discover/components/discover-page-client.tsx` | Interactive Discover page composition |
| `features/discover/components/discover-search-input.tsx` | Controlled search input |
| `features/discover/components/discover-category-filter.tsx` | Category selection |
| `features/discover/components/discover-result-page.tsx` | Individual category pagination |
| `features/discover/schemas/discover-query.schema.ts` | Runtime search parameter validation |
| `app/api/discover/route.ts` | Internal search request validation and dispatch |

---

## Conclusion

URL-based committed search state provides the navigation,
persistence, and shareability behavior required by Discover
without introducing an additional global state management
dependency.

Separating draft input state, committed URL state, and
asynchronous server state establishes clear ownership
and responsibilities.

The selected architecture balances user experience,
request efficiency, maintainability, and implementation
complexity within the current project requirements.

---

## Related Documentation

- [Discover Architecture](../features/discover.md)
- [ADR 0002: Independent Multi-Source Discover Queries](0002-independent-discover-queries.md)
- [ADR 0003: Server-Side Discover API Boundary](0003-discover-api-boundary.md)
- [SignalBoard README](../../README.md)
