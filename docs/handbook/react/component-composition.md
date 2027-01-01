
# React Component Composition

[← Back to Handbook](../README.md)

---

## Article Information

| Property | Details |
|---|---|
| Category | React |
| Roadmap Reference | K.6.7 |
| Difficulty | Intermediate to Advanced |
| Priority | Essential |
| Prerequisites | Controlled Components, Derived State, Effect Cleanup, Stale Closures, Custom Hooks, Memoization |
| Technologies | JavaScript, TypeScript, React, Next.js, Tailwind CSS, TanStack Query |

---

## 1. What Is Component Composition?

Component composition is an architectural technique in which smaller, independent components are combined to construct larger and more complex user interfaces.

Instead of implementing an entire feature inside a single component, responsibilities are distributed among components that work together.

Consider a dashboard:

```tsx
function Dashboard() {
  return (
    <DashboardLayout>
      <DashboardHeader />
      <DashboardSidebar />
      <DashboardContent />
      <DashboardFooter />
    </DashboardLayout>
  );
}
```

Each component has a particular responsibility.

Together, they construct a complete interface.

The fundamental principle is:

> Build complex functionality by combining smaller, focused, reusable components.

Composition is one of the foundational architectural principles of React.

---

## 2. Why Component Composition Matters

As applications grow, components can accumulate responsibilities.

A single component may eventually become responsible for:

- Fetching data.
- Managing state.
- Validating user input.
- Handling errors.
- Performing calculations.
- Managing subscriptions.
- Rendering loading indicators.
- Rendering complex layouts.
- Handling navigation.
- Implementing business rules.

This creates tightly coupled implementations that become difficult to maintain.

Component composition helps establish boundaries between these responsibilities.

Benefits include:

- Improved readability.
- Improved maintainability.
- Improved testability.
- Greater reusability.
- Clearer state ownership.
- Reduced coupling.
- Easier feature development.
- More predictable component behavior.

Composition does not mean that every JSX element must become a separate component.

Components should be extracted around meaningful responsibilities and architectural boundaries.

---

## 3. Composition vs Inheritance

Object-oriented programming commonly uses inheritance to share behavior.

Consider:

```typescript
class BaseDashboard {
  renderHeader() {
    // Header implementation
  }

  renderFooter() {
    // Footer implementation
  }
}

class DeveloperDashboard extends BaseDashboard {
  renderContent() {
    // Developer content
  }
}
```

DeveloperDashboard inherits behavior from BaseDashboard.

React generally favors composition instead of component inheritance.

```tsx
function DeveloperDashboard() {
  return (
    <DashboardLayout>
      <DashboardHeader />
      <DeveloperContent />
      <DashboardFooter />
    </DashboardLayout>
  );
}
```

Rather than inheriting behavior, components are combined.

| Characteristic | Composition | Inheritance |
|---|---|---|
| Relationship | Has-a | Is-a |
| Reuse mechanism | Combining independent units | Extending a base class |
| Coupling | Generally more flexible | Often more tightly coupled |
| Customization | Props and component substitution | Overriding inherited behavior |
| React recommendation | Preferred | Rarely needed for component reuse |

Composition allows components to be replaced or rearranged without requiring an inheritance hierarchy.

---

## 4. Component Responsibilities

A well-designed component should have a clear responsibility.

Consider:

```tsx
function RepositoryCard({
  repository,
}: {
  repository: Repository;
}) {
  return (
    <article>
      <h2>{repository.name}</h2>
      <p>{repository.description}</p>
      <p>{repository.stars} stars</p>
    </article>
  );
}
```

RepositoryCard is responsible for displaying repository information.

It does not need to:

- Fetch repositories.
- Manage pagination.
- Validate GitHub API responses.
- Manage the entire dashboard state.

Those responsibilities belong elsewhere.

A component can contain multiple related operations while still maintaining a single coherent responsibility.

---

## 5. Separation of Concerns

Separation of concerns means organizing software so that different responsibilities are handled by appropriate units.

A feature might contain:

```text
Developer Feature
├── Data fetching
├── Runtime validation
├── Data transformation
├── State management
├── User interaction
└── Presentation
```

In SignalBoard, these responsibilities may be distributed among:

```text
API route
    |
    v
Server-side service
    |
    v
Zod validation and mapping
    |
    v
TanStack Query custom Hook
    |
    v
Feature component
    |
    v
Presentation components
```

Component composition primarily helps organize the presentation and interaction layers.

Custom Hooks, utility functions and server modules provide complementary forms of separation.

---

## 6. The children Prop

React provides the children prop for passing nested content into a component.

```tsx
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
}

function Card({ children }: CardProps) {
  return (
    <article className="rounded-lg border p-4">
      {children}
    </article>
  );
}
```

Usage:

```tsx
<Card>
  <h2>Developer Insights</h2>
  <p>Total repositories: 25</p>
</Card>
```

The Card component controls the surrounding structure.

The consumer controls the content.

This is a fundamental composition pattern.

### Tailwind CSS explanation

- rounded-lg applies rounded corners.
- border applies a border.
- p-4 applies padding on all four sides.

Card does not need to know what kind of information it contains.

---

## 7. Containment

Containment occurs when a component provides a structural boundary for other content.

Common examples include:

- Cards.
- Dialogs.
- Drawers.
- Layouts.
- Sidebars.
- Panels.
- Sections.

Example:

```tsx
function Panel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border p-6">
      {children}
    </section>
  );
}
```

Usage:

```tsx
<Panel>
  <RepositoryList />
</Panel>

<Panel>
  <DeveloperInsights />
</Panel>
```

Panel provides consistent structure without knowing the internal implementation of its children.

This reduces coupling between layout and feature-specific content.

---

## 8. Specialization Through Composition

A specialized component can be constructed using a more generic component.

```tsx
function Card({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-lg border p-4">
      {children}
    </article>
  );
}
```

Create a specialized component:

```tsx
function RepositoryCard({
  repository,
}: {
  repository: Repository;
}) {
  return (
    <Card>
      <h2>{repository.name}</h2>
      <p>{repository.stars} stars</p>
    </Card>
  );
}
```

RepositoryCard specializes Card through composition.

Card remains reusable across other features.

```tsx
function LocationCard({
  location,
}: {
  location: Location;
}) {
  return (
    <Card>
      <h2>{location.name}</h2>
      <p>{location.country}</p>
    </Card>
  );
}
```

Neither specialized component requires inheritance.

---

## 9. Named Slots

Sometimes a component requires multiple independent content regions.

The children prop provides one general content region.

Additional props can provide named slots.

```tsx
interface DashboardLayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function DashboardLayout({
  header,
  sidebar,
  children,
  footer,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header>{header}</header>

      <div className="flex flex-1">
        <aside className="w-64 shrink-0">
          {sidebar}
        </aside>

        <main className="min-w-0 flex-1 p-6">
          {children}
        </main>
      </div>

      {footer && <footer>{footer}</footer>}
    </div>
  );
}
```

Usage:

```tsx
<DashboardLayout
  header={<DashboardHeader />}
  sidebar={<Sidebar />}
  footer={<DashboardFooter />}
>
  <DeveloperDashboard />
</DashboardLayout>
```

The consumer supplies content for each region.

The layout controls positioning and structure.

### Tailwind CSS explanation

- flex establishes a flex container.
- flex-col arranges children vertically.
- min-h-screen establishes a minimum viewport height.
- flex-1 allows an element to occupy available space.
- w-64 sets the sidebar width.
- shrink-0 prevents the sidebar from shrinking.
- min-w-0 allows the main flex item to shrink below its intrinsic content width.
- p-6 applies padding.

This reinforces an important CSS Flexbox principle: flex-1 and min-w-0 frequently work together when displaying potentially wide content.

---

## 10. Optional Slots

Not every content region needs to be required.

```tsx
interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

function PageHeader({
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">
          {title}
        </h1>

        {description && (
          <p className="text-sm text-slate-500">
            {description}
          </p>
        )}
      </div>

      {actions != null && (
        <div className="flex items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
```

Usage:

```tsx
<PageHeader
  title="Developers"
  description="Explore GitHub developer activity."
  actions={
    <>
      <RefreshButton />
      <BookmarkButton />
    </>
  }
/>
```

Another page can omit actions:

```tsx
<PageHeader
  title="Locations"
  description="Discover geographical information."
/>
```

Optional slots allow consumers to customize components without requiring unnecessary configuration.

---

## 11. Passing Elements vs Passing Component Types

A React element describes a particular UI instance.

```tsx
const element = <RepositoryCard repository={repository} />;
```

A component type describes the component that React can instantiate.

```tsx
const Component = RepositoryCard;
```

### Passing an element

```tsx
interface PanelProps {
  content: React.ReactNode;
}

function Panel({ content }: PanelProps) {
  return <section>{content}</section>;
}
```

Usage:

```tsx
<Panel
  content={
    <RepositoryCard repository={repository} />
  }
/>
```

The consumer controls the element and its props.

### Passing a component type

```tsx
import type { ComponentType } from "react";

interface RepositoryRendererProps {
  repository: Repository;

  Component: ComponentType<{
    repository: Repository;
  }>;
}

function RepositoryRenderer({
  repository,
  Component,
}: RepositoryRendererProps) {
  return <Component repository={repository} />;
}
```

Usage:

```tsx
<RepositoryRenderer
  repository={repository}
  Component={RepositoryCard}
/>
```

The receiving component controls when and how the supplied component is instantiated.

These patterns have different ownership implications.

In Next.js, passing a rendered Server Component element across a server-client boundary is also different from passing its component function.

---

## 12. ReactNode vs ReactElement vs ComponentType

TypeScript provides different types for describing React content.

### ReactNode

Represents values that React can render.

```tsx
interface Props {
  children: React.ReactNode;
}
```

Examples include:

- React elements.
- Strings.
- Numbers.
- Arrays of renderable values.
- null.
- undefined.

Some React versions support additional renderable values.

ReactNode is generally the appropriate type for children and content slots.

### ReactElement

Represents a React element.

```tsx
interface Props {
  content: React.ReactElement;
}
```

Use this when an API specifically requires an element rather than arbitrary renderable content.

### ComponentType

Represents a function or class component type.

```tsx
interface Props {
  Component: React.ComponentType<{
    name: string;
  }>;
}
```

### ElementType

Can represent component types and supported intrinsic element names.

```tsx
interface Props {
  as?: React.ElementType;
}
```

Common examples include:

```tsx
"div"
"section"
"button"
RepositoryCard
```

| Type | Represents |
|---|---|
| ReactNode | Renderable content |
| ReactElement | A React element |
| ComponentType | A component definition |
| ElementType | A component definition or intrinsic element type |

Choose the type according to what the receiving component needs to do.

---

