const sql = require("mssql");
const database = require("../config/database");

/**
 * 🧩 Lấy danh sách comment (bao gồm cả reply)
 */
module.exports.getCommentsByContentId = async (contentId) => {
  const pool = await database.connect();

  const result = await pool.request().input("ContentID", sql.Int, contentId)
    .query(`
      SELECT 
        cm.CommentID, 
        cm.ContentID, 
        cm.UserID, 
        cm.ParentCommentID,
        cm.Content, 
        cm.CreatedAt,
        cm.Image,
        u.Username, 
        u.Avatar
      FROM Comment cm
      JOIN [User] u ON cm.UserID = u.UserID
      WHERE cm.ContentID = @ContentID 
        AND cm.IsDelete = 0 
        AND cm.IsActive = 1
      ORDER BY cm.CreatedAt ASC
    `);

  const comments = result.recordset;

  // 🔁 Gom nhóm reply theo ParentCommentID
  const map = {};
  const rootComments = [];

  comments.forEach((c) => {
    c.replies = [];
    map[c.CommentID] = c;
  });

  comments.forEach((c) => {
    if (c.ParentCommentID) {
      map[c.ParentCommentID]?.replies.push(c);
    } else {
      rootComments.push(c);
    }
  });

  return rootComments;
};

/**
 * 🧩 Lấy chi tiết 1 comment
 */
module.exports.getCommentById = async (commentId) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("CommentID", sql.Int, commentId)
    .query(
      "SELECT * FROM Comment WHERE CommentID = @CommentID AND IsDelete = 0"
    );
  return result.recordset[0];
};

/**
 * 🧩 Thêm comment mới (bao gồm cả reply)
 */
module.exports.addComment = async (
  contentId,
  userId,
  content,
  parentId = null,
  imageUrl = null
) => {
  const pool = await database.connect();

  await pool
    .request()
    .input("ContentID", sql.Int, contentId)
    .input("UserID", sql.Int, userId)
    .input("Content", sql.NVarChar(sql.MAX), content)
    .input("ParentCommentID", sql.Int, parentId)
    .input("Image", sql.NVarChar(sql.MAX), imageUrl)
    .query(`
      INSERT INTO Comment (ContentID, UserID, Content, ParentCommentID, Image)
      VALUES (@ContentID, @UserID, @Content, @ParentCommentID, @Image)
    `);

  return { success: true };
};

/**
 * 🧩 Báo cáo comment (Report)
 */
module.exports.reportComment = async (commentId, userId, reason = null) => {
  const pool = await database.connect();

  await pool
    .request()
    .input("CommentID", sql.Int, commentId)
    .input("UserID", sql.Int, userId)
    .input("Reason", sql.NVarChar(sql.MAX), reason).query(`
      INSERT INTO CommentReport (CommentID, UserID, Reason, ReportDate, Status)
      VALUES (@CommentID, @UserID, @Reason, GETDATE(), N'Đang xem xét')
    `);

  return { success: true };
};

/**
 * 🧩 Lấy danh sách report (dành cho admin)
 * (*** PHẦN QUAN TRỌNG CẦN CẬP NHẬT LÀ Ở ĐÂY ***)
 */
module.exports.getCommentReports = async () => {
  const pool = await database.connect();

  const result = await pool.request().query(`
  SELECT 
    r.ReportID, 
    r.CommentID, 
    r.UserID AS ReporterID,
    u.Username AS Reporter,
    r.Reason, 
    r.Status,
    r.ReportDate,
    c.Content AS CommentContent,
    c.Image AS CommentImage,
    c.ContentID,
    c.IsDelete,
    
    -- --- ĐẢM BẢO BẠN CÓ 2 DÒNG NÀY ---
    c.UserID AS CommenterID,
    (SELECT Username FROM [User] WHERE UserID = c.UserID) AS CommenterUsername
    -- --- KẾT THÚC ---

  FROM CommentReport r
  INNER JOIN [User] u ON r.UserID = u.UserID
  LEFT JOIN Comment c ON r.CommentID = c.CommentID
  ORDER BY r.ReportDate DESC
`);

  return result.recordset;
};

/**
 * 🧩 Cập nhật trạng thái xử lý report (cho admin)
 */
module.exports.updateReportStatus = async (reportId, status) => {
  const pool = await database.connect();

  await pool
    .request()
    .input("ReportID", sql.Int, reportId)
    .input("Status", sql.NVarChar(50), status).query(`
      UPDATE CommentReport 
      SET Status = @Status 
      WHERE ReportID = @ReportID
    `);

  return { success: true };
};

/**
 * 🧩 Xoá bình luận (soft delete)
 */
module.exports.softDeleteComment = async (commentId) => {
  const pool = await database.connect();

  await pool
    .request()
    .input("CommentID", sql.Int, commentId).query(`
      UPDATE Comment 
      SET IsDelete = 1 
      WHERE CommentID = @CommentID
    `);

  return { success: true };
};

/**
 * 🧩 Cập nhật nội dung/ảnh của bình luận
 */
module.exports.updateComment = async (commentId, content, imageUrl = null) => {
  const pool = await database.connect();

  await pool
    .request()
    .input("CommentID", sql.Int, commentId)
    .input("Content", sql.NVarChar(sql.MAX), content)
    .input("Image", sql.NVarChar(sql.MAX), imageUrl)
    .query(`
      UPDATE Comment 
      SET 
        Content = @Content, 
        Image = @Image,
        UpdatedAt = GETDATE() -- Bạn có thể bỏ qua dòng này nếu không có cột UpdatedAt
      WHERE CommentID = @CommentID
    `);

  return { success: true };
};