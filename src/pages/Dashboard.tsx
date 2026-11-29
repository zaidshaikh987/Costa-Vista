import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserPlus,
  GitBranch,
  Award,
  CheckCircle2,
  TrendingUp,
  Banknote,
  AlertCircle,
  Clock,
  Calendar,
  ArrowRight,
  Filter,
  PlusCircle,
  FileText,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useStore } from '../store';
import { KPICard } from '../components/ui/KPICard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { getDashboardStats, formatINR, formatINRCompact } from '../data';
import type { LeadStage } from '../types';

export const Dashboard: React.FC = () => {
  const { leads, followUps, activityLogs, currentUser } = useStore();
  const navigate = useNavigate();

  // Filters
  const [dateRange, setDateRange] = useState<'all' | '30d' | '7d' | 'today'>('all');
  const [selectedLoanType, setSelectedLoanType] = useState<string>('all');

  // Filtered Leads based on date range
  const filteredLeads = useMemo(() => {
    const now = new Date().getTime();
    return leads.filter((l) => {
      if (selectedLoanType !== 'all' && l.loanType !== selectedLoanType) return false;
      if (dateRange === 'all') return true;

      const leadDate = new Date(l.createdAt).getTime();
      const diffDays = (now - leadDate) / (1000 * 3600 * 24);

      if (dateRange === '30d') return diffDays <= 30;
      if (dateRange === '7d') return diffDays <= 7;
      if (dateRange === 'today') return l.createdAt.startsWith(new Date().toISOString().split('T')[0]);
      return true;
    });
  }, [leads, dateRange, selectedLoanType]);

  // Derived Dynamic Stats
  const stats = useMemo(() => {
    return getDashboardStats(filteredLeads, followUps);
  }, [filteredLeads, followUps]);

  // 1. Chart Data: Acquisition Over Time (last 14 days)
  const acquisitionData = useMemo(() => {
    const result: Record<string, number> = {};
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const str = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      result[str] = 0;
    }

    filteredLeads.forEach((l) => {
      const d = new Date(l.createdAt);
      const str = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      if (result[str] !== undefined) {
        result[str] += 1;
      }
    });

    return Object.entries(result).map(([date, count]) => ({ date, count }));
  }, [filteredLeads]);

  // 2. Chart Data: Lead Distribution by Stage
  const stageDistributionData = useMemo(() => {
    const stages: LeadStage[] = [
      'Lead Capture',
      'Qualified',
      'Documents Pending',
      'Documents Verified',
      'Logged In',
      'Sanctioned',
      'Disbursed',
      'Rejected',
      'Lost',
    ];

    return stages.map((stage) => ({
      stage,
      count: filteredLeads.filter((l) => l.stage === stage).length,
    }));
  }, [filteredLeads]);

  // 3. Chart Data: Loan Type Breakdown
  const loanTypeData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredLeads.forEach((l) => {
      counts[l.loanType] = (counts[l.loanType] || 0) + 1;
    });

    const colors = ['#2563EB', '#7C3AED', '#059669', '#D97706', '#DC2626', '#0891B2', '#4F46E5'];
    return Object.entries(counts).map(([name, value], i) => ({
      name,
      value,
      color: colors[i % colors.length],
    }));
  }, [filteredLeads]);

  // 4. Chart Data: Team Performance by Employee
  const teamPerformanceData = useMemo(() => {
    const employees: Record<string, { assigned: number; disbursed: number }> = {};
    filteredLeads.forEach((l) => {
      const emp = l.assignedToName || 'Unassigned';
      if (!employees[emp]) employees[emp] = { assigned: 0, disbursed: 0 };
      employees[emp].assigned += 1;
      if (l.stage === 'Disbursed') employees[emp].disbursed += 1;
    });

    return Object.entries(employees).map(([name, counts]) => ({
      name: name.split(' ')[0],
      assigned: counts.assigned,
      disbursed: counts.disbursed,
    }));
  }, [filteredLeads]);

  // Stuck / Aging Leads
  const stuckLeads = useMemo(() => {
    const now = new Date().getTime();
    return leads.filter((l) => {
      if (!['Documents Pending', 'Documents Verified', 'Logged In'].includes(l.stage)) return false;
      const diffDays = (now - new Date(l.updatedAt).getTime()) / (1000 * 3600 * 24);
      return diffDays >= 10;
    });
  }, [leads]);

  // High Priority Leads
  const highPriorityLeads = useMemo(() => {
    return leads
      .filter((l) => (l.priority === 'Urgent' || l.priority === 'High') && !['Disbursed', 'Rejected', 'Lost'].includes(l.stage))
      .slice(0, 5);
  }, [leads]);

  // Today's & Overdue Follow-ups
  const urgentFollowUps = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return followUps
      .filter((f) => f.status === 'Scheduled')
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
      .slice(0, 5);
  }, [followUps]);

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* 1. Header Banner & Quick Actions */}
      {/* ======================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Executive Sourcing Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time pipeline metrics for financial distribution, lender logins, and partner conversions.
          </p>
        </div>

        {/* Global Date & Type Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {(['all', '30d', '7d', 'today'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                  dateRange === r ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {r === 'all' ? 'All Time' : r === '30d' ? 'Last 30D' : r === '7d' ? 'Last 7D' : 'Today'}
              </button>
            ))}
          </div>

          <select
            value={selectedLoanType}
            onChange={(e) => setSelectedLoanType(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Loan Products</option>
            <option value="Home Loan">Home Loan</option>
            <option value="Personal Loan">Personal Loan</option>
            <option value="Business Loan">Business Loan</option>
            <option value="Loan Against Property">Loan Against Property</option>
            <option value="Vehicle Loan">Vehicle Loan</option>
            <option value="Working Capital">Working Capital</option>
          </select>

          <button
            onClick={() => navigate('/leads')}
            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-2xs flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Manage Leads</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. Calculated KPI Cards Grid (7 Metric Cards) */}
      {/* ======================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Leads"
          value={stats.totalLeads}
          subtitle="Total in system"
          icon={Users}
          color="blue"
          trend={{ value: 12.5, label: 'vs last month', direction: 'up' }}
          onClick={() => navigate('/leads')}
        />
        <KPICard
          title="New Today"
          value={stats.newLeadsToday}
          subtitle="Captured today"
          icon={UserPlus}
          color="green"
          trend={{ value: 4, label: 'sourced today', direction: 'up' }}
          onClick={() => navigate('/leads')}
        />
        <KPICard
          title="In Pipeline"
          value={stats.applicationsInProgress}
          subtitle="Active processing"
          icon={GitBranch}
          color="amber"
          onClick={() => navigate('/pipeline')}
        />
        <KPICard
          title="Qualified Files"
          value={stats.qualifiedLeads}
          subtitle="Ready for docs"
          icon={Award}
          color="purple"
          onClick={() => navigate('/pipeline')}
        />
        <KPICard
          title="Converted (Disbursed)"
          value={stats.convertedLeads}
          subtitle="Closed transactions"
          icon={CheckCircle2}
          color="green"
          onClick={() => navigate('/leads')}
        />
        <KPICard
          title="Conversion Rate"
          value={`${stats.conversionRate}%`}
          subtitle="Lead to Disbursal"
          icon={TrendingUp}
          color="cyan"
          trend={{ value: 2.1, label: 'above target', direction: 'up' }}
        />
        <KPICard
          title="Disbursed Volume"
          value={formatINRCompact(stats.totalDisbursedVolume)}
          subtitle={formatINR(stats.totalDisbursedVolume)}
          icon={Banknote}
          color="indigo"
          onClick={() => navigate('/leads')}
        />
        <KPICard
          title="Follow-ups Attention"
          value={stats.overdueFollowUps}
          subtitle={`${stats.pendingFollowUps} due today`}
          icon={AlertCircle}
          color="red"
          onClick={() => navigate('/follow-ups')}
        />
      </div>

      {/* ======================================================== */}
      {/* 3. Alerts Section: Stuck Applications Warning */}
      {/* ======================================================== */}
      {stuckLeads.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 text-amber-700 rounded-lg shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-900">
                Aging / Stuck Loan Applications ({stuckLeads.length} Files Require Escalation)
              </h4>
              <p className="text-[11px] text-amber-700 mt-0.5">
                The following files have remained in current operation stage for over 10 days without stage progression.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/pipeline')}
              className="text-xs font-bold text-amber-900 hover:text-amber-950 underline flex items-center gap-1"
            >
              Review in Pipeline <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. Primary Charts Row: 2 Main Visualizations */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Acquisition Over Time */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Lead Sourcing Trend</h3>
              <p className="text-[11px] text-slate-500">Daily lead intake volume (Last 14 days)</p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
              Live Intake
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={acquisitionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748B' }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    color: '#FFF',
                    borderRadius: '8px',
                    fontSize: '12px',
                    border: 'none',
                  }}
                  itemStyle={{ color: '#93C5FD' }}
                />
                <Area type="monotone" dataKey="count" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#leadGrad)" name="Leads" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Stage Distribution */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Pipeline Stage Distribution</h3>
              <p className="text-[11px] text-slate-500">Case volume across all 9 workflow phases</p>
            </div>
            <button
              onClick={() => navigate('/pipeline')}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
            >
              Kanban View <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageDistributionData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#64748B' }} tickLine={false} axisLine={false} />
                <YAxis dataKey="stage" type="category" tick={{ fontSize: 10, fill: '#334155' }} tickLine={false} axisLine={false} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    color: '#FFF',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={14} name="Files" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 5. Secondary Charts Row: Loan Types & Team Performance */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Loan Product Breakdown Pie Chart */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">Loan Product Mix</h3>
            <p className="text-[11px] text-slate-500">Distribution by loan type</p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={loanTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={2}>
                  {loanTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    color: '#FFF',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-100">
            {loanTypeData.slice(0, 4).map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 text-[11px]">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 truncate">{item.name}:</span>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Team Sourcing & Disbursal Performance */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Team Conversion Yield</h3>
              <p className="text-[11px] text-slate-500">Assigned files vs disbursed conversions by employee</p>
            </div>
            <button onClick={() => navigate('/users')} className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
              View Team
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamPerformanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    color: '#FFF',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="assigned" fill="#94A3B8" radius={[4, 4, 0, 0]} name="Assigned Leads" barSize={20} />
                <Bar dataKey="disbursed" fill="#10B981" radius={[4, 4, 0, 0]} name="Disbursed Loans" barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 6. High-Priority Leads & Follow-ups Queue (2-Column Grid) */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* High Priority Pipeline Leads */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-900">High-Priority & Urgent Files</h3>
            </div>
            <button onClick={() => navigate('/leads')} className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
              View All ({leads.length})
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {highPriorityLeads.map((lead) => (
              <div
                key={lead.id}
                onClick={() => navigate(`/leads/${lead.id}`)}
                className="p-3.5 hover:bg-slate-50/80 cursor-pointer transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{lead.customerName}</span>
                    <span className="text-[10px] font-mono text-slate-400">{lead.leadId}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                    <span>{lead.loanType}</span>
                    <span>•</span>
                    <span className="font-semibold text-slate-700">{formatINR(lead.requiredAmount)}</span>
                    <span>•</span>
                    <span>{lead.city}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={lead.stage} size="sm" />
                  <StatusBadge status={lead.priority} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Immediate Follow-ups Queue */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <h3 className="text-sm font-bold text-slate-900">Upcoming & Overdue Follow-ups</h3>
            </div>
            <button onClick={() => navigate('/follow-ups')} className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
              Manage Tasks
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {urgentFollowUps.map((fu) => {
              const isOverdue = new Date(fu.scheduledAt) < new Date();
              return (
                <div
                  key={fu.id}
                  onClick={() => navigate('/follow-ups')}
                  className={`p-3.5 hover:bg-slate-50/80 cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                    isOverdue ? 'bg-rose-50/30' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{fu.customerName}</span>
                      <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 rounded text-slate-600 font-medium">
                        {fu.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{fu.notes || 'No notes added'}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-[11px] font-bold block ${
                        isOverdue ? 'text-rose-600' : 'text-slate-700'
                      }`}
                    >
                      {new Date(fu.scheduledAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="text-[10px] text-slate-400 block">{fu.assignedToName}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 7. Recent Operational Audit Activity */}
      {/* ======================================================== */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Live CRM Activity Log</h3>
            <p className="text-[11px] text-slate-500">Chronological audit stream of file creations, stage updates, and reassignments</p>
          </div>
          <button onClick={() => navigate('/activity')} className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
            View Complete Log ({activityLogs.length})
          </button>
        </div>

        <div className="space-y-3">
          {activityLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="flex items-start gap-3 text-xs">
              <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0" />
              <div className="flex-1">
                <span className="font-semibold text-slate-800 mr-2">{log.userName}</span>
                <span className="px-1.5 py-0.2 rounded-md bg-slate-100 text-[10px] font-bold text-slate-600 mr-2 border border-slate-200">
                  {log.action}
                </span>
                <span className="text-slate-600">{log.details}</span>
              </div>
              <span className="text-[10px] text-slate-400 shrink-0">
                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
