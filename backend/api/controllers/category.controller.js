const CategoryModel = require("../models/categoryModel");

// 🧩 [GET] /api/category/
module.exports.index = async (req, res) => {
  try {
    const categories = await CategoryModel.getAllCategories();
    return res.status(200).json({
      code: 200,
      message: "Thành công!",
      data: categories,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: 500,
      message: "Không thể tải danh mục!",
    });
  }
};

// 🧩 [GET] /api/category/detail/:CategoryID
module.exports.detail = async (req, res) => {
  try {
    const id = parseInt(req.params.CategoryID, 10);
    const category = await CategoryModel.getCategoryById(id);
    return res.status(200).json({
      code: 200,
      message: "Thành công!",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      code: 500,
      message: "Không thể tải chi tiết danh mục!",
    });
  }
};

// 🧩 [POST] /api/category/create
module.exports.create = async (req, res) => {
  try {
    const newCategory = await CategoryModel.createCategory(req.body);
    return res.status(200).json({
      code: 200,
      message: "Thêm danh mục thành công!",
      CategoryID: newCategory.CategoryID,
    });
  } catch (error) {
    return res.status(500).json({
      code: 500,
      message: "Không thể thêm danh mục!",
    });
  }
};

// 🧩 [PUT] /api/category/update/:CategoryID
module.exports.update = async (req, res) => {
  try {
    const id = parseInt(req.params.CategoryID, 10);
    await CategoryModel.updateCategory(id, req.body);
    return res.status(200).json({
      code: 200,
      message: "Cập nhật danh mục thành công!",
    });
  } catch (error) {
    return res.status(500).json({
      code: 500,
      message: "Không thể cập nhật danh mục!",
    });
  }
};

// 🧩 [DELETE] /api/category/delete/:CategoryID
module.exports.delete = async (req, res) => {
  try {
    const id = parseInt(req.params.CategoryID || req.params.id, 10);
    const result = await CategoryModel.deleteCategory(id);

    if (!result.success) {
      return res.status(400).json({
        code: 400,
        message: result.message,
      });
    }
    return res.status(200).json({
      code: 200,
      message: "Đã chuyển vào thùng rác!",
    });
  } catch (error) {
    return res.status(500).json({
      code: 500,
      message: "Không thể xóa danh mục!",
    });
  }
};

// 🧩 [PUT] /api/category/restore/:CategoryID
module.exports.restore = async (req, res) => {
  try {
    const id = parseInt(req.params.CategoryID, 10);
    await CategoryModel.restoreCategory(id);
    return res.status(200).json({
      code: 200,
      message: "Khôi phục danh mục thành công!",
    });
  } catch (error) {
    return res.status(500).json({
      code: 500,
      message: "Không thể khôi phục danh mục!",
    });
  }
};
