const sql = require("mssql");
const database = require("../config/database");

/**
 * Lấy danh sách vaccine (có thể lọc & sắp xếp)
 */
module.exports.getVaccinesFiltered = async (type = "all", sort = "desc") => {
  const pool = await database.connect();
  const request = pool.request();

  let query = `
    SELECT 
      v.VaccineID,
      v.VaccineName,
      v.Pathogen,
      v.Description,
      v.Benefit,
      v.Contraindication,
      v.Type,
      v.TotalDose
    FROM Vaccine v
    WHERE 1 = 1
  `;

  // Lọc theo Type (nếu có)
  if (type && type !== "all") {
    query += ` AND v.Type = @type `;
    request.input("type", sql.NVarChar(100), type);
  }

  // Sắp xếp
  const order = sort === "asc" ? "ASC" : "DESC";
  query += ` ORDER BY v.VaccineID ${order}`;

  const result = await request.query(query);
  return result.recordset;
};

/**
 * Lấy toàn bộ vaccine (fallback cũ)
 */
module.exports.getAllVaccines = async () => {
  const pool = await database.connect();
  const result = await pool.request().query(`
    SELECT 
      v.VaccineID,
      v.VaccineName,
      v.Pathogen,
      v.Description,
      v.Benefit,
      v.Contraindication,
      v.Type,
      v.TotalDose
    FROM Vaccine v
    ORDER BY v.VaccineID DESC
  `);
  return result.recordset;
};

/**
 * Lấy chi tiết 1 vaccine
 */
module.exports.getVaccineById = async (id) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("VaccineID", sql.Int, id)
    .query(`
      SELECT 
        v.VaccineID,
        v.VaccineName,
        v.Pathogen,
        v.Description,
        v.Benefit,
        v.Contraindication,
        v.Type,
        v.TotalDose
      FROM Vaccine v
      WHERE v.VaccineID = @VaccineID
    `);

  return result.recordset[0];
};

/**
 * Thêm vaccine mới
 */
module.exports.createVaccine = async ({
  VaccineName,
  Pathogen,
  Description,
  Benefit,
  Contraindication,
  Type,
  TotalDose,
}) => {
  const pool = await database.connect();

  const query = `
    INSERT INTO Vaccine (
      VaccineName, 
      Pathogen, 
      Description, 
      Benefit, 
      Contraindication, 
      Type, 
      TotalDose
    )
    OUTPUT INSERTED.*
    VALUES (
      @VaccineName, 
      @Pathogen, 
      @Description, 
      @Benefit, 
      @Contraindication, 
      @Type, 
      @TotalDose
    )
  `;

  const result = await pool
    .request()
    .input("VaccineName", sql.NVarChar(255), VaccineName)
    .input("Pathogen", sql.NVarChar(255), Pathogen || "")
    .input("Description", sql.NVarChar(sql.MAX), Description || "")
    .input("Benefit", sql.NVarChar(sql.MAX), Benefit || "")
    .input("Contraindication", sql.NVarChar(sql.MAX), Contraindication || "")
    .input("Type", sql.NVarChar(100), Type || "Tùy chọn")
    .input("TotalDose", sql.Int, TotalDose || 1)
    .query(query);

  return result.recordset[0];
};

/**
 * Cập nhật vaccine
 */
module.exports.updateVaccine = async (
  id,
  { VaccineName, Pathogen, Description, Benefit, Contraindication, Type, TotalDose }
) => {
  const pool = await database.connect();
  const request = pool.request();

  request.input("VaccineID", sql.Int, id);
  request.input("VaccineName", sql.NVarChar(255), VaccineName);
  request.input("Pathogen", sql.NVarChar(255), Pathogen);
  request.input("Description", sql.NVarChar(sql.MAX), Description);
  request.input("Benefit", sql.NVarChar(sql.MAX), Benefit);
  request.input("Contraindication", sql.NVarChar(sql.MAX), Contraindication);
  request.input("Type", sql.NVarChar(100), Type);
  request.input("TotalDose", sql.Int, TotalDose);

  const query = `
    UPDATE Vaccine
    SET 
      VaccineName = @VaccineName,
      Pathogen = @Pathogen,
      Description = @Description,
      Benefit = @Benefit,
      Contraindication = @Contraindication,
      Type = @Type,
      TotalDose = @TotalDose
    WHERE VaccineID = @VaccineID
  `;

  await request.query(query);
  return { success: true };
};

/**
 * Xóa vaccine
 */
module.exports.deleteVaccine = async (id) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("VaccineID", sql.Int, id)
    .query(`DELETE FROM Vaccine WHERE VaccineID = @VaccineID`);
  return { success: true };
};
