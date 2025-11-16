const sql = require("mssql");
const database = require("../config/database");

// Lấy tất cả lịch tiêm
module.exports.getAllSchedules = async () => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .query("SELECT * FROM VaccineSchedule WHERE IsDelete = 0 ORDER BY ScheduleID DESC");
  return result.recordset;
};

// Lấy 1 lịch tiêm theo ID
module.exports.getScheduleById = async (id) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ScheduleID", id)
    .query("SELECT * FROM VaccineSchedule WHERE ScheduleID = @ScheduleID AND IsDelete = 0");
  return result.recordset[0];
};

// Thêm mới lịch tiêm
module.exports.createSchedule = async (data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("VaccineID", sql.Int, data.VaccineID)
    .input("TargetGroup", sql.NVarChar(20), data.TargetGroup)
    .input("AgeInWeeks", sql.Int, data.AgeInWeeks)
    .input("AgeInMonths", sql.Int, data.AgeInMonths)
    .input("TotalDose", sql.Int, data.TotalDose)
    .input("DoseNumber", sql.Int, data.DoseNumber)
    .input("SuggestedDateDays", sql.Int, data.SuggestedDateDays)
    .query(`
      INSERT INTO VaccineSchedule (VaccineID, TargetGroup, AgeInWeeks, AgeInMonths, TotalDose, DoseNumber, SuggestedDateDays)
      VALUES (@VaccineID, @TargetGroup, @AgeInWeeks, @AgeInMonths, @TotalDose, @DoseNumber, @SuggestedDateDays);
      SELECT SCOPE_IDENTITY() AS ScheduleID;
    `);

  return result.recordset[0];
};

// Cập nhật lịch tiêm
module.exports.updateSchedule = async (id, data) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("ScheduleID", id)
    .input("VaccineID", data.VaccineID)
    .input("TargetGroup", data.TargetGroup)
    .input("AgeInWeeks", data.AgeInWeeks)
    .input("AgeInMonths", data.AgeInMonths)
    .input("TotalDose", data.TotalDose)
    .input("DoseNumber", data.DoseNumber)
    .input("SuggestedDateDays", data.SuggestedDateDays)
    .query(`
      UPDATE VaccineSchedule
      SET VaccineID = @VaccineID,
          TargetGroup = @TargetGroup,
          AgeInWeeks = @AgeInWeeks,
          AgeInMonths = @AgeInMonths,
          TotalDose = @TotalDose,
          DoseNumber = @DoseNumber,
          SuggestedDateDays = @SuggestedDateDays
      WHERE ScheduleID = @ScheduleID;
    `);
};

// Xóa lịch tiêm
module.exports.deleteSchedule = async (id) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("ScheduleID", id)
    .query("UPDATE VaccineSchedule SET IsDelete = 1 WHERE ScheduleID = @ScheduleID");
};