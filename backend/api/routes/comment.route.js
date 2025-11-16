const express = require("express");
const router = express.Router();
const commentController = require("../controllers/comment.controller");
const authMiddleware = require("../middleware/auth");
const checkRole = require("../middleware/role");

// Lấy danh sách bình luận (API công khai, không cần auth)
router.get("/:contentId/comments", commentController.index);

// Thêm bình luận / reply (Yêu cầu đăng nhập)
router.post("/:contentId/comments", authMiddleware, commentController.create); // <-- THÊM authMiddleware

// Gửi báo cáo bình luận (Yêu cầu đăng nhập)
router.post(
  "/:contentId/comments/:commentId/report",
  authMiddleware,
  commentController.report
);

// Xoá bình luận (soft delete) (Yêu cầu đăng nhập)
router.delete(
  "/:contentId/comments/:commentId",
  authMiddleware,
  commentController.deleteComment
);

// --- THÊM MỚI: Cập nhật bình luận ---
// (Yêu cầu đăng nhập - logic quyền đã ở trong controller)
router.patch(
  "/:contentId/comments/:commentId",
  authMiddleware,
  commentController.update
);

// --- CÁC ROUTE DÀNH CHO ADMIN || EXPERT ---

// Lấy danh sách báo cáo (Yêu cầu Admin || Expert)
router.get(
  "/reports",
  authMiddleware,
  checkRole("Expert"),
  commentController.getReports
);

// Cập nhật trạng thái báo cáo (Yêu cầu Expert)
router.patch(
  "/reports/:reportId",
  authMiddleware,
  checkRole("Expert"),
  commentController.updateReportStatus
);

module.exports = router;