## 13. PropsWithChildren

React provides the PropsWithChildren utility type.

```tsx
import type { PropsWithChildren } from "react";

type PanelProps = PropsWithChildren<{
  title: string;
}>;

function Panel({
  title,
  children,
}: PanelProps) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
```

PropsWithChildren adds an optional children property.

If children must be required, declare it explicitly:

```tsx
interface PanelProps {
  title: string;
  children: React.ReactNode;
}
```

The distinction is important when designing reusable component contracts.

---

## 14. Component API Design

A component API is the contract through which consumers interact with a component.

Consider:

```tsx
interface ButtonProps {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  variant?: "primary" | "secondary";
}
```

This contract describes:

- What content can be supplied.
- Which behavior can be configured.
- Which options are supported.
- Which responsibilities belong to the consumer.

A good component API should be:

- Predictable.
- Type-safe.
- Focused.
- Consistent.
- Difficult to misuse.
- Flexible enough for legitimate use cases.

A reusable component should not expose every internal implementation detail.

---

## 15. Configuration vs Composition

Consider a component that receives many configuration props:

```tsx
<Card
  title="Developer"
  description="GitHub profile"
  showAvatar
  showBookmark
  showStatistics
  showRefresh
  showFooter
  footerText="Updated today"
/>
```

As requirements grow, the component may accumulate more flags.

An alternative is composition:

```tsx
<Card>
  <DeveloperAvatar />
  <DeveloperInformation />
  <DeveloperStatistics />

  <CardActions>
    <BookmarkButton />
    <RefreshButton />
  </CardActions>
</Card>
```

The consumer explicitly describes the desired structure.

This can reduce conditional complexity inside Card.

However, configuration props remain useful for small, well-defined variations.

For example:

```tsx
<Button variant="primary">
  Save
</Button>
```

A good design often combines configuration for simple variations with composition for structural customization.

---

## 16. Boolean Prop Explosion

Boolean prop explosion occurs when a component accumulates many boolean configuration flags.

```tsx
<RepositoryCard
  compact
  featured
  showDescription
  showStars
  showForks
  showLanguage
  showBookmark
  showActions
/>
```

With eight independent boolean flags, there are potentially 256 combinations.

Not every combination will necessarily be meaningful or valid.

One improvement is to use explicit variants:

```typescript
type RepositoryCardVariant =
  | "compact"
  | "detailed"
  | "featured";
```

Another is to extract independently composable content.

```tsx
<Card>
  <RepositoryTitle repository={repository} />
  <RepositoryMetrics repository={repository} />
  <RepositoryActions repository={repository} />
</Card>
```

Do not replace every boolean prop with composition.

The problem is uncontrolled complexity, not boolean props themselves.

---

## 17. Discriminated Unions in Component APIs

TypeScript discriminated unions can prevent invalid prop combinations.

```tsx
type ActionProps =
  | {
      kind: "button";
      children: React.ReactNode;
      onClick: () => void;
      href?: never;
    }
  | {
      kind: "link";
      children: React.ReactNode;
      href: string;
      onClick?: never;
    };
```

Implementation:

```tsx
function Action(props: ActionProps) {
  switch (props.kind) {
    case "button":
      return (
        <button
          type="button"
          onClick={props.onClick}
        >
          {props.children}
        </button>
      );

    case "link":
      return (
        <a href={props.href}>
          {props.children}
        </a>
      );

    default: {
      const exhaustiveCheck: never = props;

      throw new Error(
        `Unsupported action: ${exhaustiveCheck}`
      );
    }
  }
}
```

Valid usage:

```tsx
<Action
  kind="button"
  onClick={handleSave}
>
  Save
</Action>
```

```tsx
<Action
  kind="link"
  href="/developers"
>
  Developers
</Action>
```

Invalid usage:

```tsx
<Action
  kind="link"
  href="/developers"
  onClick={handleSave}
>
  Developers
</Action>
```

TypeScript rejects the incompatible combination.

This example reinforces:

- Discriminated unions.
- Type narrowing.
- never.
- Exhaustive checking.
- Type-safe component composition.

Compile-time validation does not replace runtime validation for externally supplied data.

---

## 18. Render Props

A render prop is a function prop that returns renderable content.

The receiving component supplies information to the function.

```tsx
interface DataListProps<T> {
  items: readonly T[];

  renderItem: (
    item: T
  ) => React.ReactNode;

  getKey: (
    item: T
  ) => React.Key;
}

function DataList<T>({
  items,
  renderItem,
  getKey,
}: DataListProps<T>) {
  return (
    <ul>
      {items.map((item) => (
        <li key={getKey(item)}>
          {renderItem(item)}
        </li>
      ))}
    </ul>
  );
}
```

Usage:

```tsx
<DataList
  items={repositories}
  getKey={(repository) => repository.id}
  renderItem={(repository) => (
    <RepositoryCard
      repository={repository}
    />
  )}
/>
```

Another consumer can supply a different renderer:

```tsx
<DataList
  items={locations}
  getKey={(location) => location.id}
  renderItem={(location) => (
    <LocationCard location={location} />
  )}
/>
```

DataList controls iteration and list structure.

The consumer controls how each item is displayed.

This is an example of combining TypeScript generics with React composition.

---

## 19. Function-as-Children Pattern

The children prop can also be designed as a function.

```tsx
interface ToggleProps {
  children: (state: {
    isOpen: boolean;
    toggle: () => void;
  }) => React.ReactNode;
}

function Toggle({ children }: ToggleProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => {
    setIsOpen((previous) => !previous);
  };

  return (
    <>
      {children({ isOpen, toggle })}
    </>
  );
}
```

Usage:

```tsx
<Toggle>
  {({ isOpen, toggle }) => (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
      >
        {isOpen ? "Hide" : "Show"} Details
      </button>

      {isOpen && <DeveloperDetails />}
    </>
  )}
</Toggle>
```

Toggle owns the state and behavior.

The consumer owns the presentation.

This is another form of the render prop pattern.

Unlike ordinary ReactNode children, this children prop is a function that the receiving component invokes.

---

## 20. Render Props vs Custom Hooks

The previous Toggle behavior could also be extracted into a custom Hook.

```tsx
function useToggle(initialValue = false) {
  const [isOpen, setIsOpen] =
    useState(initialValue);

  const toggle = () => {
    setIsOpen((previous) => !previous);
  };

  return {
    isOpen,
    toggle,
  };
}
```

Usage:

```tsx
function DeveloperDetailsPanel() {
  const { isOpen, toggle } = useToggle();

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
      >
        Toggle Details
      </button>

      {isOpen && <DeveloperDetails />}
    </>
  );
}
```

| Characteristic | Render Props | Custom Hooks |
|---|---|---|
| Reuses behavior | Yes | Yes |
| Adds a component boundary | Yes | No |
| Consumer controls presentation | Yes | Yes |
| Returns renderable content | Through a callback | Not necessarily |
| Composes through | Component tree | Function calls |

Custom Hooks are often simpler for sharing stateful behavior.

Render props remain useful when a component needs to delegate a portion of its rendering to a consumer.

Neither pattern universally replaces the other.

---

## 21. Headless Components

A headless component provides behavior while allowing the consumer to control presentation.

For example, a headless disclosure component might manage:

- Open and closed state.
- Toggle behavior.
- Accessibility-related properties.
- Interaction logic.

The consumer determines:

- Colors.
- Typography.
- Layout.
- Icons.
- Visual styling.

A custom Hook can also provide headless behavior.

```tsx
function useDisclosure(initialOpen = false) {
  const [isOpen, setIsOpen] =
    useState(initialOpen);

  const open = () => setIsOpen(true);

  const close = () => setIsOpen(false);

  const toggle = () => {
    setIsOpen((previous) => !previous);
  };

  return {
    isOpen,
    open,
    close,
    toggle,
  };
}
```

Usage:

```tsx
function FilterPanel() {
  const disclosure = useDisclosure();

  return (
    <section>
      <button
        type="button"
        onClick={disclosure.toggle}
        aria-expanded={disclosure.isOpen}
      >
        Filters
      </button>

      {disclosure.isOpen && (
        <RepositoryFilters />
      )}
    </section>
  );
}
```

The example illustrates behavior separation.

Production headless components may require additional keyboard interaction, focus management and accessibility behavior.

---

## 22. Compound Components

Compound components are related components designed to work together as a coordinated interface.

Common examples include:

- Tabs.
- Accordions.
- Menus.
- Select controls.
- Dialogs.

Example API:

```tsx
<Accordion>
  <Accordion.Trigger>
    Developer Statistics
  </Accordion.Trigger>

  <Accordion.Content>
    <DeveloperStatistics />
  </Accordion.Content>
</Accordion>
```

Accordion owns the shared behavior.

Accordion.Trigger controls interaction.

Accordion.Content controls content visibility.

The consumer determines the structure and content.

Compound components commonly use Context to share state between related components.

---

## 23. Implementing Compound Components

The following is a simplified, single-panel disclosure implementation.

```tsx
"use client";

import {
  createContext,
  useContext,
  useId,
  useState,
} from "react";

import type {
  ReactNode,
} from "react";

interface AccordionContextValue {
  isOpen: boolean;
  toggle: () => void;
  triggerId: string;
  contentId: string;
}

const AccordionContext =
  createContext<AccordionContextValue | null>(
    null
  );
```

Create a custom Hook for consuming the context:

```tsx
function useAccordionContext() {
  const context = useContext(AccordionContext);

  if (context === null) {
    throw new Error(
      "Accordion components must be used inside Accordion."
    );
  }

  return context;
}
```

This establishes a clear runtime requirement.

A consumer cannot accidentally use a compound child outside its required provider without receiving an informative error.

---

## 24. Implementing the Compound Root

```tsx
function AccordionRoot({
  children,
}: {
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const id = useId();

  const triggerId = `${id}-trigger`;
  const contentId = `${id}-content`;

  const toggle = () => {
    setIsOpen((previous) => !previous);
  };

  return (
    <AccordionContext.Provider
      value={{
        isOpen,
        toggle,
        triggerId,
        contentId,
      }}
    >
      <section className="rounded-lg border">
        {children}
      </section>
    </AccordionContext.Provider>
  );
}
```

AccordionRoot owns the shared state.

It provides the state and behavior through Context.

The compound children do not need to receive these values explicitly through props.

useId creates IDs suitable for establishing accessibility relationships between elements.

---

## 25. Implementing the Compound Trigger

```tsx
function AccordionTrigger({
  children,
}: {
  children: ReactNode;
}) {
  const {
    isOpen,
    toggle,
    triggerId,
    contentId,
  } = useAccordionContext();

  return (
    <h3>
      <button
        type="button"
        id={triggerId}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={toggle}
        className="flex w-full items-center justify-between p-4 text-left"
      >
        {children}

        <span aria-hidden="true">
          {isOpen ? "−" : "+"}
        </span>
      </button>
    </h3>
  );
}
```

