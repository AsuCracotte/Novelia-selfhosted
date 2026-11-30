FROM node:22-bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates python3 make g++ curl \
    && rm -rf /var/lib/apt/lists/*
# Read-aloud: Piper and its voices (~550 MB). Each download is checked against tts/voices.sha256.
# This layer stays cached until the voice list changes, so rebuilds are fast.
COPY tts /tmp/tts
RUN sh /tmp/tts/install.sh /opt/piper && rm -rf /tmp/tts
WORKDIR /app
COPY package*.json ./
RUN npm ci && npm cache clean --force
COPY prisma ./prisma
RUN npx prisma generate
COPY src ./src
COPY public ./public
# Runs without root (uid 1000 = the image's "node" user). Your data lives in the /data volume.
ENV NODE_ENV=production TTS_DIR=/opt/piper DATA_DIR=/data DATABASE_URL=file:/data/novelia.db HOME=/tmp
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 8787
# On every start: apply pending database migrations, then start the server.
# Installs made before the rename used folio.db: it is renamed to novelia.db once, then kept.
CMD ["sh", "-c", "cd \"$DATA_DIR\" && if [ -e folio.db ] && [ ! -e novelia.db ]; then for x in '' -wal -shm -journal; do if [ -e folio.db$x ]; then mv folio.db$x novelia.db$x; fi; done; fi; cd /app && ./node_modules/.bin/prisma migrate deploy && exec node src/index.js"]
