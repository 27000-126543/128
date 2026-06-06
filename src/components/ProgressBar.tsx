import { cn } from '../lib/utils';

type ProgressBarProps = {
  value: number;
  max?: number;
  label?: string;
  showLabel?: boolean;
  showPercentage?: boolean;
  color?: 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

const colorClasses = {
  primary: 'from-primary-500 to-primary-600',
  success: 'from-success-500 to-success-600',
  warning: 'from-warning-500 to-warning-600',
  danger: 'from-danger-500 to-danger-600',
};

const sizeClasses = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

export default function ProgressBar({
  value,
  max = 100,
  label,
  showLabel = true,
  showPercentage = true,
  color = 'primary',
  size = 'md',
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  
  const getColor = () => {
    if (color !== 'primary') return color;
    if (percentage >= 80) return 'success';
    if (percentage >= 50) return 'primary';
    if (percentage >= 25) return 'warning';
    return 'danger';
  };

  const actualColor = getColor();

  return (
    <div className={cn('w-full', className)}>
      {(showLabel || showPercentage) && (
        <div className="flex justify-between items-center mb-1">
          {showLabel && label && (
            <span className="text-sm font-medium text-slate-600">{label}</span>
          )}
          {showPercentage && (
            <span className="text-sm font-medium text-slate-600">{percentage.toFixed(0)}%</span>
          )}
        </div>
      )}
      <div className={cn('progress-bar', sizeClasses[size])}>
        <div
          className={cn(
            'progress-bar-fill bg-gradient-to-r',
            colorClasses[actualColor as keyof typeof colorClasses]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
