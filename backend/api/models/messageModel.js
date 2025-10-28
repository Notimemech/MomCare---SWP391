const sql = require("mssql");
const database = require("../config/database");
const conversationModel = require("../models/conversationModel");

// Lấy tất cả message trong 1 conversation
module.exports.getMessagesByConversation = async (conversationId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("ConversationID", sql.Int, conversationId)
    .query(`
      SELECT m.*, u.FullName, u.Avatar
      FROM Message m
      INNER JOIN [User] u ON m.UserID = u.UserID
      WHERE m.ConversationID = @ConversationID AND m.IsDelete = 0
      ORDER BY m.MessageID ASC
    `);
  return result.recordset;
};

// Gửi message mới
module.exports.createMessage = async (userId, conversationId, content, image, date) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .input("ConversationID", sql.Int, conversationId)
    .input("Content", sql.NVarChar(sql.MAX), content)
    .input("Image", sql.NVarChar, image)
    .input("CreatedAt", sql.DateTime, date)
    .query(`
      INSERT INTO Message (UserID, ConversationID, Content, Image, CreatedAt)
      VALUES (@UserID, @ConversationID, @Content, @Image, @CreatedAt);
      SELECT SCOPE_IDENTITY() AS MessageID;
    `);
  return result.recordset[0];
};

// Lấy tất cả tin nhắn giữa 2 người trong cuộc trò chuyện private
module.exports.getPrivateMessagesByUser = async (userId) => {
  const pool = await database.connect();

  // Lấy tin nhắn theo userId là id của thành viên trong cuộc trò chuyện
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT 
        m.MessageID,
        m.ConversationID,
        m.UserID AS SenderID,
        u.FullName AS SenderName,
        m.Content,
        m.CreatedAt,
        m.Image
      FROM Message m
      INNER JOIN Conversation c ON m.ConversationID = c.ConversationID
      INNER JOIN ConversationMember cm ON cm.ConversationID = c.ConversationID
      INNER JOIN [User] u ON m.UserID = u.UserID
      WHERE 
        c.Type = 'private'
        AND cm.UserID = @UserID
        AND m.IsDelete = 0
      ORDER BY m.CreatedAt ASC;
    `);

  return result.recordset;
};

// Xóa message
module.exports.deleteMessage = async (messagesId) => {
  const pool = await database.connect();
  await pool.request()
    .input("MessageID", sql.Int, messagesId)
    .query(`UPDATE Message SET IsDelete = 1 WHERE MessageID = @MessageID`);

  return { success: true };
};