The trigger consumes the shared state.

It does not own an independent isOpen state.

Accessibility considerations include:

- Using a native button.
- Communicating expanded state.
- Associating the trigger with its content.
- Hiding decorative symbols from assistive technologies.

The heading level should be selected according to the surrounding document structure in a production implementation.

---

## 26. Implementing the Compound Content

```tsx
function AccordionContent({
  children,
}: {
  children: ReactNode;
}) {
  const {
    isOpen,
    triggerId,
    contentId,
  } = useAccordionContext();

  return (
    <div
      id={contentId}
      role="region"
      aria-labelledby={triggerId}
      hidden={!isOpen}
      className="border-t p-4"
    >
      {children}
    </div>
  );
}
```

AccordionContent consumes the same shared state as AccordionTrigger.

The hidden attribute controls visibility while keeping the content mounted.

This has different lifecycle implications from conditionally returning null.

---

## 27. Exposing the Compound Component API

The related components can be grouped into a single API.

```tsx
export const Accordion = Object.assign(
  AccordionRoot,
  {
    Trigger: AccordionTrigger,
    Content: AccordionContent,
  }
);
```

Usage:

```tsx
<Accordion>
  <Accordion.Trigger>
    Repository Insights
  </Accordion.Trigger>

  <Accordion.Content>
    <RepositoryInsights />
  </Accordion.Content>
</Accordion>
```

Object.assign attaches the related component properties to AccordionRoot.

This reinforces the JavaScript concept that functions are objects and can have properties.

Another valid approach is to export the components separately:

```tsx
<AccordionRoot>
  <AccordionTrigger>
    Repository Insights
  </AccordionTrigger>

  <AccordionContent>
    <RepositoryInsights />
  </AccordionContent>
</AccordionRoot>
```

The compound naming convention is an API design choice.

It is not a requirement of React.

This simplified implementation supports one trigger and one content panel per root. A production multi-panel accordion would require additional item identity, state and accessibility design.

---

## 28. Controlled and Uncontrolled Compound Components

A reusable compound component may support both controlled and uncontrolled operation.

### Uncontrolled usage

```tsx
<Disclosure defaultOpen={false}>
  <DisclosureTrigger />
  <DisclosureContent />
</Disclosure>
```

The component owns its open state.

### Controlled usage

```tsx
<Disclosure
  open={isOpen}
  onOpenChange={setIsOpen}
>
  <DisclosureTrigger />
  <DisclosureContent />
</Disclosure>
```

The parent owns its open state.

A possible TypeScript contract:

```tsx
type DisclosureProps = {
  children: React.ReactNode;
} & (
  | {
      open: boolean;
      onOpenChange: (open: boolean) => void;
      defaultOpen?: never;
    }
  | {
      open?: never;
      defaultOpen?: boolean;
      onOpenChange?: (open: boolean) => void;
    }
);
```

This contract helps prevent conflicting state ownership.

---

## 29. Implementing Controlled and Uncontrolled Behavior

```tsx
function useDisclosureState(
  props: DisclosureProps
) {
  const [internalOpen, setInternalOpen] =
    useState(props.defaultOpen ?? false);

  const isControlled =
    props.open !== undefined;

  const isOpen = isControlled
    ? props.open
    : internalOpen;

  function updateOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }

    props.onOpenChange?.(nextOpen);
  }

  return {
    isOpen,
    updateOpen,
  };
}
```

The component uses either:

- The externally supplied open value.
- Its internal state.

It does not maintain two competing sources of truth.

Important considerations:

- defaultOpen initializes internal state.
- Changing defaultOpen later does not automatically reset state.
- Controlled components request changes through callbacks.
- Consumers should not switch between controlled and uncontrolled modes during a component's lifetime.

This example reinforces the controlled components article.

---

## 30. State Ownership

State ownership determines which component is responsible for storing and updating a particular piece of state.

Consider:

```text
DeveloperDashboard
├── DeveloperSearch
├── RepositoryList
└── Pagination
```

If all three components depend on the selected username, that state may belong in DeveloperDashboard.

```tsx
function DeveloperDashboard() {
  const [username, setUsername] =
    useState("octocat");

  return (
    <>
      <DeveloperSearch
        value={username}
        onChange={setUsername}
      />

      <RepositoryList username={username} />
    </>
  );
}
```

DeveloperDashboard owns the shared state.

DeveloperSearch requests updates.

RepositoryList consumes the current value.

State should generally be owned by the closest appropriate component or external state mechanism that coordinates its consumers.

---

## 31. Lifting State Up

Lifting state up means moving state from an individual component to a common ancestor when multiple components need to coordinate around that state.

Before lifting:

```text
DeveloperSearch
└── username state

RepositoryList
└── separate username state
```

The two components may become inconsistent.

After lifting:

```text
DeveloperDashboard
└── username state
    ├── DeveloperSearch
    └── RepositoryList
```

Both components now receive information from the same source of truth.

Lifting state up improves coordination.

However, lifting every piece of state to the application root can introduce unnecessary coupling and rendering work.

Keep state as local as its responsibilities permit.

---

## 32. State Colocation

State colocation means keeping state close to the components that need it.

Consider a repository card that contains an expandable description.

```tsx
function RepositoryCard({
  repository,
}: {
  repository: Repository;
}) {
  const [isExpanded, setIsExpanded] =
    useState(false);

  return (
    <article>
      <h2>{repository.name}</h2>

      <button
        type="button"
        onClick={() => {
          setIsExpanded(
            (previous) => !previous
          );
        }}
        aria-expanded={isExpanded}
      >
        Toggle Description
      </button>

      {isExpanded && (
        <p>{repository.description}</p>
      )}
    </article>
  );
}
```

If no other component needs isExpanded, there is little reason to move it into the dashboard.

Benefits of state colocation include:

- Clearer ownership.
- Reduced prop passing.
- Smaller update boundaries.
- Improved component independence.

State colocation and lifting state up are complementary techniques.

---

## 33. Composition and Derived State

A component should not duplicate information that can be calculated from its props or existing state.

```tsx
function RepositorySummary({
  repositories,
}: {
  repositories: readonly Repository[];
}) {
  const totalStars = repositories.reduce(
    (total, repository) =>
      total + repository.stars,
    0
  );

  return <p>Total stars: {totalStars}</p>;
}
```

RepositorySummary receives source data and derives the required display value.

It does not need:

```tsx
const [totalStars, setTotalStars] = useState(0);
```

It also does not need an Effect to synchronize totalStars.

Composition should preserve clear distinctions between:

- Source state.
- Derived values.
- Presentation.

Memoization can be introduced if the calculation becomes measurably expensive.

---

## 34. Prop Drilling

Prop drilling occurs when props pass through intermediate components to reach deeply nested consumers.

```text
Dashboard
└── DashboardContent
    └── DeveloperSection
        └── RepositoryList
            └── RepositoryCard
```

Suppose RepositoryCard requires an onBookmark callback.

Intermediate components may forward the callback even when they do not use it directly.

Prop drilling is not inherently bad.

Explicit props provide:

- Clear dependencies.
- Predictable data flow.
- Easier isolated testing.
- Greater component independence.

It becomes problematic when intermediate components accumulate unrelated forwarding responsibilities.

---

## 35. Reducing Prop Drilling Through Composition

Consider:

```tsx
function Dashboard({
  username,
}: {
  username: string;
}) {
  return (
    <DashboardLayout username={username} />
  );
}

function DashboardLayout({
  username,
}: {
  username: string;
}) {
  return (
    <DashboardContent username={username} />
  );
}
```

If DashboardLayout does not use username, composition can remove that forwarding responsibility.

```tsx
function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="p-6">
      {children}
    </main>
  );
}
```

Usage:

```tsx
function Dashboard({
  username,
}: {
  username: string;
}) {
  return (
    <DashboardLayout>
      <DashboardContent username={username} />
    </DashboardLayout>
  );
}
```

DashboardLayout no longer needs to know about username.

Composition can sometimes solve prop drilling without introducing Context.

---

## 36. Context and Composition

Context provides a mechanism for sharing information with descendants without explicitly passing it through every intermediate component.

```tsx
const ThemeContext =
  createContext<"light" | "dark">("light");
```

Usage:

```tsx
<ThemeContext.Provider value="dark">
  <DashboardLayout>
    <DashboardContent />
  </DashboardLayout>
</ThemeContext.Provider>
```

A descendant can consume the value:

```tsx
function ThemeIndicator() {
  const theme = useContext(ThemeContext);

  return <p>Current theme: {theme}</p>;
}
```

Context is appropriate for information that is naturally shared across a subtree.

Examples include:

- Theme.
- Locale.
- Authentication-related UI state.
- Compound component state.
- Shared feature configuration.

Context should not automatically replace ordinary props.

It introduces an implicit dependency on the provider.

---

## 37. Provider Composition

Applications frequently combine multiple providers.

```tsx
<QueryClientProvider client={queryClient}>
  <ThemeProvider>
    <BookmarkProvider>
      {children}
    </BookmarkProvider>
  </ThemeProvider>
</QueryClientProvider>
```

These providers can be composed into a dedicated component.

```tsx
"use client";

function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <QueryProvider>
      <ThemeProvider>
        <BookmarkProvider>
          {children}
        </BookmarkProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
```

Usage:

```tsx
<AppProviders>
  <Dashboard />
</AppProviders>
```

Each provider retains its own responsibility.

Provider order matters when one provider consumes context supplied by another.

Avoid creating a new QueryClient on every render.

Its lifecycle should be managed appropriately for the application environment.

---

## 38. Composition and Custom Hooks

Components reuse UI structure.

Custom Hooks reuse stateful behavior.

Consider:

```tsx
function useRepositoryFilters(
  repositories: readonly Repository[]
) {
  const [search, setSearch] = useState("");

  const visibleRepositories =
    repositories.filter((repository) =>
      repository.name
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return {
    search,
    setSearch,
    visibleRepositories,
  };
}
```

A feature component can compose behavior and presentation:

```tsx
function RepositoryExplorer({
  repositories,
}: {
  repositories: readonly Repository[];
}) {
  const {
    search,
    setSearch,
    visibleRepositories,
  } = useRepositoryFilters(repositories);

  return (
    <>
      <SearchInput
        value={search}
        onChange={setSearch}
      />

      <RepositoryList
        repositories={visibleRepositories}
      />
    </>
  );
}
```

Responsibilities:

- useRepositoryFilters manages filtering behavior.
- SearchInput manages input presentation and interaction.
- RepositoryList renders repository items.
- RepositoryExplorer coordinates the feature.

