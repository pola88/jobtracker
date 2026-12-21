-- DropForeignKey
ALTER TABLE "BusinessProfile" DROP CONSTRAINT "BusinessProfile_userId_fkey";

-- DropForeignKey
ALTER TABLE "Invoice" DROP CONSTRAINT "Invoice_userId_fkey";

-- DropForeignKey
ALTER TABLE "Invoice" DROP CONSTRAINT "Invoice_businessProfileId_fkey";

-- DropForeignKey
ALTER TABLE "Invoice" DROP CONSTRAINT "Invoice_clientProfileId_fkey";

-- DropForeignKey
ALTER TABLE "InvoiceLineItem" DROP CONSTRAINT "InvoiceLineItem_userId_fkey";

-- DropForeignKey
ALTER TABLE "InvoiceLineItemAssignment" DROP CONSTRAINT "InvoiceLineItemAssignment_invoiceId_fkey";

-- DropTable
DROP TABLE "BusinessProfile";

-- DropTable
DROP TABLE "Invoice";

-- DropTable
DROP TABLE "InvoiceLineItem";

-- DropTable
DROP TABLE "InvoiceLineItemAssignment";

-- DropEnum
DROP TYPE "InvoiceStatus";

