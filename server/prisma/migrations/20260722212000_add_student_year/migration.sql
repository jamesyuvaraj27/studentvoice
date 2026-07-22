/*
  Warnings:

  - Added the required column `year` to the `complaints` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "StudentYear" AS ENUM ('FIRST', 'SECOND', 'THIRD', 'FOURTH');

-- AlterTable
ALTER TABLE "complaints" ADD COLUMN "year" "StudentYear" NOT NULL;

-- CreateIndex
CREATE INDEX "idx_complaints_year" ON "complaints"("year");
