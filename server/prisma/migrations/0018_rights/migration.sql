ALTER TABLE "EmailToken" ADD COLUMN "data" TEXT NOT NULL DEFAULT '';
ALTER TABLE "User" ADD COLUMN "noStats" BOOLEAN NOT NULL DEFAULT false;
UPDATE "BookState" SET "title" = '', "author" = '', "cfi" = '', "progress" = 0, "nameTitle" = '' WHERE "removed" IS NOT NULL;
UPDATE "Draft" SET "data" = json_set("data", '$.title', '', '$.author', '', '$.desc', '', '$.cover', '') WHERE json_extract("data", '$.deleted') = 1;