This is an example of composition at multiple architectural levels.

---

## 39. Container and Presentation Components

The container/presentation pattern separates feature coordination from rendering.

### Container component

```tsx
function DeveloperContainer({
  username,
}: {
  username: string;
}) {
  const query = useDeveloper(username);

  if (query.isPending) {
    return <LoadingState />;
  }

  if (query.isError) {
    return (
      <ErrorState
        message={query.error.message}
      />
    );
  }

  return (
    <DeveloperProfile
      developer={query.data}
    />
  );
}
```

### Presentation component

```tsx
function DeveloperProfile({
  developer,
}: {
  developer: Developer;
}) {
  return (
    <article>
      <h2>{developer.username}</h2>
      <p>{developer.bio}</p>
    </article>
  );
}
```

DeveloperContainer coordinates data fetching and request state.

DeveloperProfile displays data.

This pattern remains useful, although custom Hooks allow developers to separate behavior without always creating additional container components.

A presentation component can still contain local UI state when that state belongs to its presentation responsibility.

---

## 40. Higher-Order Components

A higher-order component is a function that receives a component and returns an enhanced component.

```tsx
import type { ComponentType } from "react";

function withBorder<P extends object>(
  Component: ComponentType<P>
) {
  function WithBorder(props: P) {
    return (
      <div className="rounded-lg border p-4">
        <Component {...props} />
      </div>
    );
  }

  return WithBorder;
}
```

Usage:

```tsx
const BorderedRepositoryCard =
  withBorder(RepositoryCard);
```

```tsx
<BorderedRepositoryCard
  repository={repository}
/>
```

This pattern demonstrates:

- Higher-order functions.
- Generics.
- Component transformation.
- Composition.

Higher-order components remain relevant in existing React codebases.

Custom Hooks and ordinary component composition are often simpler for new implementations.

Do not create enhanced component types inside another component's render function because doing so can create a new component identity on every render.

---

## 41. Component Identity and State Preservation

React associates state with a component's position, type and key in the rendered tree.

Consider:

```tsx
function Dashboard() {
  return <RepositoryFilters />;
}
```

If RepositoryFilters remains the same component type at the same relevant tree position, React can preserve its state across renders.

Changing the component type can reset state.

```tsx
function Dashboard({
  showAdvanced,
}: {
  showAdvanced: boolean;
}) {
  return showAdvanced
    ? <AdvancedFilters />
    : <BasicFilters />;
}
```

AdvancedFilters and BasicFilters are different component types.

Switching between them replaces the corresponding subtree.

This can reset local state and run Effect cleanup functions.

---

## 42. Avoid Defining Components Inside Components

Incorrect:

```tsx
function Dashboard() {
  function SearchPanel() {
    const [search, setSearch] = useState("");

    return (
      <input
        value={search}
        onChange={(event) =>
          setSearch(event.target.value)
        }
      />
    );
  }

  return <SearchPanel />;
}
```

Every execution of Dashboard creates a new SearchPanel function.

React can interpret this as a different component type and remount the subtree.

Consequences may include:

- Lost input state.
- Lost focus.
- Repeated Effect setup.
- Repeated Effect cleanup.
- Unnecessary mounting work.

Prefer defining the component at module scope:

```tsx
function SearchPanel() {
  const [search, setSearch] = useState("");

  return (
    <input
      value={search}
      onChange={(event) =>
        setSearch(event.target.value)
      }
    />
  );
}

function Dashboard() {
  return <SearchPanel />;
}
```

Component identity is different from ordinary function reference optimization.

Do not use useMemo as a substitute for correct component placement.

---

## 43. Using Keys to Reset State Intentionally

Keys can distinguish component identities.

```tsx
function DeveloperDashboard({
  username,
}: {
  username: string;
}) {
  return (
    <DeveloperDetails
      key={username}
      username={username}
    />
  );
}
```

When username changes, the key changes.

React replaces the previous DeveloperDetails instance with a new instance.

This can intentionally reset local state associated with the previous developer.

However, changing keys also causes:

- Subtree unmounting.
- Effect cleanup.
- State destruction.
- New component mounting.

Use keys to express meaningful identity, not as a general workaround for state synchronization problems.

Never generate a random key during every render unless intentional remounting is specifically required.

---

## 44. Composition and Effect Cleanup

Consider a component that subscribes to an external system.

```tsx
function DeveloperActivity({
  username,
}: {
  username: string;
}) {
  useEffect(() => {
    const subscription =
      subscribeToActivity(username);

    return () => {
      subscription.unsubscribe();
    };
  }, [username]);

  return <ActivityFeed />;
}
```

If a parent conditionally renders DeveloperActivity:

```tsx
{showActivity && (
  <DeveloperActivity username={username} />
)}
```

Turning showActivity off unmounts the component.

React runs its Effect cleanup.

Turning showActivity on mounts a new instance.

Composition decisions therefore affect:

- Component lifecycles.
- State preservation.
- Subscriptions.
- Timers.
- Network-related behavior.

Component architecture is not merely about arranging JSX.

---

## 45. Hiding vs Unmounting Components

These implementations have different behavior.

### Conditional rendering

```tsx
{isOpen && <DeveloperDetails />}
```

When isOpen becomes false, DeveloperDetails unmounts.

Its local state is destroyed and Effect cleanup runs.

### Hiding mounted content

```tsx
<div hidden={!isOpen}>
  <DeveloperDetails />
</div>
```

DeveloperDetails remains mounted.

Its state is generally preserved, and its Effects continue according to their dependencies.

| Characteristic | Conditional Rendering | Hidden Content |
|---|---|---|
| Component remains mounted | No | Yes |
| Local state preserved | No | Generally yes |
| Unmount cleanup runs | Yes | No |
| Subtree can continue background work | No longer mounted | Yes |
| Reopening | New instance | Existing instance |

Choose according to the desired lifecycle and accessibility behavior.

---

## 46. Composition and Memoization

Composition can improve rendering behavior without requiring manual memoization everywhere.

Consider:

```tsx
function Dashboard() {
  const [isExpanded, setIsExpanded] =
    useState(false);

  return (
    <>
      <button
        onClick={() =>
          setIsExpanded((previous) => !previous)
        }
      >
        Toggle
      </button>

      <ExpensiveRepositoryList />

      {isExpanded && <FilterPanel />}
    </>
  );
}
```

Updating isExpanded causes Dashboard to render again.

ExpensiveRepositoryList may also render.

A different composition structure:

```tsx
function ExpandablePanel({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isExpanded, setIsExpanded] =
    useState(false);

  return (
    <>
      <button
        onClick={() =>
          setIsExpanded((previous) => !previous)
        }
      >
        Toggle
      </button>

      {children}

      {isExpanded && <FilterPanel />}
    </>
  );
}
```

Usage:

```tsx
function Dashboard() {
  return (
    <ExpandablePanel>
      <ExpensiveRepositoryList />
    </ExpandablePanel>
  );
}
```

The frequently changing state now belongs to ExpandablePanel.

When only ExpandablePanel updates its state, React can reuse the children element supplied by Dashboard.

ExpensiveRepositoryList may avoid rendering when its own state, context and relevant inputs have not changed.

This demonstrates how state ownership and composition can reduce rendering work before introducing manual memoization.

---

## 47. Composition Does Not Automatically Prevent Rendering

Passing content through children does not guarantee that the child will never render again.

For example:

```tsx
function Dashboard() {
  const [search, setSearch] = useState("");

  return (
    <Panel>
      <RepositoryList search={search} />
    </Panel>
  );
}
```

When Dashboard renders, it creates a new RepositoryList element.

RepositoryList may render again.

The children composition optimization is particularly useful when:

- State is localized inside the wrapper.
- The parent supplying children does not render again.
- The child has no independent update requiring rendering.

Use profiling to evaluate actual rendering behavior.

---

## 48. Composition and Referential Equality

React elements are JavaScript objects.

```tsx
const first = <RepositoryList />;
const second = <RepositoryList />;

Object.is(first, second); // false
```

Each JSX expression creates an element description.

This does not mean React necessarily remounts the component.

React uses component type, key and tree position to determine identity and state preservation.

Distinguish between:

- Element object identity.
- Component type identity.
- Component instance state.
- Prop reference equality.

These concepts are related but not interchangeable.

A new element object can describe the same component type at the same position.

---

## 49. Composition and React.memo

Consider:

```tsx
const Panel = memo(function Panel({
  children,
}: {
  children: React.ReactNode;
}) {
  return <section>{children}</section>;
});
```

Usage:

```tsx
function Dashboard() {
  return (
    <Panel>
      <RepositoryList />
    </Panel>
  );
}
```

When Dashboard renders, the children prop may receive a new React element object.

This can prevent React.memo from skipping Panel's render through its default prop comparison.

Possible responses include:

- Accepting the inexpensive render.
- Colocating state more appropriately.
- Restructuring component boundaries.
- Memoizing relevant values when profiling justifies it.

Do not memoize every JSX element merely to make React.memo effective.

---

## 50. Next.js Server and Client Components

Next.js App Router supports both Server Components and Client Components.

Server Components are useful for:

- Server-side data access.
- Accessing server-only modules.
- Keeping secrets on the server.
- Performing server-side transformations.
- Rendering content without shipping the component implementation to the browser.

Client Components are necessary for features such as:

- React state Hooks.
- Effect Hooks.
- Browser APIs.
- Interactive event handlers.
- Client-side Context providers.

The "use client" directive establishes a client module boundary.

Modules imported through that boundary become part of the client module graph unless handled through a supported server reference mechanism.

Client Components may also be pre-rendered on the server for the initial page response.

Therefore, Client Component does not mean that its code executes exclusively in the browser.

---

## 51. The Server and Client Composition Rule

The important architectural rule is:

> A Client Component should not directly import a Server Component that needs to remain server-only.

Instead:

> A Server Component can pass server-rendered content into a Client Component through children or another renderable prop.

This distinction is fundamental to Next.js composition.

The following sections demonstrate why.

---

## 52. Incorrect Server and Client Composition

Consider a server-only component:

```tsx
// developer-insights.tsx

import "server-only";

import {
  getDeveloperInsights,
} from "@/lib/server/developers";

export async function DeveloperInsights() {
  const insights = await getDeveloperInsights();

  return (
    <section>
      <h2>Developer Insights</h2>
      <p>Total stars: {insights.totalStars}</p>
    </section>
  );
}
```

Incorrect Client Component:

```tsx
// developer-dashboard.tsx

"use client";

import { useState } from "react";

import {
  DeveloperInsights,
} from "./developer-insights";

export function DeveloperDashboard() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <>
      <button
        onClick={() =>
          setIsOpen((previous) => !previous)
        }
      >
        Toggle Insights
      </button>

      {isOpen && <DeveloperInsights />}
    </>
  );
}
```

