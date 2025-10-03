const UserModel = require("../models/userModel");

// [GET] /api/user/
module.exports.index = async (req, res) => {
  try {
    const users = await UserModel.getAllUsers();
    return res.json({
      code: 200,
      message: "Thành công!",
      data: users,
    });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [GET] /api/user/detail/:UserID
module.exports.detail = async (req, res) => {
  try {
    const user = await UserModel.getUserById(req.params.UserID);
    if (!user) {
      return res.json({ code: 404, message: "Không tìm thấy!" });
    }
    return res.json({ code: 200, message: "Thành công!", data: user });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [POST] /api/user/create
module.exports.create = async (req, res) => {
  try {
    if (!req.body.RoleID || !req.body.Username || !req.body.Password) {
      return res.json({
        code: 400,
        message: "RoleID, Username, Password là bắt buộc!",
      });
    }
    await UserModel.createUser(req.body);
    return res.json({ code: 200, message: "Thêm thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Thêm thất bại!" });
  }
};

// [PUT] /api/user/update/:UserID
module.exports.update = async (req, res) => {
  try {
    await UserModel.updateUser(req.params.UserID, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Cập nhật thất bại!" });
  }
};

// [DELETE] /api/user/delete/:UserID
module.exports.delete = async (req, res) => {
  try {
    await UserModel.deleteUser(req.params.UserID);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 400, message: "Xóa thất bại!" });
  }
};
