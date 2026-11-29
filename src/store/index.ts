// ============================================================
// Costa Vista Finance DSA CRM — Global State Store (Zustand)
// ============================================================
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User, Lead, Customer, Lender, ChannelPartner, FollowUp,
  Document, Commission, Payout, ActivityLog,
  Attendance, Notification, UserRole, LeadStage
} from '../types';
import {
  users as seedUsers, leads as seedLeads, customers as seedCustomers,
  lenders as seedLenders, channelPartners as seedPartners,
  followUps as seedFollowUps, documents as seedDocuments,
  commissions as seedCommissions, payouts as seedPayouts,
  activityLogs as seedActivity, attendanceRecords as seedAttendance,
  notifications as seedNotifications
} from '../data';

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
}

interface AppState extends AuthState {
  // Master data
  users: User[];
  leads: Lead[];
  customers: Customer[];
  lenders: Lender[];
  channelPartners: ChannelPartner[];
  followUps: FollowUp[];
  documents: Document[];
  commissions: Commission[];
  payouts: Payout[];
  activityLogs: ActivityLog[];
  attendanceRecords: Attendance[];
  notifications: Notification[];

  // Layout & UI
  sidebarCollapsed: boolean;
  activePortal: 'internal' | 'partner';
  globalSearchQuery: string;

  // Authentication & Role
  login: (email: string, password: string) => boolean;
  logout: () => void;
  switchRole: (role: UserRole) => void;

  // UI Actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setActivePortal: (portal: 'internal' | 'partner') => void;
  setGlobalSearchQuery: (query: string) => void;

  // Lead CRUD & Operations
  addLead: (lead: Omit<Lead, 'id' | 'leadId' | 'createdAt' | 'updatedAt'>) => Lead;
  updateLead: (leadId: string, updates: Partial<Lead>) => void;
  deleteLead: (leadId: string, reason?: string) => void;
  updateLeadStage: (leadId: string, stage: LeadStage, reason?: string) => void;
  assignLead: (leadId: string, employeeId: string, employeeName: string) => void;
  checkDuplicateMobile: (mobile: string, currentLeadId?: string) => { exists: boolean; customerName?: string; existingLeadId?: string };

  // Customer CRUD
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => Customer;
  updateCustomer: (customerId: string, updates: Partial<Customer>) => void;
  deleteCustomer: (customerId: string) => void;

  // Follow-up Management
  addFollowUp: (followUp: Omit<FollowUp, 'id' | 'createdAt'>) => FollowUp;
  updateFollowUp: (id: string, updates: Partial<FollowUp>) => void;
  completeFollowUp: (id: string, outcome: string) => void;
  deleteFollowUp: (id: string) => void;

  // Activity Logging
  addActivity: (activity: Omit<ActivityLog, 'id' | 'timestamp'>) => void;

