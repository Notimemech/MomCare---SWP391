import React, { useState } from "react";
import "./JournalList.css";

export default function JournalList({ journals }) {
  const [filter, setFilter] = useState("all"); // all | month | week
  const [openDays, setOpenDays] = useState({}); // lưu trạng thái mở/tắt từng ngày

  if (!journals || journals.length === 0) {
    return (
      <div className="card p-4 shadow-sm border-0">
        <h5 className="mb-3 text-primary fw-bold">📔 Lịch sử gần đây</h5>
        <p className="text-muted">Chưa có dữ liệu nào.</p>
      </div>
    );
  }

  // 🔹 Gom nhật ký theo ngày (chỉ lấy phần ngày, không parse Date để tránh lệch múi giờ)
  const groupedByDate = journals.reduce((acc, j) => {
    const date = formatDateVN(j.CreatedAt);
    if (!acc[date]) acc[date] = [];
    acc[date].push(j);
    return acc;
  }, {});

  // 🔹 Lọc dữ liệu theo tháng / tuần
  const now = new Date();
  const filteredDates = Object.keys(groupedByDate).filter((date) => {
    if (filter === "all") return true;
    const [d, m, y] = date.split("/");
    const localDate = new Date(`${y}-${m}-${d}T00:00:00`);
    const diffDays = (now - localDate) / (1000 * 60 * 60 * 24);
    if (filter === "week") return diffDays <= 7;
    if (filter === "month") return diffDays <= 30;
    return true;
  });

  // 🔹 Sắp xếp theo ngày giảm dần
  const sortedDates = filteredDates.sort(
    (a, b) =>
      new Date(b.split("/").reverse().join("-")) -
      new Date(a.split("/").reverse().join("-"))
  );

  // 🔹 Toggle mở / đóng từng ngày
  const toggleDay = (date) => {
    setOpenDays((prev) => ({ ...prev, [date]: !prev[date] }));
  };

  return (
    <div className="card p-4 shadow-sm border-0 mt-4 journal-list">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="text-primary fw-bold mb-0">📔 Lịch sử nhật ký</h5>
        <select
          className="form-select w-auto"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">Tất cả</option>
          <option value="month">Trong tháng</option>
          <option value="week">Trong tuần</option>
        </select>
      </div>

      {sortedDates.map((date) => (
        <div key={date} className="journal-day-section mb-4">
          <div
            className="journal-date-title d-flex justify-content-between align-items-center"
            onClick={() => toggleDay(date)}
            style={{ cursor: "pointer" }}
          >
            <span> Ngày {date}</span>
            <span className="dropdown-icon">{openDays[date] ? "▲" : "▼"}</span>
          </div>

          {openDays[date] && (
            <div className="journal-entry-group mt-2">
              {groupedByDate[date].map((j) => (
                <div
                  key={j.JournalID}
                  className="journal-entry shadow-sm p-3 mb-3 rounded-3"
                >
                  <div className="d-flex justify-content-between align-items-center">
                    <small className="text-muted fw-semibold">
                      {formatDateTimeFromSql(j.CreatedAt)}
                    </small>
                    <span className=" text-dark">
                      {j.KickCount || 0} lần thai máy
                    </span>
                  </div>

                  <div className="mt-2">
                    <p className="mb-1">
                      <b>Triệu chứng:</b> {j.Symptoms || "Không có"}
                    </p>
                    <p className="mb-1">
                      <b>Tâm trạng:</b> {j.Mood || "Bình thường"}
                    </p>
                    <p className="mb-0">
                      <b>Cân nặng:</b>{" "}
                      {j.Weight ? `${j.Weight} kg` : "Chưa cập nhật"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ✅ Hàm định dạng hiển thị chính xác như trong DB (không lệch múi giờ) */
function formatDateTimeFromSql(dateString) {
  if (!dateString) return "";
  const clean = dateString.replace("T", " ").replace("Z", "").trim();
  const [datePart, timePartRaw] = clean.split(" ");
  if (!datePart || !timePartRaw) return clean;
  const timePart = timePartRaw.split(".")[0];
  const [year, month, day] = datePart.split("-");
  return `${day}/${month}/${year} ${timePart}`;
}

/*  Dùng để group theo ngày */
function formatDateVN(dateString) {
  if (!dateString) return "";
  const clean = dateString.replace("T", " ").replace("Z", "").trim();
  const datePart = clean.split(" ")[0];
  const [year, month, day] = datePart.split("-");
  return `${day}/${month}/${year}`;
}
