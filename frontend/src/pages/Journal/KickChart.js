import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function KickChart({ journals }) {
  if (!journals || journals.length === 0) {
    return (
      <div className="card p-4 mt-4 shadow-sm border-0">
        <h5 className="mb-3 text-primary fw-bold">📊 Biểu đồ thai máy</h5>
        <p className="text-muted">Chưa có dữ liệu để hiển thị biểu đồ.</p>
      </div>
    );
  }

  // 🔹 Nhóm theo ngày, lấy KickCount cao nhất trong mỗi ngày
  const grouped = journals.reduce((acc, j) => {
    const createdAt = new Date(j.CreatedAt);
    const dateKey = createdAt.toISOString().split("T")[0]; // YYYY-MM-DD
    const kicks = j.KickCount || 0;

    // Nếu chưa có ngày này hoặc kickCount lớn hơn → cập nhật
    if (!acc[dateKey] || kicks > acc[dateKey]) {
      acc[dateKey] = kicks;
    }

    return acc;
  }, {});

  // 🔹 Chuyển thành mảng + sắp xếp theo ngày tăng dần
  const data = Object.entries(grouped)
    .map(([date, kicks]) => ({
      date: formatDateTimeFromSql(date),
      kicks,
    }))
    .sort(
      (a, b) =>
        new Date(a.date.split("/").reverse().join("-")) -
        new Date(b.date.split("/").reverse().join("-"))
    );

  return (
    <div className="card p-4 mt-4 shadow-sm border-0">
      <h5 className="mb-3 text-primary fw-bold">📊 Biểu đồ thai máy </h5>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="kicks"
            stroke="#ff6b81"
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// 🔹 Hàm format YYYY-MM-DD → dd/MM/yyyy
function formatDateTimeFromSql(dateString) {
  if (!dateString) return "";

  // Nếu có ký tự 'T' thì thay bằng khoảng trắng (để giống format DB)
  const clean = dateString.replace("T", " ").replace("Z", "").trim();

  // Chia phần ngày và giờ
  const [datePart, timePartRaw] = clean.split(" ");
  if (!datePart || !timePartRaw) return clean;

  // Bỏ mili giây (.663)
  const timePart = timePartRaw.split(".")[0];

  // Định dạng lại ngày từ YYYY-MM-DD → DD/MM/YYYY
  const [year, month, day] = datePart.split("-");
  return `${day}/${month}/${year} ${timePart}`;
}
