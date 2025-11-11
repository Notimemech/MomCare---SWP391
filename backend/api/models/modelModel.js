const sql = require("mssql");
const database = require("../config/database");

// Lấy tất cả Model
module.exports.getAllModels = async () => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .query("SELECT * FROM [Models]");
  return result.recordset;
};

// Lấy chi tiết Model theo ID
module.exports.getModelById = async (ModelID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ModelID", sql.BigInt, ModelID) // 'bigint' trong SQL
    .query("SELECT * FROM [Models] WHERE ModelID = @ModelID");
  return result.recordset[0];
};

// Tạo mới Model
module.exports.createModel = async (data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ModelName", sql.NVarChar(50), data.ModelName) // NOT NULL
    .input("APIKey", sql.NVarChar(sql.MAX), data.APIKey) // NOT NULL
    .input(
      "Description",
      sql.NVarChar(50),
      data.Description || null // Cho phép NULL
    ).query(`INSERT INTO [Models] 
      (ModelName, APIKey, Description) 
      VALUES (@ModelName, @APIKey, @Description)`);
  return result.rowsAffected;
};

// Cập nhật Model
module.exports.updateModel = async (ModelID, data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ModelID", sql.BigInt, ModelID) // 'bigint' trong SQL
    .input("ModelName", sql.NVarChar(50), data.ModelName)
    .input("APIKey", sql.NVarChar(sql.MAX), data.APIKey)
    .input(
      "Description",
      sql.NVarChar(50),
      data.Description || null // Cho phép NULL
    ).query(`UPDATE [Models] 
      SET ModelName=@ModelName, APIKey=@APIKey, Description=@Description
      WHERE ModelID=@ModelID`);
  return result.rowsAffected;
};

// Xóa Model (IsDelete = 1)
module.exports.deleteModel = async (ModelID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("ModelID", sql.BigInt, ModelID) // 'bigint' trong SQL
    .query("UPDATE [Models] SET IsDelete = 1 WHERE ModelID=@ModelID");
  return result.rowsAffected;
};