  // Document actions (Phase 1 preview)
  updateDocumentStatus: (docId: string, status: Document['status'], remarks?: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // System
  resetData: () => void;
}

// Demo account credentials map
export const demoCredentials: Record<string, { password: string; userId: string; role: UserRole; name: string }> = {
  'rajesh@costavista.in': { password: 'admin123', userId: 'USR-0001', role: 'Super Admin', name: 'Rajesh Kumar' },
  'priya@costavista.in': { password: 'manager123', userId: 'USR-0002', role: 'Manager', name: 'Priya Sharma' },
  'amit@costavista.in': { password: 'sales123', userId: 'USR-0003', role: 'Telecaller', name: 'Amit Patel' },
  'sneha@costavista.in': { password: 'sales123', userId: 'USR-0004', role: 'Telecaller', name: 'Sneha Reddy' },
  'vikram@costavista.in': { password: 'ops123', userId: 'USR-0005', role: 'Operations', name: 'Vikram Singh' },
  'rahul@costavista.in': { password: 'accounts123', userId: 'USR-0006', role: 'Accounts', name: 'Rahul Joshi' },
  'deepak@costavista.in': { password: 'field123', userId: 'USR-0007', role: 'Field Staff', name: 'Deepak Verma' },
  'mohit@agarwalassoc.demo': { password: 'partner123', userId: 'USR-0008', role: 'Channel Partner', name: 'Mohit Agarwal' },
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Seed Initial State
      currentUser: seedUsers[0], // Default logged in as Super Admin for demonstration ease
      isAuthenticated: true,
      users: seedUsers,
      leads: seedLeads,
      customers: seedCustomers,
      lenders: seedLenders,
      channelPartners: seedPartners,
      followUps: seedFollowUps,
      documents: seedDocuments,
      commissions: seedCommissions,
      payouts: seedPayouts,
      activityLogs: seedActivity,
      attendanceRecords: seedAttendance,
      notifications: seedNotifications,
      sidebarCollapsed: false,
      activePortal: 'internal',
      globalSearchQuery: '',

      // Authentication
      login: (email: string, password: string) => {
        const cred = demoCredentials[email.trim().toLowerCase()];
        if (!cred || cred.password !== password) return false;

        const user = get().users.find(u => u.id === cred.userId) || {
          id: cred.userId,
          name: cred.name,
          email: email.trim().toLowerCase(),
          phone: '9876543210',
          role: cred.role,
          isActive: true,
          createdAt: new Date().toISOString(),
        };

        set({
          currentUser: user,
          isAuthenticated: true,
          activePortal: user.role === 'Channel Partner' ? 'partner' : 'internal',
        });

        get().addActivity({
          userId: user.id,
          userName: user.name,
          action: 'User Logged In',
          details: `User ${user.name} logged in with role ${user.role}.`,
          entityType: 'User',
        });

        return true;
      },

      logout: () => {
        const user = get().currentUser;
        if (user) {
          get().addActivity({
            userId: user.id,
            userName: user.name,
            action: 'User Logged Out',
            details: `User ${user.name} logged out.`,
            entityType: 'User',
          });
        }
        set({ currentUser: null, isAuthenticated: false });
      },

      switchRole: (role: UserRole) => {
        const found = get().users.find(u => u.role === role) || {
          id: `USR-${Date.now()}`,
          name: `${role} User`,
          email: `${role.toLowerCase().replace(/\s+/g, '')}@costavista.in`,
          phone: '9876543210',
          role,
          isActive: true,
          createdAt: new Date().toISOString(),
        };

        set({
          currentUser: found,
          isAuthenticated: true,
          activePortal: role === 'Channel Partner' ? 'partner' : 'internal',
        });

        get().addActivity({
          userId: found.id,
          userName: found.name,
          action: 'Role Switched',
          details: `Active role switched to ${role} (${found.name}).`,
          entityType: 'User',
        });
      },

      // UI Actions
      toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed: boolean) => set({ sidebarCollapsed: collapsed }),
      setActivePortal: (portal) => set({ activePortal: portal }),
      setGlobalSearchQuery: (query) => set({ globalSearchQuery: query }),

      // Duplicate Check
      checkDuplicateMobile: (mobile: string, currentLeadId?: string) => {
        const cleanPhone = mobile.replace(/\D/g, '').slice(-10);
        if (!cleanPhone || cleanPhone.length < 10) return { exists: false };

        // Check in existing customers
        const matchingCustomer = get().customers.find(c => c.mobile.replace(/\D/g, '').slice(-10) === cleanPhone);
        if (matchingCustomer) {
          return { exists: true, customerName: matchingCustomer.fullName };
        }

        // Check in existing leads
        const matchingLead = get().leads.find(l => {
          if (currentLeadId && l.id === currentLeadId) return false;
          return l.mobile.replace(/\D/g, '').slice(-10) === cleanPhone;
        });

        if (matchingLead) {
          return { exists: true, customerName: matchingLead.customerName, existingLeadId: matchingLead.leadId };
        }

        return { exists: false };
      },

      // Lead CRUD
      addLead: (leadData) => {
        const state = get();
        const currentCount = state.leads.length + 1;
        const newLeadId = `CV-2024-${String(currentCount).padStart(4, '0')}`;
        const internalId = `LD-${String(currentCount).padStart(4, '0')}`;
        const now = new Date().toISOString();

        // Check or create customer
        let customer = state.customers.find(c => c.mobile.replace(/\D/g, '').slice(-10) === leadData.mobile.replace(/\D/g, '').slice(-10));
        let customerId = leadData.customerId || customer?.id;

        if (!customerId) {
          const newCustId = `CUST-${String(state.customers.length + 1).padStart(4, '0')}`;
          const newCust: Customer = {
            id: newCustId,
            fullName: leadData.customerName,
            mobile: leadData.mobile,
            email: leadData.email,
            city: leadData.city,
            state: leadData.state,
            pinCode: '400001',
            employmentType: leadData.employmentType,
            monthlyIncome: leadData.monthlyIncome,
            cibilScoreRange: '750-800',
            assignedTo: leadData.assignedTo,
            assignedToName: leadData.assignedToName,
            createdAt: now,
            updatedAt: now,
          };
          set(s => ({ customers: [newCust, ...s.customers] }));
          customerId = newCustId;
        }

        const newLead: Lead = {
          ...leadData,
          id: internalId,
          leadId: newLeadId,
          customerId,
          createdAt: now,
          updatedAt: now,
        };

        set(s => ({ leads: [newLead, ...s.leads] }));

        get().addActivity({
          leadId: newLead.id,
          leadDisplayId: newLead.leadId,
          customerId: newLead.customerId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Lead Created',
          details: `Created new lead ${newLead.leadId} for ${newLead.customerName} (${newLead.loanType} - ₹${newLead.requiredAmount.toLocaleString('en-IN')}).`,
          entityType: 'Lead',
        });

        // Add auto notification
        const newNotif: Notification = {
          id: `NOT-${Date.now()}`,
          userId: newLead.assignedTo,
          title: 'New Lead Assigned',
          message: `${newLead.leadId} (${newLead.customerName} - ${newLead.loanType}) has been assigned to you.`,
          type: 'info',
          isRead: false,
          link: `/leads/${newLead.id}`,
          createdAt: now,
        };
        set(s => ({ notifications: [newNotif, ...s.notifications] }));

        return newLead;
      },

