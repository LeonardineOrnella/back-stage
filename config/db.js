const mysql = require('mysql2');

// Use createPool for better connection management and transaction support
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'formation',
  multipleStatements: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Store active transaction connection (simple approach for single-threaded Node.js)
let activeTransactionConnection = null;

// Export a callback-based interface with transaction support
const db = {
  query: (sql, params, callback) => {
    // If we're in a transaction, use the transaction connection
    if (activeTransactionConnection) {
      if (typeof params === 'function') {
        callback = params;
        params = [];
      }
      activeTransactionConnection.query(sql, params, (err, results, fields) => {
        if (err) {
          console.error('Database query error:', err);
          return callback(err);
        }
        callback(null, results, fields);
      });
    } else {
      // Normal query using pool
      if (typeof params === 'function') {
        callback = params;
        params = [];
      }
      pool.query(sql, params, (err, results, fields) => {
        if (err) {
          console.error('Database query error:', err);
          return callback(err);
        }
        callback(null, results, fields);
      });
    }
  },
  
  beginTransaction: (callback) => {
    pool.getConnection((err, connection) => {
      if (err) {
        console.error('Database connection error:', err);
        return callback(err);
      }
      connection.beginTransaction((err) => {
        if (err) {
          connection.release();
          return callback(err);
        }
        // Store connection for transaction queries
        activeTransactionConnection = connection;
        callback(null);
      });
    });
  },
  
  commit: (callback) => {
    if (!activeTransactionConnection) {
      return callback(new Error('No active transaction'));
    }
    const connection = activeTransactionConnection;
    activeTransactionConnection = null; // Clear before commit
    connection.commit((err) => {
      connection.release();
      if (err) {
        return callback(err);
      }
      callback(null);
    });
  },
  
  rollback: (callback) => {
    if (!activeTransactionConnection) {
      return callback(new Error('No active transaction'));
    }
    const connection = activeTransactionConnection;
    activeTransactionConnection = null; // Clear before rollback
    connection.rollback(() => {
      connection.release();
      callback();
    });
  }
};

// Test connection on startup
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    console.error('Please check your database configuration in config/db.js');
    console.error('Make sure MySQL is running and the database "formation" exists');
  } else {
    console.log('✅ Database connected successfully');
    connection.release();
  }
});

module.exports = db;
