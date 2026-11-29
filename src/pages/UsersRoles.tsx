import React, { useState } from 'react';
import {
  Shield,
  Users,
  Check,
  X,
  Plus,
  Key,
  Lock,
  Mail,
  Phone,
  Building,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../store';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { UserRole } from '../types';

export const UsersRoles: React.FC = () => {
  const { users, currentUser, switchRole } = useStore();
  const [activeTab, setActiveTab] = useState<'users' | 'matrix'>('users');

  const roles: UserRole[] = [
    'Super Admin',
    'Manager',
    'Telecaller',
    'Operations',
    'Accounts',
    'Field Staff',
    'Channel Partner',
  ];

  // RBAC Permission Modules & Access Matrix
  const permissionsList = [
    { module: 'Dashboard & Executive KPIs', key: 'dashboard' },
    { module: 'View All Leads', key: 'view_all_leads' },
    { module: 'Create & Edit Leads', key: 'edit_leads' },
    { module: 'Delete / Archive Leads', key: 'delete_leads' },
    { module: 'Kanban Stage Transitions', key: 'pipeline_drag' },
    { module: 'Lender Login Management', key: 'lender_login' },
    { module: 'Sanction & Disbursal Updates', key: 'sanctions' },
    { module: 'Customer Master Profiles', key: 'customers' },
    { module: 'Follow-ups Management', key: 'followups' },
    { module: 'Activity Audit Log', key: 'activity' },
    { module: 'Commission Approvals', key: 'commissions' },
    { module: 'User Administration', key: 'users_admin' },
  ];

  // Permission Map: 1 = allowed, 0 = forbidden
  const permissionMap: Record<UserRole, Record<string, boolean>> = {
    'Super Admin': {
      dashboard: true,
      view_all_leads: true,
      edit_leads: true,
      delete_leads: true,
      pipeline_drag: true,
      lender_login: true,
      sanctions: true,
      customers: true,
      followups: true,
      activity: true,
      commissions: true,
      users_admin: true,
    },
    Manager: {
      dashboard: true,
      view_all_leads: true,
      edit_leads: true,
      delete_leads: false,
      pipeline_drag: true,
      lender_login: true,
      sanctions: true,
      customers: true,
      followups: true,
      activity: true,
      commissions: true,
      users_admin: false,
    },
    Telecaller: {
      dashboard: true,
      view_all_leads: true,
      edit_leads: true,
      delete_leads: false,
      pipeline_drag: true,
      lender_login: false,
      sanctions: false,
      customers: true,
      followups: true,
      activity: true,
      commissions: false,
      users_admin: false,
    },
    Operations: {
      dashboard: true,
      view_all_leads: true,
      edit_leads: true,
      delete_leads: false,
      pipeline_drag: true,
      lender_login: true,
      sanctions: true,
      customers: true,
      followups: true,
      activity: true,
      commissions: false,
      users_admin: false,
    },
    Accounts: {
      dashboard: true,
      view_all_leads: true,
      edit_leads: false,
      delete_leads: false,
      pipeline_drag: false,
      lender_login: false,
      sanctions: true,
      customers: true,
      followups: false,
      activity: true,
      commissions: true,
      users_admin: false,
    },
    'Field Staff': {
      dashboard: false,
      view_all_leads: false,
      edit_leads: false,
      delete_leads: false,
      pipeline_drag: false,
      lender_login: false,
      sanctions: false,
      customers: true,
      followups: true,
      activity: false,
      commissions: false,
      users_admin: false,
    },
    'Channel Partner': {
      dashboard: false,
      view_all_leads: false,
      edit_leads: true,
      delete_leads: false,
      pipeline_drag: false,
      lender_login: false,
      sanctions: false,
      customers: false,
      followups: false,
      activity: false,
      commissions: false,
      users_admin: false,
    },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Users, Teams & Role Permissions</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Role-Based Access Control (RBAC) governing data access, pipeline transitions, and financial payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'users' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Team Directory
          </button>
          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'matrix' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            RBAC Permission Matrix
          </button>
        </div>
      </div>

      {/* Active Role Demonstration Switcher */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          <div className="text-xs">
            <span className="font-bold text-blue-950">Active Session Identity: </span>
            <span className="font-extrabold text-blue-700">{currentUser?.name}</span>{' '}
            <span className="text-slate-500">({currentUser?.role})</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500 font-semibold mr-1">Switch:</span>
          {roles.map((r) => (
            <button
              key={r}
              onClick={() => switchRole(r)}
              className={`px-2.5 py-1 text-[11px] rounded-md font-semibold transition-colors ${
                currentUser?.role === r
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: USERS DIRECTORY */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Registered Internal & External Personnel</h3>
            <span className="text-xs text-slate-500">{users.length} active users</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="px-4 py-3">User & Contact</th>
                  <th className="px-4 py-3">Role & Permissions</th>
                  <th className="px-4 py-3">Department / Team</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3">Onboarded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                          {u.name.slice(0, 1)}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900 block">{u.name}</span>
                          <span className="text-[11px] text-slate-400 block">{u.email} • {u.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.role} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{u.team || 'General Staff'}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <Check className="w-3 h-3" /> Active
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: RBAC PERMISSIONS MATRIX */}
      {activeTab === 'matrix' && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">Role-Based Permission Matrix (RBAC)</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Strict access controls enforced server-side. Restricts data view and stage modifications.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-700 font-bold uppercase tracking-wider">
                  <th className="px-4 py-3 min-w-[200px]">Permission Scope</th>
                  {roles.map((r) => (
                    <th key={r} className="px-3 py-3 text-center min-w-[100px]">
                      {r}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {permissionsList.map((perm) => (
                  <tr key={perm.key} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-semibold text-slate-800">{perm.module}</td>
                    {roles.map((r) => {
                      const isAllowed = permissionMap[r]?.[perm.key];
                      return (
                        <td key={r} className="px-3 py-3 text-center">
                          {isAllowed ? (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700">
                              <Check className="w-3.5 h-3.5 stroke-3" />
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-slate-300">
                              <X className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
