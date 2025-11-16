module.exports = (roleName) => (req, res, next) => {
  const userRole = req.user?.RoleName;

  // Nếu chưa đăng nhập
  if (!userRole) {
    return res.status(401).json({ code: 401, message: "Vui lòng đăng nhập!" });
  }

  // Nếu là Admin thì auto next
  if (userRole === "Admin") {
    return next();
  }

  // Nếu không phải Admin thì phải khớp với role yêu cầu
  if (userRole !== roleName) {
    return res.status(403).json({ code: 403, message: "Không có quyền truy cập!" });
  }

  next();
};
