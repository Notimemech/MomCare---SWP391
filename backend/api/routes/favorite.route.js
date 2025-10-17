const express = require("express");
const router = express.Router();
const controller = require("../controllers/favorite.controller");
const authMiddleware = require("../middleware/auth");

// Yêu cầu tất cả các API trong file này phải được xác thực (đăng nhập)
router.use(authMiddleware);

// GET /api/favorites
router.get("/", controller.index);

// POST /api/favorites
router.post("/", controller.add);

// DELETE /api/favorites/:contentId
router.delete("/:contentId", controller.remove);

module.exports = router;