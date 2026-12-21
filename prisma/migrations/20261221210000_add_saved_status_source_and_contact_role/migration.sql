-- AlterEnum
ALTER TYPE "InterviewStatus" ADD VALUE 'saved';

-- AlterTable
ALTER TABLE "Interview" ADD COLUMN     "recruiterRole" TEXT,
ADD COLUMN     "source" TEXT;

