import React, { useEffect, useState } from "react";
import api from "../../libs/api"; 
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";
import {
  LuUsers,
  LuNewspaper,
  LuFileQuestion,
  LuMessageSquare, // SỬA LỖI: Đã thêm icon
  LuMessagesSquare, // SỬA LỖI: Đã thêm icon
  LuShieldAlert,
  LuHeartPulse,
  LuBaby,
  LuFootprints,
  LuClipboardList,
  LuUserCheck,
} from "react-icons/lu";

// Đăng ký các components cần thiết cho Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// Component con cho thẻ KPI (12 thẻ)
const KpiCard = ({ title, value, icon }) => (
  <div className="col-xl-2 col-lg-3 col-md-4 col-sm-6 mb-3">
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div
            className="text-muted text-uppercase"
            style={{ fontSize: "0.8rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
          >
            {title}
          </div>
          <div style={{ fontSize: "1.4rem", color: "#565acf" }}>
            {icon}
          </div>
        </div>
        <h2 className="card-title fw-bold mt-2 mb-0">
          {value}
        </h2>
      </div>
    </div>
  </div>
);

// Component "Thống kê" chính
const AnalyticsHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get("/analytics/stats"); 
        if (res.code === 200) {
          setStats(res.data);
        } else {
          throw new Error("Failed to fetch stats");
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu analytics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Cấu hình Biểu đồ
  const [lineChartData, setLineChartData] = useState({ datasets: [] });
  const [donutChartData, setDonutChartData] = useState({ datasets: [] });

  useEffect(() => {
    if (stats) {
      // Dữ liệu Biểu đồ Đường (Line Chart)
      setLineChartData({
        labels: stats.userSignups.labels, // ['01-01', '01-02', ...]
        datasets: [
          {
            label: "Người dùng mới",
            data: stats.userSignups.data, // [5, 10, 8, ...]
            borderColor: "#565acf",
            backgroundColor: "rgba(86, 90, 207, 0.1)",
            fill: true,
            tension: 0.4,
          },
        ],
      });

      // Dữ liệu Biểu đồ Tròn (Donut Chart)
      setDonutChartData({
        labels: stats.userRoles.labels, // ['Mom', 'Expert', 'Admin']
        datasets: [
          {
            data: stats.userRoles.data, // [450, 10, 3]
            backgroundColor: ["#565acf", "#20c997", "#fd7e14"],
            hoverBackgroundColor: ["#4448a5", "#1aa67d", "#c76411"],
            borderWidth: 0,
          },
        ],
      });
    }
  }, [stats]);


  if (loading || !stats) {
    return <div className="text-center p-5">Đang tải dữ liệu thống kê...</div>;
  }

  const kpis = stats.kpiCards;

  return (
    <div>
      {/* Hàng 1: Biểu đồ (Như trong ảnh) */}
      <div className="row mb-4">
        {/* Biểu đồ đường */}
        <div className="col-lg-8 mb-3 mb-lg-0">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h5 className="card-title">Người dùng mới (30 ngày qua)</h5>
              <div style={{ height: "300px" }}>
                <Line
                  data={lineChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true } }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        {/* Biểu đồ tròn */}
        <div className="col-lg-4">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h5 className="card-title">Phân bổ Người dùng</h5>
              <div style={{ height: "300px", position: "relative" }}>
                <Doughnut
                  data={donutChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: "bottom", labels: { padding: 15 } },
                    },
                    cutout: "70%",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hàng 2 & 3: Các thẻ KPI (12 thẻ) */}
      <div className="row">
        <KpiCard title="Tổng Người dùng" value={kpis.totalUsers} icon={<LuUsers />} />
        <KpiCard title="Người dùng mới (30d)" value={kpis.newUsers30d} icon={<LuUserCheck />} />
        <KpiCard title="Báo cáo chờ xử lý" value={kpis.pendingReports} icon={<LuShieldAlert />} />
        <KpiCard title="Tổng Bài viết" value={kpis.totalBlogs} icon={<LuNewspaper />} />
        <KpiCard title="Tổng Câu hỏi" value={kpis.totalQuestions} icon={<LuFileQuestion />} />
        <KpiCard title="Tổng Trả lời" value={kpis.totalAnswers} icon={<LuMessagesSquare />} />
        
        <KpiCard title="Tổng Bình luận" value={kpis.totalComments} icon={<LuMessageSquare />} />
        <KpiCard title="Hồ sơ Thai kỳ" value={kpis.profileCount} icon={<LuHeartPulse />} />
        <KpiCard title="Hồ sơ Em bé" value={kpis.babyCount} icon={<LuBaby />} />
        <KpiCard title="Tổng số Lượt đạp" value={kpis.totalKicks} icon={<LuFootprints />} />
        <KpiCard title="Lịch sử Tiêm" value={kpis.totalVaccineRecords} icon={<LuClipboardList />} />
        <KpiCard title="Bài viết mới (30d)" value={kpis.newBlogs30d} icon={<LuNewspaper />} />
      </div>
    </div>
  );
};

export default AnalyticsHome;