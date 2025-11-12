const express = require("express");
const router = express.Router();

const controller = require("../controllers/user.controller");

// --- THÊM IMPORT MIDDLEWARE ---
const authMiddleware = require("../middleware/auth");
const checkRole = require("../middleware/role");
// -----------------------------

router.get("/", controller.index);

router.get(
  "/detail/:UserID",
  authMiddleware,
  controller.detail
);

router.post("/login", controller.login);

router.post("/google-login", controller.googleLogin);

router.post("/register", controller.register);

router.post("/password/forgot", controller.forgotPassword);

router.post("/password/otp", controller.otpPassword);

router.post("/password/reset", controller.resetPassword);

router.post(
  "/password/change",
  authMiddleware,
  controller.changePassword
);

router.put(
  "/updateinfor/:UserID",
  authMiddleware,
  controller.updateinfor
);

router.put(
  "/updaterole/:UserID",
  authMiddleware,
  checkRole("Admin"),
  controller.updaterole
);

router.delete(
  "/delete/:UserID",
  authMiddleware,
  checkRole("Admin"),
  controller.delete
);

// --- THÊM ROUTE MỚI ĐỂ KHÓA USER ---
// [PATCH] /api/users/ban/:UserID
// Yêu cầu đăng nhập VÀ phải là Admin
router.patch(
  "/ban/:UserID",
  authMiddleware,
  checkRole("Admin"), // Đảm bảo bạn có middleware checkRole
  controller.banUser
);
// --- KẾT THÚC THÊM ROUTE MỚI ---

module.exports = router;