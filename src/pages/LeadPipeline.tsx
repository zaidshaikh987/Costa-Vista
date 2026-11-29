import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd';
import { toast } from 'react-hot-toast';
import {
  Layers,
  Table as TableIcon,
  Filter,
  Plus,
  ArrowRight,
  Clock,
  IndianRupee,
  AlertTriangle,
  Building2,
  User,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../store';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { formatINRCompact } from '../data';
import type { Lead, LeadStage } from '../types';

const STAGES: { stage: LeadStage; color: string; border: string; headerBg: string }[] = [
  { stage: 'Lead Capture', color: 'bg-slate-500', border: 'border-slate-300', headerBg: 'bg-slate-100 text-slate-800' },
  { stage: 'Qualified', color: 'bg-blue-600', border: 'border-blue-300', headerBg: 'bg-blue-50 text-blue-800' },
  { stage: 'Documents Pending', color: 'bg-amber-500', border: 'border-amber-300', headerBg: 'bg-amber-50 text-amber-800' },
  { stage: 'Documents Verified', color: 'bg-teal-600', border: 'border-teal-300', headerBg: 'bg-teal-50 text-teal-800' },
  { stage: 'Logged In', color: 'bg-indigo-600', border: 'border-indigo-300', headerBg: 'bg-indigo-50 text-indigo-800' },
  { stage: 'Sanctioned', color: 'bg-purple-600', border: 'border-purple-300', headerBg: 'bg-purple-50 text-purple-800' },
  { stage: 'Disbursed', color: 'bg-emerald-600', border: 'border-emerald-300', headerBg: 'bg-emerald-50 text-emerald-800' },
  { stage: 'Rejected', color: 'bg-rose-600', border: 'border-rose-300', headerBg: 'bg-rose-50 text-rose-800' },
  { stage: 'Lost', color: 'bg-stone-600', border: 'border-stone-300', headerBg: 'bg-stone-100 text-stone-800' },
];

export const LeadPipeline: React.FC = () => {
  const { leads, updateLeadStage } = useStore();
  const navigate = useNavigate();

  // Drag-and-Drop Pending Stage State for Rejection/Loss Reason
  const [pendingDrop, setPendingDrop] = useState<{
    leadId: string;
    targetStage: LeadStage;
    leadTitle: string;
  } | null>(null);

  // Filter State
  const [productFilter, setProductFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (productFilter !== 'all' && l.loanType !== productFilter) return false;
      if (priorityFilter !== 'all' && l.priority !== priorityFilter) return false;
      return true;
    });
  }, [leads, productFilter, priorityFilter]);

  // Group leads by stage
  const columns = useMemo(() => {
    const grouped: Record<LeadStage, Lead[]> = {
      'Lead Capture': [],
      Qualified: [],
      'Documents Pending': [],
      'Documents Verified': [],
      'Logged In': [],
      Sanctioned: [],
      Disbursed: [],
      Rejected: [],
      Lost: [],
    };

    filteredLeads.forEach((lead) => {
      if (grouped[lead.stage]) {
        grouped[lead.stage].push(lead);
      }
    });

    return grouped;
  }, [filteredLeads]);

  // Handle Drag End
  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    const targetStage = destination.droppableId as LeadStage;
    const lead = leads.find((l) => l.id === draggableId);
    if (!lead) return;

    // Check if moving to Rejected or Lost (mandatory reason prompt)
    if (targetStage === 'Rejected' || targetStage === 'Lost') {
      setPendingDrop({
        leadId: lead.id,
        targetStage,
        leadTitle: `${lead.leadId} (${lead.customerName})`,
      });
      return;
    }

    // Direct stage update for operational stages
    updateLeadStage(lead.id, targetStage);
    toast.success(`Moved ${lead.leadId} to ${targetStage}`);
  };

  // Confirm Rejection or Loss
  const handleConfirmReason = (reason?: string) => {
    if (!pendingDrop) return;
    updateLeadStage(pendingDrop.leadId, pendingDrop.targetStage, reason);
    toast.success(`Marked ${pendingDrop.leadTitle} as ${pendingDrop.targetStage}`);
    setPendingDrop(null);
  };

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* 1. Pipeline Header & View Toggles */}
      {/* ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Interactive Loan Pipeline (Kanban)
            </h1>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              <Sparkles className="w-3 h-3 text-blue-600" /> Drag & Drop
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Progress files across credit assessment, bank logins, sanctions, and final disbursal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Product Filter */}
          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 font-medium"
          >
            <option value="all">All Products</option>
            <option value="Home Loan">Home Loan</option>
            <option value="Personal Loan">Personal Loan</option>
            <option value="Business Loan">Business Loan</option>
            <option value="Loan Against Property">LAP</option>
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

          {/* Toggle to Table View */}
          <button
            onClick={() => navigate('/leads')}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
          >
            <TableIcon className="w-3.5 h-3.5 text-slate-600" />
            <span>Table View</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. Drag and Drop Kanban Board */}
      {/* ======================================================== */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-6 pt-1 items-start min-h-[calc(100vh-16rem)]">
          {STAGES.map(({ stage, color, border, headerBg }) => {
            const stageLeads = columns[stage] || [];
            const stageTotalAmount = stageLeads.reduce((acc, curr) => acc + curr.requiredAmount, 0);

            return (
              <div
                key={stage}
                className="w-80 shrink-0 bg-slate-100/70 border border-slate-200 rounded-xl flex flex-col max-h-[calc(100vh-14rem)] shadow-2xs"
              >
                {/* Column Header */}
                <div className={`p-3.5 rounded-t-xl border-b border-slate-200 ${headerBg}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                      <h3 className="text-xs font-bold uppercase tracking-wider">{stage}</h3>
                    </div>
                    <span className="text-xs font-extrabold bg-white/80 px-2 py-0.5 rounded-full border border-slate-200/60 shadow-2xs">
                      {stageLeads.length}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <span>Volume:</span>
                    <span className="font-bold text-slate-900">{formatINRCompact(stageTotalAmount)}</span>
                  </div>
                </div>

                {/* Droppable Card Container */}
                <Droppable droppableId={stage}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`p-3 flex-1 overflow-y-auto space-y-2.5 transition-colors ${
                        snapshot.isDraggingOver ? 'bg-blue-50/50' : ''
                      }`}
                    >
                      {stageLeads.map((lead, index) => {
                        const now = new Date().getTime();
                        const diffDays = Math.floor((now - new Date(lead.updatedAt).getTime()) / (1000 * 3600 * 24));
                        const isAging = diffDays >= 10 && !['Disbursed', 'Rejected', 'Lost'].includes(lead.stage);

                        return (
                          <Draggable key={lead.id} draggableId={lead.id} index={index}>
                            {(dragProvided, dragSnapshot) => (
                              <div
                                ref={dragProvided.innerRef}
                                {...dragProvided.draggableProps}
                                {...dragProvided.dragHandleProps}
                                onClick={() => navigate(`/leads/${lead.id}`)}
                                className={`bg-white rounded-lg p-3.5 border transition-all cursor-grab active:cursor-grabbing select-none ${
                                  dragSnapshot.isDragging
                                    ? 'shadow-xl ring-2 ring-blue-500 border-transparent rotate-1'
                                    : 'border-slate-200 hover:border-blue-300 hover:shadow-xs'
                                }`}
                              >
                                {/* Card Header */}
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-mono text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                                    {lead.leadId}
                                  </span>
                                  <StatusBadge status={lead.priority} size="sm" showDot={false} />
                                </div>

                                {/* Customer Name & Product */}
                                <h4 className="mt-2 text-xs font-bold text-slate-900 truncate">
                                  {lead.customerName}
                                </h4>
                                <div className="text-[11px] text-slate-500 flex items-center justify-between mt-1">
                                  <span>{lead.loanType}</span>
                                  <span className="font-bold text-slate-800">
                                    {formatINRCompact(lead.requiredAmount)}
                                  </span>
                                </div>

                                {lead.lenderName && (
                                  <div className="mt-2 text-[10px] text-slate-600 flex items-center gap-1 bg-slate-50 p-1.5 rounded border border-slate-100">
                                    <Building2 className="w-3 h-3 text-slate-400" />
                                    <span className="truncate">{lead.lenderName}</span>
                                  </div>
                                )}

                                {/* Card Footer: Assignee & Aging Indicator */}
                                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                                  <div className="flex items-center gap-1.5">
                                    <div className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[9px]">
                                      {lead.assignedToName?.slice(0, 1)}
                                    </div>
                                    <span className="text-slate-600 truncate max-w-[80px]">
                                      {lead.assignedToName?.split(' ')[0]}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1 font-medium">
                                    {isAging && (
                                      <span className="text-amber-600 font-bold flex items-center gap-0.5">
                                        <AlertTriangle className="w-3 h-3" />
                                        {diffDays}d
                                      </span>
                                    )}
                                    {!isAging && <span>{diffDays}d ago</span>}
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* ======================================================== */}
      {/* 3. Mandatory Reason Confirmation Modal for Rejected/Lost */}
      {/* ======================================================== */}
      <ConfirmDialog
        isOpen={Boolean(pendingDrop)}
        onClose={() => setPendingDrop(null)}
        onConfirm={handleConfirmReason}
        title={`Mark Application as ${pendingDrop?.targetStage}`}
        message={`You are transitioning ${pendingDrop?.leadTitle} to "${pendingDrop?.targetStage}". To maintain strict audit compliance, please record a mandatory explanation.`}
        confirmText={`Confirm ${pendingDrop?.targetStage}`}
        variant="danger"
        requireReason={true}
        reasonLabel={`Specific Reason for ${pendingDrop?.targetStage} (Mandatory)`}
        reasonPlaceholder={
          pendingDrop?.targetStage === 'Rejected'
            ? 'e.g. CIBIL score below 650 cutoff, high FOIR ratio, or unverified employment...'
            : 'e.g. Competitor matched lower interest rate, customer deferred property acquisition...'
        }
      />
    </div>
  );
};
