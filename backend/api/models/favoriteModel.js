const sql = require("mssql");
const database = require("../config/database");

/**
 * Thêm một bài viết vào danh sách ưa thích của người dùng.
 * @param {number} userId ID của người dùng
 * @param {number} contentId ID của bài viết
 */
module.exports.addFavorite = async (userId, contentId) => {
  try {
    const pool = await database.connect();

    // Kiểm tra để không thêm trùng lặp
    const check = await pool.request()
      .input("UserID", sql.Int, userId)
      .input("ContentID", sql.Int, contentId)
      .query("SELECT FavoriteID FROM FavoriteContent WHERE UserID = @UserID AND ContentID = @ContentID");

    if (check.recordset.length > 0) {
      return { message: "Bài viết đã ở trong danh sách ưa thích." };
    } else {
      await pool.request()
        .input("UserID", sql.Int, userId)
        .input("ContentID", sql.Int, contentId)
        .query("INSERT INTO FavoriteContent (UserID, ContentID) VALUES (@UserID, @ContentID)");

      return { message: "Thêm vào danh sách ưa thích thành công!" };
    }
  } catch (error) {
    console.error("Lỗi trong addFavorite:", error);
    throw error; // Để controller bắt và xử lý
  }
};

/**
 * Xóa một bài viết khỏi danh sách ưa thích.
 * @param {number} userId ID của người dùng
 * @param {number} contentId ID của bài viết
 */
module.exports.removeFavorite = async (userId, contentId) => {
  try {
    const pool = await database.connect();

    await pool.request()
      .input("UserID", sql.Int, userId)
      .input("ContentID", sql.Int, contentId)
      .query("DELETE FROM FavoriteContent WHERE UserID = @UserID AND ContentID = @ContentID");

    return { message: "Đã xóa khỏi danh sách ưa thích." };
  } catch (error) {
    console.error("Lỗi trong removeFavorite:", error);
    throw error;
  }
};

/**
 * Lấy danh sách tất cả bài viết ưa thích của một người dùng.
 * @param {number} userId ID của người dùng
 */
module.exports.getFavoritesByUser = async (userId) => {
  try {
    const pool = await database.connect();

    const result = await pool.request()
      .input("UserID", sql.Int, userId)
      .query(`
        SELECT c.ContentID, c.Title, c.Description, c.Image, c.CreatedAt
        FROM Content c
        INNER JOIN FavoriteContent f ON c.ContentID = f.ContentID
        WHERE f.UserID = @UserID
        ORDER BY f.CreatedAt DESC
      `);

    return result.recordset;
  } catch (error) {
    console.error("Lỗi trong getFavoritesByUser:", error);
    throw error;
  }
};
