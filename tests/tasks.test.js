const request = require('supertest');
const app = require('../app');
require('./setup');

describe('Task Manager API Tests', () => {
  let createdTaskId;

  describe('GET /api/tasks', () => {
    test('should return all tasks', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('count');
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /api/tasks?search=keyword', () => {
    test('should search tasks by title', async () => {
      const response = await request(app)
        .get('/api/tasks?search=Test')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.filters).toHaveProperty('search', 'Test');
      expect(Array.isArray(response.body.data)).toBe(true);
      
      // All returned tasks should contain "Test" in title or description
      response.body.data.forEach(task => {
        const hasMatch = task.title.toLowerCase().includes('test') || 
                        (task.description && task.description.toLowerCase().includes('test'));
        expect(hasMatch).toBe(true);
      });
    });

    test('should search tasks by description', async () => {
      const response = await request(app)
        .get('/api/tasks?search=SQLite')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      response.body.data.forEach(task => {
        const hasMatch = task.title.toLowerCase().includes('sqlite') || 
                        (task.description && task.description.toLowerCase().includes('sqlite'));
        expect(hasMatch).toBe(true);
      });
    });

    test('should return empty array when search has no matches', async () => {
      const response = await request(app)
        .get('/api/tasks?search=xyznonexistent')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('count', 0);
      expect(response.body.data).toEqual([]);
    });
  });

  describe('GET /api/tasks?sort=due_date&order=asc|desc', () => {
    test('should sort tasks by due_date ascending', async () => {
      const response = await request(app)
        .get('/api/tasks?sort=due_date&order=asc')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.filters).toHaveProperty('sort', 'due_date');
      expect(response.body.filters).toHaveProperty('order', 'asc');
      
      // Verify sorting: tasks with due_date should come before null due_dates
      const tasksWithDueDate = response.body.data.filter(t => t.due_date);
      const tasksWithoutDueDate = response.body.data.filter(t => !t.due_date);
      
      if (tasksWithDueDate.length > 1) {
        for (let i = 1; i < tasksWithDueDate.length; i++) {
          expect(tasksWithDueDate[i].due_date >= tasksWithDueDate[i-1].due_date).toBe(true);
        }
      }
      // Null due_dates should be at the end
      if (tasksWithDueDate.length > 0 && tasksWithoutDueDate.length > 0) {
        const lastWithDueDate = response.body.data.indexOf(tasksWithDueDate[tasksWithDueDate.length - 1]);
        const firstWithoutDueDate = response.body.data.indexOf(tasksWithoutDueDate[0]);
        expect(lastWithDueDate).toBeLessThan(firstWithoutDueDate);
      }
    });

    test('should sort tasks by due_date descending', async () => {
      const response = await request(app)
        .get('/api/tasks?sort=due_date&order=desc')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.filters).toHaveProperty('order', 'desc');
      
      const tasksWithDueDate = response.body.data.filter(t => t.due_date);
      if (tasksWithDueDate.length > 1) {
        for (let i = 1; i < tasksWithDueDate.length; i++) {
          expect(tasksWithDueDate[i].due_date <= tasksWithDueDate[i-1].due_date).toBe(true);
        }
      }
    });

    test('should combine search and sort', async () => {
      const response = await request(app)
        .get('/api/tasks?search=Test&sort=due_date&order=asc')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.filters).toHaveProperty('search', 'Test');
      expect(response.body.filters).toHaveProperty('sort', 'due_date');
      expect(response.body.filters).toHaveProperty('order', 'asc');
      
      // All results should match search
      response.body.data.forEach(task => {
        const hasMatch = task.title.toLowerCase().includes('test') || 
                        (task.description && task.description.toLowerCase().includes('test'));
        expect(hasMatch).toBe(true);
      });
    });
  });

  describe('POST /api/tasks', () => {
    test('should create a new task successfully', async () => {
      const newTask = {
        title: 'Test Task',
        description: 'This is a test task',
        status: 'todo',
        due_date: '2026-08-01'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(newTask)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Task created successfully');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('title', newTask.title);
      expect(response.body.data).toHaveProperty('status', newTask.status);

      // Save the ID for later tests
      createdTaskId = response.body.data.id;
    });

    test('should fail when title is empty', async () => {
      const invalidTask = {
        title: '',
        description: 'No title'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(invalidTask)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Title');
    });

    test('should fail when title is missing', async () => {
      const invalidTask = {
        description: 'Missing title field'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(invalidTask)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('Title is required');
    });

    test('should fail when status is invalid', async () => {
      const invalidTask = {
        title: 'Test Task',
        status: 'invalid-status'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(invalidTask)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('Status must be one of');
    });

    test('should fail when date format is invalid', async () => {
      const invalidTask = {
        title: 'Test Task',
        due_date: '2026/08/01'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(invalidTask)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('date');
    });
  });

  describe('GET /api/tasks/:id', () => {
    test('should get task by id', async () => {
      const response = await request(app)
        .get(`/api/tasks/${createdTaskId}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('id', createdTaskId);
      expect(response.body.data).toHaveProperty('title');
    });

    test('should return 404 when task not found', async () => {
      const response = await request(app)
        .get('/api/tasks/9999')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('not found');
    });

    test('should return 400 when id is invalid', async () => {
      const response = await request(app)
        .get('/api/tasks/abc')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('Invalid task ID');
    });
  });

  describe('PUT /api/tasks/:id', () => {
    test('should update task successfully', async () => {
      const updateData = {
        title: 'Updated Task',
        status: 'in-progress'
      };

      const response = await request(app)
        .put(`/api/tasks/1`)
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Task updated successfully');
      expect(response.body.data).toHaveProperty('title', updateData.title);
      expect(response.body.data).toHaveProperty('status', updateData.status);
      expect(response.body.data.updated_at).not.toBe(response.body.data.created_at);
    });

    test('should fail when updating with empty title', async () => {
      const invalidUpdate = {
        title: ''
      };

      const response = await request(app)
        .put('/api/tasks/1')
        .send(invalidUpdate)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('Title cannot be empty');
    });

    test('should fail when updating with invalid status', async () => {
      const invalidUpdate = {
        status: 'pending'
      };

      const response = await request(app)
        .put('/api/tasks/1')
        .send(invalidUpdate)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('Status must be one of');
    });

    test('should return 404 when updating non-existent task', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/tasks/9999')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    test('should delete task successfully', async () => {
      const response = await request(app)
        .delete(`/api/tasks/${createdTaskId}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Task deleted successfully');
      expect(response.body.data).toHaveProperty('id', createdTaskId);
    });

    test('should return 404 when deleting non-existent task', async () => {
      const response = await request(app)
        .delete(`/api/tasks/${createdTaskId}`)
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('not found');
    });

    test('should return 400 when id is invalid', async () => {
      const response = await request(app)
        .delete('/api/tasks/invalid')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('Invalid task ID');
    });
  });

  describe('Error Handling', () => {
    test('should return 404 for undefined route', async () => {
      const response = await request(app)
        .get('/api/undefined-route')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', true);
      expect(response.body.message).toContain('not found');
    });
  });
});
