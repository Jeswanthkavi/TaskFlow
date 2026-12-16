import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  AlertCircle,
  CalendarClock,
  CalendarOff,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { getTasks } from '../services/taskService';
import { extractApiError } from '../services/api';
import useTaskActions from '../hooks/useTaskActions';
import { Button, Card, EmptyState, Skeleton } from '../components/ui';
import {
  DeleteConfirmModal,
  TaskCard,
  TaskFormModal,
} from '../components/tasks';

const Upcoming = () => {
  const [tasksWithDeadline, setTasksWithDeadline] = useState([]);
  const [tasksWithoutDeadline, setTasksWithoutDeadline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUpcoming = useCallback(async (signal) => {
    setError('');
    setLoading(true);
    try {
      const data = await getTasks(
        { sortBy: 'deadline', order: 'asc', limit: 100 },
        { signal }
      );
      const activeTasks = data.tasks.filter((t) => t.status !== 'completed');
      setTasksWithDeadline(activeTasks.filter((t) => Boolean(t.deadline)));
      setTasksWithoutDeadline(activeTasks.filter((t) => !t.deadline));
    } catch (err) {
      if (axios.isCancel(err)) return;
      setError(extractApiError(err, 'Unable to load upcoming tasks.'));
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadUpcoming(controller.signal);
    return () => controller.abort();
  }, [loadUpcoming]);

  const actions = useTaskActions(() => loadUpcoming());

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Upcoming</h2>
          <p className="mt-1 text-sm text-slate-500">
            Active tasks ordered by earliest deadline.
          </p>
        </div>

        <Button variant="primary" icon={Plus} onClick={actions.openCreate}>
          New Task
        </Button>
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
            onClick={() => loadUpcoming()}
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
      ) : (
        <>
          <Card
            title={`Scheduled Deadlines (${tasksWithDeadline.length})`}
            description="Incomplete tasks with a target deadline, sorted chronologically."
          >
            {tasksWithDeadline.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="No upcoming deadlines"
                description="Tasks with deadlines that are not yet completed will appear here."
                action={
                  <Button variant="primary" icon={Plus} onClick={actions.openCreate}>
                    Schedule a Task
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {tasksWithDeadline.map((task) => (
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

          {tasksWithoutDeadline.length > 0 && (
            <Card
              title={`No Deadline Set (${tasksWithoutDeadline.length})`}
              description="Active tasks without a deadline. Edit any task to assign one."
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {tasksWithoutDeadline.map((task) => (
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
            </Card>
          )}

          {tasksWithDeadline.length > 0 && tasksWithoutDeadline.length === 0 && (
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <CalendarOff className="h-3.5 w-3.5" />
              All active tasks currently have deadlines assigned.
            </p>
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

export default Upcoming;