The Client Component directly imports a server-only module.

This violates the intended module boundary.

The server-only marker helps Next.js detect inappropriate imports.

A component without a server-only restriction may instead become part of the client module graph when imported through a Client Component. It does not retain Server Component semantics merely because it was originally written without "use client".

---

## 53. Correct Server and Client Composition

Create a Client Component that receives content.

```tsx
// developer-dashboard.tsx

"use client";

import { useState } from "react";

import type { ReactNode } from "react";

interface DeveloperDashboardProps {
  children: ReactNode;
}

export function DeveloperDashboard({
  children,
}: DeveloperDashboardProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() =>
          setIsOpen((previous) => !previous)
        }
      >
        Toggle Insights
      </button>

      {isOpen && children}
    </section>
  );
}
```

The Server Component coordinates composition:

```tsx
// page.tsx

import {
  DeveloperDashboard,
} from "./developer-dashboard";

import {
  DeveloperInsights,
} from "./developer-insights";

export default function DeveloperPage() {
  return (
    <DeveloperDashboard>
      <DeveloperInsights />
    </DeveloperDashboard>
  );
}
```

DeveloperPage imports both components.

DeveloperDashboard receives the server-rendered content.

DeveloperDashboard does not import DeveloperInsights.

The server-only implementation remains on the server.

---

## 54. Server and Client Module Graphs

The module import graph and the rendered component tree are different structures.

### Module import graph

```text
DeveloperPage (Server)
├── DeveloperDashboard (Client)
└── DeveloperInsights (Server)
    └── Server-only service
```

DeveloperDashboard does not import DeveloperInsights.

### Rendered component tree

```text
DeveloperPage
└── DeveloperDashboard
    └── DeveloperInsights
```

DeveloperInsights appears inside DeveloperDashboard in the rendered tree.

However, it was supplied by the Server Component parent.

Visual nesting does not determine the module import boundary.

This is one of the most important distinctions in React Server Component architecture.

---

## 55. Passing Server Content Through Named Slots

Server-rendered content can also be supplied through named props.

Client Component:

```tsx
"use client";

import type { ReactNode } from "react";

interface DashboardShellProps {
  summary: ReactNode;
  insights: ReactNode;
  children: ReactNode;
}

export function DashboardShell({
  summary,
  insights,
  children,
}: DashboardShellProps) {
  return (
    <div className="space-y-6">
      <section>{summary}</section>
      <section>{insights}</section>
      <main>{children}</main>
    </div>
  );
}
```

Server Component:

```tsx
export default function DeveloperPage() {
  return (
    <DashboardShell
      summary={<DeveloperSummary />}
      insights={<DeveloperInsights />}
    >
      <DeveloperExplorer />
    </DashboardShell>
  );
}
```

DashboardShell does not need to import the server implementations.

The Server Component owns the composition.

The Client Component owns the layout and any client-side interactions.

---

## 56. Server Content vs Server Component Functions

The following are different:

```tsx
<ClientShell
  content={<ServerInsights />}
/>
```

```tsx
<ClientShell
  Component={ServerInsights}
/>
```

The first passes a React element through a supported composition mechanism.

The second attempts to pass the component function itself.

Ordinary server functions and component definitions cannot generally be passed as props across the Server Component to Client Component boundary.

Server Functions marked and used through supported mechanisms are a separate capability.

Prefer passing server-rendered elements rather than server component functions.

---

## 57. Server and Client Prop Serialization

Props crossing from a Server Component to a Client Component must be supported by React's serialization mechanism.

Common supported values include:

- Strings.
- Numbers.
- Booleans.
- Plain serializable data structures.
- Supported React elements.
- Certain additional built-in types supported by React.

Ordinary functions and arbitrary class instances are not generally supported.

React's serialization format supports more than JSON alone, so describing the boundary as strictly JSON-only would be inaccurate.

Consider:

```tsx
<ClientProfile
  developer={{
    username: "octocat",
    followers: 100,
  }}
/>
```

This passes data.

The Client Component can render the data and attach its own event handlers.

Never pass secrets to a Client Component merely because the value originated on the server.

---

## 58. Client State Cannot Directly Re-execute Server Components

Consider:

```tsx
"use client";

function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() =>
          setIsOpen((previous) => !previous)
        }
      >
        Toggle
      </button>

      {isOpen && children}
    </>
  );
}
```

Changing isOpen controls whether the supplied content is displayed.

It does not directly execute the Server Component function again.

The server-rendered content may already have been produced and included in the React Server Component payload.

If new server data is required, appropriate mechanisms may include:

- Route navigation.
- router.refresh().
- Updating URL search parameters.
- Supported Server Functions.
- Fetching through a Route Handler.
- TanStack Query.

The correct mechanism depends on the feature and its data ownership.

Client-side conditional rendering is not automatically a lazy server-data-fetching mechanism.

---

## 59. Keeping Client Boundaries Small

Consider a page that contains mostly server-rendered content and one interactive control.

Avoid unnecessarily converting the entire page into a Client Component.

```tsx
// page.tsx

export default async function DeveloperPage() {
  const developer = await getDeveloper();

  return (
    <>
      <DeveloperProfile developer={developer} />

      <DeveloperStatistics
        developer={developer}
      />

      <BookmarkButton
        developerId={developer.id}
      />
    </>
  );
}
```

Only BookmarkButton may require a client boundary.

```tsx
"use client";

function BookmarkButton({
  developerId,
}: {
  developerId: number;
}) {
  const { toggleBookmark } = useBookmarks();

  return (
    <button
      type="button"
      onClick={() =>
        toggleBookmark(developerId)
      }
    >
      Bookmark
    </button>
  );
}
```

This approach can reduce the amount of component implementation code shipped to the browser.

Client boundaries should be determined by architectural responsibilities, not by the assumption that every component on an interactive page must be a Client Component.

---

## 60. Context Providers in Next.js

React Context providers that manage client state must exist within a Client Component boundary.

```tsx
"use client";

export function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      {children}
    </ThemeProvider>
  );
}
```

A Server Component layout can use the provider:

```tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
```

Passing server-rendered children through AppProviders does not automatically convert those children into Client Components.

However, Server Components cannot consume client Context state directly.

Client descendants can consume the provider's context.

This reinforces the difference between module imports and rendered composition.

---

## 61. SignalBoard: Developers Page Architecture

A possible feature architecture:

```text
DeveloperPage
├── PageHeader
└── DeveloperExplorer
    ├── DeveloperSearch
    ├── DeveloperProfile
    ├── DeveloperInsights
    └── RepositorySection
        ├── RepositoryList
        │   └── RepositoryCard
        └── PaginationControls
```

Possible responsibilities:

| Component | Responsibility |
|---|---|
| DeveloperPage | Route-level composition |
| PageHeader | Page title and description |
| DeveloperExplorer | Coordinate interactive feature state |
| DeveloperSearch | Search input and submission |
| DeveloperProfile | Display developer information |
| DeveloperInsights | Display calculated insights |
| RepositorySection | Coordinate repository request and pagination |
| RepositoryList | Render repository collection |
| RepositoryCard | Render an individual repository |
| PaginationControls | Render navigation controls |

These are illustrative architectural boundaries.

The actual SignalBoard structure should be determined by its existing implementation and feature requirements.

---

## 62. SignalBoard: Search State Composition

The Developers page distinguishes between draft input and the committed username.

```tsx
"use client";

function DeveloperExplorer() {
  const [inputValue, setInputValue] =
    useState("octocat");

  const [username, setUsername] =
    useState("octocat");

  const [page, setPage] = useState(1);

  function handleSearch() {
    const normalizedUsername =
      inputValue.trim();

    if (!normalizedUsername) {
      return;
    }

    setUsername(normalizedUsername);
    setPage(1);
  }

  return (
    <>
      <DeveloperSearch
        value={inputValue}
        onChange={setInputValue}
        onSubmit={handleSearch}
      />

      <DeveloperProfileSection
        username={username}
      />

      <RepositorySection
        username={username}
        page={page}
        onPageChange={setPage}
      />
    </>
  );
}
```

DeveloperExplorer owns the state required to coordinate the feature.

DeveloperSearch remains controlled.

RepositorySection receives the committed username and current page.

This reinforces:

- Controlled components.
- State ownership.
- Draft versus committed state.
- Event-driven state updates.
- Separation of concerns.

---

## 63. SignalBoard: Controlled Search Component

```tsx
interface DeveloperSearchProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

function DeveloperSearch({
  value,
  onChange,
  onSubmit,
}: DeveloperSearchProps) {
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label className="min-w-0 flex-1">
        <span className="mb-1 block text-sm font-medium">
          GitHub username
        </span>

        <input
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="w-full rounded-md border px-3 py-2"
        />
      </label>

      <button
        type="submit"
        disabled={!value.trim()}
        className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        Search
      </button>
    </form>
  );
}
```

DeveloperSearch does not know:

- Which API endpoint is used.
- How TanStack Query caches data.
- How pagination works.
- How developer insights are calculated.

It receives a focused component contract.

The form also supports ordinary keyboard submission.

---

## 64. SignalBoard: Repository Section

```tsx
interface RepositorySectionProps {
  username: string;
  page: number;
  onPageChange: (page: number) => void;
}

function RepositorySection({
  username,
  page,
  onPageChange,
}: RepositorySectionProps) {
  const query = useRepositories({
    username,
    page,
    limit: 10,
  });

  if (query.isPending) {
    return <LoadingState />;
  }

  if (query.isError) {
    return (
      <ErrorState
        message={query.error.message}
      />
    );
  }

  return (
    <section className="space-y-4">
      <RepositoryList
        repositories={query.data.items}
      />

      <PaginationControls
        page={page}
        hasMore={
          query.data.pagination.hasMore
        }
        onPageChange={onPageChange}
        disabled={query.isPlaceholderData}
      />
    </section>
  );
}
```

RepositorySection coordinates the repository query and its presentation.

The custom Hook owns the query implementation.

The parent owns the current page.

PaginationControls receives only the information necessary to render navigation.

The example assumes a TanStack Query v5 Hook with a compatible response structure.

---

## 65. SignalBoard: Reusable Pagination Controls

```tsx
interface PaginationControlsProps {
  page: number;
  hasMore: boolean;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

function PaginationControls({
  page,
  hasMore,
  onPageChange,
  disabled = false,
}: PaginationControlsProps) {
  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-4"
    >
      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() =>
          onPageChange(page - 1)
        }
      >
        Previous
      </button>

      <span>Page {page}</span>

      <button
        type="button"
        disabled={disabled || !hasMore}
        onClick={() =>
          onPageChange(page + 1)
        }
      >
        Next
      </button>
    </nav>
  );
}
```

