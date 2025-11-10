const sql = require("mssql");
const database = require("../config/database");

// Lấy tất cả danh mục
module.exports.getAllCategories = async () => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .query("SELECT * FROM Category WHERE IsDelete = 0 ORDER BY CategoryID DESC");
  return result.recordset;
};

// Lấy danh mục theo ID
module.exports.getCategoryById = async (id) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("CategoryID", sql.Int, id)
    .query("SELECT * FROM Category WHERE CategoryID = @CategoryID AND IsDelete = 0");
  return result.recordset[0];
};

// Tạo danh mục
module.exports.createCategory = async (category) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("Title", sql.NVarChar, category.Title)
    .input("Description", sql.NVarChar, category.Description || null)
    .input("Image", sql.NVarChar, category.Image || null).query(`
      INSERT INTO Category (Title, [Description], [Image])
      VALUES (@Title, @Description, @Image);
      SELECT SCOPE_IDENTITY() AS CategoryID;
    `);
  return result.recordset[0];
};

// Cập nhật danh mục
module.exports.updateCategory = async (id, category) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("CategoryID", sql.Int, id)
    .input("Title", sql.NVarChar, category.Title)
    .input("Description", sql.NVarChar, category.Description || null)
    .input("Image", sql.NVarChar, category.Image || null).query(`
      UPDATE Category
      SET Title = @Title, [Description] = @Description, [Image] = @Image
      WHERE CategoryID = @CategoryID
    `);
  return true;
};

// Xóa (ẩn mềm)
module.exports.deleteCategory = async (id) => {
  const pool = await database.connect();
  const check = await pool
    .request()
    .input("CategoryID", sql.Int, id)
    .query(
      "SELECT COUNT(*) AS Total FROM Content WHERE CategoryID = @CategoryID AND IsDelete = 0"
    );
  const total = check.recordset[0].Total;
  if (total > 0) {
    return {
      success: false,
      message: "Danh mục này vẫn còn bài viết, không thể xóa",
    };
  }
  await pool
    .request()
    .input("CategoryID", sql.Int, id)
    .query("UPDATE Category SET IsDelete = 1 WHERE CategoryID = @CategoryID");
  return { success: true };
};

// Khôi phục
module.exports.restoreCategory = async (id) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("CategoryID", sql.Int, id)
    .query("UPDATE Category SET IsDelete = 0 WHERE CategoryID = @CategoryID");
  return true;
};
