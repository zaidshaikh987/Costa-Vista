// ============================================================
// Costa Vista Finance DSA CRM — Core Type Definitions (Phase 1)
// ============================================================

// ---- Enums ----

export type LoanType =
  | 'Home Loan'
  | 'Personal Loan'
  | 'Business Loan'
  | 'Loan Against Property'
  | 'Vehicle Loan'
  | 'Working Capital'
  | 'Other';

export type LeadStage =
  | 'Lead Capture'
  | 'Qualified'
  | 'Documents Pending'
  | 'Documents Verified'
  | 'Logged In'
  | 'Sanctioned'
  | 'Disbursed'
  | 'Rejected'
  | 'Lost';

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type EmploymentType =
  | 'Salaried'
  | 'Self-Employed Professional'
  | 'Self-Employed Business'
  | 'Retired'
  | 'Other';

export type LeadSource =
  | 'Website'
  | 'Referral'
  | 'Channel Partner'
  | 'Advertisement'
  | 'Direct'
  | 'Other';

export type DocumentStatus = 'Pending' | 'Received' | 'Verified' | 'Re-upload Required';
export type DocumentCategory =
  | 'Identity Proof'
  | 'Address Proof'
  | 'Income Proof'
  | 'Bank Statements'
  | 'Employment Documents'
  | 'Business Documents'
  | 'Property Documents'
  | 'Other';

export type FollowUpStatus = 'Scheduled' | 'Completed' | 'Missed' | 'Cancelled';
export type FollowUpType = 'Call' | 'Meeting' | 'Site Visit' | 'Document Collection' | 'Other';
export type CallStatus = 'Connected' | 'Not Connected' | 'Missed';
export type CommissionStatus = 'Pending' | 'Approved' | 'Paid';
export type AttendanceStatus = 'Checked In' | 'Checked Out' | 'On Leave' | 'Absent';

export type UserRole =
  | 'Super Admin'
  | 'Manager'
  | 'Telecaller'
  | 'Operations'
  | 'Accounts'
  | 'Field Staff'
  | 'Channel Partner';

// ---- Core Entities ----

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  team?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  mobile: string;
  email?: string;
  city: string;
  state: string;
  pinCode: string;
  employmentType: EmploymentType;
  monthlyIncome: number;
  cibilScoreRange: string;
  assignedTo?: string;
  assignedToName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Lead {
  id: string;
  leadId: string; // Display ID e.g., "CV-2024-0001"
  customerId: string;
  customerName: string;
  mobile: string;
  email?: string;
  city: string;
  state: string;
  employmentType: EmploymentType;
  monthlyIncome: number;
  loanType: LoanType;
  requiredAmount: number;
  stage: LeadStage;
  priority: Priority;
  assignedTo: string;
  assignedToName: string;
  channelPartnerId?: string;
  channelPartnerName?: string;
  source: LeadSource;
  lenderId?: string;
  lenderName?: string;
  applicationNumber?: string;
  lanNumber?: string;
  loginDate?: string;
  sanctionedAmount?: number;
  sanctionDate?: string;
  disbursedAmount?: number;
  disbursementDate?: string;
  rejectionReason?: string;
  lossReason?: string;
  nextFollowUpDate?: string;
  notes?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  leadId: string;
  customerId: string;
  name: string;
  category: DocumentCategory;
  status: DocumentStatus;
  uploadedBy?: string;
  uploadedAt?: string;
  reviewedBy?: string;
  reviewerRemarks?: string;
  version: number;
  fileUrl?: string;
  fileName?: string;
}

export interface FollowUp {
  id: string;
  leadId: string;
  leadDisplayId: string;
  customerName: string;
  assignedTo: string;
  assignedToName: string;
  scheduledAt: string;
  status: FollowUpStatus;
  type: FollowUpType;
  priority?: Priority;
  notes?: string;
  outcome?: string;
  completedAt?: string;
  createdAt: string;
}

export interface Lender {
  id: string;
  name: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  products: LoanType[];
  interestRateMin: number;
  interestRateMax: number;
  maxLoanAmount: number;
  processingFee: string;
  isActive: boolean;
  logoUrl?: string;
}

export interface ChannelPartner {
  id: string;
  name: string;
  companyName?: string;
  mobile: string;
  email: string;
  city: string;
  panNumber?: string;
  kycStatus: 'Pending' | 'Submitted' | 'Verified' | 'Rejected';
  commissionType: 'Fixed' | 'Percentage';
  commissionValue: number;
  totalLeads: number;
  totalDisbursed: number;
  totalCommissionEarned: number;
  totalCommissionPaid: number;
  isActive: boolean;
  joinedAt: string;
}

export interface Commission {
  id: string;
  leadId: string;
  leadDisplayId: string;
  channelPartnerId: string;
  channelPartnerName: string;
  lenderName: string;
  loanType: LoanType;
  disbursedAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: CommissionStatus;
  approvedBy?: string;
  approvedAt?: string;
  paidAt?: string;
  paymentReference?: string;
  createdAt: string;
}

export interface Payout {
  id: string;
  leadId: string;
  leadDisplayId: string;
  lenderName: string;
  disbursedAmount: number;
  payoutAmount: number;
  payoutDate?: string;
  paymentReference?: string;
  status: 'Pending' | 'Received';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  leadId?: string;
  leadDisplayId?: string;
  customerId?: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  entityType: 'Lead' | 'Customer' | 'FollowUp' | 'Document' | 'Lender' | 'Commission' | 'User' | 'System';
  timestamp: string;
}

export interface Attendance {
  id: string;
  userId: string;
  userName: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  checkInLocation?: { lat: number; lng: number; address: string; accuracy: number };
  checkOutLocation?: { lat: number; lng: number; address: string; accuracy: number };
  status: AttendanceStatus;
  isSimulated: boolean;
  selfieUrl?: string;
  totalHours?: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

// ---- Dashboard Stats ----

export interface DashboardStats {
  totalLeads: number;
  newLeadsToday: number;
  qualifiedLeads: number;
  applicationsInProgress: number;
  convertedLeads: number;
  conversionRate: number;
  totalDisbursedVolume: number;
  pendingFollowUps: number;
  overdueFollowUps: number;
  stuckLeadsCount: number;
}

// ---- Filter Types ----

export interface LeadFilters {
  search?: string;
  stage?: LeadStage[];
  loanType?: LoanType[];
  priority?: Priority[];
  assignedTo?: string;
  source?: LeadSource[];
  dateFrom?: string;
  dateTo?: string;
}

export interface CustomerFilters {
  search?: string;
  city?: string;
  employmentType?: EmploymentType[];
}

export interface FollowUpFilters {
  tab?: 'Today' | 'Overdue' | 'Upcoming' | 'Completed' | 'All';
  assignedTo?: string;
  type?: FollowUpType;
  priority?: Priority;
}
