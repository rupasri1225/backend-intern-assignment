'use strict';

const { Router } = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getTasks, createTask, updateTask, deleteTask, getAllTasksAdmin } = require('../controllers/taskController');
const { createTaskValidation, updateTaskValidation, validate } = require('../validations/taskValidation');

const router = Router();

// Admin route BEFORE /:id to avoid Express treating "admin" as an ID
router.get('/admin', protect, authorize('admin'), getAllTasksAdmin);

router.get('/',     protect, getTasks);
router.post('/',    protect, createTaskValidation, validate, createTask);
router.put('/:id',  protect, updateTaskValidation, validate, updateTask);
router.delete('/:id', protect, deleteTask);

module.exports = router;
