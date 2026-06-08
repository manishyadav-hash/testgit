import dotenv from "dotenv"
dotenv.config({ path: './.env' })

process.env.JWT_SECRET = 'mysupersecretkey123';

console.log('JWT_SECRET:', process.env.JWT_SECRET);

import express from "express"
// import mongoose from "mongoose"
import cors from "cors"
import userRouter from "./routes/userRoute.js"
import taskRouter from "./routes/taskRoute.js"
import forgotPasswordRouter from "./routes/forgotPassword.js"
import pool from "./db.js";

//app config
dotenv.config()
const app = express()
const port = process.env.PORT || 8001
// mongoose.set('strictQuery', true);

//middlewares
app.use(express.json())
app.use(cors())

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

//api endpoints
app.use("/api/user", userRouter)
app.use("/api/tasks", taskRouter)
app.use("/api/forgotPassword", forgotPasswordRouter)


//listen
app.listen(port, () => console.log(`Listening on localhost:${port}`))