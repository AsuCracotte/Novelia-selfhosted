CREATE TABLE "Passkey" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "credId" TEXT NOT NULL,
    "publicKey" BLOB NOT NULL,
    "alg" INTEGER NOT NULL,
    "counter" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL DEFAULT '',
    "createdAt" REAL NOT NULL,
    "lastUsed" REAL NOT NULL DEFAULT 0,
    CONSTRAINT "Passkey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Passkey_credId_key" ON "Passkey"("credId");
