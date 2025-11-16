// controllers/favorite.controller.js
const FavoriteModel = require("../models/favoriteModel");

// [POST] /api/favorites/toggle
// Body: { userId, contentId }
module.exports.toggleFavorite = async (req, res) => {
  try {
    const { userId, contentId } = req.body;

    if (!userId || !contentId) {
      return res
        .status(400)
        .json({ code: 400, message: "Thiếu userId hoặc contentId" });
    }

    // 1. Kiểm tra xem đã yêu thích chưa
    const existing = await FavoriteModel.checkFavorite(userId, contentId);

    if (existing) {
      // 2. Nếu đã tồn tại -> Xóa
      await FavoriteModel.removeFavorite(userId, contentId);
      return res.json({
        code: 200,
        message: "Đã bỏ yêu thích",
        status: "removed",
      });
    } else {
      // 3. Nếu chưa tồn tại -> Thêm mới
      await FavoriteModel.addFavorite(userId, contentId);
      return res.json({
        code: 200,
        message: "Đã thêm vào yêu thích",
        status: "added",
      });
    }
  } catch (error) {
    console.error("Lỗi khi toggle favorite:", error);
    return res.status(500).json({ code: 500, message: "Lỗi server" });
  }
};

// [GET] /api/favorites/my-list/:userId
// Lấy danh sách yêu thích của user
module.exports.getFavorites = async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const { dateRange } = req.query; // Lấy filter từ query

    // Truyền dateRange vào model
    const favorites = await FavoriteModel.getFavoritesByUserId(userId, dateRange);

    return res.json({
      code: 200,
      message: "Thành công",
      data: favorites,
    });
  } catch (error) {
    console.error("Lỗi khi lấy danh sách yêu thích:", error);
    return res.status(500).json({ code: 500, message: "Lỗi server" });
  }
};

// [GET] /api/favorites/check/:userId/:contentId
// Kiểm tra trạng thái yêu thích của 1 bài viết
module.exports.checkStatus = async (req, res) => {
  try {
    const { userId, contentId } = req.params;
    const existing = await FavoriteModel.checkFavorite(
      parseInt(userId, 10),
      parseInt(contentId, 10)
    );

    return res.json({
      code: 200,
      isFavorited: !!existing, // true nếu 'existing' có giá trị, false nếu là undefined
    });
  } catch (error) {
    console.error("Lỗi khi kiểm tra trạng thái:", error);
    return res.status(500).json({ code: 500, message: "Lỗi server" });
  }
};
// [GET] /api/favorites/all (Dành cho Admin)
module.exports.getAllFavorites = async (req, res) => {
  try {
    // TODO: Khi hoàn thiện, bạn nên thêm middleware checkRole("Admin") ở route
    const allFavorites = await FavoriteModel.getAllFavoritesAdmin();
    return res.json({
      code: 200,
      message: "Thành công",
      data: allFavorites,
    });
  } catch (error) {
    console.error("Lỗi khi lấy tất cả yêu thích:", error);
    return res.status(500).json({ code: 500, message: "Lỗi server" });
  }
};

// [GET] /api/favorites/analytics/top-articles
// Lấy dữ liệu thống kê cho biểu đồ
module.exports.getTopArticlesAnalytics = async (req, res) => {
  try {
    const stats = await FavoriteModel.getTopFavoriteArticles();

    // Xử lý dữ liệu để Chart.js dễ dàng đọc
    const labels = stats.map((item) => item.ArticleTitle);
    const data = stats.map((item) => item.FavoriteCount);

    return res.json({
      code: 200,
      message: "Thành công",
      data: {
        labels,
        data,
      },
    });
  } catch (error) {
    console.error("Lỗi khi lấy dữ liệu analytics:", error);
    return res.status(500).json({ code: 500, message: "Lỗi server" });
  }
};

/**
 * THÊM MỚI
 * [DELETE] /api/favorites/clear/:userId
 * Xóa tất cả bài viết yêu thích của user
 */
module.exports.clearFavorites = async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    if (!userId) {
      return res.status(400).json({ code: 400, message: "Thiếu userId" });
    }

    await FavoriteModel.clearFavoritesByUserId(userId);
    
    return res.json({
      code: 200,
      message: "Đã xóa tất cả yêu thích",
    });

  } catch (error) {
    console.error("Lỗi khi clear favorites:", error);
    return res.status(500).json({ code: 500, message: "Lỗi server" });
  }
};