const { ValidationError } = require('./errorHandler');

// Validate date format (YYYY-MM-DD)
function isValidDate(dateString) {
  if (!dateString) return true; // Optional field
  
  // Check format YYYY-MM-DD
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return false;
  }
  
  // Check if it's a valid date
  const date = new Date(dateString);
  const timestamp = date.getTime();
  
  if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) {
    return false;
  }
  
  // Verify the date components match the input
  const [year, month, day] = dateString.split('-').map(Number);
  return date.getFullYear() === year && 
         date.getMonth() === month - 1 && 
         date.getDate() === day;
}

// Validate task creation
const validateCreateTask = (req, res, next) => {
  try {
    const { title, status, due_date } = req.body;
    
    // Validate title (required)
    if (!title) {
      throw new ValidationError('Title is required');
    }
    
    if (typeof title !== 'string') {
      throw new ValidationError('Title must be a string');
    }
    
    if (title.trim() === '') {
      throw new ValidationError('Title cannot be empty');
    }
    
    // Validate status (optional, but must be valid if provided)
    if (status !== undefined) {
      const validStatuses = ['todo', 'in-progress', 'done'];
      if (!validStatuses.includes(status)) {
        throw new ValidationError(`Status must be one of: ${validStatuses.join(', ')}`);
      }
    }
    
    // Validate due_date (optional, but must be valid if provided)
    if (due_date !== undefined && due_date !== null && due_date !== '') {
      if (!isValidDate(due_date)) {
        throw new ValidationError('Due date must be a valid date in format YYYY-MM-DD');
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Validate task update
const validateUpdateTask = (req, res, next) => {
  try {
    const { title, status, due_date } = req.body;
    
    // Check if at least one field is provided
    if (title === undefined && status === undefined && due_date === undefined && req.body.description === undefined) {
      throw new ValidationError('At least one field must be provided for update');
    }
    
    // Validate title if provided
    if (title !== undefined) {
      if (typeof title !== 'string') {
        throw new ValidationError('Title must be a string');
      }
      
      if (title.trim() === '') {
        throw new ValidationError('Title cannot be empty');
      }
    }
    
    // Validate status if provided
    if (status !== undefined) {
      const validStatuses = ['todo', 'in-progress', 'done'];
      if (!validStatuses.includes(status)) {
        throw new ValidationError(`Status must be one of: ${validStatuses.join(', ')}`);
      }
    }
    
    // Validate due_date if provided
    if (due_date !== undefined && due_date !== null && due_date !== '') {
      if (!isValidDate(due_date)) {
        throw new ValidationError('Due date must be a valid date in format YYYY-MM-DD');
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Validate task ID parameter
const validateTaskId = (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if id is a valid number
    const taskId = parseInt(id);
    if (isNaN(taskId) || taskId <= 0) {
      throw new ValidationError('Invalid task ID');
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateCreateTask,
  validateUpdateTask,
  validateTaskId
};
