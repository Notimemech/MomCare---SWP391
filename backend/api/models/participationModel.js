const sql = require("mssql");
const database = require("../config/database");

module.exports.getAllParticipations = async () => {
  const pool = await database.connect();
  const result = await pool.request().query("SELECT * FROM [Participation]");
  return result.recordset;
};

module.exports.createParticipation = async (data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ConversationModelID", sql.BigInt, data.ConversationModelID)
    .input("UserID", sql.Int, data.UserID)
    .input("ModelID", sql.BigInt, data.ModelID)
    .query(`INSERT INTO [Participation] 
        (ConversationModelID, UserID, ModelID)
        VALUES (@ConversationModelID, @UserID, @ModelID)`);
  return result.rowsAffected;
};

module.exports.deleteParticipation = async (ConversationModelID, UserID, ModelID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ConversationModelID", sql.BigInt, ConversationModelID)
    .input("UserID", sql.Int, UserID)
    .input("ModelID", sql.BigInt, ModelID)
    .query(`DELETE FROM [Participation] 
            WHERE ConversationModelID=@ConversationModelID 
              AND UserID=@UserID 
              AND ModelID=@ModelID`);
  return result.rowsAffected;
};
