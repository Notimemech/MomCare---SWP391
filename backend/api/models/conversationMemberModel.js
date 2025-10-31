const sql = require("mssql");
const database = require("../config/database");

// Thêm user vào conversation
module.exports.addMember = async (conversationId, userId, role = 'member') => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("ConversationID", sql.Int, conversationId)
    .input("UserID", sql.Int, userId)
    .input("Role", sql.NVarChar, role)
    .query(`
      INSERT INTO ConversationMember (ConversationID, UserID, Role)
      OUTPUT INSERTED.*
      VALUES (@ConversationID, @UserID, @Role)
    `);
  return result.recordset[0];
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

// Lấy danh sách tất cả thành viên có role là Mom
module.exports.getAllMom = async () => {
  const pool = await database.connect();
  const result = await pool.request().query(`
    SELECT *
    FROM [User] u
    INNER JOIN Role r ON u.RoleID = r.RoleID
    LEFT JOIN ConversationMember cm ON u.UserID = cm.UserID
    INNER JOIN Conversation c ON cm.ConversationID = c.ConversationID
    WHERE r.RoleName = 'Mom' AND c.Type = 'private'
  `);

  return result.recordset;
};

// Lấy danh sách tất cả group
module.exports.getAllGroup = async () => {
  const pool = await database.connect();
  const result = await pool.request().query(`
    SELECT *
    FROM Conversation c
    WHERE c.Type = 'group' AND c.IsDelete = 0
  `);

  return result.recordset;
};

// Lấy chi tiết group
module.exports.getGroupDetail = async (groupId) => {
  const pool = await database.connect();
  const result = await pool.request()
  .input("ConversationID", sql.Int, groupId)
  .query(`
    SELECT *
    FROM Conversation c
    WHERE c.Type = 'group' AND c.ConversationID = @ConversationID AND c.IsDelete = 0
  `);

  return result.recordset;
};

// Sửa group
module.exports.updateGroup = async (groupId, name, desc, image) => {
  const pool = await database.connect();
  await pool.request()
    .input("ConversationID", sql.Int, groupId)
    .input("Name", sql.NVarChar(255), name || null)
    .input("Description", sql.NVarChar(sql.MAX), desc || null)
    .input("Image", sql.NVarChar(500), image || null)
    .query(`UPDATE Conversation SET Name=@Name, Description=@Description, Image=@Image WHERE ConversationID = @ConversationID`);

  return { success: true };
};

// Xóa group
module.exports.deleteGroup = async (groupId) => {
  const pool = await database.connect();
  await pool.request()
    .input("ConversationID", sql.Int, groupId)
    .query(`UPDATE Conversation SET IsDelete = 1 WHERE ConversationID = @ConversationID`);

  return { success: true };
};

// Lấy tin nhắn mới nhất
module.exports.getLatestMessage = async (userId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT TOP 1 m.Content, m.CreatedAt
      FROM Message as m
      INNER JOIN Conversation c ON m.ConversationID = c.ConversationID
      WHERE m.UserID = @UserID and c.Type = 'private'
      ORDER BY m.CreatedAt DESC
  `);

  return result.recordset[0] || null;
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
