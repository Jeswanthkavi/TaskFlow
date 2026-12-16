import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ListTodo,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { getTasks } from '../services/taskService';
import { extractApiError } from '../services/api';
import useTaskActions from '../hooks/useTaskActions';
import { Button, EmptyState, Skeleton } from '../components/ui';
import {
  DeleteConfirmModal,
  SearchFilterBar,
  TaskCard,
  TaskFormModal,
} from '../components/tasks';

const PAGE_LIMIT = 8;

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    sortBy: 'createdAt',
    order: 'desc',
    page: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(
    async (signal) => {
      setError('');
      setLoading(true);
      try {
        const data = await getTasks(
          {
            search: filters.search,
            status: filters.status,
            priority: filters.priority,
            sortBy: filters.sortBy,
            order: filters.order,
            page: filters.page,
            limit: PAGE_LIMIT,
          },
          { signal }
        );
        setTasks(data.tasks);
        setPagination(data.pagination);
      } catch (err) {
        if (axios.isCancel(err)) return;
        setError(extractApiError(err, 'Unable to load tasks.'));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [filters]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadTasks(controller.signal);
    return () => controller.abort();
  }, [loadTasks]);

  const actions = useTaskActions(() => loadTasks());

  const handleSortChange = (value) => {
    const [sortBy, order] = value.split(':');
    setFilters((prev) => ({ ...prev, sortBy, order, page: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      sortBy: 'createdAt',
      order: 'desc',
      page: 1,
    });
  };

  const hasActiveFilters = Boolean(filters.search || filters.status || filters.priority);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">My Tasks</h2>
          <p className="mt-1 text-sm text-slate-500">
            {pagination.total} {pagination.total === 1 ? 'task' : 'tasks'} found
          </p>
        </div>

        <Button variant="primary" icon={Plus} onClick={actions.openCreate}>
          New Task
        </Button>
      </div>

      <SearchFilterBar
        search={filters.search}
        status={filters.status}
        priority={filters.priority}
        sortValue={`${filters.sortBy}:${filters.order}`}
        onSearchChange={(search) =>
          setFilters((prev) => ({ ...prev, search, page: 1 }))
        }
        onStatusChange={(status) =>
          setFilters((prev) => ({ ...prev, status, page: 1 }))
        }
        onPriorityChange={(priority) =>
          setFilters((prev) => ({ ...prev, priority, page: 1 }))
        }
        onSortChange={handleSortChange}
        onClearFilters={handleClearFilters}
      />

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
            onClick={() => loadTasks()}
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
          icon={ListTodo}
          title={hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search or filter criteria.'
              : 'Create your first task to get started.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            ) : (
              <Button variant="primary" icon={Plus} onClick={actions.openCreate}>
                Create Task
              </Button>
            )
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
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
                  }
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  icon={ChevronRight}
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                  }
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

export default MyTasks;
