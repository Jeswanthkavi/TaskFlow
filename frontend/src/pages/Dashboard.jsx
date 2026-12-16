import { Link } from 'react-router-dom';
import { ListTodo, CheckCircle2, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge, Button, Card, EmptyState } from '../components/ui';

const PLACEHOLDER_STATS = [
  { label: 'Total Tasks', value: '—', icon: ListTodo, badge: 'neutral' },
  { label: 'In Progress', value: '—', icon: Clock, badge: 'info' },
  { label: 'Completed', value: '—', icon: CheckCircle2, badge: 'success' },
  { label: 'Overdue', value: '—', icon: AlertCircle, badge: 'danger' },
];

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Welcome back{user?.name ? `, ${user.name}` : ''}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Here is your TaskFlow workspace overview.
          </p>
        </div>

        <Link to="/tasks">
          <Button variant="primary" icon={ArrowRight}>
            Go to My Tasks
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PLACEHOLDER_STATS.map(({ label, value, icon: Icon, badge }) => (
          <Card key={label} padding="sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{label}</span>
              <Badge variant={badge}>
                <Icon className="h-3.5 w-3.5" />
              </Badge>
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
          </Card>
        ))}
      </div>

      <Card
        title="Recent Activity"
        description="Live task statistics and task feeds will be wired in Phase 6."
      >
        <EmptyState
          icon={ListTodo}
          title="No tasks loaded yet"
          description="Phase 5 establishes the responsive layout and reusable UI component system. Task CRUD and live statistics will be connected in Phase 6."
        />
      </Card>
    </div>
  );
};

export default Dashboard;
