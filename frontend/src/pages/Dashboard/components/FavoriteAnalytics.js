import React, { useEffect, useState } from "react";
import api from "../../../libs/api";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// ✅ Đăng ký các thành phần cần thiết cho Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const FavoriteAnalytics = () => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);

        // 🟢 Gọi API
        const res = await api.get("/favorites/analytics/top-articles");
        console.log("📊 API Response:", res.data);

        // ⚙️ Trường hợp API trả về trực tiếp labels & data
        const analytics = res.data;

        // 🧩 Kiểm tra dữ liệu
        if (
          !analytics ||
          !Array.isArray(analytics.labels) ||
          !Array.isArray(analytics.data)
        ) {
          console.warn("⚠️ Không có dữ liệu hợp lệ cho biểu đồ.");
          setChartData(null);
          return;
        }

        // ✅ Tạo dữ liệu cho Chart.js
        setChartData({
          labels: analytics.labels,
          datasets: [
            {
              label: "Số lượt yêu thích",
              data: analytics.data,
              backgroundColor: "rgba(54, 162, 235, 0.6)",
              borderColor: "rgba(54, 162, 235, 1)",
              borderWidth: 1,
            },
          ],
        });
      } catch (error) {
        console.error("❌ Lỗi khi tải dữ liệu analytics:", error);
        setChartData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  // ⚙️ Cấu hình hiển thị cho biểu đồ
  const options = {
    responsive: true,
    plugins: {
      legend: { position: "right" },
      title: {
        display: true,
        text: "Top bài viết được yêu thích nhất",
        font: { size: 18 },
      },
    },
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1 } },
    },
  };

  // 🕐 Hiển thị khi đang tải
  if (loading) {
    return <div className="text-center p-5">Đang tải dữ liệu thống kê...</div>;
  }

  // ⚠️ Hiển thị khi không có dữ liệu
  if (!chartData) {
    return (
      <div className="text-center text-muted p-5">
        Không có dữ liệu thống kê.
      </div>
    );
  }

  // 📊 Hiển thị biểu đồ
  return (
    <div
      className="mb-4 p-3 border rounded shadow-sm bg-white"
      style={{ height: "500px", width: "100%" }}
    >
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default FavoriteAnalytics;
