-- CreateTable
CREATE TABLE "TravelOrder" (
    "id" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TravelOrder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TravelOrder_createdAt_idx" ON "TravelOrder"("createdAt");
