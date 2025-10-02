const sql = require("mssql");
const database = require("../config/database");

module.exports.getAllCategories = async () => {
  const pool = await database.connect();
  const result = await pool.request().query("SELECT * FROM Category WHERE IsActive = 1 AND IsDelete = 1");
  return result.recordset;
}

module.exports.getCategoryById = async (id) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("CategoryID", sql.Int, id)
    .query("SELECT * FROM Category WHERE CategoryID = @CategoryID AND IsActive = 1 AND IsDelete = 1");
  return result.recordset;
}

module.exports.createCategory = async (category) => {
  const pool = await database.connect();
  const result = await pool.request()
    .input("Title", sql.NVarChar, category.Title)
    .input("Description", sql.NVarChar, category.Description || null)
    .query(`INSERT INTO Category (Title, [Description]) 
            VALUES (@Title, @Description);
            SELECT SCOPE_IDENTITY() AS CategoryID;`);
  return result.recordset[0];
}

module.exports.updateCategory = async (id, category) => {
  const pool = await database.connect();
  await pool.request()
    .input("CategoryID", sql.Int, id)
    .input("Title", sql.NVarChar, category.Title)
    .input("Description", sql.NVarChar, category.Description)
    .input("IsActive", sql.Bit, category.IsActive)
    .query(`UPDATE Category 
            SET Title = @Title, [Description] = @Description, IsActive = @IsActive 
            WHERE CategoryID = @CategoryID`);
  return true;
}

module.exports.deleteCategory = async (id) => {
  const pool = await database.connect();
  await pool.request()
    .input("CategoryID", sql.Int, id)
    .query("UPDATE Category SET IsDelete = 0 WHERE CategoryID = @CategoryID");
  return true;
}