-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('MEAL_BREAKFAST', 'MEAL_LUNCH', 'MEAL_SNACK', 'NAP_START', 'NAP_END', 'POTTY', 'MOOD', 'NOTE');

-- CreateTable
CREATE TABLE "Child" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "photoUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Child_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyEvent" (
    "id" TEXT NOT NULL,
    "childId" TEXT NOT NULL,
    "eventType" "EventType" NOT NULL,
    "eventTime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" JSONB,
    "note" TEXT,
    "loggedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DailyEvent_childId_eventTime_idx" ON "DailyEvent"("childId", "eventTime");

-- AddForeignKey
ALTER TABLE "DailyEvent" ADD CONSTRAINT "DailyEvent_childId_fkey" FOREIGN KEY ("childId") REFERENCES "Child"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
