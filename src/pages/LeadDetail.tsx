import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Briefcase,
  IndianRupee,
  Layers,
  Edit2,
  Plus,
  Share2,
  AlertTriangle,
  History,
} from 'lucide-react';
import { useStore } from '../store';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { formatINR, formatINRCompact } from '../data';
import type { LeadStage, FollowUpType, Priority } from '../types';

export const LeadDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { leads, followUps, activityLogs, customers, updateLeadStage, addFollowUp, completeFollowUp } = useStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'customer' | 'loan' | 'followups' | 'timeline'>('overview');
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [targetStage, setTargetStage] = useState<LeadStage | ''>('');
  const [stageReason, setStageReason] = useState('');
  const [stageError, setStageError] = useState('');

  // Follow-up scheduling modal
  const [isAddFollowUpOpen, setIsAddFollowUpOpen] = useState(false);
  const [fuType, setFuType] = useState<FollowUpType>('Call');
  const [fuDate, setFuDate] = useState(new Date().toISOString().slice(0, 16));
  const [fuPriority, setFuPriority] = useState<Priority>('Medium');
  const [fuNotes, setFuNotes] = useState('');

  // Find lead by internal id or leadId
  const lead = leads.find((l) => l.id === id || l.leadId === id);

  if (!lead) {
    return (
      <div className="py-16 text-center max-w-md mx-auto">
        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900">Lead Record Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">The loan application ID does not match any current record.</p>
        <button
          onClick={() => navigate('/leads')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700"
        >
          Return to Leads Directory
        </button>
      </div>
    );
  }

  // Related Customer
  const customer = customers.find((c) => c.id === lead.customerId || c.mobile === lead.mobile);

  // Related Follow-ups
  const leadFollowUps = followUps.filter((f) => f.leadId === lead.id || f.leadDisplayId === lead.leadId);

  // Related Activity History
  const leadActivities = activityLogs.filter(
    (a) => a.leadId === lead.id || a.leadDisplayId === lead.leadId || a.customerId === lead.customerId
  );

  // Handle Stage Update with mandatory reason validation
  const handleStageSubmit = () => {
    if (!targetStage) return;
    if ((targetStage === 'Rejected' || targetStage === 'Lost') && !stageReason.trim()) {
      setStageError('A detailed reason is mandatory for Rejected or Lost status.');
      return;
    }

    updateLeadStage(lead.id, targetStage, stageReason.trim());
    toast.success(`Application updated to ${targetStage}`);
    setIsStageModalOpen(false);
    setTargetStage('');
    setStageReason('');
    setStageError('');
  };

  // Schedule Follow-up
  const handleCreateFollowUp = () => {
    if (!fuNotes.trim()) {
      toast.error('Please enter follow-up task notes.');
      return;
    }

    addFollowUp({
      leadId: lead.id,
      leadDisplayId: lead.leadId,
      customerName: lead.customerName,
      assignedTo: lead.assignedTo,
      assignedToName: lead.assignedToName,
      scheduledAt: new Date(fuDate).toISOString(),
      status: 'Scheduled',
      type: fuType,
      priority: fuPriority,
      notes: fuNotes.trim(),
    });

    toast.success('Follow-up scheduled successfully.');
    setIsAddFollowUpOpen(false);
    setFuNotes('');
  };

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* 1. Top Navigation Bar & Lead Header Card */}
      {/* ======================================================== */}
      <div>
        <button
          onClick={() => navigate('/leads')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Leads</span>
        </button>

        <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {lead.leadId}
                </span>
                <StatusBadge status={lead.stage} size="md" />
                <StatusBadge status={lead.priority} size="md" />
                <span className="text-xs text-slate-400">• Created on {new Date(lead.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {lead.customerName}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <a href={`tel:${lead.mobile}`} className="hover:text-blue-600 font-medium">
                    {lead.mobile}
                  </a>
                </span>
                {lead.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{lead.email}</span>
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{lead.city}, {lead.state}</span>
                </span>
              </div>
            </div>

            {/* Header Right Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setIsStageModalOpen(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors"
              >
                <Layers className="w-4 h-4" />
                <span>Update Workflow Stage</span>
              </button>
              <button
                onClick={() => setIsAddFollowUpOpen(true)}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4 text-blue-600" />
                <span>Schedule Follow-up</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. Detail Navigation Tabs */}
      {/* ======================================================== */}
      <div className="border-b border-slate-200 flex gap-6 text-xs font-semibold">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'customer', label: 'Customer Profile' },
            { id: 'loan', label: 'Loan & Lender Tracking' },
            { id: 'followups', label: `Follow-ups (${leadFollowUps.length})` },
            { id: 'timeline', label: `Activity History (${leadActivities.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ======================================================== */}
      {/* 3. Tab Contents */}
      {/* ======================================================== */}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Essential Metrics Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-slate-200/90 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Required Amount</span>
                <p className="text-xl font-extrabold text-slate-900 mt-1">{formatINR(lead.requiredAmount)}</p>
                <span className="text-xs text-slate-500">{lead.loanType}</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-200/90 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Sanctioned Amount</span>
                <p className="text-xl font-extrabold text-purple-700 mt-1">
                  {lead.sanctionedAmount ? formatINR(lead.sanctionedAmount) : '—'}
                </p>
                <span className="text-xs text-slate-500">{lead.sanctionDate ? `On ${lead.sanctionDate}` : 'Pending Sanction'}</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-200/90 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Disbursed Volume</span>
                <p className="text-xl font-extrabold text-emerald-700 mt-1">
                  {lead.disbursedAmount ? formatINR(lead.disbursedAmount) : '—'}
                </p>
                <span className="text-xs text-slate-500">{lead.disbursementDate ? `On ${lead.disbursementDate}` : 'Pending Disbursal'}</span>
              </div>
            </div>

            {/* Operational Notes */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-2">Internal Case Remarks & Strategy</h3>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                {lead.notes || 'No specific operational remarks recorded yet for this loan file.'}
              </p>

              {lead.rejectionReason && (
                <div className="mt-3 bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-800">
                  <span className="font-bold">Rejection Reason:</span> {lead.rejectionReason}
                </div>
              )}
              {lead.lossReason && (
                <div className="mt-3 bg-stone-100 border border-stone-200 rounded-lg p-3 text-xs text-stone-800">
                  <span className="font-bold">Loss Reason:</span> {lead.lossReason}
                </div>
              )}
            </div>

            {/* Quick Timeline Snippet */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Recent File Milestones</h3>
              <div className="space-y-3">
                {leadActivities.slice(0, 4).map((a) => (
                  <div key={a.id} className="flex items-start gap-2.5 text-xs">
                    <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-800 mr-2">{a.action}</span>
                      <span className="text-slate-600">{a.details}</span>
                      <span className="text-[10px] text-slate-400 ml-2">
                        {new Date(a.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Key Assignments & Borrower Snapshot */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Assignment & Sourcing
              </h3>
              <div className="text-xs space-y-2.5">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Assigned Employee</span>
                  <span className="font-bold text-slate-800">{lead.assignedToName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Lead Source</span>
                  <span className="font-medium text-slate-700">{lead.source}</span>
                </div>
                {lead.channelPartnerName && (
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Channel Partner</span>
                    <span className="font-bold text-blue-700">{lead.channelPartnerName}</span>
                  </div>
                )}
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Borrower Income</span>
                  <span className="font-medium text-slate-700">{formatINR(lead.monthlyIncome)} / month ({lead.employmentType})</span>
                </div>
              </div>
            </div>

            {/* Customer Master Link */}
            {customer && (
              <div className="bg-blue-50/50 rounded-xl border border-blue-200/70 p-5 shadow-2xs">
                <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-2">Master Customer Record</h4>
                <p className="text-xs text-blue-800 font-semibold">{customer.fullName}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">CIBIL Score Range: <span className="font-bold text-slate-800">{customer.cibilScoreRange}</span></p>
                <button
                  onClick={() => navigate('/customers')}
                  className="mt-3 text-xs font-bold text-blue-600 hover:text-blue-800 underline block"
                >
                  View Master Customer Profile →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOMER INFORMATION */}
      {activeTab === 'customer' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 mb-4">Complete Customer Profiling</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Full Legal Name</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{lead.customerName}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Mobile Contact</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{lead.mobile}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Email Address</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{lead.email || 'Not provided'}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Location (City, State)</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{lead.city}, {lead.state}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Employment Classification</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{lead.employmentType}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Monthly Net Income</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{formatINR(lead.monthlyIncome)}</span>
            </div>
            {customer && (
              <>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block">Bureau CIBIL Range</span>
                  <span className="text-sm font-bold text-emerald-700 mt-0.5 block">{customer.cibilScoreRange}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block">Postal PIN Code</span>
                  <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{customer.pinCode}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block">Customer ID</span>
                  <span className="text-sm font-mono text-slate-700 mt-0.5 block">{customer.id}</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: LOAN & LENDER TRACKING */}
      {activeTab === 'loan' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Lender Login & Approval Specifications</h3>
            <p className="text-xs text-slate-500">Record bank logins, application reference numbers, and sanction terms.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Selected Banking Partner</span>
              <span className="text-sm font-bold text-slate-900 mt-0.5 block">{lead.lenderName || 'Pending Lender Allocation'}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Bank Application Number</span>
              <span className="text-sm font-mono font-semibold text-slate-900 mt-0.5 block">{lead.applicationNumber || 'Not Logged In'}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Loan Account Number (LAN)</span>
              <span className="text-sm font-mono font-semibold text-purple-700 mt-0.5 block">{lead.lanNumber || 'Awaited'}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Bank Login Date</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{lead.loginDate || '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Final Sanction Amount</span>
              <span className="text-sm font-extrabold text-purple-700 mt-0.5 block">
                {lead.sanctionedAmount ? formatINR(lead.sanctionedAmount) : '—'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Sanction Date</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{lead.sanctionDate || '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Disbursed Amount</span>
              <span className="text-sm font-extrabold text-emerald-700 mt-0.5 block">
                {lead.disbursedAmount ? formatINR(lead.disbursedAmount) : '—'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] font-bold block">Disbursement Date</span>
              <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{lead.disbursementDate || '—'}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FOLLOW-UPS */}
      {activeTab === 'followups' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Scheduled Follow-up Reminders</h3>
            <button
              onClick={() => setIsAddFollowUpOpen(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Reminder</span>
            </button>
          </div>

          {leadFollowUps.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No follow-ups recorded for this lead.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {leadFollowUps.map((fu) => (
                <div key={fu.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{fu.type}</span>
                      <StatusBadge status={fu.status} size="sm" />
                      <span className="text-slate-400">• {new Date(fu.scheduledAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{fu.notes}</p>
                    {fu.outcome && (
                      <p className="text-emerald-700 font-semibold mt-1 bg-emerald-50 p-1.5 rounded">
                        Outcome: {fu.outcome}
                      </p>
                    )}
                  </div>
                  {fu.status === 'Scheduled' && (
                    <button
                      onClick={() => {
                        const outcome = prompt('Enter outcome note for completed follow-up:');
                        if (outcome) completeFollowUp(fu.id, outcome);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md shrink-0"
                    >
                      Mark Done
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
          <h3 className="text-base font-bold text-slate-900">Chronological Audit Stream</h3>
          <div className="space-y-4">
            {leadActivities.map((a) => (
              <div key={a.id} className="flex items-start gap-3 text-xs">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-1 shrink-0" />
                <div className="flex-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{a.action}</span>
                    <span className="text-[10px] text-slate-400">{new Date(a.timestamp).toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-slate-600 mt-1">{a.details}</p>
                  <span className="text-[10px] font-semibold text-slate-400 block mt-1">Logged by: {a.userName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. Stage Update Modal */}
      {/* ======================================================== */}
      <Modal
        isOpen={isStageModalOpen}
        onClose={() => setIsStageModalOpen(false)}
        title="Update Loan Workflow Stage"
        subtitle={`Current Stage: ${lead.stage}`}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Target Stage</label>
            <select
              value={targetStage}
              onChange={(e) => {
                setTargetStage(e.target.value as LeadStage);
                setStageError('');
              }}
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Choose Stage --</option>
              <option value="Lead Capture">Lead Capture</option>
              <option value="Qualified">Qualified</option>
              <option value="Documents Pending">Documents Pending</option>
              <option value="Documents Verified">Documents Verified</option>
              <option value="Logged In">Logged In</option>
              <option value="Sanctioned">Sanctioned</option>
              <option value="Disbursed">Disbursed</option>
              <option value="Rejected">Rejected</option>
              <option value="Lost">Lost</option>
            </select>
          </div>

          {(targetStage === 'Rejected' || targetStage === 'Lost') && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mandatory Explanation <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={stageReason}
                onChange={(e) => {
                  setStageReason(e.target.value);
                  setStageError('');
                }}
                rows={3}
                placeholder={
                  targetStage === 'Rejected'
                    ? 'State lender policy or CIBIL criteria failure...'
                    : 'State why borrower opted out or chose competitor...'
                }
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              />
              {stageError && <p className="mt-1 text-xs text-rose-600 font-medium">{stageError}</p>}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
            <button
              onClick={() => setIsStageModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleStageSubmit}
              disabled={!targetStage}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50"
            >
              Confirm Stage Change
            </button>
          </div>
        </div>
      </Modal>

      {/* ======================================================== */}
      {/* 5. Add Follow-Up Modal */}
      {/* ======================================================== */}
      <Modal
        isOpen={isAddFollowUpOpen}
        onClose={() => setIsAddFollowUpOpen(false)}
        title="Schedule Follow-up Task"
        subtitle={`Set reminder for ${lead.customerName}`}
        size="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Interaction Type</label>
              <select
                value={fuType}
                onChange={(e) => setFuType(e.target.value as FollowUpType)}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
              >
                <option value="Call">Call</option>
                <option value="Meeting">Meeting</option>
                <option value="Site Visit">Site Visit</option>
                <option value="Document Collection">Document Collection</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={fuPriority}
                onChange={(e) => setFuPriority(e.target.value as Priority)}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Scheduled Date & Time</label>
            <input
              type="datetime-local"
              value={fuDate}
              onChange={(e) => setFuDate(e.target.value)}
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Follow-up Notes</label>
            <textarea
              value={fuNotes}
              onChange={(e) => setFuNotes(e.target.value)}
              rows={3}
              placeholder="e.g. Call borrower to confirm bank statement upload..."
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
            <button
              onClick={() => setIsAddFollowUpOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateFollowUp}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              Save Follow-up
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
