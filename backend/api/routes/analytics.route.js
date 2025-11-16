// routes/analytics.route.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/analytics.controller");
const authMiddleware = require("../middleware/auth");
const checkRole = require("../middleware/role");

router.get(
  "/stats",
  authMiddleware,
  checkRole("Admin"),
  controller.getAnalyticsStats
);

module.exports = router;