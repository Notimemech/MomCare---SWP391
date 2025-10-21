module.exports = (roleName) => (req, res, next) => {
  if (req.user?.RoleName !== roleName) {
    return res.status(403).json({ code: 403, message: "Không có quyền truy cập!" });
  }
  next();
};