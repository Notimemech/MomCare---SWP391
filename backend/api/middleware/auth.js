const jwt = require("jsonwebtoken");
const UserModel = require("../models/userModel"); // <-- Đảm bảo import UserModel
const RoleModel = require("../models/roleModel"); // <-- Đảm bảo import RoleModel

// Sửa: Thêm 'async' vì chúng ta sẽ truy vấn DB
module.exports = async (req, res, next) => {
  // SỬA: Đọc token từ 'req.cookies.token' thay vì header
  const token = req.cookies.token;
  console.log(token);
  

  if (!token) {
    return res.status(401).json({ code: 401, message: "Chưa đăng nhập!" });
  }

  try {
    // 1. Giải mã token để lấy ID
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 2. Lấy thông tin user đầy đủ từ ID
    const user = await UserModel.getUserById(decoded.id);
    if (!user) {
      return res
        .status(401)
        .json({ code: 401, message: "Người dùng không tồn tại!" });
    }

    // 3. Lấy thông tin vai trò (Role)
    const role = await RoleModel.getRoleById(user.RoleID);
    if (!role) {
      return res
        .status(401)
        .json({ code: 401, message: "Vai trò không hợp lệ!" });
    }

    // 4. Gắn thông tin đầy đủ vào req.user (quan trọng nhất là RoleName)
    req.user = {
      id: user.UserID,
      email: user.Email,
      RoleName: role.RoleName, // Tệp role.js cần thông tin này
    };

    next(); // Cho phép request đi tiếp
  } catch (error) {
    // Bắt lỗi nếu token sai hoặc hết hạn
    res.status(401).json({ code: 401, message: "Token không hợp lệ!" });
  }
};