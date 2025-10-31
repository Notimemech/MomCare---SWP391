const sql = require("mssql");
const database = require("../config/database");

// 🟢 Lấy danh sách câu hỏi (phân trang + tìm kiếm + lọc chuyên khoa)

module.exports.getQuestions = async (page = 1, limit = 10, sort = "newest") => {
  const offset = (page - 1) * limit;
  const pool = await database.connect();

  const orderBy =
    sort === "mostAnswered" ? "AnswerCount DESC" : "CreatedAt DESC"; // ✅ bỏ q.

  const result = await pool
    .request()
    .input("limit", sql.Int, limit)
    .input("offset", sql.Int, offset).query(`
      WITH QuestionWithCount AS (
        SELECT 
          q.QuestionID,
          q.Title,
          q.Content,
          q.CreatedAt,
          u.FullName AS Username,
          u.Avatar,
          COUNT(a.AnswerID) AS AnswerCount
        FROM Question q
        INNER JOIN [User] u ON q.UserID = u.UserID
        LEFT JOIN Answer a ON a.QuestionID = q.QuestionID
        GROUP BY q.QuestionID, q.Title, q.Content, q.CreatedAt, u.FullName, u.Avatar
      )
      SELECT * FROM QuestionWithCount
      ORDER BY ${orderBy}
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

      SELECT COUNT(*) AS totalCount FROM Question;
    `);

  return {
    data: result.recordsets[0],
    totalCount: result.recordsets[1][0].totalCount,
  };
};

// 🟢 Lấy chi tiết câu hỏi + câu trả lời + tổng Like/Dislike
module.exports.getQuestionDetail = async (questionId) => {
  const pool = await database.connect();

  const questionResult = await pool
    .request()
    .input("QuestionID", sql.Int, questionId).query(`
      SELECT 
        q.QuestionID,
        q.Title,
        q.Content,
        q.CreatedAt,
        u.FullName AS Username,
        u.Avatar
      FROM Question q
      INNER JOIN [User] u ON q.UserID = u.UserID
      WHERE q.QuestionID = @QuestionID;
    `);

  if (questionResult.recordset.length === 0) return null;

  // 🟢 Truy vấn câu trả lời + lấy RoleID
  const answersResult = await pool
    .request()
    .input("QuestionID", sql.Int, questionId).query(`
      SELECT 
        a.AnswerID,
        a.Content,
        a.CreatedAt,
        u.FullName AS Username,
        u.Avatar,
        u.RoleID
      FROM Answer a
      INNER JOIN [User] u ON a.UserID = u.UserID
      WHERE a.QuestionID = @QuestionID
      ORDER BY a.CreatedAt ASC;
    `);

  return {
    question: questionResult.recordset[0],
    answers: answersResult.recordset,
  };
};

// 🟢 Tạo câu hỏi mới
module.exports.createQuestion = async (userId, title, content) => {
  const pool = await database.connect();

  const result = await pool
    .request()
    .input("UserID", sql.Int, userId)
    .input("Title", sql.NVarChar, title)
    .input("Content", sql.NVarChar, content).query(`
      INSERT INTO Question (UserID, Title, Content, IsClosed, IsActive, IsDelete, CreatedAt)
      VALUES (@UserID, @Title, @Content, 0, 1, 0, GETDATE());

      SELECT TOP 1 
        q.QuestionID, q.Title, q.Content, q.CreatedAt, q.IsClosed,
        u.FullName
      FROM Question q
      INNER JOIN [User] u ON q.UserID = u.UserID
      WHERE q.UserID = @UserID
      ORDER BY q.QuestionID DESC;
    `);

  // ✅ Thêm dòng này để an toàn
  if (!result.recordset || result.recordset.length === 0) {
    console.error("❌ Không tìm thấy bản ghi mới của user:", userId);
    return null;
  }

  return result.recordset[0];
};

// 🟢 Tạo câu trả lời mới
module.exports.createAnswer = async (userId, questionId, content) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("QuestionID", sql.Int, questionId)
    .input("UserID", sql.Int, userId)
    .input("Content", sql.NVarChar, content).query(`
      DECLARE @NewAnswer TABLE (
        AnswerID INT,
        QuestionID INT,
        UserID INT,
        Content NVARCHAR(MAX),
        CreatedAt DATETIME,
        IsAccepted BIT
      );

      INSERT INTO Answer (QuestionID, UserID, Content, IsAccepted, IsActive, IsDelete, CreatedAt)
      OUTPUT INSERTED.AnswerID, INSERTED.QuestionID, INSERTED.UserID, INSERTED.Content, INSERTED.CreatedAt, INSERTED.IsAccepted
      INTO @NewAnswer
      VALUES (@QuestionID, @UserID, @Content, 0, 1, 0, GETDATE());

      SELECT 
        a.AnswerID,
        a.QuestionID,
        a.Content,
        a.CreatedAt,
        a.IsAccepted,
        u.FullName,
        u.Avatar
      FROM @NewAnswer a
      JOIN [User] u ON a.UserID = u.UserID;
    `);

  return result.recordset[0];
};

// 🟢 Đánh dấu câu trả lời hay nhất
module.exports.acceptBestAnswer = async (answerId) => {
  const pool = await database.connect();

  // Bỏ đánh dấu các câu trả lời khác cùng câu hỏi
  await pool.request().input("AnswerID", sql.Int, answerId).query(`
      UPDATE Answer SET IsAccepted = 0 
      WHERE QuestionID = (SELECT QuestionID FROM Answer WHERE AnswerID = @AnswerID)
    `);

  // Đánh dấu câu trả lời này là hay nhất
  await pool.request().input("AnswerID", sql.Int, answerId).query(`
      UPDATE Answer SET IsAccepted = 1 WHERE AnswerID = @AnswerID;
      UPDATE Question 
      SET IsClosed = 1 
      WHERE QuestionID = (SELECT QuestionID FROM Answer WHERE AnswerID = @AnswerID);
    `);
  return true;
};

// 🟢 Xóa mềm & khôi phục câu hỏi
module.exports.softDeleteQuestion = async (questionId) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("QuestionID", sql.Int, questionId)
    .query(`UPDATE Question SET IsDelete = 1 WHERE QuestionID = @QuestionID`);
  return true;
};

module.exports.restoreQuestion = async (questionId) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("QuestionID", sql.Int, questionId)
    .query(`UPDATE Question SET IsDelete = 0 WHERE QuestionID = @QuestionID`);
  return true;
};
module.exports.searchQuestionsByTitle = async (keyword) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("keyword", sql.NVarChar, `%${keyword}%`)
    .query(`
      SELECT 
        q.QuestionID,
        q.Title,
        q.Content,
        q.CreatedAt,
        u.FullName AS Username,
        u.Avatar,
        COUNT(a.AnswerID) AS AnswerCount
      FROM Question q
      INNER JOIN [User] u ON q.UserID = u.UserID
      LEFT JOIN Answer a ON a.QuestionID = q.QuestionID
      WHERE q.Title LIKE @keyword AND q.IsDelete = 0
      GROUP BY q.QuestionID, q.Title, q.Content, q.CreatedAt, u.FullName, u.Avatar
      ORDER BY q.CreatedAt DESC;
    `);

  return result.recordset;
};
