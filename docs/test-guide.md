# Test Guide

**Abdullah Irshad | UI and API Automation Challenge**

## Approach and scope

I completed both challenges, with four independent scenarios for each. For the UI, I chose a short guest-shopping journey that covers accurate cart data, removal, successful purchase and rejected checkout. For the API, I covered the requested CRUD lifecycle and added partial-update preservation, input validation and missing-token checks.

My aim was to verify outcomes, rather than only clicks or response codes. A successful create is followed by a read, a rejected create is followed by an empty-list check, and a completed demo purchase is followed by confirmation and cart-state checks. Each scenario has its own setup, so it can run without a previous scenario passing.

The repository uses synthetic data only. The assignment supplies application targets and a CRUD objective but no detailed business acceptance criteria. Where necessary, I made observed expectations explicit so they can be reviewed if the demo changes.

## Fit to the challenge requirements

| Requirement | How it is addressed |
| --- | --- |
| Select UI, API or both | Both challenges are implemented |
| At least two scenarios per selected challenge | Four UI and four API scenarios |
| Cover key user flows | Guest shopping and the contact CRUD lifecycle, plus negative cases |
| Explain test intent and preconditions | Included for each scenario below |
| Explicit steps and expected results | Paired step/result tables below and named steps in the tests |
| Error handling | Assertions, bounded waits, dialog handling, diagnostic attachments and teardown |
| Newly created public Git repository | Source, lockfile, README, this guide and CI in the public repository |
| Technical review | Runnable scenarios with documented design decisions and limitations |

## UI setup shared by all four scenarios

Target: https://www.demoblaze.com/. Each test starts in a fresh anonymous browser context, without login. Its own setup opens Samsung galaxy s6, verifies the product heading and expected price of 360, adds it, checks the `Product added` alert and opens the cart with exactly one product row.

The expected product and price are fixed test data, not copied from whichever value the UI happens to display. This helps catch an incorrect price appearing consistently on multiple screens. All scenarios run on Chromium, Firefox and WebKit.

### UI-01: Correct product and price in the cart

**Intent and reason:** Check that adding a product preserves the selected item, its price and the payable total. These are basic shopping outcomes that later checkout depends on.

**Preconditions:** This test's own guest cart contains one Samsung galaxy s6 with expected price 360.

| Step | Expected result |
| --- | --- |
| Find the cart row by exact product name | Exactly one matching row |
| Check the product-name and price cells | Samsung galaxy s6 and 360 |
| Check the cart total | 360 |

**Failure handling:** Missing or duplicate matching rows, an incorrect price or an incorrect total fail the assertions. Teardown attempts to delete any remaining item.

**Implementation:** `tests/shopping.spec.ts`, UI-01; `CartPage.productRow`, `rows` and `total`.

### UI-02: Remove the cart item

**Intent and reason:** Check that a customer can change their mind before checkout and is not left with a stale product or total.

**Preconditions:** A separately created one-item guest cart; no reliance on UI-01.

| Step | Expected result |
| --- | --- |
| Click Delete in the selected product row | Matching row disappears |
| Check all product rows | Zero product rows |
| Check the total | Empty text, as rendered by the current demo |

**Failure handling:** A remaining row or stale total fails. Teardown attempts cleanup if an item remains. A blank total is an observed demo convention, not a general commerce requirement.

**Implementation:** `tests/shopping.spec.ts`, UI-02; `CartPage.remove`.

### UI-03: Complete a demo purchase

**Intent and reason:** Cover the main shopping outcome through checkout. I verify the confirmation details and the resulting cart state, rather than treating a Purchase click as proof of success.

**Preconditions:** A new one-item guest cart and synthetic customer data in `support/test-data.ts`. The card value is deliberately non-real test text.

| Step | Expected result |
| --- | --- |
| Check the cart total | 360 |
| Open Place Order | Checkout modal is visible |
| Fill name, country, city, card text, month and year; click Purchase | Confirmation is displayed |
| Check the confirmation heading | `Thank you for your purchase!` is visible |
| Check the confirmation details | Amount 360 USD, submitted customer name and an ID containing digits |
| Dismiss confirmation and reopen the cart | Zero product rows |

