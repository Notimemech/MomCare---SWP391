const sql = require("mssql");
const database = require("../config/database");

// Lấy danh sách tất cả conversation theo user
module.exports.getConversationsByUser = async (userId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT c.*
      FROM Conversation c
      INNER JOIN ConversationMember m ON c.ConversationID = m.ConversationID
      WHERE m.UserID = @UserID AND c.IsActive = 1
    `);
  return result.recordset;
};

// Tạo conversation mới
module.exports.createConversation = async (name, type = 'private') => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("Name", sql.NVarChar, name || null)
    .input("Type", sql.NVarChar, type)
    .query(`
      INSERT INTO Conversation (Name, Type)
      VALUES (@Name, @Type);
      SELECT SCOPE_IDENTITY() AS ConversationID;
    `);
  return result.recordset[0];
};

// Lấy conversationID theo userId
module.exports.getConversationByUserId = async (userId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT *
      FROM [User] u
      LEFT JOIN ConversationMember cm ON u.UserID = cm.UserID
      LEFT JOIN Conversation c ON cm.ConversationID = c.ConversationID
      WHERE u.UserID = @UserID AND c.Type = 'private'
      `);
  return result.recordset[0];
};

// Tìm phòng 1-1 giữa 2 user (nếu có)
module.exports.findPrivateConversation = async (user1, user2) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("User1", sql.Int, user1)
    .input("User2", sql.Int, user2)
    .query(`
      SELECT c.*
      FROM Conversation c
      INNER JOIN ConversationMember m1 ON c.ConversationID = m1.ConversationID
      INNER JOIN ConversationMember m2 ON c.ConversationID = m2.ConversationID
      WHERE 
        c.Type = 'private' AND
        m1.UserID = @User1 AND 
        m2.UserID = @User2
    `);

  return result.recordset[0];
};