PaginationControls does not need to know whether data originates from:

- GitHub.
- A database.
- Another REST API.
- A locally paginated collection.

The parent supplies pagination information.

This allows reuse without coupling the component to a particular data source.

---

## 66. SignalBoard: Technology Page Composition

The Technology page uses infinite pagination rather than Previous and Next controls.

A possible composition:

```text
TechnologyPage
├── PageHeader
└── TechnologyStories
    ├── StoryList
    │   └── StoryCard
    ├── LoadingIndicator
    └── InfiniteScrollTrigger
```

TechnologyStories coordinates the infinite query.

```tsx
function TechnologyStories() {
  const query = useStories();

  const stories =
    query.data?.pages.flatMap(
      (page) => page.items
    ) ?? [];

  if (query.isPending) {
    return <LoadingState />;
  }

  if (query.isError && !query.data) {
    return (
      <ErrorState
        message={query.error.message}
      />
    );
  }

  return (
    <>
      <StoryList stories={stories} />

      {query.isFetchNextPageError && (
        <ErrorState
          message="Unable to load more stories."
        />
      )}

      <InfiniteScrollTrigger
        enabled={
          query.hasNextPage &&
          !query.isFetching
        }
        onLoadMore={() => {
          void query.fetchNextPage();
        }}
      />

      {query.isFetchingNextPage && (
        <LoadingIndicator />
      )}
    </>
  );
}
```

InfiniteScrollTrigger is responsible for detecting when additional content should be loaded.

Its implementation must manage observer setup, cleanup and repeated trigger behavior correctly.

StoryList does not need to know how infinite pagination is implemented.

The Technology page and Developers page can share presentation components without being forced to share the same pagination strategy.

---

## 67. SignalBoard: Generic Data Display

A reusable collection component can support different feature-specific renderers.

```tsx
interface CollectionProps<T> {
  items: readonly T[];
  getKey: (item: T) => React.Key;
  renderItem: (item: T) => React.ReactNode;
  emptyState?: React.ReactNode;
}

function Collection<T>({
  items,
  getKey,
  renderItem,
  emptyState,
}: CollectionProps<T>) {
  if (items.length === 0) {
    return (
      <>
        {emptyState ?? <p>No results found.</p>}
      </>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((item) => (
        <li
          key={getKey(item)}
          className="min-w-0"
        >
          {renderItem(item)}
        </li>
      ))}
    </ul>
  );
}
```

Developers usage:

```tsx
<Collection
  items={repositories}
  getKey={(repository) => repository.id}
  renderItem={(repository) => (
    <RepositoryCard
      repository={repository}
    />
  )}
  emptyState={<EmptyRepositories />}
/>
```

Locations usage:

```tsx
<Collection
  items={locations}
  getKey={(location) => location.id}
  renderItem={(location) => (
    <LocationCard location={location} />
  )}
  emptyState={<EmptyLocations />}
/>
```

The generic component owns the collection structure.

The feature-specific consumer owns the rendering of individual items.

### Tailwind CSS explanation

- grid establishes a CSS Grid container.
- grid-cols-1 creates one column.
- md:grid-cols-2 creates two columns at the medium breakpoint and above.
- gap-4 establishes spacing between grid items.
- min-w-0 allows items to shrink appropriately within their grid areas.

---

## 68. Composition with Loading, Error and Empty States

A reusable component can expose slots for different request states.

```tsx
type ResourceState<T> =
  | { status: "loading" }
  | { status: "error"; error: Error }
  | { status: "success"; data: T };
```

```tsx
interface ResourceViewProps<T> {
  state: ResourceState<T>;
  loading: React.ReactNode;
  renderError: (
    error: Error
  ) => React.ReactNode;
  renderSuccess: (
    data: T
  ) => React.ReactNode;
}

function ResourceView<T>({
  state,
  loading,
  renderError,
  renderSuccess,
}: ResourceViewProps<T>) {
  switch (state.status) {
    case "loading":
      return <>{loading}</>;

    case "error":
      return <>{renderError(state.error)}</>;

    case "success":
      return <>{renderSuccess(state.data)}</>;

    default: {
      const exhaustiveCheck: never = state;

      throw new Error(
        `Unexpected state: ${exhaustiveCheck}`
      );
    }
  }
}
```

Usage:

```tsx
<ResourceView
  state={developerState}
  loading={<DeveloperSkeleton />}
  renderError={(error) => (
    <ErrorState message={error.message} />
  )}
  renderSuccess={(developer) => (
    <DeveloperProfile developer={developer} />
  )}
/>
```

This combines:

- Generics.
- Discriminated unions.
- Type narrowing.
- Exhaustive checking.
- Render props.
- Component composition.

This simplified state model does not represent every TanStack Query state, such as background refetching with existing data.

Do not discard useful query-state distinctions merely to fit a generic abstraction.

---

## 69. Composition with Suspense

Suspense allows a component tree to provide fallback content when a descendant suspends through a supported mechanism.

```tsx
import { Suspense } from "react";

export default function DeveloperPage() {
  return (
    <>
      <PageHeader title="Developers" />

      <Suspense fallback={<InsightsSkeleton />}>
        <DeveloperInsights />
      </Suspense>

      <Suspense fallback={<ActivitySkeleton />}>
        <DeveloperActivity />
      </Suspense>
    </>
  );
}
```

Independent Suspense boundaries can allow separate sections to reveal content at different times.

Suspense does not automatically detect ordinary fetching performed inside useEffect.

It requires a Suspense-enabled data source, lazy component or another supported suspension mechanism.

In Next.js, asynchronous Server Components can participate in streaming through Suspense boundaries.

---

## 70. Composition with Error Boundaries

Error boundaries isolate rendering failures within a component subtree.

Conceptual usage:

```tsx
<ErrorBoundary fallback={<FeatureError />}>
  <DeveloperExplorer />
</ErrorBoundary>
```

An error boundary can prevent a failure in one feature from replacing unrelated parts of the application.

Traditional React error boundaries use class components internally, although frameworks and libraries provide reusable abstractions.

Error boundaries do not automatically catch every error, including ordinary errors from event handlers or arbitrary asynchronous callbacks.

Next.js provides route-segment error boundaries through its error.tsx file convention.

Composition helps determine how much of the application is affected when a failure occurs.

---

## 71. Accessibility and Component Composition

Reusable components should preserve semantic HTML and accessibility requirements.

Incorrect:

```tsx
<div onClick={handleSearch}>
  Search
</div>
```

Prefer:

```tsx
<button
  type="button"
  onClick={handleSearch}
>
  Search
</button>
```

A native button provides built-in keyboard and accessibility behavior.

Composition should also avoid invalid nested interactive elements.

Incorrect:

```tsx
<button>
  <BookmarkButton />
</button>
```

If BookmarkButton renders another button, the resulting HTML is invalid.

Reusable components should establish clear expectations about the elements they render and the content they accept.

---

## 72. Forwarding Native Element Props

A reusable component can preserve the native properties of its underlying element.

```tsx
import type {
  ComponentPropsWithoutRef,
} from "react";

type ButtonProps =
  ComponentPropsWithoutRef<"button"> & {
    variant?: "primary" | "secondary";
  };
```

Implementation:

```tsx
function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const variants = {
    primary: "bg-blue-600 text-white",
    secondary: "border bg-white text-slate-900",
  } satisfies Record<
    NonNullable<ButtonProps["variant"]>,
    string
  >;

  return (
    <button
      {...props}
      type={type}
      className={[
        "rounded-md px-4 py-2",
        "disabled:opacity-50",
        variants[variant],
        className,
      ].join(" ")}
    />
  );
}
```

Usage:

```tsx
<Button
  variant="primary"
  disabled={isSaving}
  aria-label="Save bookmark"
  onClick={handleSave}
>
  Save
</Button>
```

The component preserves native button capabilities while adding a design-system variant.

This reinforces:

- TypeScript utility types.
- Intersection types.
- Record.
- NonNullable.
- satisfies.
- Rest and spread syntax.
- Tailwind CSS composition.

If conflicting Tailwind utility classes must be supported, use an intentional class-merging strategy rather than assuming class-string order always determines the winning style.

---

## 73. Ref Forwarding and Component APIs

Some reusable components need to expose a reference to their underlying DOM element.

Examples include:

- Input focus.
- Scrolling.
- Element measurement.
- Integration with external libraries.

In React 19, function components can receive ref as a prop.

```tsx
import type {
  ComponentPropsWithRef,
} from "react";

type InputProps =
  ComponentPropsWithRef<"input">;

function Input({
  ref,
  ...props
}: InputProps) {
  return (
    <input
      {...props}
      ref={ref}
    />
  );
}
```

Usage:

```tsx
const inputRef =
  useRef<HTMLInputElement>(null);

<Input ref={inputRef} />

<button
  onClick={() =>
    inputRef.current?.focus()
  }
>
  Focus Input
</button>
```

React 18 and earlier commonly require forwardRef for this pattern.

Check the installed React version before selecting the implementation.

Refs should expose necessary imperative capabilities without unnecessarily exposing internal implementation details.

---

## 74. Polymorphic Components

A polymorphic component allows consumers to customize the underlying element or component type.

Conceptual usage:

```tsx
<Box as="section">
  Content
</Box>
```

```tsx
<Box as="article">
  Content
</Box>
```

A simplified implementation:

```tsx
type BoxProps = {
  as?: "div" | "section" | "article";
  children: React.ReactNode;
  className?: string;
};

function Box({
  as: Component = "div",
  children,
  className,
}: BoxProps) {
  return (
    <Component className={className}>
      {children}
    </Component>
  );
}
```

This intentionally supports a limited set of elements.

More advanced polymorphic APIs can use ElementType, generics and native prop inference.

Such APIs introduce additional TypeScript complexity and accessibility considerations.

Prefer a focused API unless broader polymorphism provides a meaningful benefit.

---

## 75. Composition and Dependency Inversion

Dependency inversion encourages higher-level abstractions to avoid unnecessary dependence on concrete implementations.

Consider a reusable list:

```tsx
function RepositoryList({
  repositories,
}: {
  repositories: Repository[];
}) {
  return (
    <ul>
      {repositories.map((repository) => (
        <li key={repository.id}>
          <RepositoryCard
            repository={repository}
          />
        </li>
      ))}
    </ul>
  );
}
```

RepositoryList depends directly on RepositoryCard.

This is perfectly acceptable when the list has one clear feature-specific purpose.

If multiple rendering strategies are required, the dependency can be supplied by the consumer.

```tsx
function RepositoryList({
  repositories,
  renderRepository,
}: {
  repositories: Repository[];

  renderRepository: (
    repository: Repository
  ) => React.ReactNode;
}) {
  return (
    <ul>
      {repositories.map((repository) => (
        <li key={repository.id}>
          {renderRepository(repository)}
        </li>
      ))}
    </ul>
  );
}
```

