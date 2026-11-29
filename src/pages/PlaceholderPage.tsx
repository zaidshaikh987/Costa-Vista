import React from 'react';
import { useLocation } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  FileSpreadsheet,
  Banknote,
  Wallet,
  CreditCard,
  Handshake,
  MapPin,
  PhoneCall,
  Clock,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface ModuleConfig {
  title: string;
  icon: React.ElementType;
  description: string;
  phase: string;
  specs: string[];
}

const moduleConfigs: Record<string, ModuleConfig> = {
  '/analytics': {
    title: 'Advanced Business Analytics',
    icon: BarChart3,
    phase: 'Phase 2',
    description: 'Deep funnel conversion metrics, cohort retention, and employee yield forecasting.',
    specs: ['Cohort conversion heatmaps', 'Lender rejection root cause analysis', 'Revenue projection models'],
  },
  '/applications': {
    title: 'Loan Applications & File Tracking',
    icon: FileSpreadsheet,
    phase: 'Phase 2',
    description: 'Centralized bank login logs, query tracking with lender credit desks, and approval conditions.',
    specs: ['Parallel multi-bank file submission', 'Query turnaround tracker', 'Bank internal application ID cross-reference'],
  },
  '/lenders': {
    title: 'Lender Master & Policy Directory',
    icon: Building2,
    phase: 'Phase 2',
    description: 'Directory of 40+ Banks and NBFCs, indicative interest grids, and credit norm matrices.',
    specs: ['Product policy checklists', 'Lender contact escalation matrix', 'API hook for automated loan eligibility scoring'],
  },
  '/documents': {
    title: 'Secure Document Vault & Checklist',
    icon: FileSpreadsheet,
    phase: 'Phase 2',
    description: 'Encrypted document store with versioning, reviewer sign-offs, and signed private URLs.',
    specs: ['Cloudflare R2/S3 signed download links', 'Document status audit trails', 'Automated missing document reminders'],
  },
  '/disbursements': {
    title: 'Disbursement Management',
    icon: Banknote,
    phase: 'Phase 2',
    description: 'Post-sanction disbursement tranche scheduling, LAN verification, and banker communication.',
    specs: ['Multi-tranche construction disbursement', 'Direct banker confirmation logging', 'Automated customer welcome pack'],
  },
  '/commissions': {
    title: 'Commission Ledger & Calculations',
    icon: Wallet,
    phase: 'Phase 2',
    description: 'Decimal-safe financial rules for partner payouts based on volume slabs and lender sharing.',
    specs: ['Fixed vs percentage partner tiers', 'TDS deduction & GST calculation', 'Approval workflow before disbursement'],
  },
  '/payouts': {
    title: 'Lender Payout Tracking',
    icon: CreditCard,
    phase: 'Phase 2',
    description: 'Reconcile receivables from banking partners against internal disbursement records.',
    specs: ['Invoice generation for banks', 'Bank credit reference matching', 'Aging receivables alerts'],
  },
  '/partners': {
    title: 'Channel Partner / Connector Network',
    icon: Handshake,
    phase: 'Phase 2',
    description: 'Onboarding, KYC verification, lead exclusivity locking, and dedicated partner portal view.',
    specs: ['Mobile & PAN-based first-submission lock', 'Dedicated partner submission portal', 'Monthly statement export'],
  },
  '/attendance': {
    title: 'Field Staff GPS Attendance',
    icon: MapPin,
    phase: 'Phase 2',
    description: 'Geolocation-verified check-ins, site visit logs, and field verification reports.',
    specs: ['Browser GPS & Camera selfie verification', 'Geofencing alerts', 'Monthly attendance export'],
  },
  '/call-logs': {
    title: 'Call Tracking & Monitoring',
    icon: PhoneCall,
    phase: 'Phase 2',
    description: 'Call log capture, talk duration tracking, and Android telephony integration architecture.',
    specs: ['Android background dialer integration bridge', 'Role-restricted playback permissions', 'Drop-off & talk-time analytics'],
  },
  '/reports': {
    title: 'Enterprise Reporting & Excel Export',
    icon: BarChart3,
    phase: 'Phase 2',
    description: 'Scheduled executive summaries, team sales reports, and Excel data extraction.',
    specs: ['XLSX/CSV export engine', 'Scheduled email digest generator', 'Audit compliance reporting'],
  },
};

export const PlaceholderPage: React.FC = () => {
  const location = useLocation();
  const config = moduleConfigs[location.pathname] || {
    title: 'Future Enterprise Module',
    icon: Clock,
    phase: 'Phase 2',
    description: 'This feature is part of the planned Phase 2 Enterprise DSA CRM rollout.',
    specs: ['Advanced backend integration', 'PostgreSQL database synchronization', 'Full production deployment'],
  };

  const Icon = config.icon;

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8 sm:p-12 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-6">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>{config.phase} Architecture Planned</span>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-700 mx-auto mb-4 shadow-2xs">
          <Icon className="w-8 h-8 text-blue-600" />
        </div>

        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{config.title}</h2>
        <p className="mt-2 text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
          {config.description}
        </p>

        <div className="mt-8 border-t border-slate-100 pt-8 max-w-md mx-auto text-left">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Technical Specification & Architecture
          </h4>
          <ul className="space-y-2.5">
            {config.specs.map((spec, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-slate-700">
                <ArrowRight className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 bg-slate-50 border border-slate-200/60 rounded-xl p-4 max-w-md mx-auto text-xs text-slate-500 text-left">
          <p className="font-semibold text-slate-700">Current Phase Scope Notice:</p>
          <p className="mt-1">
            Phase 1 delivers the full functional CRM Core: Dashboard, Leads, Kanban Pipeline, Customer Profiles, Follow-up Management, Activity Logging, and Database Architecture.
          </p>
        </div>
      </div>
    </div>
  );
};
