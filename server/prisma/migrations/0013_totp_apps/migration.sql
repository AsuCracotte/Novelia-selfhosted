CREATE TABLE "TotpApp" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "secret" TEXT NOT NULL,
    "lastStep" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL DEFAULT '',
    "createdAt" REAL NOT NULL,
    "lastUsed" REAL NOT NULL DEFAULT 0,
    CONSTRAINT "TotpApp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "TotpApp" ("id", "userId", "secret", "lastStep", "createdAt")
SELECT lower(hex(randomblob(12))), "id", "mfaSecret", "mfaLastStep", CAST(strftime('%s', 'now') AS REAL)
FROM "User" WHERE "mfaEnabled" = 1 AND "mfaSecret" <> '';

UPDATE "User" SET "mfaSecret" = '', "mfaLastStep" = 0 WHERE "mfaEnabled" = 1;
