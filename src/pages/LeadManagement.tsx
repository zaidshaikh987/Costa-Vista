import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import {
  Plus,
  Filter,
  Eye,
  Edit2,
  Trash2,
  UserCheck,
  Kanban,
  FileSpreadsheet,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  Calendar,
  IndianRupee,
  Briefcase,
  Layers,
} from 'lucide-react';
import { useStore } from '../store';
import { DataTable } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { formatINR, formatINRCompact } from '../data';
import type { Lead, LeadStage, LoanType, Priority, EmploymentType, LeadSource } from '../types';

// Zod Schema for Lead Creation & Editing
const leadSchema = z.object({
  customerName: z.string().min(3, 'Customer name must be at least 3 characters'),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Must be a valid 10-digit Indian mobile number'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  employmentType: z.enum(['Salaried', 'Self-Employed Professional', 'Self-Employed Business', 'Retired', 'Other']),
  monthlyIncome: z.number().min(5000, 'Monthly income must be at least ₹5,000'),
  loanType: z.enum(['Home Loan', 'Personal Loan', 'Business Loan', 'Loan Against Property', 'Vehicle Loan', 'Working Capital', 'Other']),
  requiredAmount: z.number().min(50000, 'Loan amount must be at least ₹50,000'),
  stage: z.enum(['Lead Capture', 'Qualified', 'Documents Pending', 'Documents Verified', 'Logged In', 'Sanctioned', 'Disbursed', 'Rejected', 'Lost']),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  assignedTo: z.string().min(1, 'Please select an assigned staff member'),
  source: z.enum(['Website', 'Referral', 'Channel Partner', 'Advertisement', 'Direct', 'Other']),
  notes: z.string().optional(),
});

type LeadFormData = z.infer<typeof leadSchema>;

