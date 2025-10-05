// backend/api/models/blogModel.js
const sql = require("mssql");
const database = require("../config/database");

// module.exports.getAllBlogs = async () => {
//   const pool = await database.connect();
//   const result = await pool.request().query(`
//     SELECT ContentID, Title, Description, CreatedAt
//     FROM Content
//     WHERE IsDelete = 0 AND IsActive = 1
//     ORDER BY CreatedAt DESC
//   `);
//   return result.recordset;
// };
module.exports.getAllBlogs = async () => {
  const pool = await database.connect();
  const result = await pool.request().query(`
    SELECT ContentID, Title, Description, CreatedAt
    FROM Content
    ORDER BY CreatedAt DESC
  `);
  return result.recordset;
};

module.exports.getBlogById = async (id) => {
  const pool = await database.connect();
  const result = await pool.request().input("ContentID", sql.Int, id).query(`
      SELECT c.ContentID, c.Title, c.Description, c.CreatedAt,
             u.Username AS Author, u.Avatar
      FROM Content c
      LEFT JOIN [User] u ON u.UserID = 1 -- giả định author
      WHERE c.ContentID = @ContentID AND c.IsDelete = 0 AND c.IsActive = 1
    `);
  return result.recordset[0];
};
