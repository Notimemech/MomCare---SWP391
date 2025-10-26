const sql = require("mssql");
const database = require("../config/database");

// Lấy tất cả lịch sử tiêm theo ID của mẹ
module.exports.getRecordsByMomId = async (id) => {
  const pool = await database.connect();
  const query = `
    WITH Ranked AS (
        SELECT 
            vr.*,
            ROW_NUMBER() OVER (
                PARTITION BY vr.ScheduleID 
                ORDER BY vr.RecordID DESC
            ) AS rn
        FROM VaccinationRecord vr
        WHERE vr.UserID = @UserID
    )
    SELECT *
    FROM Ranked
    WHERE rn = 1
    ORDER BY ScheduleID DESC;
  `;
  const result = await pool.request()
    .input("UserID", sql.Int, id)
    .query(query);
  return result.recordset;
};

// Lấy tất cả lịch sử tiêm theo ID của bé
module.exports.getRecordsByBabyId = async (id) => {
  const pool = await database.connect();
  const query = `
    WITH Ranked AS (
        SELECT 
            vr.*,
            ROW_NUMBER() OVER (
                PARTITION BY vr.ScheduleID 
                ORDER BY vr.RecordID DESC
            ) AS rn
        FROM VaccinationRecord vr
        WHERE vr.BabyID = @BabyID
    )
    SELECT *
    FROM Ranked
    WHERE rn = 1
    ORDER BY ScheduleID DESC;
  `;
  const result = await pool.request()
    .input("BabyID", sql.Int, id)
    .query(query);
  return result.recordset;
};

// Thêm mới lịch sử tiêm
module.exports.createRecord = async (data) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("ScheduleID", sql.Int, data.ScheduleID)
    .input("BabyID", sql.Int, data.BabyID || null)
    .input("UserID", sql.Int, data.UserID || null)
    .input("Status", sql.NVarChar(50), data.Status || "Đã tiêm")
    .input("InjectedDate", sql.Date, data.InjectedDate || null)
    .query(`
        INSERT INTO VaccinationRecord (ScheduleID, BabyID, UserID, Status, InjectedDate)
        OUTPUT INSERTED.*
        VALUES (@ScheduleID, @BabyID, @UserID, @Status, @InjectedDate)
      `);
  return result.recordset[0];
};

// Xóa lịch sử tiêm
module.exports.deleteRecord = async (id) => {
  const pool = await database.connect();
  await pool.request()
    .input("RecordID", sql.Int, id)
    .query("DELETE FROM VaccinationRecord WHERE RecordID = @RecordID");
};