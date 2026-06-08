import pool from './db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

(async ()=>{
  try{
    const name='SuccessUser';
    const email='success@example.com';
    const password='Password123!';
    const emailNorm = email.toLowerCase().trim();
    const hashed = await bcrypt.hash(password, 10);
    const res = await pool.query(`INSERT INTO app_users (name,email,password) VALUES ($1,$2,$3) RETURNING *`, [name, emailNorm, hashed]);
    const user = res.rows[0];
    const token = jwt.sign({id: user.id}, process.env.JWT_SECRET || 'mysupersecretkey123', {expiresIn: '3d'});
    console.log('Created user:', {id: user.id, name: user.name, email: user.email});
    console.log('Token:', token);
    await pool.end();
  }catch(e){
    console.error('ERR', e.message);
    await pool.end();
    process.exit(1);
  }
})();
