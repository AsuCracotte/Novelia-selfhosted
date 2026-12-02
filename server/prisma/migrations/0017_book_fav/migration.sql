-- Livre en favori (synchronisé : le plus récent gagne)
ALTER TABLE "BookState" ADD COLUMN "fav" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "BookState" ADD COLUMN "favUpdated" REAL NOT NULL DEFAULT 0;