**Failure handling:** A missing confirmation, wrong customer/amount, missing numeric ID or uncleared cart fails. UI diagnostics are captured before cleanup changes the page.

**Boundary:** This is a demo checkout test, not verification of payment authorisation, settlement, card validation or fulfilment. It does not assert the format of a full production order record.

**Implementation:** `tests/shopping.spec.ts`, UI-03; `CheckoutPage.fill`, `purchase`, `dismissConfirmation` and `CartPage.open`.

### UI-04: Reject empty checkout details

**Intent and reason:** Pair the successful checkout with a negative case. Missing required input should not produce a purchase confirmation or lose the customer's cart.

**Preconditions:** An independently created one-item guest cart; checkout fields have not been filled.

| Step | Expected result |
| --- | --- |
| Open checkout and click Purchase with fields empty | Alert message is `Please fill out Name and Creditcard.` |
| Accept the alert and inspect the page | Checkout modal remains visible; success confirmation is hidden |
| Close checkout and inspect the cart | Selected product remains exactly once; total is still 360 |

**Failure handling:** An incorrect/missing alert, visible success confirmation or changed cart fails. The dialog helper registers listeners before the triggering click, accepts the alert and removes its handler afterward.

**Boundary:** Both required fields are missing together. This does not prove that each field is independently required or that card text is validated.

**Implementation:** `tests/shopping.spec.ts`, UI-04; `CheckoutPage.purchaseExpectingAlert` and `support/dialog.ts`.

## API setup shared by all four scenarios

Target: https://thinking-tester-contact-list.herokuapp.com/. Before each scenario, the fixture registers a disposable user with a unique generated email and password, requires a 201 response and checks for a non-empty token. The account starts with no contacts. ContactsClient adds its bearer token to each authenticated call.

Each scenario creates its own records. The same synthetic contact fields can therefore be reused without depending on an existing account or a previous test. API scenarios run once in a dedicated project; repeating direct HTTP calls under different browser projects would not add browser-engine coverage.

### API-01: Complete the CRUD lifecycle

**Intent and reason:** Directly address the requested CRUD operations and verify the saved state after each change. Successful status codes alone could hide data that was never persisted correctly.

**Preconditions:** A fresh authenticated disposable account with an empty contact list; valid synthetic contact data.

| Step | Expected result |
| --- | --- |
| POST `/contacts` | 201; submitted fields match; generated ID is 24 lowercase hexadecimal characters |
| GET `/contacts/{id}` | 200; ID and saved fields match |
| GET `/contacts` | 200; exactly one record containing the expected ID and contact fields |
| PUT `/contacts/{id}` with a full payload changing first name and city | 200; replacement values returned with the same ID |
| GET the contact again | 200; replacement values are persisted |
| DELETE `/contacts/{id}` | 200; response text is `Contact deleted` |
| GET the deleted contact, then the list | Detail returns 404; list returns 200 and an empty array |

**Failure handling:** An incorrect status, missing/mismatched field, duplicate/unexpected list record or failed persistence check fails the scenario. Teardown attempts to remove any remaining owned contact and the user.

**Boundary:** This covers replacement with a complete payload. It does not establish what omitted optional fields should do under PUT.

**Implementation:** `tests/api/contacts.spec.ts`, API-01; client `create`, `get`, `list`, `replace` and `delete`.

### API-02: PATCH preserves unchanged fields

**Intent and reason:** Check a different update risk from PUT: changing one value must not overwrite or remove unrelated data.

**Preconditions:** A separate account; a valid contact is created and its 201 response checked.

| Step | Expected result |
| --- | --- |
| PATCH only `firstName` | 200; first name is `Patched`; ID and all other supplied contact fields remain unchanged |
| GET the contact again | 200; changed first name and preserved fields are saved |

**Failure handling:** Wrong status, lost fields, changed ID or a change that does not persist fails. Contact/account cleanup follows.

**Implementation:** `tests/api/contacts.spec.ts`, API-02; `ContactsClient.update`, whose `Partial<ContactInput>` payload permits selected fields.

