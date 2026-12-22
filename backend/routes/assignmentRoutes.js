
import express from "express";

import {
  createAssignment,
  getAssignments,
  confirmSubmission,
  deleteAssignment,
} from "../controllers/assignmentController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Student and admin
router.get("/", protect, getAssignments);

// Admin only
router.post("/", protect, adminOnly, createAssignment);
router.delete("/:assignmentId", protect, adminOnly, deleteAssignment);

// Student only (authenticated)
router.post(
  "/:assignmentId/confirm",
  protect,
  confirmSubmission
);

export default router;
