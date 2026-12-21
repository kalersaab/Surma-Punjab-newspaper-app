-- CreateEnum
CREATE TYPE "AdPosition" AS ENUM ('left', 'right');

-- CreateTable
CREATE TABLE "ads" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "image" TEXT NOT NULL DEFAULT '',
    "url" TEXT NOT NULL DEFAULT '',
    "position" "AdPosition" NOT NULL DEFAULT 'left',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ads_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ads_position_idx" ON "ads"("position");

-- CreateIndex
CREATE INDEX "ads_active_idx" ON "ads"("active");
