import pool from "../db.js";
import { createTransport } from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

/* ================= SEND MAIL ================= */
const sendMail = (email, title) => {
  const transporter = createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USERNAME,
      pass: process.env.GMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.GMAIL_USERNAME,
    to: email,
    subject: "Task Added Successfully",
    html: `
      <h1>Task Added</h1>
      <h2>Title: ${title}</h2>
    `,
  };

  transporter.sendMail(mailOptions, (err, info) => {
    if (err) console.log(err);
    else console.log("Email sent:", info.response);
  });
};

/* ================= ADD TASK ================= */
const addTask = async (req, res) => {
  try {
    const { title, description, priority = 'medium', dueDate, category = 'General', tags = [], subtasks = [] } = req.body;
    const userId = req.user.id;

    // get user email
    const userResult = await pool.query(
      "SELECT email FROM app_users WHERE id=$1",
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    // insert task with new fields
    const result = await pool.query(
      `INSERT INTO app_tasks (title, description, completed, user_id, priority, due_date, category, tags, subtasks)
       VALUES ($1, $2, false, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, description, userId, priority, dueDate, category, JSON.stringify(tags), JSON.stringify(subtasks)]
    );

    // sendMail(userResult.rows[0].email, title); // Commented out to avoid email issues

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= GET TASKS ================= */
const getTask = async (req, res) => {
  try {
    const userId = req.user.id;

    const tasks = await pool.query(
      "SELECT id, title, description, completed, priority, due_date, category, tags, subtasks, created_at FROM app_tasks WHERE user_id=$1 ORDER BY created_at DESC",
      [userId]
    );

    // Parse JSON fields
    const parsedTasks = tasks.rows.map(task => ({
      ...task,
      tags: JSON.parse(task.tags || '[]'),
      subtasks: JSON.parse(task.subtasks || '[]')
    }));

    res.status(200).json(parsedTasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= DELETE TASK ================= */
const removeTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      "DELETE FROM app_tasks WHERE id=$1 AND user_id=$2",
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= UPDATE TASK ================= */
const updateTask = async (req, res) => {
  try {
    const { title, description, completed, priority, dueDate, category, tags, subtasks } = req.body;
    const { id } = req.params; // Get the task ID from the URL parameter
    const userId = req.user.id;

    console.log("Update Task Request Body:", req.body);
    console.log("Update Task Params:", req.params);
    console.log("Update Task User ID:", userId);

    const result = await pool.query(
      `UPDATE app_tasks SET title=$1, description=$2, completed=$3, priority=$4, due_date=$5, category=$6, tags=$7, subtasks=$8
       WHERE id=$9 AND user_id=$10 RETURNING *`,
      [title, description, completed, priority, dueDate, category, JSON.stringify(tags), JSON.stringify(subtasks), id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { addTask, getTask, removeTask, updateTask };
