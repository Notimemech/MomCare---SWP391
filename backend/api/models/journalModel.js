const sql = require("mssql");
const database = require("../config/database");

//  Lấy danh sách journal theo UserID
module.exports.getJournalByUser = async (userId) => {
  const pool = await database.connect();
  const result = await pool.request().input("UserID", sql.Int, userId).query(`
      SELECT TOP 7 *
      FROM Journal
      WHERE UserID = @UserID
      ORDER BY CreatedAt DESC
    `);
  return result.recordset;
};

// Tạo bản ghi mới
module.exports.createJournal = async (data) => {
  const pool = await database.connect();
  const { UserID, Symptoms, Mood, Weight, KickCount } = data;

  const result = await pool
    .request()
    .input("UserID", sql.Int, UserID)
    .input("Symptoms", sql.NVarChar(255), Symptoms)
    .input("Mood", sql.NVarChar(255), Mood)
    .input("Weight", sql.Float, Weight)
    .input("KickCount", sql.Int, KickCount).query(`
      INSERT INTO Journal (UserID, Symptoms, Mood, Weight, KickCount, CreatedAt)
      OUTPUT INSERTED.*
      VALUES (@UserID, @Symptoms, @Mood, @Weight, @KickCount, GETDATE())
    `);

  return result.recordset[0];
};
module.exports.deleteJournal = async (journalId) => {
  const pool = await database.connect();
  const result = await pool.request().input("UserID", sql.Int, userId).query(`
      SELECT * 
      FROM Journal 
      WHERE UserID = @UserID
      ORDER BY CreatedAt DESC
    `);

  return result.recordset;
};

//  Tạo mới hoặc cập nhật KickCount trong ngày
module.exports.createOrUpdateJournal = async (data) => {
  const pool = await database.connect();
  const { UserID, KickCount } = data;

  //  Kiểm tra xem đã có bản ghi hôm nay chưa
  const check = await pool.request().input("UserID", sql.Int, UserID).query(`
  SELECT TOP 1 * 
  FROM Journal 
  WHERE UserID = @UserID
  AND DATEDIFF(MINUTE, CreatedAt, GETDATE()) <= 1 
  ORDER BY CreatedAt DESC
`);

  //AND CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE) để kiểm tra theo ngày

  //  Nếu có bản ghi hôm nay → tăng KickCount
  if (check.recordset.length > 0) {
    const existing = check.recordset[0];
    const newCount = (existing.KickCount || 0) + KickCount; // an toàn hơn

    await pool
      .request()
      .input("JournalID", sql.Int, existing.JournalID)
      .input("KickCount", sql.Int, newCount).query(`
        UPDATE Journal
        SET KickCount = @KickCount
        WHERE JournalID = @JournalID
      `);

    return { ...existing, KickCount: newCount, updated: true };
  }

  //  Nếu chưa có → tạo bản ghi mới
  const result = await pool
    .request()
    .input("UserID", sql.Int, UserID)
    .input("KickCount", sql.Int, KickCount).query(`
      INSERT INTO Journal (UserID,  KickCount, CreatedAt)
      OUTPUT INSERTED.*
      VALUES (@UserID, @KickCount, GETDATE())
    `);

  return result.recordset[0];
};

module.exports.updateTodayJournal = async (data) => {
  const pool = await database.connect();
  const { UserID, Symptoms, Mood, Weight } = data;

  // Lấy bản ghi mới nhất trong ngày
  const result = await pool
    .request()
    .input("UserID", sql.Int, UserID)
    .input("Symptoms", sql.NVarChar(255), Symptoms)
    .input("Mood", sql.NVarChar(255), Mood)
    .input("Weight", sql.Float, Weight).query(`
      UPDATE Journal
      SET 
        Symptoms = @Symptoms,
        Mood = @Mood,
        Weight = @Weight
      WHERE UserID = @UserID
        AND CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
        AND JournalID = (
          SELECT TOP 1 JournalID FROM Journal
          WHERE UserID = @UserID
          ORDER BY CreatedAt DESC
        )
      SELECT TOP 1 * FROM Journal WHERE UserID = @UserID ORDER BY CreatedAt DESC;
    `);

  return result.recordset[0];
};
