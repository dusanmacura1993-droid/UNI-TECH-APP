-- CreateEnum
CREATE TYPE "CommunityAssetKind" AS ENUM ('PHOTO', 'CONTRACT');

-- CreateEnum
CREATE TYPE "WorkOrderStatus" AS ENUM ('OPEN', 'ON_HOLD', 'IMPOSSIBLE');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResidentialCommunity" (
    "id" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "pib" TEXT NOT NULL,
    "mb" TEXT NOT NULL,
    "chargeInfo" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResidentialCommunity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityAttachment" (
    "id" TEXT NOT NULL,
    "communityId" TEXT NOT NULL,
    "kind" "CommunityAssetKind" NOT NULL,
    "bucket" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkOrder" (
    "id" TEXT NOT NULL,
    "communityId" TEXT NOT NULL,
    "contactPerson" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "issue" TEXT NOT NULL,
    "status" "WorkOrderStatus" NOT NULL DEFAULT 'OPEN',
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkOrderCompletion" (
    "id" TEXT NOT NULL,
    "workOrderId" TEXT NOT NULL,
    "executorName" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "amountCharged" TEXT NOT NULL,
    "completionSummary" TEXT NOT NULL,
    "finishedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkOrderCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompletionAttachment" (
    "id" TEXT NOT NULL,
    "completionId" TEXT NOT NULL,
    "bucket" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompletionAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "ResidentialCommunity_pib_key" ON "ResidentialCommunity"("pib");

-- CreateIndex
CREATE UNIQUE INDEX "ResidentialCommunity_mb_key" ON "ResidentialCommunity"("mb");

-- CreateIndex
CREATE INDEX "CommunityAttachment_communityId_kind_idx" ON "CommunityAttachment"("communityId", "kind");

-- CreateIndex
CREATE INDEX "WorkOrder_communityId_isCompleted_idx" ON "WorkOrder"("communityId", "isCompleted");

-- CreateIndex
CREATE INDEX "WorkOrder_status_isCompleted_idx" ON "WorkOrder"("status", "isCompleted");

-- CreateIndex
CREATE UNIQUE INDEX "WorkOrderCompletion_workOrderId_key" ON "WorkOrderCompletion"("workOrderId");

-- CreateIndex
CREATE INDEX "CompletionAttachment_completionId_idx" ON "CompletionAttachment"("completionId");

-- AddForeignKey
ALTER TABLE "CommunityAttachment" ADD CONSTRAINT "CommunityAttachment_communityId_fkey" FOREIGN KEY ("communityId") REFERENCES "ResidentialCommunity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrder" ADD CONSTRAINT "WorkOrder_communityId_fkey" FOREIGN KEY ("communityId") REFERENCES "ResidentialCommunity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrderCompletion" ADD CONSTRAINT "WorkOrderCompletion_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "WorkOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompletionAttachment" ADD CONSTRAINT "CompletionAttachment_completionId_fkey" FOREIGN KEY ("completionId") REFERENCES "WorkOrderCompletion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

