-- Statistiques de lecture : par appareil et par jour, [secondes, pages] (fusion : le maximum gagne)
ALTER TABLE "User" ADD COLUMN "stats" TEXT NOT NULL DEFAULT '{}';
