// db.js
// This component manages the connection to our Neon PostgreSQL database.
// It is simple, clean, and reusable by other files in our project.

require('dotenv').config();
const { Pool } = require('pg');

// Create a connection pool to Neon PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Neon requires SSL connection
  }
});

// Export the pool to use it in other components
module.exports = {
  query: (text, params) => pool.query(text, params),
  pool: pool
};
