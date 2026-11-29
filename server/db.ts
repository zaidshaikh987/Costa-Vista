import { PrismaClient } from '@prisma/client';
import { leads, customers, users, followUps, activityLogs } from '../src/data';
import type { Lead, Customer, User, FollowUp, ActivityLog } from '../src/types';

// Prisma singleton
let prismaClient: PrismaClient | null = null;
let isPrismaAvailable = false;

if (process.env.DATABASE_URL) {
  try {
    prismaClient = new PrismaClient();
    isPrismaAvailable = true;
  } catch (e) {
    console.warn('[DB] Prisma client failed to initialize, using memory fallback.', e);
  }
}

// Memory fallback store initialized with synthetic data
class MemoryDatabase {
  leads: Lead[] = [...leads];
  customers: Customer[] = [...customers];
  users: User[] = [...users];
  followUps: FollowUp[] = [...followUps];
  activityLogs: ActivityLog[] = [...activityLogs];

  addActivity(action: string, details: string, entityType: ActivityLog['entityType'], leadId?: string, customerId?: string, userName = 'System') {
    const act: ActivityLog = {
      id: `AL-${String(this.activityLogs.length + 1).padStart(4, '0')}`,
      leadId,
      leadDisplayId: leadId ? this.leads.find(l => l.id === leadId)?.leadId : undefined,
      customerId,
      userId: 'USR-0001',
      userName,
      action,
      details,
      entityType,
      timestamp: new Date().toISOString(),
    };
    this.activityLogs.unshift(act);
    return act;
  }
}

export const dbFallback = new MemoryDatabase();
export const prisma = prismaClient;
export { isPrismaAvailable };
