// backend/models/qaModel.js
const sql = require("mssql");
const database = require("../config/database");

// Lấy danh sách câu hỏi (phân trang + sort)
module.exports.getQuestions = async (page = 1, limit = 10, sort = "newest") => {
  const offset = (page - 1) * limit;
  const pool = await database.connect();

  const orderBy =
    sort === "mostAnswered" ? "AnswerCount DESC" : "q.CreatedAt DESC";

  // Sử dụng CTE để đếm answer và phân trang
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
          q.IsClosed,
          u.Username,
          u.Avatar,
          COUNT(a.AnswerID) AS AnswerCount
        FROM Question q
        INNER JOIN [User] u ON q.UserID = u.UserID
        LEFT JOIN Answer a ON a.QuestionID = q.QuestionID
        GROUP BY q.QuestionID, q.Title, q.Content, q.CreatedAt, q.IsClosed, u.Username, u.Avatar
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

// Lấy chi tiết câu hỏi + câu trả lời (trả Username & Role, highlight theo Role)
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
        u.Username,
        u.Avatar
      FROM Question q
      INNER JOIN [User] u ON q.UserID = u.UserID
      WHERE q.QuestionID = @QuestionID
    `);

  if (!question.recordset || question.recordset.length === 0) return null;

  const answers = await pool.request().input("QuestionID", sql.Int, questionId)
    .query(`
      SELECT 
        a.AnswerID,
        a.QuestionID,
        a.Content,
        a.CreatedAt,
        u.Username,
        u.Avatar,
        u.Role
      FROM Answer a
      INNER JOIN [User] u ON a.UserID = u.UserID
      WHERE a.QuestionID = @QuestionID
      ORDER BY a.CreatedAt ASC
    `);

  return {
    question: question.recordset[0],
    answers: answers.recordset,
  };
};

// Tạo câu hỏi
module.exports.createQuestion = async (userId, title, content) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("UserID", sql.Int, userId)
    .input("Title", sql.NVarChar, title)
    .input("Content", sql.NVarChar, content).query(`
      INSERT INTO Question (UserID, Title, Content, IsClosed, CreatedAt)
      VALUES (@UserID, @Title, @Content, 0, GETDATE());

      SELECT TOP 1 
        q.QuestionID, q.Title, q.Content, q.CreatedAt, q.IsClosed,
        u.Username, u.Avatar
      FROM Question q
      INNER JOIN [User] u ON q.UserID = u.UserID
      WHERE q.UserID = @UserID
      ORDER BY q.QuestionID DESC;
    `);

  return result.recordset && result.recordset[0] ? result.recordset[0] : null;
};

// Tạo câu trả lời
module.exports.createAnswer = async (userId, questionId, content) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("QuestionID", sql.Int, questionId)
    .input("UserID", sql.Int, userId)
    .input("Content", sql.NVarChar, content).query(`
      INSERT INTO Answer (QuestionID, UserID, Content, CreatedAt)
      VALUES (@QuestionID, @UserID, @Content, GETDATE());

      SELECT TOP 1
        a.AnswerID, a.QuestionID, a.Content, a.CreatedAt,
        u.Username, u.Avatar, u.Role
      FROM Answer a
      INNER JOIN [User] u ON a.UserID = u.UserID
      WHERE a.UserID = @UserID AND a.QuestionID = @QuestionID
      ORDER BY a.AnswerID DESC;
    `);

  return result.recordset && result.recordset[0] ? result.recordset[0] : null;
};
