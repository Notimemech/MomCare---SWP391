const sql = require("mssql");
const database = require("../config/database");

// Lấy tất cả message trong 1 conversation
module.exports.getMessagesByConversation = async (conversationId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("ConversationID", sql.Int, conversationId)
    .query(`
      SELECT m.*, u.FullName
      FROM Message m
      INNER JOIN [User] u ON m.UserID = u.UserID
      WHERE m.ConversationID = @ConversationID AND m.IsDelete = 0
      ORDER BY m.MessageID ASC
    `);
  return result.recordset;
};

// Gửi message mới
module.exports.createMessage = async (userId, conversationId, content) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .input("ConversationID", sql.Int, conversationId)
    .input("Content", sql.NVarChar, content)
    .query(`
      INSERT INTO Message (UserID, ConversationID, Content)
      VALUES (@UserID, @ConversationID, @Content);
      SELECT SCOPE_IDENTITY() AS MessageID;
    `);
  return result.recordset[0];
};
