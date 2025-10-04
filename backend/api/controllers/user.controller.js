const UserModel = require("../models/userModel");
const jwt = require("jsonwebtoken");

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

    const existAccount = await UserModel.getUserByUsername(Username);

    if (!existAccount) {
      return res.json({
        code: "error",
        message: "Username không tồn tại trong hệ thống!"
      });
    }

    if (existAccount.Password != Password) {
      return res.json({
        code: "error",
        message: "Mật khẩu không đúng!"
      });
    }

    // Tạo JWT
    const token = jwt.sign(
      {
        id: existAccount.id,
        email: existAccount.email,
      },
      `${process.env.JWT_SECRET}`,
      { expiresIn: '1d' } // Token có thời hạn 1 ngày
    );

    // Lưu token vào cookie
    res.cookie("token", token, {
      maxAge: 24 * 60 * 60 * 1000, // Token có hiệu lực trong 1 ngày
      httpOnly: true, // Chỉ cho phép cookie được truy cập bởi server, không thể bị truy cập hoặc thay đổi thông qua JavaScript phía client
      sameSite: "lax", // Cho phép gửi cookie giữa các tên miền
      secure: process.env.NODE_ENV === "production" // true: web có https, false: web không có https -> true thì cookie sẽ chỉ được gửi qua HTTPS (bảo mật hơn)
    });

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