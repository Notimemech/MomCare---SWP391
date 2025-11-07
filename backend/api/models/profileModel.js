const sql = require("mssql");
const database = require("../config/database");

//  Tạo mới profile 
module.exports.createProfile = async (data) => {
  const pool = await database.connect();
  const { UserID, PregnancyStartDate, DueDate, CurrentStage } = data;

  const result = await pool.request()
    .input("UserID", sql.Int, UserID)
    .input("PregnancyStartDate", sql.Date, PregnancyStartDate)
    .input("DueDate", sql.Date, DueDate || null)
    .input("CurrentStage", sql.NVarChar(100), CurrentStage || null)
    .query(`
      INSERT INTO Profile (UserID, PregnancyStartDate, DueDate, CurrentStage)
      OUTPUT INSERTED.*
      VALUES (@UserID, @PregnancyStartDate, @DueDate, @CurrentStage)
    `);

  return result.recordset[0];
};

//  Lấy danh sách tất cả profile của 1 user
module.exports.getProfilesByUser = async (userId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT * FROM Profile
      WHERE UserID = @UserID
      ORDER BY PregnancyStartDate DESC
    `);
  return result.recordset;
};

//  Lấy progile mới nhất của 1 user
module.exports.getLatestProfile = async (userId) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT TOP 1 * FROM Profile
      WHERE UserID = @UserID
      ORDER BY ProfileID DESC
    `);
  return result.recordset;
};
