const jwt = require("jsonwebtoken");
const UserModel = require("../models/userModel");
const RoleModel = require("../models/roleModel"); // <-- THÊM IMPORT NÀY

const authMiddleware = async (req, res, next) => {
  try {
    // 1. Lấy token
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ code: 401, message: "Yêu cầu đăng nhập!" });
    }

    // 2. Xác thực token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) {
      return res.status(401).json({ code: 401, message: "Token không hợp lệ!" });
    }

    // 3. Lấy thông tin người dùng
    const user = await UserModel.getUserById(decoded.id);
    if (!user) {
      return res
        .status(401)
        .json({ code: 401, message: "Người dùng không tồn tại!" });
    }

    // --- 4. KIỂM TRA KHÓA TÀI KHOẢN ---
    if (user.BannedUntil) {
      const now = new Date();
      const banExpires = new Date(user.BannedUntil);

      if (banExpires > now) {
        // Nếu BannedUntil là một ngày rất xa, coi như vĩnh viễn
        const isPermanent = banExpires.getFullYear() > 9000;
        const message = isPermanent
          ? "Tài khoản của bạn đã bị khóa vĩnh viễn."
          : `Tài khoản của bạn bị khóa tạm thời đến ${banExpires.toLocaleString(
              "vi-VN"
            )}.`;

        return res.status(403).json({ code: 403, message: message });
      }
    }
    // --- KẾT THÚC KIỂM TRA ---

    // --- 5. LẤY ROLE NAME (CẬP NHẬT) ---
    const role = await RoleModel.getRoleById(user.RoleID);
    if (!role) {
      return res
        .status(403)
        .json({ code: 403, message: "Không thể xác định quyền của người dùng." });
    }

    // --- 6. GÁN THÔNG TIN VÀO REQUEST ---
    req.user = user; // Gán đầy đủ object user
    req.user.RoleName = role.RoleName; // Gán thêm RoleName để middleware checkRole hoạt động

    next();
  } catch (error) {
    console.error("Lỗi Auth Middleware:", error.message);
    return res.status(401).json({ code: 401, message: "Lỗi xác thực." });
  }
};

module.exports = authMiddleware;