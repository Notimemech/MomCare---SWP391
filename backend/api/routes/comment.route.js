const express = require("express");
const router = express.Router();
const commentController = require("../controllers/comment.controller");

// Gửi báo cáo bình luận
router.post(
  "/:contentId/comments/:commentId/report",
  commentController.reportComment
);

module.exports = router;
