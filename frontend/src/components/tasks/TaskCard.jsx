import { Calendar, Clock, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import Button from '../ui/Button';

const formatDate = (dateValue) => {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const TaskCard = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  updatingStatus = false,
}) => {
  const formattedDeadline = formatDate(task.deadline);
  const formattedCreated = formatDate(task.createdAt);
  const isOverdue =
    Boolean(task.deadline) &&
    task.status !== 'completed' &&
    new Date(task.deadline) < new Date();

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-slate-300">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900 leading-snug break-words">
            {task.title}
          </h3>
          <div className="flex shrink-0 items-center gap-1.5">
            <PriorityBadge priority={task.priority} />
          </div>
        </div>

        {task.description ? (
          <p className="text-sm text-slate-600 line-clamp-2 break-words">
            {task.description}
          </p>
        ) : (
          <p className="text-xs italic text-slate-400">No description provided</p>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs text-slate-500">
          <StatusBadge status={task.status} />

          {formattedDeadline ? (
            <span
              className={`inline-flex items-center gap-1 ${
                isOverdue ? 'font-medium text-red-600' : 'text-slate-500'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              {isOverdue ? `Overdue (${formattedDeadline})` : `Due ${formattedDeadline}`}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              No deadline
            </span>
          )}

          {formattedCreated && (
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              Created {formattedCreated}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        {onStatusChange && (
          <select
            aria-label={`Change status for ${task.title}`}
            value={task.status}
            disabled={updatingStatus}
            onChange={(e) => onStatusChange(task, e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:opacity-50"
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        )}

        <div className="ml-auto flex items-center gap-1.5">
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              icon={Pencil}
              onClick={() => onEdit(task)}
              aria-label={`Edit ${task.title}`}
            >
              Edit
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              icon={Trash2}
              onClick={() => onDelete(task)}
              aria-label={`Delete ${task.title}`}
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              Delete
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};

export default TaskCard;
