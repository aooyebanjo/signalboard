# SignalBoard

SignalBoard is a data-driven web application built with Next.js, React, and TypeScript that brings together information from multiple external APIs through a unified, responsive interface.

The project demonstrates modern frontend engineering practices, including typed API boundaries, server and client component composition, runtime data validation, asynchronous data fetching and caching, pagination, prefetching, reusable component architecture, responsive design, and automated testing.

## Key Features

### Technology News

Browse technology stories sourced from Hacker News through a responsive, data-driven interface.

Key capabilities include:

- Incremental, paginated story loading with TanStack Query
- Server-state management and caching with TanStack Query
- Story prefetching to improve navigation responsiveness
- Server-side API routes for external API integration
- Runtime API response validation with Zod
- Responsive story cards
- Individual story detail views
- Loading and error-state handling

### Developer Profiles

Explore GitHub developer profiles and their public repositories through an interface backed by the GitHub REST API.

Key capabilities include:

- Developer profile lookup by GitHub username
- GitHub REST API integration
- Repository browsing
- Page-by-page repository pagination
- Pagination state derived from GitHub `Link` response headers
- Typed API responses
- Runtime API response validation
- Loading and error-state handling

### Locations & Interactive Maps

The Locations feature provides geographic search and interactive map exploration using Geoapify and MapLibre GL JS.

## Features

- **Location autocomplete:** Search for cities and geographic locations using Geoapify.
- **Interactive maps:** Display selected locations with MapLibre GL JS, including markers, navigation controls, and animated map transitions.
- **Map-click selection:** Select a new geographic point directly from the map.
- **Reverse geocoding:** Resolve latitude and longitude coordinates into location information.
- **Shareable URLs:** Persist selected coordinates in the URL, allowing locations to be restored after refreshing or opening a shared link.
- **Caching:** Use TanStack Query to cache location searches and coordinate lookups, including cache seeding after autocomplete selection.
- **Loading and error handling:** Display loading indicators, accessible error messages, and retry controls when reverse geocoding fails.
- **Accessibility:** Provide keyboard-accessible autocomplete, appropriate ARIA roles, and status announcements.

### Analytics Dashboard

Explore Hacker News engagement metrics and GitHub repository statistics through an interactive analytics dashboard.

The Analytics feature combines data from the Hacker News and GitHub REST APIs, performs server-side aggregation, and presents the results through reusable metric cards and Recharts visualizations.

Key capabilities include:

- Dynamic GitHub username selection with URL-based navigation.
- Shareable URLs such as `/analytics?username=octocat`.
- Hacker News metrics, including total stories, total scores, total comments, average score, and average comments.
- GitHub repository metrics, including total repositories, stars, and forks.
- Repository programming-language distribution displayed in a horizontal bar chart.
- Hacker News average engagement displayed in a bar chart.
- Server-side aggregation and runtime validation using Zod.
- TanStack Query caching, background refresh, and manual refresh.
- Request cancellation using `AbortSignal`.
- Loading, error, empty-data, and retry states.
- Responsive layouts and accessible chart data representations.

The dashboard uses a sample of recent Hacker News top stories and retrieves GitHub repositories through paginated API requests.

Analytics are calculated from the retrieved datasets and are not intended to represent historical trends.

### Discover — Multi-Source Search

Discover provides a unified search experience across technology news,
developer profiles, and geographic locations.

#### Features

- Unified search across Hacker News, GitHub, and Geoapify.
- Debounced search input to reduce unnecessary API requests.
- URL-based search state supporting deep linking, page refreshes,
  and browser navigation.
- Category-specific filtering and pagination.
- Independent infinite queries for multi-source search results.
- Result deduplication using composite identifiers.
- TanStack Query caching, background fetching, and request cancellation.
- Runtime request and response validation using Zod.
- Server-side API adapters with normalized response contracts.
- Structured error handling for upstream failures, timeouts,
  and rate limits.
- Loading, empty, error, and recovery states.
- Automated route, component, schema, and utility tests.

#### Technical Highlights

Discover demonstrates the integration of multiple external APIs
through a controlled server-side API boundary, with independent
client-side query management and fault isolation.

Key architectural decisions include:

- Separating draft search state from committed URL state.
- Using independent queries to isolate upstream service failures.
- Normalizing external API responses into a common application contract.
- Protecting private API credentials through server-only modules.
- Implementing category-specific pagination strategies.
- Using runtime validation alongside TypeScript static type checking.

