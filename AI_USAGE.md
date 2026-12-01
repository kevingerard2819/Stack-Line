# AI usage

OpenAI Codex assisted with interpreting the brief, architecture, visual design, React/TypeScript implementation, Django/DRF implementation, database migrations, synthetic fixtures, Playwright tests, setup scripts and documentation.

The code was generated for this assessment, not copied from an existing assessment. Runtime dependencies include React, Vite, Django, DRF and Lucide icons; upstream package licenses apply. DM Sans and Manrope are loaded from Google Fonts with local font fallbacks. No purchased assets or paid APIs are required.

At the candidate's request, Codex also reviewed both repositories for dead code and unnecessary scope. The cleanup removed the unused identity endpoint, unused response fields/exports, duplicate React user state, unused cookie-session middleware/settings, the unscheduled historical-snapshot command, and Docker/Procfile alternatives not used by the native Render deployment. All declared dependencies and CSS classes had current uses and were retained. TypeScript now checks unused locals and parameters during the normal build. Historical data and stock safeguards were retained.

## Verification actually performed

- Installed dependencies in an isolated local Python environment and the UI directory.
- Generated and applied Django migrations on SQLite; ran Django system checks.
- Built the UI with TypeScript checking and Vite production bundling.
- Started both real local applications and ran candidate-authored Chromium Playwright tests against them. Final counts and recorded JSON results are listed in README and `verification/`.
- Tested real role restrictions through direct API calls as well as UI behavior. Tests read disposable credentials from environment variables.
- Checked cross-session refresh, inventory safeguards, account reset/deactivation and a mobile viewport.
- Prepared a free-tier Render API/PostgreSQL blueprint and validated it against Render's official JSON Schema. Subsequently created the Free API/PostgreSQL resources and static UI through the authenticated Render Dashboard, then exercised the hosted app in a browser.

## Corrections and environment issues

Review caught an unload-confirmation risk: live updates could otherwise change the pallet referenced by an open dialog. The dialog now retains the original pallet snapshot, and the backend requires the matching pallet ID before releasing a location.

The first test attempt failed before exercising the application because Chromium was absent and sandbox network access was restricted. A complete JSON record is retained as `verification/initial-environment-failure.json`. A browser was subsequently installed and tests were rerun with local network access. The next execution passed six tests and exposed a cold-start assertion timeout and an overly strict select-label test locator. These were corrected as described in README; all eight tests subsequently passed without retries. Final desktop/mobile screenshots were inspected, with no browser page errors and no mobile horizontal overflow. Repeat seeding and explicit SQLite-path priority were also verified. Other actual failures and their corrections are described with final verification results; passing results are not inferred from source review.

## Ownership and remaining uncertainty

The candidate must review and understand all generated code before submitting it, and adapt this file to describe any further work. No claim is made that a human has independently reviewed every line or rehearsed the follow-up interview. Hosted browser checks exercised PostgreSQL separately from the local automated suite. All three logins, role-specific controls, admin dashboard/team inspection, load/unload, cross-session changes, shuttle data and stock persistence across a service restart were checked. Test coverage is bounded and does not prove every race condition, accessibility requirement, or deployment environment.

Hosted browser review exposed a sidebar overflow issue at a short desktop height: the sign-out control could fall below the viewport. The sidebar now scrolls, its optional note is hidden on short screens, and the admin integration test verifies sign-out at 1280×720. All eight tests passed after the correction.


During initial API provisioning, the first deployment rejected health checks with HTTP 400 before the Blueprint's hostname setting was applied. It was canceled; the replacement deployment became live. The exact frontend CORS origin was saved and the API restarted to apply it. Raw non-browser readiness attempts were challenged by the hosting edge; the browser readiness endpoint returned the expected JSON. These limits are disclosed rather than counted as passing HTTP-client checks. Hosted passwords were used only in the private verification session and were not committed or written to test logs.

The YAGNI cleanup passed the production build, Django checks and all eight local integration tests (90.7 seconds, no retries). An earlier run timed out in the admin test during an interrupted execution; the complete rerun passed without changing assertions.
