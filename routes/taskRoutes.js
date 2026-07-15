const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { 
  validateCreateTask, 
  validateUpdateTask, 
  validateTaskId 
} = require('../middleware/validateTask');

// GET /api/tasks - Get all tasks
router.get('/tasks', taskController.getAllTasks);

// GET /api/tasks/:id - Get single task
router.get('/tasks/:id', validateTaskId, taskController.getTaskById);

// POST /api/tasks - Create new task
router.post('/tasks', validateCreateTask, taskController.createTask);

// PUT /api/tasks/:id - Update task
router.put('/tasks/:id', validateTaskId, validateUpdateTask, taskController.updateTask);

// DELETE /api/tasks/:id - Delete task
router.delete('/tasks/:id', validateTaskId, taskController.deleteTask);

module.exports = router;
