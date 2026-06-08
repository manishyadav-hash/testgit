// import express from "express"
// import { addTask, getTask, removeTask} from "../controllers/taskController.js"
// import requireAuth from "../middleware/requireAuth.js";
// const router = express.Router();

// router.post("/addTask", requireAuth, addTask)
// router.get("/getTask",requireAuth, getTask)
// router.get("/removeTask",requireAuth, removeTask)

// export default router;

import express from "express";
import { addTask, getTask, removeTask, updateTask } from "../controllers/taskController.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

// CREATE task
router.post("/", requireAuth, addTask);

// GET all tasks
router.get("/", requireAuth, getTask);

// UPDATE task
router.put("/:id", requireAuth, (req, res, next) => {
  console.log("PUT /api/tasks/:id called with ID:", req.params.id);
  next();
}, updateTask);

// DELETE task by id
router.delete("/:id", requireAuth, (req, res, next) => {
  console.log("DELETE /api/tasks/:id called with ID:", req.params.id);
  next();
}, removeTask);

export default router;
