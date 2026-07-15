// Test setup file
const { initializeDatabase } = require('../models/db');
const fs = require('fs');
const path = require('path');

// Use different database for testing
process.env.DB_PATH = './test-database.db';

// Setup before all tests
beforeAll(async () => {
  // Remove old test database if exists
  const dbPath = path.resolve(process.env.DB_PATH);
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }
  
  // Initialize fresh test database
  await initializeDatabase();
});

// Cleanup after all tests
afterAll(() => {
  // Remove test database file
  const dbPath = path.resolve(process.env.DB_PATH);
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }
});
