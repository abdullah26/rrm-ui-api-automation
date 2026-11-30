# UI and API Automation Challenge

**Abdullah Irshad | Playwright and TypeScript**

I completed both challenges: guest shopping on Demoblaze and contact management through the Contact List API. The suite contains eight scenarios: four UI and four API. I selected a small set of positive and negative flows to check data accuracy, successful completion, validation and access without authentication.

Start here to install and run the project. The [Test Guide](docs/test-guide.md) explains every scenario, why I selected it, its preconditions, steps, expected results and failure handling.

## Quick start

Requirements: Node.js 24, npm and internet access to the two public demo services. No personal account, credentials or environment file is required.

```sh
git clone https://github.com/abdullah26/rrm-ui-api-automation.git
cd rrm-ui-api-automation
npm ci
npx playwright install --with-deps
npm run typecheck
npm run test:all
```

`test:all` runs four UI scenarios on Chromium, Firefox and WebKit, plus four API scenarios once: **16 test executions**. The browser installation command also installs required Linux system dependencies and may request elevated privileges on Linux. For API-only review, install the npm dependencies and run `npm run test:api`; browser binaries are not required.

| Command | What it runs |
| --- | --- |
| `npm test` | Chromium UI and API: eight executions |
| `npm run test:all` | All three UI browsers and API: 16 executions |
| `npm run test:api` | Four API scenarios only |
| `npm run test:chromium` | Four Chromium UI scenarios |
| `npm run test:headed` | Chromium UI with a visible browser |
| `npm run test:ui` | Playwright interactive runner, Chromium project |
| `npm test -- --grep UI-03` | Purchase scenario on Chromium |
| `npm run typecheck` | Strict TypeScript checks without generating JavaScript |
| `npm run report` | Open the HTML report from the most recent run |

## How the framework works

I used Playwright for both browser and HTTP testing so the two challenges share one runner, assertion library and reporting system. TypeScript defines the input shapes and catches incorrect calls. Playwright transforms TypeScript to run it; `npm run typecheck` performs the separate compiler check.

**UI:** Playwright creates an isolated browser context for each test. The `shop` fixture supplies ProductPage, CartPage and CheckoutPage objects sharing that test's page. A `beforeEach` hook independently adds one product and checks the setup. The scenario then verifies its business outcome. Fixture teardown removes any remaining cart items.

**API:** The `contacts` fixture creates a unique disposable user and gets its bearer token. ContactsClient uses that token for contact requests; tests assert the returned status, data and persisted state. Teardown removes owned contacts and attempts account deletion. The raw request fixture has no global token, allowing the missing-token test to make unauthenticated calls.

Page objects keep UI selectors and actions together. The API client keeps endpoint and authorization details together. Business assertions remain visible in the scenario files, with focused readiness checks in the page objects. I avoided a generic base class or extra framework dependencies for this scope.

```text
pages/                       Product, cart and checkout interactions
api/ContactsClient.ts        Typed contact requests and bearer header
support/fixtures.ts          UI setup objects and cart cleanup
support/api-fixtures.ts      Disposable API user, test data and cleanup
support/dialog.ts            Listen for and accept browser alerts
support/test-data.ts         Synthetic UI product and customer inputs
tests/shopping.spec.ts       Four UI scenarios
tests/api/contacts.spec.ts   Four API scenarios
docs/test-guide.md           Scenario specifications and selection rationale
playwright.config.ts        Projects, targets, timeouts and reporting
.github/workflows/           GitHub Actions checks
```

## Coverage at a glance

| ID | Outcome checked |
| --- | --- |
| UI-01 | Correct product, line price and cart total |
| UI-02 | Item removal and empty-cart total |
| UI-03 | Purchase confirmation, customer, amount, numeric ID and cleared cart |
| UI-04 | Empty checkout rejected; cart preserved |
| API-01 | Create, read, replace and delete, including persisted state |
| API-02 | PATCH changes one field and preserves the others |
| API-03 | Empty required last name rejected without saving a contact |
| API-04 | Missing-token list/detail reads rejected; owner data unchanged |

## Results and troubleshooting

The terminal shows named test steps; the HTML report gives scenario results. UI failures retain traces and screenshots, including a screenshot before teardown navigates away. Open the report with `npm run report` to inspect a failed step and its attachments.

The suite uses bounded waits, one worker and zero automatic test retries. Catalogue readiness and product/cart response waits handle asynchronous loading without fixed sleeps. A failure should be investigated rather than hidden by repeated clicks or retries. API tracing is disabled because traces can capture temporary passwords and bearer tokens; those values are not deliberately logged.

Cleanup failures are attached to the result and fail an otherwise successful test without replacing an existing test failure. A network outage or terminated process can still prevent cleanup. If a run fails, first check the failing step, public-service availability and whether the observed application behaviour changed.

## Continuous integration

GitHub Actions runs on pushes and pull requests to main/master. It installs the locked npm dependencies and browser binaries on Ubuntu with Node.js 24, checks types and runs all 16 executions. Reports and test results are retained for seven days, including after test failures unless the workflow is cancelled.

The implementation at commit `eeff69a8578efee082a226bce498443ae1f6e843` passed strict type checking and all 16 executions locally. Its [GitHub Actions run](https://github.com/abdullah26/rrm-ui-api-automation/actions/runs/46081908640) also passed. For the latest documentation commit, check the [Actions page](https://github.com/abdullah26/rrm-ui-api-automation/actions); historical passing results are not a claim about a later run or future service availability.

Latest verification: [run 46347504673](https://github.com/abdullah26/rrm-ui-api-automation/actions/runs/46347504673) passed type checking and all 12 UI executions. All four API scenarios failed during disposable-user setup because POST /users returned HTTP 503 instead of 201; the scenario bodies were not reached. This is an observed public-service availability failure, not a passing API result. The earlier all-green run remains linked above for comparison. Recheck service availability before rerunning the API suite; assertions have not been relaxed or skipped.

## Assumptions and boundaries

Targets: [Demoblaze](https://www.demoblaze.com/) and [Contact List](https://thinking-tester-contact-list.herokuapp.com/). API requests follow the service's [published examples](https://documenter.getpostman.com/view/4012288/TzK2bEa8).

These are shared public demo services. The product price, empty-cart display, checkout validation text and API error responses are explicit observed expectations, rather than an invented business specification. The purchase uses synthetic customer details and non-real card text; it does not verify real payment processing or fulfilment. Important implementation tradeoffs and untested areas are listed in the Test Guide.

AI tools assisted with design, implementation, debugging and documentation under the permission provided for this technical challenge. The code and its tradeoffs remain the subject of the technical walkthrough. No confidential assignment document, private correspondence, personal credentials or real payment data is included. Generated reports, dependencies and environment files are excluded from Git; diagnostic artifacts should be reviewed before sharing.
