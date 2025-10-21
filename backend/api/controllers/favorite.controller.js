const FavoriteModel = require("../models/favoriteModel");

// [GET] /api/favorites -> Lấy danh sách bài viết ưa thích
module.exports.index = async (req, res) => {
  try {
    const userId = req.user.id; // Lấy từ auth middleware
    const favorites = await FavoriteModel.getFavoritesByUser(userId);
    res.status(200).json({ code: 200, message: "Thành công!", data: favorites });
  } catch (error) {
    console.error("Lỗi khi lấy danh sách ưa thích:", error);
    res.status(500).json({ code: 500, message: "Lỗi server!" });
  }
};

// [POST] /api/favorites -> Thêm bài viết vào danh sách ưa thích
module.exports.add = async (req, res) => {
  try {
    const userId = req.user.id;
    const { contentId } = req.body;

    if (!contentId) {
      return res.status(400).json({ code: 400, message: "Thiếu contentId!" });
    }  // Đóng ngoặc if đúng chỗ

    const result = await FavoriteModel.addFavorite(userId, contentId);
    res.status(201).json({ code: 201, message: result.message });
  } catch (error) {
    console.error("Lỗi khi thêm ưa thích:", error);
    res.status(500).json({ code: 500, message: "Lỗi server!" });
  }
};

// [DELETE] /api/favorites/:contentId -> Xóa bài viết khỏi danh sách ưa thích
module.exports.remove = async (req, res) => {
  try {
    const userId = req.user.id;
    const { contentId } = req.params;

    const result = await FavoriteModel.removeFavorite(userId, contentId);
    res.status(200).json({ code: 200, message: result.message });
  } catch (error) {
    console.error("Lỗi khi xóa ưa thích:", error);
    res.status(500).json({ code: 500, message: "Lỗi server!" });
  }
};
