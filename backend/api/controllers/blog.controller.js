const BlogModel = require("../models/blogModel");

// [GET] /api/blog/
module.exports.index = async (req, res) => {
  try {
    const pool = await database.connect();

    // Lấy cả bài viết đã xóa và chưa xóa + tên danh mục
    const query = `
      SELECT 
        c.ContentID,
        c.Title,
        c.Description,
        c.Image,
        c.CategoryID,
        c.IsDelete,
        c.CreatedAt,
        cat.Title AS CategoryName
      FROM Content c
      LEFT JOIN Category cat ON c.CategoryID = cat.CategoryID
      ORDER BY c.CreatedAt DESC
    `;

    const result = await pool.request().query(query);

    return res.json({
      code: 200,
      message: "Thành công!",
      data: result.recordset,
    });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};
// [GET] /api/blog/:id
module.exports.detail = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const blog = await BlogModel.getBlogById(id);
    console.log(blog);
    
    return res.json({
      code: 200,
      message: "Thành công!",
      data: blog,
    });
  } catch (error) {
    console.error("Error fetching blog detail:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};

// [POST] /api/blog
module.exports.create = async (req, res) => {
  try {
    const { Title, Description, CategoryID, Image } = req.body;

    if (!Title || !CategoryID) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu thông tin bắt buộc!",
      });
    }

    const newBlog = await BlogModel.createBlog({
      Title,
      Description,
      CategoryID,
      Image
    });

    return res.json({
      code: 200,
      message: "Thêm bài viết thành công!",
      data: newBlog,
    });
  } catch (error) {
    console.error("Error creating blog:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi thêm bài viết!",
      error: error.message,
    });
  }
};

// [PUT] /api/blog/:id
module.exports.update = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { Title, Description, CategoryID, Image, Content } = req.body;

    await BlogModel.updateBlog(id, {
      Title,
      Description,
      CategoryID,
      Image,
      Content,
    });

    return res.json({ code: 200, message: "Cập nhật bài viết thành công!" });
  } catch (error) {
    console.error("Error updating blog:", error);
    return res.status(500).json({ code: 500, message: error.message });
  }
};

// [DELETE] /api/blog/:id
module.exports.remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await BlogModel.deleteBlog(id);
    return res.json({ code: 200, message: "Đã xóa bài viết!" });
  } catch (error) {
    console.error("Error deleting blog:", error);
    return res.status(500).json({ code: 500, message: error.message });
  }
};

// [GET] /api/blog/categories
const database = require("../config/database");
const sql = require("mssql");

module.exports.getCategories = async (req, res) => {
  try {
    const pool = await database.connect();
    const result = await pool.request().query(`
      SELECT CategoryID, Title FROM Category
      WHERE IsDelete = 0 AND IsActive = 1
      ORDER BY CreatedAt DESC
    `);
    return res.json({
      code: 200,
      message: "Thành công!",
      data: result.recordset,
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return res.status(500).json({
      code: 500,
      message: "Không thể tải danh mục!",
      error: error.message,
    });
  }
};

exports.restore = async (req, res) => {
  try {
    const pool = await database.connect();
    const { id } = req.params;
    await pool
      .request()
      .input("ContentID", sql.Int, id)
      .query("UPDATE Content SET IsDelete = 0 WHERE ContentID = @ContentID");
    return res.json({ code: 200, message: "Khôi phục bài viết thành công!" });
  } catch (err) {
    console.error("Error restoring blog:", err);
    return res
      .status(500)
      .json({ code: 500, message: "Lỗi khi khôi phục bài viết" });
  }
};
