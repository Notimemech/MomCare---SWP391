const jwt = require("jsonwebtoken");
const UserModel = require("../models/userModel");

module.exports.check = async (req, res) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      res.json({
        code: "error",
        message: "Token không hợp lệ!"
      })
      return;
    }

    const decoded = jwt.verify(token, `${process.env.JWT_SECRET}`);
    const { id, username } = decoded;

    const existAccount = await UserModel.getUserByUsername(username);

    if (!existAccount) {
      res.clearCookie("token");
      res.json({
        code: "error",
        message: "Token không hợp lệ!"
      })
      return;
    }

    const infoUser = {
      UserID: existAccount.UserID,
      Username: existAccount.Username,
      Email: existAccount.Email
    };

    res.json({
      code: "success",
      message: "Token hợp lệ!",
      infoUser: infoUser
    })
  } catch (error) {
    res.clearCookie("token");
    res.json({
      code: "error",
      message: "Token không hợp lệ!"
    })
    return;
  }

};

module.exports.logout = async (req, res) => {
  res.clearCookie("token");
  res.json({
    code: "success",
    message: "Đã đăng xuất!"
  })
};