The component now depends on a rendering contract rather than a specific renderer.

This is useful when variability is a genuine requirement.

Do not introduce abstraction merely to eliminate every concrete dependency.

---

## 76. Common Anti-Patterns

### 76.1 God Components

A single component handles too many unrelated responsibilities.

Extract meaningful feature, behavior and presentation boundaries.

### 76.2 Excessive Component Fragmentation

Every small JSX element becomes a separate component.

This can make code harder to navigate without providing meaningful reuse or isolation.

### 76.3 Boolean Prop Explosion

A component accumulates numerous flags controlling unrelated behavior.

Consider explicit variants or composable slots.

### 76.4 Duplicated State

Parent and child independently store the same source of truth.

Establish clear ownership.

### 76.5 Unnecessary Context

Context is introduced for information that can be passed through a few straightforward props.

Prefer explicit dependencies when practical.

### 76.6 Nested Component Definitions

Components are defined inside rendering functions.

This can cause remounting and state resets.

### 76.7 Unstable Keys

Random or frequently changing keys cause unintended remounting.

Use meaningful, stable identity.

### 76.8 Excessive Memoization

Every component and callback is memoized without profiling.

Improve architecture before introducing unnecessary optimizations.

### 76.9 Incorrect Server Imports

A Client Component imports a server-only implementation.

Compose server-rendered elements from a Server Component parent.

### 76.10 Overly Generic Abstractions

A reusable component attempts to support every imaginable use case.

Design around demonstrated requirements.

### 76.11 Leaking Implementation Details

Consumers must understand internal component state or internal DOM structure to use a component correctly.

Provide a clear, intentional public contract.

### 76.12 Invalid HTML Composition

Reusable components produce nested buttons or other invalid element relationships.

Preserve semantic and accessible HTML.

---

## 77. Debugging Component Composition

When a composed component behaves unexpectedly, investigate:

1. Which component owns the relevant state?
2. Is the state duplicated elsewhere?
3. Which component receives the props?
4. Which component renders the content?
5. Is a component being remounted?
6. Are component keys changing?
7. Is a component defined inside another component?
8. Is Context being consumed from the correct provider?
9. Are Effect cleanup functions running?
10. Are props or callbacks unexpectedly changing references?
11. Is a Client Component importing server-only code?
12. Is a server-rendered element being passed through a supported slot?
13. Is the resulting HTML semantically valid?

Use React DevTools to inspect:

- Component hierarchy.
- Props.
- State.
- Context.
- Rendering behavior.

Use browser developer tools to inspect:

- Actual DOM structure.
- Accessibility attributes.
- Event behavior.
- Layout and overflow.

Use IDE breakpoints to observe:

- Parent rendering.
- Child rendering.
- Event handlers.
- State updates.
- Effect setup and cleanup.

Server-side breakpoints and browser-side breakpoints may require different debugging configurations in Next.js.

---

## 78. Testing Composed Components

Component tests should focus on public behavior.

Example using React Testing Library and Vitest:

```tsx
import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  PaginationControls,
} from "./pagination-controls";

describe("PaginationControls", () => {
  it("requests the next page", async () => {
    const user = userEvent.setup();

    const onPageChange = vi.fn();

    render(
      <PaginationControls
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

  it("disables Previous on the first page", () => {
    render(
      <PaginationControls
        page={1}
        hasMore={true}
        onPageChange={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Previous",
      })
    ).toBeDisabled();
  });

  it("disables Next when no pages remain", () => {
    render(
      <PaginationControls
        page={3}
        hasMore={false}
        onPageChange={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Next",
      })
    ).toBeDisabled();
  });
});
```

These tests verify the public component contract.

They do not depend on GitHub API responses or internal implementation details.

React Testing Library requires an appropriate DOM test environment, such as jsdom.

The toBeDisabled matcher requires jest-dom integration with Vitest.

---

## 79. Testing Compound Components

```tsx
describe("Accordion", () => {
  it("expands and collapses its content", async () => {
    const user = userEvent.setup();

    render(
      <Accordion>
        <Accordion.Trigger>
          Repository Insights
        </Accordion.Trigger>

        <Accordion.Content>
          Total stars: 100
        </Accordion.Content>
      </Accordion>
    );

    const trigger = screen.getByRole(
      "button",
      {
        name: "Repository Insights",
      }
    );

    const content = screen.getByText(
      "Total stars: 100"
    );

    expect(trigger).toHaveAttribute(
      "aria-expanded",
      "false"
    );

    expect(content).not.toBeVisible();

    await user.click(trigger);

    expect(trigger).toHaveAttribute(
      "aria-expanded",
      "true"
    );

    expect(content).toBeVisible();

    await user.click(trigger);

    expect(content).not.toBeVisible();
  });
});
```

This test verifies:

- Coordination between compound components.
- Shared state behavior.
- Content visibility.
- Accessibility state.

It does not inspect the internal Context implementation.

The test assumes the same React Testing Library, user-event, Vitest and jest-dom setup as the previous example.

---

## 80. Testing Generic Component Contracts

TypeScript component contracts can also be tested at compile time.

```tsx
type SearchAction =
  | {
      kind: "button";
      onClick: () => void;
      href?: never;
    }
  | {
      kind: "link";
      href: string;
      onClick?: never;
    };

const validAction: SearchAction = {
  kind: "link",
  href: "/developers",
};

// @ts-expect-error A link cannot receive onClick.
const invalidAction: SearchAction = {
  kind: "link",
  href: "/developers",
  onClick: () => {},
};
```

Run TypeScript checking:

```bash
npx tsc --noEmit
```

The expected error verifies that invalid prop combinations are rejected.

Runtime tests and compile-time tests serve different purposes.

TypeScript checking does not verify actual rendered behavior.

Runtime tests do not automatically verify every type-level contract.

---

## 81. Testing Server and Client Boundaries

Server and Client Component boundaries require appropriate integration verification.

Useful checks include:

- TypeScript checking.
- Next.js production builds.
- Route-level integration tests.
- Browser-based end-to-end tests.
- Verifying that server-only imports are not included in client modules.
- Verifying that interactive Client Components work with server-rendered slots.

A successful TypeScript check alone does not prove that every Next.js server-client boundary is valid.

Run the project's production build to detect framework-specific integration problems.

---

## 82. Performance Considerations

Composition can affect performance through:

- State placement.
- Rendering boundaries.
- Context update frequency.
- Component identity.
- Mounting and unmounting.
- Effect lifecycle behavior.
- Client bundle size.
- Server rendering and streaming.

However, creating more components does not automatically improve performance.

Additional abstraction may introduce:

- More component boundaries.
- More Context consumers.
- More prop comparisons.
- More complex dependency relationships.
- Additional implementation complexity.

Measure representative workloads.

Prefer architectural clarity before introducing performance optimizations.

---

## 83. Senior Engineering Decision Guide

When designing a component, ask:

### What is its responsibility?

Can its purpose be described clearly?

### Who owns the state?

Does the component need local state, controlled state or shared state?

### Is the value derived?

Can it be calculated instead of stored?

### Does the component own behavior or presentation?

Would a custom Hook provide a better behavioral abstraction?

### Does the consumer need structural customization?

Would children, named slots or render props be appropriate?

### Are several components coordinating around shared behavior?

Would a compound component API be useful?

### Does the feature require Context?

Can ordinary props or composition solve the problem more simply?

### Does the component require browser interactivity?

Does it need a Client Component boundary?

### Does it access server-only resources?

Should the implementation remain on the server?

### Is performance a demonstrated concern?

Have state placement and component architecture been evaluated before adding memoization?

### Is the component accessible?

Does it preserve semantic HTML, keyboard interaction and appropriate accessibility relationships?

---

## 84. Component Composition Decision Table

| Requirement | Preferred Starting Point |
|---|---|
| Wrap arbitrary content | children |
| Multiple customizable content regions | Named slots |
| Delegate item rendering | Render props |
| Reuse stateful behavior | Custom Hook |
| Coordinate related UI components | Compound components |
| Share state between siblings | Lift state to a common owner |
| Keep independent state local | State colocation |
| Share information across a subtree | Context |
| Customize simple visual variations | Variant props |
| Prevent invalid prop combinations | Discriminated unions |
| Preserve native element capabilities | Native prop types |
| Customize underlying element type | Polymorphic component |
| Reset state for a new entity | Meaningful key |
| Preserve state while hiding content | Keep the subtree mounted |
| Reduce unnecessary rendering | State placement and composition |
| Optimize measured rendering costs | Memoization |
| Display server content inside a client shell | Server-rendered children or slots |
| Access server-only data | Server Component or server module |
| Isolate loading behavior | Suspense boundary |
| Isolate rendering failures | Error boundary |

---

## 85. Interview Questions and Answers

### 85.1 What is component composition?

Component composition is the process of constructing larger interfaces by combining smaller, focused components.

### 85.2 Why does React favor composition over inheritance?

Composition allows behavior and presentation to be combined flexibly without requiring tightly coupled inheritance hierarchies.

### 85.3 What is the children prop?

The children prop allows a component to receive nested renderable content from its consumer.

### 85.4 What are named slots?

Named slots are props that allow consumers to supply content for multiple independent regions of a component.

### 85.5 What is a render prop?

A render prop is a function prop that receives information and returns renderable content.

### 85.6 What is a compound component?

A compound component is a collection of related components that coordinate shared behavior through a common API.

### 85.7 How do compound components commonly share state?

They commonly use Context, although other coordination mechanisms are possible.

### 85.8 What is a headless component?

A headless component provides behavior while allowing the consumer to control visual presentation.

### 85.9 What is the difference between component composition and custom Hooks?

Component composition combines UI and component boundaries. Custom Hooks reuse stateful logic without requiring an additional component boundary.

### 85.10 What is lifting state up?

Moving shared state to an appropriate common ancestor so multiple components can coordinate around one source of truth.

### 85.11 What is state colocation?

Keeping state close to the components that actually require it.

### 85.12 Is prop drilling always a problem?

No. Explicit props are often simple, predictable and easy to test. Prop drilling becomes problematic when unnecessary forwarding creates significant coupling.

### 85.13 Can composition reduce prop drilling?

Yes. Passing already constructed content through children or named slots can remove the need for intermediate components to forward unrelated props.

### 85.14 Why should components not be defined inside other components?

A new component type can be created on each render, causing React to remount the subtree and reset its state.

### 85.15 How do keys affect component state?

Keys help React distinguish component identities. Changing a key can intentionally reset the associated subtree.

### 85.16 What is the difference between hiding and unmounting a component?

Hiding can preserve the mounted component and its state. Unmounting destroys its local state and runs Effect cleanup.

