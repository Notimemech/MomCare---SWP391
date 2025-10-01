const database = require("../config/database");

// [GET] /api/users/
module.exports.list = async (req, res) => {
  try {
    const pool = await database.connect();
    const data = pool.request().query("SELECT * FROM [User]");
    data.then(result => {
      return res.json({
        code: 200,
        message: "Thành công!",
        users: result
      });
    })

  } catch (error) {
      return res.json({
        code: 400,
        message: "Thất bại!"
      });
  }
};