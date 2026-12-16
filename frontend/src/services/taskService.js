import api from './api';

/**
 * Strips empty, null, or undefined query parameters so backend express-validator
 * does not reject empty filter strings.
 */
const buildCleanParams = (params = {}) => {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
};

export const getTasks = async (params = {}, config = {}) => {
  const { data } = await api.get('/tasks', {
    ...config,
    params: buildCleanParams(params),
  });
  return data.data;
};

export const getTaskStats = async (config = {}) => {
  const { data } = await api.get('/tasks/stats', config);
  return data.data.stats;
};

export const getTaskById = async (id, config = {}) => {
  const { data } = await api.get(`/tasks/${id}`, config);
  return data.data.task;
};

export const createTask = async (payload) => {
  const { data } = await api.post('/tasks', payload);
  return data.data.task;
};

export const updateTask = async (id, payload) => {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data.data.task;
};

export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};
