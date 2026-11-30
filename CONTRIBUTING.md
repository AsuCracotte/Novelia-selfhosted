# Contributing to Novelia

Thanks for wanting to help! Bug reports, translations, fixes and small features are all welcome.
This guide explains how the repository fits together and what a good pull request looks like.

*Les contributions en français sont les bienvenues aussi.*

## Before you start

- **Bugs**: open an issue with what you did, what you expected, what happened, and your platform
  (browser, Windows, macOS, Linux distribution, server version shown in the app footer).
  For a crash of the desktop app, attach the crash report (see [Desktop app](#desktop-app-desktop)).
- **Features**: open an issue first so we can agree on the idea before you spend time on it.
  Novelia aims to stay calm and simple: one clear way to do each thing beats many options.
- **Security problems**: you can open a public issue without disclosing sensitive information. Contact the maintainer privately is better (see [AsuCracotte Github profile](https://github.com/AsuCracotte)) and give them time to ship a fix before you publish anything.

## Repository layout

| Folder | Stack | What lives there |
|---|---|---|
| `server/` | Node.js 22, Fastify, Prisma, SQLite | API, accounts, sync, read-aloud, and the static website (`server/public/`) |
| `server/public/app/` | Plain HTML, CSS and JavaScript (no build step) | The reader web app, also loaded by the desktop apps |
| `desktop/` | Electron, electron-builder | Windows, macOS and Linux apps that open the reader of a server |

## Running things locally

### Server

The easiest way is Docker, exactly like in production:

```bash
cd server
cp .env.example .env          # PUBLIC_URL=http://localhost:8787 is fine for local work
docker compose up -d --build
docker compose logs -f novelia
```

Without SMTP settings, every email (account confirmation, sign-in codes, password reset) is printed in the logs,
so you can follow the links and codes from there.

Without Docker (Node.js 22 and a C++ toolchain for `better-sqlite3`):

```bash
cd server
npm ci
npx prisma migrate deploy
node src/index.js
```ed in th

Use `http://localhost:8787` rather than `127.0.0.1`: passkeys only work on a dom+ain name (or `localhost`).

### Web app

The reader in `server/public/app/` has no build step: edit the files and reload the page.
The service worker caches the app, so after a change either use a private window or bump the cache name
at the top of `server/public/app/sw.js` (`novelia-app-vNN`). Bump `APPV` in `app.js` and `version.json`
together when you prepare a release: the app compares them to offer the update.

### Desktop app (`desktop/`)

```bash
cd desktop
npm ci
NOVELIA_URL=http://localhost:8787/app/ npx electron .
```

Builds for Windows, macOS and Linux are made from Linux with `node build.js` (see the README).
When the app crashes on macOS, the report is in *Console.app → Crash Reports* (`Novelia-….ips`).
Starting the app from a terminal also prints its errors:
`/Applications/Novelia.app/Contents/MacOS/Novelia`. The app keeps its data in
`~/Library/Application Support/Novelia` (macOS), `%APPDATA%\Novelia` (Windows) and `~/.config/Novelia` (Linux).

## Tests

```bash
cd server
npm ci
npm test
```

Tests use Node's built-in test runner (`node:test`). Tests that need the database are skipped when
`better-sqlite3` does not load on your machine: run `npm rebuild better-sqlite3` (it needs Python, `make` and a C++ compiler).

Add a test when you change something that can silently break: API behaviour, merging of synced data,
anything about accounts, passwords or tokens.

## Changing the database

1. Edit `server/prisma/schema.prisma`.
2. Add a new folder in `server/prisma/migrations/` with the next number (`0013_my_change/migration.sql`).
   Generate the SQL with `npx prisma migrate diff` and check it by hand. Never edit a migration that was already released:
   people's servers have applied it.
3. Migrations run automatically when the container starts.

Existing installs must keep working after an update: give new columns a default value, and never drop
or rename data without a migration that carries it over.

## Translations

The interface is in English and French. Every text exists in both languages:

- web app: the `fr` and `en` objects at the top of `server/public/app/app.js`
- emails and server errors: `server/src/i18n.js`
- website pages: `server/public/site-i18n.js`
- desktop app menus: `desktop/main.js`

A pull request that adds a text must add it at least in english. French translation will be added by the maintainers or the community. 
Adding a new language means adding a new object next to `fr` and `en` in each of those files.

## Code style

- JavaScript and HTML/CSS are formatted with [Prettier](https://prettier.io) (`--print-width 100`).
- Keep the code small and readable. Prefer the standard library and the platform (Node's `crypto`,
  the browser's APIs) over a new dependency; a new dependency needs a good reason in the pull request.
- No build step for the web app: it must keep running as plain files.
- Keep the violet accent (`#6d5bd0`) and the existing look; for UI changes include a screenshot in light and dark mode.

## Security rules

Novelia stores people's accounts and books, so a few rules are not negotiable:

- Validate every input that comes from a request. Rate-limit anything that can be guessed (codes, passwords, tokens).
- Store secrets (session tokens, email links, codes) as hashes only, never in clear.
- Never log passwords, tokens or codes.
- Every sensitive action (password, two-factor settings, account deletion) asks for the password again
  and, when two-factor authentication is on, a code. Adding a passkey asks for one of the two, the user's choice.
- Never commit `.env`, `server/data/` or any key.

## Pull requests

1. Fork the repository and create a branch from `main` (`fix/sync-covers`, `feat/epub-tables`…).
2. Keep each pull request about one thing. Small pull requests get reviewed faster.
3. Run the tests, and try your change in the app (web, and desktop if you touched it).
4. Describe what changed, why, and how you tested it. Link the issue it closes.

By contributing, you agree that your contribution is released under the [MIT License](LICENSE).
