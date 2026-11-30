# Novelia

**Une liseuse EPUB élégante et sans publicité, que vous hébergez vous-même.** Lisez dans le navigateur, sur votre
téléphone (appli web installable) ou avec les applis Windows, macOS et Linux : position de lecture, marque-pages,
surlignages, collections et couvertures personnalisées sont synchronisés partout.

*English version: [README.md](README.md)*

## Contenu du dépôt

| Dossier | Contenu |
|---|---|
| [`server/`](server) | Serveur Node.js (Fastify + Prisma + SQLite) : API de synchro, comptes, et le site — accueil `/`, lecteur `/app/`, téléchargements `/download` |
| [`desktop/`](desktop) | Appli Windows, macOS et Linux (Electron) qui ouvre le lecteur de *votre* serveur |

## Installer le serveur

Il faut Docker et Compose.

```bash
git clone https://github.com/<vous>/novelia.git
cd novelia/server
cp .env.example .env        # puis renseignez PUBLIC_URL et le SMTP
docker compose up -d --build
```

Novelia répond sur <http://127.0.0.1:8787>. Ouvrez `/app/`, créez votre compte et confirmez-le avec le lien reçu par mail
(sans SMTP, le lien s’affiche dans `docker compose logs novelia`).

**Accès depuis Internet** : soit un tunnel Cloudflare (aucun port ouvert ; jeton dans `TUNNEL_TOKEN`, puis
`docker compose --profile tunnel up -d --build`), soit un proxy inverse HTTPS (Caddy, nginx…) vers `127.0.0.1:8787`.
Le HTTPS est indispensable pour installer l’appli sur téléphone.

**Sauvegarde** : tout le dossier `server/data/`, en particulier `secret.key` (sans lui, la double authentification
des comptes ne fonctionne plus).

**Téléchargements** : déposez les installeurs dans `server/downloads/` avec les noms
`Novelia-Setup-X.Y.Z.exe`, `Novelia-X.Y.Z-mac-arm64.zip`, `Novelia-X.Y.Z-mac-x64.zip`, `Novelia-X.Y.Z-linux.deb`.

## Construire les applis

```bash
cd desktop && npm ci && NOVELIA_URL=https://novelia.exemple.org node build.js all   # ou : win, mac, linux (Wine requis pour Windows)
```

Les applis ouvrent le serveur donné dans `NOVELIA_URL` au build. Pour viser un autre serveur avec une appli installée,
lancez-la avec `NOVELIA_URL` (par exemple `NOVELIA_URL=https://autre.exemple.org novelia` sous Linux).
Le `.deb` Linux s’installe avec `sudo apt install ./Novelia-X.Y.Z-linux.deb` et remplace l’ancienne appli GTK.
Les applis installées se mettent à jour à partir des installeurs de `server/downloads/`.

**Pages légales** : conditions, confidentialité, cookies et mentions légales (`/conditions`, `/confidentialite`,
`/cookies`, `/mentions-legales`) sont dans `server/public/site-i18n.js` (clés `lgDoc…`). Remplacez les champs
`[Nom de l’éditeur]`, `[Ville]`, `[adresse du serveur]`, `contact@example.org` (et leurs équivalents anglais) par vos
informations, et vérifiez que le reste correspond à votre hébergement.

Les applis ne sont pas signées par Microsoft ni Apple : sous Windows, « Informations complémentaires → Exécuter quand même » ;
l’appli macOS est signée ad hoc au build par [rcodesign](https://github.com/indygreg/apple-platform-rs) (dans `~/.local/bin`
ou `$RCODESIGN`), il suffit au premier lancement de « Réglages Système → Confidentialité et sécurité → Ouvrir quand même ».

Toutes les options sont détaillées dans le [README anglais](README.md). Licence [MIT](LICENSE).
