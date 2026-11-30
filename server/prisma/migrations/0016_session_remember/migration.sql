-- Sessions sans « Se souvenir de moi » : durée courte
ALTER TABLE "Session" ADD COLUMN "remember" BOOLEAN NOT NULL DEFAULT true;
