const taskModel = require('../models/taskModel');
const { NotFoundError } = require('../middleware/errorHandler');

// GET /api/tasks - Get all tasks with optional search and sorting
const getAllTasks = (req, res, next) => {
  try {
    const { search, sort, order } = req.query;
    
    const options = {
      search: search || undefined,
      sort: sort || undefined,
      order: order || 'asc'
    };
    
    const tasks = taskModel.getAllTasks(options);
    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
      filters: {
        search: search || null,
        sort: sort || null,
        order: order || null
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id - Get single task
const getTaskById = (req, res, next) => {
  try {
    const { id } = req.params;
    const task = taskModel.getTaskById(parseInt(id));
    
    if (!task) {
      throw new NotFoundError(`Task with id ${id} not found`);
    }
    
    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks - Create new task
const createTask = (req, res, next) => {
  try {
    const taskData = req.body;
    const newTask = taskModel.createTask(taskData);
    
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: newTask
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id - Update task
const updateTask = (req, res, next) => {
  try {
    const { id } = req.params;
    const taskData = req.body;
    
    const updatedTask = taskModel.updateTask(parseInt(id), taskData);
    
    if (!updatedTask) {
      throw new NotFoundError(`Task with id ${id} not found`);
    }
    
    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id - Delete task
const deleteTask = (req, res, next) => {
  try {
    const { id } = req.params;
    const deletedTask = taskModel.deleteTask(parseInt(id));
    
    if (!deletedTask) {
      throw new NotFoundError(`Task with id ${id} not found`);
    }
    
    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: deletedTask
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
