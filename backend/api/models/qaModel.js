const sql = require("mssql");
const database = require("../config/database");

// 🟢 Lấy danh sách câu hỏi (phân trang + tìm kiếm + lọc chuyên khoa)
module.exports.getQuestions = async () => {
  const pool = await database.connect();

  const result = await pool.request().query(`
    SELECT 
      q.QuestionID,
      q.Title,
      q.Content,
      q.CreatedAt,
      q.IsClosed,
      u.Username,       -- ✅ thay FullName bằng Username
      u.Avatar,         -- ✅ hiển thị Avatar
      COUNT(a.AnswerID) AS AnswerCount
    FROM Question q
    INNER JOIN [User] u ON q.UserID = u.UserID
    LEFT JOIN Answer a ON a.QuestionID = q.QuestionID AND a.IsDelete = 0
    WHERE q.IsDelete = 0
    GROUP BY q.QuestionID, q.Title, q.Content, q.CreatedAt, q.IsClosed, u.Username, u.Avatar
    ORDER BY q.CreatedAt DESC;
  `);

  return result.recordset;
};

// 🟢 Lấy chi tiết câu hỏi + câu trả lời + tổng Like/Dislike
module.exports.getQuestionDetail = async (questionId) => {
  const pool = await database.connect();

  const question = await pool.request().input("QuestionID", sql.Int, questionId)
    .query(`
    SELECT 
      q.QuestionID,
      q.Title,
      q.Content,
      q.CreatedAt,
      q.IsClosed,
      q.IsDelete,
      u.FullName,
      u.Avatar
    FROM Question q
    INNER JOIN [User] u ON q.UserID = u.UserID
    WHERE q.QuestionID = @QuestionID AND q.IsDelete = 0
  `);

  if (question.recordset.length === 0) return null;

  const answers = await pool.request().input("QuestionID", sql.Int, questionId)
    .query(`
      SELECT 
        a.AnswerID,
        a.Content,
        a.CreatedAt,
        a.IsAccepted,
        u.FullName,
        u.Avatar, 
        ISNULL(SUM(CASE WHEN ar.ReactionType = 'Like' THEN 1 ELSE 0 END), 0) AS LikeCount,
        ISNULL(SUM(CASE WHEN ar.ReactionType = 'Dislike' THEN 1 ELSE 0 END), 0) AS DislikeCount
      FROM Answer a
      INNER JOIN [User] u ON a.UserID = u.UserID
      LEFT JOIN AnswerReaction ar ON a.AnswerID = ar.AnswerID
      WHERE a.QuestionID = @QuestionID AND a.IsDelete = 0
      GROUP BY a.AnswerID, a.Content, a.CreatedAt, a.IsAccepted, u.FullName,u.Avatar
      ORDER BY a.CreatedAt ASC
    `);

  return {
    question: question.recordset[0],
    answers: answers.recordset,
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

// 🟢 Like / Dislike câu trả lời
module.exports.reactAnswer = async (answerId, userId, reactionType) => {
  const pool = await database.connect();

  const existing = await pool
    .request()
    .input("AnswerID", sql.Int, answerId)
    .input("UserID", sql.Int, userId)
    .query(
      `SELECT * FROM AnswerReaction WHERE AnswerID = @AnswerID AND UserID = @UserID`
    );

  if (existing.recordset.length > 0) {
    await pool
      .request()
      .input("AnswerID", sql.Int, answerId)
      .input("UserID", sql.Int, userId)
      .input("ReactionType", sql.NVarChar, reactionType)
      .query(
        `UPDATE AnswerReaction SET ReactionType = @ReactionType WHERE AnswerID = @AnswerID AND UserID = @UserID`
      );
  } else {
    await pool
      .request()
      .input("AnswerID", sql.Int, answerId)
      .input("UserID", sql.Int, userId)
      .input("ReactionType", sql.NVarChar, reactionType)
      .query(
        `INSERT INTO AnswerReaction (AnswerID, UserID, ReactionType) VALUES (@AnswerID, @UserID, @ReactionType)`
      );
  }
  return true;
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
