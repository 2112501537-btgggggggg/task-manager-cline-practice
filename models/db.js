const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbPath = path.resolve(process.env.DB_PATH || './database.db');
let db = null;

// Initialize database
async function initializeDatabase() {
  try {
    const SQL = await initSqlJs();
    
    // Load existing database or create new one
    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath);
      db = new SQL.Database(buffer);
      console.log('Existing database loaded');
    } else {
      db = new SQL.Database();
      console.log('New database created');
    }
    
    // Create tasks table with updated schema
    db.run(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'todo' CHECK(status IN ('todo', 'in-progress', 'done')),
        due_date TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )
    `);
    
    // Save database to file
    saveDatabase();
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

// Save database to file
function saveDatabase() {
  try {
    if (db) {
      const data = db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(dbPath, buffer);
    }
  } catch (error) {
    console.error('Error saving database:', error);
  }
}

// Check database connection
function checkConnection() {
  try {
    if (!db) return false;
    const result = db.exec('SELECT 1 as status');
    return result.length > 0 || true;
  } catch (error) {
    console.error('Database connection error:', error);
    return false;
  }
}

// Get database instance
function getDatabase() {
  return db;
}

module.exports = {
  initializeDatabase,
  checkConnection,
  getDatabase,
  saveDatabase
};
