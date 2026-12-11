# Naija Kitchen

A recipe-sharing web app for Nigerian dishes from different tribes. Guests can browse public recipes, and members can share their own, with ingredients, steps and photos.

Built by Nathan, Chidumaga, Frank and Vic for COM619 DevOps at Solent University.

## Links

| What | Link |
|---|---|
| Live site | https://naija-kitchen-solent.vercel.app |
| Staging site | https://naija-kitchen-staging.vercel.app |
| Kanban board | https://github.com/users/ChidumagaOkoyeuzu/projects/8 |
| Figma mockups and style guide | [Figma link] |

## Features

**Guests**
- Browse public recipes with thumbnails
- View a recipe's ingredients, steps and photos
- Sign up

**Members**
- Log in and log out
- Edit profile and profile picture
- Preferences: dark mode, and metric or imperial units
- Create, edit and delete own recipes, with ingredients, steps and photos
- Make a recipe public or private
- Like and favourite recipes
- Rate recipes from 1 to 5 stars
- Add, edit and delete own comments

**Our extras**
- Every recipe has a tribe, with a tribe filter
- A page for each tribe
- Starter recipes loaded in, so the site isn't empty

**Left out on purpose (future work):** following/feed, meal planner, admin dashboard, password reset, social login.

## Running it locally

You need Node.js 20 or newer, and access to our Neon project.

1. Clone the repo and install packages (this also sets up Prisma):
   ```bash
   git clone https://github.com/ChidumagaOkoyeuzu/DevOps.git
   cd DevOps
   npm install
   ```
2. In Neon, create your own branch from `production` (e.g. `dev-yourname`, auto-delete set to Never).
3. Copy the settings template and fill in your branch's connection strings:
   ```bash
   cp .env.example .env
   ```
   - `DATABASE_URL`: connection string with pooling **off**
   - `DATABASE_URL_POOLED`: connection string with pooling **on**
   - `BETTER_AUTH_SECRET`: any long random text (make one with `openssl rand -base64 32`)
   - `BETTER_AUTH_URL`: `http://localhost:3000`
4. Create the tables in your branch and add the starter recipes:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```
5. Start the app:
   ```bash
   npm run dev
   ```
6. Open http://localhost:3000. To check the database is connected, open http://localhost:3000/api/health. It should show `{"status":"ok","database":"ok"}`.

Never commit `.env`. It holds your database password.

## Running the tests

| Command | What it tests |
|---|---|
| `npm test` | Unit tests (no database needed) |
| `npm run test:coverage` | The same, with the coverage report (must stay at 70% or more) |
| `npm run test:integration` | Server code against a real database. Only runs against a database on your own computer (`localhost`), because it empties it |
| `npm run test:e2e` | A real browser clicking through the built app, plus automatic accessibility checks (axe). Run `npx playwright install chromium` once, then `npm run build` before each run. It uses the database in your `.env` and adds test accounts to it |

CI runs all four on every pull request.

## Environments

| Environment | Branch | Address | Database (Neon branch) |
|---|---|---|---|
| Live | `main` | https://naija-kitchen-solent.vercel.app | `production` |
| Staging | `develop` | https://naija-kitchen-staging.vercel.app | `staging` |
| PR preview | any PR | link posted on the PR by Vercel | `staging` |

Settings for live and staging are stored in Vercel, never in the repo.
After a merge, CI applies new database migrations to staging (`develop`) or live (`main`) by itself.

## Releasing and rolling back

The live site only updates when the tests pass:

1. A release PR from `develop` into `main` needs green checks and an approval before it can merge.
2. Merging starts the checks again on `main`, and Vercel builds the new version at the same time.
3. Vercel's **Deployment Checks** hold the new version back until "Lint, format and build", "Integration tests (real database)" and "End-to-end tests (browser)" pass on that commit. If one fails, the old version stays live.
4. Once they pass, Vercel switches the live address to the new version.

**If a release breaks the live site:**

1. Vercel → the `naija-kitchen` project → **Deployments**, find the previous production deployment (marked *Production* or *Current* before) → **⋯** → **Instant Rollback**. The live address points back at it within seconds. No code changes.
2. Then fix it properly: open a PR into `develop` that reverts or fixes the change (`git revert <commit>` for a whole PR), and release again. Vercel keeps the rolled-back version live until a new release is promoted.
3. Database changes are not rolled back automatically. If the bad release added a migration, the fix is a new migration that undoes it, never editing an old one.

## Monitoring

| What | Where |
|---|---|
| Live checks (every hour: API, response times, browser checks on live and staging) | [Actions → Live checks](https://github.com/ChidumagaOkoyeuzu/DevOps/actions/workflows/live-checks.yml) |
| Alerts | An open issue titled "Live site check failed" on the board |
| Visits | Vercel → `naija-kitchen` → **Analytics** |
| Page speed from real visitors | Vercel → `naija-kitchen` → **Speed Insights** |
| Logs (requests and our `lib/log.ts` events) | Vercel → `naija-kitchen` → **Logs** |

## Project docs

- [CONTRIBUTING.md](CONTRIBUTING.md): how we branch, review and release
- [TECH_STACK.md](TECH_STACK.md): what we use and why
- [er-diagram.md](er-diagram.md): database tables and links
- [Docs/Scrum](Docs/Scrum): weekly scrum notes

## Licence

[Apache License 2.0](LICENSE)
