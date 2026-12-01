# Stackline · Warehouse control

A responsive warehouse application built with **React + TypeScript** and a **Django REST Framework API**. It includes a live 5×5 map, pallet loading/unloading, searchable stock, an auditor dashboard, database-backed shuttle status, and admin account management.

## Project status and links

The UI and API are separate applications. This repository contains the React UI at its root. The Django API belongs in [Stack-Line-API](https://github.com/kevingerard2819/Stack-Line-API); see its [setup README](https://github.com/kevingerard2819/Stack-Line-API/blob/main/README.md) for backend setup. Both repositories are public and contain the source code. See the [design decisions](DESIGN.md), [AI usage](AI_USAGE.md), and [deployment instructions](DEPLOYMENT.md).

| Destination | Status |
| --- | --- |
| Public UI repository | [kevingerard2819/Stack-Line](https://github.com/kevingerard2819/Stack-Line) |
| Public API repository | [kevingerard2819/Stack-Line-API](https://github.com/kevingerard2819/Stack-Line-API) |
| Hosted UI / login | [Open Stackline](https://stackline-kevingerard2819.onrender.com/) |
| Hosted API | [API readiness](https://stackline-kevingerard2819-api.onrender.com/health/) |
| Local UI / login | `http://127.0.0.1:5173/` |
| Local API | `http://127.0.0.1:8000/` |

Source is published in both public repositories. The UI, Django API and PostgreSQL database are deployed on Render. Hosted browser checks passed for all three roles, loading/unloading, cross-session updates, dashboard, shuttle and stock persistence across a service restart. Submit the final full commit SHA from each repository together with the URLs above.

## Runtimes

- Node.js **22.12+** (verified with 24.22.3).
- Python **3.12–3.13** (verified with 3.12).
- npm; `package-lock.json` records installed UI dependencies.
- Chromium installed through Playwright.

## Local setup

Clone the UI and API repositories into sibling `ui` and `api` directories, or use the provided directories. Create and activate a Python virtual environment in the API directory, then:

```sh
pip install -r requirements.txt
python manage.py migrate --noinput
```

Set these environment variables in the shell used for API seeding and in the shell used for tests. The organizer supplies them during evaluation. Choose your own disposable passwords locally; **there are no default passwords**.

```text
EVAL_ADMIN_USERNAME=demo_admin
EVAL_ADMIN_PASSWORD=<your-disposable-admin-password>
EVAL_AUDITOR_USERNAME=demo_auditor
EVAL_AUDITOR_PASSWORD=<your-disposable-auditor-password>
EVAL_TECHNICIAN_USERNAME=demo_technician
EVAL_TECHNICIAN_PASSWORD=<your-disposable-technician-password>
```

Passwords must have 12–128 characters and no whitespace. Hosted passwords must differ and must be supplied privately in the submission form. Never commit real passwords. Example `.env` files contain placeholders and are not automatically loaded into Django or Playwright; export the values in your shell. Vite reads its own environment files for frontend configuration.

In the API directory:

```sh
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

In a separate UI terminal:

```sh
npm install
npm start
```

Open `http://127.0.0.1:5173/`. Log in with one of the demo users and the corresponding password you supplied. Demo usernames are `demo_admin`, `demo_auditor`, and `demo_technician`; local evaluation can use other usernames through the supplied variables.

Seeding is repeatable and non-destructive to existing stock. It refreshes demo credentials, revokes their sessions, and creates absent locations, shuttle and sample history. A new warehouse starts with 14 synthetic pallets and 10 free locations. A1 is transfer-only and excluded from capacity. There is no automatic destructive reset.

## Environment and evaluator compatibility

| Variable | Use |
| --- | --- |
| `API_BASE_URL` | Frontend API origin at Vite startup/build; also used by tests |
| `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL` | Supported frontend fallback aliases |
| `HOST`, `PORT` | UI development bind address/port; defaults `127.0.0.1`, `5173` |
| `UI_BASE_URL` / `BASE_URL` | Playwright UI target; defaults to local UI |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Full JSON test reporter destination |
| Six `EVAL_*` variables | Demo account credentials for seeding/tests |
| `SQLITE_PATH` | API local database path; documented in API README |
| `CORS_ALLOWED_ORIGINS` | Exact UI origin(s) allowed by API |

The API base URL must be an origin, such as `http://127.0.0.1:8000`, without an `/api` suffix. The UI adds `/api` itself. Changing the hosted API origin requires rebuilding the static frontend. Non-default local UI origins must also be permitted through API CORS configuration.

The API's `evaluation.json` seeds after migrations and exposes `/health/`. UI and API readiness endpoints return successful unauthenticated responses. Applications run at each repository root. There is intentionally **no Playwright `webServer`** because the evaluator starts both services.

## Tests and recorded results

Start the real UI and API, export the same six credential variables, then from the UI directory:

```sh
npx playwright install chromium
npm test
```

Tests run noninteractively with one Chromium worker and no retries. JSON output includes every test, not only failures; its default destination is `test-results/results.json`. Set `PLAYWRIGHT_JSON_OUTPUT_FILE` to override it. Browser traces are disabled to avoid recording passwords/tokens. Failure diagnostics can still include form contents; treat test outputs as private until reviewed/redacted.

**Verified result on December 1, 2026: 8 passed, 0 failed, 0 skipped (54.1 seconds)** against the running local React/Django/SQLite application. The final recorded report is stored under `verification/`. TypeScript/Vite production build, strict unused-code checks, Django system checks and migration consistency checks also passed. Repeat seeding preserved all existing record counts; an explicit SQLite path was verified to override a PostgreSQL URL.

The suite covers:

1. Technician load, detail inspection, inventory search, and unload through the UI.
2. Auditor dashboard access, read-only UI and API permission denials.
3. Occupied-slot, duplicate identifier, invalid quantity and A1 safeguards.
4. Cross-session updates in both directions within five seconds.
5. A stale unload preserving a replacement pallet.
6. Admin user creation, password reset, token revocation, deactivation, and accessible sign-out at 1280×720.
7. Mobile map fit/navigation and shuttle display at 390×844.
8. Anonymous API denial, technician permission denials, and invalid UI login.

Initial execution failed because browser/network prerequisites were missing; that complete report is retained as `verification/initial-environment-failure.json`. The next execution had six passes and two failures: a cold-start login exceeded the initial assertion wait, and an exact accessible-name selector did not match a wrapped select label. The login allowance was increased to 15 seconds and the selector made specific to the role combobox. Tests then passed without retries. No application behavior was mocked to obtain those passes.

Fixtures use unique identifiers and unload their stock in cleanup. Inactive test users and archived pallet/movement records remain for traceability. Repeated runs do not require a destructive reset, but the suite expects at least two free locations and valid demo accounts. Use a dedicated evaluation database; a completely full existing warehouse cannot satisfy its fixture setup. Coverage does not include exhaustive concurrency stress or automated accessibility audits. The automated suite runs locally on SQLite; separate hosted browser checks exercised PostgreSQL, including stock persistence across a service restart.

## Source organisation

```text
src/
  App.tsx                  session, navigation, shared warehouse state
  api.ts                   authenticated requests and readable errors
  types.ts                 shared domain types
  components/
    ui.tsx                 dialogs, badges, empty states, activity
    Stats.tsx              warehouse counters
    PalletDialogs.tsx       load/unload workflows
    UserDialog.tsx          account editor
  pages/
    Warehouse.tsx           floor map and location details
    Inventory.tsx           searchable current stock
    Analytics.tsx           seven-day occupancy and daily table
    Shuttle.tsx             stored shuttle status
    Users.tsx               account management
    Login.tsx               sign-in
  styles.css                responsive visual system
tests/warehouse.spec.ts     Chromium integration suite
```

## Limits and attribution

Read [DESIGN.md](DESIGN.md) for assumptions and safeguards. Historical samples are illustrative and visibly labelled; no automated midnight snapshot scheduler is installed. The UI/API are live over HTTPS with persistent PostgreSQL. The candidate must still review the submission and complete the invitation Google Form, supplying hosted passwords privately. This is an assessment implementation, not a production automation controller.

React, Django, DRF, Vite, TypeScript, Playwright and Lucide are third-party libraries. Icons come from Lucide; typography uses Google Fonts DM Sans/Manrope with system fallbacks. AI involvement and verification are described in [AI_USAGE.md](AI_USAGE.md).


## Hosted demo and delivery limits

The frontend is a Render Static Site; the API is a Free Python/Gunicorn service with a Free PostgreSQL 18 database in Singapore. No hosting payment or payment card was added for this deployment. The static frontend's build uses `API_BASE_URL` pointing to the API above; the API permits the exact frontend origin through CORS. Automatic service deploys are disabled; deploy later code changes deliberately.

The hosted users are `demo_admin`, `demo_auditor`, and `demo_technician`. Their three different disposable passwords were generated privately in Render. Retrieve the corresponding `EVAL_*_PASSWORD` values from the API service's private Environment settings; they are deliberately absent from source, README and test logs.

The API sleeps on inactivity and may need 50 seconds or more to wake. The client normally times out a request after 12 seconds; on a cold start, allow the service to wake and retry login. Free PostgreSQL expires 30 days after creation, and free usage limits/provider outages can affect availability. Keep the demo available through the assessment's required 14-day review period where permitted; do not purchase an upgrade. See [Render's free-tier limits](https://render.com/docs/free).

In this development environment, direct non-browser HTTP readiness requests encountered the hosting edge's JavaScript/cookie challenge. Normal browser access, hosted UI-to-API requests and the API's browser readiness page worked. The evaluator's required automated suite targets locally started UI/API services; the committed local JSON results are separate from the hosted browser checks. Disclose the edge restriction in the submission's limitations field.

Hosted verification is recorded in [verification/hosted-checks.json](verification/hosted-checks.json). The test pallet was unloaded after the restart check, restoring 14 occupied and 10 free storage locations. Its two movement records remain in history.
