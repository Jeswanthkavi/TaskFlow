import { useCallback, useState } from 'react';
import axios from 'axios';
import { createTask, deleteTask, updateTask } from '../services/taskService';
import { extractApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

/**
 * Shared hook encapsulating task create/edit/delete/status-change workflows,
 * modal state, and 401 session-expiration handling.
 */
const useTaskActions = (onSuccessRefresh) => {
  const { refreshUser } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleAuthExpiry = useCallback(
    async (err) => {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        await refreshUser();
      }
    },
    [refreshUser]
  );

  const openCreate = () => {
    setEditingTask(null);
    setActionError('');
    setFormOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setActionError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = async (payload) => {
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
      } else {
        await createTask(payload);
      }
      await onSuccessRefresh();
    } catch (err) {
      await handleAuthExpiry(err);
      throw err;
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);
      await onSuccessRefresh();
    } catch (err) {
      await handleAuthExpiry(err);
      throw err;
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    if (task.status === newStatus || updatingTaskId === task._id) return;
    setUpdatingTaskId(task._id);
    setActionError('');
    try {
      await updateTask(task._id, { status: newStatus });
      await onSuccessRefresh();
    } catch (err) {
      await handleAuthExpiry(err);
      setActionError(extractApiError(err, 'Failed to update task status.'));
    } finally {
      setUpdatingTaskId(null);
    }
  };

  return {
    formOpen,
    editingTask,
    deletingTask,
    updatingTaskId,
    actionError,
    openCreate,
    openEdit,
    closeForm,
    requestDelete: setDeletingTask,
    closeDelete: () => setDeletingTask(null),
    handleSaveTask,
    handleDeleteTask,
    handleStatusChange,
    handleAuthExpiry,
  };
};

export default useTaskActions;
