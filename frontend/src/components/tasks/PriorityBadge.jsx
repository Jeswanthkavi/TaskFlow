import Badge from '../ui/Badge';

const PRIORITY_MAP = {
  low: { label: 'Low', variant: 'neutral' },
  medium: { label: 'Medium', variant: 'warning' },
  high: { label: 'High', variant: 'danger' },
};

const PriorityBadge = ({ priority }) => {
  const config = PRIORITY_MAP[priority] || { label: priority || 'Medium', variant: 'neutral' };
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export default PriorityBadge;
