import pool from "./db.js";

async function addColumns() {
  try {
    await pool.query(`
      ALTER TABLE tasks
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS priority VARCHAR(10) DEFAULT 'medium',
      ADD COLUMN IF NOT EXISTS due_date DATE,
      ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'General',
      ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]',
      ADD COLUMN IF NOT EXISTS subtasks JSONB DEFAULT '[]'
    `);
    console.log("Columns added successfully");
  } catch (error) {
    console.error("Error adding columns:", error);
  } finally {
    pool.end();                                      
  }                                            
}

addColumns();