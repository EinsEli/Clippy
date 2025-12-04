/*
  Warnings:

  - You are about to drop the column `rawUrl` on the `Clip` table. All the data in the column will be lost.
  - You are about to drop the column `url` on the `Clip` table. All the data in the column will be lost.
  - Added the required column `driveFileId` to the `Clip` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Clip" DROP COLUMN "rawUrl",
DROP COLUMN "url",
ADD COLUMN     "driveFileId" TEXT NOT NULL;