export const LeadManagement: React.FC = () => {
  const { leads, users, addLead, updateLead, deleteLead, checkDuplicateMobile, assignLead, currentUser } = useStore();
  const navigate = useNavigate();

  // Modals & Dialog State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [reassigningLead, setReassigningLead] = useState<Lead | null>(null);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  // Filter States
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [loanTypeFilter, setLoanTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [staffFilter, setStaffFilter] = useState<string>('all');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      employmentType: 'Salaried',
      loanType: 'Home Loan',
      stage: 'Lead Capture',
      priority: 'Medium',
      source: 'Direct',
      assignedTo: currentUser?.id || 'USR-0003',
      state: 'Maharashtra',
      city: 'Mumbai',
    },
  });

  // Watch mobile number for instant duplicate warning
  const watchedMobile = watch('mobile');
  React.useEffect(() => {
    if (watchedMobile && watchedMobile.length === 10) {
      const dup = checkDuplicateMobile(watchedMobile, editingLead?.id);
      if (dup.exists) {
        setDuplicateWarning(`Warning: Customer "${dup.customerName}" already exists with this mobile number!`);
      } else {
        setDuplicateWarning(null);
      }
    } else {
      setDuplicateWarning(null);
    }
  }, [watchedMobile, checkDuplicateMobile, editingLead]);

  // Open Create Modal
  const openCreateModal = () => {
    setEditingLead(null);
    setDuplicateWarning(null);
    reset({
      customerName: '',
      mobile: '',
      email: '',
      city: 'Mumbai',
      state: 'Maharashtra',
      employmentType: 'Salaried',
      monthlyIncome: 80000,
      loanType: 'Home Loan',
      requiredAmount: 2500000,
      stage: 'Lead Capture',
      priority: 'Medium',
      source: 'Direct',
      assignedTo: currentUser?.id || 'USR-0003',
      notes: '',
    });
    setIsCreateModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (lead: Lead) => {
    setEditingLead(lead);
    setDuplicateWarning(null);
    reset({
      customerName: lead.customerName,
      mobile: lead.mobile,
      email: lead.email || '',
      city: lead.city,
      state: lead.state,
      employmentType: lead.employmentType,
      monthlyIncome: lead.monthlyIncome,
      loanType: lead.loanType,
      requiredAmount: lead.requiredAmount,
      stage: lead.stage,
      priority: lead.priority,
      source: lead.source,
      assignedTo: lead.assignedTo,
      notes: lead.notes || '',
    });
    setIsCreateModalOpen(true);
  };

  // Form Submit
  const onFormSubmit = async (data: LeadFormData) => {
    const assignedUser = users.find((u) => u.id === data.assignedTo);
    const assignedToName = assignedUser?.name || 'Unassigned';

    if (editingLead) {
      updateLead(editingLead.id, {
        ...data,
        assignedToName,
      });
      toast.success(`Lead ${editingLead.leadId} updated successfully.`);
    } else {
      const created = addLead({
        ...data,
        customerId: '',
        assignedToName,
      });
      toast.success(`Created lead ${created.leadId} for ${created.customerName}`);
    }

    setIsCreateModalOpen(false);
  };

  // Confirm Reassign
  const handleReassign = () => {
    if (!reassigningLead || !selectedStaff) return;
    const staff = users.find((u) => u.id === selectedStaff);
    if (!staff) return;

    assignLead(reassigningLead.id, staff.id, staff.name);
    toast.success(`Reassigned ${reassigningLead.leadId} to ${staff.name}`);
    setReassigningLead(null);
  };

  // Confirm Delete
  const handleDeleteConfirm = (reason?: string) => {
    if (!deletingLead) return;
    deleteLead(deletingLead.id, reason);
    toast.success(`Lead ${deletingLead.leadId} archived.`);
    setDeletingLead(null);
  };

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
      if (loanTypeFilter !== 'all' && l.loanType !== loanTypeFilter) return false;
      if (priorityFilter !== 'all' && l.priority !== priorityFilter) return false;
      if (sourceFilter !== 'all' && l.source !== sourceFilter) return false;
      if (staffFilter !== 'all' && l.assignedTo !== staffFilter) return false;
      return true;
    });
  }, [leads, stageFilter, loanTypeFilter, priorityFilter, sourceFilter, staffFilter]);

  // TanStack Table Column Definitions
  const columns = useMemo<ColumnDef<Lead>[]>(
    () => [
      {
        accessorKey: 'leadId',
        header: 'Lead ID',
        cell: ({ row }) => (
          <div className="font-mono font-bold text-blue-600 hover:text-blue-700">
            {row.original.leadId}
          </div>
        ),
      },
      {
        accessorKey: 'customerName',
        header: 'Borrower',
        cell: ({ row }) => (
          <div>
            <div className="font-semibold text-slate-900">{row.original.customerName}</div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
              <span>{row.original.mobile}</span>
              {row.original.city && <span>• {row.original.city}</span>}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'loanType',
        header: 'Product',
        cell: ({ row }) => (
          <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
            {row.original.loanType}
          </span>
        ),
      },
      {
        accessorKey: 'requiredAmount',
        header: 'Amount',
        cell: ({ row }) => (
          <div className="font-semibold text-slate-900">
            {formatINR(row.original.requiredAmount)}
          </div>
        ),
      },
      {
        accessorKey: 'stage',
        header: 'Current Stage',
        cell: ({ row }) => <StatusBadge status={row.original.stage} size="sm" />,
      },
      {
        accessorKey: 'priority',
        header: 'Priority',
        cell: ({ row }) => <StatusBadge status={row.original.priority} size="sm" />,
      },
      {
        accessorKey: 'assignedToName',
        header: 'Assigned To',
        cell: ({ row }) => (
          <div className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">
              {row.original.assignedToName?.slice(0, 1)}
            </div>
            <span>{row.original.assignedToName}</span>
          </div>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: 'Created Date',
        cell: ({ row }) => (
          <div className="text-xs text-slate-500">
            {new Date(row.original.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </div>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => navigate(`/leads/${row.original.id}`)}
              className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              title="View Full Profile"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => openEditModal(row.original)}
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Edit Lead"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setReassigningLead(row.original);
                setSelectedStaff(row.original.assignedTo);
              }}
              className="p-1 rounded text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
              title="Reassign Staff"
            >
              <UserCheck className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDeletingLead(row.original)}
              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Archive File"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ],
    [navigate]
  );

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* 1. Top Header & Action Controls */}
      {/* ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Lead Master Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete database of {leads.length} loan files. Sourced, verified, and mapped to lenders.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/pipeline')}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
          >
            <Kanban className="w-4 h-4 text-blue-600" />
            <span>Kanban Pipeline</span>
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Lead</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. Advanced Multi-Filter Bar */}
      {/* ======================================================== */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mr-1">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters:</span>
        </div>

        {/* Stage Filter */}
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 font-medium"
        >
          <option value="all">All Stages ({leads.length})</option>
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

        {/* Loan Product Filter */}
        <select
          value={loanTypeFilter}
          onChange={(e) => setLoanTypeFilter(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 font-medium"
        >
          <option value="all">All Products</option>
          <option value="Home Loan">Home Loan</option>
          <option value="Personal Loan">Personal Loan</option>
          <option value="Business Loan">Business Loan</option>
          <option value="Loan Against Property">Loan Against Property</option>
          <option value="Vehicle Loan">Vehicle Loan</option>
          <option value="Working Capital">Working Capital</option>
        </select>

        {/* Priority Filter */}
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 font-medium"
        >
          <option value="all">All Priorities</option>
          <option value="Urgent">Urgent</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        {/* Source Filter */}
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 font-medium"
        >
          <option value="all">All Lead Sources</option>
          <option value="Website">Website</option>
          <option value="Referral">Referral</option>
          <option value="Channel Partner">Channel Partner</option>
          <option value="Advertisement">Advertisement</option>
          <option value="Direct">Direct</option>
        </select>

        {/* Staff Assignee Filter */}
        <select
          value={staffFilter}
          onChange={(e) => setStaffFilter(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 font-medium"
        >
          <option value="all">All Assigned Staff</option>
          {users
            .filter((u) => ['Telecaller', 'Manager', 'Operations'].includes(u.role))
            .map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
        </select>

        {(stageFilter !== 'all' ||
          loanTypeFilter !== 'all' ||
          priorityFilter !== 'all' ||
          sourceFilter !== 'all' ||
          staffFilter !== 'all') && (
          <button
            onClick={() => {
              setStageFilter('all');
              setLoanTypeFilter('all');
              setPriorityFilter('all');
              setSourceFilter('all');
              setStaffFilter('all');
            }}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline ml-auto"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* ======================================================== */}
      {/* 3. TanStack Data Table */}
      {/* ======================================================== */}
      <DataTable
        columns={columns}
        data={filteredLeads}
        searchPlaceholder="Search by borrower name, lead ID, mobile or city..."
        pageSize={12}
        onRowClick={(lead) => navigate(`/leads/${lead.id}`)}
      />

      {/* ======================================================== */}
      {/* 4. Create / Edit Lead Modal */}
      {/* ======================================================== */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={editingLead ? `Edit Lead ${editingLead.leadId}` : 'Create New Loan Application'}
        subtitle="Complete borrower details, requested product, and sales assignment."
        size="lg"
      >
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Duplicate Mobile Alert Banner */}
          {duplicateWarning && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2.5 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{duplicateWarning}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Customer Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                {...register('customerName')}
                placeholder="e.g. Aditya Sharma"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              />
              {errors.customerName && (
                <p className="mt-1 text-xs text-rose-600">{errors.customerName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Indian Mobile Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                maxLength={10}
                {...register('mobile')}
                placeholder="10-digit mobile"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              />
              {errors.mobile && (
                <p className="mt-1 text-xs text-rose-600">{errors.mobile.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                {...register('email')}
                placeholder="borrower@example.com"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  {...register('city')}
                  placeholder="e.g. Mumbai"
                  className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  {...register('state')}
                  placeholder="e.g. Maharashtra"
                  className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Loan Product</label>
              <select
                {...register('loanType')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="Home Loan">Home Loan</option>
                <option value="Personal Loan">Personal Loan</option>
                <option value="Business Loan">Business Loan</option>
                <option value="Loan Against Property">Loan Against Property</option>
                <option value="Vehicle Loan">Vehicle Loan</option>
                <option value="Working Capital">Working Capital</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Required Loan Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="50000"
                {...register('requiredAmount', { valueAsNumber: true })}
                placeholder="₹ Amount"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              />
              {errors.requiredAmount && (
                <p className="mt-1 text-xs text-rose-600">{errors.requiredAmount.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Employment Type</label>
              <select
                {...register('employmentType')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="Salaried">Salaried</option>
                <option value="Self-Employed Professional">Self-Employed Professional</option>
                <option value="Self-Employed Business">Self-Employed Business</option>
                <option value="Retired">Retired</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Income (₹)</label>
              <input
                type="number"
                step="5000"
                {...register('monthlyIncome', { valueAsNumber: true })}
                placeholder="Monthly income"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Employee</label>
              <select
                {...register('assignedTo')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lead Source</label>
              <select
                {...register('source')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="Direct">Direct</option>
                <option value="Website">Website</option>
                <option value="Referral">Referral</option>
                <option value="Channel Partner">Channel Partner</option>
                <option value="Advertisement">Advertisement</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority Level</label>
              <select
                {...register('priority')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Workflow Stage</label>
              <select
                {...register('stage')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              >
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
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Notes</label>
            <textarea
              {...register('notes')}
              rows={2}
              placeholder="Background context, specific lender preferences, or borrower timing..."
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
            >
              {editingLead ? 'Update Lead' : 'Save & Register Lead'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ======================================================== */}
      {/* 5. Reassign Staff Modal */}
      {/* ======================================================== */}
      <Modal
        isOpen={Boolean(reassigningLead)}
        onClose={() => setReassigningLead(null)}
        title={`Reassign Lead ${reassigningLead?.leadId}`}
        subtitle={`Select a new team member to take ownership of ${reassigningLead?.customerName}'s file.`}
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Assignee
            </label>
            <select
              value={selectedStaff}
              onChange={(e) => setSelectedStaff(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.role} ({u.team || 'General'})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReassigningLead(null)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleReassign}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              Confirm Reassignment
            </button>
          </div>
        </div>
      </Modal>

      {/* ======================================================== */}
      {/* 6. Delete Confirmation Dialog */}
      {/* ======================================================== */}
      <ConfirmDialog
        isOpen={Boolean(deletingLead)}
        onClose={() => setDeletingLead(null)}
        onConfirm={handleDeleteConfirm}
        title="Archive Loan Application"
        message={`Are you sure you want to archive lead ${deletingLead?.leadId} for ${deletingLead?.customerName}? This will preserve audit records but remove it from the active pipeline.`}
        confirmText="Archive File"
        variant="danger"
        requireReason={true}
        reasonLabel="Reason for Archiving (Mandatory)"
        reasonPlaceholder="e.g. Duplicate test record, customer requested data purge, etc."
      />
    </div>
  );
};
