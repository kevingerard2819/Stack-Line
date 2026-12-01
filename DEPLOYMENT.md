# Deployment and submission

The public repository destinations are [Stack-Line (UI)](https://github.com/kevingerard2819/Stack-Line) and [Stack-Line-API (Django)](https://github.com/kevingerard2819/Stack-Line-API). Both repositories contain the published source. The services are deployed at [UI/login](https://stackline-kevingerard2819.onrender.com/) and [API](https://stackline-kevingerard2819-api.onrender.com/health/). Local automated tests and separate hosted browser checks passed.

## 1. Publish two repositories

Create two empty **public** GitHub repositories, one for the contents of `ui/`, one for `api/`. Each application's files must be at its repository root. Review `.gitignore`, keep credentials and databases out, commit and push. Update README links to the actual repositories and services.

```sh
git init
git add .
git commit -m "Build Stackline warehouse management application"
git branch -M main
git remote add origin <your-public-repository-url>
git push -u origin main
git rev-parse HEAD
```

Use the full 40-character SHA from **each** repository after final changes; do not submit abbreviated hashes. The connected GitHub integration returned HTTP 403 for writes. After the account owner completed GitHub CLI authorization, both repositories were pushed successfully using the CLI credential helper.

## 2. Deploy the Django API with durable PostgreSQL

The API repository now includes a `render.yaml` blueprint and `DEPLOY_RENDER.md` guide for a Free Python service plus Free PostgreSQL. The Blueprint was accepted by Render and used to provision the hosted API and database. Its three demo passwords are generated in the hosting environment rather than committed to source. The frontend is deployed separately using the real API URL, then the API's CORS origin is set to the real frontend origin.

The API includes a Dockerfile and Gunicorn Procfile. Use a provider supporting Python/Linux web services and a persistent PostgreSQL database. A current free option is Render's Free web service plus Free Postgres; verify the account remains eligible without adding a payment card. Do not choose paid instances or enable paid features for this assignment.

Render's [official free-tier documentation](https://render.com/docs/free) states that web services can use Free Postgres, that a free web service's filesystem is ephemeral, and that free databases expire after 30 days. Its [Docker hosting page](https://render.com/hosting/docker) describes no-card free hosting. Free web services sleep after inactivity. These provider limits must be disclosed; do not upgrade for uptime. A fresh database created near submission should cover the required 14 days, subject to provider availability.

Configure privately:

```text
DJANGO_DEBUG=false
DJANGO_SECRET_KEY=<new-strong-random-secret>
DJANGO_ALLOWED_HOSTS=<actual-api-hostname>
CORS_ALLOWED_ORIGINS=https://<actual-ui-hostname>
DATABASE_URL=<persistent-postgres-url>
EVAL_ADMIN_USERNAME=demo_admin
EVAL_ADMIN_PASSWORD=<unique-disposable-password>
EVAL_AUDITOR_USERNAME=demo_auditor
EVAL_AUDITOR_PASSWORD=<different-disposable-password>
EVAL_TECHNICIAN_USERNAME=demo_technician
EVAL_TECHNICIAN_PASSWORD=<third-disposable-password>
```

For a Python web service, build with `pip install -r requirements.txt`. An initial controlled start can run `python manage.py migrate --noinput && python manage.py seed_demo && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`. Once seeded, change the start command to migrations plus Gunicorn, omitting `seed_demo`, so restarts do not invalidate demo sessions. Free Render services do not offer a dashboard shell, so an initial setup command may be needed. Keep all passwords in private service environment settings, never shell arguments committed to source. Health check: `/health/`.

Hosted PostgreSQL migrations and seeding completed successfully. A pallet loaded through the hosted UI survived an API restart and fresh page load, and was then unloaded. This hosted browser check is separate from the local SQLite Playwright suite.

## 3. Deploy the UI

Deploy `ui/` as a static Vite site. Build command: `npm install && npm run build`; publish directory: `dist`. Set `API_BASE_URL=https://<actual-api-hostname>` during the build. The default `/` is the browser login URL. Both services must use HTTPS and the frontend API origin and backend CORS origin must match their real deployed values.

Sites can host the static UI once the external Django API exists. Its Worker server runtime cannot run this required Django backend. Do not replace Django with a Worker implementation merely to obtain a single-host deployment.

## 4. Verify and submit

- Check hosted login with all three roles, load/unload, dashboard and shuttle.
- Confirm two sessions synchronise, and refresh/restart does not lose hosted stock.
- Run the recorded Playwright command locally against a fresh SQLite database using environment credentials.
- Keep hosted passwords out of repositories, README and test logs.
- Update `README.md` links/results/known limits and commit final documentation.
- Submit both public repo URLs, exact SHAs, hosted UI/API/login URLs, demo credentials in separate private fields, `npm test`, and `README.md` in the invitation's Google Form.

Only one form submission is permitted. The candidate should review everything before submitting and understand the architecture and trade-offs for the follow-up interview.