For additional implementation details, see the
[Discover Architecture Documentation](docs/features/discover.md).

### Architecture

The Locations feature follows the same layered architecture as the rest of SignalBoard:

```text
Geoapify API
    ↓
Server-only integration
    ↓
Zod response validation
    ↓
Domain model mapping
    ↓
Next.js API routes
    ↓
Client API and validation
    ↓
TanStack Query hooks
    ↓
React components and MapLibre
```

Geoapify API credentials remain on the server and are not exposed to browser-side code.

## Personal Engineering Handbook

SignalBoard also serves as a practical engineering reference
for modern front-end development and professional software
engineering practices.

The Personal Engineering Handbook documents:

- JavaScript and TypeScript concepts.
- React component, hook, and state management patterns.
- Next.js rendering, routing, and architectural patterns.
- TanStack Query caching, pagination, and asynchronous state.
- Tailwind CSS styling and responsive layouts.
- API integration, runtime validation, and resilience.
- Software architecture and design principles.
- Automated testing strategies.
- Debugging and troubleshooting experiences.
- Professional engineering workflows.
- Interview preparation and independent practice exercises.

The handbook connects engineering concepts to actual
SignalBoard implementations, automated tests, architectural
decisions, and practical professional use cases.

**[Explore the Personal Engineering Handbook](docs/handbook/README.md)**

The handbook is a living reference that evolves alongside
the SignalBoard application.

### Testing

Locations includes unit and integration tests using Vitest and React Testing Library, covering:

- Coordinate parsing and validation
- Autocomplete search and selection
- TanStack Query cache seeding
- URL synchronization and shareable links
- Map-click coordinate selection
- Location restoration from URL coordinates
- Invalid coordinate handling
- Loading and error states
- Retry behavior after reverse-geocoding failures

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Next.js 16 | Application framework, App Router, and server-side API routes |
| React 19 | Component-based user interface |
| TypeScript | Static type checking and application contracts |
| TanStack Query | Server-state management, caching, pagination, and prefetching |
| Zod | Runtime schema validation for external API data |
| Tailwind CSS 4 | Responsive, utility-first styling |
| Vitest | Unit testing |
| React Testing Library | Component testing and user-focused UI testing |
| Lucide React | UI icons |
| date-fns | Date formatting and manipulation |
| Recharts | Responsive data visualizations for analytics |

## Architecture

SignalBoard uses a feature-oriented architecture that separates application routing, shared UI, feature-specific logic, data access, runtime validation, and reusable infrastructure.

```text
signalboard/
├── app/          # Next.js routes, layouts, pages, and API route handlers
├── components/   # Shared layout and reusable UI components
├── features/     # Feature-specific application code
├── hooks/        # Shared React and data-fetching hooks
├── lib/          # Shared utilities and error-handling infrastructure
├── providers/    # Application-level React providers
└── test/         # Test configuration and shared test infrastructure

features/
├── analytics/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── schemas/
│   ├── test/
│   ├── types/
│   └── utils/
├── developers/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── schemas/
│   ├── types/
│   └── utils/
├── discover/
│   ├── api/
│   ├── components/
│   ├── errors/
│   ├── hooks/
│   ├── schemas/
│   ├── test/
│   ├── types/
│   └── utils/
├── locations/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── schemas/
│   ├── test/
│   ├── types/
│   └── utils/
└── stories/
    ├── api/
    ├── components/
    ├── schemas/
    ├── types/
    └── utils/
```

## Data & API Architecture

SignalBoard uses Next.js API route handlers as an application boundary between the browser and external services.

For example, Technology stories follow this request flow:

```text
React UI
   ↓
TanStack Query
   ↓
SignalBoard API client
   ↓
Next.js API route
   ↓
External Hacker News API
   ↓
Runtime validation and data mapping
   ↓
SignalBoard domain model
   ↓
Validated API response
   ↓
TanStack Query cache
   ↓
React UI
```

External API responses are treated as untrusted data and validated at runtime with Zod before being mapped into application-specific domain models. API responses consumed by the client are also validated before being used by the UI.

This approach keeps third-party API structures from leaking directly into presentation components and establishes clear boundaries between external data, server-side integration, client-side data access, and the user interface.

