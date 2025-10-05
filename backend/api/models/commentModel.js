// backend/api/models/commentModel.js
const sql = require("mssql");
const database = require("../config/database");

module.exports.getCommentsByContentId = async (contentId) => {
  const pool = await database.connect();
  const result = await pool.request().input("ContentID", sql.Int, contentId)
    .query(`
      SELECT cm.CommentID, cm.Content, cm.CreatedAt,
             u.Username, u.Avatar
      FROM Comment cm
      JOIN [User] u ON cm.UserID = u.UserID
      WHERE cm.ContentID = @ContentID AND cm.IsDelete = 0
      ORDER BY cm.CreatedAt DESC
    `);
  return result.recordset;
};

module.exports.addComment = async (contentId, userId, content) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ContentID", sql.Int, contentId)
    .input("UserID", sql.Int, userId)
    .input("Content", sql.NVarChar(sql.MAX), content)
    .input("IsDelete", sql.Bit, 0).query(`
      INSERT INTO Comment (ContentID, UserID, Content, IsDelete)
      VALUES (@ContentID, @UserID, @Content, @IsDelete)
    `);
  return result.rowsAffected;
};
