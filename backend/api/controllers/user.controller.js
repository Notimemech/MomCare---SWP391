const UserModel = require("../models/userModel");

// [GET] /api/users/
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

// [GET] /api/users/detail/:UserID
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

// [POST] /api/users/register
module.exports.register = async (req, res) => {
  try {
    const existEmail = await UserModel.getUserByEmail(req.body.Email);
    const existUsername = await UserModel.getUserByUsername(req.body.Username);

    if (existEmail) {
      return res.json({
        code: "error",
        message: "Email đã tồn tại trong hệ thống!"
      });
    }

    if (existUsername) {
      return res.json({
        code: "error",
        message: "Username đã tồn tại trong hệ thống!"
      });
    }

    await UserModel.createUser(req.body);

    return res.json({
      code: "success",
      message: "Đăng ký thành công!"
    });
  } catch (error) {
    return res.json({
      code: "error",
      message: "Có lỗi xảy ra khi đăng ký!"
    });
  }
};

// [POST] /api/users/login
module.exports.login = async (req, res) => {
  try {
    const { Username, Password } = req.body;

    const existUsername = await UserModel.getUserByUsername(Username);
    console.log(existUsername);
    

    if (!existUsername) {
      return res.json({
        code: "error",
        message: "Username không tồn tại trong hệ thống!"
      });
    }

    if (existUsername.Password != Password) {
      return res.json({
        code: "error",
        message: "Mật khẩu không đúng!"
      });
    }

    return res.json({
      code: "success",
      message: "Đăng nhập thành công!"
    });

  } catch (error) {
    return res.json({
      code: "error",
      message: "Có lỗi xảy ra khi đăng nhập!"
    });
  }
};

// [PUT] /api/users/updateinfor/:UserID
module.exports.update = async (req, res) => {
  try {
    await UserModel.updateUser(req.params.UserID, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 404, message: "Cập nhật thất bại!" });
  }
};

// [PUT] /api/users/updateinfor/:UserID
module.exports.updateinfor = async (req, res) => {
  try {
    await UserModel.updateUserInfor(req.params.UserID, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 404, message: "Cập nhật thất bại!" });
  }
};

// [PUT] /api/users/updaterole/:UserID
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

// [DELETE] /api/users/delete/:UserID
module.exports.delete = async (req, res) => {
  try {
    await UserModel.deleteUser(req.params.UserID);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (error) {
    console.error(error);
    return res.json({ code: 404, message: "Xóa thất bại!" });
  }
};