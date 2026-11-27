# UI and API automation challenge

Playwright and TypeScript coverage for both public demonstration applications: guest shopping on Demoblaze and contact CRUD on Contact List. Eight independent scenarios: four UI and four API. UI scenarios run on Chromium, Firefox and WebKit; API scenarios run once in their own project.

## Install and run

Use Node.js 24 LTS and npm. No personal credentials or environment file are needed.

```sh
npm ci
npx playwright install --with-deps
npm run typecheck
npm test
```

| Command | Purpose |
| --- | --- |
| `npm test` | Chromium plus API scenarios |
| `npm run test:all` | All three UI browsers plus API: 16 executions |
| `npm run test:api` | API only; no browser needed |
| `npm run test:chromium` | Chromium UI only |
| `npm run test:headed` | Watch Chromium UI |
| `npm run test:ui` | Interactive UI runner |
| `npm run typecheck` | Strict TypeScript checks, no generated JavaScript |
| `npm run report` | Open HTML report from the last run |
| `npm test -- --grep UI-02` | Run one named scenario |

A normal Playwright installation locates its browser cache automatically. A restricted process environment with a different user profile may require PLAYWRIGHT_BROWSERS_PATH pointing to the installed cache; no machine-specific path is hard-coded here.

## Scenarios

See [full scenario specifications](docs/test-scenarios.md) for intent, preconditions, explicit steps, expected results, error handling and cleanup.

| ID | Scenario |
| --- | --- |
| UI-01 | Product identity, individual price and total survive adding to cart |
| UI-02 | Removing the item leaves an empty cart |
| UI-03 | Demo purchase confirmation has correct amount, customer and order ID |
| UI-04 | Missing required checkout details are rejected |
| API-01 | Create, read, replace and delete a contact, verifying persisted state |
| API-02 | Partial update preserves unchanged fields |
| API-03 | Missing required last name is rejected without creating a record |
| API-04 | Unauthenticated reads are rejected without changing owner data |

## Structure

```text
api/ContactsClient.ts          Authenticated HTTP operations
pages/                        Product, cart and checkout page objects
support/fixtures.ts           UI object setup and guest-cart cleanup
support/api-fixtures.ts       Disposable API account setup and cleanup
support/dialog.ts             Alert synchronization
support/test-data.ts          Typed synthetic UI inputs
tests/shopping.spec.ts         UI journeys and business assertions
tests/api/contacts.spec.ts     API scenarios and business assertions
docs/test-scenarios.md         Scenario specifications and requirement mapping
docs/design-decisions.md       Choices, limitations and extension points
playwright.config.ts          Execution and UI/API project separation
tsconfig.json                 Strict type checking
.github/workflows/            CI checks and report retention
```

[Design decisions](docs/design-decisions.md) explain why this small framework uses page objects, fixtures and an API client without a generic inheritance hierarchy or additional schema dependencies.

## Isolation and cleanup

Each UI test receives a fresh browser context and independently creates its own guest-cart item. Teardown removes remaining rows in only that session, and Playwright closes the context. Tests do not depend on execution order.

Each API scenario registers a unique disposable example.com account with a runtime-generated password. The returned bearer token is used only for that account's requests. Teardown removes remaining owned contacts, then attempts user deletion even if contact cleanup fails. Cleanup failure is attached; it fails an otherwise passing test without hiding an original failure. A process crash or network outage can prevent cleanup.

## Failure investigation

Wrong results fail assertions. There are no fixed sleeps, automatic test retries, unconditional force-clicks or mocked endpoints. Named steps identify the failed part of the journey. UI failures retain traces/screenshots, including a screenshot before cleanup changes the page. Inspect these with `npm run report`.

API tracing is disabled to avoid recording temporary passwords and bearer tokens. Registration bodies and authorization values are not logged. API failures retain named steps and status/body assertions. Generated reports, results, logs, authentication files, dependencies and environment files are ignored by Git. Review diagnostic artifacts before sharing them.

## CI

GitHub Actions installs locked dependencies and browsers on Ubuntu with Node.js 24, runs strict type checking, then all UI/API projects. Reports are retained for seven days. Check the Actions result for the actual commit: local passing results alone do not prove CI passed. GitHub may require the owner to approve the first workflow run.

## Scope and limitations

These are public demo services and may be unavailable or reset data. UI expectations such as the $360 price, blank empty total and validation text are observed behavior because a detailed business specification was not supplied. Successful demo checkout does not prove real payment processing or fulfillment.

Cart loading waits for POST /viewcart and checks its Items array before checking rendered rows. This deliberately couples synchronization to that endpoint and schema. Direct cart navigation bypasses navigation-bar Cart-link coverage. Cart columns use indexes; stable IDs scope totals and modal fields. See design notes for these maintenance tradeoffs.

Multiple-product totals, persistence after reload, separately missing each checkout field, UI authentication, accessibility, performance, malformed contact IDs and cross-account authorization boundaries remain outside scope.

Positive endpoint examples follow the [published API documentation](https://documenter.getpostman.com/view/4012288/TzK2bEa8). Deleted-contact 404, missing-field 400 and missing-token 401 are verified observed expectations where the docs do not provide a full error contract. Targets: [Demoblaze](https://www.demoblaze.com/) and [Contact List](https://thinking-tester-contact-list.herokuapp.com/).

## AI assistance

AI assisted with scenario design, implementation, documentation and debugging under permission provided for this technical challenge. The candidate should review the code and explain its decisions and limitations in the technical discussion. Permission for this challenge does not extend to unrelated assessments.

Only synthetic data belongs here. Do not add the confidential assignment PDF, private correspondence, personal credentials or real payment data.
