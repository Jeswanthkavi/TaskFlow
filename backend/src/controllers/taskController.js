const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');

/**
 * Escapes special regular expression characters in user search input.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Fetches a task by ID and verifies ownership against the authenticated user.
 */
const findOwnedTask = async (taskId, userId) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (task.userId.toString() !== userId.toString()) {
    throw new ApiError(403, 'Not authorized to access this task');
  }

  return task;
};

/**
 * GET /api/tasks
 * Lists authenticated user's tasks with search, status/priority filtering, sorting, and pagination.
 */
const getTasks = async (req, res, next) => {
  try {
    const {
      search,
      status,
      priority,
      sortBy = 'createdAt',
      order,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = { userId: req.user._id };

    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const sortDirection =
      order === 'asc' ? 1 : order === 'desc' ? -1 : sortBy === 'deadline' ? 1 : -1;
    const sortOptions = { [sortBy]: sortDirection, _id: -1 };

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sortOptions).skip(skip).limit(limitNum),
      Task.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        tasks,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/tasks
 * Creates a new task owned by the authenticated user.
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, deadline } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      deadline: deadline || null,
      userId: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/tasks/:id
 * Retrieves a single task after verifying ownership.
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id);

    return res.status(200).json({
      success: true,
      data: { task },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/tasks/:id
 * Updates allowed fields on an owned task.
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id);

    const allowedFields = ['title', 'description', 'status', 'priority', 'deadline'];
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        task[field] = field === 'deadline' && !req.body[field] ? null : req.body[field];
      }
    }

    const updatedTask = await task.save();

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: { task: updatedTask },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/tasks/:id
 * Deletes an owned task.
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id);
    await task.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/tasks/stats
 * Aggregates dashboard task statistics for the authenticated user.
 */
const getTaskStats = async (req, res, next) => {
  try {
    const now = new Date();

    const [result] = await Task.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] },
          },
          inProgress: {
            $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] },
          },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$deadline', null] },
                    { $lt: ['$deadline', now] },
                    { $ne: ['$status', 'completed'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const stats = result
      ? {
          total: result.total,
          completed: result.completed,
          pending: result.pending,
          inProgress: result.inProgress,
          overdue: result.overdue,
          completionRate:
            result.total > 0
              ? Math.round((result.completed / result.total) * 100)
              : 0,
        }
      : {
          total: 0,
          completed: 0,
          pending: 0,
          inProgress: 0,
          overdue: 0,
          completionRate: 0,
        };

    return res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
};
