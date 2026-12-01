# Stackline design

## Interpretation and scope

One warehouse has a 5×5 floor. A1 is a transient entrance/exit; 24 persistent storage locations each hold at most one pallet. A load creates a pallet, claims its destination and records a movement in one transaction. An unload atomically releases the selected pallet's location, marks it unloaded and records a movement. There is no tray-clear step, animation or physical shuttle integration.

## Architecture and relationships

React 19 + TypeScript + Vite renders the responsive client. Django 5.2 + DRF owns authentication, validation and state. SQLite is the local default; `DATABASE_URL` enables PostgreSQL for a durable deployment. The UI talks only to the API and never writes a browser-only inventory.

`User` extends Django's account model with one role. `Location` has an optional unique one-to-one reference to `Pallet`. `Movement` records action, pallet, location, actor and timestamp. Pallets remain after unloading with an `unloaded_at` timestamp. `DailyOccupancy` stores a unique UTC date, count and source. `Shuttle` stores identifier, status and battery.

The shared warehouse endpoint returns all 24 storage locations, their pallets, shuttle and recent events. The client refreshes three seconds after each completed request, immediately after operations, and when the tab becomes visible. Under ordinary fast local/network conditions changes arrive within five seconds. It does not promise five-second updates during an outage or slow request. Failures leave the last state visible with an explicit stale-data warning and retry control.

## Permissions and accounts

Every feature requires login except login and readiness endpoints. All roles read map, inventory, details, recent movements and shuttle. Technicians and admins mutate stock. Auditors and admins read analytics. Only admins manage users. Backend permissions apply before validation; UI navigation mirrors the same rules.

Admins create auditor/technician accounts, assign either role, set/reset passwords, and disable/re-enable access. Removal means deactivation rather than deletion, preserving movement attribution. Admin accounts are provisioned by a trusted operator (demo seed command) and protected against UI edits, avoiding accidental removal of the last administrator.

Django hashes passwords. DRF tokens expire after 12 hours and are kept in sessionStorage, scoped to the browser tab. Password reset, role change, deactivation, reseeding and logout revoke the shared user token. A user has one token, so logout revokes other sessions for that account. That is an intentional simple demo trade-off. Authentication checks account activity on each request. Tokens are bearer secrets and HTTPS is required in production. An XSS vulnerability could access sessionStorage; a hardened production design could use HttpOnly session cookies and CSRF protection.

The API implements token authentication only, so Django's unused cookie-session authentication stack is omitted. Login returns a token; the polled warehouse response is the frontend's single source of current user and role information. A separate identity endpoint and duplicate client-side user state are unnecessary.

Login throttling is in-memory (20 anonymous requests/minute per IP). It is useful locally but not a distributed abuse-control solution. There is no self-service reset/email integration.

## Validation and concurrent operations

- Pallet number: 1–40 characters; barcode: 1–80 characters. Both start with an ASCII letter/digit and otherwise allow letters, digits, dot, underscore and hyphen. Outer whitespace is trimmed. Both are uppercased; uniqueness includes unloaded records. Reuse is intentionally rejected to preserve traceability.
- Product: trimmed nonblank text, maximum 120 characters. Quantity: an integer from 1 to 1,000,000. No fractional quantities.
- Storage code: A–E plus 1–5, excluding A1. Database constraints enforce storage codes, quantity bounds and valid counts/battery.
- Load: create pallet inside a transaction, then conditionally update a free location. An occupied location rejects the operation; the new pallet is rolled back. Database uniqueness prevents competing identifiers. Competing claims cannot overwrite the winning pallet.
- Unload: the request includes both location and the original pallet ID. A conditional update succeeds only if that exact pallet is still present. A repeated/stale unload returns 409 and does not touch a replacement pallet. The confirmation dialog keeps the original pallet snapshot even while live data refreshes.
- A SQLite lock conflict produces a retryable 409 rather than a fabricated success. Other validation errors are readable field messages. Stock is not updated optimistically.
- A retry after a lost load response may encounter a uniqueness conflict. No idempotency key is implemented; inspect current stock before resubmitting. This limitation is preferable to silently duplicating stock.

## History meaning

The chart covers today and the preceding six UTC dates. Past seeded values `[8, 11, 10, 15, 12, 14]` represent synthetic closing occupancy; free capacity is `24 − occupied`. These are illustrative daily counts, not reconstructed from seeded load events. Initial current stock contains 14 pallets, but the sample history is independent of subsequent live operations. Sources are visible in the chart/table.

Today's value always comes from current storage occupancy. Past records keep their stored source labels; the application supplies reproducible synthetic history rather than an unused snapshot-collection command or scheduler. Missing past days appear as missing, never zero. Rerunning seeding fills absent history dates with explicitly marked samples without overwriting existing history or stock.

## Interface decisions

Navy navigation, white working surfaces and blue primary actions separate navigation from operations. Green/free and red/occupied states include text, labels and icons. A1 uses a distinct blue striped tile. A details panel makes selecting a slot separate from moving a pallet. Unloading requires confirmation explaining the stock consequence. Native dialogs provide focus containment and Escape dismissal; busy operations disable dismissal. Tables scroll within their panels; the map and navigation adapt to phones. The chart includes a readable data table. Fonts use system fallbacks if Google Fonts is unavailable.

## Deferred work and limits

The project intentionally omits stock editing, multiwarehouse support, background queues, physical movement simulation, battery simulation, pagination for the small stock list, and enterprise identity. The UI shows only the 12 latest events (five per activity card); a complete searchable audit-history interface is deferred. Records persist, but there is no backup/retention automation. Both public GitHub repositories contain the source code. The UI and API are hosted on Render with durable PostgreSQL. Hosted role, stock, synchronization and restart-persistence browser checks passed. Free-tier sleep, database expiry and edge restrictions are documented in README. The complete automated integration suite was executed locally on SQLite, not against the hosted deployment.
