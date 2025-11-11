const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profile.controller");
const authMiddleware = require("../middleware/auth");

// POST /api/profile/save  → Tạo mới mỗi lần
router.post(
  "/save", 
  authMiddleware,
  profileController.saveProfile
);

// GET /api/profile/:userId → Lấy danh sách các hồ sơ
router.get(
  "/:userId", 
  authMiddleware,
  profileController.getProfilesByUser
);

// GET /api/profile/latest/:userId → Lấy hồ sơ mới nhất
router.get(
  "/latest/:userId", 
  authMiddleware,
  profileController.getLatestProfile
);

module.exports = router;
