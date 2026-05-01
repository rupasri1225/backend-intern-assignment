'use strict';

const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all tasks for logged-in user
// @route   GET /api/v1/tasks
// @access  Private
exports.getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: tasks.length, data: tasks });
});

// @desc    Create a task
// @route   POST /api/v1/tasks
// @access  Private
exports.createTask = asyncHandler(async (req, res) => {
  const { title, description, status } = req.body;
  const task = await Task.create({ title, description, status, userId: req.user.id });
  res.status(201).json({ success: true, data: task });
});

// @desc    Update a task
// @route   PUT /api/v1/tasks/:id
// @access  Private
exports.updateTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });

  if (!task) {
    return next(new ErrorResponse('Task not found', 404));
  }

  const { title, description, status } = req.body;
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;

  await task.save();

  res.status(200).json({ success: true, data: task });
});

// @desc    Delete a task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
exports.deleteTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

  if (!task) {
    return next(new ErrorResponse('Task not found', 404));
  }

  res.status(200).json({ success: true, message: 'Task deleted' });
});

// @desc    Get all tasks (admin)
// @route   GET /api/v1/tasks/admin
// @access  Private/Admin
exports.getAllTasksAdmin = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find().populate('userId', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit),
    count: tasks.length,
    data: tasks,
  });
});
