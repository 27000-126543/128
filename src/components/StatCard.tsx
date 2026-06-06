import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';

type StatCardProps = {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  trend?: {
    value: number;
    isPositive?: boolean;
    isUp?: boolean;
    label: string;
  };
  suffix?: string;
  subValue?: string;
  onClick?: () => void;
  className?: string;
};

const colorClasses = {
  primary: 'text-primary-600',
  success: 'text-success-600',
  warning: 'text-warning-600',
  danger: 'text-danger-600',
  info: 'text-sky-600',
};

const bgColorClasses = {
  primary: 'bg-primary-50',
  success: 'bg-success-50',
  warning: 'bg-warning-50',
  danger: 'bg-danger-50',
  info: 'bg-sky-50',
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = 'primary',
  trend,
  suffix,
  subValue,
  onClick,
  className,
}: StatCardProps) {
  const isPositive = trend?.isUp ?? trend?.isPositive ?? false;

  return (
    <div
      className={cn(
        'stat-card cursor-pointer group',
        onClick && 'hover:shadow-card-hover hover:-translate-y-0.5',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-slate-800">{value}</span>
            {suffix && <span className="text-sm text-slate-500">{suffix}</span>}
          </div>
          {subValue && (
            <p className="text-xs text-slate-500 mt-1">{subValue}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <span
                className={cn(
                  'text-xs font-medium',
                  isPositive ? 'text-success-600' : 'text-danger-600'
                )}
              >
                {isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-xs text-slate-500">{trend.label}</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'p-3 rounded-xl transition-transform group-hover:scale-110',
            bgColorClasses[color]
          )}
        >
          <Icon className={cn('w-6 h-6', colorClasses[color])} />
        </div>
      </div>
    </div>
  );
}
