const sql = require("mssql");
const database = require("../config/database");

/**
 * Kiểm tra xem User đã yêu thích Content này chưa
 */
module.exports.checkFavorite = async (userId, contentId) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("UserID", sql.Int, userId)
    .input("ContentID", sql.Int, contentId)
    .query(
      "SELECT FavoriteID FROM FavoriteContent WHERE UserID = @UserID AND ContentID = @ContentID"
    );
  return result.recordset[0]; // Trả về undefined nếu không tìm thấy
};

/**
 * Thêm một mục yêu thích mới
 */
module.exports.addFavorite = async (userId, contentId) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("UserID", sql.Int, userId)
    .input("ContentID", sql.Int, contentId)
    .query(
      "INSERT INTO FavoriteContent (UserID, ContentID) VALUES (@UserID, @ContentID)"
    );
  return { success: true };
};

/**
 * Xóa một mục yêu thích
 */
module.exports.removeFavorite = async (userId, contentId) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("UserID", sql.Int, userId)
    .input("ContentID", sql.Int, contentId)
    .query(
      "DELETE FROM FavoriteContent WHERE UserID = @UserID AND ContentID = @ContentID"
    );
  return { success: true };
};

/**
 * Lấy danh sách tất cả bài viết yêu thích của một User
 * (Join với bảng Content để lấy chi tiết)
 */
module.exports.getFavoritesByUserId = async (userId) => {
  const pool = await database.connect();
  const result = await pool.request().input("UserID", sql.Int, userId).query(`
      SELECT 
        c.ContentID,
        c.Title,
        c.Description,
        c.Image,
        c.CreatedAt,
        cat.Title AS CategoryName
      FROM FavoriteContent f
      JOIN Content c ON f.ContentID = c.ContentID
      JOIN Category cat ON c.CategoryID = cat.CategoryID
      WHERE f.UserID = @UserID AND c.IsDelete = 0
      ORDER BY f.CreatedAt DESC
    `);
  return result.recordset;
};
module.exports.getAllFavoritesAdmin = async () => {
  const pool = await database.connect();
  const result = await pool.request().query(`
    SELECT
      f.FavoriteID,
      f.UserID,
      u.Username,
      u.Avatar,
      f.ContentID,
      c.Title AS ContentTitle,
      f.CreatedAt
    FROM FavoriteContent f
    JOIN [User] u ON f.UserID = u.UserID
    JOIN Content c ON f.ContentID = c.ContentID
    WHERE c.IsDelete = 0 -- Chỉ lấy fav của bài viết chưa bị xóa
    ORDER BY f.CreatedAt DESC
  `);
  return result.recordset;

};

/**
 * Lấy thống kê Top 5 bài viết được yêu thích nhất (cho Admin Dashboard)
 */
module.exports.getTopFavoriteArticles = async () => {
  const pool = await database.connect();
  const result = await pool.request().query(`
    SELECT TOP 5
      c.Title AS ArticleTitle,
      COUNT(f.FavoriteID) AS FavoriteCount
    FROM FavoriteContent f
    JOIN Content c ON f.ContentID = c.ContentID
    WHERE c.IsDelete = 0
    GROUP BY c.ContentID, c.Title
    ORDER BY FavoriteCount DESC
  `);
  return result.recordset;
};