const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profile.controller");

// POST /api/profile/save  → Tạo mới mỗi lần
router.post("/save", profileController.saveProfile);

// GET /api/profile/:userId → Lấy danh sách các hồ sơ
router.get("/:userId", profileController.getProfilesByUser);

// GET /api/profile/latest/:userId → Lấy hồ sơ mới nhất
router.get("/latest/:userId", profileController.getLatestProfile);

module.exports = router;
