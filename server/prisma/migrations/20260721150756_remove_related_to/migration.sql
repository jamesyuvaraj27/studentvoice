/*
  Warnings:

  - You are about to drop the column `related_to` on the `complaints` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "complaints" DROP COLUMN "related_to";

-- DropEnum
DROP TYPE "RelatedTo";
