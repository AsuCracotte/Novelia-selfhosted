# Novelia

**A simple EPUB reader you host yourself.** Read in the browser, on your phone (installable web app),
or with the desktop apps for Windows, macOS and Linux. Your reading position, bookmarks, highlights,
collections and custom covers stay in sync across all of them.

![Library](server/public/img/en-library.webp)

*Version française de la documentation : [README.fr.md](README.fr.md)*

## Features

- **Library**: covers, “continue reading”, search, automatic *Reading / Unread / Finished* categories, your own collections
- **Custom covers**: pick an image, or right-click (long-press on phones) an illustration inside the book
- **Reading**: paginated or scrolling, 7 themes, reading fonts, size, line spacing, margins, justification
- **Notes**: bookmarks and highlights in 8 colours, map of the book, Markdown export
- **Writing**: write your own book chapter by chapter (saved on every keystroke, version history, synced), export it as EPUB
- **Read aloud**: natural neural voices (Piper, 5 French and 4 English, women and men) generated on your server — about 250 MB of RAM while speaking, ~550 MB more in the Docker image
- **Sync** between every device through your server; works offline once a book is downloaded
- **Accounts**: email confirmation, password reset by email, passkeys, two-factor authentication (authenticator app, code by email, approval from another signed-in device, recovery codes), sign-in alerts, device list
- **English and French** interface, emails and error messages

## Repository layout

| Folder | What it is |
|---|---|
| [`server/`](server) | Node.js server (Fastify + Prisma + SQLite): sync API, accounts, and the website it serves — home page `/`, reader `/app/`, downloads `/download` |
| [`desktop/`](desktop) | Windows, macOS and Linux app (Electron) that opens the reader of *your* server |

## Quick start (server)

Requirements: Docker with Compose.

```bash
git clone https://github.com/<you>/novelia.git
cd novelia/server
cp .env.example .env        # then edit PUBLIC_URL and the SMTP settings
docker compose up -d --build
```

Novelia is now on <http://127.0.0.1:8787>. Open `/app/`, create your account and confirm it with the emailed link
(without SMTP, the link is printed in `docker compose logs novelia`).

### Putting it on the internet

The container only listens on `127.0.0.1`. Pick one:

- **Cloudflare Tunnel** (no open port): create a tunnel in Cloudflare Zero Trust pointing to `http://novelia:8787`,
  paste its token in `TUNNEL_TOKEN`, then `docker compose --profile tunnel up -d --build`.
- **Reverse proxy** with HTTPS, e.g. Caddy:
  ```
  novelia.example.org {
      reverse_proxy 127.0.0.1:8787
  }
  ```

HTTPS is required for phones to install the web app.

### Settings (`server/.env`)

| Variable | Default | |
|---|---|---|
| `PUBLIC_URL` | `http://127.0.0.1:8787` | Public address, used in emails and the QR code |
| `ALLOW_SIGNUP` | `true` | Set to `false` to close registrations |
| `QUOTA_MB` | `2048` | Storage per account |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | — | Outgoing email (port 465 = TLS, otherwise STARTTLS) |
| `GOOGLE_TTS_KEY` | — | Optional: natural read-aloud voices (Google Cloud Text-to-Speech, Chirp 3 HD). The text being read is sent to Google; without a key, the local Piper voices are used |
| `AZURE_TTS_KEY`, `AZURE_TTS_REGION` | — | Optional: natural read-aloud voices from Microsoft Azure Speech (Denise, Henri, Vivienne…; free tier 500,000 characters/month). Region as shown in the Azure portal, e.g. `westeurope`. The text being read is sent to Microsoft |
| `GOOGLE_TTS_DAILY_CHARS` | `200000` | Characters per account and per day sent to Google or Microsoft (protects your bill; phrases already spoken are cached) |
| `TUNNEL_TOKEN` | — | Only for the `tunnel` profile |
| `NOVELIA_SECRET` | — | Optional, replaces `data/secret.key` (encrypts 2FA secrets) |

### Backups

Back up the whole `server/data/` folder: `novelia.db`, `files/`, `covers/`, `avatars/` and **`secret.key`**
(without it, existing two-factor authentications stop working).

### Offering the apps on `/download`

Put installers in `server/downloads/` (no restart needed). The page picks the newest file of each kind by name:
`Novelia-Setup-X.Y.Z.exe`, `Novelia-X.Y.Z-mac-arm64.zip`, `Novelia-X.Y.Z-mac-x64.zip`, `Novelia-X.Y.Z-linux.deb`.

## Building the apps

Built from Linux (Wine is needed for the Windows installer):

```bash
cd desktop
npm ci
NOVELIA_URL=https://novelia.example.org node build.js all   # or: win, mac, linux
```

Files end up in `desktop/dist/`. They are not signed by Microsoft or Apple: Windows shows a SmartScreen warning
(*More info → Run anyway*); the macOS app is ad-hoc signed at build time with
[rcodesign](https://github.com/indygreg/apple-platform-rs) (in `~/.local/bin` or `$RCODESIGN`), so on first launch
users only need *System Settings → Privacy & Security → Open Anyway*.

The apps open the server given in `NOVELIA_URL` at build time. To point an installed app at another server,
start it with `NOVELIA_URL` set (for example `NOVELIA_URL=https://other.example.org novelia` on Linux).
The Linux `.deb` (Debian, Ubuntu and derivatives) installs with `sudo apt install ./Novelia-X.Y.Z-linux.deb`
and replaces the former GTK app.
Installed apps update themselves from the installers in `server/downloads/`.

### Legal pages

The website serves terms of use, privacy, cookies and legal notice pages (`/conditions`, `/confidentialite`,
`/cookies`, `/mentions-legales`). Their text is in `server/public/site-i18n.js` (keys `lgDoc…`), in French and
English. Replace the placeholders (`[Nom de l’éditeur]`, `[Publisher name]`, `[Ville]`, `[City]`,
`[adresse du serveur]`, `[server address]`, `contact@example.org`) with your own details, and check that the
rest matches how you run your server.

## Security notes

- Passwords hashed with scrypt; checked against known breaches (Have I Been Pwned, k-anonymity)
- Session tokens and email links stored as SHA-256 hashes only; sessions expire
- Rate limiting on sign-in, registration and sensitive actions; strict security headers and CSP
- The container runs as an unprivileged user on a read-only filesystem

## License

[MIT](LICENSE)
