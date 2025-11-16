const sql = require("mssql");
const database = require("../config/database");

// Lấy tất cả ConversationModel
module.exports.getAllConversations = async () => {
  const pool = await database.connect();
  const result = await pool.request().query("SELECT * FROM [ConversationModel]");
  return result.recordset;
};

// Lấy chi tiết ConversationModel theo ID
module.exports.getConversationById = async (ConversationModelID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ConversationModelID", sql.BigInt, ConversationModelID)
    .query("SELECT * FROM [ConversationModel] WHERE ConversationModelID = @ConversationModelID");
  return result.recordset[0];
};

// Tạo mới ConversationModel
module.exports.createConversation = async (data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("Name", sql.NVarChar(sql.MAX), data.Name)
    .input("CreateAt", sql.DateTime, data.CreateAt || new Date())
    .query(`
      INSERT INTO [ConversationModel] (Name, CreateAt)
      VALUES (@Name, @CreateAt);
      SELECT SCOPE_IDENTITY() AS id;
    `);
  // Trả về id mới tạo
  return result.recordset && result.recordset[0] ? result.recordset[0].id : null;
};

// Cập nhật ConversationModel
module.exports.updateConversation = async (ConversationModelID, data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ConversationModelID", sql.BigInt, ConversationModelID)
    .input("Name", sql.NVarChar(sql.MAX), data.Name)
    .query(`UPDATE [ConversationModel] SET Name=@Name WHERE ConversationModelID=@ConversationModelID`);
  return result.rowsAffected;
};

// Xóa ConversationModel
module.exports.deleteConversation = async (ConversationModelID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ConversationModelID", sql.BigInt, ConversationModelID)
    .query("DELETE FROM [ConversationModel] WHERE ConversationModelID=@ConversationModelID");
  return result.rowsAffected;
};
