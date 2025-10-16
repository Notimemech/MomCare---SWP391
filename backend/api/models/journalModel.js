const sql = require("mssql");
const database = require("../config/database");

// Lấy danh sách lịch sử kick count của user
module.exports.getJournalByUser = async (userId) => {
    console.log("Fetching journal for UserID:", userId);
  const pool = await database.connect();
  const result = await pool.request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT TOP 7 *
      FROM Journal
      WHERE UserID = 2
      ORDER BY CreatedAt DESC
    `);
  return result.recordset;
};

// Tạo bản ghi mới (khi đủ 10 cú đạp)
module.exports.createJournal = async (data) => {
  const pool = await database.connect();
  const { UserID, Symptoms, Mood, Weight, KickCount } = data;

  const result = await pool.request()
    .input("UserID", sql.Int, UserID)
    .input("Symptoms", sql.NVarChar(255), Symptoms)
    .input("Mood", sql.NVarChar(255), Mood)
    .input("Weight", sql.Float, Weight)
    .input("KickCount", sql.Int, KickCount)
    .query(`
      INSERT INTO Journal (UserID, Symptoms, Mood, Weight, KickCount, CreatedAt)
      OUTPUT INSERTED.*
      VALUES (@UserID, @Symptoms, @Mood, @Weight, @KickCount, GETDATE())
    `);
    
  return result.recordset[0];
};
module.exports.deleteJournal = async (journalId) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("JournalID", sql.Int, journalId)
    .query(`DELETE FROM Journal WHERE JournalID = @JournalID`);

  return result.rowsAffected[0] > 0;
};
