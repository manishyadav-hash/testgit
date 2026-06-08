import pool from './db.js';

(async () => {
  try {
    console.log('Normalizing emails...');
    await pool.query("UPDATE app_users SET email = LOWER(TRIM(email));");
    console.log('Emails normalized');

    console.log('Creating unique index on lower(email)...');
    await pool.query("CREATE UNIQUE INDEX IF NOT EXISTS unique_lower_email ON app_users (LOWER(email));");
    console.log('Unique index created');

    await pool.end();
  } catch (e) {
    console.error('Migration error:', e.message);
    await pool.end();
    process.exit(1);
  }
})();


