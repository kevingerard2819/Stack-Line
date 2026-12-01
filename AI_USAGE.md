# AI usage

OpenAI Codex assisted with interpreting the brief, architecture, visual design, React/TypeScript implementation, Django/DRF implementation, database migrations, synthetic fixtures, Playwright tests, setup scripts and documentation.

The code was generated for this assessment, not copied from an existing assessment. Runtime dependencies include React, Vite, Django, DRF and Lucide icons; upstream package licenses apply. DM Sans and Manrope are loaded from Google Fonts with local font fallbacks. No purchased assets or paid APIs are required.

## Verification actually performed

- Installed dependencies in an isolated local Python environment and the UI directory.
- Generated and applied Django migrations on SQLite; ran Django system checks.
- Built the UI with TypeScript checking and Vite production bundling.
- Started both real local applications and ran candidate-authored Chromium Playwright tests against them. Final counts and recorded JSON results are listed in README and `verification/`.
- Tested real role restrictions through direct API calls as well as UI behavior. Tests read disposable credentials from environment variables.
- Checked cross-session refresh, inventory safeguards, account reset/deactivation and a mobile viewport.
- Prepared a free-tier Render API/PostgreSQL blueprint and validated it against Render's official JSON Schema. This does not establish that resources were created or that hosted PostgreSQL was exercised.

## Corrections and environment issues

Review caught an unload-confirmation risk: live updates could otherwise change the pallet referenced by an open dialog. The dialog now retains the original pallet snapshot, and the backend requires the matching pallet ID before releasing a location.

The first test attempt failed before exercising the application because Chromium was absent and sandbox network access was restricted. A complete JSON record is retained as `verification/initial-environment-failure.json`. A browser was subsequently installed and tests were rerun with local network access. The next execution passed six tests and exposed a cold-start assertion timeout and an overly strict select-label test locator. These were corrected as described in README; all eight tests subsequently passed without retries. Final desktop/mobile screenshots were inspected, with no browser page errors and no mobile horizontal overflow. Repeat seeding and explicit SQLite-path priority were also verified. Other actual failures and their corrections are described with final verification results; passing results are not inferred from source review.

## Ownership and remaining uncertainty

The candidate must review and understand all generated code before submitting it, and adapt this file to describe any further work. No claim is made that a human has independently reviewed every line or rehearsed the follow-up interview. PostgreSQL and public hosted operation require separate verification. Test coverage is bounded and does not prove every race condition, accessibility requirement, or deployment environment.

Hosted browser review exposed a sidebar overflow issue at a short desktop height: the sign-out control could fall below the viewport. The sidebar now scrolls, its optional note is hidden on short screens, and the admin integration test verifies sign-out at 1280×720. All eight tests passed after the correction.
