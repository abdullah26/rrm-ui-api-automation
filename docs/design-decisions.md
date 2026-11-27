# Design decisions

## One runner, two projects

Playwright supports browser interactions and direct HTTP requests with assertions, fixtures and reports. TypeScript checks object shapes and method calls. Playwright itself transforms TypeScript without full type checking, so tsc is a separate required check. UI runs in three browser engines; API runs once because repeating HTTP calls under browser labels adds no engine coverage.

## Keep business assertions visible

Four UI scenarios repeat product, cart and checkout interactions. Page objects centralize those locators/actions while tests describe journeys and expected outcomes. Focused checks in page objects verify interaction postconditions. ContactsClient centralizes paths and authorization but returns responses to tests, keeping status/body checks visible. No generic base page, service container or extra schema library is needed for this scope.

## Independent data and modest load

Every UI test starts with an isolated guest context and adds its own item. Every API test creates a unique disposable account and works only on its contacts. One worker limits load on shared public services without creating scenario dependencies. Cleanup removes test data and surfaces errors.

## Explicit expected values

The expected price is 360. Comparing one displayed price only against another could miss the same error in both places. In a real system expected data should come from an agreed specification or controlled fixture; a legitimate catalogue change should be reviewed before changing an assertion.

## Cart synchronization

The first Ubuntu CI run passed 15/16. Its Firefox trace showed a product-link click completing while the browser remained on the catalogue, with no detail navigation/request. The pre-cleanup screenshot confirmed the catalogue remained visible. Late image/layout movement is a suspected contributor, not a proven browser defect. Product selection now waits for catalogue images to complete, scrolls the link into view and explicitly verifies detail navigation. It does not re-click automatically or retry a failed test. This readiness condition means broken catalogue images fail setup explicitly; it is a deliberate tradeoff for this demo's changing layout.

Product selection waits for the asynchronous POST /view response before asserting the detail heading/price. Trace evidence showed a successful product response taking about 9.5 seconds plus page setup, crossing the original UI assertion budget. Product/cart response waits are explicitly bounded at 20 seconds, while DOM assertions retain 10 seconds and the test budget remains 45 seconds. This targets the observed loading phase rather than adding sleeps or retries; it also adds an endpoint dependency that would need review if the application changes.

CartPage opens /cart.html directly and waits for POST /viewcart. It validates the Items array, then waits for rendered row count to match. An empty-row assertion alone can pass before data arrives. This is deliberate coupling to a current endpoint/schema; UI assertions remain the business evidence. Direct navigation does not test the navbar Cart link. The total uses a stable ID; cells use current column indexes. The checkout name input uses its ID because its accessible name includes an unrelated Total label.

## Failure handling

Alert listening begins before the triggering click. Dialogs are accepted so the page does not block, then the test verifies type/message. DOM assertions wait for expected state; there are no arbitrary sleeps or full-test retries. UI trace/screenshot evidence is retained on failure, with a screenshot before cleanup navigates. Cleanup failures are attached and fail an otherwise successful result without replacing an original test failure.

## Synthetic credentials and diagnostics

UI checkout uses a synthetic name and non-real card text. API credentials are generated at runtime and deleted in teardown, never committed. API tracing is off because traces could contain tokens/passwords. The request fixture has no global Authorization header; ContactsClient adds it per call, enabling truly unauthenticated negative checks. Never log registration bodies or tokens.

## Useful follow-up tests

Multiple-item totals, individual required fields, malformed email/date/ID inputs, cross-account access, revoked tokens, and cart persistence. Those are extension points, not claimed coverage.
