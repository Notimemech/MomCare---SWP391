const sql = require("mssql");
const database = require("../config/database");

// Tạo conversation mới
module.exports.createConversation = async (name, type = 'private', desc, image) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("Name", sql.NVarChar(255), name || null)
    .input("Type", sql.NVarChar(20), type)
    .input("Description", sql.NVarChar(sql.MAX), desc || null)
    .input("Image", sql.NVarChar(500), image || null)
    .query(`
      INSERT INTO Conversation (Name, Type, Description, Image)
      VALUES (@Name, @Type, @Description, @Image);
      SELECT SCOPE_IDENTITY() AS ConversationID;
    `);
  return result.recordset[0];
};

// Lấy conversation theo userId trong chat 1-1
module.exports.getConversationByUserIdPrivate = async (userId, type = 'private') => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .input("Type", sql.NVarChar(20), type)
    .query(`
      SELECT *
      FROM [User] u
      LEFT JOIN ConversationMember cm ON u.UserID = cm.UserID
      LEFT JOIN Conversation c ON cm.ConversationID = c.ConversationID
      WHERE u.UserID = @UserID AND c.Type = @Type
      `);
  return result.recordset[0];
};

// Lấy conversation theo userId trong group
module.exports.getConversationByUserIdGroup = async (userId, groupId, type = 'private') => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .input("ConversationID", sql.Int, groupId)
    .input("Type", sql.NVarChar(20), type)
    .query(`
      SELECT *
      FROM [User] u
      LEFT JOIN ConversationMember cm ON u.UserID = cm.UserID
      LEFT JOIN Conversation c ON cm.ConversationID = c.ConversationID
      WHERE u.UserID = @UserID AND c.Type = @Type AND c.ConversationID = @ConversationID
      `);
  return result.recordset[0];
};