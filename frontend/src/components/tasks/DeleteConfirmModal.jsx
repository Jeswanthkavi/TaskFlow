import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button, Modal } from '../ui';
import { extractApiError } from '../../services/api';

const DeleteConfirmModal = ({ task, onClose, onConfirm }) => {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    if (!task || deleting) return;
    setDeleting(true);
    setError('');
    try {
      await onConfirm(task._id);
      onClose();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(task)}
      onClose={deleting ? () => {} : onClose}
      title="Delete Task"
      description="This action cannot be undone."
      maxWidth="max-w-md"
    >
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <p className="text-sm text-slate-600">
        Are you sure you want to delete{' '}
        <span className="font-semibold text-slate-900">
          &ldquo;{task?.title}&rdquo;
        </span>
        ?
      </p>

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <Button variant="outline" onClick={onClose} disabled={deleting}>
          Cancel
        </Button>
        <Button variant="danger" onClick={handleConfirm} loading={deleting}>
          Delete Task
        </Button>
      </div>
    </Modal>
  );
};

export default DeleteConfirmModal;
