const sql = require("mssql");
const database = require("../config/database");

/** Lấy danh sách vaccine (mặc định: all) */
module.exports.getVaccinesFiltered = async (type = "all", sort = "desc") => {
  const pool = await database.connect();

  let whereClause = "";
  if (type === "active") {
    whereClause = "WHERE IsDelete = 0";
  } else if (type === "deleted") {
    whereClause = "WHERE IsDelete = 1";
  }

  const order = (sort || "").toLowerCase() === "asc" ? "ASC" : "DESC";

  const result = await pool.request().query(`
    SELECT 
      VaccineID,
      VaccineName,
      Pathogen,
      Description,
      Benefit,
      Contraindication,
      IsDelete
    FROM Vaccine
    ${whereClause}
    ORDER BY VaccineID ${order}
  `);

  return result.recordset;
};
/** Lấy vaccine theo ID */
module.exports.getVaccineById = async (id) => {
  const pool = await database.connect();
  const result = await pool.request().input("VaccineID", sql.Int, id).query(`
      SELECT 
        VaccineID,
        VaccineName,
        Pathogen,
        Description,
        Benefit,
        Contraindication,
        IsDelete
      FROM Vaccine
      WHERE VaccineID = @VaccineID
    `);

  return result.recordset[0];
};

/** Tạo mới vaccine */
module.exports.createVaccine = async ({
  VaccineName,
  Pathogen,
  Description,
  Benefit,
  Contraindication,
}) => {
  const pool = await database.connect();

  const result = await pool
    .request()
    .input("VaccineName", sql.NVarChar(255), VaccineName)
    .input("Pathogen", sql.NVarChar(255), Pathogen || "")
    .input("Description", sql.NVarChar(sql.MAX), Description || "")
    .input("Benefit", sql.NVarChar(sql.MAX), Benefit || "")
    .input("Contraindication", sql.NVarChar(sql.MAX), Contraindication || "")
    .query(`
      INSERT INTO Vaccine (
        VaccineName, Pathogen, Description, Benefit, Contraindication, IsDelete
      )
      OUTPUT INSERTED.*
      VALUES (
        @VaccineName, @Pathogen, @Description, @Benefit, @Contraindication, 0
      )
    `);

  return result.recordset[0];
};

/** Cập nhật vaccine */
module.exports.updateVaccine = async (
  id,
  { VaccineName, Pathogen, Description, Benefit, Contraindication }
) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("VaccineID", sql.Int, id)
    .input("VaccineName", sql.NVarChar(255), VaccineName)
    .input("Pathogen", sql.NVarChar(255), Pathogen)
    .input("Description", sql.NVarChar(sql.MAX), Description)
    .input("Benefit", sql.NVarChar(sql.MAX), Benefit)
    .input("Contraindication", sql.NVarChar(sql.MAX), Contraindication).query(`
      UPDATE Vaccine
      SET 
        VaccineName = @VaccineName,
        Pathogen = @Pathogen,
        Description = @Description,
        Benefit = @Benefit,
        Contraindication = @Contraindication
      WHERE VaccineID = @VaccineID
    `);

  // Optionally return rowsAffected or updated record
  return { success: true, rowsAffected: result.rowsAffected };
};

/** Xóa mềm vaccine (IsDelete = 1) */
module.exports.deleteVaccine = async (id) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("VaccineID", sql.Int, id)
    .query(`UPDATE Vaccine SET IsDelete = 1 WHERE VaccineID = @VaccineID`);
  return { success: true, rowsAffected: result.rowsAffected };
};

/** Khôi phục vaccine bị xóa */
module.exports.restoreVaccine = async (id) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("VaccineID", sql.Int, id)
    .query(`UPDATE Vaccine SET IsDelete = 0 WHERE VaccineID = @VaccineID`);
  return { success: true, rowsAffected: result.rowsAffected };
};
