/*
  Warnings:

  - A unique constraint covering the columns `[linkedInEmail]` on the table `user` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "user" ADD COLUMN     "linkedInEmail" TEXT,
ADD COLUMN     "linkedInEncryptedPassword" TEXT,
ADD COLUMN     "linkedInToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "user_linkedInEmail_key" ON "user"("linkedInEmail");
