// routes/favorite.route.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/favorite.controller");

// Route để Thêm/Xóa (toggle) một mục yêu thích
// Gửi lên body: { "userId": 1, "contentId": 1 }
router.post("/toggle", controller.toggleFavorite);

// Route để lấy danh sách bài viết yêu thích của một user
router.get("/my-list/:userId", controller.getFavorites);

// Route để kiểm tra nhanh xem user đã yêu thích bài viết này chưa
router.get("/check/:userId/:contentId", controller.checkStatus);

// Route để lấy dữ liệu thống kê cho biểu đồ
router.get(
  "/analytics/top-articles",
  controller.getTopArticlesAnalytics
);

router.get("/all", controller.getAllFavorites);

// THÊM MỚI: Route để xóa tất cả yêu thích
router.delete("/clear/:userId", controller.clearFavorites);

module.exports = router;