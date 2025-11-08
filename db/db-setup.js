require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const createTableQuery = `
  CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    text TEXT NOT NULL,
    "user" VARCHAR(255) NOT NULL,
    added TIMESTAMP NOT NULL DEFAULT NOW()
  );
`;

const insertMessagesQuery = `
  INSERT INTO messages (text, "user") VALUES
    ('Hi there, I''m a new message!', 'Amando'),
    ('Hello World!', 'Charles');
`;

async function setupDatabase() {
  const client = await pool.connect();
  try {
    await client.query(createTableQuery);
    console.log('Table "messages" created successfully.');
    await client.query(insertMessagesQuery);
    console.log('Sample messages inserted successfully.');
  } catch (err) {
    console.error('Error setting up database:', err);
  } finally {
    client.release();
    pool.end();
  }
}

setupDatabase();
