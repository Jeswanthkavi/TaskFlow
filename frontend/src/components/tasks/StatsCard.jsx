import { Badge, Card, Skeleton } from '../ui';

const StatsCard = ({ label, value, icon: Icon, variant = 'neutral', subtitle, loading = false }) => {
  return (
    <Card padding="sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        {Icon && (
          <Badge variant={variant}>
            <Icon className="h-3.5 w-3.5" />
          </Badge>
        )}
      </div>

      {loading ? (
        <Skeleton className="mt-3 h-8 w-16" />
      ) : (
        <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
          {value ?? 0}
        </p>
      )}

      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </Card>
  );
};

export default StatsCard;
