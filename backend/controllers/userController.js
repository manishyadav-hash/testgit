import pool from "../db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

//create token
// const createToken = (id) => {
//     return jwt.sign({id}, process.env.JWT_SECRET, {
//         expiresIn: 3 * 24 * 60 * 60
//     })
// }

//login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Please enter all fields" });
    }

    // Check if user exists
    const result = await pool.query(
      "SELECT * FROM app_users WHERE email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "User does not exist" });
    }

    const user = result.rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "3d" }
    );

    res.status(200).json({ user, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

//register user
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  console.log("Register request received with data:", { name, email });

  try {
    // Check if user already exists
    console.log("Checking if user exists...");
    const result = await pool.query(
      "SELECT * FROM app_users WHERE email=$1",
      [email]
    );

    if (result.rows.length > 0) {
      console.log("User already exists with email:", email);
      return res.status(400).json({ message: "User already exists" });
    }

    // Validate input
    if (!name || !email || !password) {
      console.log("Validation failed: Missing fields");
      return res.status(400).json({ message: "Please enter all fields" });
    }

    if (!validator.isEmail(email)) {
      console.log("Validation failed: Invalid email");
      return res.status(400).json({ message: "Please enter a valid email" });
    }

    if (!validator.isStrongPassword(password)) {
      console.log("Validation failed: Weak password");
      return res.status(400).json({ message: "Please enter a strong password" });
    }

    // Hash password
    console.log("Hashing password...");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert new user into database
    console.log("Inserting new user into database...");
    const newUser = await pool.query(
      "INSERT INTO app_users (name, email, password) VALUES ($1, $2, $3) RETURNING *",
      [name, email, hashedPassword]
    );

    console.log("User successfully registered:", newUser.rows[0]);

    const token = jwt.sign(
      { id: newUser.rows[0].id },
      process.env.JWT_SECRET,
      { expiresIn: "3d" }
    );

    res.status(201).json({ user: newUser.rows[0], token });
  } catch (error) {
    console.error("Error in registerUser function:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// //get user info
// const getUser = async (req,res) => {
//     const id = req.user.id
//     try{
//         const user = await userModel.find({_id:id})
//         res.status(200).json({user: user[0]})
//     } catch(error){
//         res.status(502).json({message: error.message})
//     }
// }
const getUser = async (req, res) => {
  const id = req.user.id;

  const result = await pool.query(
    "SELECT id, name, email FROM users WHERE id=$1",
    [id]
  );

  res.json(result.rows[0]);
};

export { loginUser, registerUser, getUser }
