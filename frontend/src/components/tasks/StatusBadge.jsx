import Badge from '../ui/Badge';

const STATUS_MAP = {
  todo: { label: 'To Do', variant: 'neutral' },
  'in-progress': { label: 'In Progress', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_MAP[status] || { label: status || 'Unknown', variant: 'neutral' };
  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  );
};

export default StatusBadge;
