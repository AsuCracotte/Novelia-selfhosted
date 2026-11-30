-- Note du livre sur 5 et commentaire facultatif (synchronisés : le plus récent gagne)
ALTER TABLE "BookState" ADD COLUMN "reviewStars" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "BookState" ADD COLUMN "reviewText" TEXT NOT NULL DEFAULT '';
ALTER TABLE "BookState" ADD COLUMN "reviewUpdated" REAL NOT NULL DEFAULT 0;
