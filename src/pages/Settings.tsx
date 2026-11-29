import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  Settings as SettingsIcon,
  RotateCcw,
  Database,
  ShieldCheck,
  Server,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../store';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export const Settings: React.FC = () => {
  const { currentUser, resetData, leads, customers, followUps, activityLogs } = useStore();
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handleReset = () => {
    resetData();
    toast.success('Demonstration database reset to pristine state!');
    setIsResetConfirmOpen(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">System & Demonstration Settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage system configurations, view database architecture metadata, and manage demonstration storage.
        </p>
      </div>

      {/* Demonstration Database Reset */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-600" />
              Reset Demonstration Environment
            </h3>
            <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
              Restores all 30 leads, 20 customers, 25 follow-ups, and 50 activity events back to seed defaults. Useful after testing drag-and-drop pipeline movements or stage rejection modals.
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
              <span>Current Leads: <strong className="text-slate-800">{leads.length}</strong></span>
              <span>•</span>
              <span>Customers: <strong className="text-slate-800">{customers.length}</strong></span>
              <span>•</span>
              <span>Follow-ups: <strong className="text-slate-800">{followUps.length}</strong></span>
              <span>•</span>
              <span>Activity Events: <strong className="text-slate-800">{activityLogs.length}</strong></span>
            </div>
          </div>

          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg shrink-0 transition-colors"
          >
            Reset Seed Data
          </button>
        </div>
      </div>

      {/* Tech Stack & Architecture Metadata */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Technical Stack & Deployment Specifications
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100">
            <span className="text-slate-400 font-bold uppercase text-[10px] block">Frontend Client</span>
            <span className="font-bold text-slate-800 block mt-0.5">React 19 + TypeScript + Vite + Tailwind CSS v4</span>
            <span className="text-slate-500 text-[11px]">Router v7, TanStack Table v9, Recharts v3</span>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100">
            <span className="text-slate-400 font-bold uppercase text-[10px] block">Database & ORM</span>
            <span className="font-bold text-slate-800 block mt-0.5">PostgreSQL + Prisma ORM</span>
            <span className="text-slate-500 text-[11px]">Decimal-safe financial currency calculation schema</span>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100">
            <span className="text-slate-400 font-bold uppercase text-[10px] block">Backend API Engine</span>
            <span className="font-bold text-slate-800 block mt-0.5">Node.js + Express + TypeScript</span>
            <span className="text-slate-500 text-[11px]">REST endpoints with role-based JWT middleware</span>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100">
            <span className="text-slate-400 font-bold uppercase text-[10px] block">Storage Architecture</span>
            <span className="font-bold text-slate-800 block mt-0.5">Cloudflare R2 / S3 Private Storage</span>
            <span className="text-slate-500 text-[11px]">Time-limited signed URLs for borrower vault</span>
          </div>
        </div>
      </div>

      {/* User Session Profile Details */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-2xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Current User Credentials
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Name</span>
            <span className="font-semibold text-slate-900">{currentUser?.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Email</span>
            <span className="font-semibold text-slate-900">{currentUser?.email}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Assigned Role</span>
            <span className="font-bold text-blue-700">{currentUser?.role}</span>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleReset}
        title="Reset All Demonstration Records?"
        message="This will overwrite any newly created leads, customer changes, or follow-ups with the original 30 seed leads and 50 audit activities."
        confirmText="Confirm Reset"
        variant="danger"
      />
    </div>
  );
};
