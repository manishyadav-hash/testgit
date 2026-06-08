// // import userModel from "../models/userModel.js";
// import { createTransport } from "nodemailer"
// import crypto from "crypto"
// import bcrypt from "bcrypt"
// import dotenv from "dotenv"
// dotenv.config()

// // Route to handle "forgot password" request
// const forgotPassword = async (req, res) => {
//     const { email } = req.body;
    
//     // Check if email exists in the database
//     const user = await userModel.findOne({ email });
//     if (!user) {
//       return res.status(404).json({ message: 'User not found' });
//     }
    
//     // Generate reset token
//     const resetToken = crypto.randomBytes(20).toString('hex');
//     user.resetToken = resetToken;
//     await user.save();
    
//     //Send email with reset token
//     const resetUrl = `https://todo-app-b96a5.web.app/resetPassword?token=${resetToken}`;
//     var transporter = createTransport({
//         service: 'gmail',
//         host: 'smtp.gmail.com',
//         port: 465,
//         secure: true,
//         auth: {
//             user: process.env.GMAIL_USERNAME,
//             pass: process.env.GMAIL_PASSWORD
//         }
//     });

//     var mailOptions = {
//         from: 'alok.yadav6000@gmail.com',
//         to: email,
//         subject: "Reset Password",
//         html:`<h1>Reset Password</h1><h2>Click on the link to reset your password</h2><h3>${resetUrl}</h3>`
//     };

//     await transporter.sendMail(mailOptions, function (error, info) {
//         if (error) {
//             console.log(error);
//         } else {
//             console.log('Email sent: ' + info.response);
//         }
//     });
    
//     res.status(200).json({ message: 'A link to reset your password have been sent to your email.' });
//   };
  
// //  Route to handle password reset request
// const resetPassword = async (req, res) => {
//     const { token, password } = req.body;
    
//     // Verify reset token
//     console.log("token: ", token);
//     const user = await userModel.findOne({ resetToken:token });
//     if (!user) {
//       return res.status(400).json({ message: 'Invalid token' });
//     }
    
//     // Update password
//     const salt = await bcrypt.genSalt(10);
//     user.password = await bcrypt.hash(password, salt);
//     user.resetToken = null;
//     await user.save();
    
//     res.status(200).json({ message: 'Password reset successful' });
//   };
//  export {forgotPassword, resetPassword}
  
import pool from "../db.js";
import { createTransport } from "nodemailer";
import crypto from "crypto";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
dotenv.config();

/* ================= FORGOT PASSWORD ================= */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // check user
    const userResult = await pool.query(
      "SELECT id FROM app_users WHERE email=$1",
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
        
    const resetToken = crypto.randomBytes(32).toString("hex");

    // save token
    await pool.query(
      "UPDATE app_users SET reset_token=$1 WHERE email=$2",
      [resetToken, email]
    );

    const resetUrl = `https://todo-app-b96a5.web.app/resetPassword?token=${resetToken}`;

    const transporter = createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USERNAME,
        pass: process.env.GMAIL_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.GMAIL_USERNAME,
      to: email,
      subject: "Reset Password",
      html: `
        <h1>Reset Password</h1>
        <p>Click below to reset your password</p>
        <a href="${resetUrl}">${resetUrl}</a>
      `,
    });

    res.status(200).json({
      message: "Password reset link sent to your email",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= RESET PASSWORD ================= */
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const userResult = await pool.query(
      "SELECT id FROM app_users WHERE reset_token=$1",
      [token]
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `UPDATE app_users 
       SET password=$1, reset_token=NULL 
       WHERE reset_token=$2`,
      [hashedPassword, token]
    );

    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { forgotPassword, resetPassword };
