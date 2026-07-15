const { checkConnection } = require('../models/db');

const getHealth = (req, res) => {
  try {
    const dbStatus = checkConnection();
    
    const healthStatus = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      server: {
        running: true,
        port: process.env.PORT || 3000
      },
      database: {
        connected: dbStatus,
        type: 'SQLite',
        path: process.env.DB_PATH || './database.db'
      }
    };

    res.status(200).json(healthStatus);
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
};

module.exports = {
  getHealth
};
