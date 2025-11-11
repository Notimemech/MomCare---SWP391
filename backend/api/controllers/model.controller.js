const ModelModel = require("../models/modelModel.js");

// [GET] /api/models/
module.exports.index = async (req, res) => {
  try {
    const models = await ModelModel.getAllModels();
    return res.json({
      code: 200,
      message: "Thành công!",
      data: models,
    });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [GET] /api/models/detail/:ModelID
module.exports.detail = async (req, res) => {
  try {
    // Lưu ý: Đảm bảo route của bạn dùng :ModelID
    const model = await ModelModel.getModelById(req.params.id);
    if (!model) {
      return res.json({ code: 404, message: "Không tìm thấy!" });
    }
    return res.json({ code: 200, message: "Thành công!", data: model });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [POST] /api/models/create
module.exports.create = async (req, res) => {
  try {
    if (!req.body.ModelName || !req.body.APIKey) {
      return res.json({
        code: 400,
        message: "ModelName và APIKey là bắt buộc!",
      });
    }
    await ModelModel.createModel(req.body);
    return res.json({ code: 200, message: "Thêm thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Thêm thất bại!" });
  }
};

// [PUT] /api/models/update/:ModelID
module.exports.update = async (req, res) => {
  try {
    // Lưu ý: Đảm bảo route của bạn dùng :ModelID
    await ModelModel.updateModel(req.params.id, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Cập nhật thất bại!" });
  }
};

// [DELETE] /api/models/delete/:ModelID
module.exports.delete = async (req, res) => {
  try {
    // Lưu ý: Đảm bảo route của bạn dùng :ModelID
    await ModelModel.deleteModel(req.params.id);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Xóa thất bại!" });
  }
};

