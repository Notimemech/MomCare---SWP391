// routes/analytics.route.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/analytics.controller");
// const authMiddleware = require("../middleware/auth");
// const checkRole = require("../middleware/role");

// Khi hoàn thiện, bạn nên bật 2 dòng dưới và thêm [authMiddleware, checkRole("Admin")]
// vào route để bảo vệ
router.get("/stats", controller.getAnalyticsStats);

module.exports = router;