Server-only integrations are explicitly isolated from client-side code, while shared API error handling provides consistent responses for validation failures, unavailable upstream services, and unexpected errors.

### Analytics Data Pipeline

The Analytics feature uses a Next.js API route to aggregate data from two external services.

```text
Analytics Dashboard
        |
        v
useAnalytics(username)
        |
        v
TanStack Query
        |
        v
GET /api/analytics?username=octocat
        |
        +-----------------------------+
        |                             |
        v                             v
Hacker News API                 GitHub REST API
        |                             |
        v                             v
Top Stories                     Public Repositories
        |                             |
        +---------------+-------------+
                        |
                        v
               Metrics Calculation
                        |
                        v
                 Zod Validation
                        |
                        v
                AnalyticsOverview
                        |
                        v
               Recharts + Metric Cards
```

The API route fetches Hacker News stories and GitHub repositories concurrently using `Promise.all()`.

Dedicated utility functions calculate:

- Story engagement totals and averages.
- Repository totals, stars, and forks.
- Repository language distribution.

The resulting `AnalyticsOverview` object is validated with Zod before being returned to the client.

The client API validates the response again before the data reaches the dashboard.

This architecture separates external API integration, business logic, data validation, server-state management, and presentation.

## Data Fetching, Caching & Prefetching

SignalBoard uses TanStack Query to manage asynchronous server state, caching, pagination, and prefetching.

Technology stories are loaded with an infinite query. TanStack Query stores the loaded pages as part of the infinite query cache, and additional pages are requested as the user loads more stories.

Story detail navigation uses the query cache to reduce unnecessary loading. When a story is already available in the cached story list, that data can be used as the initial data for its detail query while preserving the original cache timestamp.

SignalBoard also prefetches individual story details when a user hovers over or keyboard-focuses a story link. The prefetched data is stored under the story's detail query key so it can already be available in the cache when the user navigates to the story.

```text
Story List
   │
   ├── Cached list data ──────────────┐
   │                                  ↓
   │                         Detail query initial data
   │
   └── Hover / keyboard focus
                 ↓
          Prefetch detail query
                 ↓
          TanStack Query cache
                 ↓
            Story Detail
```

These strategies allow the UI to reuse data that has already been retrieved while still allowing TanStack Query to determine when cached data should be refreshed.

### Analytics Caching and Request Cancellation

The Analytics dashboard uses TanStack Query to manage asynchronous data fetching and caching.

Each GitHub username has a separate query cache entry.

For example:

```ts
["analytics", "overview", "octocat"]
["analytics", "overview", "torvalds"]
```

The query configuration includes:

| Configuration | Value | Purpose |
| --- | --- | --- |
| `staleTime` | 5 minutes | Keeps successfully fetched analytics fresh |
| `gcTime` | 15 minutes | Retains inactive queries before garbage collection |
| `refetchOnWindowFocus` | `false` | Avoids automatic requests when returning to the browser tab |
| `retry` | Conditional | Avoids retrying known validation and missing-resource errors |

Users can manually refresh analytics without navigating away from the dashboard.

The query function also consumes the `AbortSignal` provided by TanStack Query and forwards it to the browser's `fetch()` request.

This allows obsolete client-side requests to be cancelled when the associated query is cancelled.

Client-side cancellation does not necessarily stop upstream processing already running in the Next.js API route.

## Runtime Validation & Type Safety

SignalBoard combines TypeScript with Zod to protect both compile-time and runtime data boundaries.

TypeScript provides static typing throughout the application, while data received from APIs is initially treated as `unknown`. Zod schemas validate external responses before the data is used by the application.

For example, Hacker News responses are validated before being mapped from the external API representation into SignalBoard's internal `Story` model. Query parameters and responses from SignalBoard's own API routes are also validated at runtime.

This provides two complementary layers of protection:

- **TypeScript** — catches type-related issues during development and compilation.
- **Zod** — verifies that data received at runtime actually matches the structure the application expects.

Keeping external API models separate from internal application models also allows SignalBoard to normalize third-party data before it reaches UI components.

### Analytics Validation and Error Handling

The Analytics feature uses Zod to validate GitHub usernames, API query parameters, and analytics response structures.

A shared GitHub username schema keeps client-side and server-side validation consistent.

The application distinguishes between different failure scenarios, including:

- Invalid GitHub usernames.
- GitHub accounts that do not exist.
- External API failures.
- Unexpected server errors.