### 85.17 How can composition improve performance?

Appropriate state placement and component boundaries can reduce unnecessary rendering and limit the amount of work affected by updates.

### 85.18 Does passing children automatically prevent child rendering?

No. It can help React reuse unchanged child elements during localized updates, but it does not prevent every possible render.

### 85.19 What is the difference between ReactNode and ComponentType?

ReactNode represents renderable content. ComponentType represents a component definition.

### 85.20 Can a Client Component directly import a server-only component?

No. That would violate the server-client module boundary.

### 85.21 Can a Server Component be displayed inside a Client Component?

Yes. A Server Component parent can pass server-rendered content into a Client Component through children or another supported renderable prop.

### 85.22 Does passing server-rendered children into a Client Component convert them into Client Components?

No. The module import graph determines the client boundary, not visual nesting alone.

### 85.23 Does updating client state automatically execute a nested Server Component again?

No. Client state updates can change how previously supplied server-rendered content is displayed, but new server execution requires an appropriate server interaction or navigation mechanism.

### 85.24 Can a Server Component consume client Context?

No. Client Context is consumed by Client Components within the provider's subtree.

### 85.25 What is the difference between a controlled and uncontrolled reusable component?

A controlled component receives its relevant state from a parent. An uncontrolled component manages that state internally.

### 85.26 How can TypeScript improve component API design?

Generics, utility types, discriminated unions and exhaustive checking can create reusable contracts and prevent invalid prop combinations.

### 85.27 What is a higher-order component?

A higher-order component is a function that receives a component and returns an enhanced component.

### 85.28 When should a component be extracted?

When extraction creates a meaningful responsibility, reusable interface, independent state boundary, testable unit or clearer architecture.

### 85.29 What is the danger of excessive abstraction?

It can increase implementation complexity, obscure data flow and make simple features harder to understand and maintain.

### 85.30 What is the most important principle of component composition?

Establish clear responsibilities and ownership while allowing components to cooperate through predictable, focused contracts.

---

## 86. Practical Exercises

### Exercise 1 — Basic Composition

Create a reusable Card component that accepts children.

Use it to render:

- Developer information.
- Repository information.
- Location information.

Ensure Card contains no feature-specific business logic.

### Exercise 2 — Named Slots

Create a DashboardLayout component supporting:

- header
- sidebar
- children
- footer

Use Tailwind CSS to implement the layout.

Explain the responsibilities of flex-1, shrink-0 and min-w-0.

### Exercise 3 — Optional Slots

Create a PageHeader component that accepts:

- title
- description
- actions

Make description and actions optional.

Render different action components on different pages.

### Exercise 4 — Generic Collection

Implement a generic Collection<T> component.

Require:

- items
- getKey
- renderItem

Use the same component to render repositories and locations.

### Exercise 5 — Render Props

Create a Toggle component using a render prop.

Allow the consumer to determine the button and content presentation.

### Exercise 6 — Custom Hook Refactoring

Refactor the Toggle component's behavior into a useToggle custom Hook.

Compare the render prop and custom Hook implementations.

Explain when each would be preferable.

### Exercise 7 — Compound Components

Implement the Accordion example.

Verify that Accordion.Trigger and Accordion.Content share the same state.

Attempt to use Accordion.Trigger outside Accordion and observe the runtime error.

### Exercise 8 — Controlled and Uncontrolled APIs

Extend a disclosure component to support:

- open
- defaultOpen
- onOpenChange

Use TypeScript to prevent conflicting prop combinations.

### Exercise 9 — State Ownership

Create a dashboard with:

- Search input.
- Repository list.
- Pagination controls.

Determine which state belongs to each component and which state belongs to the common parent.

### Exercise 10 — Component Identity

Define a component inside another component.

Add local input state.

Trigger a parent update and observe the behavior.

Move the nested component to module scope and explain the difference.

### Exercise 11 — Intentional State Reset

Create a developer details component containing local state.

Render it with a username-based key.

Change the username and observe which state is reset.

### Exercise 12 — Effect Cleanup

Create a child component containing an interval.

Add a parent button that conditionally mounts and unmounts the child.

Verify that the interval is cleared during unmounting.

Compare the behavior with keeping the child mounted using hidden.

### Exercise 13 — Composition Before Memoization

Create a dashboard with an expensive child component and frequently changing UI state.

First measure rendering behavior.

Then move the UI state into a smaller wrapper that accepts children.

Compare the rendering behavior before introducing React.memo.

### Exercise 14 — Server and Client Composition

Create a Server Component that retrieves server-only data.

Create an interactive Client Component that accepts children.

Compose them from a Server Component page.

Verify that the Client Component does not import the server-only module.

### Exercise 15 — Server Content and Client State

Extend Exercise 14 with a button that hides and shows the server-rendered content.

Use server and browser logs to determine whether toggling the button executes the Server Component again.

Explain the observed behavior.

### Exercise 16 — Testing Composition

Write tests for PaginationControls covering:

- Previous button behavior.
- Next button behavior.
- Disabled states.
- Correct callback arguments.

### Exercise 17 — Accessibility

Inspect the rendered HTML of a reusable Card containing action buttons.

Ensure that interactive elements are not incorrectly nested.

Verify keyboard navigation and accessible names.

### Exercise 18 — Architecture Review

Select one existing SignalBoard feature.

Identify:

- Component responsibilities.
- State ownership.
- Derived values.
- Custom Hooks.
- Server-only modules.
- Client boundaries.
- Reusable presentation components.
- Potential unnecessary abstractions.

Propose improvements before making implementation changes.

---

## 87. Key Takeaways

- Composition constructs complex interfaces from smaller components.
- React generally favors composition over inheritance.
- Components should have clear, meaningful responsibilities.
- children enables containment and structural reuse.
- Named slots support multiple customizable content regions.
- Render props delegate rendering decisions to consumers.
- Custom Hooks reuse stateful behavior.
- Compound components coordinate related UI responsibilities.
- Context can support shared state within a subtree.
- State ownership should remain explicit.
- Lift state only when coordination requires it.
- Colocate state when it belongs to an independent component.
- Avoid redundant derived state.
- Component identity affects state preservation.
- Changing keys can intentionally reset state.
- Mounting and unmounting affect Effect lifecycles.
- Composition can reduce rendering work before memoization is introduced.
- TypeScript can establish safe and predictable component contracts.
- Server and Client Component module boundaries must be respected.
- Server-rendered content can be passed through Client Component slots.
- Client-side state does not directly re-execute Server Components.
- Reusable components should preserve accessibility and semantic HTML.
- Good architecture balances flexibility with simplicity.

---

## 88. Related Engineering Patterns

### JavaScript

- [Closures](../javascript/closures.md)
- [Objects](../javascript/objects.md)
- [Array Transformations](../javascript/array-transformations.md)
- [Immutability](../javascript/immutability.md)
- [Pure Functions](../javascript/pure-functions.md)
- [Error Handling](../javascript/error-handling.md)

### TypeScript

- [Generics](../typescript/generics.md)
- [Discriminated Unions](../typescript/discriminated-unions.md)
- [Type Narrowing](../typescript/type-narrowing.md)
- [Utility Types](../typescript/utility-types.md)
- [Unknown and Never](../typescript/unknown-and-never.md)
- [Exhaustive Checking](../typescript/exhaustive-checking.md)
- [Compile-Time vs Runtime](../typescript/compile-time-vs-runtime.md)

### React

- [Controlled Components](controlled-components.md)
- [Derived State](derived-state.md)
- [Effect Cleanup](effect-cleanup.md)
- [Stale Closures](stale-closures.md)
- [Custom Hooks](custom-hooks.md)
- [Memoization](memoization.md)

---

## 89. Official Documentation

- [React Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [React Thinking in React](https://react.dev/learn/thinking-in-react)
- [React Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)
- [React Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
- [React Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [React createContext](https://react.dev/reference/react/createContext)
- [React useContext](https://react.dev/reference/react/useContext)
- [React Children](https://react.dev/reference/react/Children)
- [React memo](https://react.dev/reference/react/memo)
- [React Suspense](https://react.dev/reference/react/Suspense)
- [React forwardRef](https://react.dev/reference/react/forwardRef)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [TypeScript JSX](https://www.typescriptlang.org/docs/handbook/jsx.html)
- [WAI-ARIA Accordion Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)

---

## 90. Knowledge Checklist

- [ ] Understand component composition.
- [ ] Understand composition versus inheritance.
- [ ] Understand separation of concerns.
- [ ] Understand component responsibilities.
- [ ] Understand the children prop.
- [ ] Understand containment.
- [ ] Understand specialization through composition.
- [ ] Understand named and optional slots.
- [ ] Understand ReactNode and ReactElement.
- [ ] Understand ComponentType and ElementType.
- [ ] Understand component API design.
- [ ] Understand configuration versus composition.
- [ ] Understand boolean prop explosion.
- [ ] Understand discriminated union component props.
- [ ] Understand render props.
- [ ] Understand function-as-children.
- [ ] Understand headless components.
- [ ] Understand compound components.
- [ ] Understand controlled and uncontrolled component APIs.
- [ ] Understand state ownership.
- [ ] Understand lifting state up.
- [ ] Understand state colocation.
- [ ] Understand composition and derived state.
- [ ] Understand prop drilling.
- [ ] Understand Context composition.
- [ ] Understand provider composition.
- [ ] Understand composition and custom Hooks.
- [ ] Understand container and presentation components.
- [ ] Understand higher-order components.
- [ ] Understand component identity.
- [ ] Understand state preservation and resetting.
- [ ] Understand keys and intentional remounting.
- [ ] Understand composition and Effect cleanup.
- [ ] Understand hiding versus unmounting.
- [ ] Understand composition and memoization.
- [ ] Understand element identity and component identity.
- [ ] Understand Server and Client Component boundaries.
- [ ] Understand server-rendered children and slots.
- [ ] Understand module graphs versus rendered trees.
- [ ] Understand server-client prop serialization.
- [ ] Understand client state and server execution.
- [ ] Understand provider placement in Next.js.
- [ ] Understand generic collection components.
- [ ] Understand Suspense composition.
- [ ] Understand error boundary composition.
- [ ] Understand accessible component composition.
- [ ] Understand native prop forwarding.
- [ ] Understand ref forwarding.
- [ ] Understand polymorphic components.
- [ ] Understand dependency inversion.
- [ ] Understand composition anti-patterns.
- [ ] Understand testing component contracts.
- [ ] Understand composition performance considerations.
- [ ] Be able to explain component composition during an interview.
- [ ] Be able to design a maintainable React feature architecture.

---

> Senior React engineering is not simply about writing components.
> It is about designing responsibilities, state ownership,
> boundaries and contracts that allow components to work together
> predictably as an application grows.
