// controllers/analytics.controller.js
const sql = require("mssql");
const database = require("../config/database");
const FavoriteModel = require("../models/favoriteModel"); // Model dùng cho top favorite articles

/**
 * [GET] /api/analytics/stats
 * Lấy toàn bộ thống kê cho trang Admin Analytics
 */
module.exports.getAnalyticsStats = async (req, res) => {
  try {
    const pool = await database.connect();

    // =========================
    // 1️⃣ KPI Cards (12 chỉ số)
    // =========================
    const kpiQueries = [
      pool.request().query("SELECT COUNT(*) AS total FROM [User] WHERE IsDelete = 0"), // 1. Tổng người dùng
      pool.request().query("SELECT COUNT(*) AS total FROM [User] WHERE IsDelete = 0 AND CreatedAt >= DATEADD(day, -30, GETDATE())"), // 2. Người dùng mới (30d)
      pool.request().query("SELECT COUNT(*) AS total FROM [CommentReport] WHERE Status = N'Đang xem xét'"), // 3. Báo cáo đang chờ
      pool.request().query("SELECT COUNT(*) AS total FROM [Content] WHERE IsDelete = 0 AND Type = 'Article'"), // 4. Tổng bài viết
      pool.request().query("SELECT COUNT(*) AS total FROM [Question] WHERE IsDelete = 0"), // 5. Tổng câu hỏi
      pool.request().query("SELECT COUNT(*) AS total FROM [Answer] WHERE IsDelete = 0"), // 6. Tổng trả lời
      pool.request().query("SELECT COUNT(*) AS total FROM [Comment] WHERE IsDelete = 0"), // 7. Tổng bình luận
      pool.request().query("SELECT COUNT(*) AS total FROM [Profile]"), // 8. Hồ sơ thai kỳ
      pool.request().query("SELECT COUNT(*) AS total FROM [Baby] WHERE IsDelete = 0"), // 9. Hồ sơ em bé
      pool.request().query("SELECT SUM(KickCount) AS total FROM [Journal]"), // 10. Tổng số lượt đạp
      pool.request().query("SELECT COUNT(*) AS total FROM [VaccinationRecord]"), // 11. Lịch sử tiêm
      pool.request().query("SELECT COUNT(*) AS total FROM [Content] WHERE IsDelete = 0 AND Type = 'Article' AND CreatedAt >= DATEADD(day, -30, GETDATE())"), // 12. Bài viết mới (30d)
    ];

    // =========================
    // 2️⃣ Chart Data
    // =========================

    // Biểu đồ tròn (phân bố người dùng theo vai trò)
    const userRolesQuery = pool.request().query(`
      SELECT r.RoleName, COUNT(u.UserID) AS count 
      FROM [User] u
      JOIN [Role] r ON u.RoleID = r.RoleID
      WHERE u.IsDelete = 0 
      GROUP BY r.RoleName
    `);

    // Biểu đồ đường (Người dùng mới theo ngày - 30 ngày gần nhất)
    const newUsersPerDayQuery = pool.request().query(`
      SELECT 
        CAST(CreatedAt AS DATE) AS date, 
        COUNT(*) AS count 
      FROM [User] 
      WHERE CreatedAt >= DATEADD(day, -30, GETDATE()) AND IsDelete = 0
      GROUP BY CAST(CreatedAt AS DATE)
      ORDER BY date ASC
    `);

    // Biểu đồ cột (Top bài viết được yêu thích)
    const topFavoriteArticlesQuery = FavoriteModel.getTopFavoriteArticles();

    // Thực thi song song toàn bộ query
    const [
      kpiResults,
      userRolesResult,
      newUsersPerDayResult,
      topFavoriteArticlesResult,
    ] = await Promise.all([
      Promise.all(kpiQueries),
      userRolesQuery,
      newUsersPerDayQuery,
      topFavoriteArticlesQuery,
    ]);

    // =========================
    // 3️⃣ Định dạng dữ liệu KPI
    // =========================
    const kpiData = {
      totalUsers: kpiResults[0].recordset[0].total,
      newUsers30d: kpiResults[1].recordset[0].total,
      pendingReports: kpiResults[2].recordset[0].total,
      totalBlogs: kpiResults[3].recordset[0].total,
      totalQuestions: kpiResults[4].recordset[0].total,
      totalAnswers: kpiResults[5].recordset[0].total,
      totalComments: kpiResults[6].recordset[0].total,
      profileCount: kpiResults[7].recordset[0].total,
      babyCount: kpiResults[8].recordset[0].total,
      totalKicks: kpiResults[9].recordset[0].total || 0,
      totalVaccineRecords: kpiResults[10].recordset[0].total,
      newBlogs30d: kpiResults[11].recordset[0].total,
    };

    // =========================
    // 4️⃣ Định dạng dữ liệu biểu đồ
    // =========================

    // 4.1 Biểu đồ tròn
    const userRolesData = {
      labels: userRolesResult.recordset.map((r) => r.RoleName),
      data: userRolesResult.recordset.map((r) => r.count),
    };

    // 4.2 Biểu đồ đường (fill missing dates)
    const usersPerDay = new Map(
      newUsersPerDayResult.recordset.map((r) => [formatDate(r.date), r.count])
    );

    const lineChartLabels = [];
    const lineChartData = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const formatted = formatDate(date);
      lineChartLabels.push(formatted.substring(5)); // 'MM-DD'
      lineChartData.push(usersPerDay.get(formatted) || 0);
    }

    const userSignupsData = {
      labels: lineChartLabels,
      data: lineChartData,
    };

    // 4.3 Biểu đồ cột (Top bài viết yêu thích)
    const topFavoriteArticles = {
      labels: topFavoriteArticlesResult.map((item) => item.ArticleTitle),
      data: topFavoriteArticlesResult.map((item) => item.FavoriteCount),
    };

    // =========================
    // 5️⃣ Trả về JSON
    // =========================
    return res.status(200).json({
      code: 200,
      message: "Thành công!",
      data: {
        kpiCards: kpiData,
        userRoles: userRolesData,
        userSignups: userSignupsData,
        topFavoriteArticles,
      },
    });
  } catch (error) {
    console.error("❌ Lỗi khi lấy dữ liệu analytics:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi server khi lấy dữ liệu analytics!",
      error: error.message,
    });
  }
};

// Hàm phụ định dạng ngày YYYY-MM-DD
function formatDate(date) {
  const d = new Date(date);
  const month = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  const year = d.getFullYear();
  return [year, month, day].join("-");
}