      updateLead: (leadId, updates) => {
        const state = get();
        const oldLead = state.leads.find(l => l.id === leadId);
        if (!oldLead) return;

        const updatedLead = { ...oldLead, ...updates, updatedAt: new Date().toISOString() };
        set(s => ({
          leads: s.leads.map(l => l.id === leadId ? updatedLead : l),
        }));

        get().addActivity({
          leadId,
          leadDisplayId: oldLead.leadId,
          customerId: oldLead.customerId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Lead Updated',
          details: `Lead ${oldLead.leadId} details updated.`,
          entityType: 'Lead',
        });
      },

      deleteLead: (leadId, reason) => {
        const state = get();
        const lead = state.leads.find(l => l.id === leadId);
        if (!lead) return;

        set(s => ({
          leads: s.leads.filter(l => l.id !== leadId),
          followUps: s.followUps.filter(f => f.leadId !== leadId),
        }));

        get().addActivity({
          leadId,
          leadDisplayId: lead.leadId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Lead Deleted',
          details: `Lead ${lead.leadId} (${lead.customerName}) removed from system.${reason ? ` Reason: ${reason}` : ''}`,
          entityType: 'Lead',
        });
      },

      updateLeadStage: (leadId, stage, reason) => {
        const state = get();
        const lead = state.leads.find(l => l.id === leadId);
        if (!lead) return;

        const updates: Partial<Lead> = { stage, updatedAt: new Date().toISOString() };
        if (stage === 'Rejected') updates.rejectionReason = reason || 'Not specified';
        if (stage === 'Lost') updates.lossReason = reason || 'Not specified';

        // Auto calculate sanction or disbursement amounts for demo completeness
        if (stage === 'Sanctioned' && !lead.sanctionedAmount) {
          updates.sanctionedAmount = Math.round(lead.requiredAmount * 0.95);
          updates.sanctionDate = new Date().toISOString().split('T')[0];
        }
        if (stage === 'Disbursed') {
          updates.disbursedAmount = lead.sanctionedAmount || lead.requiredAmount;
          updates.disbursementDate = new Date().toISOString().split('T')[0];
        }

        set(s => ({
          leads: s.leads.map(l => l.id === leadId ? { ...l, ...updates } : l),
        }));

        get().addActivity({
          leadId,
          leadDisplayId: lead.leadId,
          customerId: lead.customerId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Stage Changed',
          details: `Stage updated from "${lead.stage}" to "${stage}".${reason ? ` Reason: ${reason}` : ''}`,
          entityType: 'Lead',
        });
      },

      assignLead: (leadId, employeeId, employeeName) => {
        const state = get();
        const lead = state.leads.find(l => l.id === leadId);
        if (!lead) return;

        set(s => ({
          leads: s.leads.map(l => l.id === leadId ? { ...l, assignedTo: employeeId, assignedToName: employeeName, updatedAt: new Date().toISOString() } : l),
        }));

        get().addActivity({
          leadId,
          leadDisplayId: lead.leadId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Lead Reassigned',
          details: `Lead ${lead.leadId} reassigned to ${employeeName}.`,
          entityType: 'Lead',
        });
      },

      // Customer CRUD
      addCustomer: (custData) => {
        const state = get();
        const newId = `CUST-${String(state.customers.length + 1).padStart(4, '0')}`;
        const now = new Date().toISOString();
        const newCustomer: Customer = {
          ...custData,
          id: newId,
          createdAt: now,
          updatedAt: now,
        };

        set(s => ({ customers: [newCustomer, ...s.customers] }));

        get().addActivity({
          customerId: newCustomer.id,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Customer Created',
          details: `New master customer registered: ${newCustomer.fullName} (${newCustomer.city}).`,
          entityType: 'Customer',
        });

        return newCustomer;
      },

