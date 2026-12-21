-- CreateEnum
CREATE TYPE "InterviewStepType" AS ENUM ('interview', 'exercise', 'offer', 'follow_up');

-- AlterEnum
ALTER TYPE "InterviewStatus" ADD VALUE 'offer';

-- AlterTable
ALTER TABLE "InterviewNote" ADD COLUMN     "stepId" TEXT;

-- AlterTable
ALTER TABLE "InterviewStep" ADD COLUMN     "type" "InterviewStepType" NOT NULL DEFAULT 'interview';

-- AddForeignKey
ALTER TABLE "InterviewNote" ADD CONSTRAINT "InterviewNote_stepId_fkey" FOREIGN KEY ("stepId") REFERENCES "InterviewStep"("id") ON DELETE SET NULL ON UPDATE CASCADE;