### API-03: Reject an empty required last name

**Intent and reason:** Verify server-side validation and ensure a rejected request does not still create a record.

**Preconditions:** A new empty authenticated account. Input otherwise matches the valid contact, with `lastName` set to an empty string.

| Step | Expected result |
| --- | --- |
| POST the invalid payload | 400; `errors.lastName.kind` equals `required` |
| GET the contact list | 200; empty array |

**Failure handling:** Accepted invalid input, a different validation result or a saved record fails. Teardown also attempts to remove any accidentally saved data.

**Boundary:** This specifically tests an empty string, not an omitted property, null value or every invalid field combination. The TypeScript interface is not a substitute for this server-side test.

**Implementation:** `tests/api/contacts.spec.ts`, API-03.

### API-04: Deny unauthenticated reads

**Intent and reason:** Confirm that list/detail endpoints require authentication and that rejected reads leave the owner's record unchanged.

**Preconditions:** A separate authenticated account with one valid contact. The raw Playwright request fixture has no global Authorization header; the client supplies its token per request.

| Step | Expected result |
| --- | --- |
| GET `/contacts` through the raw request fixture without a token | 401 |
| GET `/contacts/{id}` without a token | 401 |
| Read that contact with the authenticated client | 200; original ID and all supplied fields remain unchanged |

**Failure handling:** An unauthenticated success response or missing/changed owner data fails. Teardown removes owned data and the disposable user.

**Boundary:** This is missing-token coverage. It does not test expired/revoked tokens, another authenticated user's access or provide comprehensive security assurance.

**Implementation:** `tests/api/contacts.spec.ts`, API-04.

## Synchronisation, errors and cleanup

UI actions use role/name locators where practical, scoped to the relevant modal or row. The cart total and some fields use existing IDs. Product selection waits for catalogue images to finish loading and verifies both the product response and navigation before checking the heading and price. `expect.poll` re-evaluates image readiness; it does not retry the whole test.

The initial CI run exposed a Firefox setup failure: the product-link click completed, but the browser stayed on the catalogue. Image/layout movement was a suspected contributor, not a proven browser defect. The explicit readiness and navigation checks were added after reviewing the trace. Broken catalogue images now fail setup, which is an intentional tradeoff of this approach.

Cart opening waits for POST `/viewcart`, validates its `Items` array and then checks the rendered row count. This prevents a premature empty-cart assertion while data is still loading. Product/cart response waits are bounded at 20 seconds; UI assertions at 10 seconds; the test timeout is 45 seconds. There are no fixed sleeps or automatic test retries. One worker limits load on the public services.

For UI teardown, the fixture reopens the test's guest cart and removes remaining rows. It captures an unexpected-failure screenshot before cleanup navigation. For API teardown, the fixture lists/deletes owned contacts, then attempts DELETE `/users/me` even if contact cleanup failed. Cleanup errors are attached; they fail an otherwise passing result while preserving an earlier failure. Abrupt termination or service failure can leave disposable data behind.

UI traces and screenshots support debugging. API traces are disabled to avoid capturing generated credentials; cleanup messages do not include bearer tokens. No response-retry loop is used to turn a failed business assertion into a pass.

## Deliberate tradeoffs and follow-up coverage

- The UI depends on the current public catalogue, price and demo messages. A legitimate change should be reviewed before updating expected values.
- Product/cart waits depend on current endpoints, and cart readiness depends on the `Items` schema. Those synchronisation details need maintenance if the application changes.
- Cart navigation goes directly to `/cart.html`; it does not cover the navigation-bar Cart link. Cart price/name cells use current column positions.
- Response-body assertions verify the supplied fields while permitting additional server fields. They are not complete schema validation.
- Useful next cases include multiple-item totals, reload persistence, each required checkout field separately, malformed API inputs, cross-account access and expired tokens.
- Accessibility, performance, real payment processing and comprehensive security testing are outside this focused challenge.

See the [README](../README.md) for installation, execution, reports and CI. The test names use the same IDs as this guide, so each documented scenario can be located or run with `--grep`.
