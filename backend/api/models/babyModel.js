const sql = require("mssql");
const database = require("../config/database");

// Lấy danh sách Baby theo userid
module.exports.getBabiesByUserID = async (userId) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("UserID", sql.Int, userId)
    .query("SELECT * FROM Baby WHERE UserID = @UserID AND IsDelete = 0 ORDER BY CreatedAt DESC");
  return result.recordset;
};

// Thêm mới Baby
module.exports.createBaby = async ({ UserID, FullName, Gender, BirthDate }) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("UserID", sql.Int, UserID)
    .input("FullName", sql.NVarChar(255), FullName)
    .input("Gender", sql.NVarChar(10), Gender)
    .input("BirthDate", sql.Date, BirthDate)
    .query(`
        INSERT INTO Baby (UserID, FullName, Gender, BirthDate)
        VALUES (@UserID, @FullName, @Gender, @BirthDate);
        SELECT SCOPE_IDENTITY() AS BabyID;
      `);
  return result.recordset[0];
};

// Xóa Baby
module.exports.deleteBaby = async (babyId) => {
  const pool = await database.connect();
  await pool.request()
    .input("BabyID", sql.Int, babyId)
    .query(`
      UPDATE Baby 
      SET IsDelete = 1 
      WHERE BabyID = @BabyID
    `);
};