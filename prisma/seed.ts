// ============================================================
// Costa Vista Finance DSA CRM — Prisma PostgreSQL Seed Script
// ============================================================
import { PrismaClient, RoleName, LoanType, LeadStage, Priority, EmploymentType, LeadSource, FollowUpStatus, FollowUpType, EntityType } from '@prisma/client';
import { users, customers, leads, followUps, activityLogs, lenders } from '../src/data';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Costa Vista Finance DSA CRM Database Seed...');

  // 1. Seed Roles
  const roleDefinitions: { name: RoleName; description: string }[] = [
    { name: RoleName.SUPER_ADMIN, description: 'Super Administrator with complete organizational access' },
    { name: RoleName.MANAGER, description: 'Sales and operations team manager' },
    { name: RoleName.TELECALLER, description: 'Inside sales caller managing customer qualification' },
    { name: RoleName.OPERATIONS, description: 'Credit desk executive managing lender submissions and queries' },
    { name: RoleName.ACCOUNTS, description: 'Accounts executive managing disbursements and commissions' },
    { name: RoleName.FIELD_STAFF, description: 'Field executive conducting verification and document collection' },
    { name: RoleName.CHANNEL_PARTNER, description: 'External DSA connector or referral partner' },
  ];

  const roleMap = new Map<string, string>();
  for (const r of roleDefinitions) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: {},
      create: r,
    });
    roleMap.set(r.name, role.id);
  }
  console.log(`✓ Seeded ${roleMap.size} roles.`);

  // 2. Seed Users
  for (const u of users) {
    const roleKey = u.role.toUpperCase().replace(/\s+/g, '_') as RoleName;
    const roleId = roleMap.get(roleKey) || roleMap.get(RoleName.TELECALLER)!;

    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        id: u.id,
        email: u.email,
        name: u.name,
        phone: u.phone,
        passwordHash: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // 'admin123' bcrypt hash
        roleId,
        team: u.team,
        isActive: u.isActive,
      },
    });
  }
  console.log(`✓ Seeded ${users.length} users.`);

  // 3. Seed Customers
  for (const c of customers) {
    const empType = c.employmentType.toUpperCase().replace(/[\s-]+/g, '_') as EmploymentType;
    await prisma.customer.upsert({
      where: { mobile: c.mobile },
      update: {},
      create: {
        id: c.id,
        fullName: c.fullName,
        mobile: c.mobile,
        email: c.email,
        city: c.city,
        state: c.state,
        pinCode: c.pinCode,
        employmentType: empType || EmploymentType.SALARIED,
        monthlyIncome: c.monthlyIncome,
        cibilScoreRange: c.cibilScoreRange,
        notes: c.notes,
      },
    });
  }
  console.log(`✓ Seeded ${customers.length} customers.`);

  // 4. Seed Lenders
  for (const l of lenders) {
    await prisma.lender.upsert({
      where: { name: l.name },
      update: {},
      create: {
        id: l.id,
        name: l.name,
        contactPerson: l.contactPerson,
        contactEmail: l.contactEmail,
        contactPhone: l.contactPhone,
        interestRateMin: l.interestRateMin,
        interestRateMax: l.interestRateMax,
        maxLoanAmount: l.maxLoanAmount,
        processingFee: l.processingFee,
        isActive: l.isActive,
      },
    });
  }
  console.log(`✓ Seeded ${lenders.length} lenders.`);

  // 5. Seed Leads
  for (const l of leads) {
    const loanTypeEnum = l.loanType.toUpperCase().replace(/\s+/g, '_') as LoanType;
    const stageEnum = l.stage.toUpperCase().replace(/\s+/g, '_') as LeadStage;
    const priorityEnum = l.priority.toUpperCase() as Priority;
    const empType = l.employmentType.toUpperCase().replace(/[\s-]+/g, '_') as EmploymentType;

    await prisma.lead.upsert({
      where: { leadId: l.leadId },
      update: {},
      create: {
        id: l.id,
        leadId: l.leadId,
        customerId: l.customerId,
        customerName: l.customerName,
        mobile: l.mobile,
        email: l.email,
        city: l.city,
        state: l.state,
        employmentType: empType || EmploymentType.SALARIED,
        monthlyIncome: l.monthlyIncome,
        loanType: loanTypeEnum || LoanType.HOME_LOAN,
        requiredAmount: l.requiredAmount,
        stage: stageEnum || LeadStage.LEAD_CAPTURE,
        priority: priorityEnum || Priority.MEDIUM,
        assignedToId: l.assignedTo,
        assignedToName: l.assignedToName,
        lenderId: l.lenderId,
        lenderName: l.lenderName,
        applicationNumber: l.applicationNumber,
        lanNumber: l.lanNumber,
        loginDate: l.loginDate ? new Date(l.loginDate) : null,
        sanctionedAmount: l.sanctionedAmount,
        sanctionDate: l.sanctionDate ? new Date(l.sanctionDate) : null,
        disbursedAmount: l.disbursedAmount,
        disbursementDate: l.disbursementDate ? new Date(l.disbursementDate) : null,
        rejectionReason: l.rejectionReason,
        lossReason: l.lossReason,
        notes: l.notes,
        createdAt: new Date(l.createdAt),
        updatedAt: new Date(l.updatedAt),
      },
    });
  }
  console.log(`✓ Seeded ${leads.length} leads.`);

  // 6. Seed Follow-ups
  for (const f of followUps) {
    const statusEnum = f.status.toUpperCase() as FollowUpStatus;
    const typeEnum = f.type.toUpperCase().replace(/\s+/g, '_') as FollowUpType;
    const priorityEnum = (f.priority?.toUpperCase() || 'MEDIUM') as Priority;

    await prisma.followUp.upsert({
      where: { id: f.id },
      update: {},
      create: {
        id: f.id,
        leadId: f.leadId,
        leadDisplayId: f.leadDisplayId,
        customerName: f.customerName,
        assignedToId: f.assignedTo,
        assignedToName: f.assignedToName,
        scheduledAt: new Date(f.scheduledAt),
        status: statusEnum || FollowUpStatus.SCHEDULED,
        type: typeEnum || FollowUpType.CALL,
        priority: priorityEnum,
        notes: f.notes,
        outcome: f.outcome,
        completedAt: f.completedAt ? new Date(f.completedAt) : null,
        createdAt: new Date(f.createdAt),
      },
    });
  }
  console.log(`✓ Seeded ${followUps.length} follow-ups.`);

  // 7. Seed Activities
  for (const a of activityLogs) {
    const entityEnum = a.entityType.toUpperCase().replace(/\s+/g, '_') as EntityType;
    await prisma.activity.upsert({
      where: { id: a.id },
      update: {},
      create: {
        id: a.id,
        leadId: a.leadId,
        leadDisplayId: a.leadDisplayId,
        customerId: a.customerId,
        userId: a.userId,
        userName: a.userName,
        action: a.action,
        details: a.details,
        entityType: entityEnum || EntityType.SYSTEM,
        timestamp: new Date(a.timestamp),
      },
    });
  }
  console.log(`✓ Seeded ${activityLogs.length} audit activities.`);
  console.log('🚀 Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
