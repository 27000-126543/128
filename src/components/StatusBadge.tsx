import { cn } from '../lib/utils';

type StatusBadgeProps = {
  status: string;
  type?: 'rnd' | 'production' | 'quality' | 'deviation' | 'change' | 'release' | 'risk' | 'clinical' | 'general';
  size?: 'sm' | 'md';
};

const statusConfig: Record<string, Record<string, { label: string; className: string }>> = {
  rnd: {
    draft: { label: '草稿', className: 'badge-slate' },
    submitted: { label: '已提交', className: 'badge-primary' },
    checking: { label: '审核中', className: 'badge-warning' },
    approved: { label: '已批准', className: 'badge-success' },
    rejected: { label: '已拒绝', className: 'badge-danger' },
  },
  production: {
    created: { label: '已创建', className: 'badge-slate' },
    in_progress: { label: '生产中', className: 'badge-primary' },
    completed: { label: '已完成', className: 'badge-success' },
    quality_check: { label: '质检中', className: 'badge-warning' },
    released: { label: '已放行', className: 'badge-success' },
    rejected: { label: '已拒绝', className: 'badge-danger' },
  },
  quality: {
    pending: { label: '待检测', className: 'badge-slate' },
    testing: { label: '检测中', className: 'badge-primary' },
    passed: { label: '合格', className: 'badge-success' },
    failed: { label: '不合格', className: 'badge-danger' },
  },
  deviation: {
    open: { label: '待处理', className: 'badge-danger' },
    investigating: { label: '调查中', className: 'badge-warning' },
    action_taken: { label: '已采取措施', className: 'badge-primary' },
    closed: { label: '已关闭', className: 'badge-success' },
  },
  change: {
    draft: { label: '草稿', className: 'badge-slate' },
    submitted: { label: '已提交', className: 'badge-primary' },
    approving: { label: '审批中', className: 'badge-warning' },
    approved: { label: '已批准', className: 'badge-success' },
    rejected: { label: '已拒绝', className: 'badge-danger' },
    implemented: { label: '已实施', className: 'badge-success' },
  },
  release: {
    pending: { label: '待审核', className: 'badge-warning' },
    approved: { label: '已放行', className: 'badge-success' },
    rejected: { label: '已拒绝', className: 'badge-danger' },
  },
  risk: {
    low: { label: '低风险', className: 'badge-success' },
    medium: { label: '中风险', className: 'badge-warning' },
    high: { label: '高风险', className: 'badge-danger' },
  },
  clinical: {
    planning: { label: '规划中', className: 'badge-slate' },
    recruiting: { label: '招募中', className: 'badge-primary' },
    active: { label: '进行中', className: 'badge-success' },
    suspended: { label: '已暂停', className: 'badge-danger' },
    completed: { label: '已完成', className: 'badge-success' },
  },
  general: {
    pending: { label: '待处理', className: 'badge-warning' },
    approved: { label: '已通过', className: 'badge-success' },
    rejected: { label: '已拒绝', className: 'badge-danger' },
    in_progress: { label: '进行中', className: 'badge-primary' },
    completed: { label: '已完成', className: 'badge-success' },
  },
};

export default function StatusBadge({ status, type = 'general', size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[type]?.[status] || { label: status, className: 'badge-slate' };
  
  return (
    <span 
      className={cn(
        config.className,
        size === 'sm' && 'px-2 py-0 text-xs'
      )}
    >
      {config.label}
    </span>
  );
}
