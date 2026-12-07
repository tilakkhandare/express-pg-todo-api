require('dotenv').config();
const app = require('./app');
const { initDatabase, pool } = require('./db');

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    await pool.query('SELECT 1');
    await initDatabase();
    console.log('Connected to PostgreSQL and verified todos table.');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server due to database error:', err.message);
    process.exit(1);
  }
}

startServer();
