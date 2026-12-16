import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTasks, getTaskStats } from '../services/taskService';
import { extractApiError } from '../services/api';
import useTaskActions from '../hooks/useTaskActions';
import { Button, Card, EmptyState, Skeleton } from '../components/ui';
import {
  DeleteConfirmModal,
  StatsCard,
  TaskCard,
  TaskFormModal,
} from '../components/tasks';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (signal) => {
    setError('');
    try {
      const [statsData, tasksData] = await Promise.all([
        getTaskStats({ signal }),
        getTasks({ limit: 5, sortBy: 'createdAt', order: 'desc' }, { signal }),
      ]);
      setStats(statsData);
      setRecentTasks(tasksData.tasks);
    } catch (err) {
      if (axios.isCancel(err)) return;
      setError(extractApiError(err, 'Unable to load dashboard data.'));
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  const actions = useTaskActions(() => loadDashboard());

  const completionRate = stats?.completionRate ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Welcome back{user?.name ? `, ${user.name}` : ''}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track your progress, upcoming deadlines, and recent tasks.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/tasks">
            <Button variant="outline" icon={ArrowRight}>
              View All Tasks
            </Button>
          </Link>
          <Button variant="primary" icon={Plus} onClick={actions.openCreate}>
            New Task
          </Button>
        </div>
      </div>

      {(error || actions.actionError) && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error || actions.actionError}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            icon={RefreshCw}
            onClick={() => {
              setLoading(true);
              loadDashboard();
            }}
          >
            Retry
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Tasks"
          value={stats?.total}
          icon={ListTodo}
          variant="neutral"
          loading={loading}
        />
        <StatsCard
          label="Completed Tasks"
          value={stats?.completed}
          icon={CheckCircle2}
          variant="success"
          loading={loading}
        />
        <StatsCard
          label="Pending Tasks"
          value={stats?.pending}
          icon={Clock}
          variant="info"
          subtitle={
            stats ? `${stats.inProgress} currently in progress` : undefined
          }
          loading={loading}
        />
        <StatsCard
          label="Overdue Tasks"
          value={stats?.overdue}
          icon={AlertCircle}
          variant="danger"
          loading={loading}
        />
      </div>

      <Card
        title="Task Completion Overview"
        description="Overall completion rate across all your tasks"
      >
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-3 w-full rounded-full" />
            <Skeleton className="h-4 w-48" />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">
                {stats?.completed ?? 0} of {stats?.total ?? 0} tasks completed
              </span>
              <span className="font-semibold text-indigo-600">
                {completionRate}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-[width] duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 pt-1 text-xs text-slate-500">
              <span>To Do: {stats?.pending ?? 0}</span>
              <span>In Progress: {stats?.inProgress ?? 0}</span>
              <span>Completed: {stats?.completed ?? 0}</span>
              <span>Overdue: {stats?.overdue ?? 0}</span>
            </div>
          </div>
        )}
      </Card>

      <Card
        title="Recent Tasks"
        description="Your 5 most recently created tasks"
        action={
          <Link to="/tasks">
            <Button variant="ghost" size="sm" icon={ArrowRight}>
              Manage all
            </Button>
          </Link>
        }
      >
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : recentTasks.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks yet"
            description="Create your first task to start tracking deadlines and productivity."
            action={
              <Button variant="primary" icon={Plus} onClick={actions.openCreate}>
                Create First Task
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {recentTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={actions.openEdit}
                onDelete={actions.requestDelete}
                onStatusChange={actions.handleStatusChange}
                updatingStatus={actions.updatingTaskId === task._id}
              />
            ))}
          </div>
        )}
      </Card>

      <TaskFormModal
        isOpen={actions.formOpen}
        onClose={actions.closeForm}
        onSubmit={actions.handleSaveTask}
        initialTask={actions.editingTask}
      />

      <DeleteConfirmModal
        task={actions.deletingTask}
        onClose={actions.closeDelete}
        onConfirm={actions.handleDeleteTask}
      />
    </div>
  );
};

export default Dashboard;
