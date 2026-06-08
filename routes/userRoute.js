import express from 'express';
import { loginUser, registerUser,getUser } from '../controllers/userController.js';
import requireAuth from '../middleware/requireAuth.js';
const router = express.Router();

router.use((req, res, next) => {
  console.log('User router hit:', req.method, req.path);
  next();
});

router.post("/login",loginUser);
router.post("/register", (req, res, next) => {
  console.log('Register route hit');
  next();
}, registerUser);
router.get("/getuser", requireAuth, getUser)

export default router;