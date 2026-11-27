# Challenge 1: scenario specifications

## Shared setup and assumptions

Public site: https://www.demoblaze.com. Each test gets a fresh anonymous browser context. No login is needed. The catalogue contains Samsung galaxy s6 at $360. This price is an explicit expected value: comparing a wrongly displayed detail price only against the same wrongly displayed cart price would miss an error.

Every scenario independently opens the catalogue, selects the product, verifies its name and price, adds it, verifies the Product added alert, opens the cart and verifies one row. These are setup steps with checked outcomes, not a dependency on UI-01. Synthetic checkout values are defined in support/test-data.ts.

## UI-01 — Product identity and price survive adding to cart

Intent: Protect the customer's selected product, line price and payable total.

Preconditions: Shared setup completed with one guest cart item.

| Step | Expected result |
| --- | --- |
| Locate the Samsung galaxy s6 cart row | Exactly one matching row |
| Read its title and price cells | Exact product title and 360 |
| Read the cart total | 360 |

Failure handling: Missing/duplicate rows, wrong title, wrong line price or wrong total fail. UI assertions retry within their configured limit. Teardown deletes any remaining test item.

## UI-02 — Remove the only cart item

Intent: Verify customers can withdraw a selected item before purchase.

Preconditions: A separately created guest cart contains one Samsung item.

| Step | Expected result |
| --- | --- |
| Click Delete within the product row | That row disappears |
| Check all product rows | Zero rows |
| Check total | Blank, as currently rendered by the demo |

Failure handling: A retained row or stale total fails. Teardown attempts removal if necessary. Blank is an observed demo convention, not a general requirement for commerce applications.

## UI-03 — Successful demo purchase

Intent: Exercise shopping through checkout confirmation and ensure the confirmation reflects the cart amount and submitted customer.

Preconditions: Separate guest cart with one item; synthetic name, country, city, non-real card text, month and year available.

| Step | Expected result |
| --- | --- |
| Check cart total | 360 |
| Click Place Order | Checkout form becomes visible |
| Fill synthetic fields and click Purchase | Purchase confirmation appears |
| Read confirmation | Thank-you heading, amount 360 USD, submitted name and numeric order ID |
| Dismiss confirmation and reopen cart | No product rows remain |

Failure handling: Wrong amount/name, missing numeric ID, missing confirmation or uncleared cart fails. No real charge is attempted. Does not claim payment-network or backend fulfillment validation.

## UI-04 — Required checkout details missing

Intent: Ensure empty required identity/payment fields do not produce a successful checkout.

Preconditions: Separate one-item cart; checkout form untouched.

| Step | Expected result |
| --- | --- |
| Open checkout | Form is visible |
| Click Purchase with fields empty | Alert: Please fill out Name and Creditcard. |
| Accept alert | Form remains visible and success confirmation is hidden |
| Close form | Original cart item and total 360 remain |

Failure handling: Missing/wrong alert, success confirmation or changed cart fails. This tests both required fields missing together; it does not prove each field is independently required. Those are sensible follow-up cases.

## Error handling and cleanup across scenarios

Alert listeners are installed before the triggering click and removed afterward. Both the click and alert wait are observed, so missing dialogs and click failures are reported. The handler accepts the dialog to avoid blocking the browser.

Cart opening navigates directly to the cart route and synchronizes with the current viewcart response. Errors and a missing Items array fail. The UI row count must match the returned array before the test proceeds. See README for this coupling and the navigation-link coverage limitation.

Fixture teardown navigates to the store, loads this test's cart and deletes remaining rows. It does not touch another user's cart. Failed cleanup is attached to an already failing result or causes an otherwise passing test to fail. A failure screenshot is captured before navigation; traces provide the sequence and network evidence.

## Requirement mapping

