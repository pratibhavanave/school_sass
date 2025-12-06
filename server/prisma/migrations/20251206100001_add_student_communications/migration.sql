-- CreateEnum
CREATE TYPE "CommunicationType" AS ENUM ('NOTE', 'CALL', 'MEETING', 'WHATSAPP', 'EMAIL');

-- CreateEnum
CREATE TYPE "CommunicationChannel" AS ENUM ('PORTAL', 'PHONE', 'WHATSAPP', 'EMAIL', 'OTHER');

-- CreateEnum
CREATE TYPE "CommunicationVisibility" AS ENUM ('INTERNAL', 'STUDENT');

-- CreateTable
CREATE TABLE "StudentCommunication" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "type" "CommunicationType" NOT NULL DEFAULT 'NOTE',
    "channel" "CommunicationChannel" NOT NULL DEFAULT 'PORTAL',
    "subject" TEXT,
    "body" TEXT NOT NULL,
    "visibility" "CommunicationVisibility" NOT NULL DEFAULT 'INTERNAL',
    "followUpDate" TIMESTAMP(3),
    "isImportant" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "StudentCommunication_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "StudentCommunication" ADD CONSTRAINT "StudentCommunication_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentCommunication" ADD CONSTRAINT "StudentCommunication_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
