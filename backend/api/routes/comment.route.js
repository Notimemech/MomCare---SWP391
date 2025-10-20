const express = require("express");
const router = express.Router();
const commentController = require("../controllers/comment.controller");

// Lấy danh sách bình luận
router.get("/:contentId/comments", commentController.index);

// Thêm bình luận / reply
router.post("/:contentId/comments", commentController.create);

// Gửi báo cáo bình luận
router.post("/:contentId/comments/:commentId/report", commentController.report);

// Lấy danh sách báo cáo (admin)
router.get("/reports", commentController.getReports);

// Cập nhật trạng thái báo cáo (admin)
router.patch("/reports/:reportId", commentController.updateReportStatus);

// Xoá bình luận (soft delete)
router.delete("/:contentId/comments/:commentId", commentController.deleteComment);

module.exports = router;
