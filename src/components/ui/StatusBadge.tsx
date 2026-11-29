import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
  className?: string;
  showDot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'sm',
  className = '',
  showDot = true,
}) => {
  const getBadgeStyle = (val: string) => {
    switch (val) {
      // Pipeline Stages
      case 'Lead Capture':
        return { bg: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-500' };
      case 'Qualified':
        return { bg: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-600' };
      case 'Documents Pending':
        return { bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' };
      case 'Documents Verified':
        return { bg: 'bg-teal-50 text-teal-700 border-teal-200', dot: 'bg-teal-600' };
      case 'Logged In':
        return { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-600' };
      case 'Sanctioned':
        return { bg: 'bg-purple-50 text-purple-700 border-purple-200', dot: 'bg-purple-600' };
      case 'Disbursed':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-600' };
      case 'Rejected':
        return { bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-600' };
      case 'Lost':
        return { bg: 'bg-stone-100 text-stone-700 border-stone-300', dot: 'bg-stone-500' };

      // Priority
      case 'Urgent':
        return { bg: 'bg-red-50 text-red-700 border-red-200 font-semibold', dot: 'bg-red-600 animate-pulse' };
      case 'High':
        return { bg: 'bg-orange-50 text-orange-700 border-orange-200', dot: 'bg-orange-500' };
      case 'Medium':
        return { bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' };
      case 'Low':
        return { bg: 'bg-slate-50 text-slate-600 border-slate-200', dot: 'bg-slate-400' };

      // Follow-up & Task Statuses
      case 'Scheduled':
        return { bg: 'bg-sky-50 text-sky-700 border-sky-200', dot: 'bg-sky-500' };
      case 'Completed':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-600' };
      case 'Missed':
        return { bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' };
      case 'Cancelled':
        return { bg: 'bg-gray-100 text-gray-600 border-gray-200', dot: 'bg-gray-400' };

      // Document Statuses
      case 'Verified':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-600' };
      case 'Received':
        return { bg: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' };
      case 'Re-upload Required':
        return { bg: 'bg-amber-50 text-amber-800 border-amber-300', dot: 'bg-amber-600' };
      case 'Pending':
        return { bg: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' };

      // Roles
      case 'Super Admin':
        return { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-600' };
      case 'Manager':
        return { bg: 'bg-purple-50 text-purple-700 border-purple-200', dot: 'bg-purple-600' };
      case 'Telecaller':
        return { bg: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-600' };
      case 'Operations':
        return { bg: 'bg-teal-50 text-teal-700 border-teal-200', dot: 'bg-teal-600' };
      case 'Accounts':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-600' };
      case 'Field Staff':
        return { bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-600' };
      case 'Channel Partner':
        return { bg: 'bg-cyan-50 text-cyan-700 border-cyan-200', dot: 'bg-cyan-600' };

      default:
        return { bg: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-400' };
    }
  };

  const style = getBadgeStyle(status);
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${style.bg} ${sizeClasses} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />}
      <span className="truncate">{status}</span>
    </span>
  );
};
