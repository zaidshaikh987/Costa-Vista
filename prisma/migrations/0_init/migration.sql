-- ============================================================
-- Costa Vista Finance DSA CRM — Initial Database Migration
-- Target: PostgreSQL 14+
-- ============================================================

-- Create Enums
CREATE TYPE "RoleName" AS ENUM ('SUPER_ADMIN', 'MANAGER', 'TELECALLER', 'OPERATIONS', 'ACCOUNTS', 'FIELD_STAFF', 'CHANNEL_PARTNER');
CREATE TYPE "LoanType" AS ENUM ('HOME_LOAN', 'PERSONAL_LOAN', 'BUSINESS_LOAN', 'LOAN_AGAINST_PROPERTY', 'VEHICLE_LOAN', 'WORKING_CAPITAL', 'OTHER');
CREATE TYPE "LeadStage" AS ENUM ('LEAD_CAPTURE', 'QUALIFIED', 'DOCUMENTS_PENDING', 'DOCUMENTS_VERIFIED', 'LOGGED_IN', 'SANCTIONED', 'DISBURSED', 'REJECTED', 'LOST');
CREATE TYPE "Priority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
CREATE TYPE "EmploymentType" AS ENUM ('SALARIED', 'SELF_EMPLOYED_PROFESSIONAL', 'SELF_EMPLOYED_BUSINESS', 'RETIRED', 'OTHER');
CREATE TYPE "LeadSource" AS ENUM ('WEBSITE', 'REFERRAL', 'CHANNEL_PARTNER', 'ADVERTISEMENT', 'DIRECT', 'OTHER');
CREATE TYPE "FollowUpStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'MISSED', 'CANCELLED');
CREATE TYPE "FollowUpType" AS ENUM ('CALL', 'MEETING', 'SITE_VISIT', 'DOCUMENT_COLLECTION', 'OTHER');
CREATE TYPE "EntityType" AS ENUM ('LEAD', 'CUSTOMER', 'FOLLOW_UP', 'DOCUMENT', 'LENDER', 'COMMISSION', 'USER', 'SYSTEM');

-- Create Roles Table
CREATE TABLE "roles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" "RoleName" NOT NULL UNIQUE,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create Users Table
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "roleId" TEXT NOT NULL REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "team" TEXT,
    "avatarUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create Customers Table
CREATE TABLE "customers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL UNIQUE,
    "email" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pinCode" TEXT NOT NULL,
    "employmentType" "EmploymentType" NOT NULL,
    "monthlyIncome" DECIMAL(14, 2) NOT NULL,
    "cibilScoreRange" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create Lenders Table
CREATE TABLE "lenders" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL UNIQUE,
    "contactPerson" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "interestRateMin" DECIMAL(5, 2) NOT NULL,
    "interestRateMax" DECIMAL(5, 2) NOT NULL,
    "maxLoanAmount" DECIMAL(14, 2) NOT NULL,
    "processingFee" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create Leads Table
CREATE TABLE "leads" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL UNIQUE,
    "customerId" TEXT NOT NULL REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "customerName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "email" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "employmentType" "EmploymentType" NOT NULL,
    "monthlyIncome" DECIMAL(14, 2) NOT NULL,
    "loanType" "LoanType" NOT NULL,
    "requiredAmount" DECIMAL(14, 2) NOT NULL,
    "stage" "LeadStage" NOT NULL DEFAULT 'LEAD_CAPTURE',
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "assignedToId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "assignedToName" TEXT NOT NULL,
    "source" "LeadSource" NOT NULL DEFAULT 'DIRECT',
    "lenderId" TEXT REFERENCES "lenders"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "lenderName" TEXT,
    "applicationNumber" TEXT,
    "lanNumber" TEXT,
    "loginDate" TIMESTAMP(3),
    "sanctionedAmount" DECIMAL(14, 2),
    "sanctionDate" TIMESTAMP(3),
    "disbursedAmount" DECIMAL(14, 2),
    "disbursementDate" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "lossReason" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create Lead Status History Table
CREATE TABLE "lead_status_histories" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "fromStage" "LeadStage",
    "toStage" "LeadStage" NOT NULL,
    "reason" TEXT,
    "changedById" TEXT NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Lead Assignments Table
CREATE TABLE "lead_assignments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "fromUserId" TEXT,
    "toUserId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "assignedById" TEXT NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Follow-ups Table
CREATE TABLE "follow_ups" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "leadDisplayId" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "assignedToId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "assignedToName" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "status" "FollowUpStatus" NOT NULL DEFAULT 'SCHEDULED',
    "type" "FollowUpType" NOT NULL DEFAULT 'CALL',
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "notes" TEXT,
    "outcome" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create Activities Table
CREATE TABLE "activities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT REFERENCES "leads"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "leadDisplayId" TEXT,
    "customerId" TEXT REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "userName" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "entityType" "EntityType" NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Channel Partners Table
CREATE TABLE "channel_partners" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "companyName" TEXT,
    "mobile" TEXT NOT NULL UNIQUE,
    "email" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "panNumber" TEXT,
    "kycStatus" TEXT NOT NULL DEFAULT 'Pending',
    "commissionType" TEXT NOT NULL DEFAULT 'Percentage',
    "commissionValue" DECIMAL(6, 2) NOT NULL,
    "totalLeads" INTEGER NOT NULL DEFAULT 0,
    "totalDisbursed" DECIMAL(14, 2) NOT NULL DEFAULT 0,
    "totalCommissionEarned" DECIMAL(14, 2) NOT NULL DEFAULT 0,
    "totalCommissionPaid" DECIMAL(14, 2) NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Indexes for Fast Query Performance
CREATE INDEX "users_email_idx" ON "users"("email");
CREATE INDEX "customers_mobile_idx" ON "customers"("mobile");
CREATE INDEX "customers_city_idx" ON "customers"("city");
CREATE INDEX "leads_leadId_idx" ON "leads"("leadId");
CREATE INDEX "leads_stage_idx" ON "leads"("stage");
CREATE INDEX "leads_assignedToId_idx" ON "leads"("assignedToId");
CREATE INDEX "leads_createdAt_idx" ON "leads"("createdAt");
CREATE INDEX "follow_ups_scheduledAt_idx" ON "follow_ups"("scheduledAt");
CREATE INDEX "follow_ups_status_idx" ON "follow_ups"("status");
CREATE INDEX "activities_timestamp_idx" ON "activities"("timestamp");
