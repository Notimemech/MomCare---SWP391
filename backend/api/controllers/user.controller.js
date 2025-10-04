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
    return res.json({ code: 404, message: "Thất bại!" });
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
    return res.json({ code: 404, message: "Thất bại!" });
  }
};

// [POST] /api/user/create
module.exports.create = async (req, res) => {
  try {
    if (
      !req.body.Username ||
      !req.body.Password ||
      !req.body.Email ||
      !req.body.Phone
    ) {
      return res.json({
        code: 400,
        message: "Username, Password, Email, Phone là bắt buộc!",
      });
    }
    await UserModel.createUser(req.body);
    return res.json({ code: 200, message: "Thêm thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 404, message: "Thêm thất bại!" });
  }
};

// [PUT] /api/user/updateinfor/:UserID
module.exports.update = async (req, res) => {
  try {
    await UserModel.updateUser(req.params.UserID, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 404, message: "Cập nhật thất bại!" });
  }
};

// [PUT] /api/user/updateinfor/:UserID
module.exports.updateinfor = async (req, res) => {
  try {
    await UserModel.updateUserInfor(req.params.UserID, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 404, message: "Cập nhật thất bại!" });
  }
};

// [PUT] /api/user/updaterole/:UserID
module.exports.updaterole = async (req, res) => {
  try {
    if (!req.body.RoleID) {
      return res.json({ code: 400, message: "RoleID là bắt buộc!" });
    }

    const result = await UserModel.updateUserRole(
      req.params.UserID,
      req.body.RoleID
    );

    if (result && result.success === false) {
      return res.status(400).json({ code: 400, message: result.message });
    }

    if (result === 0) {
      return res
        .status(404)
        .json({ code: 404, message: "Không tìm thấy User để cập nhật" });
    }

    return res.status(200).json({ code: 200, message: "Cập nhật thành công!" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ code: 500, message: "Lỗi server!" });
  }
};

// [DELETE] /api/user/delete/:UserID
module.exports.delete = async (req, res) => {
  try {
    await UserModel.deleteUser(req.params.UserID);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 404, message: "Xóa thất bại!" });
  }
};
