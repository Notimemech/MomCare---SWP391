const sql = require("mssql");
const database = require("../config/database");

/**
 * 🧩 Lấy danh sách comment (bao gồm cả reply)
 * Gom comment theo ParentCommentID
 * ĐÃ THÊM PHÂN TRANG (PAGINATION)
 */
module.exports.getCommentsByContentId = async (
  contentId,
  page = 1, // THÊM MỚI: Tham số page cho phân trang
  limit = 10 // THÊM MỚI: Tham số limit cho phân trang
) => {
  const pool = await database.connect();
  const offset = (page - 1) * limit; // THÊM MỚI: Tính toán offset

  // Câu query gốc để lấy tất cả comment
  const allCommentsQuery = `
    SELECT 
      cm.CommentID, 
      cm.ContentID, 
      cm.UserID, 
      cm.ParentCommentID,
      cm.Content, 
      cm.CreatedAt,
      u.Username, 
      u.Avatar
    FROM Comment cm
    JOIN [User] u ON cm.UserID = u.UserID
    WHERE cm.ContentID = @ContentID 
      AND cm.IsDelete = 0 
      AND cm.IsActive = 1
    ORDER BY cm.CreatedAt ASC
  `;

  // 1. Chỉ lấy các comment gốc (root comments) có phân trang
  // THAY ĐỔI: Query này đã được cập nhật để chỉ lấy comment gốc và áp dụng phân trang
  const rootResult = await pool
    .request()
    .input("ContentID", sql.Int, contentId)
    .input("Offset", sql.Int, offset) // THÊM MỚI: Input cho offset
    .input("Limit", sql.Int, limit) // THÊM MỚI: Input cho limit
    .query(`
      SELECT 
        cm.CommentID, 
        cm.ContentID, 
        cm.UserID, 
        cm.ParentCommentID,
        cm.Content, 
        cm.CreatedAt,
        u.Username, 
        u.Avatar
      FROM Comment cm
      JOIN [User] u ON cm.UserID = u.UserID
      WHERE cm.ContentID = @ContentID 
        AND cm.IsDelete = 0 
        AND cm.IsActive = 1
        AND cm.ParentCommentID IS NULL -- THÊM MỚI: Chỉ lấy comment gốc
      ORDER BY cm.CreatedAt DESC -- THAY ĐỔI: Sắp xếp DESC để lấy comment mới nhất trước
      -- THÊM MỚI: Logic phân trang
      OFFSET @Offset ROWS FETCH NEXT @Limit ROWS ONLY 
    `);

  const rootComments = rootResult.recordset;
  if (rootComments.length === 0) {
    return [];
  }

  // 2. Lấy *tất cả* các comment replies cho các comment gốc đã lấy
  const rootCommentIds = rootComments.map((c) => c.CommentID);

  // THÊM MỚI: Query thứ 2 để lấy tất cả replies của các root comments đã được phân trang
  const repliesResult = await pool
    .request()
    .input("ContentID", sql.Int, contentId)
    // Tạo danh sách tham số động cho IN (...)
    .input(
      "RootIDs",
      sql.NVarChar(sql.MAX),
      rootCommentIds.join(",") // THÊM MỚI: Truyền danh sách ID dạng chuỗi
    ).query(`
      SELECT 
        cm.CommentID, 
        cm.ContentID, 
        cm.UserID, 
        cm.ParentCommentID,
        cm.Content, 
        cm.CreatedAt,
        u.Username, 
        u.Avatar
      FROM Comment cm
      JOIN [User] u ON cm.UserID = u.UserID
      WHERE cm.ContentID = @ContentID 
        AND cm.IsDelete = 0 
        AND cm.IsActive = 1
        -- THÊM MỚI: Dùng STRING_SPLIT để tìm replies theo danh sách RootIDs
        AND cm.ParentCommentID IN (SELECT value FROM STRING_SPLIT(@RootIDs, ','))
      ORDER BY cm.CreatedAt ASC
    `);

  const replies = repliesResult.recordset;

  // 3. Gom nhóm replies vào root comments
  const map = {};
  rootComments.forEach((c) => {
    c.replies = [];
    map[c.CommentID] = c;
  });

  replies.forEach((r) => {
    if (map[r.ParentCommentID]) {
      map[r.ParentCommentID].replies.push(r);
    }
  });

  return rootComments;
};

/**
 * 🧩 Lấy chi tiết 1 comment (THÊM MỚI)
 * Phục vụ việc kiểm tra quyền
 */
// THÊM MỚI: Toàn bộ hàm này được thêm vào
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
  parentId = null
) => {
  const pool = await database.connect();

  await pool
    .request()
    .input("ContentID", sql.Int, contentId)
    .input("UserID", sql.Int, userId)
    .input("Content", sql.NVarChar(sql.MAX), content)
    .input("ParentCommentID", sql.Int, parentId).query(`
      INSERT INTO Comment (ContentID, UserID, Content, ParentCommentID)
      VALUES (@ContentID, @UserID, @Content, @ParentCommentID)
    `);

  return { success: true };
};

/**
 * 🧩 Báo cáo comment (Report)
 * Lưu thông tin comment bị báo cáo vào bảng CommentReport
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
      c.ContentID
    FROM CommentReport r
    INNER JOIN [User] u ON r.UserID = u.UserID
    INNER JOIN Comment c ON r.CommentID = c.CommentID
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