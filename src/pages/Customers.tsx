import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import {
  UserCheck,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  FileText,
  IndianRupee,
  Layers,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '../store';
import { DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { Drawer } from '../components/ui/Drawer';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { formatINR } from '../data';
import type { Customer, EmploymentType } from '../types';

const customerSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Valid 10-digit Indian mobile number required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pinCode: z.string().regex(/^\d{6}$/, 'Valid 6-digit PIN code required'),
  employmentType: z.enum(['Salaried', 'Self-Employed Professional', 'Self-Employed Business', 'Retired', 'Other']),
  monthlyIncome: z.number().min(5000, 'Minimum income ₹5,000 required'),
  cibilScoreRange: z.string().min(1, 'Select CIBIL score range'),
  notes: z.string().optional(),
});

type CustomerFormData = z.infer<typeof customerSchema>;

export const Customers: React.FC = () => {
  const { customers, leads, addCustomer, updateCustomer, deleteCustomer, activityLogs, checkDuplicateMobile } = useStore();
  const navigate = useNavigate();

  // State
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      employmentType: 'Salaried',
      cibilScoreRange: '750-800',
      state: 'Maharashtra',
      city: 'Mumbai',
      pinCode: '400001',
    },
  });

  const watchedMobile = watch('mobile');
  React.useEffect(() => {
    if (watchedMobile && watchedMobile.length === 10) {
      const dup = checkDuplicateMobile(watchedMobile);
      if (dup.exists && dup.customerName !== editingCustomer?.fullName) {
        setDuplicateWarning(`Customer "${dup.customerName}" already shares this phone number.`);
      } else {
        setDuplicateWarning(null);
      }
    } else {
      setDuplicateWarning(null);
    }
  }, [watchedMobile, checkDuplicateMobile, editingCustomer]);

  // Open Create Modal
  const openCreateModal = () => {
    setEditingCustomer(null);
    setDuplicateWarning(null);
    reset({
      fullName: '',
      mobile: '',
      email: '',
      city: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400001',
      employmentType: 'Salaried',
      monthlyIncome: 100000,
      cibilScoreRange: '750-800',
      notes: '',
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (cust: Customer) => {
    setEditingCustomer(cust);
    setDuplicateWarning(null);
    reset({
      fullName: cust.fullName,
      mobile: cust.mobile,
      email: cust.email || '',
      city: cust.city,
      state: cust.state,
      pinCode: cust.pinCode,
      employmentType: cust.employmentType,
      monthlyIncome: cust.monthlyIncome,
      cibilScoreRange: cust.cibilScoreRange,
      notes: cust.notes || '',
    });
    setIsModalOpen(true);
  };

  const onFormSubmit = async (data: CustomerFormData) => {
    if (editingCustomer) {
      updateCustomer(editingCustomer.id, data);
      toast.success(`Updated customer ${editingCustomer.fullName}`);
    } else {
      addCustomer(data);
      toast.success(`Registered master customer ${data.fullName}`);
    }
    setIsModalOpen(false);
  };

  // Customer's linked leads
  const customerLeads = useMemo(() => {
    if (!selectedCustomer) return [];
    return leads.filter((l) => l.customerId === selectedCustomer.id || l.mobile === selectedCustomer.mobile);
  }, [selectedCustomer, leads]);

  // Customer's activity history
  const customerActivities = useMemo(() => {
    if (!selectedCustomer) return [];
    return activityLogs.filter((a) => a.customerId === selectedCustomer.id);
  }, [selectedCustomer, activityLogs]);

  // TanStack Table Column Definitions
  const columns = useMemo<ColumnDef<Customer>[]>(
    () => [
      {
        accessorKey: 'fullName',
        header: 'Customer Name',
        cell: ({ row }) => (
          <div>
            <div className="font-semibold text-slate-900">{row.original.fullName}</div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span>{row.original.city}, {row.original.state}</span>
              <span>•</span>
              <span>PIN: {row.original.pinCode}</span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'mobile',
        header: 'Contact Info',
        cell: ({ row }) => (
          <div className="text-xs">
            <span className="font-medium text-slate-800 block">{row.original.mobile}</span>
            <span className="text-slate-400 text-[11px] block">{row.original.email || '—'}</span>
          </div>
        ),
      },
      {
        accessorKey: 'employmentType',
        header: 'Employment / Income',
        cell: ({ row }) => (
          <div className="text-xs">
            <span className="font-semibold text-slate-900 block">{formatINR(row.original.monthlyIncome)} /mo</span>
            <span className="text-slate-500 text-[11px] block">{row.original.employmentType}</span>
          </div>
        ),
      },
      {
        accessorKey: 'cibilScoreRange',
        header: 'CIBIL Range',
        cell: ({ row }) => (
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {row.original.cibilScoreRange}
          </span>
        ),
      },
      {
        id: 'leadsCount',
        header: 'Active Files',
        cell: ({ row }) => {
          const count = leads.filter((l) => l.customerId === row.original.id || l.mobile === row.original.mobile).length;
          return (
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
              {count} {count === 1 ? 'file' : 'files'}
            </span>
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedCustomer(row.original)}
              className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50"
              title="View Customer Profile"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => openEditModal(row.original)}
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              title="Edit Profile"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDeletingCustomer(row.original)}
              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
              title="Delete Customer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ],
    [leads]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Customer Master Database</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Single view of borrower master identities, CIBIL profiles, and cross-application histories.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Customer Profile</span>
        </button>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={customers}
        searchPlaceholder="Search customer by name, mobile, email or city..."
        pageSize={12}
        onRowClick={(cust) => setSelectedCustomer(cust)}
      />

      {/* Customer Profile Side Drawer */}
      <Drawer
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.fullName || 'Customer Profile'}
        subtitle={`ID: ${selectedCustomer?.id} • Mobile: ${selectedCustomer?.mobile}`}
        width="xl"
      >
        {selectedCustomer && (
          <div className="space-y-6 text-xs">
            {/* Top Info Grid */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Monthly Net Income</span>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{formatINR(selectedCustomer.monthlyIncome)}</p>
                <span className="text-slate-500">{selectedCustomer.employmentType}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Credit Score Tier</span>
                <p className="text-base font-extrabold text-emerald-700 mt-0.5">{selectedCustomer.cibilScoreRange}</p>
                <span className="text-slate-500">Bureau Assessment</span>
              </div>
            </div>

            {/* Address & Contact Details */}
            <div className="space-y-2 border-b border-slate-100 pb-4">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Contact & Residency</h4>
              <div className="grid grid-cols-2 gap-2 text-slate-600">
                <div>Phone: <span className="font-semibold text-slate-900">{selectedCustomer.mobile}</span></div>
                <div>Email: <span className="font-semibold text-slate-900">{selectedCustomer.email || '—'}</span></div>
                <div>City: <span className="font-semibold text-slate-900">{selectedCustomer.city}</span></div>
                <div>State: <span className="font-semibold text-slate-900">{selectedCustomer.state}</span></div>
                <div>PIN Code: <span className="font-semibold text-slate-900">{selectedCustomer.pinCode}</span></div>
                <div>Registered: <span className="font-semibold text-slate-900">{new Date(selectedCustomer.createdAt).toLocaleDateString('en-IN')}</span></div>
              </div>
            </div>

            {/* Linked Leads List */}
            <div className="space-y-3 border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Linked Loan Files ({customerLeads.length})
                </h4>
                <button
                  onClick={() => {
                    setSelectedCustomer(null);
                    navigate('/leads');
                  }}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Create New File
                </button>
              </div>

              {customerLeads.length === 0 ? (
                <p className="text-slate-400 py-3">No active loan files associated with this customer.</p>
              ) : (
                <div className="space-y-2">
                  {customerLeads.map((l) => (
                    <div
                      key={l.id}
                      onClick={() => {
                        setSelectedCustomer(null);
                        navigate(`/leads/${l.id}`);
                      }}
                      className="p-3 bg-white border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50/20 cursor-pointer transition-all flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-blue-600 text-xs">{l.leadId}</span>
                          <span className="font-semibold text-slate-800">{l.loanType}</span>
                        </div>
                        <span className="font-bold text-slate-900 text-xs mt-0.5 block">{formatINR(l.requiredAmount)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={l.stage} size="sm" />
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Profile Action Buttons */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  const cust = selectedCustomer;
                  setSelectedCustomer(null);
                  openEditModal(cust);
                }}
                className="flex-1 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit Profile
              </button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Create / Edit Customer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCustomer ? `Edit Customer Profile` : 'Register Master Customer'}
        size="md"
      >
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {duplicateWarning && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
              {duplicateWarning}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name *</label>
            <input
              type="text"
              {...register('fullName')}
              placeholder="e.g. Aditya Narayan Sharma"
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
            />
            {errors.fullName && <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Contact *</label>
              <input
                type="tel"
                maxLength={10}
                {...register('mobile')}
                placeholder="10-digit number"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
              />
              {errors.mobile && <p className="mt-1 text-xs text-rose-600">{errors.mobile.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                {...register('email')}
                placeholder="email@example.com"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
              <input type="text" {...register('city')} className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
              <input type="text" {...register('state')} className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">PIN Code *</label>
              <input type="text" maxLength={6} {...register('pinCode')} className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Employment</label>
              <select {...register('employmentType')} className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2">
                <option value="Salaried">Salaried</option>
                <option value="Self-Employed Professional">Self-Employed Professional</option>
                <option value="Self-Employed Business">Self-Employed Business</option>
                <option value="Retired">Retired</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Income (₹)</label>
              <input type="number" step="5000" {...register('monthlyIncome', { valueAsNumber: true })} className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">CIBIL Score Range</label>
            <select {...register('cibilScoreRange')} className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2">
              <option value="800+">800+ (Excellent)</option>
              <option value="750-800">750-800 (Very Good)</option>
              <option value="700-750">700-750 (Good)</option>
              <option value="650-700">650-700 (Average)</option>
              <option value="600-650">600-650 (Poor)</option>
              <option value="<600">&lt;600 (High Risk)</option>
            </select>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              {editingCustomer ? 'Update Profile' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingCustomer)}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={() => {
          if (deletingCustomer) {
            deleteCustomer(deletingCustomer.id);
            toast.success('Customer deleted.');
            setDeletingCustomer(null);
          }
        }}
        title="Delete Customer Profile"
        message={`Are you sure you want to remove ${deletingCustomer?.fullName}? Linked loan applications will remain preserved in the lead registry.`}
        confirmText="Delete Customer"
        variant="danger"
      />
    </div>
  );
};
