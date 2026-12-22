
import express from "express";

import {
  getGroups,
  createGroup,
  addGroupMember,
} from "../controllers/groupController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getGroups);
router.post("/", protect, createGroup);
router.post("/:groupId/members", protect, addGroupMember);

export default router;
