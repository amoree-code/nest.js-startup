-- CreateEnum
CREATE TYPE "example_status" AS ENUM ('ACTIVE', 'ARCHIVED');

-- CreateTable
CREATE TABLE "examples" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "status" "example_status" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "examples_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "examples_created_at_idx" ON "examples"("created_at");
