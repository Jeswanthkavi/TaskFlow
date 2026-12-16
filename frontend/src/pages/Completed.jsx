import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { getTasks } from '../services/taskService';
import { extractApiError } from '../services/api';
import useTaskActions from '../hooks/useTaskActions';
import { Button, EmptyState, Skeleton } from '../components/ui';
import {
  DeleteConfirmModal,
  TaskCard,
  TaskFormModal,
} from '../components/tasks';

const PAGE_LIMIT = 8;

const Completed = () => {
  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCompleted = useCallback(
    async (signal) => {
      setError('');
      setLoading(true);
      try {
        const data = await getTasks(
          {
            status: 'completed',
            sortBy: 'updatedAt',
            order: 'desc',
            page,
            limit: PAGE_LIMIT,
          },
          { signal }
        );
        setTasks(data.tasks);
        setPagination(data.pagination);
      } catch (err) {
        if (axios.isCancel(err)) return;
        setError(extractApiError(err, 'Unable to load completed tasks.'));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [page]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadCompleted(controller.signal);
    return () => controller.abort();
  }, [loadCompleted]);

  const actions = useTaskActions(() => loadCompleted());

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Completed</h2>
          <p className="mt-1 text-sm text-slate-500">
            {pagination.total} completed {pagination.total === 1 ? 'task' : 'tasks'}
          </p>
        </div>

        <Link to="/tasks">
          <Button variant="outline" icon={ArrowRight}>
            All Tasks
          </Button>
        </Link>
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
            onClick={() => loadCompleted()}
          >
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No completed tasks yet"
          description="When you mark tasks as Completed, they will be archived here for your review."
          action={
            <Link to="/tasks">
              <Button variant="outline" icon={ArrowRight}>
                Go to My Tasks
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {tasks.map((task) => (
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

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <p className="text-sm text-slate-600">
                Page <span className="font-medium">{pagination.page}</span> of{' '}
                <span className="font-medium">{pagination.totalPages}</span>
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={ChevronLeft}
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  icon={ChevronRight}
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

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

export default Completed;
