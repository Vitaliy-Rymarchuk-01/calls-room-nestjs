/*
  Warnings:

  - A unique constraint covering the columns `[user_id,room_id]` on the table `bookings` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `user_id` to the `bookings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."bookings" ADD COLUMN     "user_id" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "bookings_user_id_room_id_key" ON "public"."bookings"("user_id", "room_id");

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("_id") ON DELETE RESTRICT ON UPDATE CASCADE;