A typed `AnalyticsApiError` preserves HTTP status information so TanStack Query can apply an appropriate retry strategy.

The dashboard displays descriptive error messages and provides a retry action.

External API credentials remain on the server and are not exposed to client-side components.

## Testing

SignalBoard uses Vitest and React Testing Library to test behavior across API routes, UI interactions, pagination logic, data transformations, and domain calculations.

The test suite includes:

- **API route tests** — verify response status, pagination behavior, error handling, and interaction with external-service abstractions.
- **Component tests** — exercise user-facing behavior such as loading additional pages, displaying error states, and retrying failed requests.
- **Utility tests** — verify pagination calculations and transformation of external API data into SignalBoard domain models.
- **Domain logic tests** — verify derived developer insights such as repository totals, language counts, most-starred repositories, and recently updated repositories.

External API dependencies are mocked where appropriate so application behavior can be tested independently of live third-party services.

Tests can be run with:

```bash
npm test

or as a single non-watch run:

```bash
npm run test:run

### Analytics Tests

The Analytics feature includes unit, component, client API, and route-handler tests.

Test coverage includes:

- Story metrics calculations.
- Developer repository metrics calculations.
- Programming-language distribution calculations.
- Story engagement chart data transformations.
- Metric card rendering.
- Chart rendering and empty states.
- Analytics dashboard loading, success, error, retry, and background refresh states.
- GitHub username validation and form submission.
- Client API response validation and HTTP error handling.
- `AbortSignal` forwarding.
- Analytics API route validation and aggregation.

External API calls and TanStack Query hooks are mocked where appropriate to keep tests deterministic.

Run the Analytics tests:

```bash
npx vitest run features/analytics
```

Run the Analytics API route tests:

```bash
npx vitest run app/api/analytics
```

Run all project tests:

```bash
npm run test:run
```

## Getting Started

### Using the Analytics Dashboard

Start the development server:

```bash
npm run dev
```

Open the Analytics page:

```text
http://localhost:3000/analytics
```

The dashboard uses `octocat` as the default GitHub username.

To analyze another developer, enter a valid GitHub username and select **Analyze**.

The selected username is reflected in the URL:

```text
http://localhost:3000/analytics?username=torvalds
```

This makes analytics views bookmarkable and shareable.

The dashboard displays Hacker News engagement metrics alongside repository statistics for the selected GitHub developer.

The GitHub repository metrics depend on publicly available repository data and the external API's availability and rate limits.

### Prerequisites

Before running SignalBoard locally, make sure you have:

- Node.js installed
- npm installed
- A GitHub account
- A Geoapify account

### Clone the Repository

