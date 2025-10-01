const database = require("../config/database");

// [GET] /api/category/
module.exports.list = async (req, res) => {
  try {
    const pool = await database.connect();
    const data = pool.request().query("SELECT * FROM Category");
    data.then(result => {
      return res.json({
        code: 200,
        message: "Thành công!",
        category: result
      });
    })

  } catch (error) {
      return res.json({
        code: 400,
        message: "Thất bại!"
      });
  }
};