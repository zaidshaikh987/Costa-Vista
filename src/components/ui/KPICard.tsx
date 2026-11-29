import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: {
    value: number;
    label: string;
    direction: 'up' | 'down' | 'neutral';
  };
  color?: 'blue' | 'green' | 'amber' | 'purple' | 'indigo' | 'cyan' | 'red';
  className?: string;
  onClick?: () => void;
}

const colorStyles = {
  blue: {
    bg: 'bg-blue-50 text-blue-700',
    border: 'border-blue-100',
    iconBg: 'bg-blue-100 text-blue-700',
  },
  green: {
    bg: 'bg-emerald-50 text-emerald-700',
    border: 'border-emerald-100',
    iconBg: 'bg-emerald-100 text-emerald-700',
  },
  amber: {
    bg: 'bg-amber-50 text-amber-700',
    border: 'border-amber-100',
    iconBg: 'bg-amber-100 text-amber-700',
  },
  purple: {
    bg: 'bg-purple-50 text-purple-700',
    border: 'border-purple-100',
    iconBg: 'bg-purple-100 text-purple-700',
  },
  indigo: {
    bg: 'bg-indigo-50 text-indigo-700',
    border: 'border-indigo-100',
    iconBg: 'bg-indigo-100 text-indigo-700',
  },
  cyan: {
    bg: 'bg-cyan-50 text-cyan-700',
    border: 'border-cyan-100',
    iconBg: 'bg-cyan-100 text-cyan-700',
  },
  red: {
    bg: 'bg-rose-50 text-rose-700',
    border: 'border-rose-100',
    iconBg: 'bg-rose-100 text-rose-700',
  },
};

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'blue',
  className = '',
  onClick,
}) => {
  const styles = colorStyles[color] || colorStyles.blue;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:border-slate-300 hover:shadow-md' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${styles.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-900">{value}</span>
        {subtitle && <span className="text-xs text-slate-500">{subtitle}</span>}
      </div>

      {trend && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium">
          {trend.direction === 'up' && (
            <span className="flex items-center text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-sm">
              <TrendingUp className="w-3.5 h-3.5 mr-0.5" />
              +{trend.value}%
            </span>
          )}
          {trend.direction === 'down' && (
            <span className="flex items-center text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-sm">
              <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
              -{trend.value}%
            </span>
          )}
          {trend.direction === 'neutral' && (
            <span className="flex items-center text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-sm">
              <Minus className="w-3.5 h-3.5 mr-0.5" />
              {trend.value}%
            </span>
          )}
          <span className="text-slate-500 text-[11px]">{trend.label}</span>
        </div>
      )}
    </div>
  );
};