```bash
git clone https://github.com/aooyebanjo/signalboard.git
cd signalboard
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Copy the provided `.env.example` file to a new `.env.local` file in the root of the project.

```text
signalboard/
├── .env.example
├── .env.local
├── app/
├── components/
├── features/
├── package.json
└── ...
```

Add the following environment variables:

```env
GITHUB_TOKEN=your_github_token
GEOAPIFY_API_KEY=your_geoapify_api_key
```

Do not commit `.env.local` or your API credentials to source control.

The committed `.env.example` file documents the environment variables required by the application without containing secret values.

#### GitHub Token

SignalBoard uses the GitHub REST API for developer profiles, repositories, and developer insights.

To create a GitHub personal access token:

1. Sign in to GitHub.
2. Open **Settings**.
3. Select **Developer settings**.
4. Select **Personal access tokens**.
5. Select **Fine-grained tokens**.
6. Select **Generate new token**.
7. Give the token an appropriate name and expiration.
8. Grant only the permissions required for the resources you intend to access.
9. Generate the token and add it to `.env.local` as `GITHUB_TOKEN`.

GitHub documentation:

https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens

#### Geoapify API Key

SignalBoard uses Geoapify for location search functionality.

To obtain an API key:

1. Create or sign in to a Geoapify account.
2. Open **MyProjects**.
3. Create a project.
4. Open the project's **API Keys** section.
5. Copy the generated API key.
6. Add it to `.env.local` as `GEOAPIFY_API_KEY`.

Geoapify API key documentation:

https://myprojects.geoapify.com/help/api-keys/

### Run the Development Server

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

in your browser.

## Testing the Developer Search

The Developer feature accepts GitHub usernames and retrieves public profile and repository information through the GitHub REST API.

A useful starting account for testing is:

| Username | Notes |
| --- | --- |
| `octocat` | GitHub's well-known example/test account |
| `torvalds` | Public GitHub account previously used while testing SignalBoard's Developer feature |
| `gaearon` | Public developer account with numerous repositories |
| `sindresorhus` | Public developer account with a large number of open-source repositories |
| `tj` | Public developer account with extensive open-source activity |
| `addyosmani` | Public developer account with web-development projects |
| `kentcdodds` | Public developer account with JavaScript and web-development projects |

You can also test the feature with other valid public GitHub usernames.

For error-state testing, enter a username that does not exist. SignalBoard should handle the GitHub `404` response and display the appropriate application error state.

## Available Scripts

```bash
npm run dev
```

Starts the Next.js development server.

```bash
npm run build
```

Creates a production build.

```bash
npm start
```

Starts the production server after a successful build.

```bash
npm run lint
```

Runs ESLint.

```bash
npm test
```

Runs the Vitest test runner.

```bash
npm run test:run
```

Runs the test suite once without watch mode.

## Testing and Code Quality

SignalBoard uses automated testing, static type checking, linting,
and production build verification to maintain application reliability
and code quality.

### Testing Tools

| Tool | Responsibility |
| --- | --- |
| Vitest | Automated test execution |
| React Testing Library | Component behavior and user interaction testing |
| V8 Coverage | Production code coverage measurement |
| TypeScript | Static type checking |
| ESLint | Static code analysis |
| Next.js | Production build verification |

### Run the Entire Test Suite

```bash
npx vitest run
```

### Run Discover Tests

```bash
npm run test:discover
```

### Run Discover Route Tests

```bash
npm run test:discover:route
```

### Generate Discover Coverage

```bash
npm run test:coverage:discover
```

The HTML coverage report is generated at:

`coverage/index.html`

The current coverage configuration targets Discover production modules.

### Type Checking

```bash
npx tsc --noEmit
```

### Linting

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

### Start the Production Application

```bash
npm run start
```

### Testing Strategy

The automated test suite includes:

- Route handler tests.
- React component tests.
- Schema validation tests.
- Utility function tests.
- Request parameter validation.
- Pagination boundary verification.
- Error response verification.
- Request cancellation and signal propagation.
- Query retry behavior.
- Result flattening and deduplication.

External API dependencies are mocked where appropriate to support
deterministic, isolated, and repeatable testing.

### Testing Principles

The project applies several software testing principles:

- Arrange, Act, Assert (AAA).
- Test isolation and order independence.
- Behavior-focused assertions.
- Boundary value analysis.
- Equivalence partitioning.
- Parameterized testing.
- Regression testing.
- Coverage-driven identification of untested code.

### Known Testing Limitations

The current automated test coverage is not exhaustive.

Future improvements include additional direct tests for upstream
API adapters, asynchronous query hooks, URL state synchronization,
and browser-based end-to-end workflows.

Mocked route tests do not independently verify live external API
availability or credential validity.

## Architecture Documentation

SignalBoard includes technical documentation describing feature
architecture, implementation strategies, design decisions, and
engineering trade-offs.

### Feature Documentation

| Feature | Documentation |
| --- | --- |
| Discover | [Discover Architecture](docs/features/discover.md) |

### Architectural Decision Records (ADRs)

Architectural Decision Records document significant technical
decisions, their rationale, alternatives considered, and consequences.

| ADR | Decision | Status |
| --- | --- | --- |
| 0001 | [URL-Based Discover Search State](docs/adr/0001-discover-url-state.md) | Accepted |
| 0002 | [Independent Multi-Source Discover Queries](docs/adr/0002-independent-discover-queries.md) | Accepted |
| 0003 | [Server-Side Discover API Boundary](docs/adr/0003-discover-api-boundary.md) | Accepted |

## Project Status

SignalBoard is an actively developed portfolio project focused on demonstrating modern frontend engineering practices with React, TypeScript, and Next.js.

Current functionality includes:

- Technology news powered by the Hacker News API
- GitHub developer profile and repository exploration
- Developer insights derived from repository data
- Paginated and cached server-state management
- Runtime API validation and normalized domain models
- Automated testing across API routes, UI behavior, and application logic

Additional features and refinements will continue to be added as the project evolves.


This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