      updateCustomer: (customerId, updates) => {
        const state = get();
        const oldCust = state.customers.find(c => c.id === customerId);
        if (!oldCust) return;

        const updated = { ...oldCust, ...updates, updatedAt: new Date().toISOString() };
        set(s => ({
          customers: s.customers.map(c => c.id === customerId ? updated : c),
          // Also sync customer name in leads
          leads: s.leads.map(l => l.customerId === customerId ? { ...l, customerName: updates.fullName || l.customerName, mobile: updates.mobile || l.mobile } : l),
        }));

        get().addActivity({
          customerId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Customer Updated',
          details: `Customer profile updated for ${oldCust.fullName}.`,
          entityType: 'Customer',
        });
      },

      deleteCustomer: (customerId) => {
        const state = get();
        const cust = state.customers.find(c => c.id === customerId);
        if (!cust) return;

        set(s => ({
          customers: s.customers.filter(c => c.id !== customerId),
        }));

        get().addActivity({
          customerId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Customer Deleted',
          details: `Customer ${cust.fullName} profile removed.`,
          entityType: 'Customer',
        });
      },

      // Follow-up Management
      addFollowUp: (fuData) => {
        const state = get();
        const newId = `FU-${String(state.followUps.length + 1).padStart(4, '0')}`;
        const now = new Date().toISOString();

        const newFu: FollowUp = {
          ...fuData,
          id: newId,
          createdAt: now,
        };

        set(s => ({
          followUps: [newFu, ...s.followUps],
          leads: s.leads.map(l => l.id === newFu.leadId ? { ...l, nextFollowUpDate: newFu.scheduledAt } : l),
        }));

        get().addActivity({
          leadId: newFu.leadId,
          leadDisplayId: newFu.leadDisplayId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Follow-up Scheduled',
          details: `Scheduled ${newFu.type} with ${newFu.customerName} for ${new Date(newFu.scheduledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.`,
          entityType: 'FollowUp',
        });

        return newFu;
      },

      updateFollowUp: (id, updates) => {
        set(s => ({
          followUps: s.followUps.map(f => f.id === id ? { ...f, ...updates } : f),
        }));
      },

      completeFollowUp: (id, outcome) => {
        const state = get();
        const fu = state.followUps.find(f => f.id === id);
        if (!fu) return;

        const now = new Date().toISOString();
        set(s => ({
          followUps: s.followUps.map(f => f.id === id ? { ...f, status: 'Completed', outcome, completedAt: now } : f),
        }));

        get().addActivity({
          leadId: fu.leadId,
          leadDisplayId: fu.leadDisplayId,
          userId: state.currentUser?.id || 'SYSTEM',
          userName: state.currentUser?.name || 'System',
          action: 'Follow-up Completed',
          details: `Follow-up completed for ${fu.customerName}. Outcome: ${outcome}`,
          entityType: 'FollowUp',
        });
      },

      deleteFollowUp: (id) => {
        set(s => ({ followUps: s.followUps.filter(f => f.id !== id) }));
      },

      // Activity Logging
      addActivity: (activity) => {
        set(s => {
          const newEntry: ActivityLog = {
            ...activity,
            id: `AL-${String(s.activityLogs.length + 1).padStart(4, '0')}`,
            timestamp: new Date().toISOString(),
          };
          return { activityLogs: [newEntry, ...s.activityLogs] };
        });
      },

      // Document Actions
      updateDocumentStatus: (docId, status, remarks) => {
        set(s => ({
          documents: s.documents.map(d => d.id === docId ? {
            ...d,
            status,
            reviewerRemarks: remarks || d.reviewerRemarks,
            reviewedBy: s.currentUser?.name,
          } : d),
        }));
      },

      // Notifications
      markNotificationRead: (id) => {
        set(s => ({
          notifications: s.notifications.map(n => n.id === id ? { ...n, isRead: true } : n),
        }));
      },

      markAllNotificationsRead: () => {
        set(s => ({
          notifications: s.notifications.map(n => ({ ...n, isRead: true })),
        }));
      },

      // Reset
      resetData: () => {
        set({
          leads: seedLeads,
          customers: seedCustomers,
          followUps: seedFollowUps,
          documents: seedDocuments,
          commissions: seedCommissions,
          payouts: seedPayouts,
          activityLogs: seedActivity,
          attendanceRecords: seedAttendance,
          notifications: seedNotifications,
        });
      },
    }),
    {
      name: 'costa-vista-crm-phase1-store',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        sidebarCollapsed: state.sidebarCollapsed,
        activePortal: state.activePortal,
        leads: state.leads,
        customers: state.customers,
        followUps: state.followUps,
        activityLogs: state.activityLogs,
        notifications: state.notifications,
      }),
    }
  )
);