| Assignment requirement | Evidence |
| --- | --- |
| Choose a challenge | Challenge 1, UI |
| Two or more scenarios | UI-01 through UI-04 |
| Key user flows | Add, remove, purchase and invalid checkout |
| Intent and preconditions | This document |
| Explicit steps and expected results | Tables above plus named test steps |
| Error handling | Assertions, bounded waits, dialog handler, traces and teardown |
| New public repository | See repository containing these specifications |
| Explain at technical review | README, design decisions and candidate walkthrough |

# Challenge 2: API specifications

Shared preconditions: Contact List public demo is available. Each scenario registers a new disposable account and obtains a bearer token. Account initially has no contacts. Synthetic contact data is in support/api-fixtures.ts. No personal or existing account is accessed.

## API-01 — Complete CRUD lifecycle

Intent: Verify contacts can be created, read, replaced and removed, checking persistence rather than response codes alone.

| Step | Expected result |
| --- | --- |
| POST /contacts with valid data | 201, matching submitted fields, generated 24-character hexadecimal ID |
| GET /contacts/{id} and GET /contacts | 200, correct saved data; list contains exactly this record |
| PUT /contacts/{id}, changing name/city | 200, replacement values and same ID |
| GET updated contact | 200, replacement values persisted |
| DELETE /contacts/{id} | 200, Contact deleted text |
| Read deleted contact and list | Detail 404; list 200 and empty |

Error handling: Wrong status, fields or persisted state fail immediately. Teardown removes any remaining records and the disposable account even after a failed step.

## API-02 — Partial update preserves unrelated fields

Intent: Verify PATCH changes only supplied fields without losing other values.

Preconditions: Separate disposable account; independently create a valid contact and require 201.

| Step | Expected result |
| --- | --- |
| PATCH firstName only | 200, changed firstName, unchanged remaining fields and ID |
| GET contact again | 200, changes persisted and other data preserved |

Error handling: Incorrect/missing fields or status fail. Teardown removes the contact and account.

## API-03 — Missing required last name

Intent: Reject invalid input without leaving a saved record.

Preconditions: Separate empty account. Valid input except empty lastName.

| Step | Expected result |
| --- | --- |
| POST /contacts with empty lastName | 400, errors.lastName.kind is required |
| GET /contacts | 200, empty list |

Error handling: Accepted invalid input, wrong validation response or saved data fail. Teardown removes any accidentally created record and account.

## API-04 — Missing bearer token

Intent: Check unauthenticated list/detail reads are denied and do not change saved data.

Preconditions: Separate account with one independently created valid contact. Raw request fixture has no global Authorization header; ContactsClient adds its token per call.

| Step | Expected result |
| --- | --- |
| GET /contacts without token | 401 |
| GET /contacts/{id} without token | 401 |
| Owner reads the contact with its token | 200, all original fields and ID unchanged |

Error handling: Unauthorized success or changed/missing owner data fail. Teardown removes owned record and account. This is missing-token coverage, not full authorization security assurance.

## API cleanup and diagnostics

HTTP errors are returned for explicit assertions. Requests and tests have bounded timeouts. The account fixture attempts contact deletion first and user deletion even if contact cleanup fails. A cleanup error is attached without bearer values; it fails an otherwise successful result and preserves any original assertion failure. Abrupt process termination or network failure can leave disposable data; the public service also warns its database may be purged. API traces are disabled because they can contain credentials.

## Both challenges: final requirement mapping

| Requirement | Evidence |
| --- | --- |
| UI challenge | UI-01 through UI-04 |
| API simple CRUD | API-01 and additional PATCH in API-02 |
| Two or more scenarios per challenge | Four independent scenarios per challenge |
| Intent and preconditions | Each specification above |
| Explicit steps and expected results | Scenario tables plus named test steps |
| Error handling | Assertions, bounded waits, dialog handling, diagnostic evidence and cleanup |
| New public repository | Source, lockfile, README, scenario/design documentation and workflow |
| Technical discussion | Runnable named scenarios and documented design tradeoffs/limitations |
