const BlogModel = require("../models/blogModel");

// [GET] /api/blog/
module.exports.index = async (req, res) => {
  try {
    const blogs = await BlogModel.getAllBlogs();
    return res.json({
      code: 200,
      message: "Thành công!",
      data: blogs,
    });
  } catch (error) {
    return res.json({
      code: 400,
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
    return res.json({
      code: 200,
      message: "Thành công!",
      data: blog,
    });
  } catch (error) {
    return res.json({
      code: 400,
      message: "Thất bại!",
      error: error.message,
    });
  }
};
