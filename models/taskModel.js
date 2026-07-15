const { getDatabase, saveDatabase } = require('./db');
const { ValidationError, NotFoundError } = require('../middleware/errorHandler');

// Helper function to convert SQL result to array of objects
function sqlResultToArray(result) {
  if (!result || result.length === 0) return [];
  
  const columns = result[0].columns;
  const values = result[0].values;
  
  return values.map(row => {
    const obj = {};
    columns.forEach((col, index) => {
      obj[col] = row[index];
    });
    return obj;
  });
}

// Get all tasks with optional search and sorting
function getAllTasks(options = {}) {
  try {
    const db = getDatabase();
    const { search, sort, order } = options;
    
    let query = 'SELECT * FROM tasks';
    const params = [];
    
    // Add search filter
    if (search) {
      query += ' WHERE title LIKE ? OR description LIKE ?';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }
    
    // Add sorting
    if (sort === 'due_date') {
      const sortOrder = order === 'desc' ? 'DESC' : 'ASC';
      // Handle NULL values - put them at the end
      query += ` ORDER BY CASE WHEN due_date IS NULL THEN 1 ELSE 0 END, due_date ${sortOrder}, created_at DESC`;
    } else {
      query += ' ORDER BY created_at DESC';
    }
    
    const result = params.length > 0 
      ? db.exec(query, params)
      : db.exec(query);
      
    return sqlResultToArray(result);
  } catch (error) {
    throw new Error(`Error getting all tasks: ${error.message}`);
  }
}

// Get task by ID
function getTaskById(id) {
  try {
    const db = getDatabase();
    const result = db.exec('SELECT * FROM tasks WHERE id = ?', [id]);
    const tasks = sqlResultToArray(result);
    return tasks.length > 0 ? tasks[0] : null;
  } catch (error) {
    throw new Error(`Error getting task: ${error.message}`);
  }
}

// Create new task
function createTask(taskData) {
  try {
    const db = getDatabase();
    const { title, description, status, due_date } = taskData;
    
    // Validate required fields
    if (!title || title.trim() === '') {
      throw new Error('Title is required');
    }
    
    // Validate status if provided
    const validStatuses = ['todo', 'in-progress', 'done'];
    if (status && !validStatuses.includes(status)) {
      throw new Error(`Status must be one of: ${validStatuses.join(', ')}`);
    }
    
    const stmt = db.prepare(`
      INSERT INTO tasks (title, description, status, due_date)
      VALUES (?, ?, ?, ?)
    `);
    
    stmt.run([
      title.trim(),
      description || null,
      status || 'todo',
      due_date || null
    ]);
    
    stmt.free();
    saveDatabase();
    
    // Get the last inserted ID
    const result = db.exec('SELECT last_insert_rowid() as id');
    const insertedId = result[0].values[0][0];
    
    return getTaskById(insertedId);
  } catch (error) {
    throw new Error(`Error creating task: ${error.message}`);
  }
}

// Update task
function updateTask(id, taskData) {
  try {
    const db = getDatabase();
    
    // Check if task exists
    const existingTask = getTaskById(id);
    if (!existingTask) {
      return null;
    }
    
    const { title, description, status, due_date } = taskData;
    
    // Validate status if provided
    const validStatuses = ['todo', 'in-progress', 'done'];
    if (status && !validStatuses.includes(status)) {
      throw new Error(`Status must be one of: ${validStatuses.join(', ')}`);
    }
    
    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];
    
    if (title !== undefined) {
      if (title.trim() === '') {
        throw new Error('Title cannot be empty');
      }
      updates.push('title = ?');
      values.push(title.trim());
    }
    
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }
    
    if (due_date !== undefined) {
      updates.push('due_date = ?');
      values.push(due_date);
    }
    
    // Always update updated_at
    updates.push("updated_at = datetime('now')");
    
    if (updates.length === 1) {
      // Only updated_at, no actual changes
      return getTaskById(id);
    }
    
    values.push(id);
    
    const query = `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`;
    const stmt = db.prepare(query);
    stmt.run(values);
    stmt.free();
    
    saveDatabase();
    
    return getTaskById(id);
  } catch (error) {
    throw new Error(`Error updating task: ${error.message}`);
  }
}

// Delete task
function deleteTask(id) {
  try {
    const db = getDatabase();
    
    // Check if task exists
    const existingTask = getTaskById(id);
    if (!existingTask) {
      return null;
    }
    
    const stmt = db.prepare('DELETE FROM tasks WHERE id = ?');
    stmt.run([id]);
    stmt.free();
    
    saveDatabase();
    
    return existingTask;
  } catch (error) {
    throw new Error(`Error deleting task: ${error.message}`);
  }
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
