const sql = require("mssql");
const database = require("../config/database");

// Thêm user vào conversation
module.exports.addMember = async (conversationId, userId, role = 'member') => {
  const pool = await database.connect();
  await pool.request()
    .input("ConversationID", sql.Int, conversationId)
    .input("UserID", sql.Int, userId)
    .input("Role", sql.NVarChar, role)
    .query(`
      INSERT INTO ConversationMember (ConversationID, UserID, Role)
      VALUES (@ConversationID, @UserID, @Role)
    `);
  return true;
};

// Lấy danh sách thành viên
module.exports.getMembersByConversation = async (conversationId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("ConversationID", sql.Int, conversationId)
    .query(`
      SELECT cm.*, u.FullName
      FROM ConversationMember cm
      INNER JOIN [User] u ON cm.UserID = u.UserID
      WHERE cm.ConversationID = @ConversationID
    `);
  return result.recordset;
};

// Kiểm tra xem thành viên đã vào cộng đồng chat chưa
module.exports.isMember = async (conversationId, userId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("ConversationID", sql.Int, conversationId)
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT 1 FROM ConversationMember 
      WHERE ConversationID = @ConversationID AND UserID = @UserID
    `);
  return result.recordset.length > 0;
};
