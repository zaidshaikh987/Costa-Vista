import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { toast } from 'react-hot-toast';
import {
  Clock,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Phone,
  Users,
  MapPin,
  FileText,
  Filter,
  Check,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '../store';
import { DataTable } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import type { FollowUp, FollowUpType, Priority } from '../types';

export const FollowUps: React.FC = () => {
  const { followUps, leads, users, addFollowUp, updateFollowUp, completeFollowUp, deleteFollowUp, currentUser } = useStore();
  const navigate = useNavigate();

  // Tab: 'today' | 'overdue' | 'upcoming' | 'completed' | 'all'
  const [activeTab, setActiveTab] = useState<'today' | 'overdue' | 'upcoming' | 'completed' | 'all'>('today');
  const [selectedStaff, setSelectedStaff] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [completingFollowUp, setCompletingFollowUp] = useState<FollowUp | null>(null);
  const [outcomeText, setOutcomeText] = useState('');
  const [outcomeError, setOutcomeError] = useState('');

  // Form State for new follow-up
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [newType, setNewType] = useState<FollowUpType>('Call');
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 16));
  const [newPriority, setNewPriority] = useState<Priority>('Medium');
  const [newAssignee, setNewAssignee] = useState(currentUser?.id || 'USR-0003');
  const [newNotes, setNewNotes] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  // Counts for tabs
  const tabCounts = useMemo(() => {
    const today = followUps.filter((f) => f.status === 'Scheduled' && f.scheduledAt.startsWith(todayStr)).length;
    const overdue = followUps.filter((f) => {
      if (f.status !== 'Scheduled') return false;
      return new Date(f.scheduledAt) < new Date() && !f.scheduledAt.startsWith(todayStr);
    }).length;
    const upcoming = followUps.filter((f) => {
      if (f.status !== 'Scheduled') return false;
      return new Date(f.scheduledAt) > new Date() && !f.scheduledAt.startsWith(todayStr);
    }).length;
    const completed = followUps.filter((f) => f.status === 'Completed').length;
    return { today, overdue, upcoming, completed, all: followUps.length };
  }, [followUps, todayStr]);

  // Filtered Follow-ups based on active tab & filters
  const filteredFollowUps = useMemo(() => {
    return followUps.filter((f) => {
      // Staff filter
      if (selectedStaff !== 'all' && f.assignedTo !== selectedStaff) return false;
      // Type filter
      if (selectedType !== 'all' && f.type !== selectedType) return false;

      const schDate = new Date(f.scheduledAt);
      const isPast = schDate < new Date() && !f.scheduledAt.startsWith(todayStr);
      const isFuture = schDate > new Date() && !f.scheduledAt.startsWith(todayStr);
      const isToday = f.scheduledAt.startsWith(todayStr);

      if (activeTab === 'today') return f.status === 'Scheduled' && isToday;
      if (activeTab === 'overdue') return f.status === 'Scheduled' && isPast;
      if (activeTab === 'upcoming') return f.status === 'Scheduled' && isFuture;
      if (activeTab === 'completed') return f.status === 'Completed';
      return true;
    });
  }, [followUps, activeTab, selectedStaff, selectedType, todayStr]);

  // Create Follow-up Submit
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadId) {
      toast.error('Please select an active lead.');
      return;
    }
    if (!newNotes.trim()) {
      toast.error('Please provide task description/notes.');
      return;
    }

    const targetLead = leads.find((l) => l.id === selectedLeadId);
    if (!targetLead) return;

    const staff = users.find((u) => u.id === newAssignee);
    const assignedToName = staff?.name || 'Unassigned';

    addFollowUp({
      leadId: targetLead.id,
      leadDisplayId: targetLead.leadId,
      customerName: targetLead.customerName,
      assignedTo: newAssignee,
      assignedToName,
      scheduledAt: new Date(newDate).toISOString(),
      status: 'Scheduled',
      type: newType,
      priority: newPriority,
      notes: newNotes.trim(),
    });

    toast.success('Follow-up scheduled successfully.');
    setIsAddModalOpen(false);
    setSelectedLeadId('');
    setNewNotes('');
  };

  // Complete Follow-up
  const handleCompleteSubmit = () => {
    if (!completingFollowUp) return;
    if (!outcomeText.trim()) {
      setOutcomeError('Please describe the conversation outcome.');
      return;
    }

    completeFollowUp(completingFollowUp.id, outcomeText.trim());
    toast.success('Follow-up marked as completed.');
    setCompletingFollowUp(null);
    setOutcomeText('');
    setOutcomeError('');
  };

  // Columns definition
  const columns = useMemo<ColumnDef<FollowUp>[]>(
    () => [
      {
        accessorKey: 'type',
        header: 'Interaction',
        cell: ({ row }) => (
          <span className="font-semibold text-xs text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md">
            {row.original.type}
          </span>
        ),
      },
      {
        accessorKey: 'customerName',
        header: 'Borrower & Lead ID',
        cell: ({ row }) => (
          <div>
            <span className="font-semibold text-slate-900 block">{row.original.customerName}</span>
            <button
              onClick={() => navigate(`/leads/${row.original.leadId}`)}
              className="text-[11px] font-mono text-blue-600 hover:underline flex items-center gap-1 mt-0.5"
            >
              {row.original.leadDisplayId} <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        ),
      },
      {
        accessorKey: 'scheduledAt',
        header: 'Scheduled For',
        cell: ({ row }) => {
          const isOverdue = new Date(row.original.scheduledAt) < new Date() && row.original.status === 'Scheduled';
          return (
            <div className="text-xs">
              <span className={`font-bold block ${isOverdue ? 'text-rose-600' : 'text-slate-800'}`}>
                {new Date(row.original.scheduledAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              {isOverdue && (
                <span className="text-[10px] text-rose-500 font-semibold uppercase tracking-wider block">
                  Overdue
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: 'assignedToName',
        header: 'Assignee',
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
        accessorKey: 'priority',
        header: 'Priority',
        cell: ({ row }) => <StatusBadge status={row.original.priority || 'Medium'} size="sm" />,
      },
      {
        accessorKey: 'notes',
        header: 'Remarks / Notes',
        cell: ({ row }) => (
          <div className="max-w-xs text-xs">
            <p className="text-slate-600 line-clamp-1">{row.original.notes || '—'}</p>
            {row.original.outcome && (
              <p className="text-emerald-700 font-medium text-[11px] mt-0.5">
                Outcome: {row.original.outcome}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} size="sm" />,
      },
      {
        id: 'actions',
        header: 'Action',
        cell: ({ row }) => {
          const isDone = row.original.status === 'Completed';
          return (
            <div className="flex items-center gap-1.5">
              {!isDone ? (
                <button
                  onClick={() => {
                    setCompletingFollowUp(row.original);
                    setOutcomeText('');
                    setOutcomeError('');
                  }}
                  className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-md flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Done</span>
                </button>
              ) : (
                <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Closed
                </span>
              )}
              <button
                onClick={() => {
                  deleteFollowUp(row.original.id);
                  toast.success('Removed follow-up.');
                }}
                className="p-1 text-slate-300 hover:text-rose-600 rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        },
      },
    ],
    [navigate, deleteFollowUp]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Follow-up & Task Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinate borrower touchpoints, document collection drives, and credit discussion callbacks.
          </p>
        </div>

        <button
          onClick={() => {
            if (leads.length > 0) setSelectedLeadId(leads[0].id);
            setIsAddModalOpen(true);
          }}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule New Task</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-2">
        <div className="flex gap-2">
          {(
            [
              { id: 'today', label: "Today's Queue", count: tabCounts.today, alert: false },
              { id: 'overdue', label: 'Overdue Reminders', count: tabCounts.overdue, alert: tabCounts.overdue > 0 },
              { id: 'upcoming', label: 'Upcoming', count: tabCounts.upcoming, alert: false },
              { id: 'completed', label: 'Completed', count: tabCounts.completed, alert: false },
              { id: 'all', label: 'All Tasks', count: tabCounts.all, alert: false },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  tab.alert
                    ? 'bg-rose-500 text-white'
                    : activeTab === tab.id
                    ? 'bg-slate-700 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Secondary Filters */}
        <div className="flex items-center gap-2">
          <select
            value={selectedStaff}
            onChange={(e) => setSelectedStaff(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1 bg-white text-slate-700 font-medium"
          >
            <option value="all">All Assignees</option>
            {users
              .filter((u) => ['Telecaller', 'Manager', 'Operations'].includes(u.role))
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1 bg-white text-slate-700 font-medium"
          >
            <option value="all">All Types</option>
            <option value="Call">Call</option>
            <option value="Meeting">Meeting</option>
            <option value="Site Visit">Site Visit</option>
            <option value="Document Collection">Document Collection</option>
          </select>
        </div>
      </div>

      {/* Follow-up Table */}
      <DataTable
        columns={columns}
        data={filteredFollowUps}
        searchPlaceholder="Filter tasks by customer name, lead ID, notes..."
        pageSize={10}
      />

      {/* Add Follow-up Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Follow-up Task"
        subtitle="Associate task with a borrower application and assign to team."
        size="md"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Related Lead File <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedLeadId}
              onChange={(e) => setSelectedLeadId(e.target.value)}
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Choose Lead --</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.leadId} — {l.customerName} ({l.loanType})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as FollowUpType)}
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
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as Priority)}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Scheduled Date & Time</label>
              <input
                type="datetime-local"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Staff</label>
              <select
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Instructions & Notes <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              rows={3}
              placeholder="e.g. Call borrower to collect revised IT computation and current utility bill..."
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              Save Follow-up
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Task Modal */}
      <Modal
        isOpen={Boolean(completingFollowUp)}
        onClose={() => setCompletingFollowUp(null)}
        title="Complete Follow-up Task"
        subtitle={`Record final conversation outcome for ${completingFollowUp?.customerName}`}
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
            <span className="font-bold text-slate-800">Task Notes:</span>
            <p className="text-slate-600 mt-0.5">{completingFollowUp?.notes}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Conversation Outcome / Resolution <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={outcomeText}
              onChange={(e) => {
                setOutcomeText(e.target.value);
                setOutcomeError('');
              }}
              rows={3}
              placeholder="e.g. Spoke with borrower; customer will upload certified bank statements by 5 PM today."
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
            />
            {outcomeError && <p className="mt-1 text-xs text-rose-600 font-medium">{outcomeError}</p>}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
            <button
              onClick={() => setCompletingFollowUp(null)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={handleCompleteSubmit}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
            >
              Confirm Task Completed
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
