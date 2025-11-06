const sql = require("mssql");
const database = require("../config/database");

module.exports.getAllMessages = async () => {
  const pool = await database.connect();
  const result = await pool.request().query("SELECT * FROM [MessageModel]");
  return result.recordset;
};

module.exports.getMessageById = async (MessageID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("MessageID", sql.BigInt, MessageID)
    .query("SELECT * FROM [MessageModel] WHERE MessageID = @MessageID");
  return result.recordset[0];
};

// Get all messages for a specific conversation, ordered by timestamp
module.exports.getMessagesByConversation = async (ConversationModelID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ConversationModelID", sql.BigInt, ConversationModelID)
    .query(`
      SELECT 
        MessageID,
        UserID,
        ModelID,
        Content,
        MessageType,
        TimeStamp
      FROM [MessageModel]
      WHERE ConversationModelID = @ConversationModelID
      ORDER BY TimeStamp ASC
    `);
  return result.recordset;
};

// Create message with either UserID or ModelID
module.exports.createMessage = async (data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("UserID", sql.Int, data.UserID || null)
    .input("ModelID", sql.BigInt, data.ModelID || null)
    .input("ConversationModelID", sql.BigInt, data.ConversationModelID)
    .input("Content", sql.NVarChar(sql.MAX), data.Content)
    .input("MessageType", sql.NVarChar(50), data.MessageType)
    .input("TimeStamp", sql.DateTime, new Date())
    .query(`
      INSERT INTO [MessageModel]
        (UserID, ModelID, ConversationModelID, [Content], MessageType, TimeStamp)
      VALUES 
        (@UserID, @ModelID, @ConversationModelID, @Content, @MessageType, @TimeStamp)
    `);
  return result.rowsAffected;
};

module.exports.updateMessage = async (MessageID, data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("MessageID", sql.BigInt, MessageID)
    .input("Content", sql.NVarChar(sql.MAX), data.Content)
    .input("MessageType", sql.NVarChar(50), data.MessageType)
    .query(`UPDATE [MessageModel] SET [Content]=@Content, MessageType=@MessageType WHERE MessageID=@MessageID`);
  return result.rowsAffected;
};

module.exports.deleteMessage = async (MessageID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("MessageID", sql.BigInt, MessageID)
    .query("DELETE FROM [MessageModel] WHERE MessageID=@MessageID");
  return result.rowsAffected;
};
