import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Filter,
  Search,
  User,
  FileText,
  Clock,
  Building2,
  Wallet,
  Shield,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../store';
import { EmptyState } from '../components/ui/EmptyState';

export const ActivityLog: React.FC = () => {
  const { activityLogs, users } = useStore();
  const navigate = useNavigate();

  const [selectedEntity, setSelectedEntity] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filtered Activities
  const filteredActivities = useMemo(() => {
    return activityLogs.filter((log) => {
      if (selectedEntity !== 'all' && log.entityType !== selectedEntity) return false;
      if (selectedUser !== 'all' && log.userId !== selectedUser) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesAction = log.action.toLowerCase().includes(query);
        const matchesDetails = log.details.toLowerCase().includes(query);
        const matchesUser = log.userName.toLowerCase().includes(query);
        const matchesLead = log.leadDisplayId?.toLowerCase().includes(query);
        if (!matchesAction && !matchesDetails && !matchesUser && !matchesLead) return false;
      }
      return true;
    });
  }, [activityLogs, selectedEntity, selectedUser, searchQuery]);

  // Group by Date String
  const groupedByDate = useMemo(() => {
    const groups: Record<string, typeof activityLogs> = {};
    filteredActivities.forEach((log) => {
      const dateKey = new Date(log.timestamp).toLocaleDateString('en-IN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(log);
    });
    return groups;
  }, [filteredActivities]);

  const getEntityIcon = (entityType: string) => {
    switch (entityType) {
      case 'Lead':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'Customer':
        return <User className="w-4 h-4 text-purple-600" />;
      case 'FollowUp':
        return <Clock className="w-4 h-4 text-amber-600" />;
      case 'User':
        return <Shield className="w-4 h-4 text-indigo-600" />;
      case 'Commission':
        return <Wallet className="w-4 h-4 text-emerald-600" />;
      case 'Lender':
        return <Building2 className="w-4 h-4 text-cyan-600" />;
      default:
        return <Activity className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">System Audit & Activity Stream</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable log recording every file status transition, staff assignment, and customer record modification.
          </p>
        </div>

        <div className="text-xs text-slate-500 font-semibold bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-auto">
          Total Recorded Events: {activityLogs.length}
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by action, details, user, or lead ID..."
            className="w-full pl-9 pr-3.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={selectedEntity}
          onChange={(e) => setSelectedEntity(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 font-medium"
        >
          <option value="all">All Entity Domains</option>
          <option value="Lead">Lead Applications</option>
          <option value="Customer">Customer Profiles</option>
          <option value="FollowUp">Follow-up Tasks</option>
          <option value="Document">Documents</option>
          <option value="User">User Administration</option>
          <option value="System">System Audit</option>
        </select>

        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 font-medium"
        >
          <option value="all">All Team Members</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.role})
            </option>
          ))}
        </select>

        {(selectedEntity !== 'all' || selectedUser !== 'all' || searchQuery) && (
          <button
            onClick={() => {
              setSelectedEntity('all');
              setSelectedUser('all');
              setSearchQuery('');
            }}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Chronological Timeline Groups */}
      {Object.keys(groupedByDate).length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 py-16">
          <EmptyState title="No Events Found" description="Try broadening your search query or reset active filters." />
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([dateLabel, events]) => (
            <div key={dateLabel} className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center gap-2 mb-4 pb-2.5 border-b border-slate-100">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">{dateLabel}</h3>
                <span className="text-[11px] text-slate-400 font-semibold">({events.length} actions)</span>
              </div>

              <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {events.map((event) => (
                  <div key={event.id} className="relative flex items-start justify-between gap-4 text-xs group">
                    {/* Dot on line */}
                    <div className="absolute -left-6 top-1.5 w-2 h-2 rounded-full bg-white border-2 border-blue-600 ring-2 ring-white" />

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{event.userName}</span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-700 border border-slate-200">
                          {event.action}
                        </span>
                        {event.leadDisplayId && (
                          <button
                            onClick={() => {
                              if (event.leadId) navigate(`/leads/${event.leadId}`);
                            }}
                            className="font-mono text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1"
                          >
                            {event.leadDisplayId} <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <p className="text-slate-600 mt-1 leading-relaxed">{event.details}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-medium text-slate-400 block">
                        {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-400 block mt-0.5">
                        {event.entityType}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
