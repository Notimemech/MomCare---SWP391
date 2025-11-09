const sql = require("mssql");
const database = require("../config/database");

// ===================================================
//  Lấy bản ghi gần nhất (dùng cho frontend load)
// ===================================================
module.exports.getJournalByUser = async (userId) => {
  const pool = await database.connect();

  const result = await pool
    .request()
    .input("UserID", sql.Int, userId)
    .query(`
      SELECT TOP 1 *
      FROM Journal
      WHERE UserID = @UserID
      ORDER BY CreatedAt DESC
    `);

  const latest = result.recordset[0];
  if (!latest) return [];

  const createdAtUTC = new Date(
    new Date(latest.CreatedAt).getTime() - 7 * 60 * 60 * 1000
  );
  const diffSeconds = (Date.now() - createdAtUTC.getTime()) / 1000;

  latest.isExpired = diffSeconds > 7200; // ✅ thêm flag thay vì reset KickCount

  console.log("🧾 [getJournalByUser]");
  console.log("⏰ CreatedAt:", latest.CreatedAt);
  console.log("⚖️ Diff (seconds):", diffSeconds);
  console.log("📘 isExpired:", latest.isExpired);

  return [latest];
};

// ===================================================
//  Tạo mới hoặc cập nhật KickCount trong 2 tiếng gần nhất
// ===================================================
module.exports.createOrUpdateJournal = async (data) => {
  const pool = await database.connect();
  const { UserID, KickCount } = data;

  const check = await pool
    .request()
    .input("UserID", sql.Int, UserID)
    .query(`
      SELECT TOP 1 *
      FROM Journal
      WHERE UserID = @UserID
      AND DATEDIFF(SECOND, CreatedAt, GETDATE()) <= 7200
      ORDER BY CreatedAt DESC
    `);

  if (check.recordset.length > 0) {
    const existing = check.recordset[0];
    const newCount = (existing.KickCount || 0) + KickCount;

    await pool
      .request()
      .input("JournalID", sql.Int, existing.JournalID)
      .input("KickCount", sql.Int, newCount)
      .query(`
        UPDATE Journal
        SET KickCount = @KickCount
        WHERE JournalID = @JournalID
      `);

    return { ...existing, KickCount: newCount, CreatedAt: existing.CreatedAt };
  }

  // ✅ Tạo bản ghi mới khi quá 2 tiếng
  const result = await pool
    .request()
    .input("UserID", sql.Int, UserID)
    .input("KickCount", sql.Int, KickCount)
    .query(`
      INSERT INTO Journal (UserID, KickCount, CreatedAt)
      OUTPUT INSERTED.*
      VALUES (@UserID, @KickCount, GETDATE())
    `);

  return result.recordset[0];
};
