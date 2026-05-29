// Test file to check Neon PostgreSQL database connection
require('dotenv').config();
const { Pool } = require('pg');

console.log("Checking DB connection URL...");
console.log("URL:", process.env.DATABASE_URL ? "Exists (starts with " + process.env.DATABASE_URL.substring(0, 15) + "...)" : "Not found!");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
  try {
    const res = await pool.query('SELECT NOW() as current_time');
    console.log('Success! Connected to Neon PostgreSQL.');
    console.log('Server time:', res.rows[0].current_time);
  } catch (err) {
    console.error('Error connecting to the database:', err.message);
  } finally {
    await pool.end();
  }
}

testConnection();
