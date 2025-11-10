const sql = require("mssql");
const database = require("../config/database");

/**
 * Lấy danh sách blog có thể lọc và sắp xếp
 */
module.exports.getBlogsFiltered = async (
  category = "all",
  sort = "desc",
  keyword = "",
  includeDeleted = false // thêm tham số này
) => {
  const pool = await database.connect();
  const request = pool.request();

  let query = `
  SELECT 
    c.ContentID, 
    c.Title, 
    c.Description, 
    c.Image, 
    c.CreatedAt,
    c.Type,
    c.IsDelete,     -- ✅ thêm dòng này
    cat.CategoryID,
    cat.Title AS CategoryName
  FROM Content c
  INNER JOIN Category cat ON c.CategoryID = cat.CategoryID
  WHERE c.IsActive = 1
`;

  // Kiểm tra xem có lấy cả bài đã xóa không
  if (!includeDeleted) {
    query += " AND c.IsDelete = 0 ";
  }

  // Lọc theo category nếu có
  if (category && category !== "all") {
    query += ` AND c.CategoryID = @category `;
    request.input("category", sql.Int, parseInt(category, 10));
  }

  // Tìm kiếm theo keyword
  if (keyword && keyword.trim() !== "") {
    query += ` AND c.Title LIKE @keyword `;
    request.input("keyword", sql.NVarChar, `%${keyword}%`);
  }

  // Sắp xếp
  const order = sort === "asc" ? "ASC" : "DESC";
  query += ` ORDER BY c.ContentID ${order}`;

  const result = await request.query(query);
  return result.recordset;
};

/**
 * Lấy toàn bộ blog (fallback cũ)
 */
module.exports.getAllBlogs = async () => {
  const pool = await database.connect();
  const result = await pool.request().query(`
    SELECT 
      c.ContentID, 
      c.Title, 
      c.Description, 
      c.Image, 
      c.CreatedAt,
      cat.CategoryID,
      cat.Title AS CategoryName
    FROM Content c
    INNER JOIN Category cat ON c.CategoryID = cat.CategoryID
    WHERE c.IsDelete = 0 AND c.IsActive = 1
    ORDER BY c.CreatedAt DESC
  `);
  return result.recordset;
};

/**
 * Lấy chi tiết 1 blog
 */
module.exports.getBlogById = async (id) => {
  const pool = await database.connect();
  const result = await pool.request().input("ContentID", sql.Int, id).query(`
      SELECT 
        c.ContentID, 
        c.CategoryID, 
        c.Title, 
        c.Description, 
        c.CreatedAt,
        c.Image,
        cat.Title AS CategoryName
      FROM Content c
      INNER JOIN Category cat ON c.CategoryID = cat.CategoryID
      WHERE c.ContentID = @ContentID AND c.IsDelete = 0 AND c.IsActive = 1
      
    `);
  return result.recordset[0];
};
/**
 * Thêm bài viết mới
 */
module.exports.createBlog = async ({
  Title,
  Description,
  CategoryID,
  Image,
}) => {
  const pool = await database.connect();

  const query = `
    INSERT INTO Content (Title, Type, Description, Image, CategoryID, CreatedAt, IsDelete)
    OUTPUT INSERTED.*
    VALUES (@Title,'Article', @Description, @Image, @CategoryID, GETDATE(), 0)
  `;

  const result = await pool
    .request()
    .input("Title", sql.NVarChar(255), Title)
    .input("Description", sql.NVarChar(sql.MAX), Description || "")
    .input("Image", sql.NVarChar(500), Image)
    .input("CategoryID", sql.Int, CategoryID)
    .query(query);

  return result.recordset[0];
};
/**
 * Cập nhật bài viết
 */
module.exports.updateBlog = async (
  id,
  { Title, Description, CategoryID, Image }
) => {
  const pool = await database.connect();
  const request = pool.request();

  request.input("ContentID", sql.Int, id);
  request.input("Title", sql.NVarChar(255), Title);
  request.input("Image", sql.NVarChar(500), Image);
  request.input("Description", sql.NVarChar(sql.MAX), Description);

  // Lấy CategoryID cũ nếu người dùng không gửi
  let query = `
    UPDATE Content
    SET Title=@Title,
        Description=@Description,
        Image=@Image,
        CategoryID=${CategoryID ? "@CategoryID" : "CategoryID"}
    WHERE ContentID=@ContentID
  `;

  if (CategoryID) {
    request.input("CategoryID", sql.Int, CategoryID);
  }

  await request.query(query);
  return { success: true };
};
/**
 * Xóa mềm bài viết
 */
module.exports.deleteBlog = async (id) => {
  const pool = await database.connect();
  await pool
    .request()
    .input("ContentID", sql.Int, id)
    .query(`UPDATE Content SET IsDelete = 1 WHERE ContentID = @ContentID`);
  return { success: